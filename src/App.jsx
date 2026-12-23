import React, { useState, useEffect, useRef } from 'react';
import { blank } from './schema.js';
import { load, save } from './utils/storage.js';
import ResumeEditor from './components/ResumeEditor/ResumeEditor.jsx';
import ResumePreview from './components/ResumePreview/ResumePreview.jsx';
import TemplateSelector from './components/TemplateSelector/TemplateSelector.jsx';
import PhotoControl from './components/PhotoControl/PhotoControl.jsx';
import DownloadControls from './components/DownloadControls/DownloadControls.jsx';
import Splitter from './components/Splitter/Splitter.jsx';
import { KOFI_URL } from './site.js';
const h = React.createElement;

const WIDTH_KEY = 'resumade:editor-width', DEFAULT_W = 460;
const readWidth = () => { try { const v = +localStorage.getItem(WIDTH_KEY); if (v >= 320) return v; } catch (e) {} return DEFAULT_W; };

const svg = (...kids) => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, ...kids);
const SUN = svg(h('circle', { cx: 12, cy: 12, r: 4 }), h('path', { d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }));
const MOON = svg(h('path', { d: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' }));const CUP = svg(h('path', { d: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h1a3 3 0 0 1 0 6h-1M8 2v2M12 2v2' }));

export default function App() {
  const [d, setD] = useState(load), [tab, setTab] = useState('edit'), [ask, setAsk] = useState(false), [saved, setSaved] = useState(''), [msg, setMsg] = useState(null);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const [ew, setEw] = useState(readWidth), mainRef = useRef();
  // Autosave on every change; warn before leaving if the browser blocks storage.
  useEffect(() => {
    try { save(d); setSaved('Saved in this browser'); window.onbeforeunload = null; }
    catch (e) { setSaved('Not saved: export a backup before leaving'); window.onbeforeunload = () => true; }
  }, [d]);
  useEffect(() => { try { localStorage.setItem(WIDTH_KEY, String(ew)); } catch (e) {} }, [ew]);
  const flipTheme = () => {
    const t = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; setTheme(t);
    try { localStorage.setItem('resumade:theme', t); } catch (e) {}
  };
  return h('div', { className: 'app' },
    h('header', { className: 'top hd' }, h('h1', { className: 'brand' }, 'Resumade'),
      h('span', { className: 'cnt', role: 'status' }, saved), h('span', { className: 'sp' }),
      KOFI_URL && h('a', { className: 'btn kofi', href: KOFI_URL, target: '_blank', rel: 'noopener noreferrer', title: 'Tip me on Ko-fi', 'aria-label': 'Tip me on Ko-fi' }, CUP, 'Tip me'),
      h(TemplateSelector, { value: d.template, onChange: v => setD(o => ({ ...o, template: v })) }),
      h(PhotoControl, { d, setD }),
      h(DownloadControls, { d, onMessage: setMsg }),
      msg && h('span', { className: 'note' + (msg.bad ? ' bad' : ''), role: 'status' }, msg.t),
      ask ? h('div', { className: 'confirm', role: 'alertdialog', 'aria-label': 'Confirm new resume' }, 'Erase everything and start over?',
          h('button', { className: 'btn sm dng', onClick: () => { setD(blank()); setAsk(false); } }, 'Yes, erase'),
          h('button', { className: 'btn sm', onClick: () => setAsk(false) }, 'Keep editing'))
        : h('button', { className: 'btn', onClick: () => setAsk(true) }, 'New resume'),
      h('button', { className: 'btn ic', type: 'button', onClick: flipTheme, title: theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', 'aria-label': theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode' }, theme === 'dark' ? SUN : MOON)),
    h('div', { className: 'tabs', role: 'tablist' }, ['edit', 'preview'].map(t => h('button', { key: t, role: 'tab', 'aria-selected': tab === t, onClick: () => setTab(t) }, t === 'edit' ? 'Edit' : 'Preview'))),
    h('div', { className: 'main', 'data-tab': tab, ref: mainRef, style: { '--ew': ew + 'px' } },
      h(ResumeEditor, { d, setD, onMessage: setMsg }),
      h(Splitter, { value: ew, onChange: setEw, boxRef: mainRef, fallback: DEFAULT_W }),
      h('section', { className: 'pv', 'aria-label': 'Live preview' }, h(ResumePreview, { d }))));
}
