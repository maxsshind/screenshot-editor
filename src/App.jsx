import { useEffect, useCallback, useState } from 'react';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import RequestList from './components/RequestList';
import { useStore } from './hooks/useStore';
import { exportPdf, copyAsText } from './utils/exportPdf';

export default function App() {
  const {
    apps,
    activeApp,
    activeAppId,
    setActiveAppId,
    addApp,
    renameApp,
    deleteApp,
    addRequest,
    updateRequest,
    deleteRequest,
    duplicateRequest,
    clearRequests,
    reorderRequests,
  } = useStore();

  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  }, []);

  // Global paste handler — paste a screenshot anywhere to auto-create a card
  useEffect(() => {
    function handleGlobalPaste(e) {
      // Don't intercept if user is focused on an input/textarea
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const items = e.clipboardData?.items;
      if (!items || !activeApp) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          const reader = new FileReader();
          reader.onload = (ev) => {
            addRequest(activeApp.id, { screenshot: ev.target.result });
          };
          reader.readAsDataURL(file);
          return;
        }
      }
    }

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [activeApp, addRequest]);

  async function handleExportPdf() {
    if (!activeApp || activeApp.requests.length === 0) return;
    showToast('Generating PDF...');
    try {
      await exportPdf(activeApp.name, activeApp.requests);
      showToast('PDF saved!');
    } catch (err) {
      console.error('PDF export failed:', err);
      showToast('PDF export failed');
    }
  }

  function handleCopyText() {
    if (!activeApp || activeApp.requests.length === 0) return;
    copyAsText(activeApp.name, activeApp.requests);
    showToast('Copied to clipboard!');
  }

  function handleClearAll() {
    if (!activeApp) return;
    if (activeApp.requests.length > 0 && !window.confirm(`Clear all ${activeApp.requests.length} edits for "${activeApp.name}"?`)) return;
    clearRequests(activeApp.id);
  }

  if (!activeApp) return null;

  return (
    <div className="flex h-screen bg-bg-primary">
      <Sidebar
        apps={apps}
        activeAppId={activeAppId}
        onSelect={setActiveAppId}
        onAdd={addApp}
        onRename={renameApp}
        onDelete={deleteApp}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <Toolbar
          appName={activeApp.name}
          requestCount={activeApp.requests.length}
          onAddRequest={() => addRequest(activeApp.id)}
          onClearAll={handleClearAll}
          onExportPdf={handleExportPdf}
          onCopyText={handleCopyText}
        />

        <RequestList
          requests={activeApp.requests}
          onReorder={(start, end) => reorderRequests(activeApp.id, start, end)}
          onUpdate={(reqId, updates) => updateRequest(activeApp.id, reqId, updates)}
          onDelete={(reqId) => deleteRequest(activeApp.id, reqId)}
          onDuplicate={(reqId) => duplicateRequest(activeApp.id, reqId)}
        />
      </main>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-bg-tertiary border border-border text-text-primary text-sm px-4 py-2 rounded shadow-lg z-50 animate-fade-in">
          {toast}
        </div>
      )}
    </div>
  );
}
