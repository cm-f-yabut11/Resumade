import React from 'react';
const h = React.createElement;
import { EmptyNote } from './parts.jsx';
import { ojtHeader, ojtModel, ojtEmpty } from './ojtModel.js';

// OJT / Internship: one column that leads with the objective, academics, projects and skills; work history comes later.
// Its own section order and visibility come from d.ojt, and empty sections are never drawn.
const entry = (x, i) => h('div', { className: 'en', key: i },
  h('div', { className: 'row' }, h('b', null, x.title), x.right && h('span', { className: 'dt' }, x.right)),
  x.sub && h('div', { className: 'sb' }, x.sub),
  (x.lines || []).map((l, j) => h('p', { key: j }, l)),
  x.bullets && x.bullets.length > 0 && h('ul', null, x.bullets.map((l, j) => h('li', { key: j }, l))));

export default function OJTTemplate({ d, pageRef }) {
  const hd = ojtHeader(d), blocks = ojtModel(d), photo = d.photo.src;
  return h('div', { className: 'pg ojt', ref: pageRef }, ojtEmpty(d) && !photo && h(EmptyNote),
    h('header', { className: 'oh' },
      h('div', { className: 'ot' }, hd.name && h('h1', null, hd.name), hd.heading && h('div', { className: 'ti' }, hd.heading),
        hd.contacts.length > 0 && h('p', { className: 'ct' }, hd.contacts.join('  ·  '))),
      photo && h('img', { className: 'ph ' + d.photo.shape, src: photo, alt: 'Profile photo' + (hd.name ? ' of ' + hd.name : '') })),
    blocks.map(b => h('section', { key: b.key }, h('h3', null, b.title),
      b.type === 'text' || b.type === 'inline' ? h('p', null, b.text)
      : b.type === 'pairs' ? h('dl', { className: 'pr' }, b.pairs.map(([l, v], i) => h(React.Fragment, { key: i }, h('dt', null, l), h('dd', null, v))))
      : b.items.map(entry))));
}
