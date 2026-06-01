import React, { useState } from 'react';

/**
 * Simple tooltip on hover.
 * @param {Object} props
 * @param {string} props.text
 * @param {React.ReactNode} props.children
 * @param {'top'|'bottom'} props.position
 */
export function Tooltip({ text, children, position = 'top' }) {
  const [visible, setVisible] = useState(false);

  const tooltipStyle = {
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
    ...(position === 'top' ? { bottom: 'calc(100% + 8px)' } : { top: 'calc(100% + 8px)' }),
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
    color: '#fff',
    background: 'var(--text-primary)',
    borderRadius: '8px',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    opacity: visible ? 1 : 0,
    transition: 'opacity 0.15s ease',
    zIndex: 100,
    boxShadow: 'var(--shadow-md)',
  };

  return (
    <div
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      <div style={tooltipStyle}>{text}</div>
    </div>
  );
}
