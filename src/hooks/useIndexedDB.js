import { useState, useCallback, useEffect } from 'react';
import {
  initDB,
  getRecordingsMetadata,
  saveRecording,
  deleteRecording,
  deleteMultipleRecordings,
  clearAllRecordings,
  updateRecordingMetadata,
  getRecordingBlob,
  getStorageEstimate,
} from '../services/storageService';

/**
 * React hook wrapping IndexedDB + LocalStorage operations.
 * Manages recordings list state and CRUD operations.
 * @returns {Object}
 */
export function useIndexedDB() {
  const [recordings, setRecordings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [storageEstimate, setStorageEstimate] = useState({ usage: 0, quota: 0 });

  /** Initialize DB and load recordings */
  const initialize = useCallback(async () => {
    try {
      await initDB();
      const metadata = getRecordingsMetadata();
      setRecordings(metadata);
    } catch (error) {
      console.error('Failed to initialize database:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /** Refresh the recordings list from LocalStorage */
  const refreshRecordings = useCallback(() => {
    const metadata = getRecordingsMetadata();
    setRecordings(metadata);
  }, []);

  /** Refresh storage estimate */
  const refreshStorageEstimate = useCallback(async () => {
    const estimate = await getStorageEstimate();
    setStorageEstimate(estimate);
  }, []);

  /** Save a new recording */
  const save = useCallback(async (blob, metadata) => {
    const id = await saveRecording(blob, metadata);
    const updatedRecordings = getRecordingsMetadata();
    setRecordings(updatedRecordings);
    await refreshStorageEstimate();
    return id;
  }, [refreshStorageEstimate]);

  /** Delete a single recording */
  const remove = useCallback(async (id) => {
    await deleteRecording(id);
    const updatedRecordings = getRecordingsMetadata();
    setRecordings(updatedRecordings);
    await refreshStorageEstimate();
  }, [refreshStorageEstimate]);

  /** Delete multiple recordings */
  const removeMultiple = useCallback(async (ids) => {
    await deleteMultipleRecordings(ids);
    const updatedRecordings = getRecordingsMetadata();
    setRecordings(updatedRecordings);
    await refreshStorageEstimate();
  }, [refreshStorageEstimate]);

  /** Clear all recordings */
  const clearAll = useCallback(async () => {
    await clearAllRecordings();
    setRecordings([]);
    setStorageEstimate((prev) => ({ ...prev, usage: 0 }));
    await refreshStorageEstimate();
  }, [refreshStorageEstimate]);

  /** Rename a recording */
  const rename = useCallback((id, title) => {
    updateRecordingMetadata(id, { title });
    const updatedRecordings = getRecordingsMetadata();
    setRecordings(updatedRecordings);
  }, []);

  /** Get a recording blob for playback */
  const getBlob = useCallback(async (id) => {
    const record = await getRecordingBlob(id);
    return record ? record.blob : null;
  }, []);

  useEffect(() => {
    initialize();
    refreshStorageEstimate();
  }, [initialize, refreshStorageEstimate]);

  return {
    recordings,
    isLoading,
    storageEstimate,
    save,
    remove,
    removeMultiple,
    clearAll,
    rename,
    getBlob,
    refreshRecordings,
    refreshStorageEstimate,
  };
}
