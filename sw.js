const N=15,V='5.1',W='The Faretale logo opens the app, and Setup can check for updates.',C='ride-notebook-'+N,META='faretale-current',FILES=['./','index.html','drive.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-mask.png'];
/* A new version is fetched quietly. The phone keeps using the one it has until the driver taps Update. */
let cur='';
const current=async()=>{if(cur)return cur;const r=await(await caches.open(META)).match('current'),n=r?await r.text():'';return cur=n&&await caches.has(n)?n:C};
const use=async n=>{await(await caches.open(META)).put('current',new Response(n));cur=n};
const tidy=async()=>{const k=await current();await Promise.all((await caches.keys()).filter(x=>x.startsWith('ride-notebook-')&&x!==C&&x!==k).map(x=>caches.delete(x)))};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{if(!await(await caches.open(META)).match('current'))await use(C);await tidy();await self.clients.claim()})()));
self.addEventListener('message',e=>{const p=e.ports[0];e.waitUntil((async()=>{if(e.data==='VERSION')p?.postMessage({v:V,w:W,waiting:await current()!==C});if(e.data==='USE'){await use(C);await tidy();p?.postMessage('ok')}})())});
/* Saved copy first, so it opens with no internet. */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(current().then(n=>caches.open(n)).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
