import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Moon, Sun, Monitor, Info, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { SettingsSection } from '../components/Settings/SettingsSection';
import { StorageUsage } from '../components/Settings/StorageUsage';
import { ShortcutRow } from '../components/Settings/ShortcutRow';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Badge } from '../components/UI/Badge';
import { useApp } from '../contexts/AppContext';
import { useStorage } from '../contexts/StorageContext';
import { QUALITY_PRESETS, AUDIO_SOURCES, KEYBOARD_SHORTCUTS } from '../utils/constants';
import { getCompatibilityReport, getBrowserName } from '../utils/browserCompat';

const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

/**
 * Settings page — recording defaults, storage, appearance, shortcuts, about.
 */
export default function Settings() {
  const { settings, updateSetting, setTheme, toast } = useApp();
  const { storageEstimate, clearAll, recordings } = useStorage();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const compatReport = getCompatibilityReport();
  const browserName = getBrowserName();

  const handleClearAll = async () => {
    try {
      await clearAll();
      
      // Automatically scroll window and custom layout scroll area to the top
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const mainEl = document.querySelector('main');
      if (mainEl) {
        mainEl.scrollTo({ top: 0, behavior: 'smooth' });
      }

      toast.success('All recordings deleted successfully');
    } catch (err) {
      toast.error('Failed to clear recordings: ' + err.message);
    }
    setShowClearConfirm(false);
  };

  const themeOptions = [
    { value: 'light', icon: <Sun size={16} />, label: 'Light' },
    { value: 'dark', icon: <Moon size={16} />, label: 'Dark' },
    { value: 'system', icon: <Monitor size={16} />, label: 'System' },
  ];

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '680px' }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Recording Defaults */}
        <SettingsSection
          title="Recording Defaults"
          description="Configure default settings for new recordings."
        >
          {/* Default Quality */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', fontFamily: "'Inter', sans-serif" }}>
              Default Quality
            </label>
            <select
              value={settings.defaultQuality}
              onChange={(e) => updateSetting('defaultQuality', e.target.value)}
              className="focus-ring"
              style={{
                width: '100%',
                padding: '8px 12px',
                fontSize: '14px',
                fontFamily: "'Inter', sans-serif",
                color: 'var(--text-primary)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {Object.entries(QUALITY_PRESETS).map(([key, preset]) => (
                <option key={key} value={key}>
                  {preset.label} — {preset.description}
                </option>
              ))}
            </select>
          </div>

          {/* Default Audio */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', fontFamily: "'Inter', sans-serif" }}>
              Default Audio Source
            </label>
            <select
              value={settings.defaultAudio}
              onChange={(e) => updateSetting('defaultAudio', e.target.value)}
              className="focus-ring"
              style={{
                width: '100%',
                padding: '8px 12px',
                fontSize: '14px',
                fontFamily: "'Inter', sans-serif",
                color: 'var(--text-primary)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {Object.entries(AUDIO_SOURCES).map(([key, src]) => (
                <option key={key} value={key}>
                  {src.label} — {src.description}
                </option>
              ))}
            </select>
          </div>

          {/* Auto Name Format */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', fontFamily: "'Inter', sans-serif" }}>
              Auto-Name Format
            </label>
            <select
              value={settings.autoNameFormat}
              onChange={(e) => updateSetting('autoNameFormat', e.target.value)}
              className="focus-ring"
              style={{
                width: '100%',
                padding: '8px 12px',
                fontSize: '14px',
                fontFamily: "'Inter', sans-serif",
                color: 'var(--text-primary)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="datetime">Date + Time (Recording — Jun 12, 2025 · 3:42 PM)</option>
              <option value="Screen Capture">Custom: Screen Capture</option>
              <option value="Meeting">Custom: Meeting</option>
              <option value="Tutorial">Custom: Tutorial</option>
            </select>
          </div>

          {/* Countdown */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', fontFamily: "'Inter', sans-serif" }}>
              Countdown Before Recording
            </label>
            <div
              style={{
                display: 'flex',
                gap: '8px',
              }}
            >
              {[0, 3, 5].map((sec) => (
                <motion.button
                  key={sec}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => updateSetting('countdownSeconds', sec)}
                  className="focus-ring"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: settings.countdownSeconds === sec ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
                    background: settings.countdownSeconds === sec ? 'rgba(99, 102, 241, 0.06)' : 'var(--surface-2)',
                    color: settings.countdownSeconds === sec ? 'var(--accent-color)' : 'var(--text-secondary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    fontFamily: "'Inter', sans-serif",
                    cursor: 'pointer',
                    transition: 'all 0.15s ease-in-out',
                  }}
                >
                  {sec === 0 ? 'None' : `${sec}s`}
                </motion.button>
              ))}
            </div>
          </div>
        </SettingsSection>

        {/* Storage */}
        <SettingsSection
          title="Storage"
          description="Manage your recorded video storage."
        >
          <StorageUsage
            usage={storageEstimate.usage}
            quota={storageEstimate.quota}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {recordings.length} recording{recordings.length !== 1 ? 's' : ''} stored
            </span>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 size={14} />}
              onClick={() => setShowClearConfirm(true)}
              disabled={recordings.length === 0}
            >
              Clear All
            </Button>
          </div>
        </SettingsSection>

        {/* Appearance */}
        <SettingsSection
          title="Appearance"
          description="Customize the look and feel."
        >
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', fontFamily: "'Inter', sans-serif" }}>
              Theme
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {themeOptions.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setTheme(opt.value)}
                  className="focus-ring"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    borderRadius: '6px',
                    border: settings.theme === opt.value ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
                    background: settings.theme === opt.value ? 'rgba(99, 102, 241, 0.06)' : 'var(--surface-2)',
                    color: settings.theme === opt.value ? 'var(--accent-color)' : 'var(--text-secondary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    fontFamily: "'Inter', sans-serif",
                    cursor: 'pointer',
                    transition: 'all 0.15s ease-in-out',
                  }}
                >
                  {opt.icon}
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>
        </SettingsSection>

        {/* Keyboard Shortcuts */}
        <SettingsSection
          title="Keyboard Shortcuts"
          description="Speed up your workflow with hotkeys."
        >
          {KEYBOARD_SHORTCUTS.map((shortcut) => (
            <ShortcutRow
              key={shortcut.id}
              keys={shortcut.keys}
              action={shortcut.action}
            />
          ))}
        </SettingsSection>

        {/* About */}
        <SettingsSection
          title="About"
          description="System information and browser compatibility."
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--accent-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(99, 102, 241, 0.25)',
              }}
            >
              <Info size={15} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: "'Inter', sans-serif" }}>
                ScreenSlip v1.0.0
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: "'Inter', sans-serif" }}>
                Browser: {browserName}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {Object.values(compatReport).map((feature, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: "'Inter', sans-serif" }}>
                  {feature.label}
                </span>
                {feature.supported ? (
                  <Badge variant="success">
                    <CheckCircle size={12} style={{ marginRight: '4px' }} />
                    Supported
                  </Badge>
                ) : (
                  <Badge variant="danger">
                    <XCircle size={12} style={{ marginRight: '4px' }} />
                    Unsupported
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </SettingsSection>
      </div>

      {/* Clear All Confirmation Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear All Recordings"
        maxWidth="400px"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.12)', marginBottom: '20px' }}>
          <AlertTriangle size={18} color="#DC2626" />
          <p style={{ fontSize: '13px', color: '#DC2626', fontWeight: 500, margin: 0 }}>
            This will permanently delete all {recordings.length} recording{recordings.length !== 1 ? 's' : ''}. This cannot be undone.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setShowClearConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleClearAll}>Delete All</Button>
        </div>
      </Modal>
    </motion.div>
  );
}
