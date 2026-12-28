const CACHE='led-sign-workshop-v14';
const ROOT=new URL('./',self.location.href);
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];
const WORKSHOP_URLS=new Set(ASSETS.map(path=>new URL(path,ROOT).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('led-sign-workshop-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);url.search='';url.hash='';
  if(!WORKSHOP_URLS.has(url.href))return; // Never intercept the separate Clock Designer.
  event.respondWith(fetch(event.request).then(async response=>{
    if(response.ok){const cache=await caches.open(CACHE);await cache.put(url.href,response.clone());}
    return response;
  }).catch(async()=>{
    const cache=await caches.open(CACHE);
    return (await cache.match(url.href))||(event.request.mode==='navigate'?await cache.match(new URL('./index.html',ROOT).href):Response.error())||Response.error();
  }));
});
