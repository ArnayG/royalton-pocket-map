const cacheName='royalton-map-4e0d524'
const files=['./','./index.html','./app.webmanifest','./icon-192.png','./icon-512.png','./sign.jpg']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))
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
   const cached=await cache.match(req,{ignoreSearch:true})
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
