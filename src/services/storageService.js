/**
 * ScreenSlip Storage Service
 * IndexedDB and LocalStorage operations for video recording persistence.
 */

import { DB_CONFIG, STORAGE_KEYS, DEFAULT_SETTINGS } from '../utils/constants';

let db = null;

/**
 * Initialize the IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
export function initDB() {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_CONFIG.name, DB_CONFIG.version);

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(DB_CONFIG.storeName)) {
        const store = database.createObjectStore(DB_CONFIG.storeName, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onerror = (event) => {
      reject(new Error(`IndexedDB error: ${event.target.error?.message || 'Unknown error'}`));
    };
  });
}

/**
 * Save a recording blob to IndexedDB
 * @param {Blob} blob - Video blob
 * @param {string} mimeType - MIME type
 * @param {string} thumbnail - Base64 thumbnail
 * @returns {Promise<number>} record ID
 */
export async function saveRecordingBlob(blob, mimeType, thumbnail) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DB_CONFIG.storeName, 'readwrite');
    const store = transaction.objectStore(DB_CONFIG.storeName);

    const record = {
      blob,
      thumbnail,
      mimeType,
      createdAt: Date.now(),
    };

    const request = store.add(record);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('Failed to save recording to IndexedDB'));
  });
}

/**
 * Get a recording blob by ID
 * @param {number} id
 * @returns {Promise<Object|null>}
 */
export async function getRecordingBlob(id) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DB_CONFIG.storeName, 'readonly');
    const store = transaction.objectStore(DB_CONFIG.storeName);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(new Error('Failed to read recording from IndexedDB'));
  });
}

/**
 * Delete a recording blob by ID
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deleteRecordingBlob(id) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DB_CONFIG.storeName, 'readwrite');
    const store = transaction.objectStore(DB_CONFIG.storeName);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('Failed to delete recording from IndexedDB'));
  });
}

/**
 * Delete all recording blobs
 * @returns {Promise<void>}
 */
export async function clearAllRecordingBlobs() {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DB_CONFIG.storeName, 'readwrite');
    const store = transaction.objectStore(DB_CONFIG.storeName);
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('Failed to clear recordings from IndexedDB'));
  });
}

// ─── LocalStorage Helpers ─────────────────────────────────────────

/**
 * Get recordings metadata from LocalStorage
 * @returns {Array}
 */
export function getRecordingsMetadata() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.recordings);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Save recordings metadata to LocalStorage
 * @param {Array} recordings
 */
export function setRecordingsMetadata(recordings) {
  localStorage.setItem(STORAGE_KEYS.recordings, JSON.stringify(recordings));
}

/**
 * Add a recording metadata entry
 * @param {Object} metadata
 */
export function addRecordingMetadata(metadata) {
  const recordings = getRecordingsMetadata();
  recordings.unshift(metadata);
  setRecordingsMetadata(recordings);
}

/**
 * Update a recording metadata entry by ID
 * @param {number} id
 * @param {Object} updates
 */
export function updateRecordingMetadata(id, updates) {
  const recordings = getRecordingsMetadata();
  const index = recordings.findIndex((r) => r.id === id);
  if (index !== -1) {
    recordings[index] = { ...recordings[index], ...updates };
    setRecordingsMetadata(recordings);
  }
}

/**
 * Delete a recording metadata entry by ID
 * @param {number} id
 */
export function deleteRecordingMetadata(id) {
  const recordings = getRecordingsMetadata();
  setRecordingsMetadata(recordings.filter((r) => r.id !== id));
}

/**
 * Delete multiple recording metadata entries
 * @param {number[]} ids
 */
export function deleteMultipleRecordingMetadata(ids) {
  const recordings = getRecordingsMetadata();
  setRecordingsMetadata(recordings.filter((r) => !ids.includes(r.id)));
}

/**
 * Clear all recordings metadata
 */
export function clearAllRecordingsMetadata() {
  localStorage.setItem(STORAGE_KEYS.recordings, JSON.stringify([]));
}

/**
 * Get app settings from LocalStorage
 * @returns {Object}
 */
export function getSettings() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.settings);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/**
 * Save app settings to LocalStorage
 * @param {Object} settings
 */
export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

/**
 * Get storage usage estimate
 * @returns {Promise<{usage: number, quota: number}>}
 */
export async function getStorageEstimate() {
  if (navigator.storage && navigator.storage.estimate) {
    const estimate = await navigator.storage.estimate();
    return {
      usage: estimate.usage || 0,
      quota: estimate.quota || 0,
    };
  }
  return { usage: 0, quota: 0 };
}

/**
 * Full save: stores blob in IndexedDB and metadata in LocalStorage
 * @param {Blob} blob
 * @param {Object} metadata - { title, duration, quality, audioSource, thumbnail }
 * @returns {Promise<number>} record ID
 */
export async function saveRecording(blob, metadata) {
  const mimeType = metadata.mimeType || 'video/webm';
  const thumbnail = metadata.thumbnail || '';

  const id = await saveRecordingBlob(blob, mimeType, thumbnail);

  addRecordingMetadata({
    id,
    title: metadata.title,
    duration: metadata.duration,
    fileSize: blob.size,
    quality: metadata.quality,
    audioSource: metadata.audioSource,
    createdAt: Date.now(),
    thumbnail,
  });

  return id;
}

/**
 * Full delete: removes from both IndexedDB and LocalStorage
 * @param {number} id
 */
export async function deleteRecording(id) {
  await deleteRecordingBlob(id);
  deleteRecordingMetadata(id);
}

/**
 * Bulk delete recordings
 * @param {number[]} ids
 */
export async function deleteMultipleRecordings(ids) {
  await Promise.all(ids.map((id) => deleteRecordingBlob(id)));
  deleteMultipleRecordingMetadata(ids);
}

/**
 * Clear everything
 */
export async function clearAllRecordings() {
  await clearAllRecordingBlobs();
  clearAllRecordingsMetadata();
}
