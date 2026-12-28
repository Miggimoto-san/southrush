// Browser version only: keeps the game on the device and knows how to put it there as an app. The game shows the page for it.
window.AWAY=(()=>{
  const A={state:'saving',ask:null,added:false,tell:()=>{}},U=navigator.userAgent,set=s=>{A.state=s;A.tell()};
  const touch=navigator.maxTouchPoints>1,ios=/iPhone|iPad|iPod/.test(U)||/Macintosh/.test(U)&&touch,fox=/Firefox/.test(U);
  A.app=()=>navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches&&!document.fullscreenElement;
  A.steps=ios?['Open this page in Safari.','Tap Share, then Add to Home Screen.','Open SouthRush there once while you are online.']
    :/Android/.test(U)?['Open the menu of your browser.','Tap Install or Add to Home screen.','Start SouthRush from there.']
    :/Macintosh/.test(U)&&/Safari/.test(U)&&!/Chrom/.test(U)?['Open the File menu.','Choose Add to Dock.','Open SouthRush there once while you are online.']
    :fox?['Save this page as a bookmark.','Open the bookmark whenever you like, even without internet.']
    :['Open the menu of your browser.','Choose Install, or save this page as a bookmark.','Start SouthRush from there.'];
  // Safari gives an app its own place for records
  A.fresh=ios||A.steps[1]==='Choose Add to Dock.';
  // Asks the browser not to clear the game away. Firefox would show a question, so it is left alone.
  A.keep=()=>{if(!fox)navigator.storage?.persist?.().catch(()=>{})};
  A.install=async()=>{const e=A.ask;if(!e)return;A.ask=null;e.prompt();const c=await e.userChoice.catch(()=>null);if(c?.outcome==='accepted')A.added=true;A.tell()};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();A.ask=e;A.tell()});
  addEventListener('appinstalled',()=>{A.added=true;A.ask=null;A.tell()});
  if(!('serviceWorker' in navigator)||location.protocol==='file:')A.state='no';
  else{
    navigator.serviceWorker.register('sw.js').then(r=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='redundant'&&!r.active)set('no')})}).catch(()=>{if(!navigator.serviceWorker.controller)set('no')});
    navigator.serviceWorker.ready.then(()=>caches.match('./')).then(p=>set(p?'saved':'no')).catch(()=>set('no'))}
  return A})();