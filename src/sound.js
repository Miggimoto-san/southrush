// All sound is made on the spot with Web Audio: original tunes in the manner of new Alpine folk music, a bright pop loop for the menus and dark techno for MasterRush. No recording, nothing is loaded.
const SOUND=(()=>{
  const BPMS=[104,108,112,126,130,134],KEYS=[0,2,4,0,1,3]; // every level is a little faster and a whole tone higher; the last three belong to MasterRush
  let SPB=60/104,S16=SPB/4,key=0,level=0,boost=false,foe=false;
  let A=null,run=null,timer=0;
  const store=(k,v)=>{try{if(v===undefined)return localStorage[k];localStorage[k]=v}catch{}};
  const on=k=>store(k)!=='off',hz=m=>440*Math.pow(2,(m-69)/12);
  function audio(){
    if(A)return A;let c;try{c=new AudioContext({latencyHint:'interactive'})}catch{return null}
    const comp=c.createDynamicsCompressor();comp.threshold.value=-11;comp.ratio.value=3.2;comp.attack.value=.004;comp.release.value=.2;comp.connect(c.destination);
    const out=c.createGain();out.gain.value=.8;out.connect(comp);
    const n=Math.floor(c.sampleRate*2.6),ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}
    const verb=c.createConvolver(),vlp=c.createBiquadFilter(),vr=c.createGain();verb.buffer=ir;vlp.type='lowpass';vlp.frequency.value=4200;vr.gain.value=.42;verb.connect(vlp).connect(vr).connect(out);
    const dl=c.createDelay(1.5),fb=c.createGain(),dlp=c.createBiquadFilter(),dr=c.createGain();dl.delayTime.value=S16*3;fb.gain.value=.36;dlp.type='lowpass';dlp.frequency.value=2600;dr.gain.value=.4;dl.connect(dlp).connect(fb).connect(dl);dlp.connect(dr).connect(out);
    const noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const music=c.createGain(),fx=c.createGain(),look=c.createAnalyser();music.connect(out);fx.connect(out);look.fftSize=128;look.smoothingTimeConstant=.82;music.connect(look);
    A={c,noise,verb,dl,music,fx,look,bins:new Uint8Array(look.frequencyBinCount)};mix(true);return A}
  function mix(now){if(!A)return;const t=A.c.currentTime;for(const [g,k,v] of [[A.music,'rushMusic',.62],[A.fx,'rushFx',.9]]){const x=on(k)?v:0;if(now)g.gain.setValueAtTime(x,t);else g.gain.setTargetAtTime(x,t,.06)}}
  // Every voice goes to a bus (music of this run, or effects) and a little into the room and the echo. The sends hang behind the bus, so the switches silence them too.
  function bus(to){const g=A.c.createGain(),v=A.c.createGain(),e=A.c.createGain(),gate=A.c.createGain();g.connect(to);v.connect(A.verb);e.connect(A.dl);return{g,v,e,gate}}
  let FX=null;const fxBus=()=>FX||(FX=bus(A.fx));
  function send(node,B,verb,echo){node.connect(B.g);const k=B===FX?(on('rushFx')?1:0):(on('rushMusic')?.62:0);for(const [amt,to] of [[verb,B.v],[echo,B.e]])if(amt&&k){const s=A.c.createGain();s.gain.value=amt*k;node.connect(s).connect(to)}}
  function osc(B,f,t,dur,{type='sine',vol=.1,to=0,cut=0,q=1,cutTo=0,att=.006,verb=0,echo=0,det=[0],vib=0}={}){
    const c=A.c,g=c.createGain(),end=t+dur;let into=g;
    if(cut){const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=q;lp.frequency.setValueAtTime(cut,t);if(cutTo)lp.frequency.exponentialRampToValueAtTime(cutTo,end);lp.connect(g);into=lp}
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,end);
    for(const d of det){const o=c.createOscillator();o.type=type;o.detune.value=d;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,end);
      if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(vib,t+Math.min(.3,dur));l.connect(lg).connect(o.detune);l.start(t);l.stop(end+.03)}
      o.connect(into);o.start(t);o.stop(end+.03)}
    send(g,B,verb,echo)}
  function hiss(B,t,dur,{f=7000,to=0,type='highpass',q=.7,vol=.05,verb=0,rise=false}={}){
    const c=A.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),end=t+dur;s.buffer=A.noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,end);
    if(rise){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,end-.02);g.gain.linearRampToValueAtTime(0,end)}else{g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,end)}
    s.connect(b).connect(g);send(g,B,verb,0);s.start(t,Math.random());s.stop(end+.02)}
  function bell(B,f,t,dur,{ratio=2,index=2,vol=.07,verb=.25,echo=0}={}){
    const c=A.c,o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain();o.frequency.value=f;m.frequency.value=f*ratio;mg.gain.setValueAtTime(f*index,t);mg.gain.exponentialRampToValueAtTime(f*.03+1,t+dur*.6);m.connect(mg).connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);send(g,B,verb,echo);o.start(t);m.start(t);o.stop(t+dur+.03);m.stop(t+dur+.03)}

  // ---- the band: harp, guitar and double bass are plucked strings worked out once at the start, the accordion, the clarinet and the horn are built from their overtones.
  let BAND=null;
  function band(){
    if(BAND)return BAND;const c=A.c,wave=a=>c.createPeriodicWave(new Float32Array(a.length+1),new Float32Array([0,...a]));
    const string=(m,secs,soft,keep)=>{ // a burst of noise runs round and round in a loop as long as the string
      const R=m>74?48000:24000,N=Math.round(R/hz(m)),n=Math.floor(R*secs),b=c.createBuffer(1,n,R),d=b.getChannelData(0),e=new Float32Array(N);let l=0,mean=0,top=0;
      for(let i=0;i<N;i++){l+=(Math.random()*2-1-l)*soft;e[i]=l}for(let i=0;i<N;i++)mean+=e[i]/N;const at=Math.floor(N*.21);
      for(let i=0;i<N;i++)d[i]=e[i]-e[(i+at)%N]*.8;
      const g=Math.pow(.001,N/(R*keep));for(let i=N;i<n;i++)d[i]=g*(.62*d[i-N]+.38*(i>N?d[i-N-1]:0));
      for(let i=0;i<n;i++)top=Math.max(top,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=Math.min(1,i/24)*Math.min(1,(n-i)/600)/top;
      return{b,f:R/(N+.38)}};
    const set=(from,to,secs,soft,keep)=>{const v=[];for(let m=from;m<=to;m+=4)v.push(string(m,secs,soft,keep));return v};
    return BAND={harp:set(48,100,1.9,.34,3.4),guitar:set(40,92,1.1,.72,1.7),bass:set(26,54,1,.16,1.5),
      reed:wave([1,.62,.5,.55,.34,.3,.2,.16,.12,.1,.07,.05]),clarinet:wave([1,.04,.62,.05,.34,.06,.16,.05,.08,.03,.04]),horn:wave([1,.72,.42,.2,.1,.05,.02])}}
  function pluck(B,kind,m,t,{vol=.2,dur=1.6,verb=.2,echo=0,cut=0}={}){
    const c=A.c,f=hz(m),v=band()[kind],z=v.reduce((a,b)=>Math.abs(Math.log(b.f/f))<Math.abs(Math.log(a.f/f))?b:a),s=c.createBufferSource(),g=c.createGain();
    s.buffer=z.b;s.playbackRate.value=f/z.f;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur);g.gain.setTargetAtTime(0,t+dur,.05);let into=g;
    if(cut){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut;lp.connect(g);into=lp}s.connect(into);send(g,B,verb,echo);s.start(t);s.stop(t+dur+.3)}
  // a tone that is held as long as the bellows or the breath last, with a small step from below at the start
  function blow(B,kind,m,t,dur,{vol=.05,det=[0],att=.018,rel=.05,cut=5200,vib=0,verb=.2,echo=0,lift=0}={}){
    const c=A.c,g=c.createGain(),lp=c.createBiquadFilter(),end=t+Math.max(att+.02,dur),f=hz(m);lp.type='lowpass';lp.Q.value=.6;lp.frequency.setValueAtTime(cut*.45,t);lp.frequency.linearRampToValueAtTime(cut,t+att*2);lp.connect(g);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setTargetAtTime(vol*.8,t+att,.12);g.gain.setTargetAtTime(0,end,rel/3);
    for(const d of det){const o=c.createOscillator();o.setPeriodicWave(band()[kind]);o.detune.value=d;if(lift){o.frequency.setValueAtTime(f*Math.pow(2,-lift/12),t);o.frequency.setTargetAtTime(f,t+.012,.012)}else o.frequency.setValueAtTime(f,t);
      if(vib&&dur>.25){const l=c.createOscillator(),k=c.createGain();l.frequency.value=5.4;k.gain.setValueAtTime(0,t+.12);k.gain.linearRampToValueAtTime(vib,t+.35);l.connect(k).connect(o.detune);l.start(t);l.stop(end+rel+.05)}
      o.connect(lp);o.start(t);o.stop(end+rel+.05)}
    send(g,B,verb,echo)}
  const cow=(B,t,f=560,vol=.05)=>{bell(B,f,t,.5,{ratio:1.48,index:1.7,vol,verb:.3});bell(B,f*1.51,t,.22,{ratio:1.33,index:1,vol:vol*.5,verb:.2})};
  const whip=(B,t,vol=.16)=>{hiss(B,t,.035,{f:2600,vol,verb:.55});hiss(B,t-.05>A.c.currentTime?t-.05:t,.05,{f:900,to:5200,type:'bandpass',q:2,vol:vol*.3,rise:true})};

  // ---- the songs: new Alpine folk music, all tunes made for this game. Three levels of 40 bars, five parts of eight bars each.
  // Level one is a bright boarischer with harp and accordion, level two adds the horn, level three turns to a dark, fast guitar.
  const CH={D:[38,[57,62,66,69]],A7:[33,[57,61,64,67]],G:[31,[55,59,62,67]],Hm:[35,[59,62,66,71]],Em:[40,[55,59,64,67]],A:[33,[57,61,64,69]],
    Dm:[38,[57,62,65,69]],C:[36,[55,60,64,67]],B:[34,[58,62,65,70]],Gm:[31,[58,62,67,70]],F:[41,[57,60,65,69]],G2:[31,[55,59,62,67]]};
  const TUNES={
    alm:['D A7 D D G D A7 D',[[[0,69,2],[2,74,2],[4,78,4],[8,76,2],[10,74,2],[12,69,4]],[[0,73,2],[2,76,2],[4,79,4],[8,78,2],[10,76,2],[12,73,4]],[[0,74,2],[2,78,2],[4,81,6],[10,79,2],[12,78,2],[14,76,2]],[[0,78,3],[3,76,1],[4,74,4],[8,69,8]],
      [[0,71,2],[2,74,2],[4,79,4],[8,78,2],[10,79,2],[12,83,4]],[[0,81,4],[4,78,2],[6,74,2],[8,78,6],[14,76,2]],[[0,76,2],[2,73,2],[4,76,2],[6,79,2],[8,78,2],[10,76,2],[12,73,2],[14,69,2]],[[0,74,6],[6,69,2],[8,74,8]]]],
    call:['G D A7 D G D A7 D',[[[0,71,3],[3,79,5],[8,78,2],[10,76,2],[12,74,4]],[[0,69,3],[3,78,5],[8,76,2],[10,74,2],[12,69,4]],[[0,73,3],[3,76,3],[6,79,2],[8,81,4],[12,79,2],[14,76,2]],[[0,78,8],[8,81,4],[12,78,4]],
      [[0,83,3],[3,79,3],[6,74,2],[8,79,4],[12,83,4]],[[0,81,3],[3,78,3],[6,74,2],[8,78,4],[12,81,4]],[[0,79,2],[2,78,2],[4,76,2],[6,73,2],[8,76,4],[12,79,2],[14,76,2]],[[0,74,4],[4,78,4],[8,74,8]]]],
    polka:['D D A7 A7 D G A7 D',[[[0,74,1],[1,76,1],[2,78,2],[4,81,2],[6,78,2],[8,81,1],[9,83,1],[10,81,2],[12,78,4]],[[0,78,1],[1,79,1],[2,78,2],[4,74,2],[6,69,2],[8,74,2],[10,78,2],[12,74,4]],[[0,73,1],[1,74,1],[2,76,2],[4,79,2],[6,76,2],[8,79,1],[9,81,1],[10,79,2],[12,76,4]],[[0,76,1],[1,78,1],[2,76,2],[4,73,2],[6,69,2],[8,73,2],[10,76,2],[12,73,4]],
      [[0,74,1],[1,76,1],[2,78,2],[4,81,2],[6,78,2],[8,86,4],[12,81,4]],[[0,83,2],[2,79,2],[4,74,2],[6,79,2],[8,83,2],[10,81,2],[12,79,4]],[[0,81,1],[1,79,1],[2,78,1],[3,76,1],[4,79,2],[6,76,2],[8,73,2],[10,76,2],[12,79,2],[14,76,2]],[[0,74,2],[2,78,2],[4,81,2],[6,78,2],[8,74,4],[12,74,2]]]],
    snow:['D Hm G A Hm G Em A',[[[0,78,6],[6,76,2],[8,74,4],[12,69,4]],[[0,74,6],[6,78,2],[8,83,8]],[[0,81,2],[2,79,2],[4,78,2],[6,79,2],[8,74,8]],[[0,76,6],[6,78,2],[8,81,8]],
      [[0,83,3],[3,81,3],[6,78,2],[8,74,4],[12,78,4]],[[0,79,3],[3,78,3],[6,74,2],[8,71,4],[12,74,4]],[[0,76,2],[2,79,2],[4,83,4],[8,81,2],[10,79,2],[12,78,4]],[[0,76,8],[8,81,4],[12,79,4]]]],
    night:['Dm C B A7 Dm Gm A7 Dm',[[[0,69,2],[2,74,2],[4,77,3],[7,76,1],[8,74,2],[10,76,2],[12,77,4]],[[0,76,3],[3,74,1],[4,72,4],[8,67,2],[10,72,2],[12,76,4]],[[0,74,2],[2,77,2],[4,82,4],[8,81,2],[10,79,2],[12,77,4]],[[0,76,2],[2,77,1],[3,76,1],[4,73,4],[8,76,2],[10,79,2],[12,76,4]],
      [[0,81,3],[3,77,3],[6,74,2],[8,77,2],[10,81,2],[12,86,4]],[[0,82,3],[3,79,3],[6,74,2],[8,79,2],[10,82,2],[12,81,2],[14,79,2]],[[0,81,1],[1,79,1],[2,77,1],[3,76,1],[4,79,2],[6,76,2],[8,73,2],[10,76,2],[12,73,2],[14,69,2]],[[0,74,6],[6,69,2],[8,74,8]]]],
    ride:['Dm F C G2 Dm B C A7',[[[0,74,2],[3,74,1],[4,77,2],[6,79,2],[8,81,4],[12,79,2],[14,77,2]],[[0,81,3],[3,77,3],[6,72,2],[8,77,4],[12,81,4]],[[0,79,2],[3,79,1],[4,76,2],[6,72,2],[8,76,4],[12,79,4]],[[0,71,2],[2,74,2],[4,79,4],[8,83,2],[10,81,2],[12,79,4]],
      [[0,86,4],[4,84,2],[6,81,2],[8,77,2],[10,79,2],[12,81,4]],[[0,82,4],[4,81,2],[6,77,2],[8,74,4],[12,77,4]],[[0,79,1],[1,81,1],[2,79,1],[3,77,1],[4,76,2],[6,72,2],[8,76,2],[10,79,2],[12,84,4]],[[0,81,6],[6,79,2],[8,76,4],[12,73,4]]]]};
  for(const v of Object.values(TUNES))v[0]=v[0].split(' ');
  // tune · drums (1 easy, 2 full, 3 four on the floor, 4 driving, 5 with breaks and rolls) · who plays the tune, the second one sings along below · how the others go with it
  const SONGS=[[['alm',1,['harp'],'harp'],['call',2,['horn','harp'],'harp'],['polka',2,['reed'],'polka'],['alm',2,['clarinet','reed'],'polka'],['polka',3,['reed','clarinet'],'polka']],
    [['snow',2,['harp'],'harp'],['call',3,['horn','clarinet'],'polka'],['snow',3,['clarinet','harp'],'harp'],['polka',3,['reed'],'polka'],['call',4,['reed','horn'],'polka']],
    [['night',3,['guitar'],'rumba'],['ride',4,['reed'],'rumba'],['night',4,['clarinet','guitar'],'rumba'],['ride',5,['guitar','reed'],'rumba'],['night',5,['reed','clarinet'],'rumba']]];
  const minor=()=>level>1,partOf=bar=>SONGS[level][Math.max(0,Math.min(4,Math.floor(bar/8)))];
  const DARK=[['Dm','Dm','B','C'],['Dm','Gm','Dm','B'],['Dm','C','B','A7']]; // MasterRush: two bars each
  const chordOf=bar=>{const [r,n]=level>2?CH[DARK[level-3][((bar>>1)%4+4)%4]]:CH[TUNES[partOf(bar)[0]][0][((bar%8)+8)%8]];return[r+key,n.map(m=>m+key)]};
  // the second voice: the next note of the chord below, or a third in the scale
  const SCALE=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10]];
  function below(m,notes){for(const d of [3,4,5])if(notes.some(n=>(n-m+d)%12===0)&&notes.some(n=>(n-m)%12===0))return m-d;return SCALE[minor()?1:0].includes(((m-key-3-62)%12+12)%12)?m-3:m-4}
  const PLAY={harp:(B,m,t,d,v)=>pluck(B,'harp',m,t,{vol:.46*v,dur:Math.max(.7,d),verb:.35,echo:.14}),
    guitar:(B,m,t,d,v)=>pluck(B,'guitar',m-12,t,{vol:.56*v,dur:Math.max(.25,d),verb:.2,echo:.12}),
    reed:(B,m,t,d,v)=>blow(B,'reed',m,t,d*.86,{vol:.058*v,det:[-8,0,9],cut:4600,verb:.16,echo:.1,lift:d>.2?1:0}),
    clarinet:(B,m,t,d,v)=>blow(B,'clarinet',m,t,d*.92,{vol:.1*v,att:.03,cut:4200,vib:12,verb:.28,echo:.16,lift:1}),
    horn:(B,m,t,d,v)=>blow(B,'horn',m-12,t,d*.94,{vol:.13*v,det:[-4,4],att:.04,cut:2300,vib:14,verb:.34,echo:.2,lift:1})};
  // ---- the menu: a light pop loop, 32 bars, with room to breathe. The hook only comes in every other part.
  const POP='D A Hm G D A G G Em G D A Em G A A'.split(' '),HOOK=[[[0,74,3],[3,78,3],[6,81,4],[10,78,4]],[[0,76,6],[6,73,4],[10,76,4]],[[0,74,3],[3,78,3],[6,83,4],[10,81,4]],[[0,79,4],[4,78,4],[8,74,6]]];
  function pop(B,n,t){
    const bar=Math.floor(n/16)%32,s=n%16,part=bar>>3,[root,notes]=CH[POP[bar%16]],low=root<36?root+12:root,air=bar<2||bar===16||bar===17,last=bar%8===7;if(s%2)t+=S16*.06;
    if(s===0){for(const m of notes.slice(0,3))osc(B,hz(m),t,SPB*4.1,{type:'sawtooth',vol:.013,cut:760,cutTo:420,det:[-7,7],att:.35,verb:.3});osc(B,hz(notes[2]+12),t,SPB*4,{type:'sine',vol:.012,att:.6,verb:.4})}
    if(!air&&s%4===0){osc(B,118,t,.22,{to:44,vol:.3,att:.003});hiss(B,t,.012,{f:3400,vol:.018})}
    if(!air&&(s===4||s===12))for(const d of [0,.011,.024])hiss(B,t+d,d>.02?.12:.02,{f:1700,type:'bandpass',q:.9,vol:.05,verb:.2});
    if(bar>1&&s%4===2)hiss(B,t,.045,{f:8200,vol:.024});if(part&&s%2)hiss(B,t,.018,{f:9500,vol:.007});
    if(!air&&[0,3,6,10,14].includes(s))osc(B,hz(low),t,S16*(s?1.7:2.6),{type:'triangle',vol:.19,cut:520,cutTo:240,att:.006});
    const k={0:0,3:2,6:1,8:3,11:2,14:1}[s];if(k!==undefined)osc(B,hz(notes[k]+12),t,.24,{type:'triangle',vol:.036,cut:2600,cutTo:700,echo:.22,verb:.16});
    if(part%2)for(const [at,m,len] of HOOK[bar%4])if(at===s&&!(last&&at>7))osc(B,hz(m),t,len*S16*.95,{type:'triangle',vol:.045,cut:2400,vib:9,att:.014,verb:.28,echo:.2});
    if(last&&s>11)hiss(B,t,.05,{f:2100,type:'bandpass',q:.8,vol:.018+.008*(s-12)})}

  // ---- the beat that grows: it starts with a tap of the foot and is a whole dance floor at the end of the level. e: 0 to 1
  function drive(B,bar,s,t,e,low){
    if(bar>1&&s%4===0){osc(B,132+20*e,t,.24+.08*e,{to:42,vol:.12+.5*e,att:.002});hiss(B,t,.014,{f:3200,vol:.03+.09*e})}
    if(e>.12&&(s===4||s===12))for(const d of [0,.012,.025])hiss(B,t+d,d>.02?.13:.02,{f:1800,type:'bandpass',q:.8,vol:.03+.19*e,verb:.18});
    if(e>.08&&s%4===2)hiss(B,t,e>.5?.11:.05,{f:7400,vol:.02+.15*e});
    if(e>.3&&s%2)hiss(B,t,.026,{f:8800,vol:.01+.07*e});
    if(e>.2&&s%4===2)osc(B,hz(low),t,S16*1.7,{type:'sawtooth',vol:.04+.24*e,cut:240+320*e,cutTo:120,att:.006});
    if(e>.45&&[3,6,11,14].includes(s))osc(B,s%4===3?210:165,t,.12,{to:95,vol:.05+.07*e});
    if(e>.7&&s%4===0)hiss(B,t,.32,{f:6200,vol:.02+.05*e});
    if(bar%8===7&&s>7&&e>.1)hiss(B,t,.05,{f:1900+90*s,type:'bandpass',q:.8,vol:(.02+.09*e)*(s-6)/9})}
  // ---- the boss: a drone, a riff that rubs against the key and drums of war. It is gone the moment he is beaten.
  function menace(B,bar,s,t,root){
    const r=root>36?root-12:root;if(s===0)osc(B,hz(r),t,SPB*4,{type:'sawtooth',vol:.2,cut:260,cutTo:130,det:[-15,0,15],att:.06});
    const q={0:0,3:0,6:1,8:0,11:0,14:bar%2?-2:3}[s];if(q!==undefined)osc(B,hz(r+12+q),t,S16*1.7,{type:'sawtooth',vol:.18,cut:900,cutTo:200,q:4,det:[-9,9],att:.004});
    if([0,3,6,10,12,14,15].includes(s)){osc(B,s%4?98:120,t,.26,{to:38,vol:s%4?.26:.4,att:.002});hiss(B,t,.07,{f:900,type:'lowpass',vol:.24})}
    if(s===0&&bar%2===0)[18,19].forEach(k=>osc(B,hz(r+24+k),t,SPB*7,{type:'sine',vol:.011,att:1.6,vib:16,verb:.6}))}
  // ---- MasterRush: hard kick, rolling bass, a line that bites. Folk music has stayed at home, only a yodel comes over from the other side of the valley.
  const ACID=[[0,,12,0,3,,0,10,0,12,,7,0,3,,-2],[0,0,,12,,1,0,,7,0,,12,10,,3,0],[0,12,0,,15,0,12,,0,10,,12,0,3,7,12]];
  function techno(B,bar,s,t){
    const v=level-3,[root,notes]=chordOf(bar),low=root>38?root-12:root,e=Math.min(1,.12+.88*bar/38),end=bar%8===7,gap=bar%16===15&&s>7;
    if(bar>=40){if(s===0){osc(B,hz(low),t,2.6,{type:'sawtooth',vol:.26,to:hz(low)/2,cut:900,cutTo:60,det:[-12,12],verb:.5});notes.forEach(m=>osc(B,hz(m),t,1.6,{type:'sawtooth',vol:.035,cut:2600,cutTo:200,det:[-8,8],verb:.6,echo:.4}));hiss(B,t,1.6,{f:5000,to:200,type:'lowpass',vol:.16,verb:.5})}return}
    if(s%4===0&&!gap){osc(B,175,t,.3,{to:41,vol:.4+.34*e,att:.0015});osc(B,82,t,.1,{type:'square',to:41,vol:.08+.14*e,cut:700});hiss(B,t,.016,{f:2800,vol:.12+.2*e})}
    if(s%4&&!gap)osc(B,hz(low+(bar%4===3&&s>11?3:0)),t,S16*.92,{type:'sawtooth',vol:.1+.15*e,cut:190+480*e,cutTo:90,att:.004,det:[-5,5]});
    const a=ACID[v][s],w=.5+.5*Math.sin(bar*.55+s*.04+v);if(bar>3&&a!==undefined)osc(B,hz(low+24+a),t,S16*(s%3?.8:1.5),{type:'sawtooth',vol:.024+.06*e,cut:600+4200*w*e,cutTo:300,q:9,echo:.12,verb:.06});
    if(bar>1&&s%4===2)hiss(B,t,.1,{f:7000,vol:.09+.17*e});if(bar>7&&s%2)hiss(B,t,.026,{f:8800,vol:.04+.08*e});
    if(bar>3&&(s===4||s===12))for(const d of [0,.01,.022])hiss(B,t+d,d>.02?.16:.02,{f:1700,type:'bandpass',q:.7,vol:.16+.22*e,verb:.28});
    if(bar>7&&bar%8<6&&[3,6,11].includes(s))notes.slice(0,3).forEach(m=>osc(B,hz(m),t,.13,{type:'sawtooth',vol:.017+.012*e,cut:1700+900*e,cutTo:500,det:[-9,9],verb:.34,echo:.26}));
    if((bar>>3)%2&&s%2===0)osc(B,hz(notes[[0,2,1,3,2,1,3,2][s/2]]+24),t,.16,{type:'square',vol:.011+.01*e,cut:3200,echo:.34,verb:.3});
    if(bar>23&&s%4===0)hiss(B,t,.3,{f:6000,vol:.07*e});
    if(end){if(s===0)hiss(B,t,SPB*4,{f:240,to:7200,type:'bandpass',q:1.2,vol:.075,rise:true,verb:.3});if(s>7)hiss(B,t,.05,{f:1500+130*s,type:'bandpass',q:.8,vol:.035+.014*(s-7)})}
    if(s===0&&bar%16===8)sing(B,t,call(bar%5),.9,.9,.05);
    if(boost&&s%2===0)bell(B,hz(notes[s/2%4]+24),t,.4,{vol:.03,echo:.3,verb:.35})}

  function slot(B,n,t){ // n: sixteenth since the start, may be negative while counting in
    const bar=Math.floor(n/16),s=((n%16)+16)%16,sw=s%2?S16*([.14,.1,.04][level]||0):0;t+=sw;
    if(n<0){if(s%4===0){if(level>2){osc(B,s===12?330:220,t,.1,{type:'square',vol:.09,cut:1400,verb:.4});osc(B,120,t,.2,{vol:.3,to:42})}else cow(B,t,s===12?740:560,.08);hiss(B,t,.04,{vol:.05})}return}
    if(s===0&&bar<40&&run?.B===B)run.g.gain.setTargetAtTime((.72+.34*bar/39)*(level>2?1.2:1),t,.5); // the whole band plays a little louder from bar to bar
    if(bar>=41)return;if(foe&&bar<40)menace(B,bar,s,t,chordOf(bar)[0]);if(level>2)return techno(B,bar,s,t);const [name,drums,lead,style]=partOf(bar),[root,notes]=chordOf(bar),low=root<33+key?root+12:root;
    if(bar>=40){if(s===0){pluck(B,'bass',low,t,{vol:.5,dur:1});[0,1,2,3,4,5,6,7].forEach(i=>pluck(B,'harp',notes[i%4]+12*(i>3?1:0)+(i>3?0:0),t+i*.055,{vol:.3,verb:.6,echo:.25}));notes.slice(1).forEach(m=>blow(B,'reed',m,t,2.2,{vol:.03,det:[-8,9],rel:.6,verb:.4}));cow(B,t+.5,560,.05)}return}
    drive(B,bar,s,t,bar/39,low);
    const fill=bar%8===7&&s>=12,hard=Math.max(0,drums-3);
    // drums: a round kick, brushes instead of a hard snare, spoons in between and the crack of a whip before a new part
    const kick=(v=.5)=>{osc(B,120+hard*14,t,.3,{to:43,vol:v+hard*.05,att:.003});hiss(B,t,.015,{f:3000,vol:.04+hard*.02})};
    if(drums===5?s%4===0||s===3||(bar%2?s===10:s===6)||s===14:drums===4?s%4===0||s===14:drums===3?s%4===0:drums===2?[0,8,14].includes(s):s===0||s===8)kick(s%4?.32:.46);
    if(s===4||s===12){hiss(B,t,.13,{f:2200,type:'bandpass',q:.7,vol:.12+hard*.03,verb:.3});osc(B,200,t,.08,{type:'triangle',vol:.05+hard*.01,to:150});if(hard)hiss(B,t+.012,.05,{f:2600,type:'bandpass',q:1.4,vol:.09})}
    if(drums>1&&(s===6||s===7||s===10||(bar%2&&s===15)))hiss(B,t,.022,{f:3300,type:'bandpass',q:7,vol:s===7?.16:.24});
    if(s%2===0)hiss(B,t,.03,{f:7800,vol:(s%4===2?.045:.022)+hard*.008});if(drums>2&&s%2)hiss(B,t,.02,{f:9000,vol:.012+hard*.01});
    if(fill&&drums>1)osc(B,[210,170,140,110][s-12],t,.2,{to:[130,105,85,65][s-12],vol:.18});if(bar%8===7&&drums>1&&(s===8||s===11||s===14))whip(B,t);
    if(s===0&&bar%8===0)cow(B,t,560,.05);
    // double bass: root and fifth in turns, in the dark level with a push
    const five=low-5<33?low+7:low-5,line=style==='rumba'?[[0,low],[3,low],[6,five],[8,low],[11,low+12],[14,five]]:style==='polka'?[[0,low],[4,five],[8,low],[12,bar%2?low+(minor()?3:4):five]]:[[0,low],[8,five],[14,low]];
    for(const [at,m] of line)if(at===s){pluck(B,'bass',m,t,{vol:.52+hard*.05,dur:style==='harp'?S16*6:S16*2.4,verb:.05});osc(B,hz(m),t,S16*2.6,{type:'triangle',vol:.11,cut:420,att:.008})}
    // the others: a rolling harp, the accordion between the beats, or a guitar that is struck
    if(style==='harp'&&s%2===0){const k=[0,1,2,3,4,3,2,1][s/2];pluck(B,'harp',(k>3?notes[1]+12:notes[k])+(name==='snow'&&s>7?12:0),t,{vol:.15,dur:.9,verb:.3,echo:.06})}
    if(style==='polka'){if(s%4===2)notes.slice(0,3).forEach(m=>blow(B,'reed',m,t,S16*1.05,{vol:.021+hard*.003,det:[-7,8],att:.01,cut:3000,verb:.08}));if(drums>2&&s%4===2)notes.forEach((m,i)=>pluck(B,'guitar',m,t+i*.007,{vol:.075,dur:S16*.9,verb:.06}))}
    if(style==='rumba'){const v={0:1,3:.7,6:.85,8:.5,10:.7,12:1,14:.75}[s];if(v){const up=s%4===2;[...notes,notes[1]+12].forEach((m,i,a)=>pluck(B,'guitar',m,t+(up?a.length-1-i:i)*.009,{vol:.095*v,dur:S16*(s%4===0?1.9:1.2),verb:.1}))}else if(s%2)hiss(B,t,.02,{f:1500,type:'bandpass',q:2,vol:.07}) // the hand on the wood
      if(s===0||s===8)notes.slice(1).forEach(m=>blow(B,'reed',m-12,t,S16*7,{vol:.011,det:[-6,7],att:.09,cut:1700,verb:.2}))}
    if(boost)pluck(B,'harp',[notes[0],notes[2],notes[1],notes[3]][s%4]+12+(s%8>3?12:0),t,{vol:.2,dur:.5,echo:.3,verb:.35}); // the rose: a glittering run on top
    // the tune
    for(const [at,m,len] of TUNES[name][1][bar%8])if(at===s)lead.forEach((who,i)=>PLAY[who](B,i?below(m+key,notes):m+key,t+i*.006,len*S16,i?.68:1));
    // the harp runs up before every new part
    if(bar%8===7&&s>=8&&style!=='rumba')pluck(B,'harp',62+key+[0,2,4,7,9,12,14,16][s-8],t,{vol:.16+.012*s,dur:.8,verb:.4});
    if(s===0&&bar%8===7)hiss(B,t,SPB*4,{f:300,to:6500,type:'bandpass',q:1.2,vol:.035+hard*.02,rise:true,verb:.3})}
  function start(from=0,lv=0,pace=1){ // from: beat to start at; four beats are counted in
    if(!audio())return null;stop(0);level=lv;SPB=60/BPMS[lv]/pace;S16=SPB/4;key=KEYS[lv];boost=foe=false;A.c.resume();const g=A.c.createGain();g.connect(A.music);const lp=A.c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(g);
    const B=bus(lp);run={B,g,lp,at:A.c.currentTime+.12,b0:from-4,rate:1,next:from*4-16};pump();timer=setInterval(pump,25);return run}
  // Behind the menu, the cards and the result: the pop loop, round and round. It simply goes on when one page follows another.
  const LOOP=32*16;
  function lounge(){
    if(run?.lounge||!start(4))return;run.lounge=true;run.lp.frequency.value=9000;const t=A.c.currentTime;
    for(const [g,v] of [[run.g,.66],[run.B.v,.6],[run.B.e,.6]]){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.2)}}
  const raw=()=>run.b0+(A.c.currentTime-run.at)*run.rate/SPB;
  // Slower or back to normal: the song and the way always share one clock.
  function tempo(rate){if(!run||run.rate===rate)return;const b=raw(),t=A.c.currentTime;run.b0=b;run.at=t;run.rate=rate;run.lp.frequency.cancelScheduledValues(t);run.lp.frequency.setTargetAtTime(rate<1?1500:18000,t,.12)}
  function pump(){if(!run)return;const c=A.c,when=n=>run.at+(n/4-run.b0)*SPB/run.rate;while(when(run.next)<c.currentTime+.16){const t=when(run.next);if(t>c.currentTime-.02)(run.lounge?pop:slot)(run.B,run.lounge?((run.next%LOOP)+LOOP)%LOOP:run.next,Math.max(t,c.currentTime));run.next++}}
  function stop(fall){clearInterval(timer);if(!run)return;const r=run,t=A.c.currentTime;run=null;boost=foe=false;
    if(fall){r.lp.frequency.cancelScheduledValues(t);r.lp.frequency.setValueAtTime(9000,t);r.lp.frequency.exponentialRampToValueAtTime(120,t+.7);r.g.gain.setTargetAtTime(0,t+.35,.18)}else r.g.gain.setTargetAtTime(0,t,.02);
    setTimeout(()=>{r.g.disconnect();r.B.v.disconnect();r.B.e.disconnect()},fall?1400:120)}
  // Beat of the song that is heard right now, or null without a running audio clock
  function beat(){if(!run||run.lounge||!A||A.c.state!=='running')return null;return raw()-Math.min(.2,A.c.outputLatency||A.c.baseLatency||0)*run.rate/SPB}
  const fx=fn=>(...a)=>{if(!A||!on('rushFx'))return;fn(fxBus(),A.c.currentTime,...a)};
  // The clown's cheers, sung with three gliding resonances like in Beat
  const V={a:[900,1500,3000],i:[330,2750,3450],u:[400,1350,2750],o:[540,980,2850],e:[580,2250,2950]},WORDS={2:[['a',.24,720,1050],['i',.2,1050,900]],3:[['a',.13,760,820],['a',.34,1120,860]],4:[['u',.08,740,760],['o',.16,900,1120],['i',.24,1120,820]],5:[['i',.09,780,820],['u',.09,860,900],['o',.36,1180,900]],6:[['a',.1,800,840],['o',.14,1080,1160],['i',.34,1250,880]],7:[['a',.13,840,900],['i',.1,940,980],['o',.4,1300,1000]],8:[['a',.2,860,980],['a',.3,1240,1420],['i',.3,1420,960]],oh:[['o',.16,700,640],['o',.3,620,330]]};
  const cheer=fx((B,t,w)=>WORDS[w]&&sing(B,t,WORDS[w],.3,.1));
  // Now and then he yodels instead: the voice jumps between chest and head, and the mountains answer.
  // Steps above a low D; in a dark song the third is a small one. With two voices the second sings below, as at home on the bench in front of the house.
  const YODEL=[[['o',.15,0],['o',.12,4],['i',.24,12],['o',.1,7],['i',.24,16],['o',.1,7],['i',.5,12]],[['o',.2,7],['i',.3,16],['o',.1,7],['i',.16,12],['o',.1,4],['o',.12,7],['i',.5,12]],[['u',.12,12,14],['i',.36,19,21],['u',.32,19,7]],
    [['o',.1,7],['o',.1,7],['a',.12,4],['i',.18,16],['o',.1,7],['i',.18,16],['i',.22,19],['o',.1,12],['i',.5,16]],[['o',.32,0],['i',.5,16],['o',.16,7],['i',.26,19],['o',.12,7],['i',.62,12]]];
  const yodel=fx((B,t,k=0,two=false)=>{const f=(q,d)=>293.66*Math.pow(2,(q-d-(minor()&&q%12===4?1:0)+key)/12),part=d=>YODEL[k].map(([v,l,a,b])=>[v,l,f(a,d),b===undefined?f(a,d)*1.004:f(b,d)]);
    sing(B,t,part(0),.7,.75);if(two){const low={0:5,4:4,7:3,12:5,14:2,16:4,19:3,21:5},w=YODEL[k].map(([v,l,a,b])=>{const c=f(a-low[a],0);return[v,l,c,b===undefined?c*1.004:f(b-low[b],0)]});sing(B,t+.025,w,.7,.6,.06)}});
  const call=k=>YODEL[k].map(([v,l,a,b])=>[v,l,293.66*Math.pow(2,(a-(a%12===4?1:0)+key)/12),293.66*Math.pow(2,((b??a)-((b??a)%12===4?1:0)+key)/12)*1.003]);
  function sing(B,t,word,verb,echo,vol=.085){const c=A.c,o=c.createOscillator(),g=c.createGain();o.type='sawtooth';const F=[[5,3],[8,2.2],[9,1.3]].map(([q,a])=>{const b=c.createBiquadFilter(),k=c.createGain();b.type='bandpass';b.Q.value=q;k.gain.value=a;o.connect(b).connect(k).connect(g);return b.frequency});
    g.gain.setValueAtTime(.0001,t);const t0=t;for(const [v,d,f0,f1] of word){g.gain.setTargetAtTime(vol,t,.012);F.forEach((p,j)=>p.setTargetAtTime(V[v][j],t,.02));o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setTargetAtTime(.02,t+d-.025,.01);t+=d}g.gain.setTargetAtTime(.0001,t,.03);send(g,B,verb,echo);o.start(t0);o.stop(t+.3)}
  let step=0;
  const sfx={
    note:fx((B,t,bar,grade)=>{const n=chordOf(bar)[1],m=n[step++%4]+(grade>2?24:12);pluck(B,'harp',m,t,{vol:grade>1?.42:.3,dur:1,verb:.35,echo:.2});if(grade>2)bell(B,hz(m),t,.5,{ratio:3,index:1.6,vol:.032,verb:.3})}),
    jump:fx((B,t,two)=>osc(B,two?330:240,t,.13,{type:'triangle',vol:.06,to:two?760:540})),land:fx((B,t)=>hiss(B,t,.05,{f:700,type:'lowpass',vol:.09})),
    mage:fx((B,t)=>{osc(B,1500,t,.26,{type:'sawtooth',vol:.055,to:220,cut:3200,q:5,echo:.25,det:[-9,9]});hiss(B,t,.2,{f:5200,to:900,type:'bandpass',q:2,vol:.1,verb:.2});osc(B,90,t+.03,.3,{vol:.16,to:42})}),
    clown:fx((B,t)=>{osc(B,300,t,.09,{type:'square',vol:.06,to:900,cut:2600});osc(B,900,t+.09,.14,{type:'square',vol:.05,to:320,cut:2600,echo:.2});osc(B,120,t+.05,.18,{vol:.2,to:50});[1568,2093,2637].forEach((f,i)=>bell(B,f,t+.08+i*.04,.25,{vol:.03}))}),
    // the heavier the weapon, the deeper the blow: a boom below, ringing steel above, at the end thunder that rolls away
    heft:fx((B,t,p)=>{osc(B,120-8*p,t,.2+.07*p,{vol:.09+.05*p,to:34,att:.002});if(p>1)hiss(B,t+.01,.12+.05*p,{f:2400+500*p,to:260,type:'bandpass',q:.8,vol:.05+.022*p,verb:.12*p});for(let i=0;i<p;i++)bell(B,293.7*[1,1.5,2,2.67,4][i],t+.015*i,.3+.12*p,{ratio:1.41,index:1.6,vol:.028,verb:.3,echo:.06*p});if(p>3)osc(B,62,t+.05,.7,{type:'sawtooth',vol:.09,to:30,cut:260,det:[-12,12],verb:.4})}),
    // a new level: three blows on the anvil, then a fanfare that climbs one step higher every time
    forge:fx((B,t,p)=>{for(let i=0;i<3;i++){const a=t+i*.13;hiss(B,a,.09,{f:4200,to:1400,type:'bandpass',q:1.2,vol:.16+.03*i,verb:.4});for(const f of [1174.7,1865,2794])bell(B,f*(1+i*.06),a,.4,{ratio:1.41,index:2,vol:.035,verb:.4});osc(B,150,a,.16,{vol:.2,to:50,att:.002})}
      const up=Math.pow(2,(p-1)*2/12);[293.7,440,587.3,740,880,1174.7].slice(0,3+Math.min(3,p)).forEach((f,i)=>{osc(B,f*up,t+.42+i*.08,.55+.08*p,{type:'sawtooth',vol:.045,cut:3000+400*p,cutTo:700,det:[-8,8],verb:.35,echo:.25});bell(B,f*up*2,t+.42+i*.08,1.1,{vol:.04,verb:.5})});osc(B,73.4*up,t+.42,1.1+.12*p,{type:'sawtooth',vol:.16,to:36,cut:600,cutTo:90,det:[-7,7]})}),
    // the boss: a horn from the depths and a laugh, a short sting for every hit, and thunder with bells when he is beaten
    boss:fx((B,t)=>{for(const [f,a,d] of [[73.4,0,1.1],[69.3,.5,1.5]])osc(B,f,t+a,d,{type:'sawtooth',vol:.17,cut:700,cutTo:160,det:[-14,0,14],verb:.5});hiss(B,t,1.6,{f:200,to:60,type:'lowpass',vol:.2,verb:.5});[392,330,277].forEach((f,i)=>osc(B,f,t+1+i*.14,.13,{type:'square',vol:.05,to:f*.7,cut:1500,verb:.5}))}),
    sting:fx((B,t,k)=>{osc(B,200+240*(1-k),t,.09,{type:'square',vol:.045,to:90,cut:1800});hiss(B,t,.05,{f:2600,to:700,type:'bandpass',vol:.07})}),
    beaten:fx((B,t)=>{osc(B,220,t,1.4,{type:'sawtooth',vol:.14,to:30,cut:1600,cutTo:80,det:[-12,12],verb:.6});hiss(B,t,1.1,{f:3000,to:120,type:'lowpass',vol:.24,verb:.5});[587.3,740,880,1174.7,1480,1760].forEach((f,i)=>bell(B,f,t+.2+i*.09,1.4,{vol:.06,verb:.6,echo:.4}))}),
    flee:fx((B,t)=>[392,370,349,330].forEach((f,i)=>osc(B,f,t+i*.13,.12,{type:'square',vol:.055,to:f*.72,cut:1500,verb:.5}))),
    coin:fx((B,t)=>[1174.7,1568,2349,3136].forEach((f,i)=>bell(B,f,t+i*.05,.7,{ratio:2,index:1,vol:.05,verb:.4,echo:.2}))),
    ghost:fx((B,t)=>{osc(B,880,t,.8,{type:'sine',vol:.08,to:1760,vib:40,verb:.7,echo:.5});osc(B,660,t+.12,.8,{type:'triangle',vol:.05,to:1320,vib:40,verb:.7,echo:.5})}),
    bark:fx((B,t,hi)=>{for(const d of [0,.17]){osc(B,hi?430:350,t+d,.1,{type:'sawtooth',vol:.13,to:hi?210:170,cut:1500,q:4,att:.004});hiss(B,t+d,.06,{f:1200,type:'bandpass',q:1,vol:.08})}}),
    eagle:fx((B,t)=>{osc(B,2300,t,.32,{type:'sawtooth',vol:.028,to:1500,cut:4200,q:3,verb:.4,echo:.2});osc(B,2500,t+.36,.2,{type:'sawtooth',vol:.02,to:1700,cut:4200,verb:.4})}),
    lantern:fx((B,t)=>{[587.3,880,1174.7,1760].forEach((f,i)=>bell(B,f,t+i*.07,1.5,{ratio:1.5,index:1,vol:.05,verb:.6,echo:.2}));hiss(B,t,.7,{f:400,to:5200,type:'bandpass',q:1,vol:.05,rise:true,verb:.3})}),
    save:fx((B,t)=>{[392,587.3,784,1174.7,1568].forEach((f,i)=>bell(B,f,t+i*.06,1.2,{vol:.06,verb:.5}));hiss(B,t,.6,{f:600,to:6000,type:'bandpass',q:1,vol:.12,verb:.3})}),
    clear:fx((B,t)=>{osc(B,70,t,1.3,{type:'sawtooth',vol:.26,to:28,cut:420,det:[-9,9]});for(let i=0;i<6;i++)hiss(B,t+i*.08,.4,{f:900+Math.random()*2200,to:200,type:'bandpass',q:.8,vol:.15,verb:.4})}),
    slow:fx((B,t)=>{osc(B,880,t,1.1,{type:'triangle',vol:.1,to:110,cut:2000,echo:.4,verb:.4});for(let i=0;i<5;i++)bell(B,1760/(1+i*.25),t+i*(.09+i*.03),.3,{ratio:1,index:.5,vol:.05,verb:.3})}),
    fast:fx((B,t)=>osc(B,140,t,.45,{type:'triangle',vol:.09,to:880,cut:2600})),
    rose:fx((B,t)=>{[587.3,740,880,1174.7,1480,1760,2349].forEach((f,i)=>bell(B,f,t+i*.07,1.8,{vol:.07,verb:.6,echo:.3}));hiss(B,t,1,{f:300,to:8000,type:'bandpass',q:1.2,vol:.13,rise:true,verb:.4})}),
    card:fx((B,t)=>{hiss(B,t,.04,{f:3500,type:'bandpass',vol:.07});pluck(B,'harp',74+key+[0,4,7,12][step++%4],t,{vol:.24,dur:.4,verb:.25})}),
    barbarian:fx((B,t)=>{hiss(B,t,.16,{f:600,to:2600,type:'bandpass',q:1.6,vol:.16});osc(B,150,t,.18,{type:'square',vol:.05,to:60,cut:900})}),
    hunter:fx((B,t)=>{osc(B,520,t,.09,{type:'square',vol:.05,to:180,cut:2600});hiss(B,t+.01,.11,{f:3000,to:7500,type:'bandpass',q:2,vol:.12})}),
    smash:fx((B,t)=>{hiss(B,t,.2,{f:2600,to:500,type:'bandpass',q:.8,vol:.17,verb:.25});osc(B,130,t,.16,{vol:.2,to:48});[2349,3136,3729].forEach((f,i)=>bell(B,f,t+i*.02,.16,{vol:.02,ratio:1.4}))}),
    // edelweiss: a small harp string and a glass bell, one step higher every time
    shard:fx((B,t,k)=>{const m=74+key+[0,minor()?3:2,minor()?5:4,7,minor()?10:9,12][k%6];pluck(B,'harp',m+12,t,{vol:.2,dur:.5,verb:.25});bell(B,hz(m+24),t,.24,{ratio:2,index:.8,vol:.034,verb:.22})}),
    // a treat: a bite and two happy tones; an obstacle: wood and stone that give way
    munch:fx((B,t,k)=>{for(const d of [0,.075,.14])hiss(B,t+d,.045,{f:1500+260*(k%4),type:'bandpass',q:1.4,vol:.13});[0,7].forEach((a,i)=>osc(B,hz(74+key+a+k%3*2),t+.05+i*.08,.16,{type:'triangle',vol:.06,cut:2600,verb:.2}))}),
    knock:fx((B,t,k)=>{osc(B,190+30*(k%3),t,.09,{type:'triangle',vol:.11,to:85});hiss(B,t,.06,{f:1100+300*(k%3),type:'bandpass',q:1.2,vol:.1,verb:.15})}),
    up:fx((B,t,m)=>[0,minor()?3:4,7,12,minor()?15:16].slice(0,3+(m>4)*2).forEach((k,i)=>pluck(B,'harp',74+key+k,t+i*.05,{vol:.42,dur:.8,verb:.35,echo:.25}))),
    shield:fx((B,t)=>[523.3,784,1046.5,1568].forEach((f,i)=>bell(B,f,t+i*.05,.9,{ratio:1.5,index:1.2,vol:.05,verb:.5}))),
    crack:fx((B,t)=>{hiss(B,t,.5,{f:5200,to:900,type:'bandpass',q:1,vol:.22,verb:.4});[1865,1480,1109].forEach((f,i)=>bell(B,f,t+i*.05,.4,{ratio:1.4,index:3,vol:.05}))}),
    over:fx((B,t)=>{hiss(B,t,.6,{f:300,to:7000,type:'bandpass',q:1.4,vol:.13,verb:.3});[293.7,440,587.3,880,1174.7].forEach((f,i)=>osc(B,f,t+i*.05,.7,{type:'sawtooth',vol:.028,cut:3500,cutTo:600,det:[-8,8],echo:.2}))}),
    die:fx((B,t)=>{osc(B,220,t,.7,{type:'sawtooth',vol:.12,to:38,cut:1400,cutTo:120});hiss(B,t,.6,{f:3000,to:200,type:'bandpass',q:.8,vol:.2,verb:.4})}),
    win:fx((B,t)=>{const q=minor()?3:4;[0,q,7,12,12+q,19,24].forEach((k,i)=>{pluck(B,'harp',62+key+k,t+i*.08,{vol:.45,dur:1.6,verb:.5,echo:.3});bell(B,hz(62+key+k),t+i*.08,1.4,{vol:.022,verb:.5})});[0,q,7].forEach(k=>blow(B,'horn',62+key+k,t+.56,1.1,{vol:.07,det:[-4,4],cut:2400,rel:.4,verb:.5}))}),
    whoosh:fx((B,t)=>{hiss(B,t,.34,{f:500,to:5200,type:'bandpass',q:1.1,vol:.13,rise:true,verb:.2});osc(B,90,t+.32,.2,{vol:.2,to:45})}),
    stamp:fx((B,t)=>{osc(B,140,t,.3,{vol:.34,to:38,att:.002});hiss(B,t,.14,{f:1400,to:300,type:'bandpass',q:.7,vol:.2,verb:.35});bell(B,587.3,t+.03,1.2,{vol:.05,verb:.5})}),
    tally:fx((B,t,k)=>bell(B,587.3*Math.pow(2,Math.min(24,k)/12),t,.12,{ratio:1,index:.6,vol:.025})),
    paws:fx((B,t)=>{for(let i=0;i<9;i++){hiss(B,t+i*.082,.04,{f:500+i%2*220,type:'lowpass',vol:.1+i*.012});osc(B,95+i%2*20,t+i*.082,.05,{vol:.07,to:55})}}),
    tackle:fx((B,t)=>{osc(B,160,t,.28,{vol:.3,to:44,att:.002});hiss(B,t,.22,{f:900,to:200,type:'bandpass',q:.7,vol:.2,verb:.2});[1046.5,1318.5,1568].forEach((f,i)=>bell(B,f,t+.08+i*.05,.5,{vol:.035,verb:.3}))}),
    lick:fx((B,t)=>{for(const d of [0,.15,.3])osc(B,420,t+d,.09,{type:'triangle',vol:.05,to:860,cut:1800,q:5})}),
    giggle:fx((B,t)=>{for(let i=0;i<5;i++)sing(B,t+i*.13,[['i',.07,760-i*24,900-i*30]],.2,.05)}),
    growl:fx((B,t)=>{osc(B,82,t,.75,{type:'sawtooth',vol:.17,to:58,cut:520,q:4,det:[-16,0,13],vib:30,verb:.3});hiss(B,t,.7,{f:300,to:160,type:'lowpass',vol:.1})}),boo:fx((B,t)=>{osc(B,130,t,.35,{type:'sawtooth',vol:.16,to:70,cut:900,det:[-12,12],verb:.4});cow(B,t,420,.05)}),
    royal:fx((B,t)=>[[0,0],[7,.16],[12,.32],[16,.48],[12,.72],[19,.88]].forEach(([k,d])=>blow(B,'horn',62+key+k,t+d,.2+(k===19?.5:0),{vol:.06,det:[-4,4],cut:2600,rel:.15,verb:.5}))),
    ui:fx((B,t)=>cow(B,t,740,.045)),cow:fx((B,t,f=560)=>cow(B,t,f,.07)),whip:fx((B,t)=>whip(B,t,.2))};
  return{BPMS,audio,start,lounge,stop,beat,tempo,boost(v){boost=v},boss(v){foe=v},mix,on,store,sfx,cheer,yodel,at:()=>run&&A?.c.state==='running'?raw():null,pause:()=>A?.c.suspend(),resume:()=>A?.c.resume(),levels(){if(!A||!run)return null;A.look.getByteFrequencyData(A.bins);return A.bins},get ctx(){return A?.c}};
})();
