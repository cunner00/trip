// MY TRIPS — 앱 화면을 폰에 저장해서 바로 열리게 해요 (데이터는 항상 새로 받아요)
// 지도 페이지(.html)는 항상 새로 받고, 인터넷이 안 될 때만 저장본을 써요.
const V='trip-b1-20261211',SHELL=['./','index.html','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const page=u.pathname.endsWith('/')||u.pathname.endsWith('.html')||u.pathname.endsWith('.js');
 const key=u.pathname.endsWith('/')?new Request(u.origin+u.pathname+'index.html'):new Request(u.origin+u.pathname);
 if(page){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(key,cl))}return r}).catch(()=>caches.open(V).then(c=>c.match(key)).then(h=>h||Response.error())));return}
 e.respondWith(caches.open(V).then(c=>c.match(key).then(hit=>{const net=fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r}).catch(()=>hit);return hit||net})))});
