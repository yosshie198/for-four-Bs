const C='fourBs-v04';
self.oninstall=e=>e.waitUntil((async()=>{const c=await caches.open(C);for(const path of ['./','index.html','catalog.js','manifest.json'])await c.add(new Request(path,{cache:'reload'}));await self.skipWaiting()})());
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(C).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))}
