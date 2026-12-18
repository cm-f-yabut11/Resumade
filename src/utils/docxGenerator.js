import * as X from 'docx';
import { SECTIONS, ord, used, dates } from '../schema.js';
import { ojtHeader, ojtModel } from '../templates/ojtModel.js';

// photo: optional { bytes, type } from exportPhoto(); never used for the ATS-friendly format.
export async function buildDOCX(d,photo){
 const ats=d.template==='ats',ojt=d.template==='ojt';
 if(ats)photo=null;
 const AC=ats?'000000':'567C8D',DK=ats?'000000':'2F4156',BF=ats?'Arial':'Calibri',HF=ats?'Arial':'Georgia',W=10080;
 const R=(t,o={})=>new X.TextRun({text:t,font:o.f||BF,size:o.s||21,bold:o.b,italics:o.i,color:o.c});
 const P=(ch,o={})=>new X.Paragraph({children:ch,spacing:{after:o.a??40,before:o.bf||0},...(o.x||{})});
 const ctr=ats?{alignment:X.AlignmentType.CENTER}:{};
 const head=t=>new X.Paragraph({heading:X.HeadingLevel.HEADING_2,keepNext:true,spacing:{before:240,after:80},border:{bottom:{style:X.BorderStyle.SINGLE,size:6,color:AC,space:2}},children:[R(ats?t.toUpperCase():t,{b:1,s:22,c:DK,f:HF})]});
 const row=(l,r)=>P([R(l,{b:1}),...(r?[R('\t'+r,{c:'444444',s:20})]:[])],{x:{tabStops:[{type:X.TabStopType.RIGHT,position:W}],keepNext:true}});
 const sub=t=>t?[P([R(t,{c:'444444',s:20})])]:[];
 const body=t=>[P([R(t)])];
 const E={
  education:x=>[row([x.degree,x.field].filter(Boolean).join(', ')||x.institution,dates(x.start,x.end)),...sub([(x.degree||x.field)?x.institution:'',x.location].filter(Boolean).join(' · ')),...(x.details?body(x.details):[])],
  experience:x=>[row(x.title||x.company,dates(x.start,x.end)),...sub([x.title?x.company:'',x.type,x.location].filter(Boolean).join(' · ')),...x.bullets.split('\n').filter(l=>l.trim()).map(l=>P([R(l.replace(/^[-•*]\s*/,''))],{x:{bullet:{level:0}}}))],
  certifications:x=>[row(x.name||x.issuer,x.date),...sub([x.name?x.issuer:'',x.url].filter(Boolean).join(' · '))],
  projects:x=>[row(x.name||x.tech,''),...(x.name?sub(x.tech):[]),...sub(x.url),...(x.description?body(x.description):[])],
  awards:x=>[P([R(x.name||x.details,{b:1})]),...(x.name&&x.details?body(x.details):[])]
 };
 const p=d.personal,cs=[p.email,p.phone,p.location,p.linkedin,p.website].filter(Boolean),kids=[];
 // Header: name block on the left, optional photo on the right (a borderless table keeps it aligned in Word, LibreOffice and Google Docs).
 const NB={style:X.BorderStyle.NONE,size:0,color:'FFFFFF'},NOB={top:NB,bottom:NB,left:NB,right:NB},CM={marginUnitType:X.WidthType.DXA,top:0,bottom:0,left:0,right:0},PW=1700;
 const header=left=>{
  if(!photo||!left.length){kids.push(...left);return}
  kids.push(new X.Table({width:{size:W,type:X.WidthType.DXA},columnWidths:[W-PW,PW],borders:X.TableBorders.NONE,rows:[new X.TableRow({children:[
   new X.TableCell({width:{size:W-PW,type:X.WidthType.DXA},borders:NOB,margins:CM,verticalAlign:X.VerticalAlign.CENTER,children:left}),
   new X.TableCell({width:{size:PW,type:X.WidthType.DXA},borders:NOB,margins:CM,verticalAlign:X.VerticalAlign.CENTER,children:[new X.Paragraph({alignment:X.AlignmentType.RIGHT,children:[new X.ImageRun({type:photo.type,data:photo.bytes,transformation:{width:100,height:100},altText:{name:'Profile photo',title:'Profile photo',description:'Profile photo'+(p.name?' of '+p.name:'')}})]})]})]})]}));
  kids.push(P([R('',{s:8})],{a:0}));
 };
 const rule=()=>kids.push(new X.Paragraph({spacing:{before:0,after:60},border:{bottom:{style:X.BorderStyle.SINGLE,size:18,color:DK,space:4}},children:[]}));
 if(ojt){
  const hd=ojtHeader(d),left=[];
  hd.name&&left.push(P([R(hd.name,{b:1,s:52,c:DK,f:HF})],{a:60}));
  hd.heading&&left.push(P([R(hd.heading,{s:24,c:AC})]));
  hd.contacts.length&&left.push(P([R(hd.contacts.join('  ·  '),{s:20,c:'444444'})]));
  header(left);if(left.length||photo)rule();
  ojtModel(d).forEach(b=>{
   kids.push(head(b.title.toUpperCase()));
   if(b.type==='text'||b.type==='inline')kids.push(...body(b.text));
   else if(b.type==='pairs')b.pairs.forEach(([l,v])=>kids.push(P([R(l+': ',{b:1}),R(v)])));
   else b.items.forEach(x=>kids.push(row(x.title,x.right),...sub(x.sub),...(x.lines||[]).map(l=>P([R(l)])),...(x.bullets||[]).map(l=>P([R(l)],{x:{bullet:{level:0}}})),P([R('',{s:8})],{a:40})));
  });
 }else{
  const left=[];
  p.name&&left.push(P([R(p.name,{b:1,s:ats?40:52,c:DK,f:HF})],{a:60,x:ctr}));
  p.title&&left.push(P([R(p.title,{s:24,c:AC})],{x:ctr}));
  cs.length&&left.push(P([R(cs.join(ats?' | ':'  ·  '),{s:20,c:'444444'})],{x:ctr}));
  header(left);
  p.summary.trim()&&kids.push(head(ats?'PROFESSIONAL SUMMARY':'Profile'),...body(p.summary));
  ord(d,ats?['experience','education','skills','projects','certifications','awards','languages']:['experience','education','projects','skills','languages','certifications','awards']).forEach(k=>{
   const s=SECTIONS.find(z=>z.key===k),it=d[k].filter(used);if(!it.length)return;kids.push(head(s.label));
   if(s.inline)kids.push(P([R(it.map(x=>x.name+(x.level?' ('+x.level+')':'')).join(', '))]));
   else it.forEach(x=>kids.push(...E[k](x),P([R('',{s:8})],{a:40})));
  });
 }
 if(!kids.length)kids.push(P([R('')]));
 const doc=new X.Document({creator:'Resumade',title:p.name||'Resume',styles:{default:{document:{run:{font:BF,size:21}}}},sections:[{properties:{page:{margin:{top:1080,bottom:1080,left:1080,right:1080}}},children:kids}]});
 return X.Packer.toBlob(doc);
}
