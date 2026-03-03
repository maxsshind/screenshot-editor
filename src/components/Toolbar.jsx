export default function Toolbar({ appName, requestCount, onAddRequest, onClearAll, onExportPdf, onCopyText }) {
  return (
    <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-bg-secondary/50">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold">{appName}</h2>
        <span className="text-xs text-text-muted bg-bg-tertiary px-2 py-0.5 rounded">
          {requestCount} edit{requestCount !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onCopyText}
          disabled={requestCount === 0}
          className="px-3 py-1.5 text-xs bg-bg-tertiary border border-border text-text-secondary hover:text-text-primary rounded disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Copy as Text
        </button>
        <button
          onClick={onClearAll}
          disabled={requestCount === 0}
          className="px-3 py-1.5 text-xs bg-bg-tertiary border border-border text-text-secondary hover:text-danger rounded disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Clear All
        </button>
        <button
          onClick={onExportPdf}
          disabled={requestCount === 0}
          className="px-3 py-1.5 text-xs bg-accent hover:bg-accent-hover text-white rounded disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Export PDF
        </button>
        <button
          onClick={onAddRequest}
          className="px-3 py-1.5 text-xs bg-bg-tertiary border border-border text-text-primary hover:border-accent rounded"
        >
          + Add Edit
        </button>
      </div>
    </div>
  );
}
