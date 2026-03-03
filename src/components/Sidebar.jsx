import { useState } from 'react';

export default function Sidebar({ apps, activeAppId, onSelect, onAdd, onRename, onDelete }) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  function handleAdd(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    onAdd(name);
    setNewName('');
    setAdding(false);
  }

  function startRename(app) {
    setEditingId(app.id);
    setEditName(app.name);
  }

  function handleRename(e) {
    e.preventDefault();
    const name = editName.trim();
    if (name) onRename(editingId, name);
    setEditingId(null);
  }

  return (
    <aside className="w-64 min-w-64 bg-bg-secondary border-r border-border flex flex-col h-screen">
      <div className="p-4 border-b border-border">
        <h1 className="text-sm font-bold tracking-wider uppercase text-text-secondary">
          Edit Batcher
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="flex items-center justify-between px-2 py-1 mb-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            Projects
          </span>
          <button
            onClick={() => setAdding(true)}
            className="text-text-muted hover:text-text-primary text-lg leading-none"
            title="Add project"
          >
            +
          </button>
        </div>

        {adding && (
          <form onSubmit={handleAdd} className="px-2 mb-1">
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onBlur={() => { if (!newName.trim()) setAdding(false); }}
              placeholder="Project name..."
              className="w-full bg-bg-tertiary border border-border rounded px-2 py-1.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent"
            />
          </form>
        )}

        {apps.map(app => (
          <div key={app.id}>
            {editingId === app.id ? (
              <form onSubmit={handleRename} className="px-2 py-0.5">
                <input
                  autoFocus
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  onBlur={handleRename}
                  className="w-full bg-bg-tertiary border border-border rounded px-2 py-1.5 text-sm text-text-primary focus:outline-none focus:border-accent"
                />
              </form>
            ) : (
              <button
                onClick={() => onSelect(app.id)}
                onDoubleClick={() => startRename(app)}
                className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between group ${
                  app.id === activeAppId
                    ? 'bg-bg-tertiary text-text-primary'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                }`}
              >
                <span className="truncate">{app.name}</span>
                <span className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                  <span className="text-xs text-text-muted">{app.requests.length}</span>
                  {apps.length > 1 && (
                    <span
                      onClick={e => { e.stopPropagation(); onDelete(app.id); }}
                      className="text-text-muted hover:text-danger text-xs cursor-pointer ml-1"
                      title="Delete project"
                    >
                      &times;
                    </span>
                  )}
                </span>
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-border text-xs text-text-muted text-center">
        Double-click to rename
      </div>
    </aside>
  );
}
