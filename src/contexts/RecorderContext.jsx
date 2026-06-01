import React, { createContext, useContext, useCallback } from 'react';
import { useRecorder } from '../hooks/useRecorder';
import { useApp } from './AppContext';
import { useStorage } from './StorageContext';

const RecorderContext = createContext(null);

/**
 * RecorderProvider — recording state machine exposed to all components.
 */
export function RecorderProvider({ children }) {
  const { settings, toast } = useApp();
  const { save } = useStorage();

  const handleSave = useCallback(
    async (blob, metadata) => {
      try {
        await save(blob, metadata);
        toast.success(`Recording saved — ${metadata.duration ? `${Math.floor(metadata.duration / 60)}m ${metadata.duration % 60}s` : 'Unknown duration'}`);
      } catch (err) {
        toast.error('Failed to save recording: ' + err.message);
      }
    },
    [save, toast]
  );

  const handleError = useCallback(
    (err) => {
      toast.error(err.message);
    },
    [toast]
  );

  const handleWarning = useCallback(
    (msg) => {
      toast.warning?.(msg) || toast.error(msg);
    },
    [toast]
  );

  const recorder = useRecorder({
    onSave: handleSave,
    onError: handleError,
    onWarning: handleWarning,
    settings,
  });

  return (
    <RecorderContext.Provider value={recorder}>
      {children}
    </RecorderContext.Provider>
  );
}

/**
 * Hook to access RecorderContext
 * @returns {Object}
 */
export function useRecorderContext() {
  const context = useContext(RecorderContext);
  if (!context) {
    throw new Error('useRecorderContext must be used within a RecorderProvider');
  }
  return context;
}
