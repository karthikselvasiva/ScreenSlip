import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MonitorPlay, AlertCircle, Sparkles } from 'lucide-react';
import { RecordingControls } from '../components/Recording/RecordingControls';
import { RecordingIndicator } from '../components/Recording/RecordingIndicator';
import { Timer } from '../components/Recording/Timer';
import { QualitySelector } from '../components/Recording/QualitySelector';
import { AudioToggle } from '../components/Recording/AudioToggle';
import { useRecorderContext } from '../contexts/RecorderContext';
import { useApp } from '../contexts/AppContext';
import { RECORDING_STATES } from '../utils/constants';

const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

/**
 * Recorder page — live recording interface with controls, timer, and settings.
 */
export default function Recorder() {
  const recorder = useRecorderContext();
  const { settings, updateSetting } = useApp();
  const [quality, setQuality] = useState(settings.defaultQuality || 'HD');
  const [audioSource, setAudioSource] = useState(settings.defaultAudio || 'both');

  const isActive = !recorder.isIdle && !recorder.isError;
  const isRecording = recorder.isRecording;
  const isPaused = recorder.isPaused;

  // Auto-clear stale errors from previous sessions on mount
  useEffect(() => {
    if (recorder.isError) {
      recorder.clearError();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = () => {
    recorder.startRecording({ quality, audioSource });
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '760px', margin: '0 auto', paddingBottom: '24px' }}
    >
      {/* Main Capturing Console */}
      <div
        className="glass-card"
        style={{
          padding: '24px',
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
        }}
      >
        {/* Soft atmospheric gradient background sweep */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '400px',
            height: '240px',
            borderRadius: '50%',
            background: isRecording
              ? 'radial-gradient(circle, rgba(201, 59, 105, 0.05), transparent 75%)'
              : 'radial-gradient(circle, rgba(99, 102, 241, 0.05), transparent 75%)',
            pointerEvents: 'none',
            transition: 'background 0.5s ease',
          }}
        />

        {/* Capturing Studio Bezel Viewport */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '40px 24px',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '220px',
            boxShadow: isRecording
              ? '0 0 0 2px var(--accent-color), var(--shadow-lg)'
              : isPaused
                ? '0 0 0 2px #F59E0B, var(--shadow-lg)'
                : 'inset 0 1px 4px rgba(0, 0, 0, 0.02)',
            transition: 'box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            marginBottom: '20px',
          }}
        >
          {/* Subtle Grid Matrix Background */}
          <div style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.04,
            backgroundImage: `radial-gradient(var(--text-primary) 1px, transparent 0)`,
            backgroundSize: '16px 16px',
            pointerEvents: 'none',
          }} />

          {/* Capturing Animated Laser Scanner Line */}
          {isRecording && (
            <motion.div
              animate={{ y: ['-10px', '220px'] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, var(--accent-color), transparent)',
                opacity: 0.4,
                pointerEvents: 'none',
                zIndex: 2,
              }}
            />
          )}

          <div style={{ position: 'relative', zIndex: 3, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            
            {/* Status Indicator */}
            <div style={{ marginBottom: '14px', minHeight: '28px', display: 'flex', justifyContent: 'center' }}>
              <AnimatePresence mode="wait">
                <RecordingIndicator
                  isRecording={recorder.isRecording}
                  isPaused={recorder.isPaused}
                />
              </AnimatePresence>
            </div>

            {/* Countdown Bezel entry */}
            <AnimatePresence mode="wait">
              {recorder.isCountdown && (
                <motion.div
                  initial={{ scale: 0.6, opacity: 0, filter: 'blur(8px)' }}
                  animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                  exit={{ scale: 1.4, opacity: 0, filter: 'blur(8px)' }}
                  key={recorder.countdown}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  style={{
                    fontSize: '96px',
                    fontWeight: 900,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    color: 'var(--accent-color)',
                    lineHeight: 1,
                    letterSpacing: '-0.04em',
                    textShadow: '0 4px 16px rgba(201, 59, 105, 0.2)',
                  }}
                >
                  {recorder.countdown}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Wobble-free timer display */}
            {!recorder.isCountdown && (
              <div style={{ marginBottom: '12px' }}>
                <Timer
                  elapsed={recorder.duration}
                  isRecording={recorder.isRecording}
                  isPaused={recorder.isPaused}
                />
              </div>
            )}

            {/* Atmospheric idle icon */}
            {recorder.isIdle && !recorder.isCountdown && (
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginBottom: '10px',
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-sm)',
                    color: 'var(--accent-color)',
                  }}
                >
                  <MonitorPlay size={26} strokeWidth={1.5} className="animate-float" />
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Live Controls */}
        <RecordingControls
          state={recorder.state}
          onStart={handleStart}
          onPause={recorder.pauseRecording}
          onResume={recorder.resumeRecording}
          onStop={recorder.stopRecording}
          onCancel={recorder.cancelRecording}
        />

        {/* Error Notification Bar */}
        {recorder.isError && recorder.error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 16px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.15)',
              marginTop: '16px',
              justifyContent: 'center',
            }}
          >
            <AlertCircle size={16} color="#DC2626" />
            <span
              style={{
                fontSize: '13px',
                color: '#DC2626',
                fontWeight: 550,
                fontFamily: "'Inter', sans-serif",
              }}
            >
              {recorder.error}
            </span>
          </motion.div>
        )}
      </div>

      {/* Settings Console (Hidden during capturing session) */}
      {recorder.isIdle && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card"
          style={{
            marginTop: '20px',
            padding: '24px',
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '24px',
              alignItems: 'stretch',
            }}
          >
            <QualitySelector
              value={quality}
              onChange={(q) => {
                setQuality(q);
                updateSetting('defaultQuality', q);
              }}
              disabled={isActive}
            />

            <AudioToggle
              value={audioSource}
              onChange={(a) => {
                setAudioSource(a);
                updateSetting('defaultAudio', a);
              }}
              disabled={isActive}
            />

            {/* Countdown choice widget with spring selectors */}
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                  fontFamily: "'Inter', sans-serif",
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  opacity: 0.85,
                }}
              >
                Countdown
              </label>
              <div
                style={{
                  display: 'flex',
                  gap: '2px',
                  padding: '3px',
                  borderRadius: '8px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border-color)',
                  position: 'relative',
                }}
              >
                {[0, 3, 5].map((sec) => {
                  const isActive = settings.countdownSeconds === sec;
                  return (
                    <motion.button
                      key={sec}
                      whileHover={{ y: -0.5 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => updateSetting('countdownSeconds', sec)}
                      className="focus-ring"
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'transparent',
                        color: isActive ? '#fff' : 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: 700,
                        fontFamily: "'Inter', sans-serif",
                        cursor: 'pointer',
                        transition: 'color 0.2s ease',
                        position: 'relative',
                        overflow: 'visible',
                      }}
                    >
                      {/* Sliding Active Pill */}
                      {isActive && (
                        <motion.div
                          layoutId="active-countdown-glow"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'var(--accent-color)',
                            borderRadius: '6px',
                            zIndex: 0,
                            boxShadow: '0 2px 6px rgba(201, 59, 105, 0.15)',
                          }}
                          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        />
                      )}

                      <span style={{ position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
                        {sec === 0 ? 'None' : `${sec}s`}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
