import { jsPDF } from 'jspdf';
import { SECTIONS, ord, used, dates } from '../schema.js';
import { ojtHeader, ojtModel } from '../templates/ojtModel.js';

// photo: optional { dataUrl, fmt } from exportPhoto(); never used for the ATS-friendly format.
export function buildPDF(d,photo){
 const doc=new jsPDF({unit:'pt',format:'letter'}),W=612,H=792,ats=d.template==='ats',ojt=d.template==='ojt';
 if(ats)photo=null;
 const SW=ats||ojt?0:176,TOP=ats?54:48,BOT=H-48,G=ats?[0,0,0]:[70,70,70],AC=ats?[0,0,0]:[86,124,141],DK=ats?[0,0,0]:[47,65,86];
 const bg=()=>{if(!ats&&!ojt){doc.setFillColor(200,217,230);doc.rect(0,0,SW,H,'F')}};bg();
 const col=(x,w)=>({x,w,y:TOP,p:1});
 const nextPage=c=>{c.p++;c.y=TOP;while(doc.getNumberOfPages()<c.p){doc.addPage();bg()}};
 const ensure=(c,n)=>{if(c.y+n>BOT)nextPage(c)};
 const put=(c,t,o={})=>{const sz=o.size||10,lh=sz*1.32,ind=o.ind||0,w=c.w-ind-(o.rw||0);
  doc.setFont(o.font||'helvetica',o.bold?'bold':'normal');doc.setFontSize(sz);
  doc.splitTextToSize(String(t),w).forEach(l=>{ensure(c,lh);doc.setPage(c.p);doc.setFont(o.font||'helvetica',o.bold?'bold':'normal');doc.setFontSize(sz);doc.setTextColor(...(o.color||[0,0,0]));
   doc.text(l,c.x+ind+(o.center?w/2:0),c.y+sz,o.center?{align:'center'}:undefined);c.y+=lh});
  c.y+=o.gap||0};
 const head=(c,t,color)=>{ensure(c,40);c.y+=ats?10:12;put(c,t,{size:ats?10.5:9.5,bold:1,color:color||AC});
  if(c.w>250){doc.setPage(c.p);doc.setDrawColor(...(ats?[0,0,0]:AC));doc.setLineWidth(ats?.8:1.2);doc.line(c.x,c.y,c.x+c.w,c.y)}c.y+=5};
 const row=(c,l,r)=>{ensure(c,30);if(c.w<250||!r){put(c,l,{bold:1});r&&put(c,r,{size:9,color:G});return}
  const p0=c.p,y0=c.y;doc.setFont('helvetica','normal');doc.setFontSize(9.5);put(c,l,{bold:1,rw:doc.getTextWidth(r)+16});doc.setPage(p0);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...G);doc.text(r,c.x+c.w,y0+10,{align:'right'})};
 const sub=(c,t)=>{t&&put(c,t,{size:9.5,color:G})};
 const bullet=(c,t)=>{ensure(c,14);doc.setPage(c.p);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(0,0,0);doc.text('\u2022',c.x+2,c.y+10);put(c,t,{ind:12})};
 const E={
  education:(c,x)=>{row(c,[x.degree,x.field].filter(Boolean).join(', ')||x.institution,dates(x.start,x.end));sub(c,[(x.degree||x.field)?x.institution:'',x.location].filter(Boolean).join(' · '));x.details&&put(c,x.details);c.y+=7},
  experience:(c,x)=>{row(c,x.title||x.company,dates(x.start,x.end));sub(c,[x.title?x.company:'',x.type,x.location].filter(Boolean).join(' · '));x.bullets.split('\n').filter(l=>l.trim()).forEach(l=>bullet(c,l.replace(/^[-•*]\s*/,'')));c.y+=7},
  certifications:(c,x)=>{row(c,x.name||x.issuer,x.date);sub(c,[x.name?x.issuer:'',x.url].filter(Boolean).join(' · '));c.y+=7},
  projects:(c,x)=>{row(c,x.name||x.tech,'');x.name&&sub(c,x.tech);sub(c,x.url);x.description&&put(c,x.description);c.y+=7},
  awards:(c,x)=>{put(c,x.name||x.details,{bold:1});x.name&&x.details&&put(c,x.details);c.y+=7}
 };
 const sec=(c,k,hc)=>{const s=SECTIONS.find(z=>z.key===k),it=d[k].filter(used);if(!it.length)return;head(c,ats?s.label.toUpperCase():s.label,hc);
  if(s.inline)put(c,it.map(x=>x.name+(x.level?' ('+x.level+')':'')).join(', '),{gap:4});else it.forEach(x=>E[k](c,x))};
 const p=d.personal,cs=[p.email,p.phone,p.location,p.linkedin,p.website].filter(Boolean);
 const sum=c=>{if(p.summary.trim()){head(c,ats?'PROFESSIONAL SUMMARY':'Profile',DK);put(c,p.summary,{gap:4})}};
 if(ojt){const M=54,c=col(M,W-2*M),hd=ojtHeader(d),PS=photo?92:0,lc={x:M,w:c.w-(photo?PS+18:0),y:TOP,p:1};
  hd.name&&put(lc,hd.name,{size:24,bold:1,font:'times',color:DK,gap:2});hd.heading&&put(lc,hd.heading,{size:11.5,color:AC,gap:3});hd.contacts.length&&put(lc,hd.contacts.join(' · '),{size:9.5,color:G});
  if(photo)doc.addImage(photo.dataUrl,photo.fmt,W-M-PS,TOP,PS,PS);
  c.y=Math.max(lc.y,TOP+PS)+10;doc.setPage(1);doc.setDrawColor(...DK);doc.setLineWidth(1.8);doc.line(M,c.y,W-M,c.y);c.y+=2;
  ojtModel(d).forEach(b=>{ensure(c,48);c.y+=12;put(c,b.title.toUpperCase(),{size:9.5,bold:1,color:DK});doc.setPage(c.p);doc.setDrawColor(...AC);doc.setLineWidth(1);doc.line(c.x,c.y,c.x+c.w,c.y);c.y+=5;
   if(b.type==='text'||b.type==='inline')put(c,b.text,{gap:4});
   else if(b.type==='pairs'){doc.setFont('helvetica','bold');doc.setFontSize(10);const ind=Math.max(...b.pairs.map(q=>doc.getTextWidth(q[0])))+14;
    b.pairs.forEach(([l,v])=>{ensure(c,16);doc.setPage(c.p);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(0,0,0);doc.text(l,c.x,c.y+10);put(c,v,{ind,gap:2})});c.y+=4}
   else b.items.forEach(x=>{row(c,x.title,x.right);x.sub&&sub(c,x.sub);(x.lines||[]).forEach(l=>put(c,l));(x.bullets||[]).forEach(l=>bullet(c,l));c.y+=7})});
 }else if(ats){const c=col(54,W-108);
  p.name&&put(c,p.name,{size:20,bold:1,center:1});p.title&&put(c,p.title,{size:11,center:1});cs.length&&put(c,cs.join(' | '),{size:9.5,center:1});
  sum(c);ord(d,['experience','education','skills','projects','certifications','awards','languages']).forEach(k=>sec(c,k));
 }else{const s=col(22,SW-40),m=col(SW+28,W-SW-68);
  if(photo){const PS=96;doc.addImage(photo.dataUrl,photo.fmt,22+(SW-40-PS)/2,TOP,PS,PS);s.y=TOP+PS+6}
  if(cs.length){head(s,'Contact',DK);cs.forEach(t=>put(s,t,{size:9}))}
  ord(d,['skills','languages','certifications']).forEach(k=>sec(s,k,DK));
  p.name&&put(m,p.name,{size:25,bold:1,font:'times',color:DK});p.title&&put(m,p.title,{size:12,color:AC,gap:2});sum(m);
  ord(d,['experience','education','projects','awards']).forEach(k=>sec(m,k,DK));
 }
 return doc.output('blob');
}
