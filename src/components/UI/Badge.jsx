import React from 'react';

/**
 * Badge component for status labels.
 * @param {Object} props
 * @param {'default'|'success'|'warning'|'danger'|'info'|'quality'} props.variant
 * @param {React.ReactNode} props.children
 */
export function Badge({ variant = 'default', children, style = {}, ...props }) {
  const variants = {
    default: {
      background: 'rgba(99, 102, 241, 0.06)',
      color: 'var(--accent-color)',
      border: '1px solid rgba(99, 102, 241, 0.12)',
    },
    success: {
      background: 'rgba(34, 197, 94, 0.06)',
      color: '#16A34A',
      border: '1px solid rgba(34, 197, 94, 0.12)',
    },
    warning: {
      background: 'rgba(245, 158, 11, 0.06)',
      color: '#D97706',
      border: '1px solid rgba(245, 158, 11, 0.12)',
    },
    danger: {
      background: 'rgba(239, 68, 68, 0.06)',
      color: '#DC2626',
      border: '1px solid rgba(239, 68, 68, 0.12)',
    },
    info: {
      background: 'rgba(99, 102, 241, 0.06)',
      color: 'var(--accent-color)',
      border: '1px solid rgba(99, 102, 241, 0.12)',
    },
    quality: {
      background: 'rgba(99, 102, 241, 0.08)',
      color: 'var(--accent-color)',
      border: '1px solid rgba(99, 102, 241, 0.18)',
    },
  };

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 8px',
    fontSize: '11px',
    fontWeight: 600,
    fontFamily: "'Inter', sans-serif",
    borderRadius: '4px',
    letterSpacing: '0.02em',
    lineHeight: '20px',
    ...variants[variant],
    ...style,
  };

  return (
    <span style={baseStyle} {...props}>
      {children}
    </span>
  );
}
