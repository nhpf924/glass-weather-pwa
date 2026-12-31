const VERSION="project-glass-weather-v4";
const CORE=["./","index.html","styles.css?v=13","app.js?v=13","manifest.json","icon.svg"];
const ICONS=["../../icons/image.png","icon.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(async c=>{await c.addAll(CORE);await Promise.allSettled(ICONS.map(u=>c.add(u)))}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION&&k.startsWith('project-glass-weather')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(url.origin!==self.location.origin)return;
 const networkFirst=e.request.mode==="navigate"||/\/(index\.html|styles\.css|app\.js|sw\.js|manifest\.json)$/.test(url.pathname);
 if(networkFirst){e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const copy=r.clone();caches.open(VERSION).then(c=>c.put(e.request.mode==="navigate"?"index.html":e.request,copy))}return r}).catch(()=>caches.match(e.request.mode==="navigate"?"index.html":e.request,{ignoreSearch:true})));return}
 e.respondWith(caches.match(e.request).then(cached=>{const network=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(VERSION).then(c=>c.put(e.request,copy))}return r}).catch(()=>cached);return cached||network}))});
