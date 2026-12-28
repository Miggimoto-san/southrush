// Browser version only: counts how often SouthRush is played, and nothing else. No name, no number for the player, no cookie, no score.
// When a run begins, the page fetches one of two tiny files from the release "counter" on GitHub, where the game itself lies. GitHub counts how often each file was fetched.
// The random end of the address is new every time and says nothing about the player. Without it GitHub takes plays handed in together for one.
// Without internet the play is noted on the device and handed in later. Whoever has set "Do Not Track" or "Global Privacy Control" is not counted.
(()=>{
  const AT='https://github.com/Miggimoto-san/southrush/releases/download/counter/',KEY='southrushPlays',PAUSE=18e5,MOST=30;
  if(location.hostname!=='miggimoto-san.github.io')return;
  const home=AWAY.app()?'homescreen':'browser',no=navigator.globalPrivacyControl||navigator.doNotTrack==='1'; // asked now: in a run the full screen hides the answer
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}};
  let last=-PAUSE,busy=false;
  const send=async()=>{if(busy||!navigator.onLine)return;busy=true;try{for(const k of['browser','homescreen'])while(read()[k]>0){
    await fetch(AT+k+'.txt?'+Math.random().toString(36).slice(2),{mode:'no-cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});const v=read();v[k]=Math.max(0,(v[k]||0)-1);save(v)}}catch{}busy=false};
  // One play is one visit with at least one run. After half an hour without a run a new one counts again.
  const look=()=>{if(document.hidden||typeof RUSH==='undefined'||RUSH.mode!=='play')return;const now=performance.now(),fresh=now-last>=PAUSE;last=now;if(!fresh)return;const v=read();v[home]=Math.min(MOST,(v[home]||0)+1);save(v);send()};
  if(no)save({});else{setInterval(look,2000);addEventListener('online',send);addEventListener('load',send)}
  // About SouthRush says so.
  addEventListener('DOMContentLoaded',()=>{const ui=document.getElementById('ui');new MutationObserver(()=>{const p=ui.querySelector('.screen.about');if(!p||p.querySelector('.counted'))return;const n=document.createElement('p');n.className='hint counted';n.textContent=no?'Your browser asks not to be counted, so you are not.':'The browser version counts how often it is played. Anonymous, nothing else.';p.append(n)}).observe(ui,{childList:true})});
})();