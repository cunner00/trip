// MY TRIPS — 앱 화면을 폰에 저장해서 바로 열리게 해요 (데이터는 항상 새로 받아요)
const V='trip-a30a792498',SHELL=['./','index.html','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const key=u.pathname.endsWith('/')?'./':e.request;
 e.respondWith(caches.open(V).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>{const net=fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r}).catch(()=>hit);return hit||net})))});
