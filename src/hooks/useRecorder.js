import { useState, useRef, useCallback } from 'react';
import ysFixWebmDuration from 'fix-webm-duration';
import {
  setupRecordingStreams,
  createMediaRecorder,
  generateThumbnail,
  getBestMimeType,
  stopAllTracks,
} from '../services/recorderService';
import { useTimer } from './useTimer';
import { RECORDING_STATES, QUALITY_PRESETS, CHUNK_INTERVAL_MS } from '../utils/constants';
import { generateRecordingTitle } from '../utils/formatters';

/**
 * Core recording hook — state machine for screen recording.
 * @param {Object} options
 * @param {Function} options.onSave - callback(blob, metadata) when recording is saved
 * @param {Function} options.onError - callback(error) on failure
 * @param {Function} options.onWarning - callback(message) for non-fatal warnings
 * @param {Object} options.settings - app settings
 * @returns {Object}
 */
export function useRecorder({ onSave, onError, onWarning, settings = {} } = {}) {
  const [state, setState] = useState(RECORDING_STATES.IDLE);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState(null);

  const timer = useTimer();
  const chunksRef = useRef([]);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const displayStreamRef = useRef(null);
  const micStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  const quality = settings.defaultQuality || 'HD';
  const audioSource = settings.defaultAudio || 'mic';
  const countdownSeconds = settings.countdownSeconds ?? 3;

  /** Clean up all media resources */
  const cleanup = useCallback(() => {
    if (recorderRef.current) {
      try { recorderRef.current.stop(); } catch { /* ignore */ }
      recorderRef.current = null;
    }
    stopAllTracks(streamRef.current);
    stopAllTracks(displayStreamRef.current);
    stopAllTracks(micStreamRef.current);
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch { /* ignore */ }
      audioContextRef.current = null;
    }
    streamRef.current = null;
    displayStreamRef.current = null;
    micStreamRef.current = null;
    chunksRef.current = [];
    document.title = 'ScreenSlip — Capture. Share. Inspire.';
  }, []);

  /** Start recording with countdown */
  const startRecording = useCallback(async (overrides = {}) => {
    const currentQuality = overrides.quality || quality;
    const currentAudioSource = overrides.audioSource || audioSource;
    const preset = QUALITY_PRESETS[currentQuality] || QUALITY_PRESETS.HD;

    setState(RECORDING_STATES.REQUESTING);
    setError(null);
    chunksRef.current = [];

    try {
      const { stream, audioContext, micStream, displayStream } = await setupRecordingStreams({
        width: preset.width,
        height: preset.height,
        frameRate: preset.frameRate,
        audioSource: currentAudioSource,
      });

      streamRef.current = stream;
      displayStreamRef.current = displayStream;
      micStreamRef.current = micStream;
      audioContextRef.current = audioContext;

      // Warn if audio was expected but no audio tracks are present
      if (currentAudioSource !== 'none' && stream.getAudioTracks().length === 0) {
        console.warn('[ScreenSlip] WARNING: Audio source was set to', currentAudioSource,
          'but the final recording stream has no audio tracks.',
          'The recording will be silent.');
        if (onWarning) {
          onWarning('No audio detected — make sure to check "Share system audio" in the browser dialog. Recording will be silent.');
        }
      }

      // Listen for user stopping screen share via browser UI
      displayStream.getVideoTracks()[0].onended = () => {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          stopRecording();
        }
      };

      // Countdown
      const cdSeconds = overrides.countdownSeconds ?? countdownSeconds;
      if (cdSeconds > 0) {
        setState(RECORDING_STATES.COUNTDOWN);
        setCountdown(cdSeconds);

        await new Promise((resolve) => {
          let remaining = cdSeconds;
          countdownIntervalRef.current = setInterval(() => {
            remaining -= 1;
            setCountdown(remaining);
            if (remaining <= 0) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
              resolve();
            }
          }, 1000);
        });
      }

      // Create MediaRecorder
      const recorder = createMediaRecorder(stream, {
        videoBitsPerSecond: preset.videoBitsPerSecond,
      });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = (event) => {
        const errMsg = 'Recording was interrupted unexpectedly.';
        setError(errMsg);
        setState(RECORDING_STATES.ERROR);
        if (onError) onError(new Error(errMsg));
        cleanup();
      };

      recorder.onstop = async () => {
        setState(RECORDING_STATES.SAVING);
        try {
          const mimeType = getBestMimeType();
          const rawBlob = new Blob(chunksRef.current, { type: mimeType });

          if (rawBlob.size === 0) {
            throw new Error('Recording produced no data.');
          }

          const duration = timer.stop();
          const durationInMs = duration * 1000;

          // Inject EBML WebM duration metadata so seeking is enabled on the timeline
          let fixedBlob = rawBlob;
          if (mimeType.includes('webm') && durationInMs > 0) {
            try {
              fixedBlob = await new Promise((resolve) => {
                ysFixWebmDuration(rawBlob, durationInMs, (blob) => {
                  resolve(blob);
                });
              });
              console.log('[ScreenSlip] Seekable WebM duration injected successfully:', durationInMs, 'ms');
            } catch (fixErr) {
              console.warn('[ScreenSlip] Failed to inject WebM duration, saving raw blob:', fixErr);
              fixedBlob = rawBlob;
            }
          }

          const thumbnail = await generateThumbnail(fixedBlob);

          const metadata = {
            title: generateRecordingTitle(settings.autoNameFormat),
            duration,
            quality: currentQuality,
            audioSource: currentAudioSource,
            mimeType,
            thumbnail,
          };

          if (onSave) {
            await onSave(fixedBlob, metadata);
          }

          setState(RECORDING_STATES.IDLE);
        } catch (saveErr) {
          setError(saveErr.message);
          setState(RECORDING_STATES.ERROR);
          if (onError) onError(saveErr);
        } finally {
          cleanup();
        }
      };

      recorderRef.current = recorder;
      recorder.start(CHUNK_INTERVAL_MS);
      timer.start();
      setState(RECORDING_STATES.RECORDING);
    } catch (err) {
      cleanup();
      setError(err.message);
      setState(RECORDING_STATES.ERROR);
      if (onError) onError(err);
    }
  }, [quality, audioSource, countdownSeconds, settings, timer, onSave, onError, cleanup]);

  /** Pause recording */
  const pauseRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.pause();
      timer.pause();
      setState(RECORDING_STATES.PAUSED);
    }
  }, [timer]);

  /** Resume recording */
  const resumeRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'paused') {
      recorderRef.current.resume();
      timer.resume();
      setState(RECORDING_STATES.RECORDING);
    }
  }, [timer]);

  /** Stop recording — triggers onstop handler */
  const stopRecording = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      setState(RECORDING_STATES.STOPPING);
      recorderRef.current.stop();
    } else {
      cleanup();
      timer.reset();
      setState(RECORDING_STATES.IDLE);
    }
  }, [cleanup, timer]);

  /** Cancel recording — discard everything */
  const cancelRecording = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    cleanup();
    timer.reset();
    setState(RECORDING_STATES.IDLE);
    setCountdown(0);
  }, [cleanup, timer]);

  // Update page title during recording
  const isRecording = state === RECORDING_STATES.RECORDING;
  const isPaused = state === RECORDING_STATES.PAUSED;

  if (isRecording) {
    const mins = String(Math.floor(timer.elapsed / 60)).padStart(2, '0');
    const secs = String(timer.elapsed % 60).padStart(2, '0');
    document.title = `● ${mins}:${secs} — ScreenSlip`;
  } else if (isPaused) {
    document.title = `⏸ Paused — ScreenSlip`;
  }

  /** Clear error state (used when navigating to Recorder page to clear stale errors) */
  const clearError = useCallback(() => {
    if (state === RECORDING_STATES.ERROR) {
      setError(null);
      setState(RECORDING_STATES.IDLE);
    }
  }, [state]);

  return {
    state,
    countdown,
    error,
    duration: timer.elapsed,
    isRecording,
    isPaused,
    isIdle: state === RECORDING_STATES.IDLE,
    isCountdown: state === RECORDING_STATES.COUNTDOWN,
    isStopping: state === RECORDING_STATES.STOPPING,
    isSaving: state === RECORDING_STATES.SAVING,
    isRequesting: state === RECORDING_STATES.REQUESTING,
    isError: state === RECORDING_STATES.ERROR,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
    clearError,
  };
}
