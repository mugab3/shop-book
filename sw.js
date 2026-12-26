const C='shopbook-v20';
const CORE=['./','./index.html','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin&&/manifest\.webmanifest$/.test(u.pathname)&&/^([A-Za-z0-9]{6}|[A-Za-z0-9]{10})$/.test(u.searchParams.get('move')||'')){
    // iPhone: the home screen icon starts at this link, so it can pick up the shop made in Safari
    const code=u.searchParams.get('move');
    e.respondWith(caches.match('./manifest.webmanifest').then(m=>m||fetch('./manifest.webmanifest')).then(res=>res.json()).then(j=>{j.start_url='./?move='+code;
      return new Response(JSON.stringify(j),{headers:{'Content-Type':'application/manifest+json'}})}).catch(()=>fetch(r)));
    return;
  }
  if(u.origin===location.origin){
    // network first for the page so updates arrive, cache as fallback when offline
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})));
  }
});
