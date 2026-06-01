import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, CheckSquare, XSquare, ArrowUpDown, ChevronDown } from 'lucide-react';
import { VideoGrid } from '../components/Video/VideoGrid';
import { VideoPreviewModal } from '../components/Video/VideoPreviewModal';
import { SearchBar } from '../components/UI/SearchBar';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { EmptyState } from '../components/UI/EmptyState';
import { useStorage } from '../contexts/StorageContext';
import { useApp } from '../contexts/AppContext';
import { SORT_OPTIONS, STORAGE_KEYS } from '../utils/constants';

const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

/**
 * History page — all recordings with search, sort, grid/list view, bulk actions.
 */
export default function History() {
  const navigate = useNavigate();
  const { recordings, remove, removeMultiple, rename, getBlob } = useStorage();
  const { toast } = useApp();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.viewMode) || 'grid';
    } catch {
      return 'grid';
    }
  });
  const [previewRecording, setPreviewRecording] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);

  // Filter & sort
  const filteredRecordings = useMemo(() => {
    let result = [...recordings];

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((r) => r.title?.toLowerCase().includes(q));
    }

    // Sort
    switch (sortBy) {
      case 'oldest':
        result.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'longest':
        result.sort((a, b) => (b.duration || 0) - (a.duration || 0));
        break;
      case 'shortest':
        result.sort((a, b) => (a.duration || 0) - (b.duration || 0));
        break;
      case 'largest':
        result.sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0));
        break;
      case 'smallest':
        result.sort((a, b) => (a.fileSize || 0) - (b.fileSize || 0));
        break;
      case 'newest':
      default:
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
    }

    return result;
  }, [recordings, search, sortBy]);

  const handleViewModeChange = useCallback((mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem(STORAGE_KEYS.viewMode, mode);
    } catch { /* ignore */ }
  }, []);

  const handleDownload = useCallback(async (rec) => {
    try {
      const blob = await getBlob(rec.id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${rec.title || 'recording'}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Download started');
      }
    } catch (err) {
      toast.error('Download failed: ' + err.message);
    }
  }, [getBlob, toast]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await remove(deleteTarget.id);
      toast.success('Recording deleted');
    } catch (err) {
      toast.error('Delete failed: ' + err.message);
    }
    setDeleteTarget(null);
  }, [deleteTarget, remove, toast]);

  const handleBulkDelete = useCallback(async () => {
    try {
      await removeMultiple([...selectedIds]);
      toast.success(`${selectedIds.size} recording${selectedIds.size > 1 ? 's' : ''} deleted`);
      setSelectedIds(new Set());
      setSelectionMode(false);
    } catch (err) {
      toast.error('Bulk delete failed: ' + err.message);
    }
    setShowBulkDeleteConfirm(false);
  }, [selectedIds, removeMultiple, toast]);

  const handleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === filteredRecordings.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRecordings.map((r) => r.id)));
    }
  }, [selectedIds.size, filteredRecordings]);

  const handleRename = useCallback((id, title) => {
    rename(id, title);
    toast.info('Recording renamed');
  }, [rename, toast]);

  if (recordings.length === 0) {
    return (
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
        <EmptyState
          title="No recordings found"
          description="Start your first screen recording to see it here. It's quick and easy!"
          actionLabel="Start Recording"
          onAction={() => navigate('/recorder')}
        />
      </motion.div>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          flexWrap: 'wrap',
          background: 'var(--surface-2)',
          border: '1px solid var(--border-color)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            style={{ width: '100%', maxWidth: '320px' }}
          />

          {/* Sort Dropdown */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <ArrowUpDown size={13} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="focus-ring"
              style={{
                padding: '8px 32px 8px 28px',
                fontSize: '12px',
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                color: 'var(--text-secondary)',
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                outline: 'none',
                appearance: 'none',
                WebkitAppearance: 'none',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown size={13} style={{ position: 'absolute', right: '10px', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Selection Toggle */}
          <Button
            variant={selectionMode ? 'secondary' : 'ghost'}
            size="sm"
            icon={selectionMode ? <XSquare size={13} /> : <CheckSquare size={13} />}
            onClick={() => {
              setSelectionMode(!selectionMode);
              setSelectedIds(new Set());
            }}
            style={{ 
              borderRadius: '6px',
              border: selectionMode ? '1px solid var(--border-color)' : '1px solid transparent',
              background: selectionMode ? 'var(--card-bg)' : 'transparent',
            }}
          >
            {selectionMode ? 'Cancel' : 'Select'}
          </Button>

          {/* Bulk Actions */}
          {selectionMode && selectedIds.size > 0 && (
            <>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleSelectAll}
                style={{ borderRadius: '6px' }}
              >
                {selectedIds.size === filteredRecordings.length ? 'Deselect All' : 'Select All'}
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={13} />}
                onClick={() => setShowBulkDeleteConfirm(true)}
                style={{ borderRadius: '6px', boxShadow: '0 2px 8px rgba(239, 68, 68, 0.15)' }}
              >
                Delete ({selectedIds.size})
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Results count */}
      <p
        style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginBottom: '20px',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 500,
        }}
      >
        {filteredRecordings.length} recording{filteredRecordings.length !== 1 ? 's' : ''}
        {search && ` matching "${search}"`}
      </p>

      {/* Video Grid */}
      {filteredRecordings.length > 0 ? (
        <VideoGrid
          recordings={filteredRecordings}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
          onPreview={setPreviewRecording}
          onDownload={handleDownload}
          onDelete={setDeleteTarget}
          onRename={handleRename}
          selectedIds={selectedIds}
          onSelect={handleSelect}
          selectionMode={selectionMode}
        />
      ) : (
        <EmptyState
          title="No results found"
          description={`No recordings match "${search}". Try a different search term.`}
        />
      )}

      {/* Preview Modal */}
      <VideoPreviewModal
        isOpen={!!previewRecording}
        onClose={() => setPreviewRecording(null)}
        recording={previewRecording}
        onDownload={handleDownload}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Recording"
        maxWidth="400px"
      >
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Are you sure you want to delete "<strong>{deleteTarget?.title}</strong>"? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>

      {/* Bulk Delete Confirmation */}
      <Modal
        isOpen={showBulkDeleteConfirm}
        onClose={() => setShowBulkDeleteConfirm(false)}
        title="Delete Selected Recordings"
        maxWidth="400px"
      >
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Are you sure you want to delete <strong>{selectedIds.size}</strong> recording{selectedIds.size > 1 ? 's' : ''}? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setShowBulkDeleteConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleBulkDelete}>Delete All</Button>
        </div>
      </Modal>
    </motion.div>
  );
}
