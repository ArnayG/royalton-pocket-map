const cacheName='royalton-map-19bd444c'
const files=['./','./app.webmanifest','./icon-192.png','./icon-512.png','./sign.jpg']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 // Reuse fresh browser responses on first install. Revalidate on updates.
 const policy=self.registration.active?'no-cache':'default'
 await cache.addAll(files.map(path=>new Request(path,{cache:policy})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('royalton-map-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return
 e.respondWith((async()=>{
   const cache=await caches.open(cacheName)
   const index=new URL('./index.html',self.location.href)
   const path=new URL(req.url).pathname
   const key=path===index.pathname||path===new URL('./map.html',index).pathname?'./':req
   const cached=await cache.match(key,{ignoreSearch:true})
   if(cached)return cached
   try{
     const result=await fetch(req)
     if(result.ok&&req.url===new URL('./phone-map.jpg',self.location.href).href){
       await cache.put(req,result.clone()).catch(()=>{})
     }
     return result
   }
   catch(err){if(req.mode==='navigate')return cache.match('./');throw err}
 })())
})
