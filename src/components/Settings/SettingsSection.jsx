import React from 'react';

/**
 * Settings section wrapper with title and description.
 * @param {Object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {React.ReactNode} props.children
 */
export function SettingsSection({ title, description, children }) {
  return (
    <div
      className="glass-card"
      style={{
        padding: '24px',
      }}
    >
      <h3
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: '14px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.015em',
          margin: '0 0 4px 0',
        }}
      >
        {title}
      </h3>
      {description && (
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-muted)',
            margin: '0 0 20px 0',
            lineHeight: 1.4,
          }}
        >
          {description}
        </p>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {children}
      </div>
    </div>
  );
}
