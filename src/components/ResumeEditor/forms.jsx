import React, { useId } from 'react';
import { PERSONAL, PH, OPTS, OJT_PH, OJT_REQ, OJT_HEAD, suggestHeading, check } from '../../schema.js';
const h = React.createElement;

export function Field({label,value,onChange,type,area,wide,ph,opts}){
 const id=useId(),er=check(type,value);
 const p={id,value,placeholder:ph,onChange:e=>onChange(e.target.value),'aria-invalid':!!er,'aria-describedby':er?id+'e':undefined};
 return h('div',{className:'f'+(wide||area?' w':'')},h('label',{htmlFor:id},label),
  opts?h('select',{id,value,onChange:p.onChange},h('option',{value:''},'Select (optional)'),opts.map(o=>h('option',{key:o,value:o},o))):area?h('textarea',{...p,rows:4}):h('input',{...p,type:'text',inputMode:type==='email'?'email':undefined,autoComplete:type==='email'?'email':'off'}),
  er&&h('p',{className:'err',id:id+'e'},er));
}
export function Sec({title,count,open,children}){
 return h('details',{className:'sec',open},h('summary',null,h('h2',null,title),count!=null&&h('span',{className:'cnt'},count)),children);
}
export function Personal({d,set}){
 return h(Sec,{title:'Personal information',open:true},h('div',{className:'grid'},
  PERSONAL.map(([k,l,t])=>h(Field,{key:k,label:l,type:t,ph:PH.personal[k],area:t==='area'||k==='summary',wide:k==='name'||k==='title',value:d[k],onChange:v=>set({...d,[k]:v})}))));
}
// Show in resume / Move up / Move down controls shared by every reorderable block.
export function Ctl({ctl,label}){
 return ctl&&h('div',{className:'ctl'},h('label',null,h('input',{type:'checkbox',checked:!ctl.hidden,onChange:ctl.toggle}),'Show in resume'),h('button',{className:'btn sm',type:'button','aria-label':'Move '+label+' up',disabled:ctl.first,onClick:ctl.up},'Move up'),h('button',{className:'btn sm',type:'button','aria-label':'Move '+label+' down',disabled:ctl.last,onClick:ctl.down},'Move down'));
}
export function List({s,view,items,set,ctl}){
 const upd=(i,k,v)=>set(items.map((x,j)=>j===i?{...x,[k]:v}:x));
 const add=()=>set([...items,Object.fromEntries(s.f.map(f=>[f[0],'']))]);
 const noun=view.add.replace(/^Add /,'').replace(/^./,c=>c.toUpperCase());
 return h(Sec,{title:view.label,count:items.length?items.length+(items.length>1?' entries':' entry'):'Optional'},
  h(Ctl,{ctl,label:view.label}),
  items.length===0&&h('p',{className:'hint'},'Nothing here yet. Empty sections are left out of your resume.'),
  items.map((it,i)=>h('div',{className:'ent',key:i},
   h('div',{className:'eh'},h('b',null,noun+' '+(i+1)+(it[view.f[0][0]]?': '+it[view.f[0][0]]:'')),
    h('button',{className:'btn sm dng',type:'button','aria-label':'Remove '+view.label+' entry '+(i+1),onClick:()=>set(items.filter((_,j)=>j!==i))},'Remove')),
   h('div',{className:'grid'},view.f.map(([k,l,t,ph])=>h(Field,{key:k,label:l,type:t,ph,area:t==='area',opts:t==='select'?OPTS[k]:undefined,value:it[k],onChange:v=>upd(i,k,v)}))))),
  h('button',{className:'btn sm add',type:'button',onClick:add},view.add));
}

// ---- OJT / Internship template ----
// Personal information with the academic heading builder. The heading is suggested from the four structured fields
// until the user types their own; then it is left alone.
export function OJTPersonal({d,setD}){
 const p=d.personal,o=d.ojt,sug=suggestHeading(o);
 const setP=(k,v)=>setD(x=>({...x,personal:{...x.personal,[k]:v}}));
 const setStruct=(k,v)=>setD(x=>{const n={...x.ojt,[k]:v};if(!n.manual)n.heading=suggestHeading(n);return{...x,ojt:n}});
 const setHead=v=>setD(x=>({...x,ojt:{...x.ojt,heading:v,manual:v.trim()!==''}}));
 const useSug=()=>setD(x=>({...x,ojt:{...x.ojt,heading:suggestHeading(x.ojt),manual:false}}));
 const P=k=>PERSONAL.find(z=>z[0]===k);
 const pf=k=>{const [,l,t]=P(k);return h(Field,{key:k,label:k==='location'?'Address (city and country)':l,type:t,ph:PH.personal[k],wide:k==='name',value:p[k],onChange:v=>setP(k,v)})};
 return h(Sec,{title:'Personal information',open:true},h('div',{className:'grid'},
  pf('name'),
  h('p',{className:'hint w2',key:'h1'},'Optional: fill in your program details and a heading is suggested for you below.'),
  OJT_HEAD.map(([k,l])=>h(Field,{key:k,label:l+' (optional)',ph:OJT_PH[k],value:o[k],onChange:v=>setStruct(k,v)})),
  h(Field,{key:'heading',label:'Academic or professional heading',wide:true,ph:OJT_PH.heading,value:o.heading,onChange:setHead}),
  o.manual&&sug&&sug!==o.heading&&h('div',{className:'f w',key:'sug'},h('button',{className:'btn sm',type:'button',onClick:useSug},'Use suggested heading'),h('p',{className:'hint'},'Suggested: '+sug)),
  ['email','phone','location','linkedin','website'].map(pf)));
}
export function Objective({d,set,ctl}){
 return h(Sec,{title:'Career objective',count:d.summary.trim()?'Added':'Optional'},h(Ctl,{ctl,label:'Career objective'}),
  h(Field,{label:'Your objective, in your own words',area:true,wide:true,ph:OJT_PH.objective,value:d.summary,onChange:v=>set({...d,summary:v})}),
  h('p',{className:'hint'},'Written by you. Nothing here is generated or rewritten by AI.'));
}
export function OjtReq({req,set,ctl}){
 const n=OJT_REQ.filter(([k])=>req[k].trim()).length;
 return h(Sec,{title:'Internship requirements',count:n?n+(n>1?' items':' item'):'Optional'},h(Ctl,{ctl,label:'Internship requirements'}),
  h('p',{className:'hint'},'Optional. Anything you leave empty is left out of your resume.'),
  h('div',{className:'grid'},OJT_REQ.map(([k,l])=>h(Field,{key:k,label:l+(k==='coordinator'?' (optional)':''),area:k==='other',wide:k==='other',ph:OJT_PH.req[k],value:req[k],onChange:v=>set({...req,[k]:v})}))));
}
