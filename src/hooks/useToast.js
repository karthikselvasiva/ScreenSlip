import { useState, useCallback, useRef } from 'react';
import { TOAST_DURATION_MS, MAX_TOASTS } from '../utils/constants';

let toastId = 0;

/**
 * Toast notification queue management hook.
 * @returns {Object}
 */
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const removeToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'info') => {
      const id = ++toastId;
      const toast = { id, message, type, createdAt: Date.now() };

      setToasts((prev) => {
        const next = [...prev, toast];
        // Trim to max visible
        if (next.length > MAX_TOASTS) {
          const removed = next.shift();
          if (removed && timersRef.current[removed.id]) {
            clearTimeout(timersRef.current[removed.id]);
            delete timersRef.current[removed.id];
          }
        }
        return next;
      });

      // Auto-dismiss
      timersRef.current[id] = setTimeout(() => {
        removeToast(id);
      }, TOAST_DURATION_MS);

      return id;
    },
    [removeToast]
  );

  const success = useCallback((message) => addToast(message, 'success'), [addToast]);
  const error = useCallback((message) => addToast(message, 'error'), [addToast]);
  const warning = useCallback((message) => addToast(message, 'warning'), [addToast]);
  const info = useCallback((message) => addToast(message, 'info'), [addToast]);

  return { toasts, addToast, removeToast, success, error, warning, info };
}
