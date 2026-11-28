const CACHE='mizaniyati-v4';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// يفتح من الكاش فورًا (يشتغل بدون إنترنت) ويحدّث النسخة في الخلفية
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  // الـ manifest دايمًا من الشبكة عشان أي تعديل (زي اللون) يوصل فورًا
  if(url.pathname.endsWith('manifest.json')){
    e.respondWith(fetch(req,{cache:'no-store'}).catch(()=>caches.match(req,{ignoreSearch:true})));
    return;
  }
  e.respondWith(
    caches.match(req,{ignoreSearch:true}).then(cached=>{
      const net=fetch(req).then(res=>{
        if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
        return res;
      }).catch(()=>cached||(req.mode==='navigate'?caches.match('./index.html'):undefined));
      return cached||net;
    })
  );
});
