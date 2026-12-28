const VERSION="glass-weather-v2-iphone";
const SHELL=["./","index.html","styles.css?v=2","app.js?v=2","manifest.webmanifest","icons/icon-192.svg","icons/icon-512.svg","icons/icon-maskable-512.svg","icons/apple-touch-icon.svg","icons/favicon.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(url.origin!==self.location.origin)return; // Open-Meteo always network-fresh
 if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(VERSION).then(c=>c.put("index.html",copy));return r}).catch(()=>caches.match("index.html")));return}
 e.respondWith(caches.match(e.request).then(cached=>{const network=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(VERSION).then(c=>c.put(e.request,copy))}return r}).catch(()=>cached);return cached||network}))});
