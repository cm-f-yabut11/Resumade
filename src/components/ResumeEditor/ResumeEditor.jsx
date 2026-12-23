import React, { useState, useRef } from 'react';
import { SECTIONS, norm, viewOf } from '../../schema.js';
import { Personal, List, OJTPersonal, Objective, OjtReq } from './forms.jsx';
import { KOFI_URL } from '../../site.js';
const h = React.createElement;

export default function ResumeEditor({ d, setD, onMessage }) {
  const [pend, setPend] = useState(null), fileRef = useRef();
  const O = d.template === 'ojt', ordList = O ? d.ojt.order : d.order, hid = O ? d.ojt.hidden : d.hidden;
  const set = k => v => setD(o => ({ ...o, [k]: v }));
  // The OJT template keeps its own section order and visibility, so reordering there never disturbs the other templates.
  const move = (k, dx) => setD(o => { const a = [...(O ? o.ojt.order : o.order)], i = a.indexOf(k), j = i + dx; if (j < 0 || j >= a.length) return o; [a[i], a[j]] = [a[j], a[i]]; return O ? { ...o, ojt: { ...o.ojt, order: a } } : { ...o, order: a }; });
  const flip = k => setD(o => O ? { ...o, ojt: { ...o.ojt, hidden: { ...o.ojt.hidden, [k]: !o.ojt.hidden[k] } } } : { ...o, hidden: { ...o.hidden, [k]: !o.hidden[k] } });
  const restore = e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { const j = JSON.parse(rd.result); if (!j || typeof j !== 'object' || !j.personal) throw 0; setPend(norm(j)); onMessage(null); } catch (x) { onMessage({ bad: 1, t: 'That file is not a Resumade backup.' }); } };
    rd.readAsText(f);
  };
  return h('section', { className: 'ed', 'aria-label': 'Resume editor' },
    O ? h(OJTPersonal, { d, setD }) : h(Personal, { d: d.personal, set: set('personal') }),
    ordList.map((k, i) => {
      const ctl = { hidden: !!hid[k], toggle: () => flip(k), up: () => move(k, -1), down: () => move(k, 1), first: i === 0, last: i === ordList.length - 1 };
      if (k === 'objective') return h(Objective, { key: k, d: d.personal, set: set('personal'), ctl });
      if (k === 'ojtreq') return h(OjtReq, { key: k, req: d.ojt.req, set: r => setD(o => ({ ...o, ojt: { ...o.ojt, req: r } })), ctl });
      const s = SECTIONS.find(z => z.key === k);
      return h(List, { key: k, s, view: viewOf(s, d.template), items: d[k], set: set(k), ctl });
    }),
    h('div', { className: 'bk' }, h('h2', null, 'Backup'),
      pend ? h('div', { className: 'confirm', role: 'alertdialog', 'aria-label': 'Confirm restore' }, 'Replace your current resume with this backup?',
        h('button', { className: 'btn sm dng', onClick: () => { setD(pend); setPend(null); onMessage({ t: 'Backup restored.' }); } }, 'Yes, replace'),
        h('button', { className: 'btn sm', onClick: () => setPend(null) }, 'Cancel'))
      : h('div', null, h('p', { className: 'hint' }, 'Save a .json backup from the Download menu, then restore it here.'),
        h('input', { type: 'file', accept: 'application/json,.json', ref: fileRef, hidden: true, onChange: restore, 'aria-label': 'Choose backup file' }),
        h('button', { className: 'btn sm', type: 'button', onClick: () => fileRef.current.click() }, 'Restore from backup'))),
    h('p', { className: 'priv' }, 'Privacy: everything you type is stored only in this browser. Nothing is sent to a server, and no AI writes or edits your content.'),
    h('p', { className: 'priv links' }, h('a', { href: '/about.html' }, 'About Resumade'),
      KOFI_URL && h('a', { href: KOFI_URL, target: '_blank', rel: 'noopener noreferrer' }, 'Tip me on Ko-fi :)')));
}
