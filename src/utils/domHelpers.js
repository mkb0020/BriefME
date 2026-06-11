export function el(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') element.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(element.style, v);
    else element.setAttribute(k, v);
  });
  children.flat().forEach(child => {
    if (typeof child === 'string') element.appendChild(document.createTextNode(child));
    else if (child) element.appendChild(child);
  });
  return element;
}

export function escapeHtml(str) {
  return (str || '').replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
}

export function flashStatus(msg, duration = 2000) {
  const el = document.getElementById('pk-status-text');
  if (!el) return;
  const prev = el.textContent;
  el.textContent = msg;
  setTimeout(() => { el.textContent = prev; }, duration);
}