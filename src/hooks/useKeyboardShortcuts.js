import { useEffect, useCallback, useRef } from 'react';

/**
 * Global keyboard shortcuts hook.
 * @param {Object} handlers - { onToggleRecord, onTogglePause, onGoHistory, onCancel }
 * @param {Object} options - { enabled }
 */
export function useKeyboardShortcuts(handlers = {}, options = {}) {
  const { enabled = true } = options;

  // Grace period: ignore shortcuts for the first 2s after mount
  // to prevent conflicts with browser reload shortcuts (Ctrl+Shift+R, etc.)
  const readyRef = useRef(false);
  useEffect(() => {
    const timer = setTimeout(() => { readyRef.current = true; }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleKeyDown = useCallback(
    (event) => {
      if (!enabled || !readyRef.current) return;

      // Don't trigger shortcuts when typing in inputs
      const target = event.target;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Only allow Escape in inputs
        if (event.key !== 'Escape') return;
      }

      const isCtrlOrMeta = event.ctrlKey || event.metaKey;

      // Ctrl/Cmd + Shift + S → Toggle recording
      // NOTE: Intentionally NOT using Ctrl+Shift+R to avoid conflicting
      // with the browser's hard-refresh shortcut.
      if (isCtrlOrMeta && event.shiftKey && event.code === 'KeyS') {
        event.preventDefault();
        handlers.onToggleRecord?.();
        return;
      }

      // Ctrl/Cmd + Shift + P → Toggle pause
      if (isCtrlOrMeta && event.shiftKey && event.code === 'KeyP') {
        event.preventDefault();
        handlers.onTogglePause?.();
        return;
      }

      // Ctrl/Cmd + Shift + H → Go to history
      if (isCtrlOrMeta && event.shiftKey && event.code === 'KeyH') {
        event.preventDefault();
        handlers.onGoHistory?.();
        return;
      }

      // Escape → Cancel recording
      if (event.key === 'Escape') {
        handlers.onCancel?.();
        return;
      }
    },
    [enabled, handlers]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
