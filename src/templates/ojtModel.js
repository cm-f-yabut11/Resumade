// The OJT template's content, built once and shared by the preview, the PDF and the DOCX so all three agree.
import { SECTIONS, OJT_TITLES, OJT_REQ, used, dates } from '../schema.js';

const J = a => a.filter(Boolean).join(' · ');
const bullets = s => s.split('\n').filter(l => l.trim()).map(l => l.replace(/^[-•*]\s*/, ''));

// Each entry: { title, right (date or tag), sub (grey line), lines (paragraphs), bullets }
const E = {
  education: x => ({ title: x.institution || [x.degree, x.field].filter(Boolean).join(', ') || x.location,
    right: dates(x.start, x.end), sub: x.institution ? J([[x.degree, x.field].filter(Boolean).join(', '), x.location]) : (x.degree || x.field ? x.location : ''), lines: x.details ? [x.details] : [] }),
  projects: x => ({ title: x.name || x.tech, right: x.kind ? x.kind + ' project' : '', sub: x.name && x.tech ? 'Technologies and tools: ' + x.tech : '',
    lines: [x.description, x.role && 'Role: ' + x.role, x.url && 'Link: ' + x.url].filter(Boolean) }),
  certifications: x => ({ title: x.name || x.issuer, right: x.date, sub: J([x.name ? x.issuer : '', x.url]) }),
  organizations: x => ({ title: x.name || x.role, right: dates(x.start, x.end), sub: x.name ? x.role : '', lines: x.details ? [x.details] : [] }),
  experience: x => ({ title: x.title || x.company, right: dates(x.start, x.end), sub: J([x.title ? x.company : '', x.type, x.location]), bullets: bullets(x.bullets) }),
  awards: x => ({ title: x.name || x.details, lines: x.name && x.details ? [x.details] : [] }),
  additional: x => ({ title: x.name || x.details, lines: x.name && x.details ? [x.details] : [] })
};

export const ojtHeader = d => {
  const p = d.personal;
  return { name: p.name.trim(), heading: d.ojt.heading.trim(), contacts: [p.email, p.phone, p.location, p.linkedin, p.website].filter(Boolean) };
};

// Ordered, non-empty blocks. Empty sections (including work experience) are simply left out.
export function ojtModel(d) {
  const o = d.ojt, out = [];
  o.order.filter(k => !o.hidden[k]).forEach(k => {
    const title = OJT_TITLES[k];
    if (k === 'objective') { const t = d.personal.summary.trim(); if (t) out.push({ key: k, title, type: 'text', text: t }); }
    else if (k === 'ojtreq') { const pairs = OJT_REQ.map(([f, l]) => [l, (o.req[f] || '').trim()]).filter(p => p[1]); if (pairs.length) out.push({ key: k, title, type: 'pairs', pairs }); }
    else {
      const s = SECTIONS.find(z => z.key === k), it = d[k].filter(used);
      if (!it.length) return;
      out.push(s.inline ? { key: k, title, type: 'inline', text: it.map(x => x.name + (x.level ? ' (' + x.level + ')' : '')).join(', ') }
                        : { key: k, title, type: 'entries', items: it.map(E[k]) });
    }
  });
  return out;
}

export const ojtEmpty = d => { const h = ojtHeader(d); return !h.name && !h.heading && !h.contacts.length && !ojtModel(d).length; };
