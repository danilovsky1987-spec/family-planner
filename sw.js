const prefix='family-day-'+self.registration.scope+'-',cacheName=prefix+'380a0901dcb87fa9';
const files=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./jsQR.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 const path=url.pathname===new URL(self.registration.scope).pathname?'./index.html':files.find(f=>new URL(f,self.registration.scope).pathname===url.pathname);
 if(path)e.respondWith(caches.open(cacheName).then(async c=>(await c.match(path))||fetch(e.request)))
});
