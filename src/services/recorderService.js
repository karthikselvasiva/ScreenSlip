/**
 * ScreenSlip Recorder Service
 * Handles getDisplayMedia, getUserMedia, audio mixing, and codec selection.
 */

import { CODEC_PRIORITY } from '../utils/constants';
import { getSupportedMimeType } from '../utils/browserCompat';

/**
 * Request display media (screen/window/tab capture)
 *
 * IMPORTANT: getDisplayMedia only accepts `audio: true | false`.
 * Detailed audio constraints (echoCancellation, sampleRate, etc.) are NOT
 * supported and will silently cause the browser to drop audio entirely.
 *
 * For full system audio, we use `systemAudio: "include"` (Chrome 105+, Windows/ChromeOS).
 * If the browser doesn't support it, we automatically retry without it.
 *
 * @param {Object} options - { width, height, frameRate, audioSource }
 * @returns {Promise<MediaStream>}
 */
export async function requestDisplayMedia(options = {}) {
  const { audioSource = 'mic' } = options;

  // Always request audio from getDisplayMedia — even for "mic" mode,
  // because getDisplayMedia is the only way to get system/tab audio tracks.
  // For "none" mode, we skip audio entirely.
  const wantsAudio = audioSource !== 'none';

  const videoConstraints = {
    width: { ideal: options.width || 1920 },
    height: { ideal: options.height || 1080 },
    frameRate: { ideal: options.frameRate || 30 },
  };

  // --- Attempt 1: Try with systemAudio + surface constraints (Chrome 105+) ---
  if (wantsAudio) {
    try {
      const advancedConstraints = {
        video: videoConstraints,
        audio: true,
        // Capture ALL system audio, not just a tab (Chrome 105+, Windows/ChromeOS)
        systemAudio: 'include',
        // Prefer full-screen/monitor sharing options
        monitorTypeSurfaces: 'include',
        // Hide this app's own tab from the picker
        selfBrowserSurface: 'exclude',
      };

      console.log('[ScreenSlip] Attempt 1: getDisplayMedia with systemAudio: include');
      const stream = await navigator.mediaDevices.getDisplayMedia(advancedConstraints);
      console.log('[ScreenSlip] ✅ Display stream acquired (with systemAudio):',
        `video: ${stream.getVideoTracks().length},`,
        `audio: ${stream.getAudioTracks().length}`
      );
      return stream;
    } catch (err) {
      console.warn('[ScreenSlip] Advanced constraints failed, trying fallback:', err.message);
      // If the user cancelled the dialog, don't retry
      if (err.name === 'NotAllowedError') {
        throw new Error('Screen access was denied. Please allow screen sharing in your browser.');
      }
      // Fall through to simpler attempt
    }
  }

  // --- Attempt 2: Simple constraints (broad browser support) ---
  try {
    const simpleConstraints = {
      video: videoConstraints,
      audio: wantsAudio,
    };

    console.log('[ScreenSlip] Attempt 2: getDisplayMedia with audio:', wantsAudio);
    const stream = await navigator.mediaDevices.getDisplayMedia(simpleConstraints);
    console.log('[ScreenSlip] ✅ Display stream acquired (simple):',
      `video: ${stream.getVideoTracks().length},`,
      `audio: ${stream.getAudioTracks().length}`
    );
    return stream;
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      throw new Error('Screen access was denied. Please allow screen sharing in your browser.');
    }
    throw new Error(`Failed to capture screen: ${error.message}`);
  }
}

/**
 * Request microphone access
 * @returns {Promise<MediaStream>}
 */
export async function requestMicrophoneMedia() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        sampleRate: 48000,
      },
    });
    console.log('[ScreenSlip] Microphone stream acquired:',
      `audio tracks: ${stream.getAudioTracks().length}`
    );
    return stream;
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      throw new Error('Microphone access was denied.');
    }
    throw new Error('Microphone not available. Recording without audio.');
  }
}

/**
 * Mix display stream audio with microphone audio using AudioContext
 * @param {MediaStream} displayStream
 * @param {MediaStream} micStream
 * @returns {{ mixedStream: MediaStream, audioContext: AudioContext }}
 */
export function mixAudioStreams(displayStream, micStream) {
  const audioContext = new AudioContext({ sampleRate: 48000 });
  const destination = audioContext.createMediaStreamDestination();

  // Add display audio tracks if available
  const displayAudioTracks = displayStream.getAudioTracks();
  if (displayAudioTracks.length > 0) {
    const displaySource = audioContext.createMediaStreamSource(
      new MediaStream(displayAudioTracks)
    );
    displaySource.connect(destination);
    console.log('[ScreenSlip] Mixed in display/system audio');
  }

  // Add microphone audio
  const micSource = audioContext.createMediaStreamSource(micStream);
  micSource.connect(destination);
  console.log('[ScreenSlip] Mixed in microphone audio');

  // Create combined stream with display video + mixed audio
  const videoTrack = displayStream.getVideoTracks()[0];
  const mixedStream = new MediaStream([
    videoTrack,
    ...destination.stream.getAudioTracks(),
  ]);

  console.log('[ScreenSlip] Mixed stream created:',
    `video: ${mixedStream.getVideoTracks().length},`,
    `audio: ${mixedStream.getAudioTracks().length}`
  );

  return { mixedStream, audioContext };
}

/**
 * Build the final recording stream based on audio source preference
 * @param {Object} options - { width, height, frameRate, audioSource }
 * @returns {Promise<{ stream: MediaStream, audioContext: AudioContext|null, micStream: MediaStream|null }>}
 */
export async function setupRecordingStreams(options = {}) {
  const { audioSource = 'mic' } = options;
  console.log('[ScreenSlip] Setting up streams with audio source:', audioSource);

  const displayStream = await requestDisplayMedia(options);
  let finalStream = displayStream;
  let audioContext = null;
  let micStream = null;

  try {
    if (audioSource === 'mic' || audioSource === 'both') {
      micStream = await requestMicrophoneMedia();

      if (audioSource === 'both') {
        // Mix display audio + mic audio
        const result = mixAudioStreams(displayStream, micStream);
        finalStream = result.mixedStream;
        audioContext = result.audioContext;
      } else {
        // Mic only — create stream with video + mic audio
        const videoTrack = displayStream.getVideoTracks()[0];
        const micAudioTracks = micStream.getAudioTracks();
        finalStream = new MediaStream([
          videoTrack,
          ...micAudioTracks,
        ]);
        console.log('[ScreenSlip] Mic-only stream:',
          `video: ${finalStream.getVideoTracks().length},`,
          `audio: ${finalStream.getAudioTracks().length}`
        );
      }
    } else if (audioSource === 'system') {
      // System audio only — keep display stream as-is
      const audioTracks = displayStream.getAudioTracks();
      if (audioTracks.length === 0) {
        console.warn('[ScreenSlip] System audio was requested but no audio tracks received from display stream. ' +
          'Make sure to check "Share tab audio" or "Share system audio" in the browser dialog.');
      } else {
        console.log('[ScreenSlip] System audio available:', audioTracks.length, 'track(s)');
      }
      finalStream = displayStream;
    } else if (audioSource === 'none') {
      // No audio — strip audio tracks
      const videoTrack = displayStream.getVideoTracks()[0];
      finalStream = new MediaStream([videoTrack]);
      console.log('[ScreenSlip] No-audio stream: video only');
    }
  } catch (micError) {
    // If mic fails, continue with display stream but warn the user
    console.warn('[ScreenSlip] Microphone unavailable, continuing without mic:', micError.message);
  }

  console.log('[ScreenSlip] Final recording stream:',
    `video: ${finalStream.getVideoTracks().length},`,
    `audio: ${finalStream.getAudioTracks().length}`
  );

  return { stream: finalStream, audioContext, micStream, displayStream };
}

/**
 * Get the best supported MIME type
 * @returns {string}
 */
export function getBestMimeType() {
  return getSupportedMimeType(CODEC_PRIORITY) || 'video/webm';
}

/**
 * Create a MediaRecorder with optimal settings
 * @param {MediaStream} stream
 * @param {Object} options - { videoBitsPerSecond }
 * @returns {MediaRecorder}
 */
export function createMediaRecorder(stream, options = {}) {
  const mimeType = getBestMimeType();
  const recorderOptions = {
    mimeType,
  };
  if (options.videoBitsPerSecond) {
    recorderOptions.videoBitsPerSecond = options.videoBitsPerSecond;
  }

  return new MediaRecorder(stream, recorderOptions);
}

/**
 * Generate a thumbnail from a video blob
 * @param {Blob} blob
 * @returns {Promise<string>} base64 data URL
 */
export function generateThumbnail(blob) {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;

    const url = URL.createObjectURL(blob);
    video.src = url;

    video.onloadeddata = () => {
      // Seek to 1 second or 10% of the video
      video.currentTime = Math.min(1, video.duration * 0.1);
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 180;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnail = canvas.toDataURL('image/jpeg', 0.7);
        URL.revokeObjectURL(url);
        resolve(thumbnail);
      } catch {
        URL.revokeObjectURL(url);
        resolve('');
      }
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve('');
    };
  });
}

/**
 * Stop all tracks on a MediaStream
 * @param {MediaStream} stream
 */
export function stopAllTracks(stream) {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
}
