/* The register's pages in the browser: list, cover, table, fields, printing, backup. The register itself is core.js, the microphone voice.js. */
'use strict';
const App=(()=>{
const{Template,Register,Page,MOST,NOTE,SUM,ABSENT,LETTER,STRIPE}=Core;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),tidy=s=>s.replace(/\s+/g,' ').trim();
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;

/* ---------- storage: one entry per register ---------- */
const KEY='grade-register:',PREF=KEY+'home';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
let failed=false;
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));failed=false;return true}catch(e){if(!failed){failed=true;note('تعذّر الحفظ','قد تكون مساحة الجهاز ممتلئة، أو أن التصفح الخاص مفعّل. احفظ نسخة احتياطية قبل إغلاق الصفحة.')}return false}}
const home=()=>read(PREF,{books:[],teacher:''}),setHome=o=>write(PREF,{...home(),...o});
const bookOf=id=>read(KEY+id,null),books=()=>home().books.map(bookOf).filter(Boolean),keep=b=>write(KEY+b.id,b);
const template=b=>Template.of(b.template,b.fields||'',b.words!==false);
const isEnglish=b=>b.template==='english'||(b.subject||'').includes('نجليزي')||/english/i.test(b.subject||'');
const title=b=>b.template==='english'?b.grade:(b.subject?b.subject+' - ':'')+b.grade+(b.section?' - شعبة '+b.section:'');
const heading=b=>b.heading||{follow:'سجل متابعة درجات الطلبة',final:'سجل السعي النهائي',year:'سجل السعي السنوي',simple:'سجل درجات الطلبة',english:'درجات امتحان الشهر'}[b.template];
const year=b=>{if(b.year)return b.year;const d=new Date,y=d.getFullYear()-(d.getMonth()<8?1:0);return y+' _ '+(y+1)};
const info=b=>[b.school||'',b.grade,b.section||'',b.subject||'',b.teacher||'',year(b),heading(b)];
const arabicDigits=b=>b.template!=='english'&&(b.arabicDigits??(b.subject||'').includes('العربية'));
function load(b){const r=new Register(template(b));r.arabicDigits=arabicDigits(b);r.arabicWords=!isEnglish(b);if(b.data)r.load(b.data);return r}
const pupils=b=>{try{return load(b).names.filter(Boolean).length}catch(e){return 0}};

/* ---------- windows ---------- */
/* buttons: [text, class, action]; an action that returns false keeps the window open */
function dialog(head,body,buttons,then){
  const d=document.createElement('dialog');d.innerHTML=`<h2>${esc(head)}</h2><div class="in">${body}</div><div class="row"></div>`;d.setAttribute('aria-label',head);
  const close=()=>{d.close();d.remove()};
  for(const[t,c,f]of buttons){const b=document.createElement('button');b.className='b '+c;b.textContent=t;b.onclick=()=>{if(!f||f(d)!==false)close()};d.lastChild.append(b)}
  d.oncancel=e=>{e.preventDefault();close()};document.body.append(d);d.showModal();if(then)then(d,close);return d;
}
const note=(h,t)=>dialog(h,`<p>${esc(t).replace(/\n/g,'<br>')}</p>`,[['حسنًا','p']]);
const sure=(h,t,yes,f)=>dialog(h,`<p>${esc(t).replace(/\n/g,'<br>')}</p>`,[[yes,'r',f],['إلغاء','g']]);
const choose=(h,list,f)=>dialog(h,list.map((t,i)=>`<button class="pick" data-i="${i}">${esc(t)}</button>`).join(''),[['إلغاء','g']],(d,close)=>d.querySelectorAll('.pick').forEach(b=>b.onclick=()=>{close();f(+b.dataset.i)}));
const askFor=(h,hint,value,f)=>dialog(h,`<input name="v" aria-label="${esc(h)}" placeholder="${esc(hint)}" value="${esc(value)}">`,[['حفظ','p',d=>{const s=tidy(d.querySelector('input').value);if(!s)return bad(d.querySelector('input'),'اكتب '+h);f(s)}],['إلغاء','g']]);
/* points at what is wrong in a window */
function bad(i,t){i.closest('dialog').querySelectorAll('.err').forEach(e=>e.remove());const e=document.createElement('p');e.className='err';e.setAttribute('role','alert');e.textContent=t;(i.closest('.line')||i).after(e);i.focus();return false}

/* ---------- pages; the browser's back button works too ---------- */
let page='home';
function show(p,push=true){page=p;$$('body>section').forEach(s=>s.hidden=s.id!==p);if(push)history.pushState({p},'')}
addEventListener('popstate',()=>{ // back: always one page up
  $$('dialog').forEach(d=>{d.close();d.remove()});if(!$('#paper').hidden){closePaper();history.pushState({},'');return}
  if(page==='register'){leave();if(book.template==='english'){openCover(book.id,false);return}}
  goHome();
});
const back=()=>history.back();

/* ---------- the list of registers ---------- */
const GRADES=['الصف الأول الابتدائي','الصف الثاني الابتدائي','الصف الثالث الابتدائي','الصف الرابع الابتدائي','الصف الخامس الابتدائي','الصف السادس الابتدائي'],
  MORE=['الصف الأول المتوسط','الصف الثاني المتوسط','الصف الثالث المتوسط','الصف الرابع الإعدادي','الصف الخامس الإعدادي','الصف السادس الإعدادي'],
  KINDS=[['english','سجل الإنجليزي (درجات امتحان الشهر)'],['follow','سجل متابعة درجات الطلبة (العربي، الفيزياء، …)'],['year','سجل السعي السنوي (أشهر الفصلين ونصف السنة)'],['final','سجل السعي النهائي (الفصل الأول، نصف السنة، الفصل الثاني)'],['simple','سجل درجات بسيط (تختار حقوله + ملاحظات)']],
  SUBJECTS=['اللغة العربية','الفيزياء','الكيمياء','الأحياء','الرياضيات','التربية الإسلامية','الاجتماعيات'],SECTIONS=['أ','ب','ج','د','هـ','و'];
function goHome(){
  book=null;const l=books();
  $('#list').innerHTML=(IOS&&!navigator.standalone?'<div class="tip"><b>ثبّت التطبيق أولًا:</b> في Safari اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»، وافتحه دائمًا من أيقونته. ما تكتبه هنا قبل التثبيت لا يظهر داخل الأيقونة.</div>':'')
    +l.map(b=>{const n=pupils(b);return`<div class="card"><button class="open" data-o="${b.id}"><b>${esc(title(b))}</b><span>${esc(heading(b))}${b.teacher?'  •  '+esc(b.teacher):''}  •  ${n?'عدد التلاميذ: '+n:'بلا أسماء بعد'}</span></button><button class="dots" data-m="${b.id}" aria-label="تغيير الاسم أو الحذف">⋮</button></div>`}).join('')
    +(l.length?'':'<p class="mut c">لا يوجد سجل بعد. اضغط «سجل جديد» واختر الصف.</p>')
    +`<div class="save"><p class="mut">سجلاتك محفوظة في هذا الجهاز فقط. احفظ نسخة منها كل فترة، وبها تنقلها أيضًا إلى جهاز آخر.</p><div class="row"><button class="b g" id="bk">حفظ نسخة احتياطية</button><button class="b g" id="rs">استعادة نسخة</button></div></div>`;
  $$('[data-o]').forEach(b=>b.onclick=()=>enter(b.dataset.o));$$('[data-m]').forEach(b=>b.onclick=()=>manage(bookOf(b.dataset.m)));$('#bk').onclick=backup;$('#rs').onclick=restore;show('home',false);
}
const enter=(id,fields)=>bookOf(id).template==='english'?openCover(id):openRegister(id,fields);
function create(){
  choose('نوع السجل',KINDS.map(k=>k[1]),i=>{const t=KINDS[i][0],g=t==='english'?GRADES:[...GRADES,...MORE];
    choose('اختر الصف',[...g,'صف آخر…'],i=>i<g.length?subject(t,g[i]):askFor('اسم الصف','مثل: الصف الخامس الابتدائي - شعبة ب','',s=>subject(t,s)))});
  const subject=(t,g)=>t==='english'?make(t,g,'اللغة الإنجليزية',''):choose('اختر المادة',[...SUBJECTS,'مادة أخرى…'],i=>i<SUBJECTS.length?section(t,g,SUBJECTS[i]):askFor('اسم المادة','مثل: الحاسوب','',s=>section(t,g,s)));
  const section=(t,g,s)=>choose('اختر الشعبة',[...SECTIONS,'بدون شعبة','شعبة أخرى…'],i=>i<SECTIONS.length?make(t,g,s,SECTIONS[i]):i===SECTIONS.length?make(t,g,s,''):askFor('اسم الشعبة','مثل: ز','',x=>make(t,g,s,x)));
  const make=(t,grade,subject,section)=>{const h=home(),b={id:'b'+Date.now().toString(36),template:t,subject,grade,section,teacher:h.teacher||''};if(keep(b)&&setHome({books:[...h.books,b.id]}))enter(b.id,t==='simple')};
}
function manage(b){choose(title(b),['تغيير الاسم','حذف السجل'],i=>i===0?askFor('اسم السجل (الصف)','',b.grade,s=>{b.grade=s;keep(b);goHome()})
  :sure(`حذف سجل ${title(b)}؟`,`ستُحذف أسماؤه ودرجاته (${pupils(b)} من التلاميذ). لا يمكن التراجع عن هذا.`,'حذف',()=>{setHome({books:home().books.filter(x=>x!==b.id)});localStorage.removeItem(KEY+b.id);goHome()}))}

/* ---------- backup ---------- */
const day=()=>{const d=new Date,z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
function backup(){const l=books();if(!l.length)return note('النسخة الاحتياطية','لا يوجد سجل لحفظه بعد.');give(new Blob([JSON.stringify({'grade-register':1,teacher:home().teacher,books:l})],{type:'application/json'}),`سجل الدرجات ${day()}.json`)}
function restore(){
  const i=document.createElement('input');i.type='file';i.id='file';i.accept='.json,application/json';i.hidden=true;document.body.append(i);i.oncancel=()=>i.remove();
  i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;let o;
    try{o=JSON.parse(await f.text());if(o['grade-register']!==1||!o.books.length)throw 0;for(const b of o.books){if(!/^\w+$/.test(b.id)||typeof b.grade!=='string')throw 0;load(b)}}catch(e){return note('استعادة نسخة','هذا الملف ليس نسخة احتياطية من سجل الدرجات.')}
    const have=home().books,same=o.books.filter(b=>have.includes(b.id));
    sure('استعادة نسخة',`في الملف ${o.books.length} من السجلات:\n${o.books.map(title).join('\n')}`+(same.length?`\n\nهذه موجودة هنا وستحل النسخة محلها، ولا يمكن التراجع:\n${same.map(b=>title(bookOf(b.id)||b)).join('\n')}`:'\n\nستُضاف إلى سجلاتك.'),'استعادة',()=>{
      const old=new Map(o.books.map(b=>[b.id,localStorage.getItem(KEY+b.id)]));
      if(o.books.every(keep)&&setHome({books:[...new Set([...have,...o.books.map(b=>b.id)])],teacher:home().teacher||o.teacher||''})){goHome();return}
      old.forEach((v,k)=>v===null?localStorage.removeItem(KEY+k):localStorage.setItem(KEY+k,v))})};
  i.click();
}
/* iPhone opens its share sheet only straight from a tap, so the finished file waits behind a button */
function give(blob,name){
  const f=new File([blob],name.replace(/[\\/:*?"<>|]/g,' '),{type:blob.type}),u=URL.createObjectURL(f);let can=false;try{can=!!navigator.canShare&&navigator.canShare({files:[f]})}catch(e){}
  dialog('الملف جاهز',`<p><bdi>${esc(f.name)}</bdi></p>${can?'<button class="b p w" id="gs">مشاركة أو طباعة أو حفظ</button>':''}<a class="b w ${can?'g':'p'}" id="gd" href="${u}" download="${esc(f.name)}">تنزيل</a>${blob.type==='application/pdf'?`<a class="b g w" href="${u}" target="_blank" rel="noopener">فتح للطباعة</a>`:''}`,[['إغلاق','g']],d=>{
    if(can)d.querySelector('#gs').onclick=()=>navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')bad(d.querySelector('#gs'),'تعذّرت المشاركة. استعمل «تنزيل».')})});
  setTimeout(()=>URL.revokeObjectURL(u),6e5);
}

/* ---------- drawing the printed pages ---------- */
const FONT='system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif';let pictures=null;
const images=async()=>pictures=pictures||await Promise.all(['cover_frame.jpg','cover_children.jpg'].map(async s=>{const i=new Image;i.src=s;await i.decode();return i}));
function pen(g){
  const ready=(s,size,bold)=>{g.font=`${bold?'bold ':''}${size}px ${FONT}`;g.textAlign='center';g.textBaseline='alphabetic';g.direction=(s.match(/\p{L}/u)||[''])[0]>'\u0590'?'rtl':'ltr'};
  const p={
    box(l,t,r,b,c,s,size,bold,vertical){
      g.fillStyle=c;g.fillRect(l,t,r-l,b-t);p.frame(l,t,r,b,.6,'#595959');if(!s)return;
      const room=(vertical?b-t:r-l)-4;ready(s,size,bold);let need=g.measureText(s).width;if(need>room){ready(s,Math.max(size*room/need*.98,5),bold);need=g.measureText(s).width}
      if(need>room){while(s.length>1&&g.measureText(s+'…').width>room)s=s.slice(0,-1);s+='…'}
      const m=g.measureText('سHg');g.save();g.translate((l+r)/2,(t+b)/2);if(vertical)g.rotate(-Math.PI/2);g.fillStyle='#000';g.fillText(s,0,((m.fontBoundingBoxAscent??size*.9)-(m.fontBoundingBoxDescent??size*.25))/2);g.restore();
    },
    text(s,x,y,size,w,c){ready(s,size,true);const n=g.measureText(s).width;if(n>w)ready(s,size*w/n,true);g.fillStyle=c;g.fillText(s,x,y)},
    image(n,l,t,r,b){g.drawImage(pictures[n],l,t,r-l,b-t)},
    round(l,t,r,b,c){g.beginPath();g.moveTo(l+22,t);g.arcTo(r,t,r,b,22);g.arcTo(r,b,l,b,22);g.arcTo(l,b,l,t,22);g.arcTo(l,t,r,t,22);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle=c;g.lineWidth=2;g.stroke()},
    frame(l,t,r,b,w,c){g.strokeStyle=c;g.lineWidth=w;g.strokeRect(l,t,r-l,b-t)}
  };return p;
}
async function picture(b,r,n,scale){await images();const c=document.createElement('canvas');c.width=Math.round(Page.W*scale);c.height=Math.round(Page.H*scale);const g=c.getContext('2d',{alpha:false});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.scale(scale,scale);Page.draw(r,info(b),n,pen(g));return c}
async function pdf(b,r){
  const jpg=[];for(const n of[0,1]){const c=await picture(b,r,n,3.4);jpg.push([await new Promise((ok,no)=>c.toBlob(x=>x?ok(x):no(Error('picture')),'image/jpeg',.9)),c.width,c.height]);c.width=c.height=0}
  const parts=[],at=[];let n=0;const add=(...p)=>{for(const s of p){parts.push(s);n+=typeof s==='string'?s.length:s.size}},obj=(i,...p)=>{at[i]=n;add(`${i} 0 obj\n`,...p,'\nendobj\n')};
  add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Count 2/Kids[3 0 R 6 0 R]>>');
  jpg.forEach(([x,w,h],i)=>{const o=3+i*3,s='q 595.276 0 0 841.89 0 0 cm /I Do Q';
    obj(o,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.276 841.89]/Resources<</XObject<</I ${o+1} 0 R>>>>/Contents ${o+2} 0 R>>`);
    obj(o+1,`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${x.size}>>\nstream\n`,x,'\nendstream');obj(o+2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
  const x=n;add(`xref\n0 ${at.length}\n0000000000 65535 f \n`,...at.slice(1).map(a=>String(a).padStart(10,'0')+' 00000 n \n'),`trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}
async function exportPdf(){stopVoice();const d=dialog('جارٍ إنشاء الملف…','',[]);let b=null;try{b=await pdf(book,reg)}catch(e){console.error(e)}d.close();d.remove();if(b)give(b,`${heading(book)} ${title(book)} ${day()}.pdf`);else note('ملف PDF','تعذّر إنشاء ملف PDF.')}
async function preview(){
  stopVoice();const o=$('#paper'),s=o.querySelector('.pages');s.innerHTML='';o.hidden=false;
  try{for(const n of[0,1]){const c=await picture(book,reg,n,2.5);c.setAttribute('role','img');c.setAttribute('aria-label','الصفحة '+(n+1));c.onclick=()=>c.classList.toggle('big');s.append(c)}}catch(e){console.error(e);closePaper();note('معاينة','تعذّر رسم الصفحة.')}
}
const closePaper=()=>{$('#paper').hidden=true;$('#paper .pages').innerHTML=''};

/* ---------- cover ---------- */
let book=null,reg=null;
async function openCover(id,push=true){
  book=bookOf(id);show('cover',push);await images();const c=$('#cover canvas'),k=2;c.width=Page.W*k;c.height=Page.H*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.scale(k,k);Page.cover(book.teacher||'',book.grade,pen(g));
}
const field=(n,label,v)=>`<label>${esc(label)}<input name="${n}" value="${esc(v)}"></label>`,val=(d,n)=>tidy(d.querySelector(`[name=${n}]`).value);
function editCover(){dialog('بيانات السجل',field('teacher','اسم المعلم',book.teacher)+field('grade','الصف',book.grade),[['حفظ','p',d=>{const g=val(d,'grade');if(!g)return bad(d.querySelector('[name=grade]'),'اكتب الصف');book.teacher=val(d,'teacher');book.grade=g;keep(book);setHome({teacher:book.teacher});if(page==='cover')openCover(book.id,false);else head()}],['إلغاء','g']])}

/* ---------- the table ---------- */
const SEQ=-1,MONTH=-2,ORAL=-3,GRAND=-4,WORDS=-5,AVG=-7,TERM=-8,FIRST=-10,SECOND=-11,YEAR=-12;
const Y='#FFFF00',P='#FDE9D9',L='#E5DFEC',G='#F2F2F2',N='#E2EFDA',W='#FFFFFF';
/* [width, what, heading, full mark or null, heading colour, cell colour, upright heading, bold] */
function columns(t){
  const n=t.fieldCount,l=[],c=(...a)=>l.push(a),fields=range=>range.forEach(i=>i()),each=(a,b,f)=>{for(let i=a;i<=b;i++)f(i)};
  if(t.isEnglish){c(30,SEQ,'SEQ',null,P,P,1);c(150,0,'Pupils name',null,Y,W);each(1,n-1,i=>c(46,i,t.shorts[i],t.max[i]+' M',L,W,1));c(46,ORAL,'Total',t.beforeWritten+' M',P,P,1,1);c(50,n,'Total Number',t.max[n]+' M',L,W,1);c(50,GRAND,'Total Number',t.fullMark+' M',L,W,1,1);c(120,WORDS,'Written',null,P,P);return l}
  c(30,SEQ,'ت',null,P,W,0,1);c(t.isFollow?140:125,0,'اسم الطالب',null,P,W,0,1);
  if(t.isFinal){each(1,n,i=>c(62,i,t.shorts[i],t.max[i],L,W));c(72,YEAR,t.heads[0],t.max[1],N,N,0,1)}
  else if(t.isYear){each(1,n,i=>{if(i===t.mid){c(52,FIRST,'المعدل',null,G,G,1,1);c(52,i,t.shorts[i],null,N,N,1)}else c(48,i,t.shorts[i],null,L,W,1)});c(52,SECOND,'المعدل',null,G,G,1,1);c(56,YEAR,t.heads[3],null,P,P,1,1)}
  else if(t.isSimple){const one=n===1;each(1,n,i=>c(one&&t.words?52:Math.max(52,Math.min(96,16+7*t.names[i].length)),i,one&&t.words?'رقمًا':t.names[i],one&&t.words?null:t.max[i],L,W,0,one));if(!one)c(56,GRAND,t.words?'رقمًا':'المجموع',t.fullMark,G,G,0,1);if(t.words)c(one?100:130,WORDS,'كتابةً',null,one?L:G,W)}
  else{c(34,MONTH,'الشهر',null,P,W,1);each(1,n-1,i=>c(i<=t.firstMonths?38:40,i,t.shorts[i],t.max[i],L,W,1));c(46,SUM,'المجموع',t.beforeWritten,G,G,1,1);c(46,n,t.shorts[n],t.max[n],N,N,1);c(46,AVG,'المعدل',100,P,W,1,1);c(46,TERM,'الفصل',100,P,W,1,1)}
  c(t.isFollow?170:120,NOTE,'الملاحظات',null,P,W);return l;
}
/* [first column, last column, text, colour] */
function groups(t){
  if(t.isFinal)return[];const n=t.firstMonths,f=t.fieldCount;
  if(t.isYear)return[[2,2+n,t.heads[0],L],[n+4,f+3,t.heads[2],L]];
  if(t.isSimple)return!t.words?[]:f===1?[[2,3,t.result,L]]:[[f+2,f+3,t.result,G]];
  return t.isEnglish?[[2,n+1,t.heads[0]+' '+t.beforeWritten,Y],[n+3,n+3,t.heads[1],Y],[n+4,n+5,'Grand Total',Y]]:[[3,n+2,t.heads[0],L]];
}
let cols=[],cells=[],wide=()=>false; // cells[row][column]
function build(){
  const t=reg.t,gs=groups(t),in_=c=>gs.find(g=>c>=g[0]&&c<=g[1]),fixed=t.isFollow?3:2;cols=columns(t);wide=w=>t.months>1&&(w===SEQ||w===0||w===TERM||w===NOTE);
  let x=0;const stick=cols.map((c,i)=>{const s=i<fixed?`right:${x}px;`:'';x+=c[0];return s}),cls=i=>i<fixed?' class="f"':'';
  const th=(c,i,rows)=>`<th${cls(i)} rowspan="${rows}" style="${stick[i]}background:${c[4]}"><span class="${c[6]?'v':''}">${esc(reg.show(c[2]))}</span></th>`;
  const top=cols.map((c,i)=>{const g=in_(i);return g?(i===g[0]?`<th colspan="${g[1]-g[0]+1}" style="background:${g[3]}"><bdi>${esc(reg.show(g[2]))}</bdi></th>`:''):th(c,i,c[3]===null?3:2)}).join('');
  const mid=cols.map((c,i)=>in_(i)?th(c,i,c[3]===null?2:1):'').join(''),low=cols.map((c,i)=>c[3]===null?'':`<th${cls(i)} style="${stick[i]}background:${c[4]}"><bdi>${esc(reg.show(c[3]))}</bdi></th>`).join('');
  let body='';for(let r=0;r<t.lines;r++){body+='<tr>';cols.forEach((c,i)=>{if(wide(c[1])&&r%t.months)return;
    const color=!t.isEnglish&&c[5]===W&&reg.pupil(r)%2===0?STRIPE:c[5];body+=`<td${cls(i)} data-r="${r}" data-c="${i}"${wide(c[1])?` rowspan="${t.months}"`:''} style="${stick[i]}background:${color}${c[7]?';font-weight:700':''}${c[1]===0||c[1]>0?';font-size:15px':''}"></td>`});body+='</tr>'}
  $('#grid').innerHTML=`<table style="min-width:${x}px"><colgroup>${cols.map(c=>`<col style="width:${c[0]}px">`).join('')}</colgroup><thead class="${t.isEnglish?'tall':''}"><tr>${top}</tr><tr>${mid}</tr><tr>${low}</tr></thead><tbody>${body}</tbody></table>`;
  // on a wide screen the table grows, so the fixed columns are put where they really are
  cells=Array.from({length:t.lines},()=>[]);$$('#grid td').forEach(d=>cells[+d.dataset.r][+d.dataset.c]=d);settle();
}
function settle(){ // sticky places from the real sizes
  if(!book||page!=='register')return;const tr=$('#grid thead').rows,w=cells[0].map(d=>d?d.getBoundingClientRect().width:0),fixed=reg.t.isFollow?3:2;let x=0;
  const at=w.map(v=>{const a=x;x+=v;return a});for(let i=0;i<fixed;i++)for(const r of cells)if(r[i])r[i].style.right=at[i]+'px';
  [...tr[0].cells].slice(0,fixed).forEach((c,i)=>c.style.right=at[i]+'px');
}
function value(w,r){
  const n=v=>v<0?'':reg.show(v),t=reg.t;
  switch(w){case SEQ:return reg.show(reg.pupil(r)+1);case 0:return reg.name(r);case MONTH:return'ش'+reg.show(r%t.months+1);case ORAL:return n(reg.oral(r));case FIRST:return n(reg.firstTerm(r));case SECOND:return n(reg.secondTerm(r));case YEAR:return n(reg.yearMark(r));
    case GRAND:return n(t.isSimple?reg.total(r):reg.grand(r));case WORDS:return t.isSimple?reg.inWords(r):Core.words(reg.grand(r));case SUM:return n(reg.sum(r));case AVG:return n(reg.average(r));case TERM:return n(reg.term(reg.pupil(r)));case NOTE:return reg.notes[reg.pupil(r)];default:return reg.mark(reg.marks[r][w])}
}
const here=()=>{const c=cols.findIndex(k=>k[1]===reg.col);return cells[wide(reg.col)?reg.pupil(reg.row)*reg.t.months:reg.row][c]};
let cursor=null;
function paint(){
  cells.forEach((row,r)=>row.forEach((d,i)=>{const v=value(cols[i][1],r);if(d.textContent!==v){d.textContent=v}}));
  if(cursor)cursor.classList.remove('cur');cursor=null;if(!reg.finished){cursor=here();cursor.classList.add('cur')}
}
/* brings the cell into sight between the heading and the fixed columns, with the next line below it */
function reveal(){
  const g=$('#grid'),d=here(),b=d.getBoundingClientRect(),v=g.getBoundingClientRect(),top=v.top+$('#grid thead').offsetHeight,h=b.height;
  if(b.top<top)g.scrollTop-=top-b.top;else if(b.bottom+h>v.bottom)g.scrollTop+=Math.min(b.bottom+h-v.bottom,b.top-top);
  if(d.classList.contains('f'))return;const fixed=reg.t.isFollow?3:2,right=v.right-cells[0].slice(0,fixed).reduce((a,x)=>a+x.offsetWidth,0);
  if(b.right>right)g.scrollLeft+=b.right-right;else if(b.left<v.left)g.scrollLeft-=v.left-b.left;
}

/* ---------- the register page ---------- */
let arabic=true,typing=false,resume=false,before='';
const follow=()=>!reg.t.isEnglish,langKey=()=>isEnglish(book)?'arabic':'arabicFollow';
function openRegister(id,fields){
  book=bookOf(id);try{reg=load(book)}catch(e){console.error(e);book=null;return note('سجل الدرجات','تعذّرت قراءة السجل المحفوظ. لم يتغيّر منه شيء.')}
  arabic=home()[langKey()]??!isEnglish(book);show('register',page!=='register');rebuild();say('اضغط «تكلّم» أو اضغط خانة مرتين لتكتب',0);if(fields)editFields();
}
function rebuild(){head();$('#fill').textContent=follow()?'بيانات السجل':'ملء تلقائي';build();changed()}
const head=()=>$('#rt').textContent=`${heading(book)}  -  ${title(book)}  ✎`;
const say=(s,k)=>{const e=$('#said');e.textContent=reg.show(s);e.className=['','ok','no'][k]};
const filled=n=>n?say(`✓ مُلئ الشفهي لعدد ${n} من التلاميذ`,1):say('لا يوجد تلميذ له درجة تحريري وشفهيه فارغ',0);
/* saves and redraws after anything changes */
function changed(){
  book.data=reg.save();keep(book);Voice.set({arabic,names:reg.col===0,notes:reg.col===NOTE,known:reg.names});$('#lang').textContent=arabic?'الصوت: عربي':'الصوت: English';
  const c=reg.col,m=reg.most(),name=c!==0&&reg.name(reg.row),f=c===NOTE?'الملاحظات':c===SUM?'المجموع':reg.t.names[c];
  $('#where').textContent=reg.show(reg.finished?'انتهت الخانات':`${follow()?'الطالب':'التلميذ'} ${reg.pupil(reg.row)+1}${m>0&&reg.t.months>1?' ش'+(reg.row%reg.t.months+1):''}${name?` (${name})`:''}  ◄  ${f}${m>0?' من '+(c===SUM?reg.t.beforeWritten:m):''}`);
  const on=Voice.on||keys;$('#mic').textContent=on?'■ إيقاف':'🎤 تكلّم';$('#mic').classList.toggle('r',on);paint();reveal();
}
function tapped(d){
  const r=+d.dataset.r;let w=cols[+d.dataset.c][1];if(w===SEQ)w=0;if(w===WORDS&&reg.t.isSimple&&reg.t.fieldCount===1)w=1;
  if(w<0&&w!==NOTE&&w!==SUM)return;const same=w===reg.col&&(w===0||w===NOTE?reg.pupil(r)===reg.pupil(reg.row):r===reg.row);
  if(typing){if(same||!commit(false))return;reg.select(r,w);openCell();return}
  if(same&&!reg.finished)return edit();reg.select(r,w);changed();Voice.forget();
}

/* ---------- voice; and the keyboard's own microphone where the browser has none ---------- */
let keys=false,eaten='',wait=0;
function heard(guesses){
  const least=reg.least(),max=reg.most(),r=reg.hear(guesses);
  switch(r.kind){
    case'SAVED':say('✓ '+r.text,1);break;case'UNDONE':say('تم التراجع',0);break;case'SKIPPED':say('تم التخطي',0);break;case'FILLED':follow()?say('الملء التلقائي لسجل امتحان الشهر فقط',0):filled(+r.text);break;
    case'STOP':stopVoice();say('توقف الاستماع',0);break;case'FINISHED':say(max>0&&!follow()?'✓ انتهت الخانات. قل «ملء تلقائي» أو «توقف»':'✓ انتهت الخانات',1);break;
    default:if(navigator.vibrate)navigator.vibrate(40);say(`✗ ${r.text}${max>0?`  (قل رقمًا من ${least} إلى ${max}${reg.col===SUM?')':' أو «غائب»)'}`:'  (قل اسمًا)'}`,2);
  }
  changed();
}
function stopVoice(){Voice.stop();if(keys)dictation(false);if(book&&reg&&page==='register')changed()}
function toggle(){
  if(Voice.on||keys){stopVoice();say('توقف الاستماع',0);return}
  if(!Voice.able)return dictation(true);say('أسمعك…',1);Voice.start();changed();
}
/* a text box for the microphone of the phone's keyboard: what is said into it goes where the cursor is */
function dictation(on){keys=on;$('#dict').hidden=!on;const i=$('#dictate');i.value='';eaten='';clearTimeout(wait);if(on){i.focus();say('اضغط 🎤 في لوحة المفاتيح ثم تكلّم',0)}else i.blur();changed()}
function dictated(){
  clearTimeout(wait);const v=$('#dictate').value;if(!v.startsWith(eaten))eaten='';const rest=v.slice(eaten.length);if(!rest.trim())return;
  wait=setTimeout(()=>{eaten=$('#dictate').value;heard([rest.trim()])},reg.col>0||reg.col===SUM?550:900);
}

/* ---------- typing straight into the cell ---------- */
const cell=()=>$('#cell');
function place(){if(!typing)return;const d=here(),g=$('#grid').getBoundingClientRect(),b=d.getBoundingClientRect(),w=reg.col===0||reg.col===NOTE?Math.max(b.width,Math.min(230,g.width)):b.width,s=cell().style;
  s.left=Math.max(0,b.right-g.left-w)+'px';s.top=b.top-g.top+'px';s.width=w+'px';s.height=b.height+'px'}
function edit(){
  if(typing)return;resume=Voice.on;Voice.stop();if(keys)dictation(false);reg.select(reg.row,reg.col);typing=true;$('#bars').hidden=true;$('#done').hidden=false;cell().hidden=false;openCell();
}
function openCell(){
  const c=reg.col,text=c===0||c===NOTE,old=text?0:c===SUM?reg.sum(reg.row):reg.marks[reg.row][c],i=cell();
  before=c===0?reg.name(reg.row):c===NOTE?reg.notes[reg.pupil(reg.row)]:c!==SUM&&old===ABSENT?LETTER:old<0?'':String(old);
  i.inputMode=text?'text':'numeric';i.dir=text?'auto':'ltr';i.setAttribute('aria-label',c===NOTE?'الملاحظات':c===SUM?'المجموع':reg.t.names[c]);$('#gone').hidden=text||c===SUM;i.value=before;changed();place();i.focus({preventScroll:true});if(c===NOTE)i.setSelectionRange(before.length,before.length);else i.select();
}
/* false, and stays on the cell, if it is not a mark the cell takes */
function commit(next){
  const s=cell().value,least=reg.least(),max=reg.most(),same=s.trim()===before.trim();
  if(!same&&!reg.type(s)){say(`✗ الدرجة يجب أن تكون من ${least} إلى ${max}`,2);cell().select();return false}
  if(!same)say(s.trim()?'✓ '+s.trim():'✓ مُسحت الخانة',1);if(next&&(same||!s.trim()))reg.skip();return true;
}
const nextCell=()=>{if(typing&&commit(true)){if(reg.finished)endTyping(false);else openCell()}};
function endTyping(save){
  if(!typing)return;if(save)commit(false);typing=false;cell().hidden=true;cell().blur();$('#done').hidden=true;$('#bars').hidden=false;if(resume&&page==='register')Voice.start();resume=false;changed();
}
const leave=()=>{resume=false;endTyping(true);stopVoice()};

/* ---------- menu ---------- */
const HELP={
  end:'\n\nاضغط أي خانة لتبدأ منها. اضغطها مرة ثانية لتكتب باليد، وزر «التالي» ينقلك للخانة التالية.\n\nالغائب: قل «غائب» في خانة الدرجة، أو اضغط زر «غ غائب» وقت الكتابة، فيظهر حرف غ ويُحسب صفرًا.\n\nالأسماء: يمكنك لصق قائمة أسماء كاملة في خانة اسم، كل اسم في سطر، فتنزل على الخانات.',
  english:'ملء تلقائي  /  auto fill\n\nيمكنك قول درجات التلميذ دفعة واحدة، مثل: 6, 13, 9',follow:'\nيمكنك قول درجات الطالب دفعة واحدة، مثل: ثمانية، تسعة، عشرة\n\nالمجموع: اضغط خانة المجموع وقل الرقم، فتأخذ حقول اللاصفي والغياب والسلوك درجتها الكاملة، ويتوزع الباقي على حقول المستوى. الدرجات التي كتبتها قبله تبقى كما هي.',
  year:'\nالدرجات تمشي من اليمين إلى اليسار لنفس الطالب، ثم تنتقل للطالب التالي.\n\nمعدل كل فصل = مجموع أشهره ÷ عددها\nالسعي = (الفصل الأول + نصف السنة + الفصل الثاني) ÷ 3',final:'\nالدرجات تمشي من اليمين إلى اليسار لنفس الطالب، ثم تنتقل للطالب التالي.\n\nالحقل الأخير = مجموع الحقول ÷ عددها، ويظهر بعد اكتمال درجات الطالب.',simple:'\nقل درجات الطالب واحدة بعد الأخرى أو دفعة واحدة، ثم ينتقل المؤشر للطالب التالي. المجموع والكتابة يُحسبان وحدهما.'};
function menu(){
  leave();choose(title(book),['معاينة قبل الطباعة','حفظ PDF أو طباعة','بيانات السجل','أوامر الصوت','مسح الدرجات (إبقاء الأسماء)','مسح السجل كله'],i=>{
    if(i===0)preview();else if(i===1)exportPdf();else if(i===2)details();else if(i===3)note('أوامر الصوت','تراجع  /  back\nتخطي  /  next\nتوقف  /  stop\n'+HELP[book.template]+HELP.end);
    else sure(i===5?'مسح كل الأسماء والدرجات؟':'مسح كل الدرجات؟','لا يمكن التراجع عن هذا.','مسح',()=>{reg.clear(i===5);changed();say('تم المسح',0)})});
}
function details(){
  leave();const top=field('heading','عنوان السجل (مثل: سجل الدرجات، سجل المدرس)',heading(book)),done=()=>{reg.arabicDigits=arabicDigits(book);reg.arabicWords=!isEnglish(book);keep(book);setHome({teacher:book.teacher});rebuild();say('✓ حُفظت بيانات السجل',1)};
  const basic=d=>{const g=val(d,'grade');if(!g)return bad(d.querySelector('[name=grade]'),'اكتب الصف');book.grade=g;book.heading=val(d,'heading');book.teacher=val(d,'teacher')};
  if(!follow())return dialog('اسم السجل',top+field('grade','الصف',book.grade)+field('teacher','اسم المعلم',book.teacher),[['حفظ','p',d=>basic(d)===false?false:done()],['إلغاء','g']]);
  dialog('بيانات السجل',top+field('school','إدارة (اسم المدرسة)',book.school)+field('grade','الصف',book.grade)+field('section','الشعبة',book.section)+field('subject','المادة',book.subject)+field('teacher','مدرس المادة',book.teacher)+field('year','العام الدراسي',year(book)).replace('<input','<input dir="ltr"')
    +`<label class="check"><input type="checkbox" name="digits"${arabicDigits(book)?' checked':''}> الأرقام العربية (١٢٣) بدل الإنجليزية (123)</label>`,[['حفظ','p',d=>{if(basic(d)===false)return false;for(const k of['school','section','subject','year'])book[k]=val(d,k);book.arabicDigits=d.querySelector('[name=digits]').checked;done()}],['إلغاء','g']]);
}

/* ---------- the teacher's own fields ---------- */
function editFields(){
  leave();const t=reg.t,n=t.fieldCount,G={}; // groups of rows: {most, max: has a full mark, blank: the name may stay empty}
  const row=(g,from,name,max)=>`<div class="line" data-from="${from}"><input class="n" maxlength="20" aria-label="اسم الحقل" placeholder="${G[g].blank?'بدون اسم':G[g].max?'مثل: الشفهي':'مثل: الشهر الثالث'}" value="${esc(name)}">${G[g].max?`<input class="m" maxlength="3" inputmode="numeric" aria-label="الدرجة الكاملة" placeholder="من" value="${esc(max)}">`:''}${G[g].most>1?'<button class="x" aria-label="حذف الحقل">✕</button>':''}</div>`;
  const group=(g,a,b,o)=>{G[g]=o;let s='';for(let c=a;c<=b;c++)s+=row(g,c,t.isSimple?t.names[c]:t.shorts[c],t.max[c]);return`<div class="grp" data-g="${g}">${s}</div>${o.most>1?`<button class="b w add" data-a="${g}">＋ إضافة ${o.max||t.isFinal?'حقل':'شهر'}</button>`:''}`};
  const p=s=>`<p class="mut">${s}</p>`,head=(n,l,v)=>`<label class="h">${l}<input name="${n}" maxlength="25" value="${esc(v)}"></label>`,full=`<label>الدرجة الكاملة لكل حقل (100 أو 10 مثلًا)<input name="full" maxlength="3" inputmode="numeric" value="${t.max[1]}"></label>`;
  const body=t.isSimple?p('اسم الحقل، ثم درجته الكاملة')+group('one',1,n,{most:MOST.fields,max:1})+`<label class="check"><input type="checkbox" name="words"${t.words?' checked':''}> إظهار الدرجة كتابةً</label>`+p('إذا كان أكثر من حقل يُضاف عمود المجموع وحده.')
    :t.isYear?full+head('h0','اسم الفصل الأول، وتحته أشهره',t.heads[0])+group('one',1,t.firstMonths,{most:MOST.months})+head('h1','اسم امتحان نصف السنة',t.heads[1])+head('h2','اسم الفصل الثاني، وتحته أشهره',t.heads[2])+group('two',t.mid+1,n,{most:MOST.months})+head('h3','اسم الحقل الأخير',t.heads[3])+p('معدل كل فصل = مجموع أشهره ÷ عددها. الحقل الأخير = (الفصل الأول + نصف السنة + الفصل الثاني) ÷ 3.')
    :t.isFinal?full+p('الحقول')+group('one',1,n,{most:MOST.fields})+head('h0','اسم الحقل الأخير (المجموع ÷ عدد الحقول)',t.heads[0])
    :head('h0',t.isEnglish?'عنوان الشفهي، وتحته حقوله ودرجة كل حقل':'عنوان المستوى، وتحته حقوله ودرجة كل حقل',t.heads[0])+group('one',1,t.firstMonths,{most:t.isEnglish?MOST.oral:MOST.level,max:1,blank:!t.isEnglish})+(t.isEnglish?'':p('الحقول الأخرى')+group('two',t.firstMonths+1,n-1,{most:MOST.other,max:1}))+p('الحقل التحريري')+group('last',n,n,{most:1,max:1})
      +p(t.isEnglish?'المجموع والدرجة النهائية وكتابتها تُحسب وحدها.':'المجموع يُحسب وحده. المعدل من 100 = نصفه من المجموع ونصفه من التحريري.');
  dialog('حقول السجل',body,[['حفظ','p',save],['إلغاء','g']],d=>{
    const fit=()=>d.querySelectorAll('.add').forEach(b=>b.hidden=d.querySelector(`[data-g=${b.dataset.a}]`).children.length>=G[b.dataset.a].most);fit();
    d.onclick=e=>{const a=e.target.closest('.add'),x=e.target.closest('.x');
      if(a){const g=d.querySelector(`[data-g=${a.dataset.a}]`);g.insertAdjacentHTML('beforeend',row(a.dataset.a,0,'',''));g.lastChild.querySelector('input').focus();fit()}
      if(x){const g=x.closest('.grp');if(g.querySelectorAll('.line').length===1)return bad(x.closest('.line').querySelector('input'),'يجب أن يبقى حقل واحد على الأقل');x.closest('.line').remove();fit()}}});
  function save(d){
    const wrong=(i,s)=>{bad(i,s);throw null},named=i=>tidy(i.value)||wrong(i,'اكتب اسم الحقل'),h=k=>named(d.querySelector(`[name=h${k}]`));
    const number=i=>{const v=Core.digits(i.value).trim(),m=/^\d{1,3}$/.test(v)?+v:0;return m>=1&&m<=100?m:wrong(i,'من 1 إلى 100')},over=(i,m,k)=>k?wrong(i,`توجد درجات أعلى من ${m} (عددها ${k})`):m;
    const rows=g=>[...d.querySelectorAll(`[data-g=${g}] .line`)].map(l=>{const from=+l.dataset.from,i=l.querySelector('.n'),name=G[g].blank&&!tidy(i.value)?'':named(i);let max=0;if(G[g].max){const x=l.querySelector('.m');max=number(x);over(x,max,from?reg.count(from,max):0)}return{from,name,max}});
    const all=()=>{const i=d.querySelector('[name=full]'),m=number(i);let k=0;for(let c=1;c<=n;c++)k+=reg.count(c,m);return over(i,m,k)},names=a=>a.map(r=>r.name),maxes=a=>a.map(r=>r.max),from=a=>a.map(r=>r.from);
    let now,f;try{
      if(t.isSimple){const a=rows('one');now=Template.simple(names(a),maxes(a),d.querySelector('[name=words]').checked);f=from(a)}
      else if(t.isYear){const m=all(),a=rows('one'),b=rows('two');now=Template.year(m,[0,1,2,3].map(h),names(a),names(b));f=[...from(a),t.mid,...from(b)]}
      else if(t.isFinal){const m=all(),a=rows('one');now=Template.finals(m,h(0),names(a));f=from(a)}
      else{const a=rows('one'),r=[...a,...(t.isEnglish?[]:rows('two')),...rows('last')];now=Template.marks(t.id,[h(0),r[r.length-1].name],a.length,names(r),maxes(r));f=from(r)}
    }catch(e){if(e)throw e;return false}
    const lost=[];for(let c=1;c<=n;c++)if(!f.includes(c)&&reg.count(c,-1))lost.push(t.names[c]);
    const go=()=>{reg=reg.with(now,f);book.fields=now.fields();book.words=now.words;rebuild();say('✓ حُفظت الحقول',1)};
    if(!lost.length){go();return}
    sure('حذف درجات؟',`ستُحذف كل درجات الحقل: ${lost.join('، ')}\nلا يمكن التراجع عن هذا.`,'حذف',()=>{d.close();d.remove();go()});return false;
  }
}

/* ---------- start ---------- */
$('#new').onclick=create;$('#cover canvas').onclick=$('#go').onclick=()=>openRegister(book.id);$('#ce').onclick=editCover;$$('.back').forEach(b=>b.onclick=back);$('#rt').onclick=details;
$('#mic').onclick=toggle;$('#undo').onclick=()=>{if(reg.undo()){Voice.forget();changed();say('تم التراجع',0)}else say('لا يوجد ما يُتراجع عنه',0)};$('#type').onclick=edit;$('#menu').onclick=menu;$('#fields').onclick=editFields;
$('#print').onclick=()=>{leave();preview()};$('#fill').onclick=()=>{if(follow())details();else{const n=reg.autoFill();changed();filled(n);Voice.forget()}};
$('#lang').onclick=()=>{arabic=!arabic;setHome({[langKey()]:arabic});changed();Voice.again();say(arabic?'تكلّم الآن بالعربية':'تكلّم الآن بالإنجليزية',0)};
$('#ps').onclick=()=>{closePaper();exportPdf()};$('#pc').onclick=closePaper;$('#dictate').oninput=dictated;
$('#grid').onclick=e=>{const d=e.target.closest('td');if(d)tapped(d)};$('#grid').onscroll=place;
$('#grid').onmousedown=e=>{if(typing)e.preventDefault()}; // the keyboard stays while going from cell to cell
$$('#done button').forEach(b=>b.onmousedown=e=>e.preventDefault());
$('#ok').onclick=()=>endTyping(true);$('#next').onclick=nextCell;$('#gone').onclick=()=>{if(!typing||!reg.type(LETTER))return;say('✓ غائب',1);if(reg.finished)endTyping(false);else openCell()};
cell().onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();nextCell()}else if(e.key==='Escape'){e.preventDefault();cell().value=before;endTyping(false)}};
cell().onblur=()=>setTimeout(()=>{if(typing&&document.activeElement!==cell()&&document.hasFocus())endTyping(true)},150); // the keyboard was put away
/* a list of names pasted into a name's cell goes down the column */
cell().onpaste=e=>{
  const l=(e.clipboardData.getData('text')||'').split(/\r?\n/).map(s=>tidy(s.replace(/^\s*[\d٠-٩]+\s*[-.)ـ–:]?\s*/,''))).filter(Boolean);if(reg.col!==0||l.length<2)return;e.preventDefault();
  const at=reg.pupil(reg.row),room=l.slice(0,reg.t.pupils-at),put=()=>{endTyping(false);reg.select(at*reg.t.months,0);for(const n of room)reg.type(n);changed();say(`✓ أُضيف ${room.length} من الأسماء`+(l.length>room.length?`، ولم يتسع السجل لـ ${l.length-room.length}`:''),l.length>room.length?2:1)};
  const old=room.filter((_,i)=>reg.names[at+i]).length;if(old)sure('استبدال أسماء؟',`ستحل القائمة محل ${old} من الأسماء الموجودة. الدرجات تبقى في سطورها.`,'استبدال',put);else put();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='register'){resume=false;endTyping(true);if(Voice.on||keys){stopVoice();say('توقف الاستماع',0)}}});
/* the keyboard covers the page on iPhone: the page takes the height that is left */
const fit=()=>{const v=window.visualViewport;document.documentElement.style.setProperty('--h',(v?v.height:innerHeight)+'px');if(v)scrollTo(0,0);if(book&&page==='register'&&cells.length){settle();reveal();place()}};
(window.visualViewport||window).addEventListener('resize',fit);fit();
Voice.init({heard,partial:t=>say(Core.clean(t)+' …',0),failed:(m,keyboard)=>{if(keyboard)dictation(true);changed();say(m,2)}});
try{navigator.storage.persist().catch(()=>{})}catch(e){}
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
history.replaceState({p:'home'},'');goHome();
return{get reg(){return reg},get book(){return book},pdf:()=>pdf(book,reg),heard};
})();
