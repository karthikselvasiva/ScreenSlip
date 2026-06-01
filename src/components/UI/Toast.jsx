import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const typeConfig = {
  success: {
    bg: 'rgba(34, 197, 94, 0.08)',
    border: 'rgba(34, 197, 94, 0.2)',
    color: '#16A34A',
    Icon: CheckCircle,
  },
  error: {
    bg: 'rgba(239, 68, 68, 0.08)',
    border: 'rgba(239, 68, 68, 0.2)',
    color: '#DC2626',
    Icon: XCircle,
  },
  warning: {
    bg: 'rgba(245, 158, 11, 0.08)',
    border: 'rgba(245, 158, 11, 0.2)',
    color: '#D97706',
    Icon: AlertTriangle,
  },
  info: {
    bg: 'rgba(99, 102, 241, 0.06)',
    border: 'rgba(99, 102, 241, 0.15)',
    color: 'var(--accent-color)',
    Icon: Info,
  },
};

/**
 * Individual toast notification.
 * @param {Object} props
 * @param {string} props.message
 * @param {'success'|'error'|'warning'|'info'} props.type
 * @param {Function} props.onDismiss
 * @param {boolean} props.isExiting
 */
export function Toast({ message, type = 'info', onDismiss, isExiting = false }) {
  const config = typeConfig[type] || typeConfig.info;
  const { Icon } = config;

  return (
    <div
      className={isExiting ? 'toast-exit' : 'toast-enter'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 18px',
        background: config.bg,
        border: `1px solid ${config.border}`,
        borderRadius: '10px',
        backdropFilter: 'blur(12px)',
        boxShadow: 'var(--shadow-lg)',
        minWidth: '320px',
        maxWidth: '440px',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <Icon size={18} color={config.color} style={{ flexShrink: 0 }} />
      <span
        style={{
          flex: 1,
          fontSize: '14px',
          fontWeight: 500,
          color: config.color,
          lineHeight: '1.4',
        }}
      >
        {message}
      </span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            borderRadius: '6px',
            border: 'none',
            background: 'transparent',
            color: config.color,
            cursor: 'pointer',
            opacity: 0.6,
            flexShrink: 0,
            transition: 'opacity 0.2s',
          }}
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
