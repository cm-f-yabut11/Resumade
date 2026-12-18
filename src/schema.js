// Centralized resume data: the editor, preview and both exports all read this shape.
// ---- Centralized resume data structure (editor, preview and exports all read this) ----
export const SECTIONS=[
 {key:'education',label:'Education',add:'Add education',f:[['institution','Institution'],['degree','Degree or qualification'],['field','Field of study'],['location','Location'],['start','Start date'],['end','End date or Present'],['details','Additional details (optional)','area']]},
 {key:'experience',label:'Work experience',add:'Add job',f:[['title','Job title'],['company','Company'],['type','Employment type (optional)'],['location','Location'],['start','Start date'],['end','End date or Present'],['bullets','Responsibilities and achievements (one bullet per line)','area']]},
 {key:'skills',label:'Skills',add:'Add skill',f:[['name','Skill'],['level','Proficiency (optional)']],inline:1},
 {key:'certifications',label:'Certifications',add:'Add certification',f:[['name','Certification name'],['issuer','Issuing organization'],['date','Date obtained'],['url','Credential URL (optional)','url']]},
 {key:'projects',label:'Projects',add:'Add project',f:[['name','Project name'],['kind','Individual or team project','select'],['tech','Technologies or tools'],['url','Project URL (optional)','url'],['role','Role or responsibilities','area'],['description','Description','area']]},
 {key:'awards',label:'Awards and achievements',add:'Add award',f:[['name','Title'],['details','Details','area']]},
 {key:'languages',label:'Languages',add:'Add language',f:[['name','Language'],['level','Level (optional)']],inline:1},
 // Sections below are used only by the OJT / Internship template.
 {key:'softskills',label:'Soft skills',add:'Add soft skill',f:[['name','Skill']],inline:1},
 {key:'organizations',label:'Organizations',add:'Add organization',f:[['name','Organization or activity'],['role','Role (optional)'],['start','Start date'],['end','End date or Present'],['details','Details (optional)','area']]},
 {key:'additional',label:'Additional information',add:'Add item',f:[['name','Heading'],['details','Details','area']]}
];
// Sections the Traditional and ATS-friendly templates know about (order and hidden flags live on the resume itself).
export const BASE_KEYS=['education','experience','skills','certifications','projects','awards','languages'];
// Fields that exist in the data for every template but are only shown by the OJT template.
export const OJT_ONLY={projects:['kind','role']};
export const OPTS={kind:['Individual','Team']};
// OJT section order: academic strengths first, formal work history later. 'objective' and 'ojtreq' are special blocks, not lists.
export const OJT_KEYS=['objective','education','projects','skills','softskills','certifications','awards','organizations','experience','additional','ojtreq'];
export const OJT_TITLES={objective:'Career objective',education:'Academic background',projects:'Academic projects',skills:'Technical skills',softskills:'Soft skills',certifications:'Certifications and training',organizations:'Organizations and extracurricular activities',experience:'Relevant experience',awards:'Awards and achievements',additional:'Additional information',ojtreq:'Internship requirements'};
export const OJT_REQ=[['hours','Required internship hours'],['position','Preferred department or position'],['period','Available internship period'],['coordinator','University internship coordinator'],['other','Other internship requirements']];
export const OJT_HEAD=[['degree','Degree or program'],['school','University or institution'],['year','Current year level'],['grad','Expected graduation date']];
// Suggested academic heading, built from the structured fields. The user can always overwrite it.
export const suggestHeading=o=>{const g=k=>(o[k]||'').trim(),deg=g('degree');
 return [deg?(/\b(student|candidate)$/i.test(deg)?deg:deg+' Student'):'',g('year'),g('school'),g('grad')?'Expected graduation '+g('grad'):''].filter(Boolean).join(' · ')};
export const PHOTO_SHAPES=['circle','square'];
export const PERSONAL=[['name','Full name'],['title','Professional title'],['email','Email address','email'],['phone','Phone number'],['location','City and country'],['linkedin','LinkedIn URL (optional)','url'],['website','Portfolio or website URL (optional)','url'],['summary','Professional summary','area']];
export const blankOjt=()=>({order:[...OJT_KEYS],hidden:{},heading:'',manual:false,...Object.fromEntries(OJT_HEAD.map(([k])=>[k,''])),req:Object.fromEntries(OJT_REQ.map(([k])=>[k,'']))});
export const blank=()=>{const d={template:'traditional',order:[...BASE_KEYS],hidden:{},personal:Object.fromEntries(PERSONAL.map(p=>[p[0],'']))};SECTIONS.forEach(s=>d[s.key]=[]);d.photo={src:'',shape:'circle'};d.ojt=blankOjt();return d};
// ord: applies the user's section order and hidden flags to a template's section list
export const ord=(d,list)=>list.filter(k=>!(d.hidden||{})[k]).sort((a,b)=>d.order.indexOf(a)-d.order.indexOf(b));
// norm: makes any saved or imported data safe (all strings, all sections present, valid order)
export function norm(r){const b=blank(),str=v=>String(v==null?'':v),m={...b};
 m.personal=Object.fromEntries(PERSONAL.map(([k])=>[k,str(r.personal&&r.personal[k])]));
 SECTIONS.forEach(s=>{m[s.key]=(Array.isArray(r[s.key])?r[s.key]:[]).map(it=>Object.fromEntries(s.f.map(f=>{let v=str(it&&it[f[0]]);if(f[2]==='select'&&!OPTS[f[0]].includes(v))v='';return[f[0],v]})))});
 const fixOrder=(o,all)=>{o=Array.isArray(o)?o:[];return[...o.filter((k,i)=>all.includes(k)&&o.indexOf(k)===i),...all.filter(k=>!o.includes(k))]};
 m.order=fixOrder(r.order,BASE_KEYS);
 m.hidden=Object.fromEntries(BASE_KEYS.map(k=>[k,!!(r.hidden&&r.hidden[k])]));
 const ro=r.ojt&&typeof r.ojt==='object'?r.ojt:{};
 m.ojt={order:fixOrder(ro.order,OJT_KEYS),hidden:Object.fromEntries(OJT_KEYS.map(k=>[k,!!(ro.hidden&&ro.hidden[k])])),heading:str(ro.heading),manual:!!ro.manual,
  ...Object.fromEntries(OJT_HEAD.map(([k])=>[k,str(ro[k])])),req:Object.fromEntries(OJT_REQ.map(([k])=>[k,str(ro.req&&ro.req[k])]))};
 // A photo is kept only if it is a small, local image data URL (never a remote address).
 const ph=r.photo||{},src=str(ph.src);
 m.photo={src:/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src)&&src.length<2500000?src:'',shape:PHOTO_SHAPES.includes(ph.shape)?ph.shape:'circle'};
 m.template=r.template==='ats'||r.template==='ojt'?r.template:'traditional';return m}
export function check(type,v){v=(v||'').trim();if(!v)return'';
 if(type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return'enter an address like name@example.com.';
 if(type==='url'&&!/^(https?:\/\/)?[^\s\/.]+\.[^\s]{2,}$/i.test(v))return'enter a web address like example.com.';return''}
// Example text shown in empty fields so first-time users know what belongs there.
export const PH={
 personal:{name:'Jordan Rivera',title:'Marketing Coordinator',email:'jordan.rivera@email.com',phone:'+1 555 014 2290',location:'Toronto, Canada',linkedin:'linkedin.com/in/jordanrivera',website:'jordanrivera.com',summary:'Two or three sentences on who you are, what you do best, and the role you want. Example: Marketing coordinator with 4 years of experience running email and social campaigns that grew sign-ups by 30%.'},
 education:{institution:'University of Toronto',degree:'Bachelor of Arts',field:'Communications',location:'Toronto, Canada',start:'Sep 2016',end:'Jun 2020',details:'Honours, relevant coursework, or GPA if it helps'},
 experience:{title:'Marketing Coordinator',company:'Northwind Coffee',type:'Full-time',location:'Remote',start:'Jan 2021',end:'Present',bullets:'Grew newsletter subscribers from 4,000 to 9,500 in one year\nRaised social media engagement by 35% with a weekly posting plan\nManaged a $12,000 quarterly ad budget'},
 skills:{name:'Email marketing',level:'Advanced'},
 certifications:{name:'Google Analytics Certification',issuer:'Google',date:'Mar 2023',url:'credential.net/abc123'},
 projects:{name:'Neighbourhood food drive campaign',kind:'',tech:'Canva, Mailchimp, Instagram',url:'jordanrivera.com/food-drive',role:'',description:'What it was, what you did, and the result. Example: Led a 3-week campaign that collected 1,200 kg of food.'},
 awards:{name:'Employee of the Quarter',details:'Why you received it and when. Example: Recognized for the Q3 2022 holiday campaign.'},
 languages:{name:'Spanish',level:'Fluent'},
 softskills:{name:'Communication'},
 organizations:{name:'Computer Science Society',role:'Events committee member',start:'Aug 2023',end:'Present',details:'Optional'},
 additional:{name:'Heading',details:'Details'}
};
// Example text for the OJT / Internship editor. These are fictional examples, never saved into the resume.
export const OJT_VIEW={
 education:{label:OJT_TITLES.education,add:'Add school or program',lab:{institution:'University or institution',degree:'Degree or program',field:'Major or specialization',start:'Start date',end:'End date or expected graduation',details:'Honors, GPA, relevant coursework (optional)'},
  ph:{institution:'Riverside State University',degree:'Bachelor of Science in Information Technology',field:'Web and Mobile Development',location:'Springfield',start:'Aug 2022',end:'Expected Jun 2026',details:"Dean's lister. Relevant coursework: Data Structures, Databases, Web Development"}},
 projects:{label:OJT_TITLES.projects,add:'Add academic project',lab:{name:'Project name',tech:'Technologies and tools used',url:'Project URL (optional)',role:'Your role or responsibilities',description:'Short description'},order:['name','kind','tech','url','role','description'],
  ph:{name:'Inventory management web app',tech:'React, Node.js, MySQL, Git',url:'github.com/yourname/inventory-app',role:'Lead developer: built the stock dashboard and the REST API',description:'What it does and what problem it solves. Example: A web app for a campus store that tracks stock and sends low-inventory alerts.'}},
 skills:{label:OJT_TITLES.skills,add:'Add technical skill',lab:{name:'Skill, language, or tool'},ph:{name:'JavaScript',level:'Intermediate'}},
 softskills:{label:OJT_TITLES.softskills,add:'Add soft skill',ph:{name:'Teamwork'}},
 certifications:{label:OJT_TITLES.certifications,add:'Add certification or training',lab:{name:'Certification or training name',issuer:'Issuing organization or provider',date:'Date completed'},ph:{name:'Responsive Web Design',issuer:'freeCodeCamp',date:'Mar 2025',url:'credential.net/abc123'}},
 organizations:{label:OJT_TITLES.organizations,add:'Add organization or activity',ph:{name:'Computer Science Society',role:'Events committee member',start:'Aug 2023',end:'Present',details:'What you did or organized. Example: Helped run a two-day coding workshop for 80 first-year students.'}},
 experience:{label:OJT_TITLES.experience,add:'Add experience',ph:{title:'Student assistant',company:'University Library',type:'Part-time',location:'On campus',start:'Jun 2024',end:'Aug 2024',bullets:'Helped students find and borrow materials\nCatalogued about 300 new books\nBuilt a simple spreadsheet to track overdue items'}},
 awards:{label:OJT_TITLES.awards,add:'Add award or achievement',ph:{name:"Dean's Lister",details:'Top 10% of the class, 2023 to 2024'}},
 additional:{label:OJT_TITLES.additional,add:'Add item',ph:{name:'Languages',details:'English (fluent), Spanish (conversational)'}}
};
export const OJT_PH={
 objective:'One or two sentences on the internship you want and what you can offer. Example: Third-year Information Technology student seeking a 300-hour software development internship where I can apply my web development skills and learn from experienced engineers.',
 degree:'Bachelor of Science in Information Technology',school:'Riverside State University',year:'3rd Year',grad:'June 2026',
 heading:'Bachelor of Science in Information Technology Student',
 req:{hours:'300 hours',position:'Software development or IT support',period:'Jun to Aug 2026, weekdays',coordinator:'Dr. Maria Santos, maria.santos@university.edu',other:'Endorsement letter from the school, medical clearance'}
};
// What the editor shows for one section in the chosen template: label, button text and its fields (key, label, type, example).
export function viewOf(s,t){
 if(t!=='ojt')return{label:s.label,add:s.add,inline:s.inline,f:s.f.filter(f=>!(OJT_ONLY[s.key]||[]).includes(f[0])).map(f=>[f[0],f[1],f[2],(PH[s.key]||{})[f[0]]])};
 const v=OJT_VIEW[s.key]||{};
 return{label:v.label||s.label,add:v.add||s.add,inline:s.inline,f:(v.order||s.f.map(f=>f[0])).map(k=>{const f=s.f.find(x=>x[0]===k);return[k,(v.lab&&v.lab[k])||f[1],f[2],(v.ph&&v.ph[k])||(PH[s.key]||{})[k]]})};
}
export const dates=(a,b)=>[a,b].filter(Boolean).join(' – ');
export const used=x=>Object.values(x).some(v=>String(v).trim());
