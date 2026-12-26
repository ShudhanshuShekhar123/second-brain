import {
    ArrowLeft,
    Brain,
    FileText,
    Layers,
    Link2,
    Loader2,
    StickyNote,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { useState } from 'react';
import type { SearchResultChunk, SourceItem } from '../lib/api';

type AddMode = 'pdf' | 'note' | 'url';

interface ActiveCitation {
  chunk: SearchResultChunk;
  index: number;
}

interface SidebarProps {
  sources: SourceItem[];
  selectedSourceId?: string;
  activeCitation: ActiveCitation | null;
  uploading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onClearCitation: () => void;
  onSelectSource: (id?: string) => void;
  onUpload: (file: File) => void;
  onAddNote: (title: string, content: string) => Promise<void>;
  onAddUrl: (url: string, title?: string) => Promise<void>;
  onDelete: (id: string) => void;
}

export function Sidebar({
  sources,
  selectedSourceId,
  activeCitation,
  uploading,
  isOpen,
  onClose,
  onClearCitation,
  onSelectSource,
  onUpload,
  onAddNote,
  onAddUrl,
  onDelete,
}: SidebarProps) {
  const [addMode, setAddMode] = useState<AddMode>('pdf');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [urlValue, setUrlValue] = useState('');
  const [urlTitle, setUrlTitle] = useState('');

  async function handleNoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    await onAddNote(noteTitle.trim(), noteContent.trim());
    setNoteTitle('');
    setNoteContent('');
  }

  async function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!urlValue.trim()) return;
    await onAddUrl(urlValue.trim(), urlTitle.trim() || undefined);
    setUrlValue('');
    setUrlTitle('');
  }

  function renderSourceIcon(type: SourceItem['type']) {
    if (type === 'url') return <Link2 size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />;
    if (type === 'note') return <StickyNote size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />;
    return <FileText size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />;
  }

  return (
    <>
      <div className={`sidebar-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <span className="brand-dot">
              <Brain size={16} />
            </span>
            <span>Second Brain</span>
          </div>
          <button className="mobile-menu-btn" onClick={onClose} aria-label="Close sidebar">
            <X size={16} />
          </button>
        </div>

        {activeCitation ? (
          <div>
            <button
              type="button"
              className="prompt-chip"
              style={{
                marginBottom: 14,
                width: '100%',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
              onClick={onClearCitation}
            >
              <ArrowLeft size={14} />
              Back to Sources
            </button>
            <div className="citation-card">
              <div className="citation-header">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <FileText size={13} />
                  Source {activeCitation.index + 1}
                </strong>
                <span className="score-pill">
                  {(activeCitation.chunk.score * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                {activeCitation.chunk.sourceType.toUpperCase()}
              </div>
              <div className="citation-content">{activeCitation.chunk.content}</div>
            </div>
          </div>
        ) : (
          <>
            {/* Mode Tabs */}
            <div className="add-tabs">
              <button
                type="button"
                className={`add-tab ${addMode === 'pdf' ? 'active' : ''}`}
                onClick={() => setAddMode('pdf')}
              >
                <Upload size={13} /> PDF
              </button>
              <button
                type="button"
                className={`add-tab ${addMode === 'note' ? 'active' : ''}`}
                onClick={() => setAddMode('note')}
              >
                <StickyNote size={13} /> Note
              </button>
              <button
                type="button"
                className={`add-tab ${addMode === 'url' ? 'active' : ''}`}
                onClick={() => setAddMode('url')}
              >
                <Link2 size={13} /> Link
              </button>
            </div>

            {addMode === 'pdf' && (
              <label className={`upload-btn ${uploading ? 'disabled' : ''}`}>
                {uploading ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
                {uploading ? 'Indexing PDF...' : 'Upload PDF'}
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={uploading}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
            )}

            {addMode === 'note' && (
              <form className="sidebar-form" onSubmit={handleNoteSubmit}>
                <input
                  className="sidebar-input"
                  type="text"
                  placeholder="Note title..."
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  disabled={uploading}
                />
                <textarea
                  className="sidebar-textarea"
                  placeholder="Paste or type your note..."
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  disabled={uploading}
                />
                <button
                  type="submit"
                  className="upload-btn"
                  style={{ marginBottom: 0 }}
                  disabled={uploading || !noteTitle.trim() || !noteContent.trim()}
                >
                  {uploading ? <Loader2 size={15} className="spin" /> : <StickyNote size={15} />}
                  {uploading ? 'Saving...' : 'Save Note'}
                </button>
              </form>
            )}

            {addMode === 'url' && (
              <form className="sidebar-form" onSubmit={handleUrlSubmit}>
                <input
                  className="sidebar-input"
                  type="url"
                  placeholder="https://example.com/article"
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  disabled={uploading}
                />
                <input
                  className="sidebar-input"
                  type="text"
                  placeholder="Title (optional)"
                  value={urlTitle}
                  onChange={(e) => setUrlTitle(e.target.value)}
                  disabled={uploading}
                />
                <button
                  type="submit"
                  className="upload-btn"
                  style={{ marginBottom: 0 }}
                  disabled={uploading || !urlValue.trim()}
                >
                  {uploading ? <Loader2 size={15} className="spin" /> : <Link2 size={15} />}
                  {uploading ? 'Indexing...' : 'Add Link'}
                </button>
              </form>
            )}

            <p className="sidebar-section-label">Library ({sources.length})</p>

            <div className="source-list">
              <div className={`source-item ${!selectedSourceId ? 'active' : ''}`}>
                <button
                  className="source-select"
                  style={{ display: 'flex', alignItems: 'center', gap: 9 }}
                  onClick={() => {
                    onSelectSource(undefined);
                    onClose();
                  }}
                >
                  <Layers size={15} color="var(--primary)" style={{ flexShrink: 0 }} />
                  <span style={{ minWidth: 0 }}>
                    <span className="source-meta">All</span>
                    <span className="source-title">All saved sources</span>
                  </span>
                </button>
              </div>

              {sources.map((src) => (
                <div
                  key={src._id}
                  className={`source-item ${selectedSourceId === src._id ? 'active' : ''}`}
                >
                  <button
                    className="source-select"
                    style={{ display: 'flex', alignItems: 'center', gap: 9 }}
                    title={src.title}
                    onClick={() => {
                      onSelectSource(src._id);
                      onClose();
                    }}
                  >
                    {renderSourceIcon(src.type)}
                    <span style={{ minWidth: 0 }}>
                      <span className="source-meta">{src.type}</span>
                      <span className="source-title">{src.title}</span>
                    </span>
                  </button>
                  <button
                    className="icon-btn danger"
                    title="Delete source"
                    aria-label="Delete source"
                    onClick={() => onDelete(src._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
