/**
 * ScreenSlip Browser Compatibility
 * Feature detection for screen recording capabilities.
 */

/**
 * Check if getDisplayMedia is supported
 * @returns {boolean}
 */
export function isScreenCaptureSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
}

/**
 * Check if MediaRecorder is supported
 * @returns {boolean}
 */
export function isMediaRecorderSupported() {
  return typeof MediaRecorder !== 'undefined';
}

/**
 * Check if getUserMedia (microphone) is supported
 * @returns {boolean}
 */
export function isMicrophoneSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

/**
 * Check if IndexedDB is supported
 * @returns {boolean}
 */
export function isIndexedDBSupported() {
  return !!window.indexedDB;
}

/**
 * Detect supported MIME type from a priority list
 * @param {string[]} codecList
 * @returns {string|null} the first supported MIME type, or null
 */
export function getSupportedMimeType(codecList) {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const codec of codecList) {
    if (MediaRecorder.isTypeSupported(codec)) {
      return codec;
    }
  }
  return null;
}

/**
 * Run all compatibility checks and return a summary
 * @returns {Object} compatibility report
 */
export function getCompatibilityReport() {
  return {
    screenCapture: {
      supported: isScreenCaptureSupported(),
      label: 'Screen Capture (getDisplayMedia)',
    },
    mediaRecorder: {
      supported: isMediaRecorderSupported(),
      label: 'MediaRecorder API',
    },
    microphone: {
      supported: isMicrophoneSupported(),
      label: 'Microphone (getUserMedia)',
    },
    indexedDB: {
      supported: isIndexedDBSupported(),
      label: 'IndexedDB Storage',
    },
    webm: {
      supported: typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm'),
      label: 'WebM Format',
    },
    vp9: {
      supported: typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm;codecs=vp9'),
      label: 'VP9 Codec',
    },
    vp8: {
      supported: typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm;codecs=vp8'),
      label: 'VP8 Codec',
    },
  };
}

/**
 * Get a human-readable browser name
 * @returns {string}
 */
export function getBrowserName() {
  const ua = navigator.userAgent;
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Safari')) return 'Safari';
  return 'Unknown';
}
