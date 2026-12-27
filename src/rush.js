// SouthRush: the clown runs through three levels of South Tyrol. Every obstacle sits on the beat.
// Jump (again in the air: double jump), strike, and one treasure per level. Distances along the way are counted in beats of the song.
const RUSH=(()=>{
  const $=id=>document.getElementById(id),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {LEVELS,WAYS,END,JUMP,AIR}=WORLD,PXB=330,V0=4*JUMP/AIR,G=8*JUMP/AIR/AIR,SLOW=.68,SIGHT=3.6,ROSE=32;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),stageAt=b=>clamp(Math.floor(b/32),0,4);

  // ---------- one run: rules only, no drawing, so it can also be checked without a screen ----------
  function ground(r,b){for(const s of r.way.segs)if(b>=s.a&&b<s.b)return s.h;for(const g of r.bridges)if(b>=g.a&&b<g.b)return g.h;return null}
  // The weapon grows with every energy orb, through all levels of a run: it reaches further, and every few beats one blow takes several dangers with it.
  const STEPS=[2,5,9,14,19],power=r=>STEPS.filter(n=>r.orbs>=n).length;
  const ARM={mage:{name:'STAFF',up:'BIGGER BLAST',far:p=>.4+.24*p,takes:['spikes','foes','air']},barbarian:{name:'AXES',up:'WIDER SWING',far:p=>.5+.26*p,takes:['spikes','foes']},
    hunter:{name:'CROSSBOW',up:'PIERCING BOLT',far:p=>.6+.4*p,takes:['foes','air']},clown:{name:'HAMMER',up:'BOUNCING BLOW',far:p=>.5+.3*p,takes:['spikes','foes','air']}};
  function newRun(kind,{practice=false,demo=false,from=-4,level=0}={}){
    const r={kind,practice,demo,orbs:practice||demo?[0,5,12][level]:0,score:0,combo:0,best:0,perfect:0,hits:0,total:0,shield:false,items:[],energy:0,dead:null,events:[],levels:0};enter(r,level,from);return r}
  function enter(r,level,from=-4){ // a new level: points, combo, shield and treasures stay
    Object.assign(r,{level,way:WAYS[level],spb:60/SOUND.BPMS[level],b:from,v:0,floor:true,jumps:0,safe:-9,over:-9,struck:-9,want:-9,slowTo:0,rose:-9,auto:-9,ready:-9,lit:Math.max(0,from)+8,won:false,at:0,bridges:[],done:new Set(),got:new Set(),loose:new Set(),hitAt:undefined,squash:undefined,acts:{},left:false,heart:0,next:null});
    r.y=r.last=ground(r,from)||0;r.total+=r.way.notes.length;if(r.kind==='clown')r.shield=true}
  const mult=r=>Math.min(8,1+Math.floor(r.combo/8)),twice=r=>r.over>r.b||r.rose>r.b;
  // The torch: 1 is bright, 0 is almost burned down. Every energy orb lights it again.
  // How fast it burns down depends on the class: the gem on the mage's staff gives some light too.
  const light=r=>r.rose>r.b?1:clamp(1-(r.b-r.lit)*HERO.KIT[r.kind].dusk/LEVELS[r.level].fade);
  const say=(r,type,data={})=>r.events.push({type,b:r.b,y:r.y,...data});
  function slip(r){if(!r.combo)return;const was=mult(r);r.combo=r.kind==='barbarian'?Math.floor(r.combo/2):0;r.energy=Math.max(0,r.energy-.3);say(r,'slip',{was})}
  function rate(r,n,b){
    if(r.done.has(n.i))return;const off=Math.abs(b-n.t)*r.spb,g=off<.05?3:off<.095?2:1;r.done.add(n.i);r.hits++;if(g===3)r.perfect++;
    const was=mult(r);r.combo++;r.best=Math.max(r.best,r.combo);const pts=[0,100,200,300][g]*mult(r)*(twice(r)?2:1);r.score+=pts;
    if(r.over<=r.b){r.energy+=[0,.012,.02,.03][g];if(r.energy>=1){r.energy=0;r.over=r.b+16;say(r,'overdrive')}}
    say(r,'note',{g,pts,n});if(mult(r)>was)say(r,'mult',{m:mult(r)})}
  function hurt(r,why){
    if(r.dead)return false;const free=r.safe>r.b||r.rose>r.b;
    if(!free){
      if(r.shield){r.shield=false;r.combo=0;r.energy=0;r.safe=r.b+2.5;say(r,'saved')}
      else{const i=r.items.findIndex(k=>ITEMS.LIST[k].kind==='save');
        if(i>=0){const id=r.items.splice(i,1)[0];r.safe=r.b+4;say(r,'saved',{id})}
        else if(r.practice){r.combo=0;r.energy=0;r.safe=r.b+2.5;say(r,'bump')}
        else{r.dead=why;say(r,'die',{why});return true}}}
    if(why==='fall'){r.y=Math.max(r.last||0,ground(r,r.b+1)||0)+8;r.v=V0*1.2;r.floor=false;r.jumps=1}
    if(why==='wall')up(r);
    return false}
  const up=r=>{r.y=ground(r,r.b+.05)??r.y;r.last=r.y;r.v=0;r.floor=true;r.jumps=0};
  function jump(r){
    if(r.dead||r.won)return;
    if(!r.floor&&r.jumps>=2){r.want=r.b;return} // pressed a moment too early: he jumps as soon as he lands
    const air=!r.floor;if(air&&r.jumps===0)r.jumps=1;r.jumps++;r.floor=false;r.v=V0;r.want=-9;
    const n=r.way.notes.find(n=>n.kind==='jump'&&!r.done.has(n.i)&&!r.loose.has(n.i)&&Math.abs(n.t-r.b)<.3);say(r,'jump',{two:air});if(n)rate(r,n,r.b)}
  function smash(r,o){r.got.add(o);const lamp=o.y!==undefined&&!o.eagle;if(o.eagle)r.score+=500*mult(r);say(r,'smash',{o,lamp});if(lamp){const was=power(r);r.score+=300*mult(r);r.lit=r.b+6;r.orbs++;if(power(r)>was)say(r,'power',{p:power(r)})}}
  // A mighty blow also takes the next dangers. Their notes count as hit, so nobody loses the combo.
  function chain(r,from,p){
    const A=ARM[r.kind],to=from.b+A.far(p),got=A.takes.flatMap(k=>r.way[k]).filter(o=>o.b>r.b&&o.b<=to&&o.b!==from.b&&!r.got.has(o)&&!r.done.has(o.n.i)&&!r.loose.has(o.n.i)&&!o.keep&&(o.y===undefined||o.eagle)).sort((a,b)=>a.b-b.b).slice(0,1+(p>2)+(p>4));
    if(!got.length)return;r.ready=r.b+4.4-.5*p;const was=mult(r);
    for(const o of got){r.got.add(o);for(const n of o.eagle?[r.way.notes[o.n.i-1],o.n]:[o.n])if(!r.done.has(n.i)&&!r.loose.has(n.i)){r.done.add(n.i);r.hits++;r.perfect++;r.combo++;r.score+=400*mult(r)*(twice(r)?2:1);if(r.over<=r.b)r.energy=Math.min(.99,r.energy+.03)}say(r,'blast',{o,from});from=o}
    r.best=Math.max(r.best,r.combo);if(mult(r)>was)say(r,'mult',{m:mult(r)})}
  function strike(r){
    if(r.dead||r.won||r.b-r.struck<.24)return;r.struck=r.b;const p=power(r),early=(r.kind==='hunter'?.62:.3)+.04*p;
    const near=o=>{const d=o.n.t-r.b;return!r.got.has(o)&&d<early&&d>-.24};
    const o=r.way.air.find(o=>near(o)&&Math.abs(r.y+40-o.y)<105+12*p)||r.way.foes.find(near);
    say(r,'strike',{o,p});if(!o)return;smash(r,o);rate(r,o.n,r.b);if(p&&r.b>=r.ready)chain(r,o,p)}
  const bridge=(r,a,z)=>{for(const g of r.way.gaps)if(g.b>a&&g.a<z&&!r.bridges.includes(g))r.bridges.push(g)};
  function use(r){ // the treasure in the bag; the ones that save work by themselves
    if(r.dead||r.won||r.b<0)return;const i=r.items.findIndex(k=>ITEMS.LIST[k].kind!=='save');if(i<0){say(r,'nothing',{auto:r.items.length>0});return}
    const id=r.items.splice(i,1)[0],kind=ITEMS.LIST[id].kind,b=r.b;say(r,'item',{id,kind});
    if(kind==='slow')r.slowTo=b+7*SLOW/r.spb;
    if(kind==='rose'){r.rose=b+ROSE;bridge(r,b-1.5,r.rose)}
    if(kind==='clear'){const to=b+SIGHT,here=o=>o.b>b-.5&&o.b<to&&!r.got.has(o);r.auto=to;r.safe=Math.max(r.safe,b+.7);bridge(r,b-1.5,to);
      const keep=new Set(r.way.air.filter(o=>!o.eagle).flatMap(o=>[o.n.i,o.n.i-1]));
      for(const n of r.way.notes)if(n.t>b-.35&&n.t<to-.3&&!r.done.has(n.i)&&!keep.has(n.i))r.loose.add(n.i);
      for(const o of [...r.way.spikes,...r.way.foes,...r.way.air.filter(o=>o.eagle)])if(here(o)){r.got.add(o);r.score+=100*mult(r);say(r,'gone',{o})}}}
  function step(r,dt){
    if(r.dead||r.won)return;r.b+=dt;const b=r.b,way=r.way,magic=r.rose>b;
    if(r.slowTo&&b>=r.slowTo){r.slowTo=0;say(r,'slowEnd')}
    if(r.rose>0&&!magic){r.rose=-9;r.safe=b+1.5;r.lit=b+4;say(r,'roseEnd')}
    r.score+=dt*50;
    const gh=Math.max(ground(r,b-.05)??-1e9,ground(r,b+.05)??-1e9);
    if(gh>r.y+20&&gh>-1e8){if(ground(r,b-.05)!==null||r.y>(r.last||0)-70){if(magic||r.auto>b)up(r);else if(hurt(r,'wall'))return}}
    if(r.floor){if(gh<r.y-1){r.floor=false;r.jumps=0;r.v=0}else r.last=gh}
    if(!r.floor){r.v-=G*dt;const was=r.y;r.y+=r.v*dt;
      if(r.v<=0&&r.y<=gh&&was>=gh-22){r.y=gh;r.v=0;r.floor=true;r.jumps=0;r.last=gh;say(r,'land');if(b-r.want<.2)jump(r)}
      if(r.y<(r.last||0)-230&&hurt(r,'fall'))return}
    const hit=(o,why)=>{if(magic){r.got.add(o);r.score+=100*mult(r);say(r,'gone',{o});return false}if(r.safe>b){if(why!=='spike')r.got.add(o);return false}if(hurt(r,why))return true;r.got.add(o);return false};
    for(const s of way.spikes){const d=(s.b-b)*PXB;if(d>120)break;if(!r.got.has(s)&&Math.abs(d)<s.w/2+13&&r.y<s.h+40&&r.y>s.h-30&&hit(s,'spike'))return}
    for(const o of way.foes){const d=(o.b-b)*PXB;if(d>120)break;if(!r.got.has(o)&&Math.abs(d)<36&&r.y<o.h+50&&hit(o,o.wolf?'wolf':'fox'))return}
    for(const o of way.air){const d=(o.b-b)*PXB;if(d>120)break;if(o.eagle&&!r.got.has(o)&&Math.abs(d)<34&&r.y>o.y-90&&r.y<o.y+34&&hit(o,'eagle'))return}
    for(const s of way.shields)if(!r.got.has(s)&&Math.abs((s.b-b)*PXB)<44&&Math.abs(r.y+44-s.y)<74){r.got.add(s);if(r.shield)r.score+=2000;r.shield=true;say(r,'shield')}
    for(const s of way.shards){if(s.b>b+.3)break;if(!r.got.has(s)&&Math.abs((s.b-b)*PXB)<(magic?60:34)&&Math.abs(r.y+42-s.y)<(magic?320:62)){r.got.add(s);r.score+=20*mult(r);say(r,'shard',{o:s})}}
    for(const n of way.notes){if(n.t>b)break;if(r.done.has(n.i)||r.loose.has(n.i)||n.t<b-1)continue;
      if(magic){rate(r,n,n.t);if(n.kind==='strike'){const o=way.foes.find(o=>o.n===n)||way.air.find(o=>o.n===n);if(o&&!r.got.has(o))smash(r,o)}}
      else if(n.t<b-.3){r.loose.add(n.i);slip(r)}}
    if(b>=END){r.won=true;r.levels++;r.score+=10000*(r.level+1)+(r.level===2&&r.shield?10000:0);say(r,'win')}}
  function advance(r,to){let left=Math.min(1.5,to-r.b);while(left>1e-6&&!r.dead&&!r.won){const d=Math.min(1/60,left);if(r.demo)pilot(r,d);step(r,d);left-=d}}
  // Plays by itself: behind the menu, and to check that every way can be done (shift: seconds too early or too late).
  function pilot(r,d,shift=0){const N=r.way.notes;while(r.at<N.length&&N[r.at].t+shift/r.spb<=r.b+d/2){const n=N[r.at++];if(n.t<r.b-1||r.loose.has(n.i)||r.done.has(n.i))continue;n.kind==='jump'?jump(r):strike(r)}}
  function check(kind,level=0,shift=0,jitter=0,items=[],useAt=-1,orbs=0){const r=newRun(kind,{level});r.orbs=orbs;r.shield=false;r.items=[...items];let k=7;const rnd=()=>(k=(k*16807)%2147483647)/2147483647*2-1;let off=shift+rnd()*jitter,last=0,dark=1;
    while(!r.dead&&!r.won){if(r.at!==last){last=r.at;off=shift+rnd()*jitter}if(useAt>=0&&r.b>=useAt){use(r);useAt=-1}pilot(r,1/60,off);step(r,1/60);dark=Math.min(dark,light(r));r.events.length=0}
    return{kind,level:level+1,end:r.won?'done':r.dead+' at bar '+(r.b/4).toFixed(2),score:Math.round(r.score),best:r.best,perfect:r.perfect,hits:r.hits,notes:r.way.notes.length,orbs:r.orbs,darkest:+dark.toFixed(2)}}

  // ---------- the picture ----------
  const cv=$('view'),x=cv.getContext('2d');let W=1280,H=720,GY=520,playGY=520,PX=340,scale=1,dpr=1;
  let run=null,mode='menu',camY=0,shake=0,slow=1,t=0,last=0,bits=[],rings=[],calls=[],floats=[],bolts=[],trail=[],snow=[],storms=[],hearts=[],pulse=0,shownScore=0,heat=0,torch=1,flare=0,wonAt=0,shieldAt=0,zoom=1,playPX=340,seed=0,rich=true,busyFor=0,beatNow=0;
  const mixHex=(a,b,k)=>{const p=h=>h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):h.match(/\d+/g).map(Number),A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')+')'};
  const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${clamp(a).toFixed(3)})`};
  const glows={};const glow=c=>glows[c]||(glows[c]=(()=>{const g=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(c,.85));r.addColorStop(.35,rgba(c,.3));r.addColorStop(1,rgba(c,0));q.fillStyle=r;q.fillRect(0,0,64,64);return g})());
  const shine=(c,px,py,r,a=1)=>{if(r<=0||a<=0)return;x.save();x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.drawImage(glow(c),px-r,py-r,r*2,r*2);x.restore()};
  // In the menu the camera stands close to him on the right; when the run begins it swings back.
  const viewPX=()=>mode==='menu'?Math.round(W*.68):mode==='over'?-320:playPX,viewGY=()=>mode==='menu'?Math.round(H*.53):playGY; // below him there is room for the choice of heroes
  function resize(){dpr=Math.min(1.75,devicePixelRatio||1);const cw=innerWidth,ch=innerHeight;scale=Math.min(ch/720,cw/860);W=cw/scale;H=ch/scale;playGY=Math.round(H*.735);GY=viewGY();playPX=Math.round(Math.min(W*.27,360));PX=viewPX();cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}
  const sx=b=>PX+(b-(run?run.b:0))*PXB,sy=y=>GY-(y-camY);
  const sprite=(c,px,py,z,ax=c.width/2,ay=c.height,rot=0)=>{x.save();x.imageSmoothingEnabled=false;x.translate(px,py);if(rot)x.rotate(rot);x.drawImage(c,-ax*z,-ay*z,c.width*z,c.height*z);x.restore()};

  function voxels(px,py,cols,n,power=1){if(calm())n=Math.min(n,10);for(let i=0;i<n&&bits.length<620;i++){const a=Math.random()*6.283,v=(80+Math.random()*420)*power;bits.push({x:px+(Math.random()-.5)*26,y:py+(Math.random()-.5)*34,vx:Math.cos(a)*v+60,vy:Math.sin(a)*v-190*power,s:4+Math.random()*9,c:cols[i%cols.length],life:.7+Math.random()*.7})}}
  const ring=(px,py,c,r=130)=>rings.push({x:px,y:py,c,r,life:1});
  const call=(text,sub,c='#ffd27a',size=70)=>{calls=calls.filter(q=>t-q.born>.25).slice(-1);calls.push({text,sub,c,size,born:t})};
  const float=(text,c,px,py,size=20)=>floats.push({text,c,x:px,y:py,size,born:t});
  const NAMES=['','GOOD','GREAT','PERFECT'],TINT=['','#aeb6c4','#8fe8d6','#ffe2a0'],RAINBOW=['#ff8fb8','#ffd27a','#8fe08a','#7fe3d6','#a18cf0'];
  // What happened in the rules becomes picture and sound here.
  function show(e){
    const quiet=run.demo,px=PX,py=sy(e.y),K=HERO.KIT[run.kind],S=SOUND.sfx;
    if(e.type==='jump'){if(!quiet)S.jump(e.two);voxels(px-8,py,['#ffffff','#cfd8e8'],e.two?10:5,.35);if(e.two)ring(px,py,'#a9e8ff',70)}
    if(e.type==='land'){if(!quiet)S.land();voxels(px,py,['#cfd8e8','#8f9db8'],4,.28);run.squash=t}
    if(e.type==='strike'){if(!quiet)S[run.kind]();run.hitAt=t;const o=e.o;bolts.push({kind:run.kind,p:e.p,born:t,hit:!!o,b:o?o.b:run.b+(run.kind==='hunter'?1.4:.6),y:o?(o.y??o.h+30):e.y+40,y0:e.y+42})}
    if(e.type==='smash'){const o=e.o,ox=sx(o.b),oy=sy(o.y??o.h+30),P=1+.12*power(run),cols=e.lamp?['#ffe2a0','#c79bff','#ffffff']:o.eagle?['#6e4322','#f0e4cc','#e3b05a','#99653a']:o.wolf?['#8d96a8','#e6ebf2','#4c5365','#ffd34f']:['#ee7f2d','#fff1dc','#ffb347','#5a2c14'];
      if(!quiet){S.smash();if(e.lamp){S.lantern();if(Math.random()<.2)SOUND.yodel(2)}if(o.eagle)S.eagle()}voxels(ox,oy,[...cols,K.spark[0]],e.lamp?40:32,1.15);ring(ox,oy,e.lamp?'#c79bff':K.spark[0],(e.lamp?190:150)*P);ring(ox,oy,'#ffffff',80);shake=Math.max(shake,o.eagle?9:6);
      if(e.lamp){flare=1;ring(px,py-40,'#ffd27a',620);float('POWER!','#e6d0ff',ox,oy-34,26)}if(o.eagle)float('GOLDEN EAGLE','#f0d9a0',ox,oy-44,22)}
    if(e.type==='blast'){const o=e.o,f=e.from,h=q=>q.y??q.h+26,c=[...K.spark,'#ffffff'];bolts.push({link:true,born:t,b0:f.b,y0:h(f),b:o.b,y:h(o),c:K.spark[0]});voxels(sx(o.b),sy(h(o)),c,30,1.2);ring(sx(o.b),sy(h(o)),K.spark[0],170);if(!quiet)S.smash();shake=Math.max(shake,9)}
    if(e.type==='gone'){const o=e.o;voxels(sx(o.b),sy(o.y??o.h+26),[...K.spark,'#ffffff'],14,.9);ring(sx(o.b),sy(o.y??o.h+26),K.spark[0],90)}
    if(e.type==='note'){if(!quiet)S.note(Math.floor(e.b/4),e.g);if(!quiet)floats=floats.filter(f=>!f.rate);floats.push({text:NAMES[e.g],c:TINT[e.g],x:px,y:GY+72,size:e.g===3?30:24,born:t,rate:true});if(quiet)floats=[]; // below the lane, so it never covers the clown
      pulse=1;if(e.g===3)ring(px,py-38,'#ffe2a0',85)}
    if(quiet)return;
    if(e.type==='mult'){S.up(e.m);const yo=e.m>2&&Math.random()<.4?Math.floor(Math.random()*3):-1;yo<0?SOUND.cheer(e.m):SOUND.yodel(yo);const w=yo>=0?['HOLLADIRIO!','JOLOLOITI!','JUHUI!'][yo]:{2:'WAAI!',3:'YATTA!',4:'SUGOI!',5:'IKUZO!',6:'KAKKOII!',7:'SAIKOU!',8:'BANZAI!'}[e.m];call('×'+e.m,w,e.m>5?'#ffb347':'#ffd27a',96);ring(px,py-40,'#ffd27a',210);voxels(px,py-40,K.spark,18,.9);shake=Math.max(shake,6)}
    if(e.type==='power'){S.up(e.p+3);call('WEAPON LV '+(e.p+1),e.p===5?'FULL POWER':ARM[run.kind].up,'#d9b8ff',76);ring(px,py-40,'#c79bff',320);voxels(px,py-40,['#c79bff','#ffe2a0',...K.spark],44,1.2);shake=Math.max(shake,8)}
    if(e.type==='slip'&&e.was>1)float('COMBO LOST','#9aa1ad',px,py-140,20);
    if(e.type==='overdrive'){S.over();call('OVERDRIVE','DOUBLE POINTS','#7fe3d6',84);ring(px,py-40,'#7fe3d6',300);voxels(px,py-40,['#7fe3d6','#ffffff','#ffd27a'],50,1.3);shake=10}
    if(e.type==='shield'){S.shield();shieldAt=t;call('SHIELD','SAVES YOU ONCE','#8fe8ff',62);ring(px,py-40,'#8fe8ff',200)}
    if(e.type==='saved'){const I=e.id&&ITEMS.LIST[e.id],c=e.id==='phoenix'?'#ff9a5c':e.id==='bear'?'#ff8a7a':e.id==='clover'?'#8fe08a':'#8fe8ff';if(I)S.save();S.crack();SOUND.cheer('oh');call('SAVED!',I?I.name.toUpperCase():'SHIELD BROKEN',c,72);ring(px,py-40,c,280);if(I){ring(px,py-40,'#ffffff',180);storms.push({id:e.id,born:t,c})}voxels(px,py-40,[c,'#ffffff','#5aa9d6'],60,1.3);shake=16}
    if(e.type==='item'){const I=ITEMS.LIST[e.id],c=ITEMS.TINT[e.kind];storms.push({id:e.id,born:t,c});ring(px,py-40,c,420);ring(px,py-40,'#ffffff',200);voxels(px,py-40,[c,'#ffffff',...K.spark],44,1.2);
      call(I.name.toUpperCase(),{clear:'THE WAY IS CLEAR',slow:'SEVEN SLOW SECONDS',rose:'NOTHING CAN STOP YOU'}[e.kind],c,e.kind==='rose'?72:58);
      if(e.kind==='slow'){SOUND.tempo(SLOW);S.slow()}if(e.kind==='clear'){S.clear();shake=18}if(e.kind==='rose'){S.rose();SOUND.boost(true);SOUND.cheer(8);flare=1}}
    if(e.type==='nothing')float(e.auto?'IT WORKS BY ITSELF':'NO TREASURE LEFT','#aeb6c4',px,py-140,18);
    if(e.type==='slowEnd'){SOUND.tempo(1);S.fast();ring(px,py-40,'#b9a4ff',240)}
    if(e.type==='roseEnd'){SOUND.boost(false);S.fast();ring(px,py-40,'#ff8fb8',260);voxels(px,py-40,RAINBOW,30,1)}
    if(e.type==='bump'){S.crack();float('OUCH','#aeb6c4',px,py-140,26);shake=12}
    if(e.type==='shard'){S.shard(run.shards=(run.shards||0)+1);voxels(sx(e.o.b),sy(e.o.y),['#ffe2a0'],3,.3)}
    if(e.type==='die'){const mine=run;S.die();SOUND.cheer('oh');SOUND.stop(true);shake=20;slow=.35;
      const art=HERO.draw(run.kind,{air:0,t}),d=art.getContext('2d').getImageData(0,0,HERO.W,HERO.H).data,Z=2.5*K.size; // he bursts into his own pixels
      for(let yy=0;yy<HERO.H;yy+=2)for(let xx=0;xx<HERO.W;xx+=2){const i=(yy*HERO.W+xx)*4;if(d[i+3]>100&&bits.length<900){const a=Math.random()*6.28,v=60+Math.random()*330;bits.push({x:px+(xx-HERO.MID)*Z,y:py+(yy-HERO.FOOT)*Z,vx:Math.cos(a)*v+90,vy:Math.sin(a)*v-240,s:5,c:`rgb(${d[i]},${d[i+1]},${d[i+2]})`,life:1+Math.random()*.6})}}
      setTimeout(()=>{if(mode==='play'&&run===mine&&run.dead)finish()},1150)}
    if(e.type==='win'){const mine=run,L=LEVELS[run.level],full=run.level===2;wonAt=t;flare=1;S.win();SOUND.tempo(1);setTimeout(()=>{if(run===mine)SOUND.yodel(full?0:1)},260);const fresh=!run.practice&&unlock(run);
      call(full?'YOU MADE IT!':'LEVEL '+(run.level+1)+' DONE',L.goal,'#ffd27a',full?90:80);
      if(fresh)setTimeout(()=>{if(run===mine)call('CLOWN UNLOCKED','THE LEGENDARY CLASS IS YOURS','#ff8fb8',64)},4300);
      for(let k=0;k<(full?9:5);k++)setTimeout(()=>{if(mode!=='play'||run!==mine)return;const fx=PX+Math.random()*W*.5,fy=H*(.15+Math.random()*.3);voxels(fx,fy,[['#ffd27a','#fff3cf'],['#7fe3d6','#ffffff'],['#a18cf0','#e8dcff']][k%3],46,1.2);ring(fx,fy,'#ffd27a',220)},k*450);
      run.next=()=>{if(mode==='play'&&run===mine&&run.won&&!run.left){run.left=true;wipe(()=>run.practice||full?finish():cards(run.level+1))}};
      setTimeout(run.next,fresh||full?7200:6200)}}

  function cube(px,py,s,c){x.fillStyle=c;x.fillRect(px,py,s,s);if(s>4){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(px,py,s,s*.28);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(px+s*.74,py+s*.28,s*.26,s*.72)}}
  const NIGHT=[[0,0,0,.15,.55],[.8,1,1,1,.6],[0,.05,.3,.8,1]];
  function sky(b){
    const l=run.level,i=stageAt(b),ST=LEVELS[l].stages,S=ST[i],N=ST[Math.min(4,i+1)],k=i<4?clamp(1-((i+1)*32-b)/8):0,c=j=>mixHex(S.sky[j],N.sky[j],k),night=NIGHT[l][i]+(NIGHT[l][Math.min(4,i+1)]-NIGHT[l][i])*k,beat=Math.exp(-((b%1+1)%1)*4);
    const g=x.createLinearGradient(0,0,0,GY+40);g.addColorStop(0,c(0));g.addColorStop(.58,c(1));g.addColorStop(1,c(2));x.fillStyle=g;x.fillRect(0,0,W,H);
    if(night>.05){x.fillStyle='#fff';for(let s=0;s<80;s++){const u=(s*137.5)%1000/1000,v=(s*61.8)%100/100;x.globalAlpha=night*(.2+.6*((s*7)%10)/10)*(1-v);x.fillRect((u*W*1.1-b*1.5%W+W)%W,v*GY*.6,1.7,1.7)}x.globalAlpha=1}
    // sun or moon with soft, slowly turning rays of light
    const mx=W*.72,sunk=LEVELS[l].sun?1-clamp(night*1.15):0,my=GY-(l===0?330-i*32:300-i*30),R=(sunk?62:38)+3*beat;
    if(sunk>.02){x.save();x.globalCompositeOperation='lighter';x.translate(mx,my);for(let q=0;q<7;q++){x.save();x.rotate(q*.9+t*.03);const rg=x.createLinearGradient(0,0,0,620);rg.addColorStop(0,rgba(S.glow,.085*sunk));rg.addColorStop(1,rgba(S.glow,0));x.fillStyle=rg;x.beginPath();x.moveTo(-14,0);x.lineTo(-90-20*(q%3),620);x.lineTo(90+20*(q%3),620);x.lineTo(14,0);x.fill();x.restore()}x.restore();
      x.globalAlpha=sunk;const sg=x.createLinearGradient(0,my-R,0,my+R);sg.addColorStop(0,'#fffbe6');sg.addColorStop(1,S.glow);x.fillStyle=sg;x.beginPath();x.arc(mx,my,R,0,7);x.fill();x.globalAlpha=1;shine(S.glow,mx,my,300,.55*sunk)}
    if(night>.3){const a=clamp((night-.3)*1.6),ux=W*.36,uy=H*.2;shine('#cfe0ff',ux,uy,150,.4*a);x.globalAlpha=a;x.fillStyle='#eef3ff';x.beginPath();x.arc(ux,uy,27,0,7);x.fill();x.fillStyle='rgba(150,168,210,.45)';for(const [dx,dy,q] of [[-8,-6,6],[7,5,8],[3,-12,4]]){x.beginPath();x.arc(ux+dx,uy+dy,q,0,7);x.fill()}x.globalAlpha=1}
    // thin clouds
    x.save();for(let q=0;q<6;q++){const cw=260+q*70,cx=((q*330-b*PXB*(.012+q*.004))%(W+cw*2)+W+cw*2)%(W+cw*2)-cw;x.globalAlpha=(night>.6?.06:.2)+.02*q;x.drawImage(glow(night>.6?'#8fa6d8':'#ffffff'),cx-cw/2,H*(.12+.055*q)-16,cw,34+q*3)}x.restore();
    const A=WORLD.scenery(l,i),B=k>0?WORLD.scenery(l,i+1):null;
    [.03,.09,.27].forEach((par,n)=>{const off=((b*PXB*par)%WORLD.T+WORLD.T)%WORLD.T,y=GY-WORLD.HH+[-6,12,34][n]+camY*par*.6;
      for(let o=-off;o<W;o+=WORLD.T){x.drawImage(A[n],o,y);if(B){x.globalAlpha=k;x.drawImage(B[n],o,y);x.globalAlpha=1}}
      if(n<2){const hz=x.createLinearGradient(0,GY-230+n*70,0,GY);hz.addColorStop(0,rgba(S.glow,0));hz.addColorStop(1,rgba(S.glow,.2-.07*n));x.fillStyle=hz;x.fillRect(0,GY-230+n*70,W,230-n*70)}
      if(n===1){const lv=SOUND.levels();x.save();x.globalCompositeOperation='lighter';for(let q=0;q<48;q++){const far=Math.abs(q-23.5)/24,v=lv?Math.min(1,lv[1+Math.floor(Math.pow(far,1.5)*30)]/255*(.75+far*.9)):.25+.2*Math.sin(q*.7+t*2),bh=8+v*v*120;x.fillStyle=rgba(S.glow,.05+.1*v);x.fillRect(q*W/48+2,GY+30-bh,W/48-5,bh)}x.restore();
        const near=mixHex(S.near,N.near,k),rock=mixHex(S.rock,N.rock,k),shade=mixHex(S.shade,N.shade,k),path=l===1?mixHex(rock,'#ffffff',.34):mixHex(near,'#ffffff',l?.05:.13);
        const lamps=LIFE.draw(x,{b,W,GY:GY+camY*.1,t,level:l,seed,night,c:{rock,shade,path,deep:mixHex(path,'#05060a',.55),haze:l===1||night>.4?shade:c(2)}});for(const [a,y,q,r] of lamps)shine(q,a,y,r,.7*night)}}); // the hidden object book, see life.js; above it the // bars that dance to the song
    x.save();x.globalCompositeOperation='lighter';for(let q=0;q<5;q++){const cw=520+q*60,cx=((q*400-b*PXB*.2+Math.sin(t*.2+q)*40)%(W+cw*2)+W+cw*2)%(W+cw*2)-cw;x.globalAlpha=.09;x.drawImage(glow(S.glow),cx-cw/2,GY-70+q%2*24,cw,110)}x.restore(); // mist
    const deep=x.createLinearGradient(0,GY+6,0,GY+90);deep.addColorStop(0,'rgba(5,6,10,0)');deep.addColorStop(.36,'rgba(5,6,10,.82)');deep.addColorStop(1,'rgba(5,6,10,.96)');x.fillStyle=deep;x.fillRect(0,GY+10,W,H-GY); // the depth below the way
    return S}
  function world(S){
    const way=run.way,b0=run.b-PX/PXB-.3,b1=run.b+(W-PX)/PXB+.3,beat=Math.exp(-((run.b%1+1)%1)*5),stony=run.level===1;
    for(const g of run.bridges){if(g.b<b0||g.a>b1)continue;const a=sx(g.a),e=sx(g.b),y=sy(g.h),c=run.rose>run.b?RAINBOW[Math.floor(t*6)%5]:'#8fe8ff';const bg=x.createLinearGradient(0,y,0,y+46);bg.addColorStop(0,rgba(c,.6));bg.addColorStop(1,rgba(c,0));x.fillStyle=bg;x.fillRect(a,y,e-a,46);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(a,y-2,e-a,3)}
    for(const s of way.segs){if(s.b<b0||s.a>b1)continue;const a=Math.max(sx(s.a),-20),e=Math.min(sx(s.b),W+20),y=sy(s.h);
      const g=x.createLinearGradient(0,y,0,y+260);g.addColorStop(0,'rgba(46,50,64,.95)');g.addColorStop(.12,'rgba(24,27,38,.93)');g.addColorStop(1,'rgba(7,8,13,.98)');x.fillStyle=g;x.fillRect(a,y,e-a,H-y+40);
      x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=1;x.beginPath();for(let k=Math.ceil(Math.max(s.a,b0)*2)/2;k<Math.min(s.b,b1);k+=.5){const px=sx(k);x.moveTo(px,y+12);x.lineTo(px,y+34);x.moveTo(px+PXB/4,y+34);x.lineTo(px+PXB/4,y+74)}x.moveTo(a,y+34);x.lineTo(e,y+34);x.moveTo(a,y+74);x.lineTo(e,y+74);x.stroke();
      x.fillStyle=stony?'#39456a':S.near;x.fillRect(a,y,e-a,9);if(!stony)for(let k=Math.ceil(Math.max(s.a,b0)*12)/12;k<Math.min(s.b,b1);k+=1/12)x.fillRect(sx(k),y+9,7,3+((k*12*7)%5+5)%5);
      x.fillStyle=S.glow;x.globalAlpha=.75+.25*beat;x.fillRect(a,y-2,e-a,3);x.globalAlpha=.1+.12*beat;x.fillRect(a,y+1,e-a,10);x.globalAlpha=1;
      if(s.a>b0){x.fillStyle='rgba(255,255,255,.22)';x.fillRect(sx(s.a),y,2,H-y)}if(s.b<b1){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(sx(s.b)-5,y+4,5,H-y)}}
    for(const s of way.spikes){if(s.b>b1)break;if(s.b<b0||run.got.has(s))continue;const px=sx(s.b),y=sy(s.h),n=s.w>50?2:1;shine('#8fdcff',px,y-20,58+s.w*.3,.4);
      for(let i=0;i<n;i++){const c=px+(i-(n-1)/2)*42;for(const [dx,hh,w] of [[-13,26,8],[13,30,8],[0,54,12]]){x.fillStyle='rgba(62,140,196,.92)';x.beginPath();x.moveTo(c+dx,y-hh);x.lineTo(c+dx+w,y);x.lineTo(c+dx-w,y);x.fill();x.fillStyle='rgba(236,251,255,.94)';x.beginPath();x.moveTo(c+dx,y-hh);x.lineTo(c+dx+w*.1,y);x.lineTo(c+dx-w,y);x.fill()}}}
    for(const o of way.foes){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const px=sx(o.b),y=sy(o.h),hop=Math.abs(Math.sin(run.b*Math.PI))*6;shine(o.wolf?'#9fb4e0':'#ffa53a',px,y-28,74,.42);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(px,y+2,34,5,0,0,7);x.fill();const art=(o.wolf?WORLD.WOLF:WORLD.FOX)[Math.floor(run.b*4+99)%2];sprite(art,px,y-hop+2,o.wolf?3.5:3);mirror(art,px,y+hop,o.wolf?3.5:3)}
    for(const o of way.air){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const d=Math.max(0,o.b-run.b);
      if(o.eagle){const px=sx(o.b),y=sy(o.y)-Math.min(90,Math.max(0,d-.7)*55)+Math.sin(t*3)*3;shine('#f0d9a0',px,y,80,.4);sprite(WORLD.EAGLE[[0,1,2,3,2,1][Math.floor(t*11)%6]],px,y,3,13,18,-.1)}
      else orb(sx(o.b),sy(o.y)+Math.sin(t*4+o.b)*4,19)}
    for(const o of way.shields){if(o.b<b0||o.b>b1||run.got.has(o))continue;const px=sx(o.b),y=sy(o.y)+Math.sin(t*3)*5;bubble(px,y,34,.8);badge(px,y,18)}
    for(const o of way.shards){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const px=sx(o.b),y=sy(o.y),w=6*Math.abs(Math.cos(t*4+o.b*3))+2;x.fillStyle='rgba(255,226,160,.9)';x.beginPath();x.moveTo(px,y-10);x.lineTo(px+w,y);x.lineTo(px,y+10);x.lineTo(px-w,y);x.fill()}
    // the flag, and below it the dog who has been waiting all the time
    const fx=sx(END+.9);if(fx<W+160){const y=sy(way.top);x.fillStyle='#d9dde6';x.fillRect(fx,y-190,6,190);x.fillStyle='#f2cd7c';x.beginPath();x.moveTo(fx+6,y-188);for(let i=0;i<=10;i++)x.lineTo(fx+6+i*10,y-188+Math.sin(t*6-i*.6)*i*.8);for(let i=10;i>=0;i--)x.lineTo(fx+6+i*10,y-130+Math.sin(t*6-i*.6)*i*.8);x.fill();x.fillStyle='#1a1408';x.font='900 40px "Segoe UI Black","Arial Black"';x.textAlign='center';x.fillText('SR',fx+56,y-146);if(!run.won)lando()}}
  // An energy orb: a core of light, and two rings that turn around it
  function orb(px,y,R){
    const g=x.createRadialGradient(px-R*.3,y-R*.35,R*.1,px,y,R);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#ffeeb8');g.addColorStop(.75,'#d8a2ff');g.addColorStop(1,'#7a4fd0');x.fillStyle=g;x.beginPath();x.arc(px,y,R,0,7);x.fill();
    for(const [s,l,c] of [[1.9,.55,'#ffe2a0'],[-1.4,2.2,'#e6d0ff']]){x.save();x.translate(px,y);x.rotate(l+Math.sin(t*.8)*.2);x.strokeStyle=c;x.lineWidth=R*.13;x.beginPath();x.ellipse(0,0,R*1.65,R*.5,0,0,7);x.stroke();const a=t*s*2;x.fillStyle='#ffffff';x.beginPath();x.arc(Math.cos(a)*R*1.65,Math.sin(a)*R*.5,R*.19,0,7);x.fill();x.restore()}}
  // The way shines like polished stone: whoever stands on it is mirrored in it.
  function mirror(c,px,y,z,ax=c.width/2,ay=c.height,a=.15){if(!rich)return;x.save();x.imageSmoothingEnabled=false;x.globalAlpha=a;x.translate(px,y+5);x.scale(z,-z*.8);x.drawImage(c,-ax,-ay);x.restore()}
  // Lando, the dog. He sits and waits, sees his clown, races towards him, leaps, and cuddles him to the ground.
  const SEES=.45,HUG=1.32,SNUG=4.1,ease=k=>{k=clamp(k);return k*k*(3-2*k)},down=()=>run.won?ease((t-wonAt-HUG)/.26):0;
  function lando(){
    const D=WORLD.DOG,a=run.won?t-wonAt:-1,y=sy(run.way.top),home=sx(END+1.8),S=SOUND.sfx,live=run.won&&!run.demo;let px=home,up=0,rot=0,art=D.sit[Math.floor(t*2)%2],z=3;
    if(a>=0&&a<SEES){art=D.up[Math.floor(t*13)%4];up=Math.abs(Math.sin(a/SEES*Math.PI*2))*20}
    else if(a>=SEES&&a<HUG){const k=(a-SEES)/(HUG-SEES),j=clamp((k-.68)/.32),e=k*(.45+.55*k);px=home+(PX+34-home)*e;art=D.up[Math.floor(t*20)%4];
      up=j?20*j+Math.sin(j*Math.PI)*74:Math.abs(Math.sin(k*21))*15;rot=j?.32-.6*j:Math.sin(k*21)*.13;
      if(!calm())for(let i=1;i<4;i++){x.save();x.globalAlpha=.13;sprite(art,px+i*24,y+6-up,3,20,34,rot);x.restore()}
      if(!j&&Math.random()<.5&&bits.length<500)bits.push({x:px+40,y:y-4,vx:120+Math.random()*130,vy:-90-Math.random()*130,s:4+Math.random()*5,c:['#cfd8e8','#8f9db8','#ffe2a0'][Math.floor(Math.random()*3)],life:.5})}
    else if(a>=HUG){const s=a-HUG,lick=a<SNUG,w=Math.sin(t*12);px=PX-70*down()+18+(lick?w*4:0);up=14+(1-clamp(s/.25))*16+(lick?Math.abs(w)*5:Math.sin(t*2.4)*1.5);rot=lick?-.1+w*.08:-.06;
      // his weapon flies aside
      const arm=HERO.ARMS[run.kind],f=clamp(s/.55),q=2.5*HERO.KIT[run.kind].size;sprite(arm,PX+24+f*66,y+4-Math.sin(f*Math.PI)*120-(1-f)*50-arm.width/2*q*f,q,arm.width/2,arm.height/2,.3+f*(Math.PI*4.5-.3));
      art=lick?D.up[Math.floor(t*13)%4]:D.sit[Math.floor(t*3)%2]}
    if(live){const once=(k,at,fn)=>{if(a>=at&&!run.acts[k]){run.acts[k]=1;fn()}};
      once(0,.08,()=>S.bark(true));once(1,SEES,()=>S.paws());
      once(2,HUG,()=>{S.tackle();S.bark(true);shake=15;ring(PX-30,y-40,'#ff8fb8',230);voxels(PX-30,y-30,['#ff8fb8','#ffd27a','#ffffff','#cfd8e8'],46,1.1);call('LANDO!','HE MISSED YOU SO MUCH','#ff9fc0',84);for(let i=0;i<9;i++)hearts.push({x:PX-90+Math.random()*130,y:y-70-Math.random()*50,born:t+i*.04,s:Math.random()*6})});
      for(const [i,s] of [0,.95,1.9].entries()){once(3+i,HUG+.45+s,()=>S.lick());once(6+i,HUG+.75+s,()=>S.giggle())}once(9,SNUG+.2,()=>S.bark(false));
      if(a>HUG&&a-(run.heart||0)>(a<SNUG?.2:.55)){run.heart=a;hearts.push({x:PX-100+Math.random()*120,y:y-90,born:t,s:Math.random()*6})}}
    shine('#ffe2a0',px,y-50,120,.5);if(a<HUG){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(px,y+3,Math.max(20,46-up*.3),6,0,0,7);x.fill();mirror(art,px,y+up,z)}
    sprite(art,px,y+6-up,z,20,34,rot)}
  // What still shines when it gets dark: marks on the ground, rings, energy orbs and the eyes of the animals
  function beacons(){
    const way=run.way,b0=run.b-PX/PXB-.3,b1=run.b+(W-PX)/PXB+.3,dim=.35+.65*torch;
    for(const n of way.notes){if(n.t>b1)break;if(n.t<run.b-.25||n.kind!=='jump'||run.done.has(n.i)||run.loose.has(n.i))continue;const h=ground(run,n.t);if(h===null)continue;const y=sy(h),px=sx(n.t),k=run.level===0?1:run.level===1?.8:.65,near=Math.max(0,1-Math.abs(n.t-run.b)/1.2);
      x.globalAlpha=k*(.45+.55*near)*(near>0?1:dim);x.fillStyle='#dff6ff';x.beginPath();x.moveTo(px-13,y+26);x.lineTo(px,y+13);x.lineTo(px+13,y+26);x.lineTo(px+13,y+32);x.lineTo(px,y+19);x.lineTo(px-13,y+32);x.fill();x.globalAlpha=1}
    const target=(o,cy,c='#ffd27a')=>{const d=o.n.t-run.b;if(d<1&&d>-.1){const q=Math.max(0,d);x.strokeStyle=rgba(c,.95-q*.7);x.lineWidth=3;x.beginPath();x.arc(sx(o.b),cy,36+q*70,0,7);x.stroke();x.fillStyle=rgba(c,.1*(1-q));x.fill()}};
    const dark=1-torch;
    for(const o of way.foes){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const px=sx(o.b),y=sy(o.h);if(dark>.3)shine(o.wolf?'#ffd34f':'#ff9a5c',px-(o.wolf?34:29),y-(o.wolf?35:30),12,dark);target(o,y-28)}
    for(const o of way.air){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const y=sy(o.y);if(!o.eagle){shine('#c79bff',sx(o.b),y,95+45*dark,.5+.4*dark);shine('#fff3cf',sx(o.b),y,34,.15+.5*dark)}target(o,y,o.eagle?'#ff9a7a':'#e6d0ff')}}
  // The night grows from the edges inwards; the torch around the clown flickers softly.
  function night(dt){
    const want=mode==='over'?1:light(run);torch+=(want-torch)*Math.min(1,dt*(want>torch?3.2:1.5));flare*=Math.exp(-dt*1.6);const L=LEVELS[run.level],cx=PX+40,cy=sy(run.y)-50,wave=calm()?0:Math.sin(t*9)*.5+Math.sin(t*15.7)*.3+Math.sin(t*4.3)*.4,d=1-torch,far=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy));
    if(d>.01){const e=d*d*(3-2*d),R=(far*1.15*(1-e)+470*e)*(1+wave*.022*e)+flare*300,inner=R*(.5*(1-e)+.2*e),a=L.dark*Math.min(1,d*2.2),g=x.createRadialGradient(cx,cy,inner,cx,cy,R);
      g.addColorStop(0,'rgba(4,5,12,0)');g.addColorStop(.35,`rgba(4,5,12,${(a*.3).toFixed(3)})`);g.addColorStop(.7,`rgba(4,5,12,${(a*.74).toFixed(3)})`);g.addColorStop(1,`rgba(4,5,12,${a.toFixed(3)})`);x.fillStyle=g;x.fillRect(-30,-30,W+60,H+60)}
    shine('#ffb45c',cx-30,cy,(150+110*torch+flare*160)*(1+wave*.03),.13+.2*d+.3*flare)}
  function badge(px,y,r){x.save();x.translate(px,y);x.scale(r/22,r/22);x.beginPath();x.moveTo(0,-22);x.lineTo(19,-14);x.lineTo(17,6);x.quadraticCurveTo(11,19,0,25);x.quadraticCurveTo(-11,19,-17,6);x.lineTo(-19,-14);x.closePath();const g=x.createLinearGradient(0,-22,0,25);g.addColorStop(0,'#e8fbff');g.addColorStop(1,'#3f9cc8');x.fillStyle=g;x.fill();x.lineWidth=3;x.strokeStyle='#ffffff';x.stroke();x.fillStyle='#0f3850';x.fillRect(-3,-11,6,22);x.fillRect(-10,-4,20,6);x.restore()}
  // A living soap bubble: its skin wobbles, stretches with every jump, and light runs around it.
  function bubble(px,py,R,a=1,vy=0){
    const beat=Math.exp(-((run.b%1+1)%1)*4),path=(k,ph)=>{x.beginPath();for(let i=0;i<=40;i++){const u=i/40*Math.PI*2,w=1+.035*Math.sin(u*3+t*3.1+ph)+.025*Math.sin(u*5-t*4.3+ph)+.02*Math.sin(u*2+t*1.7)+.03*beat,X=px+Math.cos(u)*R*k*w*(1-.1*Math.abs(vy)),Y=py+Math.sin(u)*R*k*w*(1+.14*Math.abs(vy))-(Math.sin(u)>0?vy*R*.12:0);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
    x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(px-R*.25,py-R*.3,R*.15,px,py,R*1.05);g.addColorStop(0,`rgba(143,232,255,${.03*a})`);g.addColorStop(.7,`rgba(110,190,255,${.09*a})`);g.addColorStop(.92,`rgba(190,150,255,${.26*a})`);g.addColorStop(1,`rgba(143,232,255,${.42*a})`);path(1,0);x.fillStyle=g;x.fill();
    x.lineWidth=2.2;x.strokeStyle=`rgba(190,244,255,${.75*a})`;x.stroke();path(1.06,1.7);x.lineWidth=1.2;x.strokeStyle=`rgba(255,170,220,${.35*a})`;x.stroke();path(.94,3.4);x.strokeStyle=`rgba(127,227,214,${.3*a})`;x.stroke();
    x.lineCap='round';for(const [s,l,w,c] of [[t*1.8,.8,4,'255,255,255'],[t*1.8+2.6,.4,3,'255,210,240'],[-t*1.2+4,.55,2.500,'150,240,255']]){x.strokeStyle=`rgba(${c},${.7*a})`;x.lineWidth=w*R/72;x.beginPath();x.arc(px,py,R*.9,s,s+l);x.stroke()}
    x.fillStyle=`rgba(255,255,255,${.5*a})`;x.beginPath();x.ellipse(px-R*.42,py-R*.5,R*.17,R*.09,-.7,0,7);x.fill();
    for(let i=0;i<5;i++){const u=t*(.9+i*.13)+i*1.3,q=R*(1.08+.07*Math.sin(t*2+i));x.beginPath();x.arc(px+Math.cos(u)*q,py+Math.sin(u)*q,R*.025*(1+i%3*.5),0,7);x.fill()}x.restore()}
  function hero(){
    if(run.dead)return;const K=HERO.KIT[run.kind],Z=2.5*K.size,y=sy(run.y),hit=run.hitAt!==undefined&&t-run.hitAt<.28?(t-run.hitAt)/.28:-1,air=run.floor?null:clamp(run.v/V0,-1,1);
    const magic=run.rose>run.b,over=run.over>run.b,safe=run.safe>run.b&&!magic,still=run.won&&run.b>=END+.34||mode==='cards';
    trail.push({y,b:run.b});if(trail.length>20)trail.shift();
    if(over||magic||mult(run)>=4)trail.forEach((p,i)=>shine(magic?RAINBOW[(i+Math.floor(t*8))%5]:over?'#7fe3d6':'#ffb347',sx(p.b)-10,p.y-38,18+i*(magic?3:2),.05+.02*i));
    shine(magic?RAINBOW[Math.floor(t*3)%5]:over?'#7fe3d6':'#ffe2a0',PX,y-42,magic?150:95,.2+.2*pulse+(magic?.25:0));
    x.fillStyle='rgba(0,0,0,.35)';const gh=ground(run,run.b);if(gh!==null){x.beginPath();x.ellipse(PX-105*down(),sy(gh)+3,(30+34*down())*K.size*(1-Math.min(.6,(run.y-gh)/400)),5,0,0,7);x.fill()}
    if(run.kind==='mage')shine('#ff8a6a',PX+27,y-63,60+26*(1-torch)+4*Math.sin(t*5),.4+.4*(1-torch)); // the gem on his staff
    const pw=power(run);if(pw&&!down()){const wx=run.kind==='hunter'?34:30;shine(HERO.KIT[run.kind].spark[0],PX+wx,y-46,34+15*pw,.1+.07*pw+.12*pulse); // his weapon glows, and one small orb for every step of its power circles around him
      for(let i=0;i<pw;i++){const a=t*1.7+i*6.283/pw,ox=PX+Math.cos(a)*62,oy=y-46+Math.sin(a)*20;shine('#c79bff',ox,oy,17,.8);x.fillStyle='#fff6e2';x.beginPath();x.arc(ox,oy,3.6,0,7);x.fill()}}
    const art=HERO.draw(run.kind,{power:pw,run:down()&&t-wonAt<SNUG?t*5:still?null:run.b*2,air,hit,t,bare:down()>0}),sq=run.squash!==undefined?Math.max(0,1-(t-run.squash)/.14):0;
    const lie=down(),put=(px,py,a)=>{x.save();x.imageSmoothingEnabled=false;x.translate(px-70*lie,py-30*K.size*lie-Math.sin(lie*Math.PI)*26);x.globalAlpha=a;x.rotate(lie?-Math.PI/2*lie:air===null?(still?0:.05):-.12*air);x.scale(Z*(1+.12*sq),Z*(1-.14*sq+(air!==null?.05*Math.abs(air):0)));x.drawImage(art,-HERO.MID,-HERO.FOOT);x.restore()};
    if(!still)for(const [q,a] of [[4,.1],[9,.17],[14,.26]]){const p=trail[q];if(p&&(over||magic||air!==null||hit>=0||run.slowTo))put(sx(p.b)-(14-q)*(run.slowTo?5:2),p.y,a)} // see-through pictures of where he just was
    put(PX,y,safe?.62+.2*Math.sin(t*9):1);
    if(!lie){const g=ground(run,run.b);if(g!==null&&run.y>=g)mirror(art,PX,sy(g)+(run.y-g)*.8,Z,HERO.MID,HERO.FOOT,.17*(1-Math.min(1,(run.y-g)/150)))}
    // a small secret: whoever reaches ×8 is accompanied by butterflies, and in the menu one drops by now and then
    if(!lie){const n=mode==='menu'?t%16<7?1:0:mult(run)>=8?3:0;for(let i=0;i<n;i++)LIFE.guest(x,PX-46-i*30+Math.sin(t*1.7+i*2)*20,y-104-i%2*18+Math.sin(t*2.6+i*1.4)*13,i+run.level,t+i,1.25)}
    if(run.shield&&!lie){const born=clamp((t-shieldAt)/.45),pop=born<1?1+.35*Math.sin(born*9)*(1-born):1;bubble(PX,y-46*K.size,74*K.size*born*pop,1,air||0);shine('#8fe8ff',PX,y-42,100,.22)}
    const arc=(left,all,c)=>{x.strokeStyle='rgba(10,11,16,.5)';x.lineWidth=7;x.beginPath();x.arc(PX,y-46,90,0,7);x.stroke();x.strokeStyle=rgba(c,.95);x.lineWidth=4;x.beginPath();x.arc(PX,y-46,90,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(left/all));x.stroke()};
    if(run.slowTo)arc(run.slowTo-run.b,7*SLOW/run.spb,'#b9a4ff');if(magic)arc(run.rose-run.b,ROSE,'#ff8fb8')}
  const star=(px,py,r,n,rot,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*.38:r;x.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q)}x.fill()};
  function weapons(){
    for(let i=bolts.length-1;i>=0;i--){const q=bolts[i],age=(t-q.born)/.42;if(age>=1){bolts.splice(i,1);continue}
      if(q.link){const f=1-age,ax=sx(q.b0),ay=sy(q.y0),bx=sx(q.b),by=sy(q.y);x.save();x.globalCompositeOperation='lighter';x.lineJoin='round';for(const [w,c] of [[18,rgba(q.c,.3*f)],[7,rgba(q.c,.8*f)],[2.5,rgba('#ffffff',f)]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(ax,ay);for(let k=1;k<6;k++)x.lineTo(ax+(bx-ax)*k/6,ay+(by-ay)*k/6-Math.sin(k/6*Math.PI)*34+Math.sin(k*9+Math.floor(t*24)*3)*9);x.lineTo(bx,by);x.stroke()}shine(q.c,bx,by,130,.8*f);x.restore();continue}
      const P=1+.16*(q.p||0),z=HERO.KIT[q.kind].size,x0=PX+52*z,y0=sy(q.y0),x1=Math.max(sx(q.b),PX+125),y1=sy(q.y),fade=1-age,ease=1-fade*fade*fade;x.save();x.globalCompositeOperation='lighter';
      if(q.kind==='mage'){ // a magic circle opens, a red beam bursts out, three sparks wind around it
        const cx=x0+16,cy=y0-10;x.save();x.translate(cx,cy);x.scale(.45*P,P);x.rotate(t*3);for(const [r,n] of [[46,6],[34,3]]){x.strokeStyle=rgba('#ff9a8c',.85*fade);x.lineWidth=2.5;x.beginPath();x.arc(0,0,r*ease,0,7);x.stroke();x.beginPath();for(let k=0;k<=n;k++){const a=k*Math.PI*2/n*(n===6?2:1);x.lineTo(Math.cos(a)*r*ease,Math.sin(a)*r*ease)}x.stroke()}x.restore();
        for(const [w,c] of [[30,rgba('#ff3a4a',.22*fade)],[15,rgba('#ff5a4a',.45*fade)],[6,rgba('#ffb08a',.9*fade)],[2.5,rgba('#fff3dc',fade)]]){x.strokeStyle=c;x.lineWidth=w*P;x.lineJoin='round';x.beginPath();x.moveTo(cx,cy);for(let k=1;k<7;k++)x.lineTo(cx+(x1-cx)*k/7,cy+(y1-cy)*k/7+Math.sin(k*9+Math.floor(t*30)*3)*10*fade);x.lineTo(x1,y1);x.stroke()}
        for(let k=0;k<16;k++){const u=k/15,a=u*9+t*20+k%3*2.09;shine(k%2?'#ff7a5c':'#a18cf0',cx+(x1-cx)*u,cy+(y1-cy)*u+Math.sin(a)*22*P*fade,(9+6*fade)*P,.7*fade)}shine('#ff5a4a',cx,cy,80*P,.8*fade);if(q.hit){shine('#ff7a5c',x1,y1,(130*ease+30)*P,.8*fade);star(x1,y1,85*ease*P,8,t*2,rgba('#ffd9b0',.55*fade))}}
      else if(q.kind==='barbarian'){ // two whirling blades of light and a wave that breaks the ground
        x.save();x.translate(PX+8,y0);x.scale(P,P);for(const [r,w,c,o] of [[82,30,'#ffffff',0],[104,14,'#ffd27a',.3],[122,6,'#ff8a4a',.55]])for(const h of [0,Math.PI]){const a=h-2.4+ease*5.6-o;x.beginPath();x.arc(0,0,r,a-1.5,a);x.arc(0,-6,r-w*fade,a,a-1.5,true);x.closePath();x.fillStyle=rgba(c,.62*fade);x.fill()}x.restore();
        const gy=sy(run.last||0);const N=7+2*(q.p||0);for(let k=0;k<N;k++){const u=k/(N-1),d=clamp(ease*1.5-u*.5),h=(46-24*u)*P*Math.sin(d*Math.PI);x.fillStyle=rgba(k%2?'#ffd27a':'#ff9a4a',.6*fade);x.beginPath();x.moveTo(PX+50+k*34,gy);x.lineTo(PX+62+k*34,gy-h);x.lineTo(PX+78+k*34,gy);x.fill()}if(q.hit){shine('#ffd27a',x1,y1,(140*ease+20)*P,.75*fade);x.strokeStyle=rgba('#ffffff',.9*fade);x.lineWidth=7*fade;for(const s of [-1,1]){x.beginPath();x.moveTo(x1-60*ease,y1-60*s*ease);x.lineTo(x1+60*ease,y1+60*s*ease);x.stroke()}}}
      else if(q.kind==='clown'){ // a giant hammer: rings, stars and confetti colours
        const hx=q.hit?x1:PX+100,hy=q.hit?y1+10:y0+10;RAINBOW.forEach((c,k)=>{const r=(34+k*24)*ease*1.35*P;x.strokeStyle=rgba(c,.8*fade);x.lineWidth=9*fade;x.beginPath();x.arc(hx,hy,r,0,7);x.stroke()});star(hx,hy,96*ease*P,5,t*3,rgba('#ffe9a8',.75*fade));for(let k=0;k<8;k++){const a=k*.785+t,r=130*ease*P;star(hx+Math.cos(a)*r,hy+Math.sin(a)*r*.8,14*fade+4,5,a+t*5,rgba(RAINBOW[k%5],.95*fade))}shine('#ff8fb8',hx,hy,150,.6*fade)}
      else{ // three bolts of light, each in its own spiral, with rings where they break the air
        const k=Math.min(1,age*2.4);for(const s of q.p>3?[-1.6,-.8,0,.8,1.6]:[-1,0,1]){const bend=u=>y0+(y1-y0)*u+s*34*Math.sin(u*Math.PI),bx=x0+(x1-x0)*k;for(const [w,c] of [[13,'#2fae7a'],[6,'#7fe3b0'],[2,'#ffffff']]){x.strokeStyle=rgba(c,(s?.45:.8)*fade);x.lineWidth=w*P*(s?.6:1);x.beginPath();for(let j=0;j<=10;j++){const u=k*j/10;x.lineTo(x0+(x1-x0)*u,bend(u))}x.stroke()}x.fillStyle=rgba('#fff6dc',fade);x.beginPath();x.moveTo(bx+20,bend(k));x.lineTo(bx-8,bend(k)-8);x.lineTo(bx-2,bend(k));x.lineTo(bx-8,bend(k)+8);x.fill();shine('#7fe3b0',bx,bend(k),36,.8*fade)}
        for(let j=1;j<4;j++){const u=j/4;if(u<k){x.strokeStyle=rgba('#bff5d8',.7*fade);x.lineWidth=2.5;x.beginPath();x.ellipse(x0+(x1-x0)*u,y0+(y1-y0)*u,8,26*ease+6,0,0,7);x.stroke()}}if(q.hit&&k>=1){shine('#7fe3b0',x1,y1,120*ease*P,.8*fade);star(x1,y1,90*ease*P,4,.785,rgba('#e8ffe9',.7*fade))}}
      x.restore()}
    // the great moments of the treasures
    for(let i=storms.length-1;i>=0;i--){const q=storms[i],age=(t-q.born)/1.25;if(age>=1){storms.splice(i,1);continue}const f=1-age,cx=PX,cy=sy(run.y)-46;x.save();x.globalCompositeOperation='lighter';
      if(q.id==='comet'||q.id==='quiver'){for(let k=0;k<22;k++){const st=k*.026,u=clamp((age-st)/.4);if(u<=0||u>=1)continue;const tx=PX+60+(k*263%1000)/1000*(W-PX),ty=GY-10,len=q.id==='comet'?150:90,ax=tx-(1-u)*320,ay=ty-(1-u)*620,c=q.id==='comet'?'#ffb347':'#7fe3b0',lg=x.createLinearGradient(ax-len*.46,ay-len*.89,ax,ay);lg.addColorStop(0,rgba(c,0));lg.addColorStop(1,rgba('#fff3dc',.95));x.strokeStyle=lg;x.lineWidth=q.id==='comet'?11:4;x.lineCap='round';x.beginPath();x.moveTo(ax-len*.46,ay-len*.89);x.lineTo(ax,ay);x.stroke();shine(c,ax,ay,q.id==='comet'?44:20,.9)}}
      else if(q.id==='horn'){for(let k=0;k<6;k++){const r=(age*1.5-k*.09)*W;if(r<=0)continue;x.strokeStyle=rgba(k%2?'#ffffff':'#ffd27a',.55*f);x.lineWidth=20*f;x.beginPath();x.arc(cx,cy,r,-.75,.6);x.stroke()}}
      else if(['hourglass','drum','falcon'].includes(q.id)){x.translate(cx,cy);for(let k=0;k<3;k++){x.strokeStyle=rgba(q.c,.6*f);x.lineWidth=3;x.beginPath();x.arc(0,0,(90+k*70)*(.4+age),0,7);x.stroke()}x.lineCap='round';for(let k=0;k<12;k++){const a=k*Math.PI/6;x.lineWidth=5;x.beginPath();x.moveTo(Math.cos(a)*120,Math.sin(a)*120);x.lineTo(Math.cos(a)*142,Math.sin(a)*142);x.stroke()}for(const [l,s] of [[104,-2],[70,-.6]]){x.lineWidth=7;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(t*s)*l,Math.sin(t*s)*l);x.stroke()}}
      else{for(let k=0;k<12;k++){const a=k*Math.PI/6+t*.8;x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=rgba(q.id==='rose'?RAINBOW[k%5]:q.c,.26*f);x.beginPath();x.moveTo(0,0);x.lineTo(-34-age*40,-520*age-90);x.lineTo(34+age*40,-520*age-90);x.fill();x.restore()}}
      x.restore()}
    if(run.slowTo){const a=clamp((run.slowTo-run.b)*1.5);x.save();x.fillStyle=`rgba(112,92,196,${.16*a})`;x.fillRect(-30,-30,W+60,H+60);x.restore()}
    if(run.rose>run.b){const e=x.createLinearGradient(0,0,W,0);RAINBOW.forEach((c,k)=>e.addColorStop(((k/5+t*.12)%1+1)%1,rgba(c,.1)));x.save();x.globalCompositeOperation='lighter';x.fillStyle=e;x.fillRect(-30,-30,W+60,H+60);x.restore();if(Math.random()<.5&&!calm())bits.push({x:PX-20+Math.random()*30,y:sy(run.y)-20-Math.random()*70,vx:-60,vy:-60,s:5+Math.random()*5,c:RAINBOW[Math.floor(Math.random()*5)],life:.8})}}
  const AIRY=[['#fff6c8',14,.5],['#ffffff',46,.6],['#ffe2a0',9,.5]];
  function particles(dt){
    const g=900;for(let i=bits.length-1;i>=0;i--){const p=bits[i];p.life-=dt;if(p.life<=0){bits.splice(i,1);continue}p.vy+=g*dt;p.x+=(p.vx-(mode==='play'&&!run.dead&&!run.won?PXB/run.spb*.55:0))*dt;p.y+=p.vy*dt;x.globalAlpha=Math.min(.95,p.life*2);cube(p.x,p.y,p.s,p.c)}x.globalAlpha=1;
    x.save();x.globalCompositeOperation='lighter';for(let i=rings.length-1;i>=0;i--){const q=rings[i];q.life-=dt*2.2;if(q.life<=0){rings.splice(i,1);continue}const r=q.r*(1-q.life*q.life);x.strokeStyle=rgba(q.c,q.life*.8);x.lineWidth=5*q.life+.5;x.beginPath();x.arc(q.x,q.y,r,0,7);x.stroke();x.fillStyle=rgba(q.c,q.life*.07);x.fill()}x.restore();
    for(let i=hearts.length-1;i>=0;i--){const q=hearts[i],a=t-q.born;if(a>1.6){hearts.splice(i,1);continue}if(a<0)continue;x.save();x.globalAlpha=clamp((1.6-a)*1.5);x.translate(q.x+Math.sin(a*4+q.s)*10,q.y-a*70);x.fillStyle='#ff6f91';for(const [px,py,w] of [[-9,-6,7],[2,-6,7],[-11,-3,22],[-8,2,16],[-5,6,10],[-2,9,4]])x.fillRect(px,py,w,5);x.restore()}
    const [c,fall,al]=AIRY[run.level];while(snow.length<(calm()?25:90))snow.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.9});x.fillStyle=c;for(const s of snow){s.x-=(mode==='menu'?60:run.won||mode==='cards'?20:220)*s.z*dt;s.y+=(fall+(run.level===1?0:Math.sin(t*2+s.z*20)*26))*s.z*dt;if(s.x<-5){s.x=W+5;s.y=Math.random()*H}if(s.y>H)s.y=-5;x.globalAlpha=al*s.z*.6;x.fillRect(s.x,s.y,2.4*s.z,2.4*s.z)}x.globalAlpha=1}
  const F=(s,it=true)=>x.font=(it?'italic ':'')+'900 '+s+'px "Segoe UI Black","Arial Black",sans-serif';
  function plate(px,py,w,h){x.fillStyle='rgba(9,10,15,.72)';x.beginPath();x.moveTo(px,py);x.lineTo(px+w-14,py);x.lineTo(px+w,py+14);x.lineTo(px+w,py+h);x.lineTo(px+14,py+h);x.lineTo(px,py+h-14);x.fill();x.fillStyle='rgba(242,205,124,.8)';x.fillRect(px,py,w-14,2)}
  const small=(s,px,py,al='left',c='#a9adb7')=>{x.font='700 12px "Segoe UI",sans-serif';x.textAlign=al;x.fillStyle=c;x.fillText(s,px,py)};
  const bag={x:22,y:106,s:58};
  function hud(dt){
    const m=mult(run),over=run.over>run.b,goal=run.score;shownScore+=(goal-shownScore)*Math.min(1,dt*10);
    plate(22,20,236,74);small(run.practice?'PRACTICE · NOT RANKED':'SCORE',38,43);x.textAlign='left';F(33,false);x.fillStyle='#f6f1e6';x.fillText(Math.round(shownScore).toLocaleString('en-US'),37,79);
    if(run.shield)badge(290,56,20);
    // the treasures in the bag
    run.items.forEach((id,i)=>{const I=ITEMS.LIST[id],c=ITEMS.TINT[I.kind],px=bag.x+i*(bag.s+10),py=bag.y,auto=I.kind==='save';x.fillStyle='rgba(9,10,15,.75)';x.fillRect(px,py,bag.s,bag.s+18);x.strokeStyle=rgba(c,.7+.25*Math.sin(t*4));x.lineWidth=2;x.strokeRect(px+1,py+1,bag.s-2,bag.s+16);shine(c,px+bag.s/2,py+bag.s/2,34,.4);x.save();x.imageSmoothingEnabled=false;x.drawImage(ITEMS.pic(id),px+7,py+6,44,44);x.restore();small(auto?'AUTO':'E',px+bag.s/2,py+bag.s+10,'center',auto?'#a9adb7':'#fff0c9')});
    // the weapon: its level, and how many orbs are left until the next one
    {const p=power(run),lo=p?STEPS[p-1]:0,n=p<5?STEPS[p]-lo:1,have=p<5?run.orbs-lo:1,py=run.items.length?bag.y+bag.s+28:bag.y,w=(134-(n-1)*4)/n;plate(22,py,166,46);small(ARM[run.kind].name+' · LV '+(p<5?p+1:'MAX'),38,py+19,'left','#e6d0ff');for(let i=0;i<n;i++){x.fillStyle=i<have?'#c79bff':'rgba(255,255,255,.16)';x.fillRect(38+i*(w+4),py+27,w,8)}}
    // the way to the flag, drawn as the profile of the mountain
    const pw=Math.min(430,W-600);if(pw>150){const px=W/2-pw/2,py=66,prof=[0,.12,.1,.3,.26,.5,.46,.7,.62,.84,1],at=k=>{const f=Math.min(.999,k)*(prof.length-1),i=Math.floor(f);return prof[i]+(prof[i+1]-prof[i])*(f-i)},p=clamp(run.b/END);
      const path=k=>{x.beginPath();for(let i=0;i<=80*k;i++){const u=i/80;i?x.lineTo(px+u*pw,py-at(u)*34):x.moveTo(px,py)}x.lineTo(px+k*pw,py-at(k)*34)};
      x.lineWidth=7;x.strokeStyle='rgba(9,10,15,.45)';path(1);x.stroke();x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.35)';path(1);x.stroke();x.strokeStyle='#f2cd7c';path(p);x.stroke();shine('#ffe2a0',px+p*pw,py-at(p)*34,18,.9);x.fillStyle='#fff';x.beginPath();x.arc(px+p*pw,py-at(p)*34,5,0,7);x.fill();
      const s='LEVEL '+(run.level+1)+' OF 3 · '+LEVELS[run.level].stages[stageAt(run.b)].name.toUpperCase()+' · '+Math.floor(p*100)+' %';x.font='700 12px "Segoe UI",sans-serif';const w=x.measureText(s).width;x.fillStyle='rgba(9,10,15,.6)';x.fillRect(W/2-w/2-10,py+10,w+20,20);small(s,W/2,py+24,'center','#f3ead4')}
    // the multiplier: a ring of eight parts fills up, one for every hit
    const cx=W-88,cy=88,R=56,c=over?'#7fe3d6':m>=5?'#ffb347':'#f2cd7c';heat+=((m-1)/7-heat)*Math.min(1,dt*6);if(heat>.05)shine(c,cx,cy,70+heat*70,.25+heat*.45+.15*pulse);
    x.fillStyle='rgba(9,10,15,.78)';x.beginPath();x.arc(cx,cy,R+9,0,7);x.fill();const part=m>=8?8:run.combo%8;for(let i=0;i<8;i++){x.strokeStyle=i<part?c:'rgba(255,255,255,.14)';x.lineWidth=8;x.beginPath();x.arc(cx,cy,R,-Math.PI/2+i*Math.PI/4+.05,-Math.PI/2+(i+1)*Math.PI/4-.05);x.stroke()}
    x.textAlign='center';F(38+5*pulse);x.fillStyle=c;x.fillText('×'+m,cx-2,cy+11);small(run.combo+' HITS',cx,cy+30,'center','#e9dfc8');
    const ow=150,ox=W-88-ow/2,oy=162,ok=over?(run.over-run.b)/16:run.energy;x.fillStyle='rgba(9,10,15,.78)';x.fillRect(ox-3,oy-3,ow+6,34);x.fillStyle=over?'#7fe3d6':'#4f9d94';x.fillRect(ox,oy,ow*Math.min(1,ok),7);small(over?'OVERDRIVE ×2':'OVERDRIVE',cx,oy+23,'center',over?'#b6fff3':'#c3c6cf');
    if(run.b<0&&mode==='play'){const n=Math.ceil(-run.b),k=1-((-run.b)%1||1);x.save();x.translate(W/2,H*.36);x.scale(1.25-.25*Math.min(1,k*3),1.25-.25*Math.min(1,k*3));x.textAlign='center';F(130);x.lineWidth=12;x.lineJoin='round';x.globalAlpha=Math.min(1,(1-k)*2.5);x.strokeStyle='rgba(8,9,13,.7)';const s=n>3?'READY':n===0?'GO':String(n);x.strokeText(s,0,40);x.fillStyle='#ffe2a0';x.fillText(s,0,40);x.restore()}
    const tips=run.level===0?[[0,14,'JUMP on the light marks   ·   STRIKE when the ring closes'],[24,32,'ENERGY ORB: jump, then STRIKE   ·   light and a stronger weapon'],[68,76,'Golden eagle: JUMP, then STRIKE']]:[],tip=tips.find(q=>run.b>q[0]&&run.b<q[1]);
    if(tip&&!run.demo){x.globalAlpha=clamp((tip[1]-run.b)/1.5);x.font='600 19px "Segoe UI",sans-serif';const w=x.measureText(tip[2]).width;x.fillStyle='rgba(9,10,15,.78)';x.fillRect(W/2-w/2-18,H-58,w+36,38);x.textAlign='center';x.fillStyle='#f6f1e6';x.fillText(tip[2],W/2,H-33);x.globalAlpha=1}}
  function words(){
    for(let i=floats.length-1;i>=0;i--){const f=floats[i],k=(t-f.born)/.6;if(k>=1){floats.splice(i,1);continue}x.globalAlpha=1-k*k;x.textAlign='center';F(f.size);x.lineWidth=5;x.strokeStyle='rgba(8,9,13,.8)';x.strokeText(f.text,f.x,f.y-k*(f.rate?8:34));x.fillStyle=f.c;x.fillText(f.text,f.x,f.y-k*(f.rate?8:34))}
    x.globalAlpha=1;for(let i=calls.length-1;i>=0;i--){const q=calls[i],a=t-q.born;if(a>1.25){calls.splice(i,1);continue}const pop=a<.16?1.9-.9*(a/.16):1+a*.04,al=Math.min(1,a*9)*Math.min(1,(1.25-a)*3.5),yy=H*.31;
      x.save();x.translate(W/2,yy);x.textAlign='center';F(q.size);const fit=Math.min(1,(W-60)/x.measureText(q.text).width);for(let g=calm()?0:2;g>=0;g--){x.save();x.globalAlpha=al*(g?.16:1);const z=pop*fit*(1+g*.09*(1+a));x.scale(z,z);F(q.size);if(!g){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(8,9,13,.85)';x.strokeText(q.text,0,0)}x.fillStyle=q.c;x.fillText(q.text,0,0);x.restore()}
      x.globalAlpha=al;const wide=Math.min(1,a*5)*190;x.fillStyle=q.c;x.fillRect(-wide,16,wide*2,2);x.font='800 19px "Segoe UI",sans-serif';x.lineWidth=5;x.strokeStyle='rgba(8,9,13,.8)';x.strokeText(q.sub,0,42);x.fillStyle='#f6f1e6';x.fillText(q.sub,0,42);x.restore()}}

  // The clock: the song leads, the time between two sound blocks is filled in, so the picture runs smoothly.
  let clockAt=0,clock=0;
  function tick(){const now=performance.now(),d=(now-clockAt)/1000/run.spb*(run.slowTo?SLOW:1);clockAt=now;clock+=Math.min(.5,d);const h=run.demo?null:SOUND.beat();if(h!==null){const off=h-clock;clock+=Math.abs(off)>.25?off:off*.12}if(clock>run.b)advance(run,clock);flush()}
  function flush(){const list=run.events.splice(0);for(const e of list)show(e)}
  let stage=-1;
  // Bright places glow into their surroundings, like through a lens.
  const lens=document.createElement('canvas'),lx=lens.getContext('2d');
  function bloom(){
    if(!rich)return;const w=Math.round(W/5),h=Math.round(H/5);if(lens.width!==w||lens.height!==h){lens.width=w;lens.height=h}
    lx.globalCompositeOperation='copy';lx.filter='brightness(.56) contrast(2.3) saturate(1.35) blur(4px)';lx.drawImage(cv,0,0,w,h);x.save();x.globalCompositeOperation='screen';x.globalAlpha=.27;x.imageSmoothingEnabled=true;x.drawImage(lens,0,0,W,H);x.restore()}
  // Right in front of the camera, out of focus: grass, snowy twigs or vine leaves.
  const fronts=[];function front(l){
    if(fronts[l])return fronts[l];const c=document.createElement('canvas');c.width=1500;c.height=150;const g=c.getContext('2d');let k=11+l;const r=()=>(k=(k*16807)%2147483647)/2147483647;g.filter='blur(5px)';
    for(let i=0;i<(l?26:120);i++){const px=60+r()*1380,h=30+r()*70;if(l===0){g.strokeStyle=r()<.5?'#1d3a1e':'#2b5226';g.lineWidth=5+r()*4;g.beginPath();g.moveTo(px,155);g.quadraticCurveTo(px,150-h*.6,px+(r()-.5)*50,150-h);g.stroke();if(i%9===0){g.fillStyle=['#ffe9a8','#f08fc8','#ffffff'][i%3];g.beginPath();g.arc(px,150-h,9,0,7);g.fill()}}
      else if(l===1){g.fillStyle=i%2?'#0a1228':'#101b3a';g.beginPath();g.moveTo(px,150-h);g.lineTo(px-h*.45,155);g.lineTo(px+h*.45,155);g.fill();g.fillStyle='rgba(220,232,255,.5)';g.beginPath();g.moveTo(px,150-h);g.lineTo(px-h*.16,150-h*.62);g.lineTo(px+h*.16,150-h*.62);g.fill()}
      else{g.fillStyle=['#2c3a16','#4a3a18','#6a3a22'][i%3];g.beginPath();g.ellipse(px,140-h*.5,30+r()*18,20+r()*10,r()*3,0,7);g.fill()}}
    return fronts[l]=c}
  function foreground(){
    if(!rich)return;const c=front(run.level),off=((run.b*PXB*1.7)%1500+1500)%1500;x.save();x.globalAlpha=.8*(.4+.6*torch);for(let o=-off;o<W;o+=1500)x.drawImage(c,o,H-112);x.restore();
    if(run.over>run.b||run.rose>run.b){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<16;i++){const u=((i*.618+t*(1.1+i%5*.25))%1),px=W*1.2*(1-u)-W*.1,py=(i*97%100)/100*H,g=x.createLinearGradient(px,0,px+190,0);g.addColorStop(0,'rgba(190,255,245,.2)');g.addColorStop(1,'rgba(190,255,245,0)');x.fillStyle=g;x.fillRect(px,py,190,2)}x.restore()}}
  const near=z=>{x.translate(PX,GY-(zoom-1)*120);x.scale(z,z);x.translate(-PX,-GY)};
  function draw(dt){
    x.setTransform(scale*dpr,0,0,scale*dpr,0,0);x.save();near(1+(zoom-1)*.2);const S=sky(run.b);x.restore();
    x.save();near(zoom);if(shake>.3&&!calm())x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=Math.exp(-dt*9);
    world(S);night(dt);beacons();weapons();hero();if(run.won)lando();particles(dt);x.restore();foreground();bloom();
    const v=x.createLinearGradient(0,H-150,0,H);v.addColorStop(0,'rgba(5,6,9,0)');v.addColorStop(1,'rgba(5,6,9,.7)');x.fillStyle=v;x.fillRect(0,H-150,W,150);
    if(!run.demo&&mode!=='cards'&&mode!=='over')hud(dt);if(mode!=='cards')words()}
  function frame(now){
    requestAnimationFrame(frame);const gap=now-last,real=Math.min(.05,gap/1000||0);last=now;if(mode==='play'&&gap>450)pause(); // the computer was busy: better a pause than an unfair end
    if(mode==='pause')return;
    busyFor+=((gap>23&&gap<300?1:0)-busyFor)*.02;if(rich&&busyFor>.7)rich=false; // a slower computer: leave out the lens and the mirrors, keep the rhythm
    {const k=Math.min(1,real*3.4);PX+=(viewPX()-PX)*k;GY+=(viewGY()-GY)*k;if(Math.abs(viewGY()-GY)<.5)GY=viewGY();zoom+=((mode==='menu'?1.45:1)-zoom)*k}
    slow+=(1-slow)*real*1.6;const dt=real*(run.dead?slow:1);t+=dt;
    if(mode!=='cards'){if(!run.dead&&!run.won)tick();else if(run.won)run.b=Math.min(END+.35,run.b+dt*.6)}
    if(run.demo&&(run.dead||run.won))begin(demo());
    const st=stageAt(run.b);if(st!==stage){stage=st;if(!run.demo&&run.b>=0&&mode==='play'){const S=LEVELS[run.level].stages[st];call(S.name.toUpperCase(),'STAGE '+(st+1)+' OF 5',S.glow,70)}}
    const base=run.floor?run.y:Math.max((run.last||0),run.y-170);camY+=(base-camY)*Math.min(1,dt*(run.floor?5:2.5));pulse*=Math.exp(-dt*7);
    draw(dt);if(!ui.hidden){const b=SOUND.at()??t*1.7;ui.style.setProperty('--beat',Math.exp(-((b%1+1)%1)*4).toFixed(3));preview()}}
  function begin(r){run=r;seed=Math.floor(Math.random()*20);fresh()}
  function fresh(){clock=run.b;clockAt=performance.now();bits=[];rings=[];calls=[];floats=[];bolts=[];trail=[];storms=[];hearts=[];shownScore=run.score;slow=1;stage=-1;camY=run.y;heat=0;torch=light(run);flare=0}

  // ---------- title, treasures, pause, result ----------
  const ui=$('ui'),FIRST=['mage','barbarian','hunter'];
  const doneWith=()=>{try{const v=JSON.parse(SOUND.store('rushDone')||'[]');return FIRST.filter(k=>v.includes(k))}catch{return[]}};
  const open=k=>k!=='clown'||doneWith().length===3;
  function unlock(r){if(r.level||!FIRST.includes(r.kind))return false;const v=doneWith();if(v.includes(r.kind))return false;v.push(r.kind);SOUND.store('rushDone',JSON.stringify(v));return v.length===3}
  let kind=HERO.kinds.includes(SOUND.store('rushHero'))&&open(SOUND.store('rushHero'))?SOUND.store('rushHero'):'mage';
  // Slanted bars sweep across the screen; behind them one page turns into the next.
  let busy=false;
  function wipe(fn){
    if(calm()){fn();return}if(busy)return;busy=true;const w=el('div','wipe');for(let i=0;i<6;i++)w.append(el('i'));document.body.append(w);SOUND.sfx.whoosh();
    setTimeout(()=>{busy=false;fn();last=performance.now();requestAnimationFrame(()=>w.classList.add('out'));setTimeout(()=>w.remove(),620)},400)}
  const btn=(text,fn,main)=>{const b=el('button','b'+(main?' main':''),text);b.type='button';b.onclick=()=>{if(busy)return;b.blur();fn()};b.onpointerenter=()=>SOUND.sfx.card();return b};
  const sw=(text,key)=>{const b=el('button','sw',text);b.type='button';b.onclick=()=>{SOUND.audio();SOUND.store(key,SOUND.on(key)?'off':'on');SOUND.mix();mark();b.blur();SOUND.sfx.ui()};const mark=()=>b.setAttribute('aria-pressed',SOUND.on(key));b.dataset.key=key;mark();return b};
  const keys=list=>{const k=el('div','keys');for(const [caps,text] of list){const s=el('span');caps.forEach(c=>s.append(el('kbd','',c)));s.append(' '+text);k.append(s)}return k};
  const KEYS=[[['Space','W'],'jump, twice in the air'],[['D','X'],'strike'],[['E','S'],'treasure'],[['M'],'music'],[['Esc'],'pause']];
  let shows=[];
  function portrait(k,w=66,h=60){const c=el('canvas');c.width=w;c.height=h;return c}
  function paintHero(c,k,o={}){const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.clearRect(0,0,c.width,c.height);q.drawImage(HERO.draw(k,{t:0,...o}),-7,-16)}
  function preview(){for(const [who,c] of shows){const k=who||kind,on=k===kind,hit=on&&t%1.6<.3?(t%1.6)/.3:-1;paintHero(c,k,{run:on&&who?t*3.4:null,hit,t})}}
  function screen(name,...parts){const p=el('div','screen '+name);p.append(...parts);ui.className=name;ui.replaceChildren(p);ui.hidden=false;ui.scrollTop=0;return p}
  // Big letters that fall into place one after the other and then swing with the beat
  const letters=(text,c)=>{const s=el('span','word '+c);[...text].forEach((ch,i)=>{const l=el('i','',ch===' '?'\u00a0':ch);l.style.setProperty('--i',i);l.dataset.c=l.textContent;s.append(l)});return s};
  const title=(a,b)=>{const h=el('h2','title');h.setAttribute('aria-label',a);h.append(letters(a,'gold'));const d=el('div','head');d.append(h);if(b)d.append(el('p','',b));return d};
  function heroRow(mini){
    const row=el('div','heroes'+(mini?' mini':'')),have=doneWith();row.setAttribute('role','radiogroup');row.setAttribute('aria-label','Class');shows=[];
    for(const k of HERO.kinds){const K=HERO.KIT[k],b=el('button','hero'+(K.legend?' legend':'')),c=portrait(k);b.type='button';b.dataset.kind=k;b.setAttribute('role','radio');b.append(c,el('b','',open(k)?K.name:'Locked'));if(!mini)b.append(el('small','',open(k)?K.trait:have.length+' of 3'));shows.push([k,c]);
      if(!open(k)){b.classList.add('locked');b.setAttribute('aria-disabled','true');const tip=el('div','tip'),who=el('i');for(const f of FIRST){const s=el('span',have.includes(f)?'ok':''),q=portrait(f);paintHero(q,f);s.append(q,have.includes(f)?'✓':'–');who.append(s)}tip.append(el('b','','Legendary: the Clown'),who,el('p','','Finish level 1 with all three.'));b.append(tip);b.onclick=()=>b.classList.toggle('show')}
      else b.onclick=()=>pick(k);row.append(b)}
    return row}
  // First the hero, then the start: until he is chosen, the row of heroes calls for the first click.
  let picked=false;
  const mark=()=>{const sure=picked||mode!=='menu',tag=ui.querySelector('.plinth b');if(tag)tag.textContent=HERO.KIT[kind].name;ui.querySelectorAll('.hero').forEach(b=>b.setAttribute('aria-checked',sure&&b.dataset.kind===kind));ui.querySelector('.right')?.classList.toggle('picked',picked)};
  function start(){if(busy)return;SOUND.audio();if(!picked){const h=ui.querySelector('.heroes');h.classList.remove('nudge');void h.offsetWidth;h.classList.add('nudge');SOUND.sfx.ui();return}SOUND.yodel(2);wipe(()=>play())}
  const demo=()=>newRun(kind,{demo:true,level:Math.floor(Math.random()*3),from:32*Math.floor(Math.random()*4)+6});
  const best=()=>list()[0]?.s;
  function menu(){
    const fromPlay=!run?.demo;mode='menu';SOUND.lounge();if(fromPlay)begin(demo());else{run.kind=kind}
    const logo=el('h1','logo');logo.setAttribute('aria-label','SouthRush');logo.append(letters('SOUTH','white'),letters('RUSH','gold'));
    const nav=el('nav','nav');[['Practice','Any level',()=>wipe(levels)],['Top 10',best()?'Best: '+best().toLocaleString('en-US'):'Be the first',()=>wipe(board)],['Similaun+D','Your own AI',()=>wipe(friend)]].forEach(([a,b,fn],i)=>{const n=el('button','');n.type='button';n.style.setProperty('--i',i);n.append(el('b','',a),el('span','',b));n.onclick=()=>{if(busy)return;SOUND.audio();n.blur();fn()};n.onpointerenter=()=>SOUND.sfx.card();nav.append(n)});
    const left=el('div','left'),right=el('div','right'),foot=el('div','foot');left.append(logo,el('p','lead','A run through South Tyrol, in time with the music.'),nav);
    const steps=el('div','steps'),one=el('div','one'),go=el('button','b main go');one.append(el('i','','1'),el('span','','Choose your hero'));go.type='button';go.append(el('i','','2'),el('span','','Start'));go.onclick=start;go.onpointerenter=()=>SOUND.sfx.card();steps.append(one,go);right.append(steps,heroRow());foot.append(keys(KEYS),el('span','gap'),sw('Music','rushMusic'),sw('Effects','rushFx'));screen('home',left,right,foot);mark()}
  function pick(k){if(!open(k)||busy)return;const fresh=k!==kind||mode==='menu'&&!picked;picked=true;kind=k;SOUND.store('rushHero',k);SOUND.audio();SOUND.sfx.ui();if(mode==='menu'){run.kind=k;if(fresh){const y=sy(run.y)-40;ring(PX,y,HERO.KIT[k].spark[0],150);voxels(PX,y,HERO.KIT[k].spark,26,.8);run.hitAt=t;SOUND.sfx[k]()}}mark();ui.querySelector('.go')?.focus()}
  // The way over to the AI app from the same workshop. The game itself has no address and no internet: the launcher sees the title of the window and opens the page in the normal browser.
  function visit(name,b){SOUND.audio();SOUND.sfx.ui();const s=b.querySelector('span'),was=s.dataset.was||(s.dataset.was=s.textContent);if(location.hash==='#app'){document.title='SouthRush > '+name;setTimeout(()=>document.title='SouthRush',900);s.textContent='Opening your browser …'}else{navigator.clipboard?.writeText(was).catch(()=>{});s.textContent='Address copied'}setTimeout(()=>s.textContent=was,2200)}
  function friend(){
    shows=[];const pic=el('div','flow'),jester=portrait('clown');jester.className='jester';shows.push(['clown',jester]);
    // you ask, your computer thinks, the cloud stays outside
    pic.innerHTML='<svg viewBox="0 0 760 210" role="img" aria-label="You ask, the AI answers on your own computer, the cloud is not needed"><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><g stroke="#f6f1e6"><circle cx="90" cy="62" r="26"/><path d="M42 142c4-34 24-44 48-44s44 10 48 44"/></g><g stroke="#f2cd7c"><path d="M172 84h92m-16-15 16 15-16 15M264 122h-92m16-15-16 15 16 15"/><rect x="292" y="22" width="176" height="116" rx="8"/><path d="M380 138v22m-44 0h88"/></g><g stroke="#e8846f"><path d="M496 102h84" stroke-dasharray="3 14"/><path d="m524 88 28 28m0-28-28 28"/></g><path stroke="#7d818c" d="M632 128a26 26 0 0 1-2-52 36 36 0 0 1 68-8 30 30 0 0 1 4 60z"/></g><g fill="#f2cd7c"><path d="M380 46l9 24 24 9-24 9-9 24-9-24-24-9 24-9z"/><circle cx="424" cy="50" r="5"/><circle cx="336" cy="108" r="5"/></g><g fill="#f6f1e6" text-anchor="middle" font-size="19" font-weight="700"><text x="90" y="196">You ask</text><text x="380" y="196">Your computer answers</text><text x="664" y="196" fill="#a7abb6">No cloud needed</text></g></svg>';
    const what=el('div','what');['Write','Translate','Create pictures'].forEach(w=>what.append(el('span','',w)));
    const to=el('div','links');[['GitHub','github.com/Miggimoto-san'],['YouTube','youtube.com/@SimilaunPlus'],['Reddit','reddit.com/user/New-Advisor-8001']].forEach(([n,a])=>{const b=el('button','');b.type='button';b.append(el('b','',n),el('span','',a));b.onclick=()=>{if(!busy)visit(n,b)};b.onpointerenter=()=>SOUND.sfx.card();to.append(b)});
    const top=el('div','brand');top.append(jester,title('SIMILAUN+D','Fast. Clear. Local.'));
    screen('friend',top,pic,what,el('p','hint','Your own AI for Windows. Free and open source, from the maker of SouthRush.'),el('p','follow','Follow and send feedback'),to,mid(btn('Back',()=>wipe(menu))))}
  // Every level as a picture postcard
  const posts=[];function postcard(l){
    if(posts[l])return posts[l];const S=LEVELS[l].stages[2],c=el('canvas'),q=c.getContext('2d'),A=WORLD.scenery(l,2),x0=[60,900,560][l];c.width=560;c.height=420;const g=q.createLinearGradient(0,0,0,380);g.addColorStop(0,S.sky[0]);g.addColorStop(.6,S.sky[1]);g.addColorStop(1,S.sky[2]);q.fillStyle=g;q.fillRect(0,0,560,420);A.forEach((s,i)=>q.drawImage(s,[x0,[200,420,520][l],[120,900,1240][l]][i],-8,560,440,0,-8,560,440));return posts[l]=c}
  function levels(){
    shows=[];const row=el('div','posts');LEVELS.forEach((L,i)=>{const b=el('button','post'),c=el('canvas'),p=postcard(i);c.width=560;c.height=420;c.getContext('2d').drawImage(p,0,0);b.type='button';b.style.setProperty('--i',i);b.append(c,el('small','','Level '+(i+1)),el('b','',L.name),el('span','',L.goal));b.onclick=()=>{if(!busy){SOUND.audio();wipe(()=>play(true,i))}};b.onpointerenter=()=>SOUND.sfx.card();row.append(b)});
    const line=el('div','row mid');line.append(btn('Back',()=>wipe(menu)));screen('pickLevel',title('PRACTICE','No game over. No ranking.'),row,line)}
  // A new run begins with a card.
  function play(practice=false,level=0){SOUND.audio();begin(newRun(kind,{practice,level}));cards(level)}
  let cardsAt=0,chosen=false;
  function cards(level){
    mode='cards';SOUND.lounge();cardsAt=performance.now();chosen=false;shows=[];const deck=ITEMS.deal(run.kind),L=LEVELS[level],row=el('div','cards');
    deck.forEach((id,i)=>{const I=ITEMS.LIST[id],b=el('button','card'+(I.kind==='rose'?' rose':'')),c=el('canvas'),f=el('div','face');b.type='button';b.style.setProperty('--c',ITEMS.TINT[I.kind]);b.style.setProperty('--i',i);b.setAttribute('aria-label',I.name+'. '+ITEMS.TYPE[I.kind]+'. '+ITEMS.HOW[I.kind]);c.width=c.height=16;c.getContext('2d').drawImage(ITEMS.pic(id),0,0);f.append(el('kbd','',String(i+1)),c,el('b','',I.name),el('em','',ITEMS.TYPE[I.kind]),el('span','',ITEMS.HOW[I.kind]));b.append(f,el('div','back','SR'));b.onclick=()=>choose(id,level,b);b.onpointerenter=()=>SOUND.sfx.card();
      b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*26+'deg');b.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*20+'deg')};b.onpointerleave=()=>{b.style.removeProperty('--rx');b.style.removeProperty('--ry')};row.append(b);setTimeout(()=>{if(b.isConnected)SOUND.sfx.card()},200+i*130)});
    screen('deal',title('LEVEL '+(level+1),L.name+' · '+L.goal),row,el('p','hint',run.items.length?'You carry: '+run.items.map(k=>ITEMS.LIST[k].name).join(', '):'Pick one. It works once.'));WORLD.scenery(level,0)}
  function choose(id,level,b){
    if(mode!=='cards'||busy||chosen||performance.now()-cardsAt<450)return;chosen=true;SOUND.sfx.shield();run.items.push(id);if(run.items.length>3)run.items.shift();if(calm()||!b)return launch(level);
    ui.querySelectorAll('.card').forEach(c=>c.classList.add(c===b?'won':'lost'));ui.firstChild.classList.add('bye');setTimeout(()=>{if(mode==='cards'&&chosen)launch(level)},620)}
  function launch(level,from=0){if(run.won||run.level!==level||from)enter(run,level,from-4);for(let i=0;i<5;i++)WORLD.scenery(level,i);fresh();shieldAt=t;ui.hidden=true;shows=[];mode='play';last=performance.now();SOUND.start(from,level);clockAt=performance.now();document.activeElement?.blur()}
  // For tests: straight to one place
  function go(practice=true,level=0,from=0,items=[]){SOUND.audio();run=newRun(kind,{practice,level});run.items=[...items];launch(level,from)}
  const mid=(...b)=>{const r=el('div','row mid');r.append(...b);return r};
  function pause(){if(mode!=='play'||run.dead||run.won)return;mode='pause';SOUND.pause();const band=el('div','band');band.append(title('PAUSED','Lando waits for you. He is good at that.'),mid(btn('Continue',resume,true),btn('Restart',()=>{SOUND.resume();wipe(again)}),btn('Menu',()=>{SOUND.resume();wipe(menu)})),mid(sw('Music','rushMusic'),sw('Effects','rushFx')));screen('rest',band)}
  const again=()=>play(run.practice,run.practice?run.level:0);
  function resume(){ // three quarters of a second to find the rhythm again
    if(busy)return;ui.hidden=true;let n=3;const go=()=>{if(mode!=='pause')return;if(n){x.setTransform(scale*dpr,0,0,scale*dpr,0,0);x.fillStyle='rgba(8,9,13,.9)';x.beginPath();x.arc(W/2,H*.36,74,0,7);x.fill();x.textAlign='center';F(84);x.fillStyle='#ffe2a0';x.fillText(String(n--),W/2-4,H*.36+30);setTimeout(go,450)}else{SOUND.resume();clockAt=last=performance.now();mode='play'}};go()}
  const list=()=>{try{const v=JSON.parse(SOUND.store('rushTop3')||'[]');return Array.isArray(v)?v:[]}catch{return[]}};
  const who=()=>(SOUND.store('rushName')||'CLOWN').toUpperCase();
  function table(me){const T=el('table'),top=list(),B=el('tbody');T.append(el('caption','','Top 10'));for(let i=0;i<10;i++){const e=top[i],r=el('tr',e?(e.id===me?'me':''):'empty');r.style.setProperty('--i',i);r.append(el('td','',String(i+1)),el('td','n',e?e.n:'·····'),el('td','m',e?HERO.KIT[e.c]?.name||'':''),el('td','m',e?(e.l>2?'All three':'Level '+(e.l+1)+' · '+e.p+' %'):''),el('td','s',e?e.s.toLocaleString('en-US'):''));B.append(r)}T.append(B);return T}
  function board(me){shows=[];screen('fame',title('TOP 10','The fastest torches between Schlern and Penegal.'),table(me),mid(btn('Back',()=>wipe(menu),true)))}
  const RANK=[['LEGEND','#ff9fc0'],['MOUNTAINEER','#ffd27a'],['CLIMBER','#7fe3d6'],['HIKER','#8fe08a'],['STROLLER','#aeb6c4']];
  function finish(){
    mode='over';SOUND.lounge();const r=run,all=r.won&&r.level===2,score=Math.round(r.score),p=r.won?100:Math.floor(clamp(r.b/END)*100),top=list();let me=null;
    const seen=r.hits?Math.round(100*r.perfect/r.hits):0,first=top[0]?.s||0;
    if(!r.practice&&score>0){const e={id:Date.now(),n:who(),s:score,c:r.kind,l:all?3:r.level,p,m:r.best};top.push(e);top.sort((a,b)=>b.s-a.s);top.length=Math.min(10,top.length);if(top.includes(e)){me=e.id;SOUND.store('rushTop3',JSON.stringify(top))}}
    const why={spike:'The crystal was sharper.',fox:'The fox was quicker.',wolf:'The wolf stood its ground.',eagle:'The eagle owns the sky.',fall:'A long way down.',wall:'The step came sooner.'}[r.dead];
    // left the story of the run in big letters, right the hero on his stone
    const step=all?0:r.level===2?1:r.level===1||r.won?2:p>=40?3:4,[rank,tint]=RANK[step],stamp=el('div','stamp',rank),big=el('div','points','0'),record=me&&score>first;
    const tale=el('div','tale'),head=title(all?'YOU MADE IT':r.won?'LEVEL DONE':p>=75?'SO CLOSE':p>=35?'GOOD RUN':'NEXT TIME',r.won?all?'All three summits. What a climb!':'What a climb.':why);
    const track=el('div','track');(r.practice?[r.level]:[0,1,2]).forEach(i=>{const s=el('span',i===r.level?'here':'',LEVELS[i].name+(i===r.level?' · '+p+' %':''));s.style.setProperty('--f',i<r.level?1:i>r.level?0:p/100);track.append(s)});
    const sum=el('div','sum');sum.append(big,el('div','note'+(record?' record':''),r.practice?'Practice, not ranked':record?'New record!':first>score?(first-score).toLocaleString('en-US')+' to your record':'points'));
    const row=el('div','rank'),peaks=el('div','peaks');for(let i=0;i<5;i++)peaks.append(el('i'));row.append(peaks,stamp);row.style.setProperty('--c',tint);
    const S=el('div','stats');[['Longest combo',r.best],['Perfect',seen+' %'],['Notes hit',r.hits+' / '+r.total],['Weapon','LV '+(power(r)+1)]].forEach(([a,b],i)=>{const d=el('div');d.style.setProperty('--i',i);d.append(el('b','',String(b)),el('small','',a));S.append(d)});
    tale.append(head,track,sum,row,S);
    const stand=el('div','podium'),fig=el('div','figure'),c=portrait(kind),stone=el('div','plinth'),turn=(s,d,l)=>{const b=el('button','turn',s);b.type='button';b.setAttribute('aria-label',l);b.onclick=()=>{const v=HERO.kinds.filter(open);pick(v[(v.indexOf(kind)+d+v.length)%v.length])};return b};
    stand.style.setProperty('--c',tint);fig.append(c);if(r.won){const D=WORLD.DOG.sit[0],d=el('canvas','dog');d.width=D.width;d.height=D.height;d.getContext('2d').drawImage(D,0,0);fig.append(d)}shows=[[null,c]];
    const names=el('div','names');names.append(turn('‹',-1,'Previous hero'),el('b','',HERO.KIT[kind].name),turn('›',1,'Next hero'));stone.append(names);
    if(me){const lab=el('label'),inp=el('input');inp.maxLength=8;inp.value=who();inp.spellcheck=false;inp.setAttribute('aria-label','Your name');inp.oninput=()=>{const n=inp.value.trim().toUpperCase()||'CLOWN',v=list(),e=v.find(q=>q.id===me);SOUND.store('rushName',n);if(e){e.n=n;SOUND.store('rushTop3',JSON.stringify(v))}};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')inp.blur()};lab.append(el('em','','#'+(top.findIndex(q=>q.id===me)+1)),inp);stone.append(lab)}
    stand.append(fig,stone);
    const acts=el('div','acts'),next=btn(r.practice?'Practice again':'Play again',()=>wipe(again),true);next.classList.add('go');acts.append(next,btn('Top 10',()=>wipe(()=>board(me))),btn('Menu',()=>wipe(menu)),el('span','gap'),keys([[['←','→'],'hero'],[['Space'],'play'],[['Esc'],'menu']]));
    const page=screen('done',tale,stand,acts);mark();if(record)page.classList.add('best');
    // the points run up, one summit after the other lights up, then the rank is stamped on
    const born=performance.now(),span=calm()?1:1100;let tick=0;const count=()=>{if(!page.isConnected)return;const k=clamp((performance.now()-born-350)/span),n=Math.floor(k*14);big.textContent=Math.round(score*(1-Math.pow(1-k,3))).toLocaleString('en-US');if(n>tick&&k<1){tick=n;SOUND.sfx.tally(n)}if(k<1)return requestAnimationFrame(count);
      const lit=5-step,gap=calm()?0:170;for(let i=0;i<lit;i++)setTimeout(()=>{if(page.isConnected){peaks.children[i].className='on';SOUND.sfx.tally(6+i*2)}},i*gap);setTimeout(()=>{if(!page.isConnected)return;stamp.classList.add('on');setTimeout(()=>{if(page.isConnected){SOUND.sfx.stamp();page.classList.add('hit')}},170)},lit*gap+80)};count()}

  // ---------- keys, mouse, touch ----------
  const isJump=k=>k===' '||k==='ArrowUp'||k==='w',isHit=k=>k==='d'||k==='x'||k==='ArrowRight',isUse=k=>k==='e'||k==='s'||k==='ArrowDown';
  const act=a=>{tick();if(a==='jump')jump(run);else if(a==='use')use(run);else strike(run);flush()};
  document.addEventListener('keydown',e=>{
    const k=e.key.length===1?e.key.toLowerCase():e.key;if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const onButton=e.target.closest?.('button');
    if(k==='m'&&!e.repeat){SOUND.audio();SOUND.store('rushMusic',SOUND.on('rushMusic')?'off':'on');SOUND.mix();ui.querySelectorAll('[data-key=rushMusic]').forEach(b=>b.setAttribute('aria-pressed',SOUND.on('rushMusic')));return}
    if(mode==='play'){if(run.won){if((isJump(k)||k==='Enter')&&!e.repeat&&t-wonAt>2.4)run.next?.();if(isJump(k))e.preventDefault();return}
      if(isJump(k)||isHit(k)||isUse(k)){e.preventDefault();if(!e.repeat&&!run.dead)act(isJump(k)?'jump':isUse(k)?'use':'hit')}else if(k==='Escape')pause();else if(k==='r'&&!e.repeat)wipe(again);return}
    if(e.repeat)return;
    if(busy)return;
    if((k==='ArrowDown'||k==='ArrowUp')&&mode!=='cards'){const v=[...ui.querySelectorAll('.nav button,.post,button.b')].filter(b=>b.offsetParent),i=v.indexOf(document.activeElement);if(v.length){e.preventDefault();v[(i+(k==='ArrowDown'?1:v.length-1)+(i<0&&k==='ArrowUp'?1:0))%v.length].focus();SOUND.sfx.card()}return}
    if(ui.querySelector('.posts')&&(k==='ArrowRight'||k==='ArrowLeft'||'123'.includes(k)&&k.length===1)){const v=[...ui.querySelectorAll('.post')],i=v.indexOf(document.activeElement);e.preventDefault();if('123'.includes(k))v[k-1].click();else{v[i<0?0:(i+(k==='ArrowRight'?1:2))%3].focus();SOUND.sfx.card()}return}
    if(mode==='cards'){const c=[...ui.querySelectorAll('.card')];if('123'.includes(k)&&k.length===1)c[k-1]?.click();else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();const i=c.indexOf(document.activeElement);c[i<0?0:(i+(k==='ArrowRight'?1:2))%3].focus();SOUND.sfx.card()}else if(k==='Escape')wipe(menu);return}
    if((mode==='menu'||mode==='over')&&ui.querySelector('.heroes,.podium')&&(k==='ArrowRight'||k==='ArrowLeft')){const v=HERO.kinds.filter(open),i=v.indexOf(kind);e.preventDefault();pick(v[(i+(k==='ArrowRight'?1:v.length-1))%v.length]);return}
    if(mode==='menu'){if(!ui.querySelector('.hero')){if(k==='Escape')wipe(menu);return}if('1234'.includes(k)&&k.length===1){const h=ui.querySelectorAll('.hero')[k-1];h?.click()}else if((k===' '||k==='Enter')&&!onButton){e.preventDefault();picked?start():pick(kind)}return}
    if(mode==='pause'){if((k==='Escape'||k===' ')&&!ui.hidden&&!onButton){e.preventDefault();resume()}return}
    if(mode==='over'){if((k===' '||k==='r')&&!onButton){e.preventDefault();wipe(again)}else if(k==='Escape')wipe(menu)}});
  cv.addEventListener('pointerdown',e=>{if(mode!=='play'||run.dead)return;e.preventDefault();if(run.won){if(t-wonAt>2.4)run.next?.();return}const px=e.clientX/scale,py=e.clientY/scale;
    if(e.button===1||(run.items.length&&px<bag.x+run.items.length*(bag.s+10)&&py>bag.y-6&&py<bag.y+bag.s+24))return act('use');act((e.pointerType==='touch'?e.clientX<innerWidth/2:e.button===0)?'jump':'hit')});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();SOUND.pause()}else if(mode!=='pause')SOUND.resume()});
  // Where a browser allows sound only after a click or a key, the music begins with the very first one.
  for(const n of ['pointerdown','keydown'])addEventListener(n,()=>{if(mode!=='pause'&&SOUND.ctx?.state==='suspended')SOUND.resume()},true);addEventListener('blur',()=>pause());addEventListener('resize',resize);
  resize();menu();requestAnimationFrame(frame);
  return{check,levels,board,friend,power,menu,pause,pick,newRun,set rich(v){rich=v;busyFor=0},get rich(){return rich},get run(){return run},get mode(){return mode},play,go,finish,cards,draw,use:()=>act('use')};
})();
