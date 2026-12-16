// Change the release id whenever a cached file changes.
const prefix='creepygames:'+self.registration.scope+':';
const release=prefix+'2.1.1';
const assets=['index.html','pondeli.html','games.js','noc.js','style.css','fullscreen.js','fullscreen.css','app.webmanifest','icon-192.png','icon-512.png'];
const urls=assets.map(file=>new URL(file,self.registration.scope).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(release).then(cache=>
    cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
  ))
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==release)await caches.delete(key)
    }
    await self.clients.claim()
  })())
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  if(url.href===self.registration.scope)url.pathname+='index.html';
  if(!urls.includes(url.href))return;
  event.respondWith(caches.open(release).then(async cache=>
    (await cache.match(url.href))||fetch(event.request)
  ))
});
