export async function exportPdf(appName, requests) {
  const html2pdf = (await import('html2pdf.js')).default;

  const container = document.createElement('div');
  container.style.width = '794px'; // A4 width at 96dpi
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  container.style.color = '#222';
  container.style.background = '#fff';

  requests.forEach((req, i) => {
    const page = document.createElement('div');
    page.style.cssText = `
      page-break-after: always;
      padding: 40px;
      min-height: 1100px;
    `;

    const priorityColors = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' };
    const priorityColor = priorityColors[req.priority] || priorityColors.medium;

    page.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:2px solid #eee">
        <div style="font-size:18px;font-weight:700;color:#111">${appName}</div>
        <div style="display:flex;align-items:center;gap:12px">
          ${req.done ? '<span style="font-size:12px;padding:2px 8px;border-radius:4px;background:#22c55e;color:#fff;font-weight:600">DONE</span>' : ''}
          <span style="font-size:12px;padding:2px 8px;border-radius:4px;background:${priorityColor};color:#fff;text-transform:uppercase;font-weight:600">${req.priority}</span>
          <span style="font-size:14px;font-weight:600;color:#666;${req.done ? 'text-decoration:line-through' : ''}">${req.title || `Edit #${i + 1}`}</span>
        </div>
      </div>

      ${req.filePath ? `
        <div style="margin:12px 0 16px;padding:8px 12px;background:#f5f5f5;border-radius:4px;border-left:3px solid #3b82f6">
          <code style="font-family:'SF Mono',Menlo,monospace;font-size:13px;color:#333">${req.filePath}</code>
        </div>
      ` : ''}

      ${req.screenshot ? `
        <div style="margin:16px 0;text-align:center">
          <img src="${req.screenshot}" style="max-width:100%;max-height:500px;border:1px solid #ddd;border-radius:4px" />
        </div>
      ` : ''}

      ${req.description ? `
        <div style="margin:16px 0;padding:12px 16px;background:#fafafa;border:1px solid #eee;border-radius:4px">
          <div style="font-size:11px;font-weight:600;text-transform:uppercase;color:#999;margin-bottom:6px">Edit Description</div>
          <div style="font-size:14px;line-height:1.6;color:#333;white-space:pre-wrap">${req.description}</div>
        </div>
      ` : ''}
    `;

    container.appendChild(page);
  });

  const date = new Date().toISOString().slice(0, 10);
  const filename = `${appName.toLowerCase().replace(/\s+/g, '-')}-edits-${date}.pdf`;

  const opt = {
    margin: 0,
    filename,
    image: { type: 'jpeg', quality: 0.95 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: 'css' },
  };

  await html2pdf().set(opt).from(container).save();
}

export function copyAsText(appName, requests) {
  const lines = [`# ${appName} - Edit Requests`, `Generated: ${new Date().toLocaleString()}`, ''];

  requests.forEach((req, i) => {
    const doneTag = req.done ? ' [DONE]' : '';
    lines.push(`## ${req.title || `Edit #${i + 1}`} [${req.priority.toUpperCase()}]${doneTag}`);
    if (req.filePath) lines.push(`File: \`${req.filePath}\``);
    if (req.description) lines.push(`\n${req.description}`);
    if (req.screenshot) lines.push(`\n[Screenshot attached]`);
    lines.push('---', '');
  });

  const text = lines.join('\n');
  navigator.clipboard.writeText(text);
  return text;
}
