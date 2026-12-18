import React, { useState } from 'react';
const h = React.createElement;

// Draggable divider between the editor and the preview. Works with mouse, touch and keyboard
// (arrow keys nudge it, Home resets it, double-click resets it).
export default function Splitter({ value, onChange, boxRef, min = 320, fallback = 460 }) {
  const [on, setOn] = useState(false);
  const max = () => Math.max(min, (boxRef.current ? boxRef.current.clientWidth : 1200) - 372);
  const clamp = v => Math.round(Math.min(max(), Math.max(min, v)));
  const flag = v => { setOn(v); document.body.classList.toggle('resizing', v); };
  const move = e => { if (on) onChange(clamp(e.clientX - boxRef.current.getBoundingClientRect().left)); };
  const key = e => {
    const step = e.shiftKey ? 80 : 24;
    if (e.key === 'ArrowLeft') onChange(clamp(value - step));
    else if (e.key === 'ArrowRight') onChange(clamp(value + step));
    else if (e.key === 'Home') onChange(fallback);
    else return;
    e.preventDefault();
  };
  return h('div', {
    className: 'split' + (on ? ' on' : ''), role: 'separator', tabIndex: 0, title: 'Drag to resize. Double-click to reset.',
    'aria-orientation': 'vertical', 'aria-label': 'Resize editor and preview', 'aria-valuemin': min, 'aria-valuenow': value,
    onPointerDown: e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); flag(true); },
    onPointerMove: move, onPointerUp: () => flag(false), onPointerCancel: () => flag(false),
    onKeyDown: key, onDoubleClick: () => onChange(fallback)
  });
}
