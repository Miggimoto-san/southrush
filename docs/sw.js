// Keeps SouthRush on the device, so it also starts without internet. Only the game's own files are stored and asked for.
const STORE='southrush-95e634bbde0d',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-full.png','icon-apple.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(STORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(v=>Promise.all(v.filter(k=>k.startsWith('southrush-')&&k!==STORE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),home=new URL(self.registration.scope).pathname;if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const page=e.request.mode==='navigate'&&(u.pathname===home||u.pathname===home+'index.html');
  e.respondWith(caches.open(STORE).then(async c=>await c.match(page?'./':e.request)||fetch(e.request)))});
