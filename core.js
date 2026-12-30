/* The register itself, ported line by line from the Android app (Template.java, Register.java, Page.java).
   test/same.py checks that both give the same answers. No browser code here. */
'use strict';
const Core=(()=>{
const range=(a,b)=>Array.from({length:Math.max(0,b-a)},(_,i)=>a+i),fill=(n,v)=>Array(n).fill(v);

/* ---------- the kinds of register ---------- */
const MOST={oral:4,level:7,other:3,fields:6,months:4};
const HEAD={first:0,mid:1,second:2,result:3};
class Template{
  constructor(id,pupils,months,max,arabicDigits){Object.assign(this,{id,pupils,months,max,arabicDigits,names:null,words:false,heads:null,shorts:null,firstMonths:0})}
  get isEnglish(){return this.id==='english'}get isFollow(){return this.id==='follow'}get isSimple(){return this.id==='simple'}get isYear(){return this.id==='year'}get isFinal(){return this.id==='final'}
  static marks(id,heads,group,shorts,most){
    const english=id==='english',n=shorts.length,other=n-1-group;
    if(heads.length!==2||most.length!==n||group<1||group>(english?MOST.oral:MOST.level)||(english?other!==0:other<1||other>MOST.other))throw Error('fields');
    const t=new Template(id,english?42:52,english?1:2,[0,...most],!english);
    t.heads=heads;t.firstMonths=group;t.shorts=[null,...shorts];t.names=['الاسم',...shorts.map((s,i)=>s||'المستوى '+(i+1))];
    return t;
  }
  static simple(fields,most,words){
    const n=fields.length;if(n<1||n>MOST.fields||most.length!==n)throw Error('fields');
    const t=new Template('simple',52,1,[0,...most],true);t.names=['الاسم',...fields];t.words=words;return t;
  }
  static year(full,heads,first,second){
    if(first.length<1||first.length>MOST.months||second.length<1||second.length>MOST.months||heads.length!==4)throw Error('months');
    const n=first.length+1+second.length,t=new Template('year',52,1,[0,...fill(n,full)],true);
    t.heads=heads;t.firstMonths=first.length;t.names=['الاسم'];t.shorts=[null];
    for(let c=1;c<=n;c++){const one=c<=first.length,mid=c===t.mid;
      t.shorts[c]=mid?heads[1]:one?first[c-1]:second[c-t.mid-1];t.names[c]=mid?heads[1]:`${t.shorts[c]} (${heads[one?0:2]})`}
    return t;
  }
  static finals(full,result,fields){
    const n=fields.length;if(n<1||n>MOST.fields)throw Error('fields');
    const t=new Template('final',52,1,[0,...fill(n,full)],true);t.heads=[result];t.names=['الاسم',...fields];t.shorts=t.names;return t;
  }
  /* the register of a kind with the fields saved by fields(), or the usual paper */
  static of(id,saved='',words=true){
    const l=saved.split('\n'),rows=a=>a.map(s=>s.split('\t'));
    if(id==='final')return saved?Template.finals(+l[0],l[1],l[2].split('\t')):Template.finals(100,'السعي السنوي',['الفصل الأول','نصف السنة','الفصل الثاني']);
    if(id==='year')return saved?Template.year(+l[0],l[1].split('\t'),l[2].split('\t'),l[3].split('\t')):Template.year(100,['الفصل الأول','نصف السنة','الفصل الثاني','السعي'],['الشهر الأول','الشهر الثاني','الشهر الثالث'],['الشهر الأول','الشهر الثاني']);
    if(id==='simple'){const r=rows(saved?l:['الدرجة\t100']);return Template.simple(r.map(f=>f[0]),r.map(f=>+f[1]),words)}
    if(saved){const r=rows(l.slice(2));return Template.marks(id,l[0].split('\t'),+l[1],r.map(f=>f[0]),r.map(f=>+f[1]))}
    return id==='follow'?Template.marks('follow',['المستوى العلمي للطالب','التحريري'],7,['','','','','','','','لا صفي','الغياب','السلوك','التحريري'],[...fill(10,10),100])
      :Template.marks('english',['Oral Test','Written'],3,['Listening','Speaking','Reading','Written'],[10,20,10,60]);
  }
  fields(){
    if(this.isFinal)return this.max[1]+'\n'+this.heads[0]+'\n'+this.names.slice(1).join('\t');
    if(this.isYear)return this.max[1]+'\n'+this.heads.join('\t')+'\n'+this.shorts.slice(1,this.mid).join('\t')+'\n'+this.shorts.slice(this.mid+1).join('\t');
    if(this.isSimple)return this.names.slice(1).map((n,i)=>n.replace(/\s+/g,' ')+'\t'+this.max[i+1]).join('\n');
    return this.heads.join('\t')+'\n'+this.firstMonths+this.shorts.slice(1).map((s,i)=>'\n'+s+'\t'+this.max[i+1]).join('');
  }
  get fieldCount(){return this.max.length-1}
  get fullMark(){return this.max.reduce((a,b)=>a+b)}
  get beforeWritten(){return this.fullMark-this.max[this.max.length-1]}
  get mid(){return this.firstMonths+1}
  get lines(){return this.pupils*this.months}
  get result(){return this.fieldCount>1?'المجموع':this.names[1]+(this.max[1]===100?'':` (${this.max[1]})`)}
}
const showDigits=(s,arabic)=>arabic?String(s).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(s);

/* ---------- words and numbers ---------- */
const ONES='Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' '),TENS='_ _ Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
const div=(a,b)=>Math.trunc(a/b);
function words(n){
  if(n<0)return'';if(n>=100)return ONES[div(n,100)]+' hundred'+(n%100?' '+words(n%100).toLowerCase():'');
  return n<20?ONES[n]:TENS[div(n,10)]+(n%10?'-'+ONES[n%10].toLowerCase():'');
}
const AR_ONES=['صفر','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر'],AR_TENS=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'],
  AR_HUNDREDS=['','مئة','مئتان','ثلاثمئة','أربعمئة','خمسمئة','ستمئة','سبعمئة','ثمانمئة','تسعمئة'];
function arabicWords(n){
  if(n<0)return'';if(n>=100)return AR_HUNDREDS[div(n,100)]+(n%100?' و'+arabicWords(n%100):'');
  if(n<=12)return AR_ONES[n];if(n<20)return AR_ONES[n-10]+' عشر';
  return(n%10?AR_ONES[n%10]+' و':'')+AR_TENS[div(n,10)];
}
const digits=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
const simplify=s=>digits(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[,،;:!?؟\-]/g,' ').replace(/\.(?!\d)/g,' ').trim().replace(/\s+/g,' ');
/* "six" is often heard as a rude word; it is 6 everywhere. (No lookbehind: older iPhones do not know it.) */
const clean=s=>s.replace(/(^|[^\p{L}*])(?:sexy?|seks|s\*+x?|سكس|سيكس)(?![\p{L}*])/giu,(m,a)=>a+'6');
const set=s=>new Set(s.split(','));
const AWAY=set('غ,غين,غائب,غايب,غائبة,غايبة,غياب,غاب,غابت,دايب,دائب,ذايب,ذائب,absent,absence'),UNDO=set('back,undo,go back,رجوع,ارجع,تراجع,امسح'),SKIP=set('next,skip,التالي,تخطي,بعده'),
  STOP=set('stop,توقف,قف,وقف'),AUTO=set('auto fill,autofill,auto full,auto feel,automatic fill,automatic');
const NUM=new Map;
for(const[n,w]of Object.entries({0:'zero,oh,صفر',1:'one,won,واحد,واحدة,وحدة',2:'two,to,too,اثنان,اثنين,ثنين,اثنا,اثني',3:'three,tree,ثلاثة,ثلاث,تلاثة',4:'four,for,اربعة,اربع',5:'five,خمسة,خمس',6:'six,sicks,sics,sax,ستة,ست,شتاء,شته',
  7:'seven,سبعة,سبع',8:'eight,ate,ثمانية,ثماني,ثمان,ثمنية',9:'nine,تسعة,تسع',10:'ten,tin,عشرة,عشر',11:'eleven,احدعش,احدعشر,دعش,حدعش',12:'twelve,اثنعش,اثناعشر,طنعش,ثنعش',13:'thirteen,ثلاثطعش,ثلطعش,تلطعش,ثلاثتعش',
  14:'fourteen,اربعطعش,اربعتعش',15:'fifteen,خمسطعش,خمستعش,خمصطعش',16:'sixteen,ستطعش,ستعش,سطعش',17:'seventeen,سبعطعش,سبعتعش',18:'eighteen,ثمنطعش,ثمنتعش,ثمانتعش',19:'nineteen,تسعطعش,تسعتعش',20:'twenty,عشرون,عشرين',
  30:'thirty,ثلاثون,ثلاثين',40:'forty,fourty,اربعون,اربعين',50:'fifty,خمسون,خمسين',60:'sixty,ستون,ستين',70:'seventy,سبعون,سبعين',80:'eighty,ثمانون,ثمانين,ثمنين',90:'ninety,تسعون,تسعين',100:'hundred,مية,مئة,مائة'}))for(const x of w.split(','))NUM.set(x,+n);
const NOTE=-9,SUM=-6,ABSENT=-2,LETTER='غ';
const absent=w=>AWAY.has(simplify(w).replace(/ه$/,'ة')),said=v=>v===ABSENT?'غائب':String(v);
/* the marks in one utterance, ABSENT for an absent pupil, or null if any part of it is neither */
function numbers(text){
  const out=[],w=simplify(text).split(' ');
  for(let i=0;i<w.length;i++){
    const t=w[i].replace(/ه$/,'ة');
    if(/^\d{1,3}$/.test(t)){out.push(+t);continue}
    if(AWAY.has(t)){out.push(ABSENT);continue}
    const next=w[i+1]||'';
    if((t==='one'||t==='a')&&next==='hundred'){out.push(100);i++;continue}
    if((t==='احد'||t==='احدي')&&next.startsWith('عشر')){out.push(11);i++;continue}
    let n=NUM.get(t);if(n===undefined&&t.startsWith('و'))n=NUM.get(t.slice(1));
    if(n===undefined)return null;
    const arabic=t.charCodeAt(0)>127;
    if(arabic&&n>=1&&n<=9&&(next==='عشر'||next==='عشرة'&&!t.endsWith('ة'))){out.push(10+n);i++;continue}
    if(arabic&&n>=1&&n<=9&&next.startsWith('و')){
      let tens=next.slice(1),used=1;if(!tens&&i+2<w.length){tens=w[i+2];used=2}
      const d=NUM.get(tens);if(d!==undefined&&d>=20){out.push(d+n);i+=used;continue}
    }
    if(!arabic&&n>=20&&n<100){const u=/^[1-9]$/.test(next)?+next:NUM.get(next);if(u>=1&&u<=9&&next.charCodeAt(0)<128){out.push(n+u);i++;continue}}
    out.push(n);
  }
  return out;
}
const tidyName=s=>s.replace(/[.,!?؟،;:"]/g,' ').trim().split(/\s+/).filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
const plain=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
/* puts first the guess with the most known names, among guesses as long as the recognizer's favourite */
function likelyName(guesses,known){
  const k=new Set(plain(known).split(',')),n=guesses[0].trim().split(/\s+/).length;let best=0,most=-1;
  guesses.forEach((g,i)=>{const w=plain(g).trim().split(/\s+/),c=w.filter(x=>k.has(x)).length;if(w.length===n&&c>most){most=c;best=i}});
  return[guesses[best],...guesses.filter((_,i)=>i!==best)];
}
/* total in parts as large as each size asks for; what rounding down leaves over goes to the parts that lost most */
function share(total,size){
  const n=size.length,all=size.reduce((a,b)=>a+b,0),m=fill(n,0);let left=total;if(!total)return m;
  for(let i=0;i<n;i++)left-=m[i]=div(total*size[i],all);
  while(left>0){let b=0;for(let i=1;i<n;i++)if(total*size[i]-m[i]*all>total*size[b]-m[b]*all)b=i;m[b]++;left--}
  return m;
}

/* ---------- the register: names, marks, cursor, undo, and the meaning of spoken text ---------- */
class Register{
  constructor(t){
    this.t=t;this.arabicDigits=t.arabicDigits;this.arabicWords=true;this.names=fill(t.pupils,'');this.notes=fill(t.pupils,'');
    this.marks=range(0,t.lines).map(()=>fill(t.max.length,-1));this.row=0;this.col=0;this.finished=false;this.bySum=false;this.old=[];
  }
  get last(){return this.t.max.length-1}
  show(s){return showDigits(s,this.arabicDigits)}
  mark(v){return v===ABSENT?LETTER:v<0?'':this.show(v)}
  worth(r,c){const v=this.marks[r][c];return v===ABSENT?0:v}
  pupil(line){return div(line,this.t.months)}
  name(line){return this.names[this.pupil(line)]}
  added(r,a,b){let s=0;for(let c=a;c<=b;c++){const v=this.worth(r,c);if(v<0)return-1;s+=v}return s}
  oral(r){return this.added(r,1,this.last-1)}
  grand(r){const o=this.oral(r),w=this.worth(r,this.last);return o<0||w<0?-1:o+w}
  total(r){return this.added(r,1,this.last)}
  sum(r){let s=0,any=false;for(let c=1;c<this.last;c++){const v=this.worth(r,c);if(v>=0){s+=v;any=true}}return any?s:-1}
  partly(){let n=0;for(let c=1;c<this.last;c++)if(this.worth(this.row,c)>=0)n++;return n>0&&n<this.last-1}
  least(){return this.col!==SUM||!this.partly()?0:this.sum(this.row)}
  most(){
    if(this.col!==SUM)return this.col>0?this.t.max[this.col]:0;if(!this.partly())return this.t.beforeWritten;
    let s=this.sum(this.row);for(let c=1;c<this.last;c++)if(this.worth(this.row,c)<0)s+=this.t.max[c];return s;
  }
  shareOut(sum){
    this.rememberAll();const keep=this.partly()&&sum>=0,left=keep?sum-this.sum(this.row):sum,m=this.marks[this.row],level=fill(this.last-1,0),other=fill(this.last-1,0);let others=0;
    for(let c=1;c<this.last;c++){
      if(keep&&m[c]!==-1)continue;if(sum<0){m[c]=-1;continue}
      m[c]=0;if(c<=this.t.firstMonths)level[c-1]=this.t.max[c];else others+=other[c-1]=this.t.max[c];
    }
    if(sum<0)return;
    const a=share(Math.min(left,others),other),b=share(left-Math.min(left,others),level);for(let c=1;c<this.last;c++)m[c]+=a[c-1]+b[c-1];
  }
  average(r){const s=this.sum(r),w=this.worth(r,this.last),b=this.t.beforeWritten,l=this.t.max[this.last];return s<0||w<0?-1:Math.round(50*(s*l+w*b)/(b*l))}
  term(p){let s=0;for(let m=0;m<this.t.months;m++){const a=this.average(p*this.t.months+m);if(a<0)return-1;s+=a}return Math.round(s/this.t.months)}
  mean(r,a,b){const s=this.added(r,a,b);return s<0?-1:Math.round(s/(b-a+1))}
  firstTerm(r){return this.mean(r,1,this.t.firstMonths)}
  secondTerm(r){return this.mean(r,this.t.mid+1,this.last)}
  yearMark(r){if(this.t.isFinal)return this.mean(r,1,this.last);const a=this.firstTerm(r),m=this.worth(r,this.t.mid),b=this.secondTerm(r);return a<0||m<0||b<0?-1:Math.round((a+m+b)/3)}
  inWords(r){if(this.marks[r].slice(1).every(v=>v===ABSENT))return this.arabicWords?'غائب':'Absent';return this.arabicWords?arabicWords(this.total(r)):words(this.total(r))}
  count(c,over){return this.marks.filter(m=>m[c]>over||over<0&&m[c]===ABSENT).length}
  with(now,from){
    const n=new Register(now);n.arabicDigits=this.arabicDigits;n.arabicWords=this.arabicWords;n.names=[...this.names];n.notes=[...this.notes];
    this.marks.forEach((m,r)=>from.forEach((f,i)=>{if(f>0)n.marks[r][i+1]=m[f]}));n.select(this.row,this.col>0?1:this.col);return n;
  }
  /* cursor: names go down; marks go across the row, then to the next pupil */
  select(r,c){this.row=c===0||c===NOTE?this.pupil(r)*this.t.months:r;this.col=c;this.finished=false;this.bySum=c===SUM||this.bySum&&c===this.last}
  skip(){if(!this.finished)this.advance()}
  nextLine(r){const any=this.names.some(Boolean);for(r++;r<this.t.lines&&any&&!this.name(r);)r++;return r}
  advance(){
    const t=this.t;
    if(this.col===0){if(this.row+t.months<t.lines)this.row=(this.pupil(this.row)+1)*t.months;else this.finished=true}
    else if(this.col===NOTE){const any=this.names.some(Boolean);let p=this.pupil(this.row)+1;while(p<t.pupils&&any&&!this.names[p])p++;if(p<t.pupils)this.row=p*t.months;else this.finished=true}
    else if(this.col===SUM)this.col=this.last;
    else if(this.col<this.last)this.col++;
    else{const r=this.nextLine(this.row);if(r<t.lines){this.col=this.bySum?SUM:t.isEnglish&&this.oralEmpty(this.row)?this.last:1;this.row=r}else this.finished=true}
  }
  rememberAll(){this.old.push([this.row,this.col,this.marks.map(m=>[...m])])}
  remember(){const c=this.col;this.old.push([this.row,c,c===NOTE?this.notes[this.pupil(this.row)]:this.name(this.row),c>0?this.marks[this.row][c]:-1])}
  undo(){
    const u=this.old.pop();if(!u)return false;this.select(u[0],u[1]);
    if(u.length===3)this.marks=u[2];else if(this.col===0)this.names[this.pupil(this.row)]=u[2];else if(this.col===NOTE)this.notes[this.pupil(this.row)]=u[2];else this.marks[this.row][this.col]=u[3];
    return true;
  }
  oralEmpty(r){for(let c=1;c<this.last;c++)if(this.worth(r,c)>=0)return false;return true}
  oralFrom(written){
    const all=this.t.beforeWritten,total=Math.min(all,Math.round(written*all/this.t.max[this.last])+Math.round(5*all/40));
    if(this.t.max.join()==='0,10,20,10,60'){const speaking=div(total+1,2),rest=total-speaking;return[div(rest+1,2),speaking,div(rest,2)]}
    return share(total,this.t.max.slice(1,this.last));
  }
  autoFill(){
    if(!this.t.isEnglish)return 0;const old=this.marks.map(m=>[...m]);let n=0;
    this.marks.forEach((m,r)=>{if(m[this.last]<0||!this.oralEmpty(r))return;this.oralFrom(m[this.last]).forEach((v,i)=>m[i+1]=v);n++});
    if(n)this.old.push([this.row,this.col,old]);return n;
  }
  clear(alsoNames){this.old=[];this.marks.forEach(m=>m.fill(-1));if(alsoNames){this.names.fill('');this.notes.fill('')}this.select(0,alsoNames?0:1)}
  /* typed value for the current cell; empty clears it. False if the mark is not valid */
  type(s){
    if(this.col===NOTE){this.remember();const n=this.notes[this.pupil(this.row)]=s.replace(/\s+/g,' ').trim();if(n)this.advance();return true}
    s=digits(s).trim();const num=/^\d{1,3}$/.test(s);
    if(this.col===SUM){if(!s){this.shareOut(-1);return true}if(!num||+s<this.least()||+s>this.most())return false;this.shareOut(+s);this.advance();return true}
    if(this.col===0){this.remember();this.names[this.pupil(this.row)]=s}
    else if(!s){this.remember();this.marks[this.row][this.col]=-1;return true}
    else if(absent(s)){this.remember();this.marks[this.row][this.col]=ABSENT}
    else{if(!num||+s>this.t.max[this.col])return false;this.remember();this.marks[this.row][this.col]=+s}
    if(s)this.advance();return true;
  }
  /* what the recognizer offers for one utterance, best guess first */
  hear(heard){
    const R=(kind,text)=>({kind,text}),end=text=>R(this.finished?'FINISHED':'SAVED',text);
    if(!heard||!heard.length||!heard[0].trim())return R('REJECTED','');
    heard=heard.map(clean);const first=heard[0].trim(),cmd=simplify(first);
    if(STOP.has(cmd))return R('STOP',first);if(UNDO.has(cmd))return R(this.undo()?'UNDONE':'REJECTED',first);
    if(AUTO.has(cmd)||cmd.includes('تلقائي')&&cmd.split(' ').length<=4)return R('FILLED',String(this.autoFill()));
    if(this.finished)return R('FINISHED',first);if(SKIP.has(cmd)){this.advance();return R(this.finished?'FINISHED':'SKIPPED',first)}
    if(this.col===NOTE){const n=first.replace(/\s+/g,' ').trim();this.remember();this.notes[this.pupil(this.row)]=n;this.advance();return end(n)}
    if(this.col===0){
      if(/\d/.test(digits(first))||numbers(first))return R('REJECTED',first);const n=tidyName(first);if(!n)return R('REJECTED',first);
      this.remember();this.names[this.pupil(this.row)]=n;this.advance();return end(n);
    }
    for(const h of heard){
      const ns=numbers(h);if(!ns||!ns.length)continue;
      if(this.col===SUM){
        if(ns.length>2||ns[0]<this.least()||ns[0]>this.most()||ns.length===2&&ns[1]>this.t.max[this.last])continue;
        this.shareOut(ns[0]);this.advance();if(ns.length===2){this.remember();this.marks[this.row][this.col]=ns[1];this.advance()}
        return end(ns[0]+(ns.length===2?' ، '+said(ns[1]):''));
      }
      if(ns.length>this.last-this.col+1||ns.some((v,i)=>v>this.t.max[this.col+i]))continue;
      for(const v of ns){this.remember();this.marks[this.row][this.col]=v;this.advance()}
      return end(ns.map(said).join(' ، '));
    }
    return R('REJECTED',first);
  }
  /* the same text as the Android app keeps */
  save(){
    const f=s=>s.replace(/[\t\n\r]/g,' ');let b=this.marks.map((m,r)=>m.slice(1).map(v=>v+'\t').join('')+(r%this.t.months?'':f(this.names[this.pupil(r)]))+'\n').join('')+this.row+'\t'+this.col;
    if(this.notes.some(Boolean))b+='\nnotes'+this.notes.map(n=>'\t'+f(n)).join('');return b;
  }
  load(s){
    const l=s.split('\n'),t=this.t;if(l.length!==t.lines+1&&l.length!==t.lines+2)return;
    if(l.length===t.lines+2&&l[t.lines+1].startsWith('notes\t'))l[t.lines+1].split('\t').slice(1,t.pupils+1).forEach((n,p)=>this.notes[p]=n);
    for(let r=0;r<t.lines;r++){const f=l[r].split('\t');for(let c=1;c<=this.last;c++)this.marks[r][c]=parseInt(f[c-1],10);if(r%t.months===0)this.names[this.pupil(r)]=f[this.last]}
    const f=l[t.lines].split('\t');this.select(+f[0],+f[1]);
  }
}

/* ---------- the printed pages, A4 in points (595 x 842) ---------- */
const W=595,H=842,STRIPE='#DDEBF7',WHITE='#FFFFFF',YELLOW='#FFFF00',PEACH='#FDE9D9',LILAC='#E5DFEC',PURPLE='#7030A0',RED='#C00000',GREY='#F2F2F2',GREEN='#E2EFDA',BLACK='#000000';
const Page={W,H,
  cover(teacher,grade,p){
    p.image(0,0,0,W,H);p.text('سجـــــــل',300,190,46,200,'#1F1F1F');p.text('درجات '+grade.replace(/\s+الابتدائي$/,''),305,268,40,370,'#1F1F1F');
    p.image(1,232,350,472,621);p.round(200,640,458,760,'#C0504D');p.text('معلم المادة',329,685,24,240,RED);p.text(teacher,329,735,28,240,'#00863D');
  },
  english(reg,grade,p){
    p.frame(12,12,W-12,H-12,4,PURPLE);p.frame(18,18,W-18,H-18,1,PURPLE);p.text('درجات امتحان الشهر',430,44,16,250,RED);p.text(grade,165,44,16,260,RED);
    const tp=reg.t,o=tp.firstMonths,total=o+2,cols=o+6,mark=o>3?40:48,w=fill(cols,mark),x=[W-25];
    w[0]=24;w[1]=545-24-o*mark-48-54-54-91;w[total]=48;w[total+1]=w[total+2]=54;w[total+3]=91;for(let c=0;c<cols;c++)x[c+1]=x[c]-w[c];
    const a=54,b=72,c3=126,top=144,row=(H-26-top)/42;
    p.box(x[1],a,x[0],top,PEACH,'SEQ',9,true,true);p.box(x[2],a,x[1],top,YELLOW,'Pupils name',10,true,false);p.box(x[total],a,x[2],b,YELLOW,tp.heads[0]+' '+tp.beforeWritten,10,true,false);
    p.box(x[total+1],a,x[total],c3,PEACH,'Total',10,true,true);p.box(x[total+2],a,x[total+1],b,YELLOW,tp.heads[1],10,true,false);p.box(x[cols],a,x[total+2],b,YELLOW,'Grand Total',10,true,false);
    for(let c=2;c<cols-1;c++){
      const max=c<total?tp.max[c-1]:c===total?tp.beforeWritten:c===total+1?tp.max[o+1]:tp.fullMark;
      if(c!==total)p.box(x[c+1],b,x[c],c3,LILAC,c<total?tp.shorts[c-1]:'Total Number',9,true,true);p.box(x[c+1],c3,x[c],top,c===total?PEACH:LILAC,max+' M',9,true,false);
    }
    p.box(x[cols],b,x[cols-1],top,PEACH,'Written',10,true,false);const n=v=>v<0?'':String(v);
    for(let r=0;r<42;r++){const t=top+r*row,k=reg.marks[r];
      for(let c=0;c<cols;c++){const end=c===0||c===cols-1;
        p.box(x[c+1],t,x[c],t+row,end||c===total?PEACH:WHITE,c===0?String(r+1):c===1?reg.names[r]:c<total?reg.mark(k[c-1]):c===total?n(reg.oral(r)):c===total+1?reg.mark(k[o+1]):c===total+2?n(reg.grand(r)):words(reg.grand(r)),end?8.5:10,c===total||c===total+2,false)}}
  },
  follow(reg,info,part,p){
    const tp=reg.t;top(reg,info,p);const written=tp.fieldCount,level=tp.firstMonths,sum=written+2,cols=sum+5,mark=Math.min(28,190/(written-1)),w=fill(cols,mark),x=[W-20];
    w[0]=18;w[1]=92;w[2]=20;for(let c=sum;c<sum+4;c++)w[c]=25;w[cols-1]=555-130-(written-1)*mark-100;for(let c=0;c<cols;c++)x[c+1]=x[c]-w[c];
    const y=86,g=y+18,split=y+64,head=y+76,per=tp.pupils/2,from=part*per,line=(H-62-head)/(per*tp.months);
    p.box(x[1],y,x[0],head,PEACH,'ت',9,true,false);p.box(x[2],y,x[1],head,PEACH,'اسم الطالب',10,true,false);p.box(x[3],y,x[2],head,PEACH,'الشهر',8,true,true);p.box(x[level+3],y,x[3],g,LILAC,reg.show(tp.heads[0]),9,true,false);
    for(let c=1;c<written;c++){p.box(x[c+3],c<=level?g:y,x[c+2],split,LILAC,reg.show(tp.shorts[c]),8,true,true);p.box(x[c+3],split,x[c+2],head,LILAC,reg.show(tp.max[c]),7.5,true,false)}
    const h=['المجموع',tp.shorts[written],'المعدل','الفصل'],hc=[GREY,GREEN,PEACH,PEACH],hm=[tp.beforeWritten,tp.max[written],100,100];
    for(let i=0;i<4;i++){p.box(x[sum+i+1],y,x[sum+i],split,hc[i],reg.show(h[i]),8,true,true);p.box(x[sum+i+1],split,x[sum+i],head,hc[i],reg.show(hm[i]),7.5,true,false)}
    p.box(x[cols],y,x[cols-1],head,PEACH,'الملاحظات',10,true,false);
    for(let k=0;k<per;k++){
      const pu=from+k,t=head+k*tp.months*line,b=t+tp.months*line,s=pu%2===0?STRIPE:WHITE;
      p.box(x[1],t,x[0],b,s,reg.show(pu+1),8,true,false);p.box(x[2],t,x[1],b,s,reg.names[pu],8.5,true,false);p.box(x[sum+4],t,x[sum+3],b,s,f(reg,reg.term(pu)),8,true,false);p.box(x[cols],t,x[cols-1],b,s,reg.notes[pu],8,false,false);
      for(let m=0;m<tp.months;m++){const r=pu*tp.months+m,l=t+m*line;
        p.box(x[3],l,x[2],l+line,s,'ش'+reg.show(m+1),7,false,false);for(let c=1;c<written;c++)p.box(x[c+3],l,x[c+2],l+line,s,reg.mark(reg.marks[r][c]),7.5,false,false);
        p.box(x[sum+1],l,x[sum],l+line,GREY,f(reg,reg.sum(r)),7.5,true,false);p.box(x[sum+2],l,x[sum+1],l+line,GREEN,reg.mark(reg.marks[r][written]),7.5,false,false);p.box(x[sum+3],l,x[sum+2],l+line,s,f(reg,reg.average(r)),7.5,true,false)}
    }
    signatures(info,p);
  },
  simple(reg,info,part,p){
    top(reg,info,p);const t=reg.t,n=t.fieldCount,one=n===1,tall=n>3,field=one?56:n<=3?44:36-(n-3)*2.5,w=[26,one?170:tall?130:150,...fill(n,field)];
    if(!one)w.push(tall?40:46);if(t.words)w.push(one?130:tall?104:112);w.push(W-40-w.reduce((a,b)=>a+b));
    const cols=w.length,notes=cols-1,total=one?2:n+2,wd=t.words?total+1:-1,x=[W-20];for(let c=0;c<cols;c++)x[c+1]=x[c]-w[c];
    const y0=86,g=y0+20,head=y0+(one?40:tall?84:56),split=head-16,per=t.pupils/2,line=(H-62-head)/per;
    p.box(x[1],y0,x[0],head,PEACH,'ت',10,true,false);p.box(x[2],y0,x[1],head,PEACH,'اسم الطالب',12,true,false);p.box(x[cols],y0,x[notes],head,PEACH,'الملاحظات',12,true,false);
    if(!one||!t.words)for(let c=1;c<=n;c++){p.box(x[c+2],y0,x[c+1],split,LILAC,t.names[c],tall?9:10,true,tall);p.box(x[c+2],split,x[c+1],head,LILAC,reg.show(t.max[c]),9,true,false)}
    const color=one?LILAC:GREY;
    if(t.words){p.box(x[wd+1],y0,x[total],g,color,reg.show(t.result),11,true,false);p.box(x[total+1],g,x[total],one?head:split,color,'رقمًا',one?11:10,true,false);p.box(x[wd+1],g,x[wd],head,color,'كتابةً',11,true,false)}
    else if(!one)p.box(x[total+1],y0,x[total],split,color,'المجموع',tall?9:10,true,tall);
    if(!one)p.box(x[total+1],split,x[total],head,color,reg.show(t.fullMark),9,true,false);
    for(let k=0;k<per;k++){const r=part*per+k,y=head+k*line,b=y+line,s=r%2===0?STRIPE:WHITE;
      p.box(x[1],y,x[0],b,s,reg.show(r+1),9.5,true,false);p.box(x[2],y,x[1],b,s,reg.names[r],11,true,false);for(let c=1;c<=n;c++)p.box(x[c+2],y,x[c+1],b,s,reg.mark(reg.marks[r][c]),one?12:11,one,false);
      if(!one)p.box(x[total+1],y,x[total],b,GREY,f(reg,reg.total(r)),11,true,false);if(t.words)p.box(x[wd+1],y,x[wd],b,s,reg.inWords(r),one?11:10,false,false);p.box(x[cols],y,x[notes],b,s,reg.notes[r],9.5,false,false)}
    signatures(info,p);
  },
  year(reg,info,part,p){
    top(reg,info,p);const tp=reg.t,n=tp.fieldCount,mid=tp.mid,cols=n+6,month=n<=6?32:n===7?30:n===8?28:26,avg=36,mark=38,rest=W-40-24-(n-1)*month-avg*3-mark,x=[W-20];
    x[1]=x[0]-24;x[2]=x[1]-rest*.6;const first=mid+1,second=n+3,result=n+4,notes=n+5;
    for(let c=2;c<notes;c++)x[c+1]=x[c]-(c===first||c===first+1||c===second?avg:c===result?mark:month);x[cols]=20;
    const y=86,g=y+20,head=y+74,per=tp.pupils/2,line=(H-62-head)/per;
    p.box(x[1],y,x[0],head,PEACH,'ت',10,true,false);p.box(x[2],y,x[1],head,PEACH,'اسم الطالب',12,true,false);p.box(x[first+1],y,x[2],g,LILAC,reg.show(tp.heads[0]),11,true,false);p.box(x[second+1],y,x[first+2],g,LILAC,reg.show(tp.heads[2]),11,true,false);
    for(let c=1;c<=n;c++){const k=c<=mid-1?c+1:c+2,m=c===mid;p.box(x[k+1],m?y:g,x[k],head,m?GREEN:LILAC,reg.show(tp.shorts[c]),m?10:9,true,true)}
    p.box(x[first+1],g,x[first],head,GREY,'المعدل',9,true,true);p.box(x[second+1],g,x[second],head,GREY,'المعدل',9,true,true);p.box(x[notes],y,x[result],head,PEACH,reg.show(tp.heads[3]),12,true,true);p.box(x[cols],y,x[notes],head,PEACH,'الملاحظات',12,true,false);
    for(let k=0;k<per;k++){const r=part*per+k,t=head+k*line,b=t+line,s=r%2===0?STRIPE:WHITE;
      p.box(x[1],t,x[0],b,s,reg.show(r+1),9.5,true,false);p.box(x[2],t,x[1],b,s,reg.names[r],11,true,false);
      for(let c=1;c<=n;c++){const at=c<=mid-1?c+1:c+2;p.box(x[at+1],t,x[at],b,c===mid?GREEN:s,reg.mark(reg.marks[r][c]),11,false,false)}
      p.box(x[first+1],t,x[first],b,GREY,f(reg,reg.firstTerm(r)),11,true,false);p.box(x[second+1],t,x[second],b,GREY,f(reg,reg.secondTerm(r)),11,true,false);p.box(x[notes],t,x[result],b,PEACH,f(reg,reg.yearMark(r)),11,true,false);p.box(x[cols],t,x[notes],b,s,reg.notes[r],9.5,false,false)}
    signatures(info,p);
  },
  final(reg,info,part,p){
    top(reg,info,p);const tp=reg.t,n=tp.fieldCount,w=Math.min(62,250/n),x=[W-20,W-46];x[n+4]=20;x[n+3]=124;x[n+2]=192;for(let c=n+1;c>=2;c--)x[c]=x[c+1]+w;
    const y=86,split=y+28,head=y+46,per=tp.pupils/2,line=(H-62-head)/per;
    p.box(x[1],y,x[0],head,PEACH,'ت',10,true,false);p.box(x[2],y,x[1],head,PEACH,'اسم الطالب',12,true,false);
    for(let c=1;c<=n+1;c++){const l=c===n+1;p.box(x[c+2],y,x[c+1],split,l?GREEN:LILAC,reg.show(l?tp.heads[0]:tp.names[c]),11.5,true,false);p.box(x[c+2],split,x[c+1],head,l?GREEN:LILAC,reg.show(tp.max[1]),10,true,false)}
    p.box(x[n+4],y,x[n+3],head,PEACH,'الملاحظات',12,true,false);
    for(let k=0;k<per;k++){const r=part*per+k,t=head+k*line,b=t+line,s=r%2===0?STRIPE:WHITE;
      p.box(x[1],t,x[0],b,s,reg.show(r+1),9.5,true,false);p.box(x[2],t,x[1],b,s,reg.names[r],11,true,false);for(let c=1;c<=n;c++)p.box(x[c+2],t,x[c+1],b,s,reg.mark(reg.marks[r][c]),12,false,false);
      p.box(x[n+3],t,x[n+2],b,GREEN,f(reg,reg.yearMark(r)),12,true,false);p.box(x[n+4],t,x[n+3],b,s,reg.notes[r],9.5,false,false)}
    signatures(info,p);
  },
  /* page 0 or 1 of a register; info: school, grade, section, subject, teacher, year, heading */
  draw(reg,info,n,p){if(!reg.t.isEnglish)Page[reg.t.id](reg,info,n,p);else if(n===0)Page.cover(info[4],info[1],p);else Page.english(reg,info[1],p)}
};
const f=(r,v)=>v<0?'':r.show(v);
function top(reg,i,p){
  p.text(`${i[6]} للعام الدراسي ( ${reg.show(i[5])} )`,265,38,13,300,BLACK);p.text('إدارة : '+i[0],505,38,11,150,BLACK);p.text('الصف : '+i[1],505,56,11,150,BLACK);p.text(`الشعبة : ( ${i[2]} )`,265,56,11,200,BLACK);p.text('المادة : '+i[3],265,74,11,220,BLACK);
}
function signatures(i,p){p.text('مدرس المادة',470,H-40,11,150,BLACK);p.text(i[4],470,H-24,11,170,BLACK);p.text('مدير المدرسة',150,H-40,11,150,BLACK)}

return{Template,Register,Page,MOST,HEAD,NOTE,SUM,ABSENT,LETTER,STRIPE,words,arabicWords,numbers,clean,likelyName,digits};
})();
if(typeof module!=='undefined')module.exports=Core;
