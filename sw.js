// Briefing consultable hors connexion après une première ouverture. L'app en vol a son propre fichier dans pax/.
const V='inflight-briefing-8';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll([new Request('./',{cache:'reload'})])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('inflight-briefing-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;const page=e.request.mode==='navigate'&&u.origin===location.origin&&!/\/(pax|pilote)\//.test(u.pathname);
  if(page)e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put('./',k))}return r}).catch(()=>caches.match('./')));
  else if(/(fonts\.(googleapis|gstatic)|cdnjs\.cloudflare)\.com$/.test(u.hostname))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const k=n.clone();caches.open(V).then(c=>c.put(e.request,k));return n})))});
