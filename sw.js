// build.cjs fills in the release key and the list of local game files.
const home=self.registration.scope
const prefix='kucuk-mimi:'+home+':'
const version=prefix+'8f9eaf2282a49e1f'
const files=["index.html","pwa/manifest.webmanifest","pwa/mimi-180.png","pwa/mimi-192.png","pwa/mimi-512.png","pwa/mimi-mask.png","pwa/mini-landscape.png","pwa/mini-portrait.png"].map(path=>new URL(path,home).href)
const entry=new URL('index.html',home).href
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys()
  await Promise.all(names.filter(key=>key.startsWith(prefix)&&key!==version).map(key=>caches.delete(key)))
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search='';url.hash=''
 const page=req.mode==='navigate'&&(url.href===home||url.href===entry)
 const key=page?entry:url.href
 if(!files.includes(key))return
 event.respondWith((async()=>{
  // Explicit release links and manual refreshes ask for the latest copy.
  if(page&&(req.url!==url.href||req.cache==='reload')){
    try{const response=await fetch(req);if(response.ok)return response}catch{}
  }
  const hit=await (await caches.open(version)).match(key)
  return hit||fetch(req)
 })())
})
