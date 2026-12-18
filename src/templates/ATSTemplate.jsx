import React from 'react';
const h = React.createElement;
import { ord } from '../schema.js';
import { ATS_ORDER, contacts, isEmpty, EmptyNote, summary, section } from './parts.jsx';

// Single column, black on white, standard font, no tables or graphics: built for text extraction.
export default function ATSTemplate({ d, pageRef }) {
  const p = d.personal, cs = contacts(d);
  return h('div', { className: 'pg ats', ref: pageRef }, isEmpty(d) && h(EmptyNote),
    p.name && h('h1', null, p.name), p.title && h('div', { className: 'ti' }, p.title),
    cs.length > 0 && h('p', { className: 'ct' }, cs.join(' | ')),
    summary(d, true), ord(d, ATS_ORDER).map(k => section(d, k, true)));
}
