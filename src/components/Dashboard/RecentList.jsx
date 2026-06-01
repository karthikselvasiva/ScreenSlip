import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Clock, Download, Edit2, Trash2, Video } from 'lucide-react';
import { Badge } from '../UI/Badge';
import { Button } from '../UI/Button';
import { useStorage } from '../../contexts/StorageContext';
import { useRecorderContext } from '../../contexts/RecorderContext';
import { formatDuration, getRelativeTime, formatFileSize } from '../../utils/formatters';

const listItemVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

/**
 * Recent recordings compact list for Dashboard with direct actions on hover.
 * @param {Object} props
 * @param {Array} props.recordings - last 5 recordings
 * @param {Function} props.onPreview
 */
export function RecentList({ recordings = [], onPreview }) {
  const navigate = useNavigate();
  const { remove, rename, getBlob } = useStorage();
  const recorder = useRecorderContext();
  const [hoveredRowId, setHoveredRowId] = useState(null);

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

  const handleRename = (rec) => {
    const newTitle = prompt('Rename Recording', rec.title);
    if (newTitle !== null && newTitle.trim() !== '') {
      rename(rec.id, newTitle.trim());
    }
  };

  const handleDelete = (rec) => {
    if (confirm(`Are you sure you want to delete "${rec.title}"?`)) {
      remove(rec.id);
    }
  };

  if (recordings.length === 0) {
    return (
      <div
        className="glass-card"
        style={{ 
          padding: '24px',
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-0.015em',
            margin: '0 0 16px 0',
          }}
        >
          Recent Recordings
        </h3>
        
        {/* Illustrative Empty State */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '36px 16px',
          textAlign: 'center',
          flex: 1,
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'var(--surface-2)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-color)',
            marginBottom: '16px',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <Video size={24} className="animate-float" />
          </div>
          <h4 style={{ 
            fontFamily: "'Plus Jakarta Sans', sans-serif", 
            fontSize: '14px', 
            fontWeight: 700, 
            color: 'var(--text-primary)', 
            marginBottom: '6px',
            letterSpacing: '-0.01em',
          }}>
            No recordings yet
          </h4>
          <p style={{ 
            fontSize: '12px', 
            color: 'var(--text-muted)', 
            maxWidth: '240px', 
            lineHeight: '1.5', 
            marginBottom: '16px',
            fontFamily: "'Inter', sans-serif"
          }}>
            Capture, preview, and organize your recordings directly from your browser.
          </p>
          <Button
            variant="primary"
            size="sm"
            icon={<Play size={12} fill="#fff" />}
            onClick={() => {
              navigate('/recorder');
              setTimeout(() => recorder.startRecording(), 300);
            }}
            style={{ borderRadius: '6px' }}
          >
            Start Your First Recording
          </Button>
        </div>
      </div>
    );
  }

  const actionButtonStyle = {
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: 'var(--shadow-sm)',
  };

  return (
    <div 
      className="glass-card" 
      style={{ 
        padding: '24px',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-0.015em',
            margin: 0,
          }}
        >
          Recent Recordings
        </h3>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>
          Latest {recordings.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'flex-start' }}>
        {recordings.map((rec, i) => {
          const isRowHovered = hoveredRowId === rec.id;

          return (
            <motion.div
              key={rec.id}
              variants={listItemVariants}
              initial="initial"
              animate="animate"
              transition={{ delay: i * 0.04 }}
              onMouseEnter={() => setHoveredRowId(rec.id)}
              onMouseLeave={() => setHoveredRowId(null)}
              onClick={() => onPreview?.(rec)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease, border-color 0.2s ease',
                border: '1px solid transparent',
              }}
              whileHover={{ 
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border-color)',
              }}
            >
              {/* Thumbnail Container */}
              <div
                style={{
                  width: '52px',
                  height: '32px',
                  borderRadius: '6px',
                  background: rec.thumbnail
                    ? `url(${rec.thumbnail}) center/cover no-repeat`
                    : 'linear-gradient(135deg, var(--surface-2), var(--surface-3))',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  position: 'relative',
                  border: '1px solid var(--border-color)',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                }}
              >
                {!rec.thumbnail && <Play size={10} color="var(--text-muted)" fill="var(--text-muted)" />}
                
                {/* Visual Accent indicator on hover */}
                {isRowHovered && (
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(201, 59, 105, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Play size={12} color="var(--accent-color)" fill="var(--accent-color)" />
                  </div>
                )}
              </div>

              {/* Info Stack (Unified Inter typography) */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    fontFamily: "'Inter', sans-serif",
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {rec.title}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '2px',
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                  }}
                >
                  <span>{formatFileSize(rec.fileSize)}</span>
                  <span style={{ opacity: 0.45 }}>·</span>
                  <span>{getRelativeTime(rec.createdAt)}</span>
                </div>
              </div>

              {/* Dynamic Actions vs Duration Toggle */}
              <div style={{ position: 'relative', width: '130px', height: '26px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                
                {/* Duration Label - Fades out on hover */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: "'Inter', sans-serif",
                  flexShrink: 0,
                  opacity: isRowHovered ? 0 : 1,
                  transition: 'opacity 0.2s ease',
                }}>
                  <Clock size={11} />
                  <span>{formatDuration(rec.duration)}</span>
                </div>

                {/* Micro Actions Panel - Fades & slides in on hover */}
                <div style={{
                  position: 'absolute',
                  right: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  opacity: isRowHovered ? 1 : 0,
                  transform: isRowHovered ? 'translateX(0)' : 'translateX(6px)',
                  transition: 'opacity 0.2s ease, transform 0.2s ease',
                  pointerEvents: isRowHovered ? 'auto' : 'none',
                }}>
                  <motion.button
                    whileHover={{ scale: 1.08, backgroundColor: 'var(--surface-3)', color: 'var(--accent-color)' }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => { e.stopPropagation(); onPreview?.(rec); }}
                    title="Play recording"
                    style={actionButtonStyle}
                  >
                    <Play size={11} fill="currentColor" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.08, backgroundColor: 'var(--surface-3)', color: 'var(--accent-color)' }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => { e.stopPropagation(); handleDownload(rec); }}
                    title="Download video"
                    style={actionButtonStyle}
                  >
                    <Download size={11} />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.08, backgroundColor: 'var(--surface-3)', color: 'var(--accent-color)' }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => { e.stopPropagation(); handleRename(rec); }}
                    title="Rename video"
                    style={actionButtonStyle}
                  >
                    <Edit2 size={11} />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.08, backgroundColor: 'var(--surface-3)', color: '#EF4444' }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => { e.stopPropagation(); handleDelete(rec); }}
                    title="Delete video"
                    style={{ ...actionButtonStyle, color: '#EF4444' }}
                  >
                    <Trash2 size={11} />
                  </motion.button>
                </div>

              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

