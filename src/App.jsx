import React, { useState } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider } from './contexts/AppContext';
import { StorageProvider } from './contexts/StorageContext';
import { RecorderProvider } from './contexts/RecorderContext';
import { MainLayout } from './layouts/MainLayout';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useRecorderContext } from './contexts/RecorderContext';
import { SplashScreen } from './components/UI/SplashScreen';
import Dashboard from './pages/Dashboard';
import Recorder from './pages/Recorder';
import History from './pages/History';
import Settings from './pages/Settings';

/**
 * Inner app component with keyboard shortcuts (needs contexts).
 */
function AppInner() {
  const [showSplash, setShowSplash] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const recorder = useRecorderContext();

  useKeyboardShortcuts({
    onToggleRecord: () => {
      if (showSplash) return;
      if (recorder.isRecording || recorder.isPaused) {
        recorder.stopRecording();
      } else if (recorder.isIdle) {
        navigate('/recorder');
        setTimeout(() => recorder.startRecording(), 300);
      }
    },
    onTogglePause: () => {
      if (showSplash) return;
      if (recorder.isRecording) {
        recorder.pauseRecording();
      } else if (recorder.isPaused) {
        recorder.resumeRecording();
      }
    },
    onGoHistory: () => {
      if (showSplash) return;
      navigate('/history');
    },
    onCancel: () => {
      if (showSplash) return;
      if (!recorder.isIdle) {
        recorder.cancelRecording();
      }
    },
  });

  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <SplashScreen key="splash" onComplete={() => setShowSplash(false)} />
      ) : (
        <motion.div
          key="app-content"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full min-h-screen"
        >
          <Routes location={location}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/recorder" element={<Recorder />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Routes>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Root App component — wraps everything with context providers.
 */
export default function App() {
  return (
    <AppProvider>
      <StorageProvider>
        <RecorderProvider>
          <AppInner />
        </RecorderProvider>
      </StorageProvider>
    </AppProvider>
  );
}
