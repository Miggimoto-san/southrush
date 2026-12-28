// SouthRush: the clown runs through three levels of South Tyrol. Every obstacle sits on the beat.
// Jump (again in the air: double jump), strike, and one treasure per level. Distances along the way are counted in beats of the song.
const RUSH=(()=>{
  const $=id=>document.getElementById(id),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {LEVELS,WAYS,END,JUMP,AIR}=WORLD,PXB=330,V0=4*JUMP/AIR,G=8*JUMP/AIR/AIR,SLOW=.68,SIGHT=3.6,ROSE=32;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),stageAt=b=>clamp(Math.floor(b/32),0,4);

  // ---------- one run: rules only, no drawing, so it can also be checked without a screen ----------
  function ground(r,b){for(const s of r.way.segs)if(b>=s.a&&b<s.b)return s.h;for(const g of r.bridges)if(b>=g.a&&b<g.b)return g.h;return null}
  // The weapon grows with every treat (called orb in the code), through all levels of a run. Every class learns something else on the way:
  // the mage lives on light and lightning, the barbarian on toughness, the hunter on precision; the clown borrows from all of them.
  const STEPS=[1,4,8,12,17],power=r=>STEPS.filter(n=>r.orbs>=n).length;
  const SKILL={glow:'HITS BRING LIGHT',spark:'LIGHTNING JUMPS ON',ember:'LIGHT LASTS LONGER',lure:'DRAWS FLOWERS IN',storm:'LIGHTNING JUMPS TWICE',
    grit:'YOU KEEP MORE COMBO',cleave:'SMASHES CRYSTALS TOO',skin:'A SHIELD IN EVERY LEVEL',feared:'BOSSES FEAR YOU',rage:'LONGER OVERDRIVE',
    eye:'PERFECT HITS PAY MORE',twin:'A SECOND ARROW',purse:'TWICE THE EDELWEISS',focus:'FASTER OVERDRIVE',golden:'GOLDEN ARROWS: TRIPLE POINTS'};
  const ARM={mage:{name:'STAFF',far:1.3,takes:['foes','air'],learns:['glow','spark','ember','lure','storm']},barbarian:{name:'AXES',far:1.2,takes:['spikes','foes'],learns:['grit','cleave','skin','feared','rage']},
    hunter:{name:'CROSSBOW',far:2.1,takes:['foes','air'],learns:['eye','twin','purse','focus','golden']},clown:{name:'HAMMER',far:1.2,takes:['foes','air'],learns:['glow','grit','spark','purse','rage']}};
  const can=(r,id)=>{const i=ARM[r.kind].learns.indexOf(id);return i>=0&&power(r)>i},REST={mage:8,hunter:8,barbarian:12,clown:12}; // beats until the weapon can take a second danger along again
  function newRun(kind,{practice=false,demo=false,from=-4,level=0,daily=null}={}){
    const r={kind,practice,demo,daily,flowers:0,logs:[],orbs:practice||demo?[0,5,12][level]:0,score:0,combo:0,best:0,perfect:0,hits:0,total:0,shield:false,items:[],energy:0,dead:null,events:[],levels:0};enter(r,level,from);return r}
  function enter(r,level,from=-4){ // a new level: points, combo, shield and treasures stay
    Object.assign(r,{level,way:r.daily?r.daily.way:WAYS[level],log:r.logs[level]={a:Math.floor(from*8),y:[],s:[],h:[]},spb:60/SOUND.BPMS[level]/(r.daily?.pace||1),b:from,v:0,floor:true,jumps:0,safe:-9,over:-9,struck:-9,want:-9,slowTo:0,rose:-9,auto:-9,ready:-9,lit:Math.max(0,from)+8,won:false,at:0,bridges:[],boss:null,done:new Set(),got:new Set(),loose:new Set(),hitAt:undefined,squash:undefined,acts:{},left:false,heart:0,next:null});
    r.y=r.last=ground(r,from)||0;r.total+=r.way.notes.length;if(r.kind==='clown'||can(r,'skin'))r.shield=true}
  const mult=r=>Math.min(8,1+Math.floor(r.combo/8)),twice=r=>r.over>r.b||r.rose>r.b;
  // The torch: 1 is bright, 0 is almost burned down. Every energy orb lights it again.
  // How fast it burns down depends on the class: the gem on the mage's staff gives some light too.
  const light=r=>r.rose>r.b?1:clamp(1-(r.b-r.lit)*HERO.KIT[r.kind].dusk*(can(r,'ember')?.75:1)/LEVELS[r.level].fade);
  const say=(r,type,data={})=>r.events.push({type,b:r.b,y:r.y,...data});
  function slip(r){if(!r.combo)return;const was=mult(r);r.combo=Math.floor(r.combo*(r.kind==='barbarian'?can(r,'grit')?.75:.5:can(r,'grit')?.5:0));r.energy=Math.max(0,r.energy-.3);say(r,'slip',{was})}
  // The boss of the last stage: every note that is hit takes some of his life, strikes with a strong weapon take more.
  const harm=(r,n)=>n.kind==='strike'?1+.06*power(r)+(can(r,'feared')?.5:0):.6;
  function wound(r,n){const B=r.boss;if(!B||B.out||n.t<BOSS.START)return;B.hp-=harm(r,n);say(r,'sting',{strike:n.kind==='strike',k:Math.max(0,B.hp/B.full)});if(B.hp<=0){B.out=true;r.score+=15000*(r.level+1);r.flowers+=15;say(r,'beaten')}}
  const long=r=>can(r,'rage')?24:16,calling=r=>{r.over=Math.max(r.over,r.b+long(r));r.energy=0};
  function rate(r,n,b){
    if(r.done.has(n.i))return;const off=Math.abs(b-n.t)*r.spb,g=off<.05?3:off<.095?2:1;r.done.add(n.i);r.hits++;if(g===3)r.perfect++;wound(r,n);
    const was=mult(r);r.combo++;r.best=Math.max(r.best,r.combo);const pts=[0,100,200,g===3&&can(r,'eye')?450:300][g]*mult(r)*(twice(r)?2:1)*(g===3&&n.kind==='strike'&&can(r,'golden')?3:1);r.score+=pts;
    if(r.over<=r.b){r.energy+=[0,.012,.02,.03][g]*(can(r,'focus')?1.5:1);if(r.energy>=1){r.energy=0;r.over=r.b+long(r);say(r,'overdrive')}}
    say(r,'note',{g,pts,n});if(mult(r)>was)say(r,'mult',{m:mult(r)})}
  function hurt(r,why){
    if(r.dead)return false;const free=r.safe>r.b||r.rose>r.b;
    if(!free){
      if(r.shield){r.shield=false;r.combo=0;r.energy=0;r.safe=r.b+2.5;say(r,'saved')}
      else{const i=r.items.findIndex(k=>ITEMS.LIST[k].kind==='save');
        if(i>=0){const id=r.items.splice(i,1)[0];r.safe=r.b+4;say(r,'saved',{id});calling(r);say(r,'combo',{text:'OVERDRIVE'})}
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
  // Stronger weapons bring a few more points.
  const extra=r=>{const p=power(r);if(!p)return 0;if(can(r,'glow'))r.lit=Math.min(r.b+6,r.lit+1.4);const v=30*p*mult(r)*(twice(r)?2:1);r.score+=v;return v};
  function smash(r,o){r.got.add(o);const lamp=o.y!==undefined&&!o.eagle;if(o.eagle)r.score+=500*mult(r);say(r,'smash',{o,lamp,more:lamp?0:extra(r)});if(lamp){const was=power(r);r.score+=300*mult(r);r.lit=r.b+6;const two=r.slowTo>r.b||r.rose>r.b;r.orbs+=two?2:1;if(two)say(r,'combo',{text:'DOUBLE BITE',soft:true});if(power(r)>was){say(r,'power',{p:power(r)});if(ARM[r.kind].learns[power(r)-1]==='skin'&&!r.shield){r.shield=true;say(r,'skin')}}}}
  // Whoever has learned it takes the next danger along with one blow. Then the weapon has to rest. The notes count as hit, so nobody loses the combo.
  function chain(r,from,p){
    const A=ARM[r.kind],to=from.b+A.far*(can(r,'storm')?1.7:1),got=A.takes.flatMap(k=>r.way[k]).filter(o=>o.b>r.b&&o.b<=to&&o.b!==from.b&&!r.got.has(o)&&!r.done.has(o.n.i)&&!r.loose.has(o.n.i)&&!o.keep&&(o.y===undefined||o.eagle)).sort((a,b)=>a.b-b.b).slice(0,can(r,'storm')?2:1);let nth=1;
    if(!got.length)return;r.ready=r.b+REST[r.kind];const was=mult(r);
    for(const o of got){r.got.add(o);for(const n of o.eagle?[r.way.notes[o.n.i-1],o.n]:[o.n])if(!r.done.has(n.i)&&!r.loose.has(n.i)){r.done.add(n.i);wound(r,n);r.hits++;r.perfect++;r.combo++;r.score+=400*mult(r)*(twice(r)?2:1);if(r.over<=r.b)r.energy=Math.min(.99,r.energy+.03)}extra(r);say(r,'blast',{o,from,p,nth:++nth,all:got.length+1});from=o}
    r.best=Math.max(r.best,r.combo);if(mult(r)>was)say(r,'mult',{m:mult(r)})}
  function strike(r){
    if(r.dead||r.won||r.b-r.struck<.24)return;r.struck=r.b;r.log.h.push(+r.b.toFixed(2));const p=power(r),early=r.kind==='hunter'?.62:.3;
    const near=o=>{const d=o.n.t-r.b;return!r.got.has(o)&&d<early&&d>-.24};
    const o=r.way.air.find(o=>near(o)&&Math.abs(r.y+40-o.y)<105)||r.way.foes.find(near);
    say(r,'strike',{o,p});if(!o)return;smash(r,o);rate(r,o.n,r.b);if(r.b>=r.ready&&['spark','cleave','twin'].some(id=>can(r,id)))chain(r,o,p)}
  const bridge=(r,a,z)=>{for(const g of r.way.gaps)if(g.b>a&&g.a<z&&!r.bridges.includes(g))r.bridges.push(g)};
  function use(r){ // the treasure in the bag; the ones that save work by themselves
    if(r.dead||r.won||r.b<0)return;const i=r.items.findIndex(k=>ITEMS.LIST[k].kind!=='save');if(i<0){say(r,'nothing',{auto:r.items.length>0});return}
    const id=r.items.splice(i,1)[0],kind=ITEMS.LIST[id].kind,b=r.b,pair=r.slowTo>b||r.rose>b;say(r,'item',{id,kind});
    // treasures that work together: a second one while the first still runs, or a cleared way in the middle of an overdrive
    if(pair){calling(r);say(r,'combo',{text:'TWO TREASURES: OVERDRIVE'})}else if(kind==='clear'&&r.over>b){r.over+=12;say(r,'combo',{text:'LONGER OVERDRIVE'})}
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
    for(const s of way.shards){if(s.b>b+.3)break;if(!r.got.has(s)&&Math.abs((s.b-b)*PXB)<(magic?60:34)&&Math.abs(r.y+42-s.y)<(magic||can(r,'lure')?320:62)){r.got.add(s);r.score+=20*mult(r);r.flowers+=can(r,'purse')?2:1;say(r,'shard',{o:s})}}
    for(const n of way.notes){if(n.t>b)break;if(r.done.has(n.i)||r.loose.has(n.i)||n.t<b-1)continue;
      if(magic){rate(r,n,n.t);if(n.kind==='strike'){const o=way.foes.find(o=>o.n===n)||way.air.find(o=>o.n===n);if(o&&!r.got.has(o))smash(r,o)}}
      else if(n.t<b-.3){r.loose.add(n.i);slip(r)}}
    if(!r.boss&&b>=BOSS.START){const full=.9*way.notes.filter(n=>n.t>=BOSS.START).reduce((v,n)=>v+(n.kind==='strike'?1:.6),0);r.boss={hp:full,full,out:false};say(r,'boss')}
    if(b>=END){r.won=true;if(!r.boss.out)say(r,'flee');r.levels++;r.score+=10000*(r.level+1)+(r.level===2&&r.shield?10000:0);say(r,'win')}}
  function advance(r,to){let left=Math.min(1.5,to-r.b);while(left>1e-6&&!r.dead&&!r.won){const d=Math.min(1/60,left);if(r.demo)pilot(r,d);step(r,d);left-=d;const L=r.log,k=Math.floor(r.b*8)-L.a;while(L.y.length<=k){L.y.push(Math.round(r.y));L.s.push(Math.round(r.score))}}} // the log is what the ghost runs by later
  // Plays by itself: behind the menu, and to check that every way can be done (shift: seconds too early or too late).
  function pilot(r,d,shift=0){const N=r.way.notes;while(r.at<N.length&&N[r.at].t+shift/r.spb<=r.b+d/2){const n=N[r.at++];if(n.t<r.b-1||r.loose.has(n.i)||r.done.has(n.i))continue;n.kind==='jump'?jump(r):strike(r)}}
  function check(kind,level=0,shift=0,jitter=0,items=[],useAt=-1,orbs=0,daily=null){const r=newRun(kind,{level,daily});r.orbs=orbs;r.shield=false;r.items=[...items];let k=7;const rnd=()=>(k=(k*16807)%2147483647)/2147483647*2-1;let off=shift+rnd()*jitter,last=0,dark=1;
    while(!r.dead&&!r.won){if(r.at!==last){last=r.at;off=shift+rnd()*jitter}if(useAt>=0&&r.b>=useAt){use(r);useAt=-1}pilot(r,1/60,off);step(r,1/60);dark=Math.min(dark,light(r));r.events.length=0}
    return{kind,level:level+1,end:r.won?'done':r.dead+' at bar '+(r.b/4).toFixed(2),score:Math.round(r.score),best:r.best,perfect:r.perfect,hits:r.hits,notes:r.way.notes.length,orbs:r.orbs,flowers:r.flowers,boss:r.boss?r.boss.out?'beaten':'away':'-',darkest:+dark.toFixed(2)}}
  // The daily run: the date alone makes the way. A way that could not be done cleanly is thrown away, on every computer the same.
  const days={},today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
  function dayOf(no=today(),pace=1){if(days[no])return days[no];let d;for(let k=0;k<40;k++){d={...WORLD.day(no,k),pace};if([-.06,0,.06].every(s=>check('barbarian',d.level,s,0,[],-1,0,d).end==='done'))break}return days[no]=d}

  // Ways that are made from a number are also used for the endless mode (every round a little faster) and for duels.
  const isDay=r=>!!r.daily&&!r.daily.type,isDuel=r=>r.daily?.type==='duel',isEndless=r=>r.daily?.type==='endless',num=n=>Math.round(n).toLocaleString('en-US');
  const label=r=>isDuel(r)?'DUEL':isEndless(r)?'ENDLESS':'DAILY RUN';
  const duel=(no=200000+Math.floor(Math.random()*800000),rival=null)=>({...dayOf(no),type:'duel',rival});
  const round=(n=1,base=2000000+3*Math.floor(Math.random()*300000))=>{base+=n>1?0:(2-base%3+3)%3;return{...dayOf(base+n,Math.min(1.5,1+.07*(n-1))),type:'endless',round:n,base}};
  // The duel code: which way, which hero, how many points, and a check number against typing errors. Ten letters, no server.
  const ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ',CODE=2;
  function encode(no,hero,score){let v=((CODE*1048576+no)*4+HERO.kinds.indexOf(hero))*524288+Math.min(524287,Math.floor(score/10));v=v*64+v%61;let s='';for(let i=0;i<10;i++){s=ABC[v%32]+s;v=Math.floor(v/32)}return s.slice(0,5)+'-'+s.slice(5)}
  function decode(text){const s=text.toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');if(s.length!==10||[...s].some(c=>!ABC.includes(c)))return null;let v=[...s].reduce((a,c)=>a*32+ABC.indexOf(c),0);const sum=v%64;v=Math.floor(v/64);if(v%61!==sum)return null;const score=v%524288*10;v=Math.floor(v/524288);const hero=HERO.kinds[v%4];v=Math.floor(v/4);if(Math.floor(v/1048576)!==CODE)return null;return{no:v%1048576,rival:{score,hero}}}

  // ---------- what stays on this computer: edelweiss, the wardrobe, the streak of days, the ghost ----------
  const read=(k,d)=>{try{return JSON.parse(SOUND.store(k))??d}catch{return d}},save=(k,v)=>SOUND.store(k,JSON.stringify(v));
  const SHOP={dog:{name:'Lando',list:[['','Just Lando',0],['scarf','Scarf',60],['shades','Shades',120],['bell','Cow bell',150],['apron','Blue apron',180],['sausage','Sausage chain',220],['barrel','Rescue barrel',260],['goggles','Ski goggles',300],['wreath','Flower wreath',340],['hat','Felt hat',420],['loden','Loden jacket',480],['pack','Rope and pack',540],['cape','Hero cape',600],['horns','Krampus horns',750],['crown','King\'s crown',1000]]},
    skin:{name:'Heroes',list:[['','Classic',0],['winter','Winter',300],['tracht','Tracht',400],['vintner','Wine grower',500],['neon','Neon',600],['rescue','Mountain rescue',700],['krampus','Krampus',900],['gold','Gold',1200]]},
    trail:{name:'Trail',list:[['','None',0],['snow','Snow',80],['embers','Embers',160],['apples','Apples',200],['notes','Music',240],['leaves','Vine leaves',320],['bloom','Edelweiss',400],['flies','Fireflies',500],['rainbow','Rainbow',800],['feast','Feast',950]]},
    pal:{name:'Friends',list:[['','On your own',0],['bee','Busy bee',180],['sparrow','Sparrow',300],['marmot','Balloon marmot',560],['worm','Tatzelwurm',850],['cow','Flying cow',1100]]}};
  const wallet=()=>Math.max(0,Math.floor(+read('rushFlowers',0)||0)),owned=()=>{const v=read('rushOwn',[]);return Array.isArray(v)?v:[]},has=(type,id)=>!id||owned().includes(type+':'+id);
  let look={dog:'',skin:'',trail:'',pal:''};const dressUp=v=>{for(const k in look)look[k]=SHOP[k].list.some(i=>i[0]===v?.[k])?v[k]:'';HERO.wear(look.skin)};dressUp(read('rushWear',{}));
  const cheapest=()=>Math.min(...Object.entries(SHOP).flatMap(([k,S])=>S.list.filter(i=>!has(k,i[0])).map(i=>i[2])));
  // Three small tasks at a time. A finished one pays edelweiss and makes room for the next.
  const TASKS=[['orb','Collect # treats',10,25],['two','Double jump # times',12,20],['perfect','Hit # notes perfectly',80,30],['item','Use # treasures',3,30],['boss','Beat a boss',1,40],['foe','Strike # times',60,25],['over','Reach Overdrive # times',3,30],['flower','Pick # edelweiss',120,30],['clean','Finish a level without a scratch',1,50],['chain','Land # double hits',8,35],['weapon','Bring your weapon to level 5',1,40],['eagle','Strike # golden eagles',3,40],['daily','Finish the daily run',1,40],['combo','Make # treasure combos',2,40]];
  const taskText=T=>T[1].replace('#',T[2]);let toast=null;
  let tasks=read('rushTasks',null);if(!tasks||!Array.isArray(tasks.on)||tasks.on.length!==3||tasks.on.some(q=>!TASKS.find(T=>T[0]===q.id)))tasks={on:TASKS.slice(0,3).map(T=>({id:T[0],have:0})),next:3};
  function task(id,n=1){
    if(run.practice||run.demo)return;const q=tasks.on.find(q=>q.id===id);if(!q)return;q.have+=n;const T=TASKS.find(T=>T[0]===id);if(q.have<T[2])return;
    run.flowers+=T[3];toast={text:taskText(T),pay:T[3],born:t};SOUND.sfx.coin();let k=tasks.next;while(tasks.on.some(v=>v.id===TASKS[k%TASKS.length][0]))k++;q.id=TASKS[k%TASKS.length][0];q.have=0;tasks.next=k+1;save('rushTasks',tasks)}
  const taskRow=()=>{const row=el('div','tasks');for(const q of tasks.on){const T=TASKS.find(T=>T[0]===q.id),d=el('div','task',taskText(T));d.style.setProperty('--p',Math.min(1,q.have/T[2]));d.append(el('small','',(T[2]>1?q.have+' / '+T[2]+' · ':'')+'+'+T[3]));row.append(d)}return row};
  function bank(more=0){if(run&&!run.demo)save('rushTasks',tasks);if(!run||run.demo||run.practice||run.banked)return 0;run.banked=true;const n=run.flowers+more;if(n)save('rushFlowers',wallet()+n);return n}
  // One missed day is forgiven; after two the streak begins again.
  function diary(){const d=read('rushDay',{}),no=today(),gap=no-(d.last||0);return{no,best:gap===0?d.best||0:0,streak:gap<=2?d.streak||0:0,done:gap===0,gap}}
  const nth=n=>n+' day'+(n===1?'':'s')+' in a row';
  // The ghost: your best run once more, as a shadow. He is as far ahead or behind as his points are.
  let gh=null,gx=-60;const shadeKey=r=>isDuel(r)?'rushGhostDuel':r.daily?'rushGhostDay':'rushGhost';
  function summon(r){gh=null;gx=-60;if(r.practice||r.demo||isEndless(r)||!SOUND.on('rushShade'))return;const g=read(shadeKey(r),null);if(g&&Array.isArray(g.lv)&&HERO.KIT[g.c]&&(!r.daily||g.d===r.daily.no))gh=g}
  function keepShade(r,score){if(r.practice||r.demo||isEndless(r)||score<=0)return;const g=read(shadeKey(r),null);if(g&&(!r.daily||g.d===r.daily.no)&&g.s>=score)return;save(shadeKey(r),{d:r.daily?.no,s:score,c:r.kind,k:look.skin,lv:r.logs})}
  const along=(L,v,b)=>{const i=clamp(b*8-L.a,0,v.length-1),k=Math.floor(i);return v[k]+((v[k+1]??v[k])-v[k])*(i-k)};

  // ---------- the picture ----------
  const cv=$('view'),x=cv.getContext('2d');let W=1280,H=720,GY=520,playGY=520,PX=340,scale=1,dpr=1;
  let run=null,mode='menu',camY=0,shake=0,slow=1,t=0,last=0,bits=[],rings=[],calls=[],floats=[],bolts=[],trail=[],snow=[],storms=[],hearts=[],pulse=0,shownScore=0,heat=0,torch=1,flare=0,wonAt=0,shieldAt=0,zoom=1,playPX=340,seed=0,rich=true,busyFor=0,beatNow=0;
  const mixHex=(a,b,k)=>{const p=h=>h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):h.match(/\d+/g).map(Number),A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')+')'};
  const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${clamp(a).toFixed(3)})`};
  const glows={};const glow=c=>glows[c]||(glows[c]=(()=>{const g=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(c,.85));r.addColorStop(.35,rgba(c,.3));r.addColorStop(1,rgba(c,0));q.fillStyle=r;q.fillRect(0,0,64,64);return g})());
  const shine=(c,px,py,r,a=1)=>{if(r<=0||a<=0)return;x.save();x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.drawImage(glow(c),px-r,py-r,r*2,r*2);x.restore()};
  // In the menu the camera stands close to him on the right; when the run begins it swings back.
  const viewPX=()=>mode==='menu'?Math.round(W*.68):mode==='over'?-320:playPX,viewGY=()=>mode==='menu'?Math.round(H*.53):playGY; // below him there is room for the choice of heroes
  // Fingers instead of keys: the left half of the screen jumps, the right half strikes. On a small screen the display is drawn larger (HS), clear of notches and rounded corners (edge).
  const hand={on:matchMedia('(pointer: coarse)').matches,hold:null,use:null},edge={t:0,r:0,b:0,l:0};let HS=1;
  const fingers=()=>document.documentElement.classList.toggle('touch',hand.on);fingers();
  const panel=f=>{const w=W,h=H;x.save();x.translate(edge.l/scale,edge.t/scale);x.scale(HS,HS);W=(w-(edge.l+edge.r)/scale)/HS;H=(h-(edge.t+edge.b)/scale)/HS;try{f()}finally{W=w;H=h;x.restore()}},slim=()=>W<600;
  const fitted=(s,size,weight,max)=>{const set=n=>x.font=weight+' '+n+'px "Segoe UI",system-ui,sans-serif';set(size);const w=x.measureText(s).width;if(w<=max)return w;set(size*max/w);return max};
  function resize(){const E=getComputedStyle($('safe'));edge.t=parseFloat(E.paddingTop)||0;edge.r=parseFloat(E.paddingRight)||0;edge.b=parseFloat(E.paddingBottom)||0;edge.l=parseFloat(E.paddingLeft)||0;dpr=Math.min(1.75,devicePixelRatio||1);const cw=innerWidth,ch=innerHeight;scale=Math.min(ch/720,cw/860);W=cw/scale;H=ch/scale;HS=clamp(.8/scale,1,1.7);playGY=Math.round(H*.735);GY=viewGY();playPX=Math.round(Math.min(W*.27,360));PX=viewPX();cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}
  const sx=b=>PX+(b-(run?run.b:0))*PXB,sy=y=>GY-(y-camY);
  const sprite=(c,px,py,z,ax=c.width/2,ay=c.height,rot=0)=>{x.save();x.imageSmoothingEnabled=false;x.translate(px,py);if(rot)x.rotate(rot);x.drawImage(c,-ax*z,-ay*z,c.width*z,c.height*z);x.restore()};

  function voxels(px,py,cols,n,power=1){if(calm())n=Math.min(n,10);for(let i=0;i<n&&bits.length<620;i++){const a=Math.random()*6.283,v=(80+Math.random()*420)*power;bits.push({x:px+(Math.random()-.5)*26,y:py+(Math.random()-.5)*34,vx:Math.cos(a)*v+60,vy:Math.sin(a)*v-190*power,s:4+Math.random()*9,c:cols[i%cols.length],life:.7+Math.random()*.7})}}
  const ring=(px,py,c,r=130)=>rings.push({x:px,y:py,c,r,life:1});
  // Only one call at a time; the important ones (top) are not covered by smaller ones.
  const call=(text,sub,c='#ffd27a',size=70,top=0)=>{const q=calls[0];if(q&&q.top>top&&t-q.born<1.05)return;calls=[{text,sub,c,size,top,born:t}]};
  const float=(text,c,px,py,size=20)=>floats.push({text,c,x:px,y:py,size,born:t});
  // ---------- the boss, high above the way ----------
  let bossIn=-9,bossHit=-9,bossOut=-9,darts=[],casts=new Set();
  function giant(dt){
    const B=run.boss;if(!B||mode==='over'||mode==='menu')return;const L=BOSS.LIST[run.level],age=t-bossIn,gone=bossOut>0?t-bossOut:0,won=B.out;if(gone>2.2)return;
    const come=clamp(age/1.1),e=1-(1-come)*(1-come)*(1-come),X=Math.max(PX+250,W-300)+(1-e)*420+(won?gone*40:gone*gone*330),Y=GY-205+Math.sin(t*1.9)*12-(won?120*gone-230*gone*gone:gone*gone*200)-(1-e)*60,ow=t-bossHit<.16||won,soon=[...run.way.foes,...run.way.spikes].find(o=>o.b-run.b>1.5&&o.b-run.b<2.3&&!run.got.has(o)),Z=3.3+.1*pulse;
    const fade=won?clamp(1.5-gone):1;shine(L.c,X,Y-110,190+20*pulse,.3*fade);x.save();x.globalAlpha=fade;sprite(BOSS.draw(run.level,!!soon,ow),X+(ow&&!won?(Math.random()-.5)*10:0),Y,Z,BOSS.W/2,BOSS.H,won?gone*2.2:Math.sin(t*1.3)*.04);x.restore();
    if(!gone&&soon){const k=(2.3-(soon.b-run.b))/.8,hx=X+(run.level?70:-78),hy=Y-150,tx=sx(soon.b),ty=sy(soon.h+30),u=k*k,cx=hx+(tx-hx)*u,cy=hy+(ty-hy)*u-Math.sin(u*Math.PI)*40;shine(L.c,cx,cy,34,.95);shine('#ffffff',cx,cy,14,.9);if(k>.9&&!casts.has(soon)){casts.add(soon);ring(tx,ty,L.c,80);voxels(tx,ty,L.bits,6,.45)}}
    for(let i=darts.length-1;i>=0;i--){const d=darts[i],k=(t-d.born)/.3;if(k>=1){darts.splice(i,1);bossHit=t;voxels(X-20,Y-100,[d.c,...L.bits],d.big?9:4,.6);if(d.big)ring(X-10,Y-100,d.c,110);continue}const px=d.x+(X-d.x)*k,py=d.y+(Y-100-d.y)*k-Math.sin(k*Math.PI)*60;shine(d.c,px,py,d.big?40:24,.95);shine('#ffffff',px,py,d.big?16:9,.9)}}
  function bossBar(){const B=run.boss;if(!B||run.won||B.out)return;const L=BOSS.LIST[run.level],w=Math.min(380,W-(slim()?60:560)),k=clamp(B.hp/B.full),age=clamp((t-bossIn)/.8),px=W/2-w/2,y=slim()?352:112;if(w<120)return;B.show=B.show===undefined?1:B.show+(k-B.show)*.08;x.fillStyle='rgba(9,10,15,.8)';x.fillRect(px-6,y-6,w+12,36);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(px,y,w,11);x.fillStyle='#fff3cf';x.fillRect(px,y,w*Math.min(age,B.show),11);x.fillStyle=L.c;x.fillRect(px,y,w*Math.min(age,k),11);small(L.name.toUpperCase(),W/2,y+25,'center','#f6f1e6')}
  function notice(){if(!toast)return;const a=t-toast.born;if(a>3.2){toast=null;return}const k=Math.min(1,a*5,(3.2-a)*5),s=toast.text;x.save();x.globalAlpha=k;x.font='700 19px "Segoe UI",system-ui,sans-serif';const w=Math.max(260,x.measureText(s).width+130),px=W/2-w/2,y=hand.on?(slim()?430:166)-(1-k)*30:H-116+(1-k)*30;plate(px,y,w,58);small('TASK DONE',px+20,y+21,'left','#f2cd7c');x.font='700 19px "Segoe UI",system-ui,sans-serif';x.textAlign='left';x.fillStyle='#f6f1e6';x.fillText(s,px+20,y+44);x.textAlign='right';F(24);x.fillStyle='#ffe2a0';x.fillText('+'+toast.pay,px+w-46,y+39);x.imageSmoothingEnabled=false;x.drawImage(WORLD.EDEL,px+w-40,y+19,24,24);x.restore()}
  const NAMES=['','GOOD','GREAT','PERFECT'],TINT=['','#aeb6c4','#8fe8d6','#ffe2a0'],RAINBOW=['#ff8fb8','#ffd27a','#8fe08a','#7fe3d6','#a18cf0'];
  // What happened in the rules becomes picture and sound here.
  function show(e){
    const quiet=run.demo,px=PX,py=sy(e.y),K=HERO.KIT[run.kind],S=SOUND.sfx;
    if(e.type==='jump'){if(!quiet)S.jump(e.two);voxels(px-8,py,['#ffffff','#cfd8e8'],e.two?10:5,.35);if(e.two)ring(px,py,'#a9e8ff',70)}
    if(e.type==='land'){if(!quiet)S.land();voxels(px,py,['#cfd8e8','#8f9db8'],4,.28);run.squash=t}
    if(e.type==='strike'){if(!quiet){S[run.kind]();if(e.p)S.heft(e.p)}run.hitAt=t;const o=e.o;if(look.trail&&!quiet)for(let i=0;i<9;i++)dust.push({x:px+40+i*9,y:py-40+(Math.random()-.5)*50,vx:120+Math.random()*320,vy:(Math.random()-.5)*160,s:6+Math.random()*4,i:i+Math.floor(t*9),life:.8,a:Math.random()*6});
      if(e.p&&o){shake=Math.max(shake,5+.8*e.p);voxels(px+60,py-40,[HERO.GLOW[e.p],'#ffffff'],3*e.p,.8)}bolts.push({kind:run.kind,p:e.p,born:t,hit:!!o,b:o?o.b:run.b+(run.kind==='hunter'?1.4:.6),y:o?(o.y??o.h+30):e.y+40,y0:e.y+42})}
    if(e.type==='smash'){const o=e.o,ox=sx(o.b),oy=sy(o.y??o.h+30),P=1+.05*power(run),cols=e.lamp?['#ffe2a0',TREATS.tint(treat(o)),'#ffffff']:o.eagle?['#6e4322','#f0e4cc','#e3b05a','#99653a']:o.wolf?['#8d96a8','#e6ebf2','#4c5365','#ffd34f']:['#ee7f2d','#fff1dc','#ffb347','#5a2c14'];
      if(!quiet){S.smash();if(e.lamp){S.lantern();if(Math.random()<.2)SOUND.yodel(2)}if(o.eagle)S.eagle()}voxels(ox,oy,[...cols,K.spark[0]],e.lamp?40:32,1.15);ring(ox,oy,e.lamp?TREATS.tint(treat(o)):K.spark[0],(e.lamp?190:150)*P);ring(ox,oy,'#ffffff',80);shake=Math.max(shake,o.eagle?9:6);
      if(e.lamp){flare=1;ring(px,py-40,'#ffd27a',620);float(TREATS.name(treat(o))+'!','#fff0c4',ox,oy-34,26)}else{const p=power(run);if(p)ring(ox,oy,HERO.GLOW[p],150+14*p);if(e.more)float('+'+e.more.toLocaleString('en-US'),HERO.GLOW[p],ox+20,oy-(o.eagle?74:44),18+p)}if(o.eagle)float('GOLDEN EAGLE','#f0d9a0',ox,oy-44,22)}
    if(e.type==='blast'){const o=e.o,f=e.from,h=q=>q.y??q.h+26,g=HERO.GLOW[e.p]||K.spark[0],c=[g,...K.spark,'#ffffff'];bolts.push({link:true,p:e.p,born:t,b0:f.b,y0:h(f),b:o.b,y:h(o),c:g});voxels(sx(o.b),sy(h(o)),c,30+2*e.p,1.1);ring(sx(o.b),sy(h(o)),g,170+10*e.p);ring(sx(o.b),sy(h(o)),'#ffffff',90);if(!quiet){S.smash();if(e.nth===e.all)float(['','','DOUBLE HIT!','TRIPLE HIT!','MEGA HIT!'][e.all],g,sx(o.b),sy(h(o))-60,24+4*e.all)}shake=Math.max(shake,8+.6*e.p)}
    if(e.type==='gone'){const o=e.o;voxels(sx(o.b),sy(o.y??o.h+26),[...K.spark,'#ffffff'],14,.9);ring(sx(o.b),sy(o.y??o.h+26),K.spark[0],90)}
    if(e.type==='note'){if(!quiet)S.note(Math.floor(e.b/4),e.g);if(!quiet)floats=floats.filter(f=>!f.rate);floats.push({text:NAMES[e.g],c:TINT[e.g],x:px,y:GY+72,size:e.g===3?30:24,born:t,rate:true});if(quiet)floats=[]; // below the lane, so it never covers the clown
      pulse=1;if(e.g===3)ring(px,py-38,'#ffe2a0',85)}
    if(quiet)return;
    if(e.type==='strike'&&e.o)rumble(.15+.1*e.p,70+15*e.p);if(['power','saved','beaten','die','boss'].includes(e.type))rumble(.8,320);
    if(e.type==='jump'&&e.two)task('two');
    if(e.type==='note'&&e.g===3)task('perfect');
    if(e.type==='smash'){task(e.lamp?'orb':'foe');if(e.o.eagle)task('eagle')}
    if(e.type==='blast'){task('foe');if(e.nth===2)task('chain')}
    if(e.type==='shard')task('flower');
    if(e.type==='item'||e.type==='saved'&&e.id)task('item');
    if(e.type==='overdrive')task('over');
    if(e.type==='power'&&e.p===4)task('weapon');
    if(e.type==='saved')run.scar=run.level;
    if(e.type==='win'){if(run.scar!==run.level)task('clean');if(isDay(run))task('daily')}
    if(e.type==='combo'){if(!e.soft)S.over();task('combo');call('COMBO!',e.text,'#7fe3d6',80,1);ring(px,py-40,'#7fe3d6',300);ring(px,py-40,'#ffe2a0',220);voxels(px,py-40,['#7fe3d6','#ffe2a0','#ffffff'],30,1.1)}
    if(e.type==='boss'){const L=BOSS.LIST[run.level];bossIn=t;bossHit=bossOut=-9;darts=[];casts=new Set();S.boss();SOUND.boost(true);call(L.name.toUpperCase(),L.sub,L.c,84,2);shake=Math.max(shake,14)}
    if(e.type==='sting'){const c=e.strike?HERO.GLOW[power(run)]:'#ffe2a0';darts.push({x:px+30,y:py-45,c,big:e.strike,born:t});S.sting(e.k)}
    if(e.type==='beaten'){const L=BOSS.LIST[run.level],X=W-300,Y=GY-300;bossOut=t;S.beaten();setTimeout(()=>SOUND.yodel(4,true),500);if(run.rose<=run.b)SOUND.boost(false);task('boss');call(L.name.toUpperCase()+' IS BEATEN','+'+(15000*(run.level+1)).toLocaleString('en-US')+' POINTS',L.c,72,2);voxels(X,Y,[...L.bits,'#ffffff'],110,1.7);for(const r of [200,360,560])ring(X,Y,L.c,r);shake=22}
    if(e.type==='flee'){bossOut=t;S.flee();SOUND.boost(false)}
    if(e.type==='mult'){S.up(e.m);const yo=e.m>7?3:Math.random()<.7?Math.floor(Math.random()*5):-1;yo<0?SOUND.cheer(e.m):SOUND.yodel(yo,e.m>4);const w=yo>=0?['HOLLADIRIO!','JOLOLOITI!','JUCHUI!','HOLARADIRI!','HOLDRIO!'][yo]:{2:'WAAI!',3:'YATTA!',4:'SUGOI!',5:'IKUZO!',6:'KAKKOII!',7:'SAIKOU!',8:'BANZAI!'}[e.m];call('×'+e.m,w,e.m>5?'#ffb347':'#ffd27a',96);ring(px,py-40,'#ffd27a',210);voxels(px,py-40,K.spark,18,.9);shake=Math.max(shake,6)}
    if(e.type==='power'){const c=HERO.GLOW[e.p];S.forge(e.p);if(e.p>3)SOUND.yodel(3,true);storms.push({id:'forge',p:e.p,kind:run.kind,born:t,c});call(ARM[run.kind].name+' LV '+(e.p+1),SKILL[ARM[run.kind].learns[e.p-1]],c,76,1);for(const r of [220,380,560])ring(px,py-40,c,r+30*e.p);voxels(px,py-40,[c,'#ffffff',...K.spark],50+14*e.p,1.3);shake=Math.max(shake,12+e.p);plateAt=t}
    if(e.type==='skin'){S.shield();shieldAt=t}
    if(e.type==='slip'&&e.was>1)float('COMBO LOST','#9aa1ad',px,py-140,20);
    if(e.type==='overdrive'){S.over();call('OVERDRIVE','DOUBLE POINTS','#7fe3d6',84);ring(px,py-40,'#7fe3d6',300);voxels(px,py-40,['#7fe3d6','#ffffff','#ffd27a'],50,1.3);shake=10}
    if(e.type==='shield'){S.shield();shieldAt=t;call('SHIELD','SAVES YOU ONCE','#8fe8ff',62);ring(px,py-40,'#8fe8ff',200)}
    if(e.type==='saved'){const I=e.id&&ITEMS.LIST[e.id],c=e.id==='phoenix'?'#ff9a5c':e.id==='bear'?'#ff8a7a':e.id==='clover'?'#8fe08a':'#8fe8ff';if(I)S.save();S.crack();SOUND.cheer('oh');call('SAVED!',I?I.name.toUpperCase():'SHIELD BROKEN',c,72);ring(px,py-40,c,280);if(I){ring(px,py-40,'#ffffff',180);storms.push({id:e.id,born:t,c})}voxels(px,py-40,[c,'#ffffff','#5aa9d6'],60,1.3);shake=16}
    if(e.type==='item'){const I=ITEMS.LIST[e.id],c=ITEMS.TINT[e.kind];storms.push({id:e.id,born:t,c});ring(px,py-40,c,420);ring(px,py-40,'#ffffff',200);voxels(px,py-40,[c,'#ffffff',...K.spark],44,1.2);
      call(I.name.toUpperCase(),{clear:'THE WAY IS CLEAR',slow:'SEVEN SLOW SECONDS',rose:'NOTHING CAN STOP YOU'}[e.kind],c,e.kind==='rose'?72:58);
      if(e.kind==='slow'){SOUND.tempo(SLOW);S.slow()}if(e.kind==='clear'){S.clear();shake=18}if(e.kind==='rose'){S.rose();SOUND.boost(true);SOUND.yodel(4);flare=1}}
    if(e.type==='nothing')float(e.auto?'IT WORKS BY ITSELF':'NO TREASURE LEFT','#aeb6c4',px,py-140,18);
    if(e.type==='slowEnd'){SOUND.tempo(1);S.fast();ring(px,py-40,'#b9a4ff',240)}
    if(e.type==='roseEnd'){SOUND.boost(!!run.boss&&!run.boss.out);S.fast();ring(px,py-40,'#ff8fb8',260);voxels(px,py-40,RAINBOW,30,1)}
    if(e.type==='bump'){S.crack();float('OUCH','#aeb6c4',px,py-140,26);shake=12}
    if(e.type==='shard'){S.shard(run.shards=(run.shards||0)+1);voxels(sx(e.o.b),sy(e.o.y),['#ffe2a0'],3,.3)}
    if(e.type==='die'){const mine=run;S.die();SOUND.cheer('oh');SOUND.stop(true);shake=20;slow=.35;
      const art=HERO.draw(run.kind,{air:0,t}),d=art.getContext('2d').getImageData(0,0,HERO.W,HERO.H).data,Z=2.5*K.size; // he bursts into his own pixels
      for(let yy=0;yy<HERO.H;yy+=2)for(let xx=0;xx<HERO.W;xx+=2){const i=(yy*HERO.W+xx)*4;if(d[i+3]>100&&bits.length<900){const a=Math.random()*6.28,v=60+Math.random()*330;bits.push({x:px+(xx-HERO.MID)*Z,y:py+(yy-HERO.FOOT)*Z,vx:Math.cos(a)*v+90,vy:Math.sin(a)*v-240,s:5,c:`rgb(${d[i]},${d[i+1]},${d[i+2]})`,life:1+Math.random()*.6})}}
      setTimeout(()=>{if(mode==='play'&&run===mine&&run.dead)finish()},1150)}
    if(e.type==='win'){const mine=run,L=LEVELS[run.level],full=run.level===2&&!run.daily;wonAt=t;flare=1;
      run.next=()=>{if(mode!=='play'||run!==mine||!run.won||run.left)return;if(busy)return setTimeout(run.next,500);run.left=true;wipe(()=>{if(isEndless(run)){run.daily=round(run.daily.round+1,run.daily.base);cards(run.daily.level)}else run.practice||run.daily||full?finish():cards(run.level+1)})};S.win();SOUND.tempo(1);setTimeout(()=>{if(run===mine)SOUND.yodel(full?3:1,true)},260);const fresh=!run.practice&&!run.daily&&unlock(run);
      call(isEndless(run)?'ROUND '+run.daily.round+' DONE':run.daily?label(run)+' DONE':full?'YOU MADE IT!':'LEVEL '+(run.level+1)+' DONE',run.boss.out?L.goal:BOSS.LIST[run.level].name.toUpperCase()+' GOT AWAY','#ffd27a',full?90:80,2);
      if(fresh)setTimeout(()=>{if(run===mine)call('CLOWN UNLOCKED','THE LEGENDARY CLASS IS YOURS','#ff8fb8',64,2)},4300);
      for(let k=0;k<(full?9:5);k++)setTimeout(()=>{if(mode!=='play'||run!==mine)return;const fx=PX+Math.random()*W*.5,fy=H*(.15+Math.random()*.3);voxels(fx,fy,[['#ffd27a','#fff3cf'],['#7fe3d6','#ffffff'],['#a18cf0','#e8dcff']][k%3],46,1.2);ring(fx,fy,'#ffd27a',220)},k*450);
      setTimeout(run.next,isEndless(run)?4600:fresh||full?7200:6200)}}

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
      else snack(treat(o),sx(o.b),sy(o.y)+Math.sin(t*4+o.b)*4)}
    for(const o of way.shields){if(o.b<b0||o.b>b1||run.got.has(o))continue;const px=sx(o.b),y=sy(o.y)+Math.sin(t*3)*5;bubble(px,y,34,.8);badge(px,y,18)}
    for(const o of way.shards){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const px=sx(o.b),y=sy(o.y)+Math.sin(t*3+o.b*5)*2;shine('#fff0b8',px,y,20,.35);x.save();x.imageSmoothingEnabled=false;x.translate(px,y);x.rotate(Math.sin(t*2+o.b*3)*.35);x.drawImage(WORLD.EDEL,-11,-11,22,22);x.restore()} // edelweiss
    // the flag, and below it the dog who has been waiting all the time
    const fx=sx(END+.9);if(fx<W+160){const y=sy(way.top);x.fillStyle='#d9dde6';x.fillRect(fx,y-190,6,190);x.fillStyle='#f2cd7c';x.beginPath();x.moveTo(fx+6,y-188);for(let i=0;i<=10;i++)x.lineTo(fx+6+i*10,y-188+Math.sin(t*6-i*.6)*i*.8);for(let i=10;i>=0;i--)x.lineTo(fx+6+i*10,y-130+Math.sin(t*6-i*.6)*i*.8);x.fill();x.fillStyle='#1a1408';x.font='900 40px "Segoe UI Black",system-ui,"Arial Black"';x.textAlign='center';x.fillText('SR',fx+56,y-146);if(!run.won)lando()}}
  // A treat from South Tyrol, in a halo of light so that it can be found in the dark. Neighbours are never the same.
  const treat=o=>{if(o.treat===undefined)run.way.air.filter(q=>!q.eagle).forEach((q,i)=>q.treat=(i*7+run.level*3)%TREATS.count);return o.treat};
  function snack(i,px,y){
    x.save();x.translate(px,y);x.rotate(t*.5);x.fillStyle='rgba(255,246,220,.2)';x.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4;x.moveTo(0,0);x.lineTo(Math.cos(a-.16)*46,Math.sin(a-.16)*46);x.lineTo(Math.cos(a+.16)*46,Math.sin(a+.16)*46)}x.fill();x.restore();
    sprite(TREATS.pic(i),px,y,3+.18*pulse,TREATS.N/2,TREATS.N/2,Math.sin(t*2.6+px*.01)*.14)}

  // The way shines like polished stone: whoever stands on it is mirrored in it.
  function mirror(c,px,y,z,ax=c.width/2,ay=c.height,a=.15){if(!rich)return;x.save();x.imageSmoothingEnabled=false;x.globalAlpha=a;x.translate(px,y+5);x.scale(z,-z*.8);x.drawImage(c,-ax,-ay);x.restore()}
  // Lando, the dog. He sits and waits, sees his clown, races towards him, leaps, and cuddles him to the ground.
  const SEES=.45,HUG=1.32,SNUG=4.1,ease=k=>{k=clamp(k);return k*k*(3-2*k)},down=()=>run.won?ease((t-wonAt-HUG)/.26):0;
  function lando(){
    const D=WORLD.dress(look.dog),a=run.won?t-wonAt:-1,y=sy(run.way.top),home=sx(END+1.8),S=SOUND.sfx,live=run.won&&!run.demo;let px=home,up=0,rot=0,art=D.sit[Math.floor(t*2)%2],z=3;
    if(a>=0&&a<SEES){art=D.up[Math.floor(t*13)%4];up=Math.abs(Math.sin(a/SEES*Math.PI*2))*20}
    else if(a>=SEES&&a<HUG){const k=(a-SEES)/(HUG-SEES),j=clamp((k-.68)/.32),e=k*(.45+.55*k);px=home+(PX+34-home)*e;art=D.up[Math.floor(t*20)%4];
      up=j?20*j+Math.sin(j*Math.PI)*74:Math.abs(Math.sin(k*21))*15;rot=j?.32-.6*j:Math.sin(k*21)*.13;
      if(!calm())for(let i=1;i<4;i++){x.save();x.globalAlpha=.13;sprite(art,px+i*24,y+6-up,3,20,46,rot);x.restore()}
      if(!j&&Math.random()<.5&&bits.length<500)bits.push({x:px+40,y:y-4,vx:120+Math.random()*130,vy:-90-Math.random()*130,s:4+Math.random()*5,c:['#cfd8e8','#8f9db8','#ffe2a0'][Math.floor(Math.random()*3)],life:.5})}
    else if(a>=HUG){const s=a-HUG,lick=a<SNUG,w=Math.sin(t*12);px=PX-70*down()+18+(lick?w*4:0);up=14+(1-clamp(s/.25))*16+(lick?Math.abs(w)*5:Math.sin(t*2.4)*1.5);rot=lick?-.1+w*.08:-.06;
      // his weapon flies aside
      const arm=HERO.arm(run.kind,power(run)).c,f=clamp(s/.55),q=2.5*HERO.KIT[run.kind].size;sprite(arm,PX+24+f*66,y+4-Math.sin(f*Math.PI)*120-(1-f)*50-arm.width/2*q*f,q,arm.width/2,arm.height/2,.3+f*(Math.PI*4.5-.3));
      art=lick?D.up[Math.floor(t*13)%4]:D.sit[Math.floor(t*3)%2]}
    if(live){const once=(k,at,fn)=>{if(a>=at&&!run.acts[k]){run.acts[k]=1;fn()}};
      once(0,.08,()=>S.bark(true));once(1,SEES,()=>S.paws());
      once(2,HUG,()=>{S.tackle();S.bark(true);shake=15;ring(PX-30,y-40,'#ff8fb8',230);voxels(PX-30,y-30,['#ff8fb8','#ffd27a','#ffffff','#cfd8e8'],46,1.1);call('LANDO!','HE MISSED YOU SO MUCH','#ff9fc0',84);for(let i=0;i<9;i++)hearts.push({x:PX-90+Math.random()*130,y:y-70-Math.random()*50,born:t+i*.04,s:Math.random()*6})});
      for(const [i,s] of [0,.95,1.9].entries()){once(3+i,HUG+.45+s,()=>S.lick());once(6+i,HUG+.75+s,()=>S.giggle())}once(9,SNUG+.2,()=>S.bark(false));
      if(a>HUG&&a-(run.heart||0)>(a<SNUG?.2:.55)){run.heart=a;hearts.push({x:PX-100+Math.random()*120,y:y-90,born:t,s:Math.random()*6})}}
    shine('#ffe2a0',px,y-50,120,.5);if(a<HUG){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(px,y+3,Math.max(20,46-up*.3),6,0,0,7);x.fill();mirror(art,px,y+up,z)}
    sprite(art,px,y+6-up,z,20,46,rot)}
  // In the menu Lando runs along behind his clown and jumps wherever the clown has jumped.
  function buddy(){
    if(mode!=='menu'||!run.demo||!run.log.y.length||!ui.querySelector('.heroes'))return;const b=run.b-.43,y=sy(along(run.log,run.log.y,b)),px=sx(b),h=ground(run,b),fly=h===null||along(run.log,run.log.y,b)>h+3,art=WORLD.dress(look.dog).up[fly?1:Math.floor(t*17)%4],up=fly?0:Math.abs(Math.sin(t*13))*7;
    if(h!==null){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(px,sy(h)+3,34,5,0,0,7);x.fill()}
    x.save();x.translate(px,y+5-up);x.scale(-1,1);sprite(art,0,0,2.5,20,46,fly?.16:Math.sin(t*13)*.07);x.restore()}
  const veil=document.createElement('canvas'),vx=veil.getContext('2d');veil.width=HERO.W;veil.height=HERO.H;
  function shade(dt){
    if(!gh||mode!=='play'||run.dead||run.won)return;const L=gh.lv[run.level];
    if(!L||run.b*8-L.a>=L.y.length-1){if(run.b>1&&run.b<END-2&&!run.past){run.past=true;SOUND.sfx.ghost();call('PAST YOUR GHOST','NEW GROUND FROM HERE','#9fe0ff',72);const px=PX+gx,y=sy(run.y)-40;ring(px,y,'#9fe0ff',240);voxels(px,y,['#9fe0ff','#e6f7ff','#6fb4ff'],46,1)}return}
    const lead=along(L,L.s,run.b)-run.score,want=(lead>0?1:-1)*(64+76*Math.min(1,Math.abs(lead)/(6000+run.score*.12)));run.lead=lead;gx+=(want-gx)*Math.min(1,dt*2.2);
    const b=run.b+gx/PXB,y=along(L,L.y,b),v=(along(L,L.y,b+.06)-along(L,L.y,b-.06))/.12,hit=L.h.find(h=>b>=h&&b-h<.45),art=HERO.draw(gh.c,{run:b*2,air:Math.abs(v)>60?clamp(v/V0,-1,1):null,hit:hit===undefined?-1:(b-hit)/.45,t,skin:gh.k||''}),K=HERO.KIT[gh.c],Z=2.5*K.size;
    vx.globalCompositeOperation='copy';vx.drawImage(art,0,0);vx.globalCompositeOperation='source-atop';vx.fillStyle='rgba(120,205,255,.7)';vx.fillRect(0,0,HERO.W,HERO.H);
    shine('#8fd4ff',PX+gx,sy(y)-42,80,.22);x.save();x.imageSmoothingEnabled=false;x.globalAlpha=.36+.06*Math.sin(t*5);x.translate(PX+gx,sy(y));x.scale(Z,Z);x.drawImage(veil,-HERO.MID,-HERO.FOOT);x.restore()}
  // What still shines when it gets dark: marks on the ground, rings, energy orbs and the eyes of the animals
  function beacons(){
    const way=run.way,b0=run.b-PX/PXB-.3,b1=run.b+(W-PX)/PXB+.3,dim=.35+.65*torch;
    for(const n of way.notes){if(n.t>b1)break;if(n.t<run.b-.25||n.kind!=='jump'||run.done.has(n.i)||run.loose.has(n.i))continue;const h=ground(run,n.t);if(h===null)continue;const y=sy(h),px=sx(n.t),k=run.level===0?1:run.level===1?.8:.65,near=Math.max(0,1-Math.abs(n.t-run.b)/1.2);
      x.globalAlpha=k*(.45+.55*near)*(near>0?1:dim);x.fillStyle='#dff6ff';x.beginPath();x.moveTo(px-13,y+26);x.lineTo(px,y+13);x.lineTo(px+13,y+26);x.lineTo(px+13,y+32);x.lineTo(px,y+19);x.lineTo(px-13,y+32);x.fill();x.globalAlpha=1}
    const target=(o,cy,c='#ffd27a')=>{const d=o.n.t-run.b;if(d<1&&d>-.1){const q=Math.max(0,d);x.strokeStyle=rgba(c,.95-q*.7);x.lineWidth=3;x.beginPath();x.arc(sx(o.b),cy,36+q*70,0,7);x.stroke();x.fillStyle=rgba(c,.1*(1-q));x.fill()}};
    const dark=1-torch;
    for(const o of way.foes){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const px=sx(o.b),y=sy(o.h);if(dark>.3)shine(o.wolf?'#ffd34f':'#ff9a5c',px-(o.wolf?34:29),y-(o.wolf?35:30),12,dark);target(o,y-28)}
    for(const o of way.air){if(o.b>b1)break;if(o.b<b0||run.got.has(o))continue;const y=sy(o.y);if(!o.eagle)shine('#ffd98a',sx(o.b),y,90+45*dark,.22+.2*dark);target(o,y,o.eagle?'#ff9a7a':'#ffe2a0')}}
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
    const pw=power(run),tint=HERO.GLOW[pw];
    if(run.kind==='mage')shine(pw?tint:'#ff8a6a',PX+27,y-63-pw,60+4*pw+26*(1-torch)+4*Math.sin(t*5),.4+.02*pw+.4*(1-torch)); // the gem on his staff
    if(pw&&!down()){const wx=run.kind==='hunter'?44:30;shine(tint,PX+wx,y-50-pw,44+5*pw,run.b>=run.ready?.12+.03*pw:.06); // his weapon glows, a little less while it rests
      if(pw>2&&!still&&!calm()&&Math.random()<.04*pw&&bits.length<400)bits.push({x:PX+wx+(Math.random()-.5)*46,y:y-40-Math.random()*60,vx:-40,vy:-60-Math.random()*90,s:3+Math.random()*3,c:Math.random()<.5?tint:'#ffffff',life:.5});
      }
    if(look.trail&&!still&&(mode==='play'||mode==='menu')){dustAt+=puff;while(dustAt>1){dustAt--;dust.push({x:PX-22,y:y-12-Math.random()*62,vx:-150-Math.random()*120,vy:-12-Math.random()*20,s:5+Math.random()*4,i:Math.floor(t*12),life:1.65,a:Math.random()*6})}}
    const art=HERO.draw(run.kind,{power:pw,run:down()&&t-wonAt<SNUG?t*5:still?null:run.b*2,air,hit,t,bare:down()>0}),sq=run.squash!==undefined?Math.max(0,1-(t-run.squash)/.14):0;
    const lie=down(),put=(px,py,a)=>{x.save();x.imageSmoothingEnabled=false;x.translate(px-70*lie,py-30*K.size*lie-Math.sin(lie*Math.PI)*26);x.globalAlpha=a;x.rotate(lie?-Math.PI/2*lie:air===null?(still?0:.05):-.12*air);x.scale(Z*(1+.12*sq),Z*(1-.14*sq+(air!==null?.05*Math.abs(air):0)));x.drawImage(art,-HERO.MID,-HERO.FOOT);x.restore()};
    if(!still)for(const [q,a] of [[4,.1],[9,.17],[14,.26]]){const p=trail[q];if(p&&(over||magic||air!==null||hit>=0||run.slowTo))put(sx(p.b)-(14-q)*(run.slowTo?5:2),p.y,a)} // see-through pictures of where he just was
    put(PX,y,safe?.62+.2*Math.sin(t*9):1);
    if(!lie){const g=ground(run,run.b);if(g!==null&&run.y>=g)mirror(art,PX,sy(g)+(run.y-g)*.8,Z,HERO.MID,HERO.FOOT,.17*(1-Math.min(1,(run.y-g)/150)))}
    // a small secret: whoever reaches ×8 is accompanied by butterflies, and in the menu one drops by now and then
    if(!lie){const n=mode==='menu'?t%16<7?1:0:mult(run)>=8?3:0;for(let i=0;i<n;i++)LIFE.guest(x,PX-46-i*30+Math.sin(t*1.7+i*2)*20,y-104-i%2*18+Math.sin(t*2.6+i*1.4)*13,i+run.level,t+i,1.25)}
    // the little friend from the wardrobe flies behind him
    if(look.pal&&!lie){const f=TREATS.pal(look.pal,t);if(f)sprite(f,PX-86+Math.sin(t*1.5)*10,y-92+Math.sin(t*2.7)*9,2.6,9,f.height/2,Math.sin(t*2)*.07)}
    if(run.shield&&!lie){const born=clamp((t-shieldAt)/.45),pop=born<1?1+.35*Math.sin(born*9)*(1-born):1;bubble(PX,y-46*K.size,74*K.size*born*pop,1,air||0);shine('#8fe8ff',PX,y-42,100,.22)}
    const arc=(left,all,c)=>{x.strokeStyle='rgba(10,11,16,.5)';x.lineWidth=7;x.beginPath();x.arc(PX,y-46,90,0,7);x.stroke();x.strokeStyle=rgba(c,.95);x.lineWidth=4;x.beginPath();x.arc(PX,y-46,90,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(left/all));x.stroke()};
    if(run.slowTo)arc(run.slowTo-run.b,7*SLOW/run.spb,'#b9a4ff');if(magic)arc(run.rose-run.b,ROSE,'#ff8fb8')}
  // what the trail is made of
  function motif(q,id,px,py,s,rot,i){q.save();q.translate(px,py);q.rotate(rot);
    if(id==='bloom'){q.imageSmoothingEnabled=false;q.drawImage(WORLD.EDEL,-s,-s,s*2,s*2)}
    else if(id==='snow'){q.strokeStyle='#eaf6ff';q.lineWidth=Math.max(1,s*.22);q.beginPath();for(let k=0;k<3;k++){const a=k*Math.PI/3;q.moveTo(-Math.cos(a)*s,-Math.sin(a)*s);q.lineTo(Math.cos(a)*s,Math.sin(a)*s)}q.stroke()}
    else if(id==='embers'){q.fillStyle=['#ffd27a','#ff8a4a','#ff5a4a'][i%3];q.fillRect(-s*.5,-s*.5,s,s);q.fillStyle='#fff3cf';q.fillRect(-s*.2,-s*.2,s*.4,s*.4)}
    else if(id==='notes'){q.rotate(-rot*.85);q.fillStyle=['#ffe2a0','#7fe3d6','#ff9fc0'][i%3];q.fillRect(-s*.7,s*.4,s*.8,s*.6);q.fillRect(0,-s,s*.25,s*1.6);q.fillRect(0,-s,s*.8,s*.35)}
    else if(id==='apples'||id==='feast'){q.imageSmoothingEnabled=false;q.drawImage(TREATS.pic(id==='apples'?i%2:i%TREATS.count),-s*1.25,-s*1.25,s*2.5,s*2.5)}
    else if(id==='leaves'){q.fillStyle=['#e8742a','#c9343e','#ffc24a','#8fae3c'][i%4];q.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?s*.62:s*1.25;q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}q.fill();q.fillStyle='rgba(90,40,20,.6)';q.fillRect(-s*.08,-s*.9,s*.16,s*2.2)}
    else if(id==='flies'){const c=q.globalAlpha;q.fillStyle='#d8ff7a';q.globalAlpha=c*.25;q.beginPath();q.arc(0,0,s*1.5,0,7);q.fill();q.globalAlpha=c;q.beginPath();q.arc(0,0,s*.45,0,7);q.fill();q.fillStyle='#ffffff';q.fillRect(-s*.2,-s*.2,s*.4,s*.4)}
    else if(id==='rainbow'){q.fillStyle=RAINBOW[i%5];q.fillRect(-s*.75,-s*.75,s*1.5,s*1.5);q.fillStyle='rgba(255,255,255,.45)';q.fillRect(-s*.75,-s*.75,s*1.5,s*.4)}q.restore()}
  const star=(px,py,r,n,rot,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*.38:r;x.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q)}x.fill()};
  function weapons(){
    for(let i=bolts.length-1;i>=0;i--){const q=bolts[i],age=(t-q.born)/.42;if(age>=1){bolts.splice(i,1);continue}
      if(q.link){const f=1-age,ax=sx(q.b0),ay=sy(q.y0),bx=sx(q.b),by=sy(q.y);x.save();x.globalCompositeOperation='lighter';x.lineJoin='round';for(const [w,c] of [[18+2*q.p,rgba(q.c,.3*f)],[7+.8*q.p,rgba(q.c,.8*f)],[2.5+.3*q.p,rgba('#ffffff',f)]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(ax,ay);for(let k=1;k<6;k++)x.lineTo(ax+(bx-ax)*k/6,ay+(by-ay)*k/6-Math.sin(k/6*Math.PI)*34+Math.sin(k*9+Math.floor(t*24)*3)*9);x.lineTo(bx,by);x.stroke()}shine(q.c,bx,by,130,.8*f);x.restore();continue}
      const P=1+.06*(q.p||0),lv=q.p?HERO.GLOW[q.p]:null,z=HERO.KIT[q.kind].size,x0=PX+52*z,y0=sy(q.y0),x1=Math.max(sx(q.b),PX+125),y1=sy(q.y),fade=1-age,ease=1-fade*fade*fade;x.save();x.globalCompositeOperation='lighter';
      if(lv)for(let k=0;k<(q.p>3?2:1);k++){const r=60+ease*(80+14*q.p)-k*30;if(r<40)continue;x.strokeStyle=rgba(lv,(.5-.12*k)*fade);x.lineWidth=(4+.8*q.p)*fade;x.beginPath();x.arc(PX+10,y0,r,-.8,.8);x.stroke()} // a wave in the colour of the level rolls ahead
      if(q.kind==='mage'){ // a magic circle opens, a red beam bursts out, three sparks wind around it
        const cx=x0+16,cy=y0-10;x.save();x.translate(cx,cy);x.scale(.45*P,P);x.rotate(t*3);for(const [r,n] of [[46,6],[34,3]]){x.strokeStyle=rgba(lv||'#ff9a8c',.85*fade);x.lineWidth=2.5;x.beginPath();x.arc(0,0,r*ease,0,7);x.stroke();x.beginPath();for(let k=0;k<=n;k++){const a=k*Math.PI*2/n*(n===6?2:1);x.lineTo(Math.cos(a)*r*ease,Math.sin(a)*r*ease)}x.stroke()}x.restore();
        for(const [w,c] of [[30,rgba(lv||'#ff3a4a',.22*fade)],[15,rgba(lv||'#ff5a4a',.45*fade)],[6,rgba(lv||'#ffb08a',.9*fade)],[2.5,rgba('#fff3dc',fade)]]){x.strokeStyle=c;x.lineWidth=w*P;x.lineJoin='round';x.beginPath();x.moveTo(cx,cy);for(let k=1;k<7;k++)x.lineTo(cx+(x1-cx)*k/7,cy+(y1-cy)*k/7+Math.sin(k*9+Math.floor(t*30)*3)*10*fade);x.lineTo(x1,y1);x.stroke()}
        for(let k=0;k<16;k++){const u=k/15,a=u*9+t*20+k%3*2.09;shine(k%2?'#ff7a5c':'#a18cf0',cx+(x1-cx)*u,cy+(y1-cy)*u+Math.sin(a)*22*P*fade,(9+6*fade)*P,.7*fade)}shine(lv||'#ff5a4a',cx,cy,80,.7*fade);if(q.hit){shine(lv||'#ff7a5c',x1,y1,130*ease+30,.8*fade);star(x1,y1,85*ease*P,8,t*2,rgba('#ffd9b0',.55*fade))}}
      else if(q.kind==='barbarian'){ // two whirling blades of light and a wave that breaks the ground
        x.save();x.translate(PX+8,y0);x.scale(P,P);for(const [r,w,c,o] of [[82,30,'#ffffff',0],[104,14,lv||'#ffd27a',.3],[122,6,lv||'#ff8a4a',.55]])for(const h of [0,Math.PI]){const a=h-2.4+ease*5.6-o;x.beginPath();x.arc(0,0,r,a-1.5,a);x.arc(0,-6,r-w*fade,a,a-1.5,true);x.closePath();x.fillStyle=rgba(c,.62*fade);x.fill()}x.restore();
        const gy=sy(run.last||0);const N=7+Math.floor((q.p||0)/2);for(let k=0;k<N;k++){const u=k/(N-1),d=clamp(ease*1.5-u*.5),h=(46-24*u)*P*Math.sin(d*Math.PI);x.fillStyle=rgba(k%2?'#ffd27a':'#ff9a4a',.6*fade);x.beginPath();x.moveTo(PX+50+k*34,gy);x.lineTo(PX+62+k*34,gy-h);x.lineTo(PX+78+k*34,gy);x.fill()}if(q.hit){shine(lv||'#ffd27a',x1,y1,140*ease+20,.6*fade);x.strokeStyle=rgba('#ffffff',.9*fade);x.lineWidth=7*fade;for(const s of [-1,1]){x.beginPath();x.moveTo(x1-60*ease,y1-60*s*ease);x.lineTo(x1+60*ease,y1+60*s*ease);x.stroke()}}}
      else if(q.kind==='clown'){ // a giant hammer: rings, stars and confetti colours
        const hx=q.hit?x1:PX+100,hy=q.hit?y1+10:y0+10;RAINBOW.forEach((c,k)=>{const r=(34+k*24)*ease*1.35*P;x.strokeStyle=rgba(c,.8*fade);x.lineWidth=9*fade;x.beginPath();x.arc(hx,hy,r,0,7);x.stroke()});star(hx,hy,96*ease*P,5,t*3,rgba('#ffe9a8',.75*fade));for(let k=0;k<8;k++){const a=k*.785+t,r=130*ease*P;star(hx+Math.cos(a)*r,hy+Math.sin(a)*r*.8,14*fade+4,5,a+t*5,rgba(RAINBOW[k%5],.95*fade))}shine('#ff8fb8',hx,hy,150,.6*fade)}
      else{ // three bolts of light, each in its own spiral, with rings where they break the air
        const k=Math.min(1,age*2.4);for(const s of q.p>3?[-1.6,-.8,0,.8,1.6]:[-1,0,1]){const bend=u=>y0+(y1-y0)*u+s*34*Math.sin(u*Math.PI),bx=x0+(x1-x0)*k;for(const [w,c] of [[13,lv||'#2fae7a'],[6,lv||'#7fe3b0'],[2,'#ffffff']]){x.strokeStyle=rgba(c,(s?.45:.8)*fade);x.lineWidth=w*P*(s?.6:1);x.beginPath();for(let j=0;j<=10;j++){const u=k*j/10;x.lineTo(x0+(x1-x0)*u,bend(u))}x.stroke()}x.fillStyle=rgba('#fff6dc',fade);x.beginPath();x.moveTo(bx+20,bend(k));x.lineTo(bx-8,bend(k)-8);x.lineTo(bx-2,bend(k));x.lineTo(bx-8,bend(k)+8);x.fill();shine('#7fe3b0',bx,bend(k),36,.8*fade)}
        for(let j=1;j<4;j++){const u=j/4;if(u<k){x.strokeStyle=rgba('#bff5d8',.7*fade);x.lineWidth=2.5;x.beginPath();x.ellipse(x0+(x1-x0)*u,y0+(y1-y0)*u,8,26*ease+6,0,0,7);x.stroke()}}if(q.hit&&k>=1){shine(lv||'#7fe3b0',x1,y1,120*ease,.7*fade);star(x1,y1,90*ease*P,4,.785,rgba('#e8ffe9',.7*fade))}}
      x.restore()}
    // the great moments of the treasures
    for(let i=storms.length-1;i>=0;i--){const q=storms[i],age=(t-q.born)/(q.id==='forge'?1.9:1.25);if(age>=1){storms.splice(i,1);continue}const f=1-age,cx=PX,cy=sy(run.y)-46;x.save();x.globalCompositeOperation='lighter';
      if(q.id==='forge'){ // the new weapon appears above him, big and turning, and drops into his hand
        const A=HERO.arm(q.kind,q.p).c,k=clamp(age/.16),dn=clamp((age-.66)/.3),e=dn*dn,yy=cy-128+(128)*e,z=((170+16*q.p)/Math.max(A.width,A.height))*(k<1?k*(2-k)*1.15:1.05+.05*Math.sin(t*9))*(1-e)+2.4*e;
        for(let r=0;r<14;r++){x.save();x.translate(cx,yy);x.rotate(r*Math.PI/7+t*.9);x.fillStyle=rgba(r%2?q.c:'#ffffff',(r%2?.3:.12)*(1-dn));x.beginPath();x.moveTo(0,0);x.lineTo(-20,-(170+34*q.p)*k);x.lineTo(20,-(170+34*q.p)*k);x.fill();x.restore()}shine(q.c,cx,yy,(170+26*q.p)*k,.9*(1-dn));
        x.globalCompositeOperation='source-over';sprite(A,cx+22*e,yy,z,A.width/2,A.height/2,(1-k)*-5+Math.sin(t*4)*.08+(q.kind==='hunter'?-.25:0))}
      else if(q.id==='comet'||q.id==='quiver'){for(let k=0;k<22;k++){const st=k*.026,u=clamp((age-st)/.4);if(u<=0||u>=1)continue;const tx=PX+60+(k*263%1000)/1000*(W-PX),ty=GY-10,len=q.id==='comet'?150:90,ax=tx-(1-u)*320,ay=ty-(1-u)*620,c=q.id==='comet'?'#ffb347':'#7fe3b0',lg=x.createLinearGradient(ax-len*.46,ay-len*.89,ax,ay);lg.addColorStop(0,rgba(c,0));lg.addColorStop(1,rgba('#fff3dc',.95));x.strokeStyle=lg;x.lineWidth=q.id==='comet'?11:4;x.lineCap='round';x.beginPath();x.moveTo(ax-len*.46,ay-len*.89);x.lineTo(ax,ay);x.stroke();shine(c,ax,ay,q.id==='comet'?44:20,.9)}}
      else if(q.id==='horn'){for(let k=0;k<6;k++){const r=(age*1.5-k*.09)*W;if(r<=0)continue;x.strokeStyle=rgba(k%2?'#ffffff':'#ffd27a',.55*f);x.lineWidth=20*f;x.beginPath();x.arc(cx,cy,r,-.75,.6);x.stroke()}}
      else if(['hourglass','drum','falcon'].includes(q.id)){x.translate(cx,cy);for(let k=0;k<3;k++){x.strokeStyle=rgba(q.c,.6*f);x.lineWidth=3;x.beginPath();x.arc(0,0,(90+k*70)*(.4+age),0,7);x.stroke()}x.lineCap='round';for(let k=0;k<12;k++){const a=k*Math.PI/6;x.lineWidth=5;x.beginPath();x.moveTo(Math.cos(a)*120,Math.sin(a)*120);x.lineTo(Math.cos(a)*142,Math.sin(a)*142);x.stroke()}for(const [l,s] of [[104,-2],[70,-.6]]){x.lineWidth=7;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(t*s)*l,Math.sin(t*s)*l);x.stroke()}}
      else{for(let k=0;k<12;k++){const a=k*Math.PI/6+t*.8;x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=rgba(q.id==='rose'?RAINBOW[k%5]:q.c,.26*f);x.beginPath();x.moveTo(0,0);x.lineTo(-34-age*40,-520*age-90);x.lineTo(34+age*40,-520*age-90);x.fill();x.restore()}}
      x.restore()}
    if(run.slowTo){const a=clamp((run.slowTo-run.b)*1.5);x.save();x.fillStyle=`rgba(112,92,196,${.16*a})`;x.fillRect(-30,-30,W+60,H+60);x.restore()}
    if(run.rose>run.b){const e=x.createLinearGradient(0,0,W,0);RAINBOW.forEach((c,k)=>e.addColorStop(((k/5+t*.12)%1+1)%1,rgba(c,.1)));x.save();x.globalCompositeOperation='lighter';x.fillStyle=e;x.fillRect(-30,-30,W+60,H+60);x.restore();if(Math.random()<.5&&!calm())bits.push({x:PX-20+Math.random()*30,y:sy(run.y)-20-Math.random()*70,vx:-60,vy:-60,s:5+Math.random()*5,c:RAINBOW[Math.floor(Math.random()*5)],life:.8})}}
  const AIRY=[['#fff6c8',14,.5],['#ffffff',46,.6],['#ffe2a0',9,.5]];
  function particles(dt){
    const g=900;for(let i=bits.length-1;i>=0;i--){const p=bits[i];p.life-=dt;if(p.life<=0){bits.splice(i,1);continue}p.vy+=g*dt;p.x+=(p.vx-(mode==='play'&&!run.dead&&!run.won?PXB/run.spb*.55:0))*dt;p.y+=p.vy*dt;x.globalAlpha=Math.min(.95,p.life*2);cube(p.x,p.y,p.s,p.c)}
    if(dust.length>240)dust.splice(0,dust.length-240);for(let i=dust.length-1;i>=0;i--){const p=dust[i];p.life-=dt;if(p.life<=0||!look.trail){dust.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt;x.globalAlpha=Math.min(.9,p.life*1.6);motif(x,look.trail,p.x,p.y,p.s,p.a+t*2,p.i)}x.globalAlpha=1;
    x.save();x.globalCompositeOperation='lighter';for(let i=rings.length-1;i>=0;i--){const q=rings[i];q.life-=dt*2.2;if(q.life<=0){rings.splice(i,1);continue}const r=Math.max(0,q.r*(1-q.life*q.life));x.strokeStyle=rgba(q.c,q.life*.8);x.lineWidth=5*q.life+.5;x.beginPath();x.arc(q.x,q.y,r,0,7);x.stroke();x.fillStyle=rgba(q.c,q.life*.07);x.fill()}x.restore();
    for(let i=hearts.length-1;i>=0;i--){const q=hearts[i],a=t-q.born;if(a>1.6){hearts.splice(i,1);continue}if(a<0)continue;x.save();x.globalAlpha=clamp((1.6-a)*1.5);x.translate(q.x+Math.sin(a*4+q.s)*10,q.y-a*70);x.fillStyle='#ff6f91';for(const [px,py,w] of [[-9,-6,7],[2,-6,7],[-11,-3,22],[-8,2,16],[-5,6,10],[-2,9,4]])x.fillRect(px,py,w,5);x.restore()}
    const [c,fall,al]=AIRY[run.level];while(snow.length<(calm()?25:90))snow.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.9});x.fillStyle=c;for(const s of snow){s.x-=(mode==='menu'?60:run.won||mode==='cards'?20:220)*s.z*dt;s.y+=(fall+(run.level===1?0:Math.sin(t*2+s.z*20)*26))*s.z*dt;if(s.x<-5){s.x=W+5;s.y=Math.random()*H}if(s.y>H)s.y=-5;x.globalAlpha=al*s.z*.6;x.fillRect(s.x,s.y,2.4*s.z,2.4*s.z)}x.globalAlpha=1}
  const F=(s,it=true)=>x.font=(it?'italic ':'')+'900 '+s+'px "Segoe UI Black",system-ui,"Arial Black",sans-serif';
  function plate(px,py,w,h){x.fillStyle='rgba(9,10,15,.72)';x.beginPath();x.moveTo(px,py);x.lineTo(px+w-14,py);x.lineTo(px+w,py+14);x.lineTo(px+w,py+h);x.lineTo(px+14,py+h);x.lineTo(px,py+h-14);x.fill();x.fillStyle='rgba(242,205,124,.8)';x.fillRect(px,py,w-14,2)}
  const small=(s,px,py,al='left',c='#a9adb7')=>{x.font='700 12px "Segoe UI",system-ui,sans-serif';x.textAlign=al;x.fillStyle=c;x.fillText(s,px,py)};
  const bag={x:22,y:106,s:58};let dust=[],dustAt=0,puff=0,plateAt=-9;
  function hud(dt){
    const m=mult(run),over=run.over>run.b,goal=run.score;shownScore+=(goal-shownScore)*Math.min(1,dt*10);
    const rival=run.daily?.rival;plate(22,20,236,gh||rival?98:74);small(run.practice?'PRACTICE · NOT RANKED':run.daily?label(run):'SCORE',38,43);
    if(rival){const d=run.score-rival.score,up=d>0;small(up?'YOU LEAD':'TO BEAT',38,107,'left','#ffb347');small(up?'+'+num(d):num(rival.score),242,107,'right',up?'#8fe08a':'#fff0c9');if(up&&!run.beat){run.beat=true;SOUND.sfx.win();SOUND.yodel(2,true);call('IN THE LEAD!',num(rival.score)+' BEATEN','#ffb347',80,1);ring(PX,sy(run.y)-40,'#ffb347',420)}}
    if(!run.practice){x.save();x.imageSmoothingEnabled=false;x.drawImage(WORLD.EDEL,226,30,18,18);x.restore();small(String(run.flowers),220,44,'right','#fff6dc')}
    if(gh&&!rival){const d=run.score-(run.past?gh.s:gh.s&&run.lead!==undefined?run.score+run.lead:run.score),up=d>=0;small(run.past?'BEST RUN':'GHOST',38,107,'left','#9fe0ff');small((up?'+':'−')+Math.abs(Math.round(d)).toLocaleString('en-US'),242,107,'right',up?'#8fe08a':'#ffb0a0')}x.textAlign='left';F(33,false);x.fillStyle='#f6f1e6';x.fillText(Math.round(shownScore).toLocaleString('en-US'),37,79);
    if(run.shield)badge(290,56,20);
    // the treasures in the bag
    run.items.forEach((id,i)=>{const I=ITEMS.LIST[id],c=ITEMS.TINT[I.kind],px=bag.x+i*(bag.s+10),py=bag.y,auto=I.kind==='save';x.fillStyle='rgba(9,10,15,.75)';x.fillRect(px,py,bag.s,bag.s+18);x.strokeStyle=rgba(c,.7+.25*Math.sin(t*4));x.lineWidth=2;x.strokeRect(px+1,py+1,bag.s-2,bag.s+16);shine(c,px+bag.s/2,py+bag.s/2,34,.4);x.save();x.imageSmoothingEnabled=false;x.drawImage(ITEMS.pic(id),px+7,py+6,44,44);x.restore();small(auto?'AUTO':hand.on?'TAP':'E',px+bag.s/2,py+bag.s+10,'center',auto?'#a9adb7':'#fff0c9')});
    // the weapon: its level, and how many orbs are left until the next one
    {const p=power(run),lo=p?STEPS[p-1]:0,n=p<5?STEPS[p]-lo:1,have=p<5?run.orbs-lo:1,py=run.items.length?bag.y+bag.s+28:bag.y,w=(134-(n-1)*4)/n,c=p?HERO.GLOW[p]:'#e6d0ff',pop=Math.max(0,1-(t-plateAt)/.8),A=HERO.arm(run.kind,p).c,z=(50+pop*26)/Math.max(A.width,A.height);
      plate(22,py,236,62);if(p)shine(c,54,py+31,46+44*pop,.3+.06*p+.5*pop);x.fillStyle=rgba(c,.8);x.fillRect(22,py,4,48);sprite(A,54,py+31,z,A.width/2,A.height/2,run.kind==='hunter'?-.3:.35);small(ARM[run.kind].name,88,py+22,'left','#e9dfc8');x.textAlign='right';F(19+6*pop);x.fillStyle=c;x.fillText(p<5?'LV '+(p+1):'MAX',242,py+25);for(let i=0;i<n;i++){x.fillStyle=i<have?c:'rgba(255,255,255,.16)';x.fillRect(88+i*(w*1.15+4),py+36,w*1.15,9)}}
    // the way to the flag, drawn as the profile of the mountain
    const pw=slim()?W-60:Math.min(430,W-600);if(pw>150){const px=W/2-pw/2,py=slim()?310:66,prof=[0,.12,.1,.3,.26,.5,.46,.7,.62,.84,1],at=k=>{const f=Math.min(.999,k)*(prof.length-1),i=Math.floor(f);return prof[i]+(prof[i+1]-prof[i])*(f-i)},p=clamp(run.b/END);
      const path=k=>{x.beginPath();for(let i=0;i<=80*k;i++){const u=i/80;i?x.lineTo(px+u*pw,py-at(u)*34):x.moveTo(px,py)}x.lineTo(px+k*pw,py-at(k)*34)};
      x.lineWidth=7;x.strokeStyle='rgba(9,10,15,.45)';path(1);x.stroke();x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.35)';path(1);x.stroke();x.strokeStyle='#f2cd7c';path(p);x.stroke();shine('#ffe2a0',px+p*pw,py-at(p)*34,18,.9);x.fillStyle='#fff';x.beginPath();x.arc(px+p*pw,py-at(p)*34,5,0,7);x.fill();
      const s=(isEndless(run)?'ROUND '+run.daily.round+' · ':run.daily?label(run)+' · ':'LEVEL '+(run.level+1)+' OF 3 · ')+LEVELS[run.level].stages[stageAt(run.b)].name.toUpperCase()+' · '+Math.floor(p*100)+' %';x.font='700 12px "Segoe UI",system-ui,sans-serif';const w=x.measureText(s).width;x.fillStyle='rgba(9,10,15,.6)';x.fillRect(W/2-w/2-10,py+10,w+20,20);small(s,W/2,py+24,'center','#f3ead4')}
    // the multiplier: a ring of eight parts fills up, one for every hit
    const cx=W-88,cy=88,R=56,c=over?'#7fe3d6':m>=5?'#ffb347':'#f2cd7c';heat+=((m-1)/7-heat)*Math.min(1,dt*6);if(heat>.05)shine(c,cx,cy,70+heat*70,.25+heat*.45+.15*pulse);
    x.fillStyle='rgba(9,10,15,.78)';x.beginPath();x.arc(cx,cy,R+9,0,7);x.fill();const part=m>=8?8:run.combo%8;for(let i=0;i<8;i++){x.strokeStyle=i<part?c:'rgba(255,255,255,.14)';x.lineWidth=8;x.beginPath();x.arc(cx,cy,R,-Math.PI/2+i*Math.PI/4+.05,-Math.PI/2+(i+1)*Math.PI/4-.05);x.stroke()}
    x.textAlign='center';F(38+5*pulse);x.fillStyle=c;x.fillText('×'+m,cx-2,cy+11);small(run.combo+' HITS',cx,cy+30,'center','#e9dfc8');
    const ow=150,ox=W-88-ow/2,oy=162,ok=over?(run.over-run.b)/16:run.energy;x.fillStyle='rgba(9,10,15,.78)';x.fillRect(ox-3,oy-3,ow+6,34);x.fillStyle=over?'#7fe3d6':'#4f9d94';x.fillRect(ox,oy,ow*Math.min(1,ok),7);small(over?'OVERDRIVE ×2':'OVERDRIVE',cx,oy+23,'center',over?'#b6fff3':'#c3c6cf');
    if(run.b<0&&mode==='play'){const n=Math.ceil(-run.b),k=1-((-run.b)%1||1);x.save();x.translate(W/2,H*.36);x.scale(1.25-.25*Math.min(1,k*3),1.25-.25*Math.min(1,k*3));x.textAlign='center';F(130);x.lineWidth=12;x.lineJoin='round';x.globalAlpha=Math.min(1,(1-k)*2.5);x.strokeStyle='rgba(8,9,13,.7)';const s=n>3?'READY':n===0?'GO':String(n);x.strokeText(s,0,40);x.fillStyle='#ffe2a0';x.fillText(s,0,40);x.restore()}
    const tips=run.level===0?[[0,14,hand.on?'Tap LEFT: jump on the light marks   \u00b7   Tap RIGHT: strike when the ring closes':'JUMP on the light marks   ·   STRIKE when the ring closes'],[24,32,'TREATS: jump, then STRIKE   ·   light and a stronger weapon'],[68,76,'Golden eagle: JUMP, then STRIKE']]:[],tip=tips.find(q=>run.b>q[0]&&run.b<q[1]);
    if(tip&&!run.demo&&!(hand.on&&calls.length)){x.globalAlpha=clamp((tip[1]-run.b)/1.5);const w=fitted(tip[2],19,600,W-60),ty=hand.on?slim()?390:118:H-58;x.fillStyle='rgba(9,10,15,.78)';x.fillRect(W/2-w/2-18,ty,w+36,38);x.textAlign='center';x.fillStyle='#f6f1e6';x.fillText(tip[2],W/2,ty+25);x.globalAlpha=1}
    // two buttons for the fingers: pause below the ring, the treasure where both thumbs reach it
    hand.hold=hand.use=null;if(hand.on&&!run.won&&!run.dead){
      const h=hand.hold={x:W-70,y:212,w:50,h:50};plate(h.x,h.y,h.w,h.h);x.fillStyle='#f6f1e6';x.fillRect(h.x+16,h.y+15,6,20);x.fillRect(h.x+28,h.y+15,6,20);
      const id=run.items.find(k=>ITEMS.LIST[k].kind!=='save');if(id){const c=ITEMS.TINT[ITEMS.LIST[id].kind],r=42,px=W/2,py=H-r-12;hand.use={x:px-r,y:py-r,w:2*r,h:2*r};x.fillStyle='rgba(9,10,15,.82)';x.beginPath();x.arc(px,py,r,0,7);x.fill();x.strokeStyle=rgba(c,.75+.2*Math.sin(t*4));x.lineWidth=4;x.stroke();shine(c,px,py,46,.45);x.save();x.imageSmoothingEnabled=false;x.drawImage(ITEMS.pic(id),px-26,py-26,52,52);x.restore()}}}
  function words(){
    for(let i=floats.length-1;i>=0;i--){const f=floats[i],k=(t-f.born)/.6;if(k>=1){floats.splice(i,1);continue}x.globalAlpha=1-k*k;x.textAlign='center';F(f.size);x.lineWidth=5;x.strokeStyle='rgba(8,9,13,.8)';x.strokeText(f.text,f.x,f.y-k*(f.rate?8:34));x.fillStyle=f.c;x.fillText(f.text,f.x,f.y-k*(f.rate?8:34))}
    x.globalAlpha=1;for(let i=calls.length-1;i>=0;i--){const q=calls[i],a=t-q.born;if(a>1.25){calls.splice(i,1);continue}const pop=a<.16?1.9-.9*(a/.16):1+a*.04,al=Math.min(1,a*9)*Math.min(1,(1.25-a)*3.5),yy=H*(W<H?.46:.31);
      x.save();x.translate(W/2,yy);x.textAlign='center';F(q.size);const fit=Math.min(1,(W-60)/x.measureText(q.text).width);for(let g=calm()?0:2;g>=0;g--){x.save();x.globalAlpha=al*(g?.16:1);const z=pop*fit*(1+g*.09*(1+a));x.scale(z,z);F(q.size);if(!g){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(8,9,13,.85)';x.strokeText(q.text,0,0)}x.fillStyle=q.c;x.fillText(q.text,0,0);x.restore()}
      x.globalAlpha=al;const wide=Math.min(1,a*5)*190;x.fillStyle=q.c;x.fillRect(-wide,16,wide*2,2);x.font='800 19px "Segoe UI",system-ui,sans-serif';x.lineWidth=5;x.strokeStyle='rgba(8,9,13,.8)';x.strokeText(q.sub,0,42);x.fillStyle='#f6f1e6';x.fillText(q.sub,0,42);x.restore()}}

  // The clock: the song leads, the time between two sound blocks is filled in, so the picture runs smoothly.
  let clockAt=0,clock=0;
  function tick(){const now=performance.now(),d=(now-clockAt)/1000/run.spb*(run.slowTo?SLOW:1);clockAt=now;clock+=Math.min(.5,d);const h=run.demo?null:SOUND.beat();if(h!==null){const off=h-clock;clock+=Math.abs(off)>.25?off:off*.12}if(clock>run.b)advance(run,clock);flush()}
  function flush(){const list=run.events.splice(0);for(const e of list)show(e)}
  let stage=-1;
  // Bright places glow into their surroundings, like through a lens.
  const lens=document.createElement('canvas'),lx=lens.getContext('2d');
  function bloom(){
    if(!rich||!('filter' in lx))return;const w=Math.round(W/5),h=Math.round(H/5);if(lens.width!==w||lens.height!==h){lens.width=w;lens.height=h}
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
    puff=dt*26;world(S);night(dt);giant(dt);beacons();shade(dt);weapons();buddy();hero();if(run.won)lando();particles(dt);x.restore();foreground();bloom();
    const v=x.createLinearGradient(0,H-150,0,H);v.addColorStop(0,'rgba(5,6,9,0)');v.addColorStop(1,'rgba(5,6,9,.7)');x.fillStyle=v;x.fillRect(0,H-150,W,150);
    if(!run.demo&&mode!=='cards'&&mode!=='over')panel(()=>{hud(dt);bossBar()});if(mode!=='cards')words();if(mode==='play')panel(notice)}
  // One failed picture must never spoil the next ones: the canvas starts clean again and the run goes on.
  let slips=0;
  function frame(now){
    requestAnimationFrame(frame);try{picture(now)}catch(e){if(slips++<5)console.warn('SouthRush skipped a picture:',e);if(x.reset)x.reset();else cv.width=cv.width;rings=[];storms=[];bolts=[]}}
  function picture(now){
    pad();const gap=Math.max(0,now-last),real=Math.min(.05,gap/1000||0);last=Math.max(last,now); // after a new level was painted, the browser may hand over an older time: time never runs backwards
    if(mode==='play'&&run.b>1&&gap>450)pause(); // the computer was busy: better a pause than an unfair end
    if(mode==='pause')return;
    busyFor+=((gap>23&&gap<300?1:0)-busyFor)*.02;if(rich&&busyFor>.7)rich=false; // a slower computer: leave out the lens and the mirrors, keep the rhythm
    {const k=Math.min(1,real*3.4);PX+=(viewPX()-PX)*k;GY+=(viewGY()-GY)*k;if(Math.abs(viewGY()-GY)<.5)GY=viewGY();zoom+=((mode==='menu'?1.45:1)-zoom)*k}
    slow+=(1-slow)*real*1.6;const dt=real*(run.dead?slow:1);t+=dt;
    if(mode!=='cards'){if(!run.dead&&!run.won)tick();else if(run.won)run.b=Math.min(END+.35,run.b+dt*.6)}
    if(run.demo&&(run.dead||run.won))begin(demo());
    const st=stageAt(run.b);if(st!==stage){stage=st;if(!run.demo&&run.b>=0&&st<4&&mode==='play'){const S=LEVELS[run.level].stages[st];call(S.name.toUpperCase(),'STAGE '+(st+1)+' OF 5',S.glow,70)}}
    const base=run.floor?run.y:Math.max((run.last||0),run.y-170);camY+=(base-camY)*Math.min(1,dt*(run.floor?5:2.5));pulse*=Math.exp(-dt*7);
    draw(dt);if(!ui.hidden){const b=SOUND.at()??t*1.7;ui.style.setProperty('--beat',Math.exp(-((b%1+1)%1)*4).toFixed(3));preview()}}
  function begin(r){run=r;seed=Math.floor(Math.random()*20);fresh()}
  function fresh(){clock=run.b;clockAt=performance.now();bits=[];rings=[];calls=[];floats=[];bolts=[];trail=[];storms=[];hearts=[];dust=[];darts=[];bossOut=-9;toast=null;plateAt=-9;shownScore=run.score;slow=1;stage=-1;camY=run.y;heat=0;torch=light(run);flare=0}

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
    setTimeout(()=>{busy=false;try{fn()}finally{last=performance.now();requestAnimationFrame(()=>w.classList.add('out'));setTimeout(()=>w.remove(),620)}},400)}
  const btn=(text,fn,main)=>{const b=el('button','b'+(main?' main':''),text);b.type='button';b.onclick=()=>{if(busy)return;b.blur();fn()};b.onpointerenter=()=>SOUND.sfx.card();return b};
  const sw=(text,key)=>{const b=el('button','sw',text);b.type='button';b.onclick=()=>{SOUND.audio();SOUND.store(key,SOUND.on(key)?'off':'on');SOUND.mix();mark();b.blur();SOUND.sfx.ui()};const mark=()=>b.setAttribute('aria-pressed',SOUND.on(key));b.dataset.key=key;mark();return b};
  const keys=list=>{const k=el('div','keys');for(const [caps,text] of list){const s=el('span');caps.forEach(c=>s.append(el('kbd','',c)));s.append(' '+text);k.append(s)}return k};
  const KEYS=[[['Space','W'],'jump, twice in the air'],[['D','X'],'strike'],[['E','S'],'treasure'],[['M'],'music'],[['Esc'],'pause']];
  const PADKEYS=[[['A'],'jump, twice in the air'],[['X'],'strike'],[['Y'],'treasure'],[['Start'],'pause']],TAPS=[[['Tap left'],'jump, twice in the air'],[['Tap right'],'strike']];let held=[],padOn=false;
  let shows=[],wake=null;
  function portrait(k,w=66,h=60){const c=el('canvas');c.width=w;c.height=h;return c}
  function paintHero(c,k,o={}){const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.clearRect(0,0,c.width,c.height);q.drawImage(HERO.draw(k,{t:0,...o}),c.width/2-2-HERO.MID,c.height-8-HERO.FOOT)}
  function preview(){for(const [who,c] of shows){const k=who||kind,on=k===kind,hit=on&&t%1.6<.3?(t%1.6)/.3:-1;paintHero(c,k,{run:on&&who?t*3.4:null,hit,t,power:who?0:power(run)})}wake?.()}
  function screen(name,...parts){wake=null;const p=el('div','screen '+name);p.append(...parts);ui.className=name;ui.replaceChildren(p);ui.hidden=false;ui.scrollTop=0;return p}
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
    bank();const fromPlay=!run?.demo,D=diary();mode='menu';dressUp(read('rushWear',{}));SOUND.lounge();if(fromPlay)begin(demo());else{run.kind=kind}
    const logo=el('h1','logo');logo.setAttribute('aria-label','SouthRush');logo.append(letters('SOUTH','white'),letters('RUSH','gold'));
    const nav=el('nav','nav');[['Daily run',D.done?'Today: '+D.best.toLocaleString('en-US')+' · '+nth(D.streak):D.streak?nth(D.streak)+'. Keep going!':'A new way every day',()=>wipe(()=>play(false,0,dayOf())),'day'],['Wardrobe',wallet().toLocaleString('en-US'),()=>wipe(wardrobe),'shop'],['More modes','Endless, duel, practice',()=>wipe(modes),'more'],['Top 10',best()?'Best: '+best().toLocaleString('en-US'):'Be the first',()=>wipe(board),'top'],['Similaun+D','Your own AI',()=>wipe(friend),'ai']].forEach(([a,b,fn,id],i)=>{const n=el('button',id);n.type='button';n.style.setProperty('--i',i);if(!i&&!D.done||i===1&&wallet()>=cheapest())n.classList.add('new');n.append(el('b','',a),el('span','',b));if(i===1)showcase(n);if(!i)landscape(n,dayOf().level);n.onclick=()=>{if(busy)return;SOUND.audio();n.blur();fn()};n.onpointerenter=()=>SOUND.sfx.card();nav.append(n)});
    const left=el('div','left'),right=el('div','right'),foot=el('div','foot');left.append(logo,ticker(),nav,social());
    const steps=el('div','steps'),one=el('div','one'),go=el('button','b main go');one.append(el('i','','1'),el('span','','Choose your hero'));go.type='button';go.append(el('i','','2'),el('span','','Start'));go.onclick=start;go.onpointerenter=()=>SOUND.sfx.card();steps.append(one,...offline(),go);right.append(steps,heroRow());foot.append(keys(padOn?PADKEYS:hand.on?TAPS:KEYS),el('span','gap'),...offline(),sw('Ghost','rushShade'),sw('Music','rushMusic'),sw('Effects','rushFx'));screen('home',left,right,foot);mark()}
  const offline=()=>{if(!window.AWAY||AWAY.app()&&AWAY.state==='saved')return[];const b=el('button','sw take','Play offline');b.type='button';b.onclick=()=>{if(busy)return;SOUND.audio();SOUND.sfx.ui();b.blur();wipe(away)};b.onpointerenter=()=>SOUND.sfx.card();return[b]};
  // The page follows the pointer a little: near things move more than far ones.
  ui.addEventListener('pointermove',e=>{if(calm())return;ui.style.setProperty('--mx',(e.clientX/innerWidth*2-1).toFixed(3));ui.style.setProperty('--my',(e.clientY/innerHeight*2-1).toFixed(3))});
  // The tile of the daily run is a window: behind it today's landscape drifts by.
  function landscape(n,l){const c=el('canvas','view');c.width=560;c.height=190;n.prepend(c);setTimeout(()=>{if(!n.isConnected)return;c.getContext('2d').drawImage(postcard(l),0,-215);c.classList.add('on')},posts[l]?0:900)}
  // One line that changes: what the game is, then the three small tasks
  function ticker(){
    const p=el('p','lead'),lines=['Griaß di! Welcome to South Tyrol.','A run through the mountains, in time with the music.','For Windows, macOS, Linux, browser and phone.',...tasks.on.map(q=>{const T=TASKS.find(T=>T[0]===q.id);return'Task: '+taskText(T)+(T[2]>1?' · '+q.have+' / '+T[2]:'')+' · +'+T[3]})];let i=0;const s=el('span','',lines[0]);p.append(s);
    const go=setInterval(()=>{if(i&&!p.isConnected)return clearInterval(go);i++;const q=el('span','',lines[i%lines.length]);p.replaceChildren(q)},4200);return p}
  // The four ways out. The game itself has no internet: the launcher opens the pages in the normal browser.
  const GLYPH={Devices:'<rect x="2" y="4" width="14" height="11" rx="2"/><path d="M6 19h6"/><rect x="15" y="9" width="7" height="12" rx="2" fill="#0d0e14"/><path d="M18.500 18h.01"/>',GitHub:'<path d="M6 3v12M18 9a9 9 0 0 1-9 9"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/>',YouTube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',Reddit:'<path d="M21 11.5a8.4 8.4 0 0 1-12 7.6L3 21l1.900-5.700A8.400 8.400 0 1 1 21 11.500z"/><path d="M8.500 11.500h.01M12 11.500h.01M15.500 11.500h.01"/>',LinkedIn:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 7.600v.01M12 16v-5M12 13c0-2.600 4-2.800 4 0v3"/>'};
  function social(){const row=el('div','social');['Devices','GitHub','YouTube','Reddit','LinkedIn'].forEach((n,i)=>{const b=el('button',n.toLowerCase());b.type='button';b.style.setProperty('--i',i);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">'+GLYPH[n]+'</svg>';b.append(el('span','',n));b.dataset.addr={GitHub:'github.com/Miggimoto-san/southrush',YouTube:'youtube.com/@SouthRushGame',Reddit:'reddit.com/user/New-Advisor-8001',LinkedIn:'linkedin.com/in/domenique-hopfgartner-6893574a'}[n];b.onclick=()=>{if(busy)return;if(n==='Devices'){SOUND.audio();SOUND.sfx.ui();b.blur();wipe(devices)}else visit({YouTube:'Channel',GitHub:'Game'}[n]||n,b)};b.onpointerenter=()=>SOUND.sfx.card();row.append(b)});return row}
  function pick(k){if(!open(k)||busy)return;const fresh=k!==kind||mode==='menu'&&!picked;picked=true;kind=k;SOUND.store('rushHero',k);SOUND.audio();SOUND.sfx.ui();if(mode==='menu'){run.kind=k;if(fresh){const y=sy(run.y)-40;ring(PX,y,HERO.KIT[k].spark[0],150);voxels(PX,y,HERO.KIT[k].spark,26,.8);run.hitAt=t;SOUND.sfx[k]()}}mark();ui.querySelector('.go')?.focus()}
  // The way over to the AI app from the same workshop. The game itself has no address and no internet: the launcher sees the title of the window and opens the page in the normal browser.
  const open_=a=>window.open(a,'_blank','noopener');
  function visit(name,b){SOUND.audio();SOUND.sfx.ui();const s=b.querySelector('span'),was=s.dataset.was||(s.dataset.was=s.textContent);if(location.hash==='#app'){document.title='SouthRush > '+name;setTimeout(()=>document.title='SouthRush',900);s.textContent='Opening your browser …'}else{open_('https:'+'//'+(b.dataset.addr||was));s.textContent='Opening a new tab \u2026'}setTimeout(()=>s.textContent=was,2200)}
  function friend(){
    shows=[];const pic=el('div','flow'),jester=portrait('clown');jester.className='jester';shows.push(['clown',jester]);
    // you ask, your computer thinks, the cloud stays outside
    pic.innerHTML='<svg viewBox="0 0 760 210" role="img" aria-label="You ask, the AI answers on your own computer, the cloud is not needed"><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><g stroke="#f6f1e6"><circle cx="90" cy="62" r="26"/><path d="M42 142c4-34 24-44 48-44s44 10 48 44"/></g><g stroke="#f2cd7c"><path d="M172 84h92m-16-15 16 15-16 15M264 122h-92m16-15-16 15 16 15"/><rect x="292" y="22" width="176" height="116" rx="8"/><path d="M380 138v22m-44 0h88"/></g><g stroke="#e8846f"><path d="M496 102h84" stroke-dasharray="3 14"/><path d="m524 88 28 28m0-28-28 28"/></g><path stroke="#7d818c" d="M632 128a26 26 0 0 1-2-52 36 36 0 0 1 68-8 30 30 0 0 1 4 60z"/></g><g fill="#f2cd7c"><path d="M380 46l9 24 24 9-24 9-9 24-9-24-24-9 24-9z"/><circle cx="424" cy="50" r="5"/><circle cx="336" cy="108" r="5"/></g><g fill="#f6f1e6" text-anchor="middle" font-size="19" font-weight="700"><text x="90" y="196">You ask</text><text x="380" y="196">Your computer answers</text><text x="664" y="196" fill="#a7abb6">No cloud needed</text></g></svg>';
    const what=el('div','what');['Write','Translate','Create pictures'].forEach(w=>what.append(el('span','',w)));
    const to=el('div','links');[['Download','free on GitHub','App','github.com/Miggimoto-san/similaun-plus-d'],['YouTube','youtube.com/@SimilaunPlus','YouTube'],['Reddit','reddit.com/user/New-Advisor-8001','Reddit']].forEach(([n,a,page,addr])=>{const b=el('button','');b.type='button';b.append(el('b','',n),el('span','',a));if(addr)b.dataset.addr=addr;b.onclick=()=>{if(!busy)visit(page,b)};b.onpointerenter=()=>SOUND.sfx.card();to.append(b)});
    const top=el('div','brand');top.append(jester,title('SIMILAUN+D','Fast. Clear. Local.'));
    screen('friend',top,pic,what,el('p','hint','Your own AI for Windows. Free and open source, from the maker of SouthRush.'),el('p','follow','Follow and send feedback'),to,mid(btn('Back',()=>wipe(menu))))}
  // Every version shows the way to all the others.
  function devices(){
    shows=[];const to=el('div','links wide');[['Browser and phone','miggimoto-san.github.io/southrush','Play'],['Windows, macOS, Linux','github.com/Miggimoto-san/southrush/releases/latest','Download','Free download on GitHub']].forEach(([n,a,page,say])=>{const b=el('button','');b.type='button';b.dataset.addr=a;b.append(el('b','',n),el('span','',say||a));b.onclick=()=>{if(!busy)visit(page,b)};b.onpointerenter=()=>SOUND.sfx.card();to.append(b)});
    const tip=el('p','hint',(hand.on?'On your computer':'On your phone')+', type in: ');tip.append(el('span','site',to.querySelector('span').textContent));
    screen('friend',title('EVERY DEVICE','One game, free everywhere.'),to,tip,el('p','hint','Each device keeps its own records. Duel codes work on all of them.'),mid(btn('Back',()=>wipe(menu))))}
  // Browser version only (platforms/web/offline.js): the game is on the device, this page shows how to start it from there.
  function away(){
    const A=window.AWAY,card=el('div','away'),say=el('b'),more=el('span'),how=el('ol'),acts=mid();shows=[];A.keep();card.setAttribute('role','status');card.append(say,more);how.append(...A.steps.map(s=>el('li','',s)));
    const paint=()=>{const s=A.state,app=A.app(),done=app||A.added,go=[];card.dataset.state=s;how.hidden=s!=='saved'||done||!!A.ask;
      say.textContent={saving:'Saving the game …',saved:done&&!app?'Installed':'Saved on this device',no:'Saving did not work'}[s];
      more.textContent=s==='saving'?'This takes a moment.':s==='no'?'Go online, leave private mode and try again.':done&&!app?'Start SouthRush from its icon, even without internet.':'SouthRush now starts without internet.';
      if(s==='no')go.push(btn('Try again',()=>location.reload(),true));else if(s==='saved'&&A.ask&&!done)go.push(btn('Install',()=>A.install(),true));acts.replaceChildren(...go,btn('Back',()=>wipe(menu)))};
    paint();A.tell=()=>{if(card.isConnected)paint()};screen('offline',title('PLAY OFFLINE','On the train, on the plane, on the mountain.'),card,how,el('p','hint',A.fresh?'The app keeps its own records. They stay on your device.':'Your records stay on your device.'),acts)}
  // The way into the wardrobe stands out: Lando sits on it and tries on one outfit after the other.
  function showcase(n){
    n.classList.add('shop');const c=el('canvas','pup'),q=c.getContext('2d'),e=el('canvas','edel'),all=SHOP.dog.list.map(i=>i[0]);c.width=40;c.height=46;e.width=e.height=9;e.getContext('2d').drawImage(WORLD.EDEL,0,0);n.querySelector('span').prepend(e);n.append(c);n.setAttribute('aria-label','Wardrobe, '+wallet().toLocaleString('en-US')+' edelweiss');
    let i=Math.max(0,all.indexOf(look.dog));const paint=()=>{q.clearRect(0,0,40,46);q.drawImage(WORLD.dress(all[i]).sit[0],0,0)};paint();if(calm())return;
    setTimeout(()=>{const go=setInterval(()=>{if(!n.isConnected)return clearInterval(go);i=(i+1)%all.length;paint();c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')},1700)},900)}
  // The wardrobe: the first click tries something on, the second one gets it. Paid with edelweiss, never with money.
  const RARE=[['Common','#aeb6c4'],['Rare','#6fc3ff'],['Epic','#c58cff'],['Legendary','#ffc24a']],rare=price=>price<200?0:price<450?1:price<800?2:3;
  function wardrobe(){
    dressUp(read('rushWear',{}));let tab='dog';const types=Object.keys(SHOP),purse=el('div','purse'),c=portrait(kind,100,84),pup=el('canvas','pup'),mate=el('canvas','mate'),fig=el('div','figure'),stone=el('div','plinth'),stand=el('div','podium'),name=el('b'),tier=el('em'),get=btn('',()=>take(),true),racks=el('div','racks'),tabs=el('div','tabs'),grid=el('div','tiles');pup.width=40;pup.height=46;mate.width=18;mate.height=22;shows=[[kind,c]];
    const flower=()=>{const q=el('canvas','edel');q.width=q.height=9;q.getContext('2d').drawImage(WORLD.EDEL,0,0);return q},worn=()=>SHOP[tab].list.find(i=>i[0]===look[tab]);
    const dog=()=>{const q=pup.getContext('2d');q.clearRect(0,0,40,46);q.drawImage(WORLD.dress(look.dog).sit[0],0,0)};
    const icon=(type,id)=>{const q=el('canvas'),g=q.getContext('2d');if(type==='dog'){q.width=40;q.height=37;g.drawImage(WORLD.dress(id).sit[0],0,-9)}else if(type==='skin'){q.width=52;q.height=60;g.drawImage(HERO.draw(kind,{t:0,skin:id}),24-HERO.MID,52-HERO.FOOT)}else if(type==='pal'&&id){const f=TREATS.pal(id,0);q.width=24;q.height=28;g.drawImage(f,3,14-f.height/2)}else{q.width=52;q.height=60;if(id)[[14,42,9],[27,24,11],[40,38,8]].forEach(([a,b,s],i)=>motif(g,id,a,b,s,i*.4,i));else{g.strokeStyle='#7d818c';g.lineWidth=4;g.beginPath();g.moveTo(16,42);g.lineTo(36,20);g.stroke()}}return q};
    const count=type=>SHOP[type].list.filter(i=>i[0]&&has(type,i[0])).length,size=type=>SHOP[type].list.length-1;
    const paint=()=>{
      const all=types.reduce((a,k)=>a+size(k),0),mine=types.reduce((a,k)=>a+count(k),0),got=el('div','got',mine+' / '+all);got.style.setProperty('--p',mine/all);purse.replaceChildren(got,flower(),el('b','',wallet().toLocaleString('en-US')));dog();HERO.wear(look.skin);
      const item=worn(),own=has(tab,item[0]),short=item[2]-wallet(),R=RARE[rare(item[2])];name.textContent=item[1];tier.textContent=item[0]?R[0]:'Always yours';stand.style.setProperty('--c',item[0]?R[1]:'#f2cd7c');
      get.replaceChildren(...own?['Wearing it']:short>0?[short.toLocaleString('en-US')+' more to go']:['Get it · '+item[2].toLocaleString('en-US'),flower()]);get.disabled=own||short>0;
      tabs.querySelectorAll('.tab').forEach((b,i)=>{b.setAttribute('aria-pressed',types[i]===tab);b.querySelector('small').textContent=count(types[i])+' / '+size(types[i])});
      grid.querySelectorAll('.tile').forEach(b=>{const id=b.dataset.item.split(':')[1],own=has(tab,id);b.setAttribute('aria-pressed',look[tab]===id);b.classList.toggle('own',own);b.classList.toggle('can',!own&&SHOP[tab].list.find(i=>i[0]===id)[2]<=wallet())})};
    const keep=()=>{const now=read('rushWear',{});for(const k in look)if(has(k,look[k]))now[k]=look[k];save('rushWear',now)};
    const yay=()=>{stand.classList.remove('yay');void stand.offsetWidth;stand.classList.add('yay')};
    const take=()=>{const item=worn();if(has(tab,item[0])||item[2]>wallet())return;save('rushFlowers',wallet()-item[2]);save('rushOwn',[...owned(),tab+':'+item[0]]);keep();SOUND.sfx.coin();SOUND.sfx.bark(true);yay();paint()};
    const fill=()=>{grid.classList.toggle('few',SHOP[tab].list.length<11);grid.replaceChildren(...SHOP[tab].list.map(([id,label,price],i)=>{const b=el('button','tile'),cost=el('small');b.type='button';b.dataset.item=tab+':'+id;b.style.setProperty('--i',i);b.style.setProperty('--r',id?RARE[rare(price)][1]:'#7d818c');cost.append(...price?[flower(),String(price)]:['Free']);b.append(icon(tab,id),el('b','',label),cost);b.onclick=()=>{if(busy)return;look[tab]=id;SOUND.audio();SOUND.sfx.ui();if(tab==='dog')SOUND.sfx.bark(false);keep();paint()};b.onpointerenter=()=>SOUND.sfx.card();return b}))};
    const show=type=>{if(!has(tab,look[tab]))look[tab]=read('rushWear',{})[tab]||'';tab=type;fill();paint()};
    types.forEach((type,i)=>{const b=el('button','tab');b.type='button';b.style.setProperty('--i',i);b.append(el('b','',SHOP[type].name),el('small'));b.onclick=()=>{if(busy)return;SOUND.audio();SOUND.sfx.ui();show(type)};b.onpointerenter=()=>SOUND.sfx.card();tabs.append(b)});
    // a surprise out of everything that is already his
    const mix=btn('Mix it up',()=>{SOUND.audio();for(const k of types){const v=SHOP[k].list.filter(i=>has(k,i[0]));look[k]=v[Math.floor(Math.random()*v.length)][0]}SOUND.sfx.coin();keep();yay();paint()});
    // the other heroes may try it on too
    const turn=(s,d,l)=>{const b=el('button','turn',s);b.type='button';b.setAttribute('aria-label',l);b.onclick=()=>{if(busy)return;const v=HERO.kinds.filter(open);kind=v[(v.indexOf(kind)+d+v.length)%v.length];SOUND.store('rushHero',kind);SOUND.audio();SOUND.sfx.ui();shows=[[kind,c]];if(tab==='skin')fill();paint()};return b};
    pup.onclick=()=>{SOUND.audio();SOUND.sfx.bark(true);pup.classList.remove('hop');void pup.offsetWidth;pup.classList.add('hop')};
    const tail=el('canvas','tail'),tq=tail.getContext('2d'),names=el('div','names'),what=el('div','what1');tail.width=330;tail.height=170;fig.append(el('i','rays'),tail,c,pup,mate);what.append(tier,name);names.append(turn('‹',-1,'Previous hero'),what,turn('›',1,'Next hero'));stone.append(names,get);stand.append(fig,stone);racks.append(tabs,grid);
    const top=el('div','bar');top.append(title('WARDROBE'),purse);const foot=el('div','acts');foot.append(btn('Back',()=>wipe(menu)),mix,el('p','hint','Collect edelweiss on every run. No money, ever.'));screen('wear',top,racks,stand,foot);fill();paint();
    // the chosen trail streams out behind him, as long as in the run; the little friend flies beside him
    const mq=mate.getContext('2d');wake=()=>{mq.clearRect(0,0,18,22);const f=look.pal&&TREATS.pal(look.pal,calm()?0:t);if(f)mq.drawImage(f,0,11-Math.round(f.height/2));tq.clearRect(0,0,330,170);if(!look.trail)return;const N=34,s=calm()?0:t;for(let i=0;i<N;i++){const k=s*.6+i/N,u=k%1,n=Math.floor(k)*7+i,h=(n*61.8%100)/100;tq.globalAlpha=Math.min(1,(1-u)*2);motif(tq,look.trail,312-u*(250+50*h),40+h*92-u*14,9+(n%4)*2,n+s*2,n)}tq.globalAlpha=1}}
  // Every level as a picture postcard
  const posts=[];function postcard(l){
    if(posts[l])return posts[l];const S=LEVELS[l].stages[2],c=el('canvas'),q=c.getContext('2d'),A=WORLD.scenery(l,2),x0=[60,900,560][l];c.width=560;c.height=420;const g=q.createLinearGradient(0,0,0,380);g.addColorStop(0,S.sky[0]);g.addColorStop(.6,S.sky[1]);g.addColorStop(1,S.sky[2]);q.fillStyle=g;q.fillRect(0,0,560,420);A.forEach((s,i)=>q.drawImage(s,[x0,[200,420,520][l],[120,900,1240][l]][i],-8,560,440,0,-8,560,440));return posts[l]=c}
  function modes(){
    shows=[];const E=read('rushEndless',{}),row=el('div','posts');[['Endless',E.s?'Best: '+num(E.s)+' · round '+E.r:'Every round is faster',2,()=>play(false,0,round())],['Duel','Send a code to a friend',1,duels],['Practice','Any level, no game over',0,levels]].forEach(([a,sub,l,fn],i)=>{const b=el('button','post'),c=el('canvas');c.width=560;c.height=420;c.getContext('2d').drawImage(postcard(l),0,0);b.type='button';b.style.setProperty('--i',i);b.append(c,el('b','',a),el('span','',sub));b.onclick=()=>{if(!busy){SOUND.audio();wipe(fn)}};b.onpointerenter=()=>SOUND.sfx.card();row.append(b)});
    screen('pickLevel',title('MORE MODES'),row,mid(btn('Back',()=>wipe(menu))))}
  // A duel needs no server: the code holds the way and the points to beat.
  function duels(){
    shows=[];const duo=el('div','duo'),one=el('div','side'),two=el('div','side'),inp=el('input'),msg=el('p','','Ten letters and numbers'),ok=btn('Accept',()=>go(),true);let D=null;
    inp.maxLength=14;inp.spellcheck=false;inp.placeholder='XXXXX-XXXXX';inp.setAttribute('aria-label','Duel code');ok.disabled=true;
    inp.oninput=()=>{D=decode(inp.value);const n=inp.value.replace(/[^0-9a-z]/gi,'').length;ok.disabled=!D;msg.textContent=D?'To beat: '+num(D.rival.score)+' by a '+HERO.KIT[D.rival.hero].name:n>=10?'This code does not work':'Ten letters and numbers';msg.className=D?'yes':n>=10?'no':''};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&D)go();if(e.key==='Escape')inp.blur()};
    const go=()=>{if(D&&!busy){SOUND.audio();wipe(()=>play(false,0,duel(D.no,D.rival)))}};
    one.append(el('h3','','Challenge'),el('p','','You play first. Then you get a code to send.'),btn('Start',()=>wipe(()=>play(false,0,duel())),true));two.append(el('h3','','Got a code?'),inp,msg,ok);duo.append(one,two);screen('duel',title('DUEL','The same way for both. Who scores more?'),duo,mid(btn('Back',()=>wipe(modes))))}
  // The result as a picture, made on this computer. Nothing is sent: it is saved or copied.
  function shareCard(R){
    const c=el('canvas'),q=c.getContext('2d');c.width=1200;c.height=630;const font=(s,w='italic 900',f='"Segoe UI Black",system-ui,"Arial Black",sans-serif')=>q.font=w+' '+s+'px '+f,text=(s,px,py,col,al='left',line=10)=>{q.textAlign=al;q.lineJoin='round';if(line){q.lineWidth=line;q.strokeStyle='rgba(8,9,13,.85)';q.strokeText(s,px,py)}q.fillStyle=col;q.fillText(s,px,py)};
    q.drawImage(postcard(R.level),0,-150,1200,900);let g=q.createLinearGradient(0,0,1200,0);g.addColorStop(0,'rgba(9,10,16,.94)');g.addColorStop(.55,'rgba(9,10,16,.66)');g.addColorStop(1,'rgba(9,10,16,.12)');q.fillStyle=g;q.fillRect(0,0,1200,630);
    g=q.createRadialGradient(930,330,0,930,330,330);g.addColorStop(0,rgba(R.tint,.6));g.addColorStop(1,rgba(R.tint,0));q.fillStyle=g;q.fillRect(500,0,700,630);
    q.fillStyle='#14151d';q.beginPath();q.moveTo(720,500);q.lineTo(1150,500);q.lineTo(1185,560);q.lineTo(685,560);q.fill();q.fillStyle=R.tint;q.fillRect(720,494,430,8);
    q.imageSmoothingEnabled=false;const Z=5.1;q.drawImage(HERO.draw(R.kind,{t:0,power:R.power}),(R.won?885:930)-HERO.MID*Z,496-HERO.FOOT*Z,HERO.W*Z,HERO.H*Z);if(R.won)q.drawImage(WORLD.dress(look.dog).sit[0],1000,496-44*4.2,40*4.2,46*4.2);q.imageSmoothingEnabled=true;
    q.save();q.translate(56,104);q.rotate(-.05);font(74);text('SOUTH',0,0,'#fbf7ee');const w=q.measureText('SOUTH ').width;text('RUSH',w,0,'#f2c56a');q.restore();
    font(30);text(R.place,58,172,'#f6f1e6','left',6);font(R.score>=1e6?122:136);text(num(R.score),50,318,'#fbf7ee','left',14);
    q.save();q.translate(60,408);q.rotate(-.05);font(46);const rw=q.measureText(R.rank).width;q.lineWidth=6;q.strokeStyle=R.tint;q.strokeRect(0,-46,rw+36,62);q.fillStyle=R.tint;q.textAlign='left';q.fillText(R.rank,18,-1);q.restore();
    font(24,'700','"Segoe UI",system-ui,sans-serif');text(R.line,58,476,'#f6f1e6','left',5);
    if(R.code){font(24,'700','"Segoe UI",system-ui,sans-serif');text('Beat me! Duel code:',58,520,'#ffe2a0','left',5);font(42);text(R.code,310,526,'#ffffff','left',8)}
    q.fillStyle='rgba(9,10,16,.9)';q.fillRect(0,574,1200,56);q.fillStyle='#f2cd7c';q.fillRect(0,572,1200,3);font(21,'700','"Segoe UI",system-ui,sans-serif');text('Free and offline: github.com/Miggimoto-san/southrush',58,609,'#f6f1e6','left',0);text('From the maker of Similaun+D',1142,609,'#f2cd7c','right',0);return c}
  function share(R,back){
    shows=[];const c=shareCard(R),say=el('p','hint',R.code?'Send the code: your friend gets the same way.':'Save it or paste it into a chat.'),blob=()=>new Promise(r=>c.toBlob(r,'image/png'));c.className='shot';c.setAttribute('role','img');c.setAttribute('aria-label','SouthRush, '+num(R.score)+' points, '+R.rank);
    const told=(ok,s)=>{say.textContent=ok?s:'That did not work here. Please try again.';if(ok)SOUND.sfx.coin()};
    const acts=mid(btn('Save picture',async()=>{const b=await blob(),a=el('a'),u=URL.createObjectURL(b);a.href=u;a.download='SouthRush-'+R.score+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),9000);told(true,'Saved to your downloads.')},true),btn('Copy picture',async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob()})]);told(true,'Copied. Paste it into any chat.')}catch{told(false)}}));
    // On a phone the picture goes straight into the chat the player chooses.
    if(hand.on&&navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})){acts.firstChild.classList.remove('main');acts.prepend(btn('Send',async()=>{try{await navigator.share({files:[new File([await blob()],'SouthRush-'+R.score+'.png',{type:'image/png'})],text:R.code?'Beat me in SouthRush! Duel code: '+R.code:'SouthRush: '+num(R.score)+' points'})}catch(e){if(e.name!=='AbortError')told(false)}},true))}
    if(R.code)acts.append(btn('Copy code',async()=>{try{await navigator.clipboard.writeText(R.code);told(true,R.code+' copied.')}catch{told(false)}}));acts.append(btn('Back',back));screen('share',title('SHARE IT'),c,say,acts)}
  function levels(){
    shows=[];const row=el('div','posts');LEVELS.forEach((L,i)=>{const b=el('button','post'),c=el('canvas'),p=postcard(i);c.width=560;c.height=420;c.getContext('2d').drawImage(p,0,0);b.type='button';b.style.setProperty('--i',i);b.append(c,el('small','','Level '+(i+1)),el('b','',L.name),el('span','',L.goal));b.onclick=()=>{if(!busy){SOUND.audio();wipe(()=>play(true,i))}};b.onpointerenter=()=>SOUND.sfx.card();row.append(b)});
    const line=el('div','row mid');line.append(btn('Back',()=>wipe(modes)));screen('pickLevel',title('PRACTICE','No game over. No ranking.'),row,line)}
  // A new run begins with a card.
  // Phones with Android hide the address bar while he plays; an iPhone has no full screen for pages, there it goes on the home screen.
  function full(){const d=document.documentElement;if(hand.on&&location.hash!=='#app'&&!document.fullscreenElement&&d.requestFullscreen&&!('standalone' in navigator)&&!matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches)d.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}
  function play(practice=false,level=0,daily=null){SOUND.audio();full();bank();dressUp(read('rushWear',{}));begin(newRun(kind,{practice,level:daily?daily.level:level,daily}));cards(run.level)}
  let cardsAt=0,chosen=false;const how=k=>hand.on?ITEMS.HOW[k].replace('Press E','Tap it'):ITEMS.HOW[k];
  function cards(level){
    mode='cards';SOUND.lounge();cardsAt=performance.now();chosen=false;shows=[];let dice=run.daily?(run.daily.no*571+HERO.kinds.indexOf(run.kind)*37)%233280:0;const roll=()=>(dice=(dice*9301+49297)%233280)/233280;if(run.daily)for(let i=0;i<5;i++)roll();const D=diary(),deck=ITEMS.deal(run.kind,run.daily?roll:undefined),L=LEVELS[level],row=el('div','cards');
    deck.forEach((id,i)=>{const I=ITEMS.LIST[id],b=el('button','card'+(I.kind==='rose'?' rose':'')),c=el('canvas'),f=el('div','face');b.type='button';b.style.setProperty('--c',ITEMS.TINT[I.kind]);b.style.setProperty('--i',i);b.setAttribute('aria-label',I.name+'. '+ITEMS.TYPE[I.kind]+'. '+how(I.kind));c.width=c.height=16;c.getContext('2d').drawImage(ITEMS.pic(id),0,0);f.append(el('kbd','',String(i+1)),c,el('b','',I.name),el('em','',ITEMS.TYPE[I.kind]),el('span','',how(I.kind)),el('div','plus',ITEMS.PLUS[I.kind]));b.append(f,el('div','back','SR'));b.onclick=()=>choose(id,level,b);b.onpointerenter=()=>SOUND.sfx.card();
      b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*26+'deg');b.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*20+'deg')};b.onpointerleave=()=>{b.style.removeProperty('--rx');b.style.removeProperty('--ry')};row.append(b);setTimeout(()=>{if(b.isConnected)SOUND.sfx.card()},200+i*130)});
    const rival=run.daily?.rival;screen('deal',isEndless(run)?title('ROUND '+run.daily.round,L.name+(run.daily.round>1?' · '+Math.round(run.daily.pace*100-100)+' % faster':' · How far can you go?')):isDuel(run)?title('DUEL',L.name+' · '+L.goal):run.daily?title('DAILY RUN',new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+' · '+L.name):title('LEVEL '+(level+1),L.name+' · '+L.goal),row,el('p','hint',isDuel(run)?rival?'To beat: '+num(rival.score)+' by a '+HERO.KIT[rival.hero].name:'Play first, then send the code.':isDay(run)?D.done?'Best today: '+D.best.toLocaleString('en-US')+'. Beat it!':'The same way for everyone. New tomorrow.':run.items.length?'You carry: '+run.items.map(k=>ITEMS.LIST[k].name).join(', ')+'. Two at once: Overdrive!':'Pick one. It works once.'),...run.practice?[]:[taskRow()],el('p','hint turned','Turn your phone sideways to see further ahead.'));WORLD.scenery(level,0)}
  function choose(id,level,b){
    if(mode!=='cards'||busy||chosen||performance.now()-cardsAt<450)return;chosen=true;SOUND.sfx.shield();run.items.push(id);if(run.items.length>3)run.items.shift();if(calm()||!b)return launch(level);
    ui.querySelectorAll('.card').forEach(c=>c.classList.add(c===b?'won':'lost'));ui.firstChild.classList.add('bye');setTimeout(()=>{if(mode==='cards'&&chosen)launch(level)},620)}
  function launch(level,from=0){if(run.won||run.level!==level||from)enter(run,level,from-4);for(let i=0;i<5;i++)WORLD.scenery(level,i);summon(run);bag.y=gh||run.daily?.rival?130:106;fresh();shieldAt=t;ui.hidden=true;shows=[];mode='play';last=performance.now();SOUND.start(from,level,run.daily?.pace);clockAt=performance.now();document.activeElement?.blur()}
  // For tests: straight to one place
  function go(practice=true,level=0,from=0,items=[],daily=null){SOUND.audio();run=newRun(kind,{practice,level,daily});run.items=[...items];launch(level,from)}
  const mid=(...b)=>{const r=el('div','row mid');r.append(...b);return r};
  function pause(){if(mode!=='play'||run.dead||run.won)return;mode='pause';SOUND.pause();const band=el('div','band');band.append(title('PAUSED','Time for a Marende. Lando keeps your place.'),mid(btn('Continue',resume,true),btn('Restart',()=>{SOUND.resume();wipe(again)}),btn('Menu',()=>{SOUND.resume();wipe(menu)})),mid(sw('Music','rushMusic'),sw('Effects','rushFx')));if(!run.practice)band.append(taskRow());screen('rest',band)}
  const again=()=>play(run.practice,run.practice?run.level:0,isEndless(run)?round():isDuel(run)?run.daily:run.daily?dayOf():null);
  function resume(){ // three quarters of a second to find the rhythm again
    if(busy)return;ui.hidden=true;let n=3;const go=()=>{if(mode!=='pause')return;if(n){x.setTransform(scale*dpr,0,0,scale*dpr,0,0);x.fillStyle='rgba(8,9,13,.9)';x.beginPath();x.arc(W/2,H*.36,74,0,7);x.fill();x.textAlign='center';F(84);x.fillStyle='#ffe2a0';x.fillText(String(n--),W/2-4,H*.36+30);setTimeout(go,450)}else{SOUND.resume();clockAt=last=performance.now();mode='play'}};go()}
  const list=()=>{try{const v=JSON.parse(SOUND.store('rushTop3')||'[]');return Array.isArray(v)?v:[]}catch{return[]}};
  const who=()=>(SOUND.store('rushName')||'CLOWN').toUpperCase();
  function table(me){const T=el('table'),top=list(),B=el('tbody');T.append(el('caption','','Top 10'));for(let i=0;i<10;i++){const e=top[i],r=el('tr',e?(e.id===me?'me':''):'empty');r.style.setProperty('--i',i);r.append(el('td','',String(i+1)),el('td','n',e?e.n:'·····'),el('td','m',e?HERO.KIT[e.c]?.name||'':''),el('td','m',e?(e.l>2?'All three':'Level '+(e.l+1)+' · '+e.p+' %'):''),el('td','s',e?e.s.toLocaleString('en-US'):''));B.append(r)}T.append(B);return T}
  function board(me){shows=[];screen('fame',title('TOP 10','The fastest torches between Schlern and Penegal.'),table(me),mid(btn('Back',()=>wipe(menu),true)))}
  const RANK=[['LEGEND','#ff9fc0'],['MOUNTAINEER','#ffd27a'],['CLIMBER','#7fe3d6'],['HIKER','#8fe08a'],['STROLLER','#aeb6c4']];
  function finish(){
    mode='over';SOUND.lounge();const r=run,own=r.daily,day=isDay(r)?own:null,vs=isDuel(r),far=isEndless(r),rival=own?.rival,all=r.won&&r.level===2&&!own,score=Math.round(r.score),p=r.won?100:Math.floor(clamp(r.b/END)*100),top=list();let me=null;
    const seen=r.hits?Math.round(100*r.perfect/r.hits):0,D=diary(),E=read('rushEndless',{}),V=read('rushDuel',{}),first=day?D.best:far?E.s||0:vs?V.no===own.no?V.s:0:top[0]?.s||0;if(!r.practice&&far&&score>first)save('rushEndless',{s:score,r:own.round});if(vs&&score>first)save('rushDuel',{no:own.no,s:score});let bonus=0,streak=D.streak;
    if(day&&day.no===D.no){if(!D.done){streak++;bonus=30+10*Math.min(7,streak)}save('rushDay',{last:D.no,streak,best:Math.max(D.best,score)})}
    keepShade(r,score);const flowers=bank(bonus);
    if(!r.practice&&!own&&score>0){const e={id:Date.now(),n:who(),s:score,c:r.kind,l:all?3:r.level,p,m:r.best};top.push(e);top.sort((a,b)=>b.s-a.s);top.length=Math.min(10,top.length);if(top.includes(e)){me=e.id;SOUND.store('rushTop3',JSON.stringify(top))}}
    const why={spike:'The crystal was sharper.',fox:'The fox was quicker.',wolf:'The wolf stood its ground.',eagle:'The eagle owns the sky.',fall:'A long way down.',wall:'The step came sooner.'}[r.dead];
    // left the story of the run in big letters, right the hero on his stone
    const beat=rival&&score>rival.score,step=all||beat&&r.won?0:far?r.levels>6?0:r.levels>3?1:r.levels>1?2:r.levels?3:4:own?r.won?1:p>=75?2:p>=40?3:4:r.level===2?1:r.level===1||r.won?2:p>=40?3:4,[rank,tint]=RANK[step],stamp=el('div','stamp',rank),big=el('div','points','0'),record=(me||own)&&score>first&&score>0;
    const tale=el('div','tale'),head=title(all?'YOU MADE IT':far?'ROUND '+own.round:rival?beat?'YOU WIN':score>rival.score*.8?'SO CLOSE':'NEXT TIME':vs&&r.won?'DUEL DONE':r.won?day?'DAY DONE':'LEVEL DONE':p>=75?'SO CLOSE':p>=35?'GOOD RUN':'NEXT TIME',r.won?BOSS.LIST[r.level].name+(r.boss.out?' is beaten. Juchui!':' got away this time.'):why);
    const track=el('div','track');(r.practice||own?[r.level]:[0,1,2]).forEach(i=>{const s=el('span',i===r.level?'here':'',(day?'Daily run · ':vs?'Duel · ':far?'Round '+own.round+' · ':'')+LEVELS[i].name+(i===r.level?' · '+p+' %':''));s.style.setProperty('--f',i<r.level?1:i>r.level?0:p/100);track.append(s)});
    const sum=el('div','sum');sum.append(big,el('div','note'+(record&&!rival||beat?' record':''),r.practice?'Practice, not ranked':rival?beat?'+'+num(score-rival.score)+' ahead!':num(rival.score-score)+' behind the '+HERO.KIT[rival.hero].name:day?record?first?'New best of today!':'First run today!':(first-score).toLocaleString('en-US')+' to today\'s best':record?'New record!':first>score?(first-score).toLocaleString('en-US')+' to your record':'points'));
    const row=el('div','rank'),peaks=el('div','peaks');for(let i=0;i<5;i++)peaks.append(el('i'));row.append(peaks,stamp);row.style.setProperty('--c',tint);
    const S=el('div','stats');[['Longest combo',r.best],['Perfect',seen+' %'],['Weapon','LV '+(power(r)+1)],['Edelweiss',r.practice?'–':'+'+flowers]].forEach(([a,b],i)=>{const d=el('div');d.style.setProperty('--i',i);d.append(el('b','',String(b)),el('small','',a));S.append(d)});
    tale.append(head,track,sum,row,S);
    const stand=el('div','podium'),fig=el('div','figure'),c=portrait(kind,100,84),stone=el('div','plinth'),turn=(s,d,l)=>{const b=el('button','turn',s);b.type='button';b.setAttribute('aria-label',l);b.onclick=()=>{const v=HERO.kinds.filter(open);pick(v[(v.indexOf(kind)+d+v.length)%v.length])};return b};
    stand.style.setProperty('--c',tint);fig.append(c);if(r.won){const D=WORLD.dress(look.dog).sit[0],d=el('canvas','dog');d.width=D.width;d.height=D.height;d.getContext('2d').drawImage(D,0,0);fig.append(d)}shows=[[null,c]];
    const names=el('div','names');names.append(turn('‹',-1,'Previous hero'),el('b','',HERO.KIT[kind].name),turn('›',1,'Next hero'));stone.append(names);
    if(me){const lab=el('label'),inp=el('input');inp.maxLength=8;inp.value=who();inp.spellcheck=false;inp.setAttribute('aria-label','Your name');inp.oninput=()=>{const n=inp.value.trim().toUpperCase()||'CLOWN',v=list(),e=v.find(q=>q.id===me);SOUND.store('rushName',n);if(e){e.n=n;SOUND.store('rushTop3',JSON.stringify(v))}};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')inp.blur()};lab.append(el('em','','#'+(top.findIndex(q=>q.id===me)+1)),inp);stone.append(lab)}
    if(day)stone.append(el('div','streak',nth(streak)));
    stand.append(fig,stone);
    const shop=btn('Wardrobe',()=>wipe(wardrobe));if(wallet()>=cheapest())shop.classList.add('new');let settle=()=>{};
    const R={kind:r.kind,level:r.level,power:power(r),won:r.won,score,rank,tint,code:own&&!far&&score>0?encode(own.no,r.kind,score):'',place:(day?'Daily run '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):vs?'Duel':far?'Endless, round '+own.round:all?'All three summits':'Level '+(r.level+1)+', '+LEVELS[r.level].name)+(r.won?'':' · '+p+' %'),line:'Combo '+r.best+'  ·  '+seen+' % perfect  ·  '+HERO.KIT[r.kind].name+', weapon level '+(power(r)+1)};
    const picture=btn('Share',()=>wipe(()=>{const old=shows;share(R,()=>wipe(()=>{ui.className='done';ui.replaceChildren(page);shows=old;settle()}))}));const acts=el('div','acts'),next=btn(r.practice?'Practice again':'Play again',()=>wipe(again),true);next.classList.add('go');acts.append(next,...r.practice?[]:[picture],shop,btn('Top 10',()=>wipe(()=>board(me))),btn('Menu',()=>wipe(menu)),el('span','gap'),keys([[['←','→'],'hero'],[['Space'],'play'],[['Esc'],'menu']]));
    const page=screen('done',tale,stand,acts);mark();if(record)page.classList.add('best');
    // the points run up, one summit after the other lights up, then the rank is stamped on
    settle=()=>{big.textContent=score.toLocaleString('en-US');for(let i=0;i<5-step;i++)peaks.children[i].className='on';stamp.classList.add('on')};
    const born=performance.now(),span=calm()?1:1100;let tick=0;const count=()=>{if(!page.isConnected)return;const k=clamp((performance.now()-born-350)/span),n=Math.floor(k*14);big.textContent=Math.round(score*(1-Math.pow(1-k,3))).toLocaleString('en-US');if(n>tick&&k<1){tick=n;SOUND.sfx.tally(n)}if(k<1)return requestAnimationFrame(count);
      const lit=5-step,gap=calm()?0:170;for(let i=0;i<lit;i++)setTimeout(()=>{if(page.isConnected){peaks.children[i].className='on';SOUND.sfx.tally(6+i*2)}},i*gap);setTimeout(()=>{if(!page.isConnected)return;stamp.classList.add('on');setTimeout(()=>{if(page.isConnected){SOUND.sfx.stamp();page.classList.add('hit')}},170)},lit*gap+80)};count()}

  // ---------- keys, mouse, touch ----------
  const isJump=k=>k===' '||k==='ArrowUp'||k==='w',isHit=k=>k==='d'||k==='x'||k==='ArrowRight',isUse=k=>k==='e'||k==='s'||k==='ArrowDown';
  const act=a=>{tick();if(a==='jump')jump(run);else if(a==='use')use(run);else strike(run);flush()};
  // A game controller: in the run it plays, in the menus it works like the arrow keys. A jump · X or B strike · Y treasure · Start pause.
  const press=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
  function pad(){
    const g=[...navigator.getGamepads?.()||[]].find(g=>g&&g.connected&&g.buttons.length>9);if(!g){padOn=false;return}
    if(!padOn){padOn=true;held=g.buttons.map(()=>true);const k=ui.querySelector('.foot .keys');if(k)k.replaceWith(keys(PADKEYS))}
    const [ax=0,ay=0]=g.axes,now=g.buttons.map(b=>b.pressed||b.value>.5);now[12]=now[12]||ay<-.6;now[13]=now[13]||ay>.6;now[14]=now[14]||ax<-.6;now[15]=now[15]||ax>.6;
    const hit=(...n)=>n.some(i=>now[i]&&!held[i]),A=hit(0),B=hit(1),Y=hit(3),up=hit(12),down=hit(13),left=hit(14),right=hit(15),jumpNow=A||up||hit(4,6),strikeNow=B||hit(2,5,7)||right,S=hit(9);held=now;
    if(mode==='play'){if(S)return pause();if(run.dead)return;if(run.won){if(A&&t-wonAt>2.4)run.next?.();return}if(jumpNow)act('jump');if(strikeNow)act('hit');if(Y||down)act('use');return}
    if(ui.hidden||busy)return;if(up)press('ArrowUp');if(down)press('ArrowDown');if(left)press('ArrowLeft');if(right)press('ArrowRight');if(B)press('Escape');
    if(A||S){const f=document.activeElement;if(f&&ui.contains(f)&&f.tagName==='BUTTON')f.click();else if(mode==='cards')ui.querySelector('.card')?.focus();else press(' ')}}
  function rumble(strong,ms){if(!padOn){if(hand.on&&ms>200)navigator.vibrate?.(45);return}const g=[...navigator.getGamepads()].find(Boolean);g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:strong*.7}).catch(()=>{})}
  document.addEventListener('keydown',e=>{
    const k=e.key.length===1?e.key.toLowerCase():e.key;if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const onButton=e.target.closest?.('button');
    if(k==='m'&&!e.repeat){SOUND.audio();SOUND.store('rushMusic',SOUND.on('rushMusic')?'off':'on');SOUND.mix();ui.querySelectorAll('[data-key=rushMusic]').forEach(b=>b.setAttribute('aria-pressed',SOUND.on('rushMusic')));return}
    if(mode==='play'){if(run.won){if((isJump(k)||k==='Enter')&&!e.repeat&&t-wonAt>2.4)run.next?.();if(isJump(k))e.preventDefault();return}
      if(isJump(k)||isHit(k)||isUse(k)){e.preventDefault();if(!e.repeat&&!run.dead)act(isJump(k)?'jump':isUse(k)?'use':'hit')}else if(k==='Escape')pause();else if(k==='r'&&!e.repeat)wipe(again);return}
    if(e.repeat)return;
    if(busy)return;
    if((k==='ArrowDown'||k==='ArrowUp')&&mode!=='cards'){const v=[...ui.querySelectorAll('.nav button,.social button,.post,.tab,button.b')].filter(b=>b.offsetParent),i=v.indexOf(document.activeElement);if(v.length){e.preventDefault();v[(i+(k==='ArrowDown'?1:v.length-1)+(i<0&&k==='ArrowUp'?1:0))%v.length].focus();SOUND.sfx.card()}return}
    if(ui.querySelector('.posts')&&(k==='ArrowRight'||k==='ArrowLeft'||'123'.includes(k)&&k.length===1)){const v=[...ui.querySelectorAll('.post')],i=v.indexOf(document.activeElement);e.preventDefault();if('123'.includes(k))v[k-1].click();else{v[i<0?0:(i+(k==='ArrowRight'?1:2))%3].focus();SOUND.sfx.card()}return}
    if(mode==='cards'){const c=[...ui.querySelectorAll('.card')];if('123'.includes(k)&&k.length===1)c[k-1]?.click();else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();const i=c.indexOf(document.activeElement);c[i<0?0:(i+(k==='ArrowRight'?1:2))%3].focus();SOUND.sfx.card()}else if(k==='Escape')wipe(menu);return}
    if(ui.querySelector('.tab')&&'1234'.includes(k)&&k.length===1){ui.querySelectorAll('.tab')[k-1].click();return}
    if(ui.querySelector('.tile')&&(k==='ArrowRight'||k==='ArrowLeft')){const v=[...ui.querySelectorAll('.tile')],i=v.indexOf(document.activeElement);e.preventDefault();v[(i+(k==='ArrowRight'?1:v.length-1)+(i<0&&k==='ArrowLeft'?1:0))%v.length].focus();SOUND.sfx.card();return}
    if((mode==='menu'||mode==='over')&&ui.querySelector('.heroes,.names')&&(k==='ArrowRight'||k==='ArrowLeft')){const v=HERO.kinds.filter(open),i=v.indexOf(kind);e.preventDefault();pick(v[(i+(k==='ArrowRight'?1:v.length-1))%v.length]);return}
    if(ui.querySelector('.shot')&&k!=='Escape')return;if(ui.querySelector('.shot')){[...ui.querySelectorAll('button.b')].pop().click();return}
    if(mode==='menu'){if(!ui.querySelector('.hero')){if(k==='Escape')wipe(menu);return}if('1234'.includes(k)&&k.length===1){const h=ui.querySelectorAll('.hero')[k-1];h?.click()}else if((k===' '||k==='Enter')&&!onButton){e.preventDefault();picked?start():pick(kind)}return}
    if(mode==='pause'){if((k==='Escape'||k===' ')&&!ui.hidden&&!onButton){e.preventDefault();resume()}return}
    if(mode==='over'){if((k===' '||k==='r')&&!onButton&&!ui.querySelector('.tile')){e.preventDefault();wipe(again)}else if(k==='Escape')wipe(menu)}});
  cv.addEventListener('pointerdown',e=>{if(mode!=='play'||run.dead)return;e.preventDefault();if(run.won){if(t-wonAt>2.4)run.next?.();return}const px=(e.clientX-edge.l)/scale/HS,py=(e.clientY-edge.t)/scale/HS,on=(b,m)=>b&&px>b.x-m&&px<b.x+b.w+m&&py>b.y-m&&py<b.y+b.h+m;if(on(hand.hold,10))return pause();if(on(hand.use,6))return act('use');
    if(e.button===1||(run.items.length&&px<bag.x+run.items.length*(bag.s+10)&&py>bag.y-6&&py<bag.y+bag.s+24))return act('use');act((e.pointerType!=='mouse'?e.clientX<innerWidth/2:e.button===0)?'jump':'hit')});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();SOUND.pause()}else if(mode!=='pause')SOUND.resume()});
  // Where a browser allows sound only after a click or a key, the music begins with the very first one.
  for(const n of ['pointerdown','pointerup','click','keydown'])addEventListener(n,()=>{const s=SOUND.ctx?.state;if(mode!=='pause'&&s&&s!=='running')SOUND.resume()},true);
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!hand.on){hand.on=true;fingers()}},true);addEventListener('blur',()=>pause());addEventListener('resize',resize);
  resize();menu();requestAnimationFrame(frame);
  return{encode,decode,duel,round,modes,duels,share,shareCard,check,dayOf,diary,wardrobe,look:v=>dressUp(v),levels,board,friend,power,menu,pause,pick,newRun,set rich(v){rich=v;busyFor=0},get rich(){return rich},get run(){return run},get mode(){return mode},play,go,finish,cards,draw,use:()=>act('use')};
})();
