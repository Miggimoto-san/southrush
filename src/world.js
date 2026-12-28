// The three levels of Rush: their way, their South Tyrolean landscapes and the animals on them. Everything is drawn, nothing is loaded.
const WORLD=(()=>{
  const JUMP=150,AIR=.86,STEP=64,REACH=1/3,END=160; // 40 bars a level, five stages of eight bars

  // ---------- the way: every bar has eight places ----------
  // j crystal · J wide crystal · g gap · d wide gap (double jump) · u step up · n step down · x fox or wolf to strike
  // l energy orb: jump, then strike in the air · a golden eagle: the same, but do not touch it · s shield above a crystal
  const LEVELS=[
    {name:'Seiser Alm',goal:'SCHLERN · 2,563 M',dark:.84,fade:44,sun:1,stages:[
      {name:'Morning meadow',sky:['#3f7fb8','#9fcbe0','#ffe6c0'],rock:'#d9c9b8',shade:'#8d93a8',near:'#4f8f4a',glow:'#ffe3a0',way:'........|....j...|j...j...|x...x...|s...x...|l...x...|j.j.x...|x.x.j...'},
      {name:'Hay huts',sky:['#2f78c4','#7fc0ea','#dff2f7'],rock:'#e4d8c8',shade:'#98a0b4',near:'#5aa04c',glow:'#fff0b8',way:'j...x.x.|j.x.j...|x.j.x...|g...x...|l...x.x.|j.j.x.x.|u...x.j.|x...n...'},
      {name:'Horse teeth',sky:['#2c64a8','#86b4d6','#ffe1ac'],rock:'#e8cba4',shade:'#93869a',near:'#5c9440',glow:'#ffd890',way:'l...x...|a.......|x.x.j.x.|j.g.x...|x.j.x.j.|d...x...|l...x.x.|j.x.j.x.'},
      {name:'Golden hour',sky:['#2a3f78','#b98a9c','#ffc27a'],rock:'#f0b080',shade:'#7f6488',near:'#4c7038',glow:'#ffc070',way:'s...x.x.|j.j.x.x.|u.x.j.x.|x.j.n.x.|l...a...|g.x.g.x.|x.x.d...|x.j.x.j.'},
      {name:'Alpenglow',sky:['#1b2350','#7f4f86','#ff9f86'],rock:'#ff9a86',shade:'#6b4a7c',near:'#2f4a3c',glow:'#ffab90',way:'l...x.x.|J...x.x.|x.xxj...|d...x.x.|a...l...|j.x.j.x.|x.x.x.x.|j.......'}]},
    {name:'Pfelders',goal:'HOHE WILDE · 3,480 M',dark:.9,fade:38,sun:0,stages:[
      {name:'Above Merano',sky:['#0c1840','#2c4a86','#e09a78'],rock:'#33456f',shade:'#1d2a4e',near:'#0d1530',glow:'#ffbf8a',way:'....j...|j.x.j.x.|x.x.j...|l...x.x.|j.j.x.x.|u.x.j.x.|x.j.n.x.|g.x.g.x.'},
      {name:'Pfelders village',sky:['#081230','#1f3a70','#7f8fc0'],rock:'#2f4270',shade:'#182444',near:'#0a1128',glow:'#b9ccff',way:'s.x.x.x.|x.j.x.j.|xx..j.x.|d...x.x.|l.x.a...|x.j.xxj.|j.g.x.x.|x.x.d...'},
      {name:'Lazins',sky:['#050b22','#142c5c','#5a7fb8'],rock:'#29406e',shade:'#142242',near:'#070d20',glow:'#cfe0ff',way:'l...j.j.|J.x.J.x.|x.xxj.x.|u.u.x.x.|a...x.x.|n.x.n.x.|l.x.j.x.|d...d...'},
      {name:'Stettiner Hütte',sky:['#060a1e','#241f56','#7a6ab0'],rock:'#373a70',shade:'#1b1c42',near:'#090a1c',glow:'#d8c8ff',way:'s.x.j.x.|xxj.x.j.|g.x.g.x.|x.xxj.j.|l.x.l.x.|u.x.u.x.|x.j.n.n.|a...xxj.'},
      {name:'First light',sky:['#0b1230','#3f3a78','#ffb08a'],rock:'#5a4a7c',shade:'#2a274e',near:'#0e1024',glow:'#ffc8a0',way:'l...x.x.|x.j.x.j.|xxj.xxj.|d...x.xx|a.x.j.x.|g.g.x.x.|l.x.x.xx|j.......'}]},
    {name:'Lake Kaltern',goal:'PENEGAL · 1,737 M',dark:.93,fade:34,sun:1,stages:[
      {name:'Vineyards',sky:['#3a6ea8','#a9c4cf','#ffe0a0'],rock:'#7d8f78',shade:'#4e6660',near:'#5f7a34',glow:'#ffe09a',way:'j...x.x.|x.j.x.j.|l.x.j.x.|xxj.x.x.|g.x.j.j.|u.x.x.xx|j.x.n.x.|d...x.x.'},
      {name:'Lakeside',sky:['#38508c','#d09a86','#ffcb78'],rock:'#8a7a68',shade:'#51505c',near:'#55622e',glow:'#ffc870',way:'s.x.xxj.|x.xxj.j.|a.x.x.x.|J.x.J.x.|l.x.d...|xxj.xxj.|g.g.x.xx|j.x.j.x.'},
      {name:'Leuchtenburg',sky:['#2a2a64','#b4587a','#ff9a5c'],rock:'#5f4560',shade:'#3a2f50',near:'#33352a',glow:'#ffa468',way:'l.x.x.x.|u.xxu.x.|j.x.n.n.|x.j.a.x.|d...xxj.|xxxxj.x.|l.x.J.x.|g.xxg.x.'},
      {name:'Mendel Pass',sky:['#12143c','#4c3474','#e0788a'],rock:'#3d3766',shade:'#221f44',near:'#171a24',glow:'#ff9fae',way:'s.x.xxj.|j.xxj.xx|l.a.x.x.|d...d...|x.x.xxj.|u.xxu.xx|n.l.n.x.|J.J.x.xx'},
      {name:'Penegal by night',sky:['#080a22','#241a52','#6a4a9c'],rock:'#2b2858',shade:'#151433',near:'#0c0e1a',glow:'#ffd27a',way:'l.x.xxj.|g.xxg.xx|j.j.j.j.|xxxxj.x.|a.l.x.xx|d...d...|xxj.xxxx|j.......'}]},
    // MasterRush: the same three places in their darkest night. Faster, denser, and nobody has gone home.
    {name:'Witches\' Alm',goal:'SCHLERN · THE WITCHES\' TABLE',dark:.9,fade:38,sun:0,stages:[
      {name:'Red dusk',sky:['#170b1c','#5a1a2c','#d9502e'],rock:'#6d3a42',shade:'#2c1830',near:'#1f2418',glow:'#ff8a4a',way:'........|j...x...|j.x.j.x.|x.x.j.x.|l...x.x.|j.j.x.x.|xxj.x.x.|g.x.j.x.'},
      {name:'Burnt huts',sky:['#120a1a','#421a34','#b03a34'],rock:'#54303e',shade:'#241428',near:'#1a1c18',glow:'#ff7a4a',way:'s.x.x.x.|x.j.x.j.|xxj.x.x.|l.x.j.x.|u.x.x.x.|x.j.n.x.|g.x.g.x.|x.x.d...'},
      {name:'Witches\' benches',sky:['#0c1016','#1c3a34','#6fa04a'],rock:'#3a5048',shade:'#182420',near:'#101812',glow:'#b4ff6a',way:'l...x.x.|a...j.x.|x.xxj.x.|j.j.xxj.|J.x.J.x.|d...x.x.|l.x.l.x.|x.j.xxj.'},
      {name:'Thunder',sky:['#0a0c18','#262a4c','#6a5a8c'],rock:'#3c3c5a',shade:'#191a30',near:'#0e1018',glow:'#c4a8ff',way:'s.x.xxj.|u.x.j.x.|xxj.n.x.|g.x.g.x.|a...xxj.|x.x.j.j.|l.x.j.xx|d...x.x.'},
      {name:'The black Schlern',sky:['#0a0610','#3a1030','#c8402a'],rock:'#4c2436',shade:'#1c0e1c',near:'#120a10',glow:'#ff6a3a',way:'l.x.x.x.|xxj.xxj.|J.x.x.xx|g.g.x.x.|a...l...|d...xxj.|x.xxj.xx|j.......'}]},
    {name:'Krampus Valley',goal:'HOHE WILDE · THE GATE OF ICE',dark:.92,fade:35,sun:0,stages:[
      {name:'Krampus night',sky:['#08081c','#2a1640','#a83a3a'],rock:'#3a2c50',shade:'#181430',near:'#0a0a18',glow:'#ff7f5a',way:'....j...|xxj.x.x.|j.x.xxj.|l.x.x.x.|g.x.j.x.|u.x.x.xx|x.j.n.x.|d...xxj.'},
      {name:'Bells in the fog',sky:['#0a0e1a','#26344c','#76889c'],rock:'#38485c',shade:'#1a2434',near:'#0b101a',glow:'#a8d0e8',way:'s.x.xxj.|x.xxj.j.|J.x.xxj.|l.x.a...|u.u.x.x.|xxj.n.n.|g.g.x.xx|j.x.j.xx'},
      {name:'The frozen mill',sky:['#050a18','#10304c','#3f8fae'],rock:'#24465c',shade:'#0f2032',near:'#060c16',glow:'#7fe0ff',way:'l.x.l.x.|xxj.xxj.|d...x.xx|a.x.j.x.|J.J.x.x.|xxxxj.x.|g.x.xxj.|d...d...'},
      {name:'The gorge',sky:['#06060f','#20163c','#5c3a8c'],rock:'#30264c',shade:'#141026',near:'#08070f',glow:'#b088ff',way:'s.x.xxj.|u.xxu.x.|x.j.n.n.|a...l.x.|xxj.j.xx|g.xxg.x.|j.j.j.x.|xxj.d...'},
      {name:'Red moon',sky:['#0a0410','#3c0f28','#b02c3a'],rock:'#44203a',shade:'#1a0c1c',near:'#0c060e',glow:'#ff5a5a',way:'l.x.xxj.|x.xxj.xx|J.x.J.xx|a.x.l.x.|xxj.xxj.|g.g.xxj.|d...d...|j.......'}]},
    {name:'Egetmann Night',goal:'TRAMIN · THE LAST DANCE',dark:.93,fade:32,sun:0,stages:[
      {name:'Dead vineyards',sky:['#10101a','#3a3040','#a87848'],rock:'#4c4440',shade:'#241f26',near:'#23241a',glow:'#e0a85a',way:'j.x.xxj.|x.j.x.xx|l.x.j.xx|g.x.xxj.|u.x.xxj.|xxj.n.x.|J.x.J.xx|d...xxj.'},
      {name:'Foul water',sky:['#081210','#1c4034','#7fae3c'],rock:'#30483a',shade:'#14241e',near:'#141c10',glow:'#b8ff5a',way:'s.x.xxj.|xxxxj.x.|a.x.xxj.|l.x.d...|g.g.x.xx|xxj.xxj.|j.j.j.xx|x.xxJ.x.'},
      {name:'The ghost ruin',sky:['#0a0c1c','#242a54','#5a8ca0'],rock:'#30385a',shade:'#161a30',near:'#0e121a',glow:'#8ff0e0',way:'l.x.xxj.|u.xxu.xx|xxj.n.n.|J.J.xxj.|a.x.l.x.|xxxxj.xx|d...d...|g.xxg.xx'},
      {name:'The wild parade',sky:['#120818','#481a4c','#d0503a'],rock:'#4a2a4c',shade:'#1f1226',near:'#140c14',glow:'#ff8a5a',way:'s.x.xxj.|j.xxj.xx|xxj.j.j.|l.a.x.xx|u.xxu.x.|n.l.n.xx|g.g.xxj.|xxxxj.xx'},
      {name:'The last dance',sky:['#08040c','#30104a','#a8306a'],rock:'#3a1c44',shade:'#180c22',near:'#0c070e',glow:'#ff6ab0',way:'l.x.xxj.|g.xxg.xx|J.xxJ.xx|xxxxj.x.|a.l.x.xx|d...d...|xxj.xxxx|j.......'}]}];
  let foxes=0,skies=0; // counted through all levels: every fifth fox is a wolf
  const lay=(ways,lv)=>{
    const segs=[],gaps=[],spikes=[],foes=[],air=[],shields=[],shards=[],notes=[];let h=0,a=-40;
    const cut=(at,again,next)=>{segs.push({a,b:at,h});if(again>at)gaps.push({a:at,b:again,h});a=again;h=next};
    const note=(t,kind)=>{const n={t,kind,i:notes.length};notes.push(n);return n};
    const arc=t=>{for(const k of [.2,.43,.66])shards.push({b:t+k,y:h+4*JUMP*(k/AIR)*(1-k/AIR)+38})};
    ways.forEach((w,q)=>w.split('|').forEach((bar,k)=>[...bar].forEach((ch,i)=>{const t=(q*8+k)*4+i/2;
      if(ch==='j'&&bar[i+1]==='.'&&lv*5+q>2&&++skies%3===0)ch='a'; // now and then an eagle circles above instead of a crystal in the way: 15 eagles for every 100 foxes and wolves
      if('jJs'.includes(ch)){spikes.push({n:note(t,'jump'),b:t+AIR/2,w:ch==='J'?84:42,h,keep:ch==='s'});if(ch==='s')shields.push({b:t+AIR/2,y:h+JUMP+34});else arc(t)}
      if(ch==='g'){note(t,'jump');arc(t);cut(t+.21,t+.65,h)}
      if(ch==='d'){note(t,'jump');note(t+.5,'jump');shards.push({b:t+.25,y:h+150},{b:t+.75,y:h+260},{b:t+1,y:h+270},{b:t+1.25,y:h+190});cut(t+.2,t+1.25,h)}
      if(ch==='u'){note(t,'jump');cut(t+.3,t+.3,h+STEP)}
      if(ch==='n')cut(t,t,h-STEP);
      if(ch==='x')foes.push({n:note(t,'strike'),b:t+REACH,h,wolf:++foxes%5===0});
      if(ch==='l'||ch==='a'){note(t,'jump');air.push({n:note(t+.5,'strike'),b:t+.5+REACH,y:h+150,eagle:ch==='a'})}
    })));
    segs.push({a,b:END+60,h});return{segs,gaps,spikes,foes,air,shields,shards,notes,top:h}};
  const WAYS=LEVELS.map((L,lv)=>lay(L.stages.map(S=>S.way),lv));
  // The way of one day: bars of all levels, shuffled by the date. It starts gently and gets harder like the levels do, and it is the same on every computer.
  const POOL=LEVELS.slice(0,3).flatMap(L=>L.stages.map(S=>S.way.split('|').filter(b=>b!=='........'&&b!=='j.......')));
  function day(no,k=0){
    let s=(no*7919+k*104729+17)%233280;const rnd=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<7;i++)rnd();let h=0,was='';foxes=skies=0;
    const ways=[0,1,2,3,4].map(q=>{const pool=[0,1,2].flatMap(j=>POOL[1+2*q+j]);return Array.from({length:8},(_,i)=>{
      if(!q&&i<2)return i?'....j...':'........';if(q===4&&i===7)return'j.......';
      const after=b=>{let y=h;for(const c of b){if(c==='u')y++;if(c==='n')y--;if(y<0||y>3)return-1}return y},fit=pool.filter(b=>b!==was&&after(b)>=0&&(i===0?/[ls]/.test(b):i%4===0?b.includes('l'):true)),bar=fit[Math.floor(rnd()*fit.length)];h=after(bar);was=bar;return bar}).join('|')});
    return{no,level:no%3,way:lay(ways,1)}}
  const count=()=>{const f=WAYS.flatMap(w=>w.foes),e=WAYS.flatMap(w=>w.air);return{fox:f.filter(o=>!o.wolf).length,wolf:f.filter(o=>o.wolf).length,eagle:e.filter(o=>o.eagle).length,orbs:WAYS.map(w=>w.air.filter(o=>!o.eagle).length),notes:WAYS.map(w=>w.notes.length)}};

  // ---------- landscapes ----------
  // Outlines of real mountains, as [place, height]; places count from the left edge of the mountain.
  const RIDGE={
    // The Schlern seen from the Seiser Alm: Horse Teeth, the high table of the Petz, then the two towers Euringer and Santner
    schlern:[[0,.1],[30,.26],[46,.38],[60,.31],[76,.43],[92,.34],[110,.46],[128,.39],[150,.45],[190,.5],[240,.57],[300,.63],[330,.68],[352,.66],[420,.655],[500,.645],[580,.655],[636,.65],[652,.635],[660,.47],[670,.42],[679,.55],[686,.58],[693,.54],[700,.42],[708,.45],[716,.6],[724,.635],[732,.6],[742,.4],[770,.26],[830,.16],[900,.08]],
    rosengarten:[[0,.08],[50,.24],[84,.44],[100,.39],[118,.5],[138,.45],[160,.55],[184,.48],[206,.57],[224,.46],[236,.5],[246,.45],[251,.56],[257,.46],[263,.58],[269,.46],[275,.55],[282,.42],[304,.45],[345,.28],[410,.08]],
    langkofel:[[0,.08],[40,.24],[62,.48],[76,.62],[90,.67],[102,.62],[116,.7],[134,.61],[148,.63],[160,.47],[168,.51],[175,.43],[183,.5],[192,.41],[204,.4],[218,.48],[238,.6],[256,.62],[345,.35],[420,.08]],
    ifinger:[[0,.1],[50,.26],[92,.42],[112,.55],[122,.5],[138,.58],[152,.5],[176,.4],[230,.26],[300,.08]],
    hochwilde:[[0,.1],[60,.32],[110,.5],[150,.62],[182,.79],[196,.81],[214,.73],[250,.62],[290,.66],[322,.55],[380,.36],[460,.08]],
    hochweisse:[[0,.1],[46,.34],[86,.55],[112,.73],[136,.56],[176,.4],[226,.26],[290,.08]],
    mendel:[[0,.44],[120,.47],[240,.52],[300,.535],[340,.5],[430,.47],[480,.41],[520,.42],[590,.48],[700,.53],[800,.6],[860,.61],[910,.53],[980,.47],[1060,.44]]};
  const T=1900,HH=440; // size of one strip of landscape; it repeats
  const seeded=s=>()=>(s=(s*9301+49297)%233280)/233280;
  const shadeOf=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
  const strip=fn=>{const c=document.createElement('canvas');c.width=T;c.height=HH;fn(c.getContext('2d'));return c};
  function mountain(q,pts,x0,size,tall,S,{rough=1,snow=0,seed=3,flat=false}={}){
    const rnd=seeded(seed);for(const o of [-T,0,T]){const X=p=>x0+o+p*size,Y=h=>HH-h*tall;const w=pts[pts.length-1][0]*size;if(x0+o>T||x0+o+w<0)continue;
      q.save();q.beginPath();q.moveTo(X(0),HH);pts.forEach(([p,h])=>q.lineTo(X(p),Y(h)));q.lineTo(X(pts[pts.length-1][0]),HH);q.closePath();const g=q.createLinearGradient(0,HH-tall*.75,0,HH);g.addColorStop(0,S.rock);g.addColorStop(1,S.shade);q.fillStyle=flat?S.shade:g;q.fill();q.clip();
      if(!flat){ // walls of rock: every edge that falls to the right lies in the shade, thin cracks run down, ledges run across
        for(let i=0;i<pts.length-1;i++){const [a,h]=pts[i],[b,k]=pts[i+1];if(k<h){q.fillStyle=S.shade;q.globalAlpha=.62;q.beginPath();q.moveTo(X(a),Y(h));q.lineTo(X(b),Y(k));q.lineTo(X(b)+8,Y(k)+tall*.4);q.lineTo(X(a)-5,Y(h)+tall*.46);q.fill()}}
        for(let p=0;p<w;p+=5+rnd()*9){const y=HH-tall*(.3+rnd()*.42),l=18+rnd()*70*rough;q.globalAlpha=.1+rnd()*.2;q.fillStyle=rnd()<.5?shadeOf(S.shade,-.3):shadeOf(S.rock,.35);q.fillRect(x0+o+p,y,1+rnd()*2.5,l)}
        for(let k=0;k<4;k++){q.globalAlpha=.16;q.fillStyle=shadeOf(S.rock,.4);q.fillRect(x0+o,HH-tall*(.56-k*.075)+rnd()*4,w,1.6)}}
      if(snow){q.globalAlpha=.75;q.fillStyle=shadeOf(S.rock,.62);for(let i=1;i<pts.length-1;i++){const [p,h]=pts[i];if(h>pts[i-1][1]&&h>=pts[i+1][1]&&h>.45){const s=size*24*h;q.beginPath();q.moveTo(X(p),Y(h));q.lineTo(X(p)-s,Y(h)+s*1.25);q.lineTo(X(p)-s*.45,Y(h)+s*.95);q.lineTo(X(p)-s*.1,Y(h)+s*1.6);q.lineTo(X(p)+s*.35,Y(h)+s);q.lineTo(X(p)+s*.8,Y(h)+s*1.2);q.fill()}}}
      q.restore()}}
  function hills(q,base,amp,color,seed,waves=[2,5,9]){const y=u=>base+waves.reduce((s,w,i)=>s+Math.sin(u*Math.PI*2*w+seed*(i+1))*amp/(i+1),0);const g=q.createLinearGradient(0,HH-base-amp*2,0,HH);g.addColorStop(0,color);g.addColorStop(1,shadeOf(color,-.45));q.fillStyle=g;q.beginPath();q.moveTo(0,HH);for(let i=0;i<=190;i++)q.lineTo(i*T/190,HH-y(i/190));q.lineTo(T,HH);q.fill();return u=>HH-y(((u/T)%1+1)%1)}
  const spruce=(q,x,y,s,c)=>{q.fillStyle=c;for(let k=0;k<4;k++){q.beginPath();q.moveTo(x,y-s+k*s*.18);q.lineTo(x-s*(.09+k*.05),y-s*.62+k*s*.19);q.lineTo(x+s*(.09+k*.05),y-s*.62+k*s*.19);q.fill()}q.fillRect(x-s*.03,y-s*.1,s*.06,s*.12)};
  function hut(q,x,y,s,wall,roof,light){q.fillStyle=wall;q.fillRect(x-s*.5,y-s*.42,s,s*.44);q.fillStyle=roof;q.beginPath();q.moveTo(x-s*.68,y-s*.36);q.lineTo(x,y-s*.78);q.lineTo(x+s*.68,y-s*.36);q.lineTo(x+s*.6,y-s*.3);q.lineTo(x,y-s*.68);q.lineTo(x-s*.6,y-s*.3);q.fill();q.beginPath();q.moveTo(x-s*.5,y-s*.36);q.lineTo(x,y-s*.68);q.lineTo(x+s*.5,y-s*.36);q.fillStyle=wall;q.fill();q.fillStyle=light||shadeOf(roof,-.5);q.fillRect(x-s*.3,y-s*.3,s*.16,s*.15);q.fillRect(x+s*.12,y-s*.3,s*.16,s*.15)}
  function church(q,x,y,s,wall,roof,light){q.fillStyle=wall;q.fillRect(x-s*.1,y-s,s*.22,s);q.fillRect(x,y-s*.42,s*.6,s*.42);q.fillStyle=roof;q.beginPath();q.moveTo(x-s*.15,y-s);q.lineTo(x+s*.01,y-s*1.75);q.lineTo(x+s*.17,y-s);q.fill();q.beginPath();q.moveTo(x+s*.05,y-s*.4);q.lineTo(x+s*.3,y-s*.68);q.lineTo(x+s*.68,y-s*.4);q.fill();q.fillStyle=light;q.fillRect(x-s*.03,y-s*.84,s*.08,s*.14)}
  // One stage of one level: a far, a middle and a near strip.
  function paint(place,i){
    const level=place%3,grim=place>2,S=LEVELS[place].stages[i],night=grim||level===1||(level===2&&i>2),lamp=grim?['#ff6a3a','#ff4a4a','#b8ff5a'][level]:'#ffd98a',far=strip(()=>{}),mid=strip(()=>{}),near=strip(()=>{}),f=far.getContext('2d'),m=mid.getContext('2d'),n=near.getContext('2d'),rnd=seeded(31+level*7);
    if(level===0){ // a summer pasture below the Schlern
      const pale={rock:shadeOf(S.rock,.12),shade:shadeOf(S.shade,.16)};
      mountain(f,RIDGE.rosengarten,1010,1,420,pale,{seed:8});mountain(f,RIDGE.langkofel,1420,1.08,470,pale,{seed:5});mountain(f,RIDGE.schlern,60,1.04,520,S,{seed:3});
      hills(m,96,14,shadeOf(S.near,-.32),1.2,[3,7,12]);for(let k=0;k<150;k++){const x=rnd()*T;spruce(m,x,HH-84-rnd()*22,16+rnd()*18,shadeOf(S.near,-.55-rnd()*.15))}
      const y=hills(m,62,17,shadeOf(S.near,.1),2.4,[2,3,7]);for(const x of [240,300,860,1320,1390,1720])hut(m,x,y(x)+3,30+rnd()*12,grim?'#2a1c22':'#7a5233',grim?'#140c12':'#4b3426',grim||i>3?lamp:0);
      const z=hills(n,34,16,S.near,4,[2,5,6]);n.strokeStyle=shadeOf('#7a5233',grim?-.75:i>3?-.4:0);n.lineWidth=3;for(let x=0;x<T;x+=36){const a=z(x);n.beginPath();n.moveTo(x,a+4);n.lineTo(x+(x%72?4:-3),a-17);n.stroke()}n.lineWidth=2;for(const d of [6,13]){n.beginPath();for(let x=0;x<=T;x+=18)x?n.lineTo(x,z(x)-d):n.moveTo(x,z(x)-d);n.stroke()}
      if(!grim)for(const [x,c] of [[180,'#8a5a3a'],[222,'#e9dfd0'],[980,'#8a5a3a'],[1500,'#5d4030'],[1546,'#e9dfd0']]){const a=z(x)+2;n.fillStyle=shadeOf(c,i>3?-.45:0);n.fillRect(x-14,a-20,28,13);n.fillRect(x-21,a-25,10,9);n.fillRect(x-12,a-8,4,9);n.fillRect(x+8,a-8,4,9)} // cows
      for(let k=0;k<(grim?0:170);k++){const x=rnd()*T;n.fillStyle=['#fff6d8','#ffd34f','#e07fc0','#8fb6ff'][k%4];n.globalAlpha=.85;n.fillRect(x,z(x)+3+rnd()*18,3,3)}n.globalAlpha=1}
    if(level===1){ // the mountains around Merano as a silhouette: Ifinger, Hochweisse, the hut on the saddle, Hohe Wilde; below them Pfelders
      const pale={rock:shadeOf(S.rock,.2),shade:shadeOf(S.shade,.2)};
      mountain(f,RIDGE.ifinger,-60,1.25,460,pale,{seed:4,snow:1});mountain(f,RIDGE.hochweisse,300,1.5,500,pale,{seed:6,snow:1});mountain(f,RIDGE.hochwilde,800,1.5,530,pale,{seed:9,snow:1});mountain(f,RIDGE.ifinger,1420,1.4,430,pale,{seed:12,snow:1});
      mountain(m,RIDGE.hochweisse,60,2.1,330,S,{seed:2});mountain(m,RIDGE.hochwilde,560,1.7,270,S,{seed:7});mountain(m,RIDGE.ifinger,1230,2.3,340,S,{seed:14});
      const hy=HH-112;m.fillStyle=S.shade;m.beginPath();m.moveTo(470,HH);m.lineTo(520,hy+22);m.lineTo(575,hy);m.lineTo(690,hy);m.lineTo(760,hy+30);m.lineTo(800,HH);m.fill(); // Eisjöchl with the Stettiner Hütte
      m.fillStyle=shadeOf(S.near,.05);m.fillRect(598,hy-26,70,27);m.beginPath();m.moveTo(590,hy-24);m.lineTo(606,hy-44);m.lineTo(660,hy-44);m.lineTo(676,hy-24);m.fill();m.fillStyle=lamp;for(let k=0;k<5;k++)m.fillRect(605+k*12,hy-18,6,7);m.fillStyle='#d9e0ee';m.fillRect(690,hy-34,2,35);m.fillStyle='#e3dccd';m.fillRect(692,hy-34,15,9);
      const y=hills(n,56,20,S.near,2.2,[2,3,5]);for(let k=0;k<95;k++){const x=rnd()*T;spruce(n,x,y(x)+5,24+rnd()*38,shadeOf(S.near,-.25))}
      const vx=1050;n.fillStyle=S.near;n.fillRect(vx-190,HH-52,430,60);for(const [d,s] of [[-150,34],[-104,28],[-62,36],[64,32],[110,38],[164,30]])hut(n,vx+d,HH-46,s,shadeOf(S.near,.16),shadeOf(S.near,-.35),lamp);church(n,vx+4,HH-46,52,shadeOf(S.near,.28),shadeOf(S.near,-.3),lamp)}
    if(level===2){ // the long wall of the Mendel above the lake, vineyards and the ruin of the Leuchtenburg
      mountain(f,RIDGE.mendel,0,T/1060,560,S,{seed:3,rough:1.3});f.fillStyle=shadeOf(S.shade,-.1);f.globalAlpha=.75;f.beginPath();f.moveTo(0,HH);for(let x=0;x<=T;x+=19)f.lineTo(x,HH-150-Math.sin(x*Math.PI*2/T*3)*18-Math.sin(x*Math.PI*2/T*11)*6);f.lineTo(T,HH);f.fill();f.globalAlpha=1; // forest below the walls
      f.fillStyle=S.shade;f.fillRect(300*T/1060-1,HH-.535*560-34,3,36);if(night){f.fillStyle=lamp;f.fillRect(490*T/1060,HH-.42*560-6,8,5);f.fillRect(505*T/1060,HH-.42*560-6,6,5)}
      const ly=HH-104;const w=m.createLinearGradient(0,ly,0,HH);w.addColorStop(0,S.sky[2]);w.addColorStop(.45,S.sky[1]);w.addColorStop(1,shadeOf(S.sky[0],-.2));m.fillStyle=w;m.globalAlpha=.94;m.fillRect(0,ly,T,104);m.globalAlpha=.3;m.save();m.translate(0,ly);m.scale(1,-.34);m.drawImage(far,0,-HH);m.restore(); // the lake mirrors the mountain
      m.fillStyle='#ffffff';for(let k=0;k<160;k++){m.globalAlpha=.06+rnd()*.2;m.fillRect(rnd()*T,ly+4+rnd()*78,14+rnd()*60,1.4)}m.globalAlpha=1;
      for(const x of [380,1180,1240]){m.fillStyle='#fff7e6';m.beginPath();m.moveTo(x,ly+34);m.lineTo(x,ly-2);m.lineTo(x+17,ly+32);m.fill();m.fillStyle=S.near;m.fillRect(x-9,ly+34,30,4)} // sails
      m.fillStyle=shadeOf(S.shade,-.12);m.beginPath();m.moveTo(560,ly+8);m.quadraticCurveTo(720,ly-118,880,ly+8);m.fill();m.fillStyle=shadeOf(S.rock,.12);m.fillRect(690,ly-84,16,34);m.fillRect(706,ly-72,30,22);m.fillRect(736,ly-92,12,42);m.clearRect(711,ly-66,5,8);if(night){m.fillStyle=lamp;m.fillRect(694,ly-72,5,6);m.fillRect(739,ly-80,4,6)} // the ruin
      const y=hills(n,40,14,S.near,1.4,[2,3,5]);n.lineWidth=2;for(let x=0;x<T;x+=26){const a=y(x);n.strokeStyle=shadeOf('#6a4a30',night?-.5:-.1);n.beginPath();n.moveTo(x,a+6);n.lineTo(x,a-20);n.stroke();n.fillStyle=shadeOf(S.near,x%52?.16:-.12);n.beginPath();n.ellipse(x+3,a-17,13,8,0,0,7);n.fill();n.fillStyle=night?'#4a3560':'#7a3f78';for(let k=0;k<4;k++)n.fillRect(x-5+(k%3)*5,a-11+(k>2?4:0),4,4)} // vines with grapes
      for(const x of [330,352,1010,1620,1644]){n.fillStyle=shadeOf(S.near,-.5);n.beginPath();n.ellipse(x,y(x)-34,8,40,0,0,7);n.fill()}church(n,1330,y(1330)+4,44,night?shadeOf(S.near,.3):'#efe2c8',shadeOf('#8a4a34',night?-.5:0),lamp);for(const x of [1270,1400,1444])hut(n,x,y(x)+4,34,night?shadeOf(S.near,.2):'#e8d6b4',shadeOf('#8a4a34',night?-.5:0),night?lamp:0)}
    if(grim){ // bare trees reach over everything, and crows sit in them
      const bough=(q,x,y,len,a,w)=>{if(len<7)return;const X=x+Math.cos(a)*len,Y=y+Math.sin(a)*len;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke();for(const d of [-.55-rnd()*.3,.35+rnd()*.4])bough(q,X,Y,len*(.62+rnd()*.12),a+d,Math.max(1,w*.62))};
      n.strokeStyle=n.fillStyle='#07060a';n.lineCap='round';for(let k=0;k<6;k++){const x=130+k*310+rnd()*120,s=34+rnd()*18;bough(n,x,HH-18,s,-Math.PI/2+(rnd()-.5)*.4,7);if(k%2)for(const d of [-16,14]){n.fillRect(x+d,HH-s-38,9,5);n.fillRect(x+d+7,HH-s-41,5,5)}}}
    return[far,mid,near]}
  let cache={},held=-1;const scenery=(l,i)=>{if(l!==held){cache={};held=l}return cache[i]||(cache[i]=paint(l,i))}; // only one level is kept in memory

  // ---------- animals ----------
  const put=(x,rows,ox,oy,map)=>rows.forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=map[ch]||'#f0f';x.fillRect(ox+i,oy+y,1,1)}}));
  const pic=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
  const BEAST=['..o...o...................','.oFo.oFo..................','.oFFoFFo............ooo...','.oFFFFFo...........oFFFo..','oFeFFFFFo.........oFFFFFo.','oFFFFFFFo........oFFFFFWWo','nWWFFFFFoooooooooFFFFFWWWo','.oWWFFFFFFFFFFFFFFFFFWWWo.','..ooFFFFFFFFFFFFFFFFoooo..','....oWFFFFFFFFFFFFFo......','....oWWFFFFFFFFFFFFo......','....oWWFFFFFFFFFFFFo......'];
  const LEGS=[['.....obbobbooobbobbo......','.....obbobbo.obbobbo......','.....ooooooo.ooooooo......'],['....obbo.obbobbo.obbo.....','...obbo...ooobbo..obbo....','...ooo......ooo....ooo....']];
  const beast=map=>LEGS.map(l=>pic(26,15,x=>put(x,[...BEAST,...l],0,0,map)));
  const FOX=beast({o:'#3a1c0c',F:'#ee7f2d',W:'#fff1dc',e:'#1a0d06',n:'#1a0d06',b:'#5a2c14'}),WOLF=beast({o:'#191c26',F:'#8d96a8',W:'#e6ebf2',e:'#ffd34f',n:'#0c0e14',b:'#4c5365'});
  const BIRD=['..oooo....................','.oYYYYo...................','oYeYYYYooooooo............','yyYYYYBBBBBBBBoooo........','.yoYYBBBBBBBBBBBBBooooo...','..ooBBBBBBBBBBBBBBTTTTTo..','....ooBBBBBBBBBBoTTTTTTTo.','......oyyoooooyyoooooooo..','.......y.y...y.y..........'];
  const EAGLE=[-1.15,-.45,.35,.85].map(f=>pic(30,36,x=>{put(x,BIRD,2,14,{o:'#2a170b',Y:'#e3b05a',B:'#6e4322',T:'#f0e4cc',y:'#f5c542',e:'#1a0d06'});
    for(let i=0;i<14;i++){const h=8-i*.32,px=10+i*.75,py=17+f*i;x.fillStyle='#2a170b';x.fillRect(Math.round(px)-1,Math.round(py)-1,3,Math.round(h)+2);x.fillStyle=i>9?'#3c2412':i%3?'#7d4e28':'#99653a';x.fillRect(Math.round(px),Math.round(py),2,Math.round(h))}}));
  const HEAD=['.....ooooooo........','....oKKKKKKKo.......','...oKLKKKKKKKoo.....','...oKKeKKKKKDDDo....','.ooKKKKKKKKKDDDo....','oNNLKKKKKKKKDDDo....','oNKKKKKKKKKKDDo.....','.oKKKKKKKKKKKo......','..oootKKKKKKKo......'];
  const SIT=['.....oRRRRRRRRo...........','.....oRRyRRRRRoo..........','.....oWWKKKKKKKKoo........','....oWWWKKKKKKKLKKo.......','....oWWWWKKKKKKKLKKo......','....oWWWWKKKKKKKKLKKo.....','....oWWWKKKKKKKKKKKKo.....','.....oWWKKKKKKKKKKKKKo....','.....oKKKKKKKKKKKKKLKo....','.....oKKKoKKKKKKKKKKLo....','.....oKKKooKKKKKKKKKKo....','.....oKKo.oKKKKKKKKKKKo...','.....oKKo.oKKKKKKKKKKKo...','....oKKKo.oKKKKKKKKKKo....','....oKKKooKKKKKKKKKKKo....','....ooooo.oooooooooooo....'];
  const STAND=['.....oRRRRRRRooooooooooo......','.....oRRyRRRRKKLLLLLLKKKoo....','.....oWWKKKKKKKKKKKKKKKKKKo...','.....oWWWKKKKKKKKKKKKKKKKKKo..','.....oWWWKKKKKKKKKKKKKKKKKKo..','......oWWKKKKKKKKKKKKKKKKKKo..','......oKKKKKKKKKKKKKKKKKKKo...','......oKKKKKooooooooKKKKKKo...','......oKKoKKo......oKKoKKKo...','......oKKoKKo......oKKooKKo...','......oKKoKKo......oKKo.oKKo..','......oKKoKKo......oKKo.oKKo..','.....oKKKoKKKo....oKKKooKKKo..','.....ooooooooo....oooooooooo..'];
  const COAT={o:'#59606f',K:'#15161c',L:'#3b3f4d',D:'#0a0b0f',N:'#050506',e:'#e8a14a',W:'#f7f4ec',R:'#d6303a',y:'#ffd34f',t:'#e88a94'};
  // The black dog who waits below the flag: he sits, then he jumps up and wags his tail.
  function dog(sit,wag,mouth){return pic(40,34,x=>{const c={...COAT,t:mouth?'#f0808c':'#59606f'},a=sit?-.25+wag*.35:-1.05+wag*.65,tx=sit?20:23,ty=sit?29:20;
    for(let i=0;i<11;i++){const px=tx+Math.cos(a)*i,py=ty+Math.sin(a)*i;x.fillStyle=c.o;x.fillRect(Math.round(px)-1,Math.round(py)-1,4,4)}for(let i=0;i<11;i++){const px=tx+Math.cos(a)*i,py=ty+Math.sin(a)*i;x.fillStyle=c.K;x.fillRect(Math.round(px),Math.round(py),2,2)}
    put(x,HEAD,0,sit?7:9,c);put(x,sit?SIT:STAND,0,sit?16:18,c)})}
  const DOG={sit:[-1,1].map(w=>dog(true,w*.4,false)),up:[-1,0,1,0].map(w=>dog(false,w,true))};
  // Lando himself never changes. What he wears is put on top of him; his picture gets some room above the head for hats.
  const EDEL=pic(9,9,x=>{x.fillStyle='#fffdf4';for(const [a,b] of [[4,0],[4,1],[4,2],[4,6],[4,7],[4,8],[0,4],[1,4],[2,4],[6,4],[7,4],[8,4],[1,1],[2,2],[6,2],[7,1],[1,7],[2,6],[6,6],[7,7],[3,1],[5,7],[1,5],[7,3]])x.fillRect(a,b,1,1);x.fillStyle='#d9e6cf';for(const [a,b] of [[3,2],[5,2],[2,3],[6,3],[2,5],[6,5],[3,6],[5,6]])x.fillRect(a,b,1,1);x.fillStyle='#ffd34f';x.fillRect(3,3,3,3);x.fillStyle='#c9963c';x.fillRect(4,4,1,1)});
  const DRESS={
    scarf(r,h,n,sit,w){for(let i=0;i<6;i++)r(3+i*2,n-1,2,4,i%2?'#f4f0e4':'#3f7fc4');r(3,n+3,12,1,'#1c3c6b');for(let i=0;i<4;i++)r(12+w,n+3+i*2,3,2,i%2?'#f4f0e4':'#3f7fc4');r(12+w,n+11,1,1,'#f4f0e4');r(14+w,n+11,1,1,'#f4f0e4')},
    shades(r,h){r(2,h+2,14,1,'#ff5f8f');r(3,h+2,6,4,'#ff5f8f');r(4,h+3,4,2,'#0d0e14');r(4,h+3,2,1,'#7fd4ff');r(7,h+4,1,1,'#7fd4ff')},
    apron(r,h,n,sit){r(5,n+1,9,1,'#16295c');r(4,n+2,7,sit?9:5,'#16295c');r(5,n+2,5,sit?8:4,'#2f5fc0');r(6,n+3,1,1,'#fff');r(8,n+3,1,1,'#fff');r(6,n+4,3,1,'#e8453c');r(7,n+5,1,1,'#e8453c')},
    wreath(r,h){r(4,h,10,2,'#2f7a3a');[['#fffdf4',3,-1],['#ff8fb8',6,-2],['#ffd34f',8,-3],['#7fb4ff',10,-2],['#fffdf4',12,-1]].forEach(([c,a,b])=>{r(a,h+b,3,3,c);r(a+1,h+b+1,1,1,c==='#ffd34f'?'#e8453c':'#ffb52e')});r(14,h+2,1,3,'#ff5f8f')},
    hat(r,h){r(2,h,13,2,'#1c2f1a');r(3,h,11,1,'#4b7f45');r(4,h-5,9,5,'#1c2f1a');r(5,h-4,7,4,'#4b7f45');r(5,h-4,3,1,'#6fa866');r(5,h-1,7,1,'#ffd27a');r(12,h-9,1,8,'#f6f1e6');r(13,h-10,1,7,'#ff8a4a')},
    barrel(r,h,n){r(0,n+1,9,7,'#16171f');r(1,n+2,7,5,'#9a6236');r(1,n+3,7,1,'#c98a4a');r(2,n+1,1,7,'#d9dde6');r(6,n+1,1,7,'#d9dde6');r(3,n+3,3,3,'#fff');r(4,n+3,1,3,'#e8453c');r(3,n+4,3,1,'#e8453c')},
    cape(r,h,n,sit,w){if(sit)for(let i=0;i<13;i++)r(12+i*.55,n+i,5+i*.45,1,i%4===3?'#ffd27a':i%2?'#7a4fd8':'#8f66ec');else for(let i=0;i<8;i++)r(11,n+i-1,17-Math.abs(i-3)*.8,1,i%4===3?'#ffd27a':i%2?'#7a4fd8':'#8f66ec');r(9,n,4,2,'#ffd27a')},
    bell(r,h,n,sit,w){r(3,n,12,2,'#8a2f2f');r(5,n,1,1,'#ffd27a');r(8,n,1,1,'#ffd27a');r(11,n,1,1,'#ffd27a');r(4+w,n+2,7,6,'#7d5312');r(5+w,n+2,5,5,'#ffc94a');r(5+w,n+2,1,4,'#fff3c0');r(4+w,n+7,7,1,'#c98a22');r(7-w,n+8,2,2,'#5a3a10')},
    sausage(r,h,n,sit,w){for(let i=0;i<5;i++){const y=n+[0,2,3,2,0][i];r(1+i*3,y,4,3,'#5a1c18');r(2+i*3,y,2,2,'#b8402f');r(2+i*3,y,1,1,'#ff9a7a')}},
    goggles(r,h){r(2,h+1,15,1,'#20242f');r(3,h+1,8,5,'#20242f');r(4,h+2,6,3,'#ff8a2a');r(4,h+2,3,1,'#ffe27a');r(8,h+4,2,1,'#c93f78')},
    pack(r,h,n,sit){const y=sit?n+2:n-3,a=sit?14:15;r(a-1,y-1,10,9,'#3a1c14');r(a,y,8,7,'#d6453a');r(a,y,8,2,'#ff7a5c');r(a+2,y+3,4,3,'#a82a2a');r(a,y-3,8,2,'#3f7fc4');r(a+1,y-3,1,2,'#9ccbe8');r(a+5,y-3,1,2,'#9ccbe8');r(5,n,3,1,'#3a1c14')},
    loden(r,h,n,sit){const w=sit?9:15,H=sit?8:6;r(5,n+1,w,H,'#39443c');r(5,n+1,w,1,'#c93f3a');r(6,n+2,w-1,H-2,'#6f7d72');r(9,n+2,1,H-1,'#c93f3a');for(const y of [3,5])r(8,n+y,1,1,'#f2cd7c');r(5,n+H,w,1,'#2f6b4a')},
    horns(r,h){for(const [a,s] of [[5,-1],[12,1]]){r(a,h-3,3,4,'#3a2a20');r(a+1,h-3,1,4,'#c9b48d');r(a+s,h-6,3,3,'#3a2a20');r(a+s+1,h-6,1,3,'#e9dcc4');r(a+s*2+1,h-8,1,3,'#fff6dc')}r(5,h,9,1,'#d6303a')},
    crown(r,h){r(4,h-2,10,3,'#8a5a18');r(5,h-2,8,2,'#ffd34f');for(const a of [4,8,12]){r(a,h-6,2,5,'#8a5a18');r(a,h-5,2,4,'#ffd34f');r(a,h-6,1,1,'#fff6dc')}r(6,h-1,1,1,'#ff5f8f');r(8,h-1,2,1,'#7fe3d6');r(11,h-1,1,1,'#ff5f8f')}};
  const ROOM=12,closet={};
  const dress=id=>closet[id]||(closet[id]=Object.fromEntries([['sit',true],['up',false]].map(([key,sit])=>[key,DOG[key].map((d,i)=>pic(40,34+ROOM,x=>{x.drawImage(d,0,ROOM);DRESS[id]?.((a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(w)),h)},(sit?7:9)+ROOM,(sit?16:18)+ROOM,sit,i%2)}))])));
  const only=id=>closet['only '+id]||(closet['only '+id]=pic(40,34+ROOM,x=>DRESS[id]((a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(w)),h)},7+ROOM,16+ROOM,true,0)));
  return{day,dress,only,EDEL,LEVELS,WAYS,END,JUMP,AIR,STEP,T,HH,RIDGE,scenery,count,FOX,WOLF,EAGLE,DOG,pic,put}})();
