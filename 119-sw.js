const CACHE='qh-v2.0';
const CORE=['.','index.html','assets/css/app.css','assets/js/app.js','assets/js/adhan.umd.min.js','assets/fonts/fonts.css','assets/data/verses.json','assets/data/videos.json','assets/data/cities.json','assets/data/adhkar.json','assets/data/asma.json','assets/img/ui/logo-192.png','assets/img/ui/logo-512.png','assets/img/ui/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin){
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
      const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;
    })));
  }
});
