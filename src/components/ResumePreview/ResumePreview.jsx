import React, { useState, useEffect, useRef } from 'react';
import TraditionalTemplate from '../../templates/TraditionalTemplate.jsx';
import ATSTemplate from '../../templates/ATSTemplate.jsx';
import OJTTemplate from '../../templates/OJTTemplate.jsx';
const h = React.createElement;
const pick = d => (d.template === 'ats' ? ATSTemplate : d.template === 'ojt' ? OJTTemplate : TraditionalTemplate);

// Scales an 816px-wide letter page to fit the panel and marks page breaks.
export default function ResumePreview({ d }){
 const box=useRef(),pg=useRef(),[sz,setSz]=useState({w:816,h:1056});
 useEffect(()=>{
  const m=()=>pg.current&&box.current&&setSz({w:box.current.clientWidth,h:pg.current.offsetHeight});
  m();const ro=new ResizeObserver(m);ro.observe(box.current);ro.observe(pg.current);return()=>ro.disconnect();
 },[]);
 const sc=Math.min(1,sz.w/816),pages=Math.max(1,Math.ceil(sz.h/1056));
 return h('div',{className:'stage',ref:box,role:'region','aria-label':'Resume preview, '+pages+(pages>1?' pages':' page'),style:{height:pages*1056*sc}},
  h('div',{style:{transform:'scale('+sc+')',transformOrigin:'top left',position:'absolute',top:0,left:0,width:816}},
   h(pick(d),{d,pageRef:pg}),
   Array.from({length:pages-1},(_,i)=>h('div',{key:i,className:'brk',style:{top:(i+1)*1056}},h('i',null,'Page '+(i+2))))));
}
