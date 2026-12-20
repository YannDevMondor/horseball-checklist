// Garde l'appli disponible hors connexion. Changer V à chaque mise en ligne.
const V="hb-v29";
const FILES=["app.js","app.css","data.js","league.js","cf.js","data/cf.json","am.js","data/am.json","data/ml.json","checklist/","checklist/manifest.webmanifest","public/","public/manifest.webmanifest","logos/cadet.png","logos/amateur.png","logos/fihb.png","logos/ffe.png","logos/grandtournoi.png","icons/icon-lola-180.png","icons/icon-pub-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
 e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match(e.request.url.split("#")[0]))))});
