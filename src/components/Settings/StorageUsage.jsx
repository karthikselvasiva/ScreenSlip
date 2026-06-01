import React from 'react';
import { motion } from 'framer-motion';
import { formatFileSize } from '../../utils/formatters';

/**
 * Visual storage usage meter.
 * @param {Object} props
 * @param {number} props.usage - bytes used
 * @param {number} props.quota - total available bytes
 */
export function StorageUsage({ usage = 0, quota = 0 }) {
  const percentage = quota > 0 ? Math.min((usage / quota) * 100, 100) : 0;
  const isWarning = percentage > 80;
  const isCritical = percentage > 95;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
        }}
      >
        <span
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-secondary)',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {formatFileSize(usage)} of {formatFileSize(quota)} used
        </span>
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
            color: isCritical ? '#DC2626' : isWarning ? '#D97706' : 'var(--accent-color)',
          }}
        >
          {percentage.toFixed(1)}%
        </span>
      </div>

      {/* Progress bar */}
      <div
        style={{
          width: '100%',
          height: '6px',
          borderRadius: '3px',
          background: 'var(--surface-3)',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: '100%',
            borderRadius: '3px',
            background: isCritical
              ? '#EF4444'
              : isWarning
                ? '#F59E0B'
                : 'linear-gradient(90deg, #818CF8, #4F46E5)',
          }}
        />
      </div>
    </div>
  );
}
