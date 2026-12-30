/* The browser's own speech recognition. A phrase is written as soon as its words stop changing, without waiting for the
   browser to call it final, which takes about a second longer. */
'use strict';
const Voice=(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,LANGS=[['en-US','en-GB'],['ar-IQ','ar-SA','ar-EG']];
const NAMES='Ahmed,Ali,Hussein,Hassan,Mohammed,Mahdi,Kazim,Abbas,Karrar,Haider,Mustafa,Murtadha,Sajjad,Jaafar,Muhsin,Yousif,Ibrahim,Omar,Khalid,Abdullah,Zainab,Fatima,Maryam,Noor,Zahraa,Ruqaya,Sara,Hawraa,Tabarak,أحمد,علي,حسين,حسن,محمد,مهدي,كاظم,عباس,كرار,حيدر,مصطفى,مرتضى,سجاد,جعفر,محسن,يوسف,إبراهيم,عمر,خالد,عبد الله,زينب,فاطمة,مريم,نور,زهراء,رقية,سارة,حوراء,تبارك';
let cb,sr=null,on=false,mode={arabic:true,names:true,notes:false,known:[]},route=[0,0],used=new Map,timer=0,quick=0,began=0,spoke=false,lock=null;
const pause=()=>mode.notes?1100:mode.names?750:450; // names and notes are said in parts
const lang=()=>{const i=+mode.arabic;return LANGS[i][route[i]]};
const rest=(i,t)=>{const u=used.get(i)||'';return(t.startsWith(u)?t.slice(u.length):'').trim()};
function take(i,list){ // list: whole texts of result i, best first
  clearTimeout(timer);const guesses=list.map(t=>rest(i,t)).filter(Boolean);used.set(i,list[0]);if(!guesses.length)return;
  cb.heard(mode.names?Core.likelyName(guesses,NAMES+','+mode.known.join(',').replace(/ /g,',')):guesses);
}
function results(e){
  for(let i=e.resultIndex;i<e.results.length;i++){
    const r=e.results[i],l=Array.from(r,a=>a.transcript.trim()).filter(Boolean);if(!l.length)continue;spoke=true;
    if(r.isFinal){if(used.has(i)&&!l[0].startsWith(used.get(i))){used.set(i,l[0]);clearTimeout(timer);continue} // already written from the words before it was final
      take(i,l);if(!on)return;continue}
    const t=rest(i,l[0]);if(!t)continue;cb.partial(t);clearTimeout(timer);const s=sr;timer=setTimeout(()=>{if(on&&s===sr)take(i,l)},pause());
  }
}
function begin(){
  if(!on)return;used=new Map;spoke=false;began=Date.now();const s=sr=new SR;s.lang=lang();s.continuous=true;s.interimResults=true;s.maxAlternatives=5;
  s.onresult=e=>{if(s===sr&&on)results(e)};
  s.onerror=e=>{if(s!==sr||!on)return;const i=+mode.arabic;
    if(e.error==='language-not-supported'&&route[i]+1<LANGS[i].length){route[i]++;quick=0;return}
    if(e.error==='not-allowed'||e.error==='audio-capture'){stop();cb.failed(e.error==='audio-capture'?'لم أجد ميكروفونًا في هذا الجهاز':'اسمح للصفحة باستعمال الميكروفون، أو اضغط 🎤 في لوحة المفاتيح',e.error!=='audio-capture')}
    else if(e.error==='service-not-allowed'||e.error==='language-not-supported'){api.able=false;stop();cb.failed('اضغط 🎤 في لوحة المفاتيح ثم تكلّم',true)}
    else if(e.error==='network'){stop();cb.failed('الصوت يحتاج اتصالًا بالإنترنت',false)}};
  s.onend=()=>{if(s!==sr||!on)return;clearTimeout(timer);quick=Date.now()-began<700&&!spoke?quick+1:0;
    if(quick>4){stop();cb.failed('الصوت لا يعمل هنا. اضغط 🎤 في لوحة المفاتيح ثم تكلّم',true);return}setTimeout(()=>{if(s===sr)begin()},quick?300:0)};
  try{s.start()}catch(e){console.error(e);stop();cb.failed('تعذّر تشغيل الصوت',true)}
}
function end(){clearTimeout(timer);const s=sr;sr=null;if(s)try{s.abort()}catch(e){}}
function stop(){on=false;end();if(lock){lock.release().catch(()=>{});lock=null}}
const api={able:!!SR,get on(){return on},init:c=>{cb=c},set:m=>{const l=lang();mode=m;if(on&&sr&&lang()!==l)again()},
  start(){if(on)return;on=true;quick=0;begin();if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{if(on)lock=w;else w.release()}).catch(()=>{})},stop,
  again,forget(){clearTimeout(timer);if(on)again()}}; // the cursor was moved by hand: what is half said belongs to the old cell
function again(){if(on){end();begin()}}
return api;
})();
