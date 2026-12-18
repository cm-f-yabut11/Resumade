import React, { useState } from 'react';
import { saveBlob } from '../../utils/storage.js';
import { exportPhoto } from '../../utils/photo.js';
const h = React.createElement;

// PDF and DOCX generators are loaded on demand so the first page load stays small.
export default function DownloadControls({ d, onMessage }) {
  const [menu, setMenu] = useState(false), [busy, setBusy] = useState('');
  const run = async kind => {
    setMenu(false); setBusy(kind); onMessage(null);
    try {
      const slug = (d.personal.name || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'resume';
      let blob;
      // The photo (Traditional and OJT only) is prepared once as a small separate image and embedded; ATS gets none.
      const photo = kind === 'json' ? null : await exportPhoto(d);
      if (kind === 'pdf') blob = await (await import('../../utils/pdfGenerator.js')).buildPDF(d, photo);
      else if (kind === 'docx') blob = await (await import('../../utils/docxGenerator.js')).buildDOCX(d, photo);
      else blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
      saveBlob(slug + '-' + (kind === 'json' ? 'backup' : d.template) + '.' + kind, blob);
      onMessage({ t: kind.toUpperCase() + ' downloaded.' });
    } catch (e) { onMessage({ bad: 1, t: 'Could not create the ' + kind.toUpperCase() + ': ' + ((e && e.message) || 'unknown error') }); }
    setBusy('');
  };
  return h('div', { className: 'dl' },
    h('button', { className: 'btn pri', 'aria-haspopup': 'true', 'aria-expanded': menu, disabled: !!busy, onClick: () => setMenu(!menu) }, busy ? 'Creating ' + busy.toUpperCase() + '…' : 'Download ▾'),
    menu && h('div', { className: 'menu', role: 'menu' },
      [['pdf', 'PDF document'], ['docx', 'Word document (.docx)'], ['json', 'Backup data (.json)']].map(([k, l]) => h('button', { key: k, role: 'menuitem', onClick: () => run(k) }, l))));
}
