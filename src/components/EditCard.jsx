import { useRef, useState, useCallback } from 'react';

const PRIORITIES = [
  { value: 'low', label: 'Low', color: 'bg-priority-low' },
  { value: 'medium', label: 'Med', color: 'bg-priority-medium' },
  { value: 'high', label: 'High', color: 'bg-priority-high' },
];

export default function EditCard({
  request,
  index,
  onUpdate,
  onDelete,
  onDuplicate,
  dragHandleProps,
}) {
  const fileInputRef = useRef(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  const handleScreenshot = useCallback((dataUrl) => {
    onUpdate({ screenshot: dataUrl });
  }, [onUpdate]);

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => handleScreenshot(e.target.result);
    reader.readAsDataURL(file);
  }, [handleScreenshot]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);

    const html = e.dataTransfer.getData('text/html');
    if (html) {
      const match = html.match(/src="(data:image[^"]+)"/);
      if (match) handleScreenshot(match[1]);
    }
  }, [handleFile, handleScreenshot]);

  const handlePaste = useCallback((e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        handleFile(item.getAsFile());
        return;
      }
    }
  }, [handleFile]);

  const currentPriority = PRIORITIES.find(p => p.value === request.priority) || PRIORITIES[1];

  return (
    <div
      className={`bg-bg-card border rounded-lg overflow-hidden transition-all ${
        request.done ? 'border-priority-low/40 opacity-60' : 'border-border'
      }`}
      onPaste={handlePaste}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-bg-secondary/50">
        <div className="flex items-center gap-3">
          <span
            {...dragHandleProps}
            className="cursor-grab text-text-muted hover:text-text-secondary select-none"
            title="Drag to reorder"
          >
            ⠿
          </span>
          {editingTitle ? (
            <input
              autoFocus
              value={titleDraft}
              onChange={e => setTitleDraft(e.target.value)}
              onBlur={() => { onUpdate({ title: titleDraft.trim() }); setEditingTitle(false); }}
              onKeyDown={e => {
                if (e.key === 'Enter') { onUpdate({ title: titleDraft.trim() }); setEditingTitle(false); }
                if (e.key === 'Escape') setEditingTitle(false);
              }}
              className="bg-bg-tertiary border border-accent rounded px-2 py-0.5 text-sm font-mono font-semibold text-text-primary focus:outline-none w-48"
            />
          ) : (
            <span
              onClick={() => { setTitleDraft(request.title || `Edit #${index + 1}`); setEditingTitle(true); }}
              className={`text-sm font-mono font-semibold hover:text-text-primary cursor-pointer ${
                request.done ? 'text-text-muted line-through' : 'text-text-secondary'
              }`}
              title="Click to rename"
            >
              {request.done && '✓ '}{request.title || `Edit #${index + 1}`}
            </span>
          )}
          <div className="flex gap-0.5">
            {PRIORITIES.map(p => (
              <button
                key={p.value}
                onClick={() => onUpdate({ priority: p.value })}
                className={`px-2 py-0.5 text-xs rounded transition-opacity ${p.color} ${
                  request.priority === p.value ? 'opacity-100 text-white' : 'opacity-25 text-white hover:opacity-50'
                }`}
                title={p.label}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpdate({ done: !request.done })}
            className={`px-2 py-0.5 text-xs rounded border transition-colors ${
              request.done
                ? 'bg-priority-low/20 border-priority-low/40 text-priority-low'
                : 'bg-transparent border-border text-text-muted hover:border-priority-low/40 hover:text-priority-low'
            }`}
            title={request.done ? 'Mark as not done' : 'Mark as done'}
          >
            {request.done ? 'done' : 'done'}
          </button>
          <button
            onClick={onDuplicate}
            className="text-text-muted hover:text-text-secondary text-xs px-2 py-1"
            title="Duplicate"
          >
            dup
          </button>
          <button
            onClick={onDelete}
            className="text-text-muted hover:text-danger text-xs px-2 py-1"
            title="Delete"
          >
            del
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* Screenshot area */}
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => !request.screenshot && fileInputRef.current?.click()}
          className={`relative border border-dashed border-border rounded-lg overflow-hidden transition-colors ${
            !request.screenshot ? 'hover:border-border-hover cursor-pointer' : ''
          }`}
        >
          {request.screenshot ? (
            <div className="relative group">
              <img
                src={request.screenshot}
                alt="Screenshot"
                className="w-full max-h-80 object-contain bg-black/30"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="bg-bg-secondary/90 text-text-primary px-3 py-1.5 rounded text-xs"
                  >
                    Replace
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onUpdate({ screenshot: null }); }}
                    className="bg-danger/90 text-white px-3 py-1.5 rounded text-xs"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-text-muted text-sm">
              <p>Drop image, paste (Ctrl+V), or click to upload</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }}
          />
        </div>

        {/* File path */}
        <input
          value={request.filePath}
          onChange={e => onUpdate({ filePath: e.target.value })}
          placeholder="src/components/Example.jsx"
          className="w-full bg-bg-tertiary border border-border rounded px-3 py-2 text-sm font-mono text-text-primary placeholder-text-muted focus:outline-none focus:border-accent"
        />

        {/* Description */}
        <div className="relative">
          <textarea
            value={request.description}
            onChange={e => onUpdate({ description: e.target.value })}
            placeholder="Describe the edit you want..."
            rows={3}
            className="w-full bg-bg-tertiary border border-border rounded px-3 py-2 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent resize-y"
          />
          <span className="absolute bottom-2 right-3 text-xs text-text-muted">
            {request.description.length}
          </span>
        </div>
      </div>
    </div>
  );
}
