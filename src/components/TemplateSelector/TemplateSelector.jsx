import React from 'react';
const h = React.createElement;

export default function TemplateSelector({ value, onChange }) {
  return h('div', { className: 'seg', role: 'group', 'aria-label': 'Resume format' },
    [['traditional', 'Traditional'], ['ats', 'ATS-friendly'], ['ojt', 'OJT / Internship']].map(([v, l]) =>
      h('button', { key: v, type: 'button', 'aria-pressed': value === v, onClick: () => onChange(v) }, l)));
}
