import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Circle, HardDrive } from 'lucide-react';
import { Button } from '../UI/Button';
import { useRecorderContext } from '../../contexts/RecorderContext';
import { useStorage } from '../../contexts/StorageContext';
import { formatFileSize } from '../../utils/formatters';

const pageTitles = {
  '/': 'Dashboard',
  '/recorder': 'Recorder',
  '/history': 'History',
  '/settings': 'Settings',
};

/**
 * Top header bar with page title, storage indicator, and quick record CTA.
 */
export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const recorder = useRecorderContext();
  const { storageEstimate } = useStorage();

  const pageTitle = pageTitles[location.pathname] || 'ScreenSlip';

  const handleQuickRecord = () => {
    if (recorder.isRecording || recorder.isPaused) {
      recorder.stopRecording();
    } else {
      navigate('/recorder');
      setTimeout(() => {
        recorder.startRecording();
      }, 300);
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        height: '56px',
        background: 'var(--card-bg)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        flexShrink: 0,
      }}
    >
      {/* Page Title */}
      <h1
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: '16px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.015em',
          margin: 0,
        }}
      >
        {pageTitle}
      </h1>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Storage Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px',
            borderRadius: '6px',
            background: 'var(--surface-2)',
            border: '1px solid var(--border-color)',
            fontSize: '11px',
            fontWeight: 500,
            color: 'var(--text-secondary)',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <HardDrive size={13} />
          <span>{formatFileSize(storageEstimate.usage)} used</span>
        </div>

        {/* Quick Record Button */}
        <Button
          variant="primary"
          size="sm"
          onClick={handleQuickRecord}
          icon={
            recorder.isRecording ? (
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '1.5px',
                  background: '#fff',
                }}
              />
            ) : (
              <Circle size={12} fill="#fff" stroke="#fff" />
            )
          }
          style={{
            borderRadius: '6px',
            boxShadow: recorder.isRecording
              ? '0 0 12px rgba(239, 68, 68, 0.3)'
              : '0 1px 2px rgba(0, 0, 0, 0.05)',
            background: recorder.isRecording
              ? '#EF4444'
              : undefined,
          }}
        >
          {recorder.isRecording ? 'Stop' : 'Record'}
        </Button>
      </div>
    </motion.header>
  );
}
