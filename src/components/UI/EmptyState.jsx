import React from 'react';
import { motion } from 'framer-motion';
import { MonitorPlay } from 'lucide-react';
import { Button } from './Button';

/**
 * Illustrated empty state with optional CTA.
 * @param {Object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {React.ReactNode} props.icon
 * @param {string} props.actionLabel
 * @param {Function} props.onAction
 */
export function EmptyState({
  title = 'No recordings yet',
  description = 'Start your first recording to see it here.',
  icon,
  actionLabel,
  onAction,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 32px',
        textAlign: 'center',
      }}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '16px',
          background: 'rgba(201, 59, 105, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
          border: '1px solid rgba(201, 59, 105, 0.12)',
        }}
      >
        {icon || (
          <div style={{ position: 'relative' }}>
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MonitorPlay size={32} color="var(--accent-color)" strokeWidth={1.5} />
            </motion.div>
            <motion.div
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'var(--accent-color)',
                border: '1.5px solid var(--surface)',
              }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        )}
      </motion.div>
      <h3
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: '18px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '8px',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: '14px',
          color: 'var(--text-muted)',
          maxWidth: '320px',
          lineHeight: '1.5',
          marginBottom: actionLabel ? '24px' : '0',
        }}
      >
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}
