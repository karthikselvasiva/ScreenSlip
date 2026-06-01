import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Video, Clock, HardDrive, BarChart3, Play, ArrowRight, Layers, Mic, Volume2, VolumeX } from 'lucide-react';
import { StatCard } from '../components/Dashboard/StatCard';
import { ActivityChart } from '../components/Dashboard/ActivityChart';
import { RecentList } from '../components/Dashboard/RecentList';
import { VideoPreviewModal } from '../components/Video/VideoPreviewModal';
import { Button } from '../components/UI/Button';
import { useStorage } from '../contexts/StorageContext';
import { useRecorderContext } from '../contexts/RecorderContext';
import { useApp } from '../contexts/AppContext';
import { formatDuration, formatFileSize } from '../utils/formatters';

const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

const containerVariants = {
  animate: { transition: { staggerChildren: 0.07 } },
};

/**
 * Dashboard page — stats, activity chart, recent recordings, quick record CTA.
 */
export default function Dashboard() {
  const navigate = useNavigate();
  const { recordings, storageEstimate, getBlob } = useStorage();
  const recorder = useRecorderContext();
  const { settings, updateSetting } = useApp();

  const [previewRecording, setPreviewRecording] = React.useState(null);

  const stats = useMemo(() => {
    const totalCount = recordings.length;
    const totalDuration = recordings.reduce((sum, r) => sum + (r.duration || 0), 0);
    const avgDuration = totalCount > 0 ? Math.round(totalDuration / totalCount) : 0;
    return { totalCount, totalDuration, avgDuration };
  }, [recordings]);

  const recentRecordings = useMemo(() => {
    return [...recordings]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  }, [recordings]);

  const handleQuickRecord = () => {
    navigate('/recorder');
    setTimeout(() => recorder.startRecording(), 300);
  };

  const handleDownload = async (rec) => {
    try {
      const blob = await getBlob(rec.id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${rec.title || 'recording'}.webm`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  // Determine a realistic soft storage quota for local recording visibility
  const storageLimit = useMemo(() => {
    const quota = storageEstimate.quota || 100 * 1024 * 1024;
    // If browser quota is massive (>500MB), visually represent a 150MB active limit so progress is noticeable,
    // or if the user goes past 150MB, visually expand limit dynamically.
    if (quota > 500 * 1024 * 1024) {
      return Math.max(150 * 1024 * 1024, storageEstimate.usage * 1.35);
    }
    return quota;
  }, [storageEstimate]);

  const storageProgress = useMemo(() => {
    return Math.min((storageEstimate.usage / storageLimit) * 100, 100);
  }, [storageEstimate, storageLimit]);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Hero Section */}
      <div
        className="glass-card"
        style={{
          padding: '36px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, var(--card-bg) 0%, var(--surface-2) 100%)',
          border: '1px solid var(--border-color)',
          marginBottom: '28px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {/* Soft geometric gradient details inside the hero */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          right: '5%',
          width: '380px',
          height: '380px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--surface-3) 0%, transparent 70%)',
          opacity: 0.18,
          pointerEvents: 'none',
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '32px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ flex: '1 1 380px' }}>
            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '32px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                marginBottom: '10px',
                lineHeight: 1.15,
              }}
            >
              Welcome to <span className="mulberry-gradient-text">ScreenSlip</span>
            </h2>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                marginBottom: '24px',
                maxWidth: '480px',
                lineHeight: '1.6',
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
              }}
            >
              Capture your screen with crystal clarity. Record, preview, and download — all directly in your browser with zero extensions.
            </p>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="primary"
                size="md"
                icon={<Play size={15} fill="#fff" />}
                onClick={handleQuickRecord}
                style={{
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(201, 59, 105, 0.15)',
                  padding: '10px 20px',
                }}
              >
                Start Recording
              </Button>
              <Button
                variant="ghost"
                size="md"
                icon={<ArrowRight size={14} />}
                onClick={() => navigate('/history')}
                style={{
                  borderRadius: '8px',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--border-color)',
                  padding: '10px 20px',
                }}
              >
                View History
              </Button>
            </div>
            
            {/* Elegant Keyboard shortcuts display */}
            <div
              style={{
                fontSize: '11px',
                color: 'var(--text-muted)',
                marginTop: '20px',
                fontFamily: "'Inter', sans-serif",
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 550,
              }}
            >
              <span>Quick start shortcut:</span>
              <kbd style={{
                background: 'var(--surface-3)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                boxShadow: '0 1px 0 rgba(0,0,0,0.06)',
              }}>Ctrl</kbd>
              <span>+</span>
              <kbd style={{
                background: 'var(--surface-3)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                boxShadow: '0 1px 0 rgba(0,0,0,0.06)',
              }}>Shift</kbd>
              <span>+</span>
              <kbd style={{
                background: 'var(--surface-3)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                boxShadow: '0 1px 0 rgba(0,0,0,0.06)',
              }}>R</kbd>
            </div>
          </div>

          {/* Interactive Presets Card Block */}
          <div style={{ flex: '0 1 320px', width: '100%' }}>
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: 'var(--shadow-sm)',
            }}>
              <span style={{ 
                fontSize: '10px', 
                fontWeight: 700, 
                textTransform: 'uppercase', 
                color: 'var(--text-muted)', 
                letterSpacing: '0.06em',
                fontFamily: "'Inter', sans-serif"
              }}>
                Quick Presets
              </span>
              
              {/* Quality Preset */}
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600, fontFamily: "'Inter', sans-serif" }}>Video Resolution</div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['SD', 'HD', 'FHD+', '4K'].map((q) => {
                    const isActive = settings.defaultQuality === q;
                    return (
                      <motion.button
                        key={q}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => updateSetting('defaultQuality', q)}
                        style={{
                          flex: 1,
                          padding: '6px 0',
                          borderRadius: '6px',
                          border: isActive ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
                          background: isActive ? 'var(--accent-color)' : 'var(--card-bg)',
                          color: isActive ? '#fff' : 'var(--text-secondary)',
                          fontSize: '11px',
                          fontWeight: 700,
                          fontFamily: "'Inter', sans-serif",
                          cursor: 'pointer',
                          transition: 'border-color 0.15s, background-color 0.15s, color 0.15s',
                          boxShadow: 'var(--shadow-sm)',
                        }}
                      >
                        {q}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Audio Preset */}
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600, fontFamily: "'Inter', sans-serif" }}>Audio Source</div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[
                    { key: 'both', label: 'Mixed', icon: <Layers size={10} /> },
                    { key: 'mic', label: 'Mic', icon: <Mic size={10} /> },
                    { key: 'system', label: 'System', icon: <Volume2 size={10} /> },
                    { key: 'none', label: 'Mute', icon: <VolumeX size={10} /> },
                  ].map((a) => {
                    const isActive = settings.defaultAudio === a.key;
                    return (
                      <motion.button
                        key={a.key}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => updateSetting('defaultAudio', a.key)}
                        style={{
                          flex: 1,
                          padding: '6px 0',
                          borderRadius: '6px',
                          border: isActive ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
                          background: isActive ? 'var(--accent-color)' : 'var(--card-bg)',
                          color: isActive ? '#fff' : 'var(--text-secondary)',
                          fontSize: '10px',
                          fontWeight: 700,
                          fontFamily: "'Inter', sans-serif",
                          cursor: 'pointer',
                          transition: 'border-color 0.15s, background-color 0.15s, color 0.15s',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '3px',
                          boxShadow: 'var(--shadow-sm)',
                        }}
                        title={a.label}
                      >
                        {a.icon}
                        <span>{a.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        <StatCard
          title="Total Recordings"
          value={stats.totalCount}
          icon={<Video size={16} />}
          color="var(--accent-color)"
        />
        <StatCard
          title="Total Duration"
          value={formatDuration(stats.totalDuration)}
          icon={<Clock size={16} />}
          color="#8B5CF6"
        />
        <StatCard
          title="Storage Used"
          value={formatFileSize(storageEstimate.usage)}
          icon={<HardDrive size={16} />}
          color="#3B82F6"
          progress={storageProgress}
        />
        <StatCard
          title="Avg Duration"
          value={formatDuration(stats.avgDuration)}
          icon={<BarChart3 size={16} />}
          color="#06B6D4"
        />
      </motion.div>

      {/* Activity Chart + Recent Recordings */}
      <div className="responsive-grid">
        <ActivityChart recordings={recordings} />
        <RecentList
          recordings={recentRecordings}
          onPreview={setPreviewRecording}
        />
      </div>

      {/* Preview Modal */}
      <VideoPreviewModal
        isOpen={!!previewRecording}
        onClose={() => setPreviewRecording(null)}
        recording={previewRecording}
        onDownload={handleDownload}
      />
    </motion.div>
  );
}

