import React from 'react';
import { motion } from 'framer-motion';

const cardVariants = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * Animated metric stat card for the Dashboard.
 * @param {Object} props
 * @param {string} props.title
 * @param {string|number} props.value
 * @param {React.ReactNode} props.icon
 * @param {string} props.subtitle
 * @param {string} props.color - accent color
 * @param {number} [props.progress] - optional progress percentage (0 - 100)
 */
export function StatCard({ title, value, icon, subtitle, color = 'var(--accent-color)', progress }) {
  return (
    <motion.div
      variants={cardVariants}
      className="glass-card"
      whileHover={{ 
        y: -4, 
        boxShadow: 'var(--shadow-lg)',
        borderColor: `${color}35`,
      }}
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '132px',
        height: 'auto',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        transition: 'border-color 0.25s, box-shadow 0.25s, transform 0.25s',
      }}
    >
      {/* Decorative subtle background radial glow */}
      <div 
        style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: `${color}06`,
          filter: 'blur(20px)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            fontFamily: "'Inter', sans-serif",
            letterSpacing: '0.01em',
            textTransform: 'uppercase',
            opacity: 0.85,
          }}
        >
          {title}
        </span>
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: `${color}0c`,
            border: `1px solid ${color}20`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
            boxShadow: `0 2px 8px ${color}08`,
          }}
        >
          {icon}
        </div>
      </div>

      <div>
        <div
          style={{
            fontSize: '28px',
            fontWeight: 800,
            color: 'var(--text-primary)',
            fontFamily: "'Inter', sans-serif",
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.03em',
            lineHeight: 1,
            marginBottom: '4px',
          }}
        >
          {value}
        </div>

        {/* Progress Bar (if provided, e.g. for Storage Used) */}
        {progress !== undefined && (
          <div style={{ marginTop: '12px', marginBottom: '8px', width: '100%' }}>
            <div style={{ 
              height: '5px', 
              width: '100%', 
              background: 'var(--surface-2)', 
              borderRadius: '99px', 
              overflow: 'hidden',
              border: '1px solid var(--border-color)',
            }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{ 
                  height: '100%', 
                  background: `linear-gradient(90deg, ${color}cc, ${color})`, 
                  borderRadius: '99px',
                }} 
              />
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              fontSize: '10px', 
              color: 'var(--text-muted)', 
              marginTop: '4px',
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
            }}>
              <span>Usage</span>
              <span>{Math.round(progress * 10) / 10}%</span>
            </div>
          </div>
        )}

        {subtitle && !progress && (
          <span
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              fontFamily: "'Inter', sans-serif",
              marginTop: '4px',
              display: 'block',
              fontWeight: 500,
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </motion.div>
  );
}

