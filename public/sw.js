const cache='lifeos-static-v1'
self.addEventListener('install',event=>event.waitUntil(caches.open(cache).then(c=>c.addAll(['/icon.svg','/lake.webp','/offline.html']))))
self.addEventListener('fetch',event=>{
const url=new URL(event.request.url)
if(url.origin!==location.origin||event.request.method!=='GET')return
if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>caches.match('/offline.html')))
else if(['/icon.svg','/lake.webp'].includes(url.pathname))event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)))
})
