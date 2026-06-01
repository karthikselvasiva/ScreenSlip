import React from 'react';
import { motion } from 'framer-motion';
import { QUALITY_PRESETS } from '../../utils/constants';

/**
 * Quality preset selector (SD / HD / FHD+ / 4K) with sliding active indicator.
 * @param {Object} props
 * @param {string} props.value
 * @param {Function} props.onChange
 * @param {boolean} props.disabled
 */
export function QualitySelector({ value = 'HD', onChange, disabled = false }) {
  const presets = Object.entries(QUALITY_PRESETS);

  return (
    <div style={{ flex: 1, minWidth: '240px' }}>
      <label
        style={{
          display: 'block',
          fontSize: '12px',
          fontWeight: 700,
          color: 'var(--text-secondary)',
          marginBottom: '8px',
          fontFamily: "'Inter', sans-serif",
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          opacity: 0.85,
        }}
      >
        Quality
      </label>
      <div
        style={{
          display: 'flex',
          gap: '2px',
          padding: '3px',
          borderRadius: '8px',
          background: 'var(--surface-2)',
          border: '1px solid var(--border-color)',
          position: 'relative',
        }}
      >
        {presets.map(([key, preset]) => {
          const isActive = value === key;
          return (
            <motion.button
              key={key}
              whileHover={!disabled ? { y: -0.5 } : undefined}
              whileTap={!disabled ? { scale: 0.98 } : undefined}
              onClick={() => !disabled && onChange?.(key)}
              disabled={disabled}
              className="focus-ring"
              style={{
                flex: 1,
                padding: '6px 4px',
                borderRadius: '6px',
                border: 'none',
                background: 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: 700,
                fontFamily: "'Inter', sans-serif",
                cursor: disabled ? 'not-allowed' : 'pointer',
                transition: 'color 0.2s ease',
                opacity: disabled ? 0.5 : 1,
                position: 'relative',
                overflow: 'visible',
              }}
            >
              {/* Sliding Active Pill */}
              {isActive && (
                <motion.div
                  layoutId="active-quality-glow"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'var(--accent-color)',
                    borderRadius: '6px',
                    zIndex: 0,
                    boxShadow: '0 2px 6px rgba(201, 59, 105, 0.15)',
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                />
              )}

              {/* Quality Label Content */}
              <div style={{ position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
                <div style={{ fontWeight: 800, fontSize: '12px' }}>{preset.label}</div>
                <div
                  style={{
                    fontSize: '9px',
                    fontWeight: 500,
                    color: isActive ? '#fff' : 'var(--text-muted)',
                    opacity: isActive ? 0.9 : 0.85,
                    marginTop: '1px',
                    transition: 'color 0.2s ease',
                  }}
                >
                  {preset.description}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

