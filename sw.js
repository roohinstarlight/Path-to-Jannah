const CACHE='ptj-shell-v2';
const REQUIRED=['./','./index.html','./style.css?v=2','./core.js?v=2','./app.js?v=2','./manifest.webmanifest'];
const OPTIONAL=['./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(REQUIRED.map(u=>new Request(u,{cache:'reload'})));await Promise.allSettled(OPTIONAL.map(u=>c.add(new Request(u,{cache:'reload'}))));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ptj-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin||!e.request.url.startsWith(self.registration.scope))return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return}e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))});
