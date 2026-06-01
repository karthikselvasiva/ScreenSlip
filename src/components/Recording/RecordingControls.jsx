import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, RotateCcw, X } from 'lucide-react';
import { Button } from '../UI/Button';
import { RECORDING_STATES } from '../../utils/constants';

/**
 * Recording control buttons: Start, Pause, Resume, Stop, Cancel.
 * @param {Object} props
 * @param {string} props.state
 * @param {Function} props.onStart
 * @param {Function} props.onPause
 * @param {Function} props.onResume
 * @param {Function} props.onStop
 * @param {Function} props.onCancel
 */
export function RecordingControls({
  state,
  onStart,
  onPause,
  onResume,
  onStop,
  onCancel,
}) {
  const isIdle = state === RECORDING_STATES.IDLE || state === RECORDING_STATES.ERROR;
  const isRecording = state === RECORDING_STATES.RECORDING;
  const isPaused = state === RECORDING_STATES.PAUSED;
  const isRequesting = state === RECORDING_STATES.REQUESTING;
  const isCountdown = state === RECORDING_STATES.COUNTDOWN;
  const isStopping = state === RECORDING_STATES.STOPPING;
  const isSaving = state === RECORDING_STATES.SAVING;
  const isBusy = isRequesting || isStopping || isSaving;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: '12px',
      }}
    >
      {/* Start Button */}
      {isIdle && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="primary"
            size="lg"
            onClick={onStart}
            icon={<Play size={16} fill="#fff" />}
            style={{
              borderRadius: '99px',
              padding: '12px 36px',
              fontSize: '15px',
              fontWeight: 700,
              boxShadow: '0 6px 20px rgba(201, 59, 105, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            Start Recording
          </Button>
        </motion.div>
      )}

      {/* During Recording / Paused / Countdown */}
      {(isRecording || isPaused || isCountdown) && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {/* Pause / Resume */}
          {isRecording && (
            <Button
              variant="secondary"
              size="md"
              onClick={onPause}
              icon={<Pause size={14} />}
              style={{ 
                borderRadius: '99px',
                padding: '8px 20px',
                fontWeight: 650,
                border: '1px solid var(--border-color)',
                background: 'var(--card-bg)',
              }}
            >
              Pause
            </Button>
          )}
          {isPaused && (
            <Button
              variant="secondary"
              size="md"
              onClick={onResume}
              icon={<RotateCcw size={14} />}
              style={{ 
                borderRadius: '99px',
                padding: '8px 20px',
                fontWeight: 650,
                border: '1px solid var(--border-color)',
                background: 'var(--card-bg)',
              }}
            >
              Resume
            </Button>
          )}

          {/* Stop */}
          <Button
            variant="danger"
            size="md"
            onClick={onStop}
            icon={<Square size={12} fill="#fff" />}
            style={{ 
              borderRadius: '99px',
              padding: '8px 24px',
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
            }}
            disabled={isCountdown}
          >
            Stop
          </Button>

          {/* Cancel */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            icon={<X size={14} />}
            style={{ 
              borderRadius: '99px',
              padding: '6px 14px',
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
        </motion.div>
      )}

      {/* Busy State */}
      {isBusy && (
        <Button 
          variant="secondary" 
          size="lg" 
          disabled 
          loading 
          style={{ 
            borderRadius: '99px',
            padding: '12px 30px',
            fontSize: '14px',
            fontWeight: 600,
            border: '1px solid var(--border-color)',
            background: 'var(--card-bg)',
          }}
        >
          {isRequesting && 'Requesting screen access...'}
          {isStopping && 'Finalizing stream...'}
          {isSaving && 'Saving to local vault...'}
        </Button>
      )}
    </div>
  );
}

