import React from 'react';
import { motion, AnimateSharedLayout } from 'framer-motion';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { AUDIO_SOURCES } from '../../utils/constants';

/**
 * Audio source toggle buttons with sliding layout indicator.
 * @param {Object} props
 * @param {string} props.value - 'mic' | 'system' | 'both' | 'none'
 * @param {Function} props.onChange
 * @param {boolean} props.disabled
 */
export function AudioToggle({ value = 'mic', onChange, disabled = false }) {
  const options = [
    { key: 'both', icon: <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}><Mic size={13} /><Volume2 size={13} /></div>, label: 'Both' },
    { key: 'mic', icon: <Mic size={14} />, label: 'Mic' },
    { key: 'system', icon: <Volume2 size={14} />, label: 'System' },
    { key: 'none', icon: <MicOff size={14} />, label: 'None' },
  ];

  return (
    <div style={{ flex: 1, minWidth: '300px' }}>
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
        Audio Source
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
        {options.map((opt) => {
          const isActive = value === opt.key;
          return (
            <motion.button
              key={opt.key}
              whileHover={!disabled ? { y: -0.5 } : undefined}
              whileTap={!disabled ? { scale: 0.98 } : undefined}
              onClick={() => !disabled && onChange?.(opt.key)}
              disabled={disabled}
              className="focus-ring"
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                padding: '8px 4px',
                borderRadius: '6px',
                border: 'none',
                background: 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                fontSize: '12px',
                fontWeight: 650,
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
                  layoutId="active-audio-glow"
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

              {/* Label Content */}
              <span style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '5px', 
                position: 'relative', 
                zIndex: 1,
                pointerEvents: 'none'
              }}>
                {opt.icon}
                <span>{opt.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

