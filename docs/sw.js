// Keeps SouthRush on the device, so it also starts without internet. Only the game's own files are stored and asked for.
// With internet the page always comes fresh, so every player has the newest version at once. Without it, or when the network is too slow, the stored one starts.
const STORE='southrush-live-b26a5d74bd44',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-full.png','icon-apple.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(STORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith('southrush-')&&k!==STORE);await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  // Helpers up to 2.1 showed the stored page first. Whoever still has one gets the new page now, once.
  if(old.some(k=>!k.startsWith('southrush-live-')))for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{})})()));
const fresh=async c=>{const stop=new AbortController(),t=setTimeout(()=>stop.abort(),4000);
  try{const r=await fetch('./',{cache:'no-cache',signal:stop.signal});if(!r.ok||r.redirected)return null;const body=await r.blob(),make=()=>new Response(body,{headers:{'Content-Type':'text/html; charset=utf-8'}});
    await c.put('./',make()).catch(()=>{});return make()}catch{return null}finally{clearTimeout(t)}};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),home=new URL(self.registration.scope).pathname;if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const page=e.request.mode==='navigate'&&(u.pathname===home||u.pathname===home+'index.html');
  e.respondWith(caches.open(STORE).then(async c=>page?await fresh(c)||await c.match('./')||fetch(e.request):await c.match(e.request)||fetch(e.request)))});
