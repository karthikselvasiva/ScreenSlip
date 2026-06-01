import React from 'react';
import { motion } from 'framer-motion';

/**
 * Live recording indicator — red pulsing dot + "REC" label.
 * @param {Object} props
 * @param {boolean} props.isRecording
 * @param {boolean} props.isPaused
 */
export function RecordingIndicator({ isRecording, isPaused }) {
  if (!isRecording && !isPaused) return null;

  const accentColor = isPaused ? '#F59E0B' : 'var(--accent-color)';
  const lightBg = isPaused ? 'rgba(245, 158, 11, 0.08)' : 'rgba(201, 59, 105, 0.08)';
  const lightBorder = isPaused ? 'rgba(245, 158, 11, 0.16)' : 'rgba(201, 59, 105, 0.16)';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 12px',
        borderRadius: '99px',
        background: lightBg,
        border: `1px solid ${lightBorder}`,
        boxShadow: `0 2px 8px ${isPaused ? 'rgba(245, 158, 11, 0.04)' : 'rgba(201, 59, 105, 0.04)'}`,
      }}
    >
      <motion.div
        animate={
          isRecording
            ? {
                scale: [1, 1.35, 1],
                opacity: [1, 0.6, 1],
              }
            : {}
        }
        transition={
          isRecording
            ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
            : {}
        }
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: accentColor,
          boxShadow: `0 0 6px ${accentColor}`,
        }}
      />
      <span
        style={{
          fontSize: '11px',
          fontWeight: 700,
          fontFamily: "'Inter', sans-serif",
          letterSpacing: '0.08em',
          color: accentColor,
          textTransform: 'uppercase',
          lineHeight: 1,
        }}
      >
        {isPaused ? 'Paused' : 'Recording'}
      </span>
    </motion.div>
  );
}

