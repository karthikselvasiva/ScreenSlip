import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Download, Trash2, Pencil, MoreVertical, Check, X } from 'lucide-react';
import { Badge } from '../UI/Badge';
import { formatDuration, formatFileSize, getRelativeTime } from '../../utils/formatters';

/**
 * Video recording card with thumbnail, metadata, and action menu.
 * Supports both 'grid' and 'list' viewModes gracefully.
 * @param {Object} props
 * @param {Object} props.recording - metadata object
 * @param {'grid'|'list'} [props.viewMode] - visual presentation style
 * @param {Function} props.onPreview
 * @param {Function} props.onDownload
 * @param {Function} props.onDelete
 * @param {Function} props.onRename
 * @param {boolean} props.selected
 * @param {Function} props.onSelect
 * @param {boolean} props.selectionMode
 */
export function VideoCard({
  recording,
  viewMode = 'grid',
  onPreview,
  onDownload,
  onDelete,
  onRename,
  selected = false,
  onSelect,
  selectionMode = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(recording.title);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleRenameSubmit = () => {
    if (renameValue.trim() && renameValue !== recording.title) {
      onRename?.(recording.id, renameValue.trim());
    }
    setIsRenaming(false);
  };

  const menuItems = [
    { icon: <Play size={13} fill="currentColor" />, label: 'Preview', action: () => { onPreview?.(recording); setMenuOpen(false); } },
    { icon: <Download size={13} />, label: 'Download', action: () => { onDownload?.(recording); setMenuOpen(false); } },
    { icon: <Pencil size={13} />, label: 'Rename', action: () => { setIsRenaming(true); setMenuOpen(false); } },
    { icon: <Trash2 size={13} />, label: 'Delete', action: () => { onDelete?.(recording); setMenuOpen(false); }, danger: true },
  ];

  // ─── Horizontal List Row Layout ────────────────────────────────────
  if (viewMode === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        whileHover={{ y: -1, boxShadow: 'var(--shadow-lg)' }}
        onClick={() => {
          if (selectionMode) {
            onSelect?.(recording.id);
          } else {
            onPreview?.(recording);
          }
        }}
        className="glass-card"
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: '16px',
          padding: '12px 18px',
          borderRadius: 'var(--radius-lg)',
          cursor: 'pointer',
          position: 'relative',
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          boxShadow: selected ? '0 0 0 2px var(--accent-color), var(--shadow-md)' : 'var(--shadow-sm)',
          transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Selection checkbox */}
        {selectionMode && (
          <div
            onClick={(e) => { e.stopPropagation(); onSelect?.(recording.id); }}
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '6px',
              border: selected ? 'none' : '2px solid var(--border-color)',
              background: selected ? 'var(--accent-color)' : 'var(--surface-2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              boxShadow: 'var(--shadow-sm)',
              zIndex: 10,
            }}
          >
            {selected && <Check size={12} color="#fff" strokeWidth={3} />}
          </div>
        )}

        {/* Thumbnail Compact */}
        <div
          style={{
            width: '84px',
            height: '48px',
            borderRadius: '6px',
            background: recording.thumbnail
              ? `url(${recording.thumbnail}) center/cover no-repeat`
              : 'linear-gradient(135deg, var(--surface-2), var(--surface-3))',
            position: 'relative',
            overflow: 'hidden',
            flexShrink: 0,
            border: '1px solid var(--border-color)',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
          }}
        >
          {/* Duration badge overlay */}
          <div
            style={{
              position: 'absolute',
              bottom: '3px',
              right: '3px',
              padding: '1px 5px',
              borderRadius: '3px',
              background: 'rgba(0,0,0,0.75)',
              color: '#fff',
              fontSize: '9px',
              fontWeight: 700,
              fontFamily: "'Inter', sans-serif",
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatDuration(recording.duration)}
          </div>
        </div>

        {/* Info Column (Inter font only) */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {isRenaming ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
              <input
                ref={inputRef}
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRenameSubmit();
                  if (e.key === 'Escape') setIsRenaming(false);
                }}
                className="focus-ring"
                style={{
                  flex: 1,
                  padding: '4px 8px',
                  fontSize: '13px',
                  fontFamily: "'Inter', sans-serif",
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  background: 'var(--surface-2)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
              <button
                onClick={handleRenameSubmit}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16A34A', display: 'flex' }}
              >
                <Check size={16} />
              </button>
              <button
                onClick={() => setIsRenaming(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              <h4
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  fontFamily: "'Inter', sans-serif",
                  margin: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  letterSpacing: '-0.015em',
                }}
              >
                {recording.title}
              </h4>
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                }}
              >
                <span>{formatFileSize(recording.fileSize)}</span>
                <span style={{ opacity: 0.45 }}>·</span>
                <span>{getRelativeTime(recording.createdAt)}</span>
              </div>
            </>
          )}
        </div>

        {/* Quality badge */}
        <div style={{ flexShrink: 0 }}>
          <Badge variant="quality">{recording.quality}</Badge>
        </div>

        {/* Action menu */}
        <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              border: 'none',
              background: menuOpen ? 'var(--surface-2)' : 'transparent',
              color: menuOpen ? 'var(--accent-color)' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              outline: 'none',
            }}
          >
            <MoreVertical size={16} />
          </button>

          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '4px',
                minWidth: '140px',
                background: 'var(--surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '4px',
                zIndex: 20,
              }}
            >
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  onClick={(e) => { e.stopPropagation(); item.action(); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    background: 'transparent',
                    color: item.danger ? '#DC2626' : 'var(--text-secondary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    fontFamily: "'Inter', sans-serif",
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  }

  // ─── Traditional Grid Card Layout ──────────────────────────────────
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card"
      style={{
        cursor: 'pointer',
        position: 'relative',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: selected ? '0 0 0 2px var(--accent-color), var(--shadow-md)' : 'var(--shadow-sm)',
        transition: 'border-color 0.25s, box-shadow 0.25s, transform 0.25s',
      }}
      onClick={() => {
        if (selectionMode) {
          onSelect?.(recording.id);
        } else {
          onPreview?.(recording);
        }
      }}
    >
      {/* Selection checkbox */}
      {selectionMode && (
        <div
          onClick={(e) => { e.stopPropagation(); onSelect?.(recording.id); }}
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            zIndex: 10,
            width: '22px',
            height: '22px',
            borderRadius: '6px',
            border: selected ? 'none' : '2px solid rgba(255,255,255,0.6)',
            background: selected ? 'var(--accent-color)' : 'rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: 'all 0.2s',
          }}
        >
          {selected && <Check size={14} color="#fff" strokeWidth={3} />}
        </div>
      )}

      {/* Thumbnail */}
      <div
        style={{
          width: '100%',
          aspectRatio: '16/9',
          background: recording.thumbnail
            ? `url(${recording.thumbnail}) center/cover no-repeat`
            : 'linear-gradient(135deg, var(--surface-2), var(--surface-3))',
          position: 'relative',
          overflow: 'hidden',
          borderBottom: '1px solid var(--border-color)',
          borderTopLeftRadius: 'calc(var(--radius-lg) - 1px)',
          borderTopRightRadius: 'calc(var(--radius-lg) - 1px)',
        }}
      >
        {/* Play overlay (smooth hover transition) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.15)',
            opacity: 0,
            transition: 'opacity 0.25s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
        >
          <motion.div
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.95)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
              color: 'var(--accent-color)',
            }}
          >
            <Play size={18} fill="currentColor" />
          </motion.div>
        </div>

        {/* Duration badge */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            padding: '2px 8px',
            borderRadius: '4px',
            background: 'rgba(0,0,0,0.75)',
            color: '#fff',
            fontSize: '10px',
            fontWeight: 700,
            fontFamily: "'Inter', sans-serif",
            fontVariantNumeric: 'tabular-nums',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
          }}
        >
          {formatDuration(recording.duration)}
        </div>

        {/* Quality badge */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
          }}
        >
          <Badge variant="quality">{recording.quality}</Badge>
        </div>
      </div>

      {/* Info Stack */}
      <div style={{ padding: '14px 16px' }}>
        {isRenaming ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
            <input
              ref={inputRef}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRenameSubmit();
                if (e.key === 'Escape') setIsRenaming(false);
              }}
              className="focus-ring"
              style={{
                flex: 1,
                padding: '4px 8px',
                fontSize: '13px',
                fontFamily: "'Inter', sans-serif",
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                background: 'var(--surface-2)',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
            <button
              onClick={handleRenameSubmit}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16A34A', display: 'flex' }}
            >
              <Check size={16} />
            </button>
            <button
              onClick={() => setIsRenaming(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  fontFamily: "'Inter', sans-serif",
                  margin: '0 0 4px 0',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  letterSpacing: '-0.015em',
                }}
              >
                {recording.title}
              </h4>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                }}
              >
                <span>{formatFileSize(recording.fileSize)}</span>
                <span style={{ opacity: 0.45 }}>·</span>
                <span>{getRelativeTime(recording.createdAt)}</span>
              </div>
            </div>

            {/* Action menu dropdown */}
            <div ref={menuRef} style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  border: 'none',
                  background: menuOpen ? 'var(--surface-2)' : 'transparent',
                  color: menuOpen ? 'var(--accent-color)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  outline: 'none',
                }}
              >
                <MoreVertical size={16} />
              </button>

              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '4px',
                    minWidth: '140px',
                    background: 'var(--surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '4px',
                    zIndex: 20,
                  }}
                >
                  {menuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={(e) => { e.stopPropagation(); item.action(); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'transparent',
                        color: item.danger ? '#DC2626' : 'var(--text-secondary)',
                        fontSize: '13px',
                        fontWeight: 600,
                        fontFamily: "'Inter', sans-serif",
                        cursor: 'pointer',
                        transition: 'background 0.15s',
                        textAlign: 'left',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
