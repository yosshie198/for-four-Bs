const C='fourBs-v06',root=self.registration.scope,files=['index.html','catalog.js','manifest.json','samples06.bin']
async function save(){
 const list=await Promise.all(files.map(async f=>{
 const r=await fetch(new URL(f,root),{cache:'no-store'})
 if(!r.ok)throw Error(f)
 if(f==='index.html'&&!(await r.clone().text()).includes('WORKSTATION / 0.6'))throw Error('version')
 if(f==='samples06.bin'){
 const raw=await r.clone().arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),n=>n.toString(16).padStart(2,'0')).join('')
 if(hash!=='7915d91f7b1b2e99952200c6efbe82c62713db5761bf682b5afaa1b9ea3ece22')throw Error('invalid pack')
 }
 return r}))
 const c=await caches.open(C)
 await Promise.all(files.map((f,i)=>c.put(new URL(f,root).href,list[i])))
}
self.oninstall=e=>e.waitUntil(save().then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onmessage=e=>e.waitUntil((async()=>{
 try{
 if(e.data==='repair')await save()
 const c=await caches.open(C)
 const ok=(await Promise.all(files.map(f=>c.match(new URL(f,root).href)))).every(Boolean)
 e.ports[0].postMessage(ok)
 }catch{e.ports[0].postMessage(false)}
})())
self.onfetch=e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(root))return
 const key=r.mode==='navigate'?root+'index.html':r.url
 e.respondWith((async()=>{
 try{const cached=await (await caches.open(C)).match(key,{ignoreSearch:true});if(cached)return cached}catch{}
 return fetch(r)
 })())
}
