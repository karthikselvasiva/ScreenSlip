# 🎬 ScreenFlow — Premium Screen Recorder SaaS Application

## Project Identity

**Product Name:** ScreenFlow  
**Tagline:** *Capture. Share. Inspire.*  
**Theme:** Premium SaaS — Light Mulberry  
**Primary Palette:**
- Mulberry Primary: `#C2185B` → `#AD1457` → `#880E4F`
- Mulberry Light: `#F8BBD9` → `#FCE4EC`
- Mulberry Accent: `#E91E8C` (vivid highlight)
- Surface White: `#FDFBFE`
- Neutral Cool: `#F3EEF8` (lilac tint)
- Text Dark: `#1A0A14`
- Text Muted: `#7B5267`
- Glass Border: `rgba(194, 24, 91, 0.12)`

---

## Design Vision

Build a **world-class screen recording SaaS platform** — think Loom meets Linear — using React.js + Vite + Tailwind CSS. The aesthetic is **light mulberry glassmorphism**: soft translucent cards, mulberry gradients, delicate blur effects, and crisp micro-typography. Every surface breathes with subtle depth. Animations are purposeful and refined, not flashy.

**Tone:** Sophisticated, trustworthy, modern-professional  
**Differentiator:** The UI should feel like a funded Series-B SaaS product — polished to perfection, not a side project.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React.js 18 + Vite 5 |
| Styling | Tailwind CSS 3 + custom CSS variables |
| Animation | Framer Motion 11 |
| State | React Context API + useReducer |
| Persistence | IndexedDB (video blobs) + LocalStorage (metadata/settings) |
| Recording | `getDisplayMedia()` + `getUserMedia()` + `MediaRecorder` API |
| Icons | Lucide React |
| Fonts | `Playfair Display` (headings) + `DM Sans` (body) |

> ⚠️ **Zero paid APIs. Zero external recording services. 100% browser-native.**

---

## Color System (CSS Variables)

```css
:root {
  --mulberry-50:  #FDF2F7;
  --mulberry-100: #FCE4EF;
  --mulberry-200: #F8BBD9;
  --mulberry-300: #F48CB5;
  --mulberry-400: #EC4F8A;
  --mulberry-500: #C2185B;   /* Primary */
  --mulberry-600: #AD1457;
  --mulberry-700: #880E4F;
  --mulberry-800: #6A0F3E;
  --mulberry-900: #4A0A2C;

  --surface:      #FDFBFE;
  --surface-2:    #F8F3FB;
  --surface-3:    #F1EAF6;
  --glass-bg:     rgba(255, 255, 255, 0.72);
  --glass-border: rgba(194, 24, 91, 0.14);
  --glass-blur:   16px;

  --text-primary:  #1A0A14;
  --text-secondary:#4A2035;
  --text-muted:    #7B5267;
  --text-ghost:    #B89AAE;

  --shadow-sm:  0 1px 3px rgba(194,24,91,0.08);
  --shadow-md:  0 4px 16px rgba(194,24,91,0.12);
  --shadow-lg:  0 12px 40px rgba(194,24,91,0.18);
  --shadow-glow:0 0 32px rgba(194,24,91,0.25);
}
```

---

## Application Architecture

```
screenflow/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css                    ← Global styles, CSS vars, Tailwind directives
    │
    ├── contexts/
    │   ├── AppContext.jsx           ← Global app state (theme, settings)
    │   ├── RecorderContext.jsx      ← Recording state machine
    │   └── StorageContext.jsx       ← IndexedDB + LocalStorage bridge
    │
    ├── layouts/
    │   └── MainLayout.jsx           ← Sidebar + Header + Content wrapper
    │
    ├── pages/
    │   ├── Dashboard.jsx            ← Stats, recent recordings, quick record
    │   ├── Recorder.jsx             ← Live recording interface
    │   ├── History.jsx              ← All recordings: search, sort, preview
    │   └── Settings.jsx             ← Preferences, storage, shortcuts
    │
    ├── components/
    │   ├── Sidebar/
    │   │   ├── Sidebar.jsx
    │   │   └── NavItem.jsx
    │   ├── Header/
    │   │   └── Header.jsx
    │   ├── Recording/
    │   │   ├── RecordingControls.jsx   ← Start/Pause/Resume/Stop buttons
    │   │   ├── RecordingIndicator.jsx  ← Live red dot + pulse
    │   │   ├── Timer.jsx               ← HH:MM:SS live timer
    │   │   ├── QualitySelector.jsx     ← 720p / 1080p / 4K
    │   │   └── AudioToggle.jsx         ← Mic + System audio toggles
    │   ├── Video/
    │   │   ├── VideoCard.jsx           ← Thumbnail, meta, action menu
    │   │   ├── VideoPreviewModal.jsx   ← Fullscreen preview player
    │   │   └── VideoGrid.jsx           ← Grid/List layout switcher
    │   ├── Dashboard/
    │   │   ├── StatCard.jsx            ← Animated metric card
    │   │   ├── ActivityChart.jsx       ← Weekly recording activity
    │   │   └── RecentList.jsx          ← Last 5 recordings
    │   ├── UI/
    │   │   ├── Button.jsx              ← Variants: primary, ghost, danger
    │   │   ├── Badge.jsx               ← Status badges
    │   │   ├── Modal.jsx               ← Accessible modal shell
    │   │   ├── Toast.jsx               ← Toast notification system
    │   │   ├── ToastContainer.jsx
    │   │   ├── EmptyState.jsx          ← Illustrated empty states
    │   │   ├── LoadingSpinner.jsx
    │   │   ├── SearchBar.jsx
    │   │   └── Tooltip.jsx
    │   └── Settings/
    │       ├── SettingsSection.jsx
    │       ├── StorageUsage.jsx        ← Visual storage meter
    │       └── ShortcutRow.jsx
    │
    ├── hooks/
    │   ├── useRecorder.js             ← Core MediaRecorder logic
    │   ├── useIndexedDB.js            ← CRUD for video blobs
    │   ├── useLocalStorage.js         ← Settings/metadata persistence
    │   ├── useTimer.js                ← Precise recording timer
    │   ├── useToast.js                ← Toast queue management
    │   └── useKeyboardShortcuts.js    ← Global hotkey bindings
    │
    ├── services/
    │   ├── recorderService.js         ← getDisplayMedia + getUserMedia setup
    │   └── storageService.js          ← IndexedDB schema + operations
    │
    └── utils/
        ├── formatters.js              ← Duration, filesize, date helpers
        ├── constants.js               ← Quality presets, DB config
        └── browserCompat.js           ← Feature detection + warnings
```

---

## Feature Specifications

### 1. Screen Recording Engine

```
RECORDING SOURCES (user selects via browser picker):
  ☐ Entire screen
  ☐ Specific application window  
  ☐ Browser tab (with/without audio)

AUDIO CAPTURE:
  ☐ Microphone (getUserMedia)
  ☐ System/tab audio (getDisplayMedia with audio:true)
  ☐ Both mixed via AudioContext
  ☐ None (silent recording)

QUALITY PRESETS:
  Name     | Resolution | Bitrate  | FPS
  ---------|------------|----------|----
  SD       | 720p       | 2.5 Mbps | 30
  HD       | 1080p      | 5 Mbps   | 30
  FHD+     | 1080p      | 8 Mbps   | 60
  4K       | 2160p      | 18 Mbps  | 30

CODEC PRIORITY (auto-detect support):
  1. video/webm;codecs=vp9,opus
  2. video/webm;codecs=vp8,opus
  3. video/webm

RECORDING STATES:
  idle → requesting → recording → paused → stopping → saved
```

### 2. Recording Flow (Step-by-Step)

```
1. User clicks "Start Recording" (Recorder page or Dashboard quick-record)
2. recorderService.requestDisplayMedia() called
   → browser permission dialog appears
   → user picks screen / window / tab
3. If mic/audio enabled: getUserMedia() called in parallel
4. Streams merged → MediaRecorder initialized with quality codec
5. Recording begins:
   - Timer starts (useTimer hook)
   - Live indicator shown (pulsing red dot)
   - Page title updates: "● 00:23 — ScreenFlow"
   - Chunks collected: recorder.ondataavailable
6. User can:
   - Pause  → recorder.pause() + timer pauses
   - Resume → recorder.resume() + timer resumes
   - Stop   → recorder.stop() triggered
7. On stop:
   - Blob assembled from chunks
   - Thumbnail generated (canvas frame capture)
   - storageService.saveRecording(blob, metadata) called
   - IndexedDB: stores video blob
   - LocalStorage: stores {id, title, duration, size, date, thumbnail, quality}
8. Success toast: "Recording saved — 2m 14s"
9. Redirect to History page, new recording highlighted
```

### 3. Video Management (History Page)

```
DISPLAY:
  - Grid view (default): 3-col card layout with thumbnails
  - List view: compact rows
  - Toggle between views (persisted in LocalStorage)

SEARCH:
  - Live search by recording title
  - Debounced 300ms

SORT OPTIONS:
  - Newest first (default)
  - Oldest first
  - Longest duration
  - Shortest duration
  - Largest file
  - Smallest file

CARD ACTIONS (three-dot menu):
  ✦ Preview    → open VideoPreviewModal
  ✦ Download   → trigger blob URL download as .webm
  ✦ Rename     → inline edit
  ✦ Delete     → confirmation modal → remove from DB + LocalStorage

BULK ACTIONS:
  - Select multiple → Delete selected
  - Select all checkbox
```

### 4. Dashboard

```
STAT CARDS (animated on mount with staggered delay):
  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
  │ Total Recordings │ │ Total Duration   │ │ Storage Used     │ │ Avg Duration     │
  │     [count]      │ │   [HH:MM:SS]     │ │    [X.X MB]      │ │    [MM:SS]       │
  └──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘

ACTIVITY CHART:
  - Bar chart: last 7 days, recordings per day
  - Built with SVG (no chart library dependency)

RECENT RECORDINGS:
  - Last 5 recordings as compact list rows
  - Click to open preview

QUICK RECORD BUTTON:
  - Large CTA in hero section
  - Shortcut hint: ⌘ + Shift + R
```

### 5. Settings Page

```
SECTIONS:

Recording Defaults
  - Default quality (dropdown)
  - Default audio source (mic / system / both / none)
  - Auto-name format (Date+Time / Custom prefix)
  - Countdown before recording (0s / 3s / 5s)

Storage
  - Visual storage bar (used / estimated available)
  - "Clear all recordings" with confirmation
  - Export all as ZIP (future-ready placeholder)

Appearance  
  - Theme: Light (default) / Dark / System
  - Sidebar: Expanded / Collapsed

Keyboard Shortcuts
  ⌘ Shift R   → Start/Stop recording
  ⌘ Shift P   → Pause/Resume
  ⌘ Shift H   → Go to History
  Escape       → Cancel recording

About
  - Version, browser compatibility status
  - Feature detection results (WebM, getDisplayMedia, etc.)
```

---

## UI/UX Specifications

### Sidebar Navigation

```
Width: 240px expanded / 64px collapsed (animated transition)
Background: Glass — rgba(255,255,255,0.82) with backdrop-blur-xl
Border-right: 1px solid var(--glass-border)

Nav Items:
  ⊞ Dashboard    /
  ● Recorder     /recorder
  ▦ History      /history
  ⚙ Settings     /settings

Active state: mulberry-500 background pill, white icon+text
Hover state:  mulberry-50 background, mulberry-600 text
Logo: "ScreenFlow" in Playfair Display, mulberry gradient
```

### Header

```
Height: 64px
Background: glass (same as sidebar)
Content:
  Left:  Page title (current route name)
  Right: [Search] [Storage indicator] [Quick Record CTA]
Quick Record: mulberry gradient button, rounded-full, subtle glow shadow
```

### Glass Card Pattern

```css
.glass-card {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(194, 24, 91, 0.12);
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(194, 24, 91, 0.08);
}
```

### Recording Indicator (Live)

```
Position: Top-right of recorder page + favicon update
Visual: Red dot (6px) with infinite CSS pulse animation
Text: "● REC  00:23" in monospace
Color: #EF4444 dot, mulberry text
Animation: scale pulse 1→1.4→1 at 1s interval
```

### Framer Motion Animations

```javascript
// Page transitions
const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2 } }
}

// Stagger children (stat cards, video cards)
const containerVariants = {
  animate: { transition: { staggerChildren: 0.07 } }
}

// Card entry
const cardVariants = {
  initial: { opacity: 0, y: 20, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4 } }
}

// Record button pulse (during recording)
const recordPulse = {
  animate: { scale: [1, 1.06, 1], boxShadow: ['0 0 0 0 rgba(239,68,68,0)', '0 0 0 12px rgba(239,68,68,0.2)', '0 0 0 0 rgba(239,68,68,0)'] },
  transition: { duration: 1.4, repeat: Infinity }
}
```

### Toast Notifications

```
Position: Bottom-right
Types:
  ✅ success — green-50 bg, green-600 text ("Recording saved")
  ❌ error   — red-50 bg, red-600 text ("Permission denied")
  ⚠️ warning — amber-50 bg, amber-700 text ("Storage nearly full")
  ℹ️ info    — mulberry-50 bg, mulberry-600 text ("Recording paused")

Animation: slide-up + fade in, auto-dismiss 4s
Max stack: 3 toasts visible
```

---

## Error Handling Matrix

| Error | Detection | User Message | Recovery Action |
|---|---|---|---|
| Permission denied | `DOMException: NotAllowedError` | "Screen access was denied. Please allow screen sharing in your browser." | Show retry button |
| Browser unsupported | `!navigator.mediaDevices.getDisplayMedia` | "Your browser doesn't support screen recording. Try Chrome 72+." | Link to Chrome |
| Recording interrupted | `MediaRecorder error` event | "Recording was interrupted unexpectedly." | Offer to save partial |
| Storage full | IndexedDB quota error | "Storage is full. Delete old recordings to continue." | Link to History |
| Audio unavailable | `getUserMedia` rejection | "Microphone not available. Recording without audio." | Continue silently |
| No recordings | Empty IndexedDB on History load | Illustrated empty state with "Start your first recording" CTA | — |

---

## IndexedDB Schema

```javascript
Database: 'ScreenFlowDB'  version: 1

Object Store: 'recordings'
  keyPath: 'id'  (auto-increment)
  Indexes:
    - 'createdAt' (non-unique, for date sorting)

Record shape:
{
  id: number,            // auto-increment primary key
  blob: Blob,            // raw webm video data
  thumbnail: string,     // base64 canvas capture (first frame)
  mimeType: string,      // 'video/webm;codecs=vp9'
  createdAt: number,     // Date.now()
}
```

## LocalStorage Schema

```javascript
Key: 'screenflow_recordings'
Value: JSON array of recording metadata:
[{
  id: number,
  title: string,         // "Recording — Jun 12, 2025 · 3:42 PM"
  duration: number,      // seconds
  fileSize: number,      // bytes
  quality: string,       // 'HD' | 'FHD+' | '4K' | 'SD'
  audioSource: string,   // 'mic' | 'system' | 'both' | 'none'
  createdAt: number,     // timestamp
  thumbnail: string,     // base64
}]

Key: 'screenflow_settings'
Value: {
  defaultQuality: 'HD',
  defaultAudio: 'mic',
  theme: 'light',
  sidebarCollapsed: false,
  autoNameFormat: 'datetime',
  countdownSeconds: 3,
}
```

---

## Component Implementation Notes

### `useRecorder` Hook — State Machine

```javascript
States: 'idle' | 'requesting' | 'countdown' | 'recording' | 'paused' | 'stopping' | 'saving' | 'error'

Actions:
  startRecording(options)   → transitions idle → requesting → countdown → recording
  pauseRecording()          → recording → paused
  resumeRecording()         → paused → recording
  stopRecording()           → recording/paused → stopping → saving → idle
  cancelRecording()         → any → idle (discards chunks)

Exposed values:
  state, duration, chunks[], streamRef, recorderRef,
  startRecording, pauseRecording, resumeRecording, stopRecording
```

### `storageService.js`

```javascript
// Initialize DB (called on app mount)
initDB() → opens 'ScreenFlowDB', creates object stores

// Save
saveRecording(blob, metadata) → writes to IndexedDB + LocalStorage

// Fetch all blobs
getAllRecordings() → returns [{id, blob, ...}]

// Delete
deleteRecording(id) → removes from IndexedDB + LocalStorage

// Get storage estimate
getStorageEstimate() → navigator.storage.estimate()
```

### `VideoCard.jsx` — Key Behaviors

```
- Thumbnail: display canvas-captured base64 image
- On hover: subtle scale(1.02) transform, shadow intensifies
- Duration badge: bottom-left overlay (HH:MM:SS)
- Quality badge: top-right (HD / FHD+)
- Three-dot menu: appears on hover, Framer Motion fade-in
- Actions: Preview, Download, Rename, Delete
- Delete: opens confirmation modal before executing
```

### `VideoPreviewModal.jsx`

```
- Full-width modal (max-w-4xl)
- Native HTML5 <video> player with controls
- Blob URL created via URL.createObjectURL()
- Revokes URL on modal close (memory cleanup)
- Shows metadata: duration, size, quality, recorded date
- Download button inside modal
- Close via Escape key or backdrop click
```

---

## Performance Requirements

- App initial load: < 2s (Vite optimized build)
- Recorder page render: < 100ms (no heavy deps)
- IndexedDB write (after stop): non-blocking, background
- History page with 100 recordings: smooth 60fps scroll
- Blob URLs: always revoked after use (prevent memory leaks)
- Chunk interval: 1000ms (timeslice) for responsive stop behavior

---

## Keyboard Shortcuts Implementation

```javascript
// useKeyboardShortcuts.js
const shortcuts = {
  'Meta+Shift+KeyR': () => toggleRecording(),
  'Meta+Shift+KeyP': () => togglePause(),
  'Meta+Shift+KeyH': () => navigate('/history'),
  'Escape':          () => cancelRecording(),
}
// Uses addEventListener on document, cleaned up on unmount
// Displayed in Settings page as visual shortcut table
```

---

## Electron-Ready Architecture Notes

Structure the app so Electron integration requires only:

1. Adding `electron/main.js` entry point
2. Replacing `vite.config.js` base path
3. No code changes to React app itself

Ensure:
- No `window.location` hardcoding
- All paths relative
- `contextBridge` compatible (no direct Node.js calls in renderer)
- `desktopCapturer` can replace `getDisplayMedia` with adapter pattern

---

## Output Checklist

Generate **all files listed in the project structure** above. Each file must be:

- [ ] Complete — no TODOs, no placeholder comments
- [ ] Functional — real recording logic using browser APIs
- [ ] Styled — Tailwind classes + CSS variables for mulberry theme
- [ ] Animated — Framer Motion where specified
- [ ] Error-handled — try/catch with user-facing messages
- [ ] Typed-safe — PropTypes or JSDoc annotations
- [ ] Clean — consistent formatting, named exports

**Do not use:**
- Any `setTimeout` mock to simulate recording
- Placeholder blob data
- Fake localStorage reads
- Hardcoded video URLs
- Any npm package that wraps MediaRecorder (use raw API)

**The application must actually record the screen when built and run in a Chromium browser.**

---

## Build & Run

```bash
npm create vite@latest screenflow -- --template react
cd screenflow
npm install tailwindcss @tailwindcss/vite framer-motion lucide-react
npx tailwindcss init -p
npm run dev
```

Expected result: Fully functional screen recorder running at `http://localhost:5173`
