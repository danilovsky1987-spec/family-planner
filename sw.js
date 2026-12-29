const prefix='family-day-'+self.registration.scope+'-',cacheName=prefix+'ae016dc72d4ebd06';
const release='ae016dc72d4ebd06';
const files=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./jsQR.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 try{
  await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));
  const page=await cache.match('./index.html');
  // GitHub Pages can briefly serve files from two different deployments.
  if(!page||!(await page.text()).includes('<meta name="planner-build" content="'+release+'">'))throw Error('Incomplete planner release');
 }catch(error){
  await caches.delete(cacheName);
  throw error
 }
 // Switch the cache, never navigate an open tab. Each page protects its own draft.
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('message',e=>{
 if(e.data==='planner:build')e.source?.postMessage({type:'planner:build',release})
});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 const path=url.pathname===new URL(self.registration.scope).pathname?'./index.html':files.find(f=>new URL(f,self.registration.scope).pathname===url.pathname);
 if(path)e.respondWith(caches.open(cacheName).then(async c=>(await c.match(path))||fetch(e.request)))
});
