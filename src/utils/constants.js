/**
 * ScreenSlip Constants
 * Quality presets, DB configuration, codec priority, and default settings.
 */

/** Quality presets for screen recording */
export const QUALITY_PRESETS = {
  SD: {
    label: 'SD',
    description: '720p · 30fps',
    width: 1280,
    height: 720,
    frameRate: 30,
    videoBitsPerSecond: 2_500_000,
  },
  HD: {
    label: 'HD',
    description: '1080p · 30fps',
    width: 1920,
    height: 1080,
    frameRate: 30,
    videoBitsPerSecond: 5_000_000,
  },
  'FHD+': {
    label: 'FHD+',
    description: '1080p · 60fps',
    width: 1920,
    height: 1080,
    frameRate: 60,
    videoBitsPerSecond: 8_000_000,
  },
  '4K': {
    label: '4K',
    description: '2160p · 30fps',
    width: 3840,
    height: 2160,
    frameRate: 30,
    videoBitsPerSecond: 18_000_000,
  },
};

/** Codec priority list — auto-detect browser support */
export const CODEC_PRIORITY = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

/** IndexedDB configuration */
export const DB_CONFIG = {
  name: 'ScreenSlipDB',
  version: 1,
  storeName: 'recordings',
};

/** LocalStorage keys */
export const STORAGE_KEYS = {
  recordings: 'screenflow_recordings',
  settings: 'screenflow_settings',
  viewMode: 'screenflow_view_mode',
};

/** Default app settings */
export const DEFAULT_SETTINGS = {
  defaultQuality: 'HD',
  defaultAudio: 'both',
  theme: 'light',
  sidebarCollapsed: false,
  autoNameFormat: 'datetime',
  countdownSeconds: 3,
};

/** Audio source options */
export const AUDIO_SOURCES = {
  mic: { label: 'Microphone', description: 'Capture microphone audio' },
  system: { label: 'System Audio', description: 'Capture all desktop/system audio' },
  both: { label: 'Both', description: 'Mic + all system audio mixed' },
  none: { label: 'None', description: 'Silent recording' },
};

/** Recording states */
export const RECORDING_STATES = {
  IDLE: 'idle',
  REQUESTING: 'requesting',
  COUNTDOWN: 'countdown',
  RECORDING: 'recording',
  PAUSED: 'paused',
  STOPPING: 'stopping',
  SAVING: 'saving',
  ERROR: 'error',
};

/** Sort options for History page */
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'longest', label: 'Longest Duration' },
  { value: 'shortest', label: 'Shortest Duration' },
  { value: 'largest', label: 'Largest File' },
  { value: 'smallest', label: 'Smallest File' },
];

/** Keyboard shortcuts */
export const KEYBOARD_SHORTCUTS = [
  { keys: ['Ctrl', 'Shift', 'R'], action: 'Start / Stop Recording', id: 'toggle-record' },
  { keys: ['Ctrl', 'Shift', 'P'], action: 'Pause / Resume', id: 'toggle-pause' },
  { keys: ['Ctrl', 'Shift', 'H'], action: 'Go to History', id: 'go-history' },
  { keys: ['Escape'], action: 'Cancel Recording', id: 'cancel' },
];

/** Chunk collection interval in ms */
export const CHUNK_INTERVAL_MS = 1000;

/** Toast auto-dismiss duration in ms */
export const TOAST_DURATION_MS = 4000;

/** Max visible toasts */
export const MAX_TOASTS = 3;

/** Search debounce delay in ms */
export const SEARCH_DEBOUNCE_MS = 300;
