import { norm, blank } from '../schema.js';

const KEY = 'resumade:resume:v1';
const OLD_KEY = 'plainleaf:resume:v1'; // saved resumes from before the rename

// Restore saved data (or a blank resume). Everything is sanitized by norm().
export function load() {
  try { const r = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY)); if (r && r.personal) return norm(r); } catch (e) {}
  return blank();
}

// Throws if the browser blocks storage, so the caller can warn the user.
export function save(d) { localStorage.setItem(KEY, JSON.stringify(d)); }

// Hand a generated file to the browser's normal download behaviour.
export function saveBlob(filename, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
