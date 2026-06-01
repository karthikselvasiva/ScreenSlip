import React from 'react';
import { formatDuration } from '../../utils/formatters';

/**
 * Live recording timer display.
 * @param {Object} props
 * @param {number} props.elapsed - seconds
 * @param {boolean} props.isRecording
 * @param {boolean} props.isPaused
 */
export function Timer({ elapsed = 0, isRecording, isPaused }) {
  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: '56px', // Slightly larger for screen focus
        fontWeight: 800,
        letterSpacing: '-0.03em', // Tighter geometric lock
        color: isRecording
          ? 'var(--text-primary)'
          : isPaused
            ? 'var(--text-muted)'
            : 'var(--text-ghost)',
        textAlign: 'center',
        lineHeight: 1,
        opacity: isPaused ? 0.7 : 1,
        transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {formatDuration(elapsed)}
    </div>
  );
}

