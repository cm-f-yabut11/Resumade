import React from 'react';
const h = React.createElement;
import { SECTIONS, used, dates } from '../schema.js';

export const R={
 education:x=>h('div',{className:'en'},h('div',{className:'row'},h('b',null,[x.degree,x.field].filter(Boolean).join(', ')||x.institution),h('span',{className:'dt'},dates(x.start,x.end))),
  (x.degree||x.field)&&x.institution||x.location?h('div',{className:'sb'},[(x.degree||x.field)?x.institution:'',x.location].filter(Boolean).join(' · ')):null,x.details&&h('p',null,x.details)),
 experience:x=>h('div',{className:'en'},h('div',{className:'row'},h('b',null,x.title||x.company),h('span',{className:'dt'},dates(x.start,x.end))),
  h('div',{className:'sb'},[x.title?x.company:'',x.type,x.location].filter(Boolean).join(' · ')),
  x.bullets.trim()&&h('ul',null,x.bullets.split('\n').filter(l=>l.trim()).map((l,i)=>h('li',{key:i},l.replace(/^[-•*]\s*/,''))))),
 certifications:x=>h('div',{className:'en'},h('div',{className:'row'},h('b',null,x.name||x.issuer),h('span',{className:'dt'},x.date)),(x.name&&x.issuer||x.url)&&h('div',{className:'sb'},[x.name?x.issuer:'',x.url].filter(Boolean).join(' · '))),
 projects:x=>h('div',{className:'en'},h('div',{className:'row'},h('b',null,x.name||x.tech),h('span',{className:'dt'},x.url)),x.name&&x.tech&&h('div',{className:'sb'},x.tech),x.description&&h('p',null,x.description)),
 awards:x=>h('div',{className:'en'},h('b',null,x.name),x.details&&h('p',null,x.details))
};
// Two distinct templates share one data object: Traditional (two-column, accent) and ATS (single column, plain black).

export const ATS_ORDER = ['experience', 'education', 'skills', 'projects', 'certifications', 'awards', 'languages'];
export const TRAD_SIDE = ['skills', 'languages', 'certifications'];
export const TRAD_MAIN = ['experience', 'education', 'projects', 'awards'];
export const contacts = d => { const p = d.personal; return [p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean); };
export const isEmpty = d => !(used(d.personal) || SECTIONS.some(s => d[s.key].some(used)));
export const EmptyNote = () => h('div', { className: 'empty' }, 'Your resume will appear here as you type. Start with your name on the left.');
export const summary = (d, ats) => d.personal.summary.trim() && h('div', { key: 'sum' }, h('h3', null, ats ? 'PROFESSIONAL SUMMARY' : 'Profile'), h('p', null, d.personal.summary));
export const section = (d, k, ats) => {
  const s = SECTIONS.find(z => z.key === k), it = d[k].filter(used);
  if (!it.length) return null;
  return h('div', { key: k }, h('h3', null, ats ? s.label.toUpperCase() : s.label),
    s.inline ? h('p', null, it.map(x => x.name + (x.level ? ' (' + x.level + ')' : '')).join(', ')) : it.map((x, i) => h(React.Fragment, { key: i }, R[k](x))));
};
