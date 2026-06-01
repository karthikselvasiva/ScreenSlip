import React from 'react';

/**
 * Keyboard shortcut display row.
 * @param {Object} props
 * @param {string[]} props.keys - key labels
 * @param {string} props.action - description
 */
export function ShortcutRow({ keys = [], action }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 0',
        borderBottom: '1px solid var(--glass-border)',
      }}
    >
      <span
        style={{
          fontSize: '13px',
          color: 'var(--text-secondary)',
          fontFamily: "'DM Sans', sans-serif",
          fontWeight: 500,
        }}
      >
        {action}
      </span>
      <div style={{ display: 'flex', gap: '4px' }}>
        {keys.map((key, i) => (
          <React.Fragment key={i}>
            <kbd
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3px 8px',
                fontSize: '11px',
                fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif",
                color: 'var(--text-secondary)',
                background: 'var(--surface-2)',
                border: '1px solid var(--glass-border)',
                borderRadius: '6px',
                minWidth: '28px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              }}
            >
              {key}
            </kbd>
            {i < keys.length - 1 && (
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '11px',
                  color: 'var(--text-ghost)',
                }}
              >
                +
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
