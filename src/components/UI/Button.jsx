import React from 'react';
import { motion } from 'framer-motion';

/**
 * Button component with variants: primary, ghost, danger, secondary.
 * @param {Object} props
 * @param {'primary'|'ghost'|'danger'|'secondary'} props.variant
 * @param {'sm'|'md'|'lg'} props.size
 * @param {boolean} props.fullWidth
 * @param {React.ReactNode} props.icon
 * @param {boolean} props.loading
 * @param {boolean} props.disabled
 * @param {React.ReactNode} props.children
 */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  loading = false,
  disabled = false,
  children,
  className = '',
  style = {},
  ...props
}) {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: "'Inter', sans-serif",
    fontWeight: 550,
    borderRadius: '8px',
    border: '1px solid transparent',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.15s ease-in-out',
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : 'auto',
    whiteSpace: 'nowrap',
    position: 'relative',
    overflow: 'hidden',
  };

  const sizeStyles = {
    sm: { padding: '6px 12px', fontSize: '13px', borderRadius: '6px' },
    md: { padding: '8px 16px', fontSize: '14px', borderRadius: '8px' },
    lg: { padding: '10px 20px', fontSize: '15px', borderRadius: '10px' },
  };

  const variantStyles = {
    primary: {
      background: 'var(--accent-color)',
      color: '#fff',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      border: '1px solid rgba(0, 0, 0, 0.05)',
    },
    secondary: {
      background: 'var(--surface-2)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-color)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid transparent',
    },
    danger: {
      background: '#EF4444',
      color: '#fff',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      border: '1px solid rgba(0, 0, 0, 0.05)',
    },
  };

  const cleanStyle = Object.fromEntries(
    Object.entries(style).filter(([_, v]) => v !== undefined)
  );

  const combinedStyles = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...cleanStyle,
  };

  return (
    <motion.button
      whileHover={!disabled && !loading ? { scale: 1.02, y: -1 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.98 } : undefined}
      style={combinedStyles}
      disabled={disabled || loading}
      className={`focus-ring ${className}`}
      {...props}
    >
      {loading && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          style={{ animation: 'spin 1s linear infinite' }}
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="60"
            strokeDashoffset="20"
            opacity="0.6"
          />
        </svg>
      )}
      {!loading && icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </motion.button>
  );
}
