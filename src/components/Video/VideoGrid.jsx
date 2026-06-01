import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Grid3X3, List } from 'lucide-react';
import { VideoCard } from './VideoCard';

const containerVariants = {
  animate: { transition: { staggerChildren: 0.05 } },
};

/**
 * Video grid/list layout with view toggle.
 * @param {Object} props
 * @param {Array} props.recordings
 * @param {'grid'|'list'} props.viewMode
 * @param {Function} props.onViewModeChange
 * @param {Function} props.onPreview
 * @param {Function} props.onDownload
 * @param {Function} props.onDelete
 * @param {Function} props.onRename
 * @param {Set} props.selectedIds
 * @param {Function} props.onSelect
 * @param {boolean} props.selectionMode
 */
export function VideoGrid({
  recordings,
  viewMode = 'grid',
  onViewModeChange,
  onPreview,
  onDownload,
  onDelete,
  onRename,
  selectedIds = new Set(),
  onSelect,
  selectionMode = false,
}) {
  return (
    <div>
      {/* View Toggle */}
      {onViewModeChange && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              padding: '3px',
              borderRadius: '8px',
              background: 'var(--surface-2)',
              border: '1px solid var(--border-color)',
              position: 'relative',
            }}
          >
            {[
              { mode: 'grid', icon: <Grid3X3 size={13} />, label: 'Grid' },
              { mode: 'list', icon: <List size={13} />, label: 'List' },
            ].map((opt) => {
              const isActive = viewMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  onClick={() => onViewModeChange(opt.mode)}
                  className="focus-ring"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '26px',
                    borderRadius: '6px',
                    border: 'none',
                    background: 'transparent',
                    color: isActive ? '#fff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'color 0.2s ease',
                    position: 'relative',
                  }}
                  title={`${opt.label} view`}
                >
                  {/* Sliding active highlight */}
                  {isActive && (
                    <motion.div
                      layoutId="active-view-indicator"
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
                  <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center' }}>
                    {opt.icon}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid / List Layout */}
      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        style={
          viewMode === 'grid'
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '20px',
              }
            : {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }
        }
      >
        <AnimatePresence mode="popLayout">
          {recordings.map((rec) => (
            <VideoCard
              key={rec.id}
              recording={rec}
              viewMode={viewMode} // CRITICAL: Pass viewMode down to card
              onPreview={onPreview}
              onDownload={onDownload}
              onDelete={onDelete}
              onRename={onRename}
              selected={selectedIds.has(rec.id)}
              onSelect={onSelect}
              selectionMode={selectionMode}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
