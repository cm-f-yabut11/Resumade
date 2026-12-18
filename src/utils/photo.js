// Profile photo handling. Everything happens in the browser: the file is read, checked, shrunk on a canvas
// and kept as a small data URL inside the resume data. Nothing is ever uploaded.
export const ACCEPT = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
export const MAX_BYTES = 5 * 1024 * 1024; // largest file we will open
const MAX_SIDE = 720, MIN_SIDE = 100;      // stored size, and smallest picture that still prints sharply

const sniff = b => {
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  return '';
};
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('decode')); i.src = src; });

// Validates a chosen file and returns a downsized JPEG data URL. Throws an Error with a user-friendly message.
export async function readPhoto(file) {
  if (!/\.(jpe?g|png|webp)$/i.test(file.name || '') && !/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Please choose a JPG, JPEG, PNG or WEBP image.');
  if (file.size > MAX_BYTES) throw new Error('That image is ' + (file.size / 1048576).toFixed(1) + ' MB. Please choose one under 5 MB.');
  if (file.size < 200) throw new Error('That file looks empty or damaged.');
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!sniff(head)) throw new Error('That file is not a real JPG, PNG or WEBP image.');
  const url = URL.createObjectURL(file);
  try {
    let img; try { img = await loadImg(url); } catch (e) { throw new Error('That image could not be opened. It may be damaged.'); }
    const w = img.naturalWidth, h = img.naturalHeight;
    if (Math.min(w, h) < MIN_SIDE) throw new Error('That image is too small (' + w + '×' + h + '). Please use one at least ' + MIN_SIDE + ' pixels on its shorter side.');
    const k = Math.min(1, MAX_SIDE / Math.max(w, h)), cw = Math.round(w * k), ch = Math.round(h * k);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); // transparent PNGs get a white background
    g.drawImage(img, 0, 0, cw, ch);
    return c.toDataURL('image/jpeg', 0.88); // same proportions as the original: nothing is stretched or cropped here
  } finally { URL.revokeObjectURL(url); }
}

// Prepares the photo for PDF and DOCX: a centred square crop (never stretched), circular or square.
// Returns null when no photo should be exported (ATS-friendly format, or no photo chosen).
export async function exportPhoto(d) {
  if (d.template === 'ats' || !d.photo || !d.photo.src) return null;
  const img = await loadImg(d.photo.src), S = 480, circle = d.photo.shape === 'circle';
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), side = Math.min(img.naturalWidth, img.naturalHeight);
  g.imageSmoothingQuality = 'high';
  if (circle) { g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); g.closePath(); g.clip(); }
  else { g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); }
  g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
  const dataUrl = c.toDataURL(circle ? 'image/png' : 'image/jpeg', 0.92), bin = atob(dataUrl.split(',')[1]), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { dataUrl, bytes, fmt: circle ? 'PNG' : 'JPEG', type: circle ? 'png' : 'jpg' };
}
