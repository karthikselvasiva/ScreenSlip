import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Calendar, Clock, HardDrive, Edit3, Check, Monitor, Film } from 'lucide-react';
import ysFixWebmDuration from 'fix-webm-duration';
import { Button } from '../UI/Button';
import { Badge } from '../UI/Badge';
import { formatDuration, formatFileSize, formatDateTime } from '../../utils/formatters';
import { useStorage } from '../../contexts/StorageContext';
import { useApp } from '../../contexts/AppContext';

/**
 * Full-screen premium video preview modal.
 * Built with rich glassmorphic details, custom information dashboard cards,
 * inline editing for recording title, and top-tier responsive grid styling.
 * Size optimized to sit beautifully on all viewport heights.
 */
export function VideoPreviewModal({ isOpen, onClose, recording, onDownload }) {
  const videoRef = useRef(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const { getBlob, rename } = useStorage();
  const { toast } = useApp();

  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const renameInputRef = useRef(null);

  // Load blob on open
  useEffect(() => {
    if (isOpen && recording) {
      let url = null;
      const loadBlob = async () => {
        try {
          const blob = await getBlob(recording.id);
          if (blob) {
            let finalBlob = blob;
            const durationInMs = (recording.duration || 0) * 1000;
            const mimeType = recording.mimeType || blob.type || 'video/webm';
            
            // Fix existing/pre-recorded WebM blobs on the fly in the player
            if (mimeType.includes('webm') && durationInMs > 0) {
              try {
                finalBlob = await new Promise((resolve) => {
                  ysFixWebmDuration(blob, durationInMs, (fixedBlob) => {
                    resolve(fixedBlob);
                  });
                });
                console.log('[ScreenSlip] WebM seekable timeline fixed on-the-fly for playback:', durationInMs, 'ms');
              } catch (fixErr) {
                console.warn('[ScreenSlip] On-the-fly WebM duration fix failed:', fixErr);
              }
            }
            
            url = URL.createObjectURL(finalBlob);
            setBlobUrl(url);
          }
        } catch (err) {
          console.error('Failed to load video blob:', err);
        }
      };
      loadBlob();

      return () => {
        if (url) URL.revokeObjectURL(url);
        setBlobUrl(null);
      };
    }
  }, [isOpen, recording, getBlob]);

  // Handle ESC key to close
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Sync title for inline editing
  useEffect(() => {
    if (recording) {
      setRenameValue(recording.title);
    }
  }, [recording]);

  // Focus inline input on edit mode trigger
  useEffect(() => {
    if (isRenaming && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [isRenaming]);

  if (!recording) return null;

  const handleRenameSubmit = () => {
    if (renameValue.trim() && renameValue.trim() !== recording.title) {
      rename(recording.id, renameValue.trim());
      toast?.info('Recording renamed successfully');
    }
    setIsRenaming(false);
  };

  const handleRenameCancel = () => {
    setRenameValue(recording.title);
    setIsRenaming(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(13, 11, 12, 0.7)', // Elegant rose-tinted charcoal overlay
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '16px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '740px', // REDUCED max width to make the preview modal sitting comfortably
              background: 'var(--surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-lg), 0 20px 40px rgba(13, 11, 12, 0.3)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '94vh',
            }}
          >
            {/* Header with Glassmorphism and Elegant Typography */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 20px', // REDUCED padding for sleeker header
                borderBottom: '1px solid var(--border-color)',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(8px)',
                zIndex: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, marginRight: '16px', minWidth: 0 }}>
                {/* Visual Icon Branding */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '30px', // REDUCED width/height
                    height: '30px',
                    borderRadius: '8px',
                    background: 'rgba(201, 59, 105, 0.08)',
                    color: 'var(--accent-color)',
                    flexShrink: 0,
                  }}
                >
                  <Film size={15} />
                </div>

                {/* Inline Editing for Recording Title */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {isRenaming ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <input
                        ref={renameInputRef}
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameSubmit();
                          if (e.key === 'Escape') handleRenameCancel();
                        }}
                        style={{
                          flex: 1,
                          padding: '4px 10px',
                          fontSize: '13px',
                          fontFamily: 'var(--font-body)',
                          fontWeight: 600,
                          border: '2px solid var(--accent-color)',
                          borderRadius: '6px',
                          background: 'var(--surface-2)',
                          color: 'var(--text-primary)',
                          outline: 'none',
                          boxShadow: 'var(--shadow-glow)',
                        }}
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRenameSubmit}
                        style={{
                          background: '#16A34A',
                          border: 'none',
                          borderRadius: '6px',
                          color: '#fff',
                          width: '26px',
                          height: '26px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Check size={14} strokeWidth={2.5} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRenameCancel}
                        style={{
                          background: 'var(--surface-3)',
                          border: 'none',
                          borderRadius: '6px',
                          color: 'var(--text-secondary)',
                          width: '26px',
                          height: '26px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={14} strokeWidth={2.5} />
                      </motion.button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
                      <h3
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '14px', // REDUCED typography size
                          fontWeight: 800,
                          color: 'var(--text-primary)',
                          letterSpacing: '-0.02em',
                          margin: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={recording.title}
                      >
                        {recording.title}
                      </h3>
                      <motion.button
                        whileHover={{ scale: 1.1, color: 'var(--accent-color)' }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsRenaming(true)}
                        title="Rename Recording"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Edit3 size={12} />
                      </motion.button>
                    </div>
                  )}
                  <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: '1px 0 0 0', fontWeight: 550, fontFamily: 'var(--font-body)' }}>
                    ScreenSlip Player Preview
                  </p>
                </div>
              </div>

              {/* Close Button with Beautiful Motion */}
              <motion.button
                whileHover={{ scale: 1.05, rotate: 90 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '28px', // REDUCED width/height
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--surface-2)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s, color 0.2s',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <X size={14} />
              </motion.button>
            </div>

            {/* Scrollable Content wrapper */}
            <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
              {/* Immersive Theater Video Player Container */}
              <div 
                style={{ 
                  background: 'linear-gradient(to bottom, #161314 0%, #0D0B0C 100%)', 
                  position: 'relative',
                  padding: '12px 16px', // REDUCED padding for a more compact height footprint
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'inset 0 0 30px rgba(0,0,0,0.5)',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    boxShadow: '0 12px 30px -8px rgba(0,0,0,0.6), 0 0 20px rgba(201, 59, 105, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    position: 'relative',
                    aspectRatio: '16/9',
                    backgroundColor: '#000',
                  }}
                >
                  {blobUrl ? (
                    <video
                      ref={videoRef}
                      src={blobUrl}
                      controls
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '13px',
                        gap: '10px',
                      }}
                    >
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: '3px solid rgba(201, 59, 105, 0.1)',
                          borderTopColor: 'var(--accent-color)',
                          animation: 'spin 0.8s linear infinite',
                        }}
                      />
                      <span style={{ fontFamily: 'var(--font-body)', fontWeight: 550 }}>Initializing premium playback...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Technical Specifications Grid (Fixes Bad Table & Horizontal List row UX) */}
              <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>
                  Recording Metadata Specs
                </span>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', // Reduced minimum card size
                    gap: '12px', // REDUCED gap size
                  }}
                >
                  {/* Spec Item 1: Duration */}
                  <div
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 12px', // REDUCED spec card padding
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px', // REDUCED spec content gap
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '30px', // REDUCED icon box width/height
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(201, 59, 105, 0.06)',
                      color: 'var(--accent-color)',
                    }}>
                      <Clock size={14} />
                    </div>
                    <div>
                      <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Duration</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '1px', fontFamily: 'var(--font-body)', fontVariantNumeric: 'tabular-nums' }}>
                        {formatDuration(recording.duration)}
                      </div>
                    </div>
                  </div>

                  {/* Spec Item 2: File Size */}
                  <div
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(59, 130, 246, 0.06)',
                      color: '#3B82F6',
                    }}>
                      <HardDrive size={14} />
                    </div>
                    <div>
                      <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>File Size</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '1px', fontFamily: 'var(--font-body)' }}>
                        {formatFileSize(recording.fileSize)}
                      </div>
                    </div>
                  </div>

                  {/* Spec Item 3: Created On */}
                  <div
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(139, 92, 246, 0.06)',
                      color: '#8B5CF6',
                    }}>
                      <Calendar size={14} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Recorded On</div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '1px', fontFamily: 'var(--font-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {formatDateTime(recording.createdAt)}
                      </div>
                    </div>
                  </div>

                  {/* Spec Item 4: Resolution / Quality */}
                  <div
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(6, 182, 212, 0.06)',
                      color: '#06B6D4',
                    }}>
                      <Monitor size={14} />
                    </div>
                    <div>
                      <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Video Quality</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}>Specs:</span>
                        <Badge variant="quality" style={{ padding: '0px 4px', fontSize: '9px', lineHeight: '14px', height: '16px' }}>{recording.quality}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div
              style={{
                padding: '10px 18px', // REDUCED footer padding
                borderTop: '1px solid var(--border-color)',
                background: 'var(--surface-2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <Button
                variant="secondary"
                size="sm" // REDUCED button size
                onClick={onClose}
                style={{
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontWeight: 600,
                  fontSize: '12px',
                }}
              >
                Close Preview
              </Button>
              <Button
                variant="primary"
                size="sm" // REDUCED button size
                icon={<Download size={13} />}
                onClick={() => onDownload?.(recording)}
                style={{
                  borderRadius: '8px',
                  padding: '8px 18px',
                  fontWeight: 700,
                  fontSize: '12px',
                  boxShadow: '0 3px 8px rgba(201, 59, 105, 0.18)',
                }}
              >
                Download Recording
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
