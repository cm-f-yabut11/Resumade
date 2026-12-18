import React, { useState, useRef, useEffect } from 'react';
import { readPhoto, ACCEPT } from '../../utils/photo.js';
const h = React.createElement;

// Optional profile photo: upload, preview, replace, remove, and choose a circle or square frame.
// The image is processed in this browser only and is kept inside the resume data (never uploaded).
export default function PhotoControl({ d, setD }) {
  const [open, setOpen] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const box = useRef(), file = useRef();
  const ats = d.template === 'ats', src = d.photo.src, shape = d.photo.shape;
  useEffect(() => {
    if (!open) return;
    const away = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const pick = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    setErr(''); setBusy(true);
    try { const url = await readPhoto(f); setD(o => ({ ...o, photo: { ...o.photo, src: url } })); }
    catch (x) { setErr(x.message || 'That image could not be used.'); }
    setBusy(false);
  };
  const setShape = v => setD(o => ({ ...o, photo: { ...o.photo, shape: v } }));
  const remove = () => { setErr(''); setD(o => ({ ...o, photo: { ...o.photo, src: '' } })); };
  return h('div', { className: 'phw', ref: box },
    h('button', { className: 'btn', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': open, onClick: () => setOpen(!open),
        title: ats ? 'Photos are not used in the ATS-friendly format' : 'Add an optional profile photo' },
      src && h('img', { className: 'mini ' + shape, src, alt: '' }), src ? 'Photo' : 'Add photo'),
    open && h('div', { className: 'pop', role: 'dialog', 'aria-label': 'Profile photo' },
      h('div', { className: 'pbody' },
        h('div', { className: 'pprev ' + shape + (src ? '' : ' none') }, src ? h('img', { src, alt: 'Preview of your profile photo' }) : h('span', null, 'No photo')),
        h('div', { className: 'pbtn' },
          h('input', { type: 'file', accept: ACCEPT, ref: file, hidden: true, onChange: pick, 'aria-label': 'Choose a photo' }),
          h('button', { className: 'btn sm', type: 'button', disabled: busy, onClick: () => file.current.click() }, busy ? 'Reading…' : src ? 'Replace photo' : 'Upload photo'),
          src && h('button', { className: 'btn sm dng', type: 'button', onClick: remove }, 'Remove'))),
      err && h('p', { className: 'perr', role: 'alert' }, err),
      src && h('div', { className: 'pshape' }, h('span', null, 'Frame'),
        h('div', { className: 'seg', role: 'group', 'aria-label': 'Photo frame' }, [['circle', 'Circle'], ['square', 'Square']].map(([v, l]) => h('button', { key: v, type: 'button', 'aria-pressed': shape === v, onClick: () => setShape(v) }, l)))),
      ats ? h('p', { className: 'pnote' }, h('b', null, 'Hidden in this format. '), 'Photos are generally unnecessary on a resume made for applicant tracking systems, and they can interfere with some of them, so the ATS-friendly preview, PDF and Word file leave your photo out. It comes back when you switch to Traditional or OJT / Internship.')
          : h('p', { className: 'pnote' }, 'Optional. JPG, PNG or WEBP, up to 5 MB, square or rectangular (a centred square is shown). Your photo is processed in this browser and never uploaded.')));
}
