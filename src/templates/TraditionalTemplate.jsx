import React from 'react';
const h = React.createElement;
import { ord } from '../schema.js';
import { TRAD_SIDE, TRAD_MAIN, contacts, isEmpty, EmptyNote, summary, section } from './parts.jsx';

// Two columns: tinted sidebar (contact, skills, languages, certifications) and a main column.
export default function TraditionalTemplate({ d, pageRef }) {
  const p = d.personal, cs = contacts(d);
  return h('div', { className: 'pg trad', ref: pageRef }, isEmpty(d) && h(EmptyNote),
    h('aside', { className: 'side' },
      d.photo.src && h('img', { className: 'ph ' + d.photo.shape, src: d.photo.src, alt: 'Profile photo' + (p.name ? ' of ' + p.name : '') }),
      cs.length > 0 && h('div', null, h('h3', null, 'Contact'), cs.map((c, i) => h('p', { key: i, className: 'ct', style: { wordBreak: 'break-word' } }, c))),
      ord(d, TRAD_SIDE).map(k => section(d, k, false))),
    h('div', { className: 'mn' }, p.name && h('h1', null, p.name), p.title && h('div', { className: 'ti' }, p.title),
      summary(d, false), ord(d, TRAD_MAIN).map(k => section(d, k, false))));
}
