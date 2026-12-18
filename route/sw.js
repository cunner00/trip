// 맵투어 오프라인 저장: 지도 그림은 한 번 받으면 휴대폰에 보관, 페이지는 인터넷 되면 새로 받고 안 되면 저장본 사용
const C='route-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const key=u=>{const x=new URL(u);x.searchParams.delete('r');x.searchParams.delete('nc');return x.href};
const PAGE=()=>new URL('index.html',self.registration.scope).href;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.includes('/route/img/')){
    e.respondWith(caches.open(C).then(async c=>{const k=key(r.url);const hit=await c.match(k);if(hit)return hit;
      const res=await fetch(r);if(res.ok)c.put(k,res.clone());return res}));return}
  if(u.origin===location.origin&&r.mode==='navigate'&&/\/route\/(index\.html)?$/.test(u.pathname)){
    e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(res=>{if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(PAGE(),cl))}return res})
      .catch(()=>caches.open(C).then(c=>c.match(PAGE())).then(h=>h||Response.error())));return}
  if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.host)){
    e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r.url);if(hit)return hit;
      try{const res=await fetch(r);c.put(r.url,res.clone());return res}catch(_){return Response.error()}}))}
});
self.addEventListener('message',e=>{const d=e.data||{};if(d.t!=='pre')return;
  e.waitUntil((async()=>{const c=await caches.open(C);try{const p=await fetch(PAGE(),{cache:'no-store'});if(p.ok)await c.put(PAGE(),p)}catch(_){}const want=new Set(d.urls.map(key));
    for(const q of await c.keys()){if(q.url.includes('/route/img/')&&!want.has(q.url))await c.delete(q)}
    const tot=want.size;let n=0;const todo=[];for(const u of want){if(await c.match(u))n++;else todo.push(u)}
    const post=m=>self.clients.matchAll().then(cs=>cs.forEach(x=>x.postMessage(m)));
    post({t:'pp',n,tot,done:todo.length?0:1});if(!todo.length)return;
    let i=0;const w=async()=>{while(i<todo.length){const u=todo[i++];try{const res=await fetch(u);if(res.ok)await c.put(u,res)}catch(_){}n++;post({t:'pp',n,tot,done:n>=tot?1:0})}};
    await Promise.all([w(),w(),w()]);
  })())});
