import React from 'react';
import { Toast } from './Toast';
import { useApp } from '../../contexts/AppContext';

/**
 * Toast notification container — positioned bottom-right.
 */
export function ToastContainer() {
  const { toast } = useApp();

  if (toast.toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none',
      }}
    >
      {toast.toasts.map((t) => (
        <div key={t.id} style={{ pointerEvents: 'auto' }}>
          <Toast
            message={t.message}
            type={t.type}
            onDismiss={() => toast.removeToast(t.id)}
          />
        </div>
      ))}
    </div>
  );
}
