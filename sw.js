/* Keeps the whole app on the device, so it opens without the internet. build.py fills in VERSION and FILES.
   Other apps live on the same address: only this app's own caches are touched. */
const VERSION='register-a201a46fe813',FILES=["./", "app.js", "core.js", "cover_children.jpg", "cover_frame.jpg", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "voice.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('register-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(async c=>{const r=await c.match(e.request,{ignoreSearch:true});if(r)return r;const n=await fetch(e.request);if(n.ok&&n.status===200)c.put(e.request,n.clone());return n}))});
