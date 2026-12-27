// All sound is made on the spot with Web Audio: an original, relaxed synth groove. No recording, nothing is loaded.
const SOUND=(()=>{
  const BPMS=[104,108,112],KEYS=[0,2,4]; // every level is a little faster and a whole tone higher
  let SPB=60/104,S16=SPB/4,key=0,level=0,boost=false;
  let A=null,run=null,timer=0;
  const store=(k,v)=>{try{if(v===undefined)return localStorage[k];localStorage[k]=v}catch{}};
  const on=k=>store(k)!=='off',hz=m=>440*Math.pow(2,(m-69)/12);
  function audio(){
    if(A)return A;let c;try{c=new AudioContext({latencyHint:'interactive'})}catch{return null}
    const comp=c.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;comp.connect(c.destination);
    const out=c.createGain();out.gain.value=.85;out.connect(comp);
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

  // ---- the songs: three levels of 40 bars, five parts of eight bars each. From level to level and part to part the drums get heavier.
  const CH={Dm:[38,[57,60,64,65]],Bb:[34,[57,58,62,65]],Gm:[31,[58,62,65,69]],Am:[33,[55,60,64,67]],C:[36,[55,60,62,64]],F:[41,[57,60,64,67]]};
  const PA=['Dm','Bb','Gm','Am'],PB=['Bb','C','Am','Dm'],PC=['F','C','Gm','Dm'],PD=['Dm','F','Gm','Bb'],PE=['Dm','C','Bb','Am'];
  const LEAD_A=[[[0,69,3],[3,72,3],[6,74,5],[12,72,2],[14,69,2]],[[0,70,6],[6,69,2],[8,65,6]],[[0,67,3],[3,70,3],[6,74,5],[12,77,4]],[[0,76,6],[6,74,2],[8,72,4],[12,69,4]]];
  const LEAD_B=[[[0,77,4],[4,76,2],[6,74,6],[12,72,4]],[[0,76,6],[6,79,2],[8,76,4],[12,74,4]],[[0,72,3],[3,74,3],[6,76,6],[14,72,2]],[[0,74,10],[12,69,2],[14,72,2]]];
  const LEAD_C=[[[0,81,3],[3,79,3],[6,77,2],[8,76,4],[12,72,4]],[[0,79,6],[8,76,3],[11,74,5]],[[0,74,3],[3,77,3],[6,82,6],[12,81,2],[14,77,2]],[[0,81,8],[8,77,2],[10,76,2],[12,74,4]]];
  const LEAD_D=[[[0,74,2],[2,77,2],[4,76,4],[8,74,2],[10,72,2],[12,69,4]],[[0,72,4],[4,69,2],[6,72,4],[10,77,6]],[[0,74,2],[2,77,2],[4,79,4],[8,77,2],[10,74,2],[12,70,4]],[[0,74,6],[6,72,2],[8,70,4],[12,77,4]]];
  const LEAD_E=[[[0,81,2],[3,81,2],[6,79,2],[8,77,3],[11,76,2],[13,74,3]],[[0,79,2],[3,79,2],[6,76,2],[8,72,6]],[[0,77,2],[3,77,2],[6,74,2],[8,70,3],[11,74,5]],[[0,76,4],[4,79,4],[8,76,2],[10,72,2],[12,69,4]]];
  // chords · tune · drums (1 easy, 2 full, 3 four on the floor, 4 driving, 5 with breaks and rolls) · runs
  const SONGS=[[[PA,LEAD_A,1,0],[PB,LEAD_B,2,0],[PC,LEAD_C,2,1],[PA,LEAD_A,2,1],[PC,LEAD_C,3,1]],
    [[PD,LEAD_D,2,0],[PB,LEAD_B,3,0],[PD,LEAD_D,3,1],[PC,LEAD_C,3,1],[PD,LEAD_D,4,1]],
    [[PE,LEAD_E,3,1],[PA,LEAD_C,4,0],[PE,LEAD_E,4,1],[PC,LEAD_C,5,1],[PE,LEAD_E,5,1]]];
  const partOf=bar=>SONGS[level][Math.max(0,Math.min(4,Math.floor(bar/8)))];
  const chordOf=bar=>{const [r,n]=CH[partOf(bar)[0][((bar%4)+4)%4]];return[r+key,n.map(m=>m+key)]};
  function slot(B,n,t){ // n: sixteenth since the start, may be negative while counting in
    const bar=Math.floor(n/16),s=((n%16)+16)%16,sw=s%2?S16*(level===2?.1:.16):0;t+=sw;
    if(n<0){if(s%4===0){bell(B,s===12?1174.7:880,t,.35,{ratio:1,index:.6,vol:.09});hiss(B,t,.04,{vol:.05})}return}
    if(bar>=41)return;const [,lead,drums,arp]=partOf(bar),[root,notes]=chordOf(bar);
    if(bar>=40){if(s===0){osc(B,hz(root),t,3,{type:'sawtooth',vol:.12,cut:900,cutTo:120,det:[-6,6]});notes.forEach((m,i)=>bell(B,hz(m+12),t+i*.07,2.6,{vol:.05,echo:.3,verb:.5}))}return}
    const fill=bar%8===7&&s>=12,hard=Math.max(0,drums-3);
    // drums
    const kick=(v=.5)=>{osc(B,120+hard*18,t,.34,{to:41,vol:v+hard*.06,att:.003});hiss(B,t,.015,{f:3000,vol:.05+hard*.02})};
    if(drums===5?s%4===0||s===3||(bar%2?s===10:s===6)||s===14:drums===4?s%4===0||s===14:drums===3?s%4===0:drums===2?[0,7,10].includes(s):s===0||s===8)kick(s%4?.36:.5);
    if(s===4||s===12){hiss(B,t,.16,{f:1800,type:'bandpass',q:.8,vol:.16+hard*.03,verb:.4});osc(B,190,t,.1,{type:'triangle',vol:.07,to:150});if(hard)for(const d of [.011,.023])hiss(B,t+d,.05,{f:2300,type:'bandpass',q:1.4,vol:.1})}
    if(drums===5&&(s===7||s===9||s===15))hiss(B,t,.05,{f:2100,type:'bandpass',q:1,vol:.05});
    if(s%2===0)hiss(B,t,s%8===6?.13:.03,{f:7800,vol:(s%4===2?.05:.028)+hard*.008});if(drums>1&&s%2)hiss(B,t,.02,{f:9000,vol:.013+hard*.012});
    if(fill&&drums>1){osc(B,[210,170,140,110][s-12],t,.2,{to:[130,105,85,65][s-12],vol:.22});hiss(B,t,.07,{f:1500,type:'bandpass',vol:.07})}
    // round, funky bass; in the driving parts it answers every kick
    const line=hard?[[0,0,1.4],[2,0,1.4],[3,12,1],[6,0,1.4],[7,7,1],[8,0,1.2],[10,12,1.4],[11,0,1],[14,10,1.4],[15,12,1]]:[[0,0,2.6],[3,0,1.6],[6,12,1.6],[8,0,1.6],[10,7,1],[11,10,1.6],[14,12,1.4]];
    for(const [at,iv,len] of line)if(at===s)osc(B,hz(root+iv+(root<33?12:0)),t,len*S16,{type:'sawtooth',vol:.15+hard*.015,cut:1300+hard*500,cutTo:190,q:6+hard,det:hard?[-9,0,9]:[-5,5]});
    // warm electric piano: long chord, then off-beat answers
    if(s===0||s===6||s===11)notes.forEach((m,i)=>osc(B,hz(m),t+i*.008,(s===0?5:2.2)*S16,{type:'triangle',vol:.034,cut:2400,cutTo:700,det:[-7,6],verb:.25,echo:s===11?.2:0}));
    if(arp&&s%2===0)osc(B,hz(notes[(s/2)%4]+12+(s>7?12:0)),t,.14,{type:'square',vol:.018,cut:2600,echo:.5,verb:.2});
    if(boost)osc(B,hz([notes[0],notes[2],notes[1],notes[3]][s%4]+24+(s%8>3?12:0)),t,.12,{type:'triangle',vol:.05,cut:6000,echo:.35,verb:.3}); // the rose: a glittering run on top
    // the tune (level one begins without it)
    if(lead&&!(level===0&&bar<4))for(const [at,m,len] of lead[bar%4])if(at===s)osc(B,hz(m+key),t,len*S16*1.05,{type:'square',vol:.042,cut:2300+hard*400,cutTo:1100,q:2,det:[-5,5],vib:9,att:.014,echo:.3,verb:.25});
    // a rising breath before every new part
    if(s===0&&bar%8===7)hiss(B,t,SPB*4,{f:300,to:6500,type:'bandpass',q:1.2,vol:.06+hard*.02,rise:true,verb:.3})}
  function start(from=0,lv=0,pace=1){ // from: beat to start at; four beats are counted in
    if(!audio())return null;stop(0);level=lv;SPB=60/BPMS[lv]/pace;S16=SPB/4;key=KEYS[lv];boost=false;A.c.resume();const g=A.c.createGain();g.connect(A.music);const lp=A.c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.connect(g);
    const B=bus(lp);run={B,g,lp,at:A.c.currentTime+.12,b0:from-4,rate:1,next:from*4-16};pump();timer=setInterval(pump,25);return run}
  // Behind the menu, the cards and the result: the first song, softer and rounder, round and round. It simply goes on when one page follows another.
  const LOOP=32*16;
  function lounge(){
    if(run?.lounge||!start(4))return;run.lounge=true;run.lp.frequency.value=2600;const t=A.c.currentTime;
    for(const [g,v] of [[run.g,.62],[run.B.v,.5],[run.B.e,.5]]){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.2)}}
  const raw=()=>run.b0+(A.c.currentTime-run.at)*run.rate/SPB;
  // Slower or back to normal: the song and the way always share one clock.
  function tempo(rate){if(!run||run.rate===rate)return;const b=raw(),t=A.c.currentTime;run.b0=b;run.at=t;run.rate=rate;run.lp.frequency.cancelScheduledValues(t);run.lp.frequency.setTargetAtTime(rate<1?1500:18000,t,.12)}
  function pump(){if(!run)return;const c=A.c,when=n=>run.at+(n/4-run.b0)*SPB/run.rate;while(when(run.next)<c.currentTime+.16){const t=when(run.next);if(t>c.currentTime-.02)slot(run.B,run.lounge?((run.next%LOOP)+LOOP)%LOOP:run.next,Math.max(t,c.currentTime));run.next++}}
  function stop(fall){clearInterval(timer);if(!run)return;const r=run,t=A.c.currentTime;run=null;boost=false;
    if(fall){r.lp.frequency.cancelScheduledValues(t);r.lp.frequency.setValueAtTime(9000,t);r.lp.frequency.exponentialRampToValueAtTime(120,t+.7);r.g.gain.setTargetAtTime(0,t+.35,.18)}else r.g.gain.setTargetAtTime(0,t,.02);
    setTimeout(()=>{r.g.disconnect();r.B.v.disconnect();r.B.e.disconnect()},fall?1400:120)}
  // Beat of the song that is heard right now, or null without a running audio clock
  function beat(){if(!run||run.lounge||!A||A.c.state!=='running')return null;return raw()-Math.min(.2,A.c.outputLatency||A.c.baseLatency||0)*run.rate/SPB}
  const fx=fn=>(...a)=>{if(!A||!on('rushFx'))return;fn(fxBus(),A.c.currentTime,...a)};
  // The clown's cheers, sung with three gliding resonances like in Beat
  const V={a:[900,1500,3000],i:[330,2750,3450],u:[400,1350,2750],o:[540,980,2850],e:[580,2250,2950]},WORDS={2:[['a',.24,720,1050],['i',.2,1050,900]],3:[['a',.13,760,820],['a',.34,1120,860]],4:[['u',.08,740,760],['o',.16,900,1120],['i',.24,1120,820]],5:[['i',.09,780,820],['u',.09,860,900],['o',.36,1180,900]],6:[['a',.1,800,840],['o',.14,1080,1160],['i',.34,1250,880]],7:[['a',.13,840,900],['i',.1,940,980],['o',.4,1300,1000]],8:[['a',.2,860,980],['a',.3,1240,1420],['i',.3,1420,960]],oh:[['o',.16,700,640],['o',.3,620,330]]};
  const cheer=fx((B,t,w)=>WORDS[w]&&sing(B,t,WORDS[w],.3,.1));
  // Now and then he yodels instead: the voice jumps between chest and head, and the mountains answer.
  const YODEL=[[['o',.15,349],['o',.13,440],['i',.22,698],['o',.11,523],['i',.2,880],['o',.11,523],['i',.5,698]],[['o',.2,523],['i',.3,880],['o',.1,523],['i',.14,698],['o',.1,440],['o',.12,523],['i',.5,698]],[['u',.12,523,560],['i',.34,1046,1175],['u',.3,1175,698]]];
  const yodel=fx((B,t,k=0)=>{const up=Math.pow(2,key/12);sing(B,t,YODEL[k].map(([v,d,a,b])=>[v,d,a*up,(b||a*1.004)*up]),.7,.75)});
  function sing(B,t,word,verb,echo){const c=A.c,o=c.createOscillator(),g=c.createGain();o.type='sawtooth';const F=[[5,3],[8,2.2],[9,1.3]].map(([q,a])=>{const b=c.createBiquadFilter(),k=c.createGain();b.type='bandpass';b.Q.value=q;k.gain.value=a;o.connect(b).connect(k).connect(g);return b.frequency});
    g.gain.setValueAtTime(.0001,t);const t0=t;for(const [v,d,f0,f1] of word){g.gain.setTargetAtTime(.085,t,.012);F.forEach((p,j)=>p.setTargetAtTime(V[v][j],t,.02));o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setTargetAtTime(.02,t+d-.025,.01);t+=d}g.gain.setTargetAtTime(.0001,t,.03);send(g,B,verb,echo);o.start(t0);o.stop(t+.3)}
  let step=0;
  const sfx={
    note:fx((B,t,bar,grade)=>{const n=chordOf(bar)[1],m=n[step++%4]+(grade>2?24:12);bell(B,hz(m),t,.6,{ratio:3,index:grade>2?2.2:1,vol:grade>1?.07:.045,verb:.3,echo:.2})}),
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
    card:fx((B,t)=>{hiss(B,t,.05,{f:3500,type:'bandpass',vol:.1});bell(B,880,t+.02,.2,{ratio:1,index:.4,vol:.03})}),
    barbarian:fx((B,t)=>{hiss(B,t,.16,{f:600,to:2600,type:'bandpass',q:1.6,vol:.16});osc(B,150,t,.18,{type:'square',vol:.05,to:60,cut:900})}),
    hunter:fx((B,t)=>{osc(B,520,t,.09,{type:'square',vol:.05,to:180,cut:2600});hiss(B,t+.01,.11,{f:3000,to:7500,type:'bandpass',q:2,vol:.12})}),
    smash:fx((B,t)=>{hiss(B,t,.2,{f:2600,to:500,type:'bandpass',q:.8,vol:.17,verb:.25});osc(B,130,t,.16,{vol:.2,to:48});[2349,3136,3729].forEach((f,i)=>bell(B,f,t+i*.02,.16,{vol:.02,ratio:1.4}))}),
    shard:fx((B,t,k)=>bell(B,1174.7*[1,1.189,1.335,1.498,1.782][k%5],t,.18,{ratio:2,index:.8,vol:.022,verb:.15})),
    up:fx((B,t,m)=>[0,3,5,7,10].slice(0,3+(m>4)*2).forEach((k,i)=>bell(B,587.3*Math.pow(2,k/12),t+i*.055,.6,{vol:.06,echo:.25}))),
    shield:fx((B,t)=>[523.3,784,1046.5,1568].forEach((f,i)=>bell(B,f,t+i*.05,.9,{ratio:1.5,index:1.2,vol:.05,verb:.5}))),
    crack:fx((B,t)=>{hiss(B,t,.5,{f:5200,to:900,type:'bandpass',q:1,vol:.22,verb:.4});[1865,1480,1109].forEach((f,i)=>bell(B,f,t+i*.05,.4,{ratio:1.4,index:3,vol:.05}))}),
    over:fx((B,t)=>{hiss(B,t,.6,{f:300,to:7000,type:'bandpass',q:1.4,vol:.13,verb:.3});[293.7,440,587.3,880,1174.7].forEach((f,i)=>osc(B,f,t+i*.05,.7,{type:'sawtooth',vol:.028,cut:3500,cutTo:600,det:[-8,8],echo:.2}))}),
    die:fx((B,t)=>{osc(B,220,t,.7,{type:'sawtooth',vol:.12,to:38,cut:1400,cutTo:120});hiss(B,t,.6,{f:3000,to:200,type:'bandpass',q:.8,vol:.2,verb:.4})}),
    win:fx((B,t)=>[62,65,69,74,77,81,86].forEach((m,i)=>bell(B,hz(m),t+i*.09,1.8,{vol:.055,verb:.5,echo:.3}))),
    whoosh:fx((B,t)=>{hiss(B,t,.34,{f:500,to:5200,type:'bandpass',q:1.1,vol:.13,rise:true,verb:.2});osc(B,90,t+.32,.2,{vol:.2,to:45})}),
    stamp:fx((B,t)=>{osc(B,140,t,.3,{vol:.34,to:38,att:.002});hiss(B,t,.14,{f:1400,to:300,type:'bandpass',q:.7,vol:.2,verb:.35});bell(B,587.3,t+.03,1.2,{vol:.05,verb:.5})}),
    tally:fx((B,t,k)=>bell(B,587.3*Math.pow(2,Math.min(24,k)/12),t,.12,{ratio:1,index:.6,vol:.025})),
    paws:fx((B,t)=>{for(let i=0;i<9;i++){hiss(B,t+i*.082,.04,{f:500+i%2*220,type:'lowpass',vol:.1+i*.012});osc(B,95+i%2*20,t+i*.082,.05,{vol:.07,to:55})}}),
    tackle:fx((B,t)=>{osc(B,160,t,.28,{vol:.3,to:44,att:.002});hiss(B,t,.22,{f:900,to:200,type:'bandpass',q:.7,vol:.2,verb:.2});[1046.5,1318.5,1568].forEach((f,i)=>bell(B,f,t+.08+i*.05,.5,{vol:.035,verb:.3}))}),
    lick:fx((B,t)=>{for(const d of [0,.15,.3])osc(B,420,t+d,.09,{type:'triangle',vol:.05,to:860,cut:1800,q:5})}),
    giggle:fx((B,t)=>{for(let i=0;i<5;i++)sing(B,t+i*.13,[['i',.07,760-i*24,900-i*30]],.2,.05)}),
    ui:fx((B,t)=>bell(B,1174.7,t,.14,{ratio:1,index:.5,vol:.035,verb:.1}))};
  return{BPMS,audio,start,lounge,stop,beat,tempo,boost(v){boost=v},mix,on,store,sfx,cheer,yodel,at:()=>run&&A?.c.state==='running'?raw():null,pause:()=>A?.c.suspend(),resume:()=>A?.c.resume(),levels(){if(!A||!run)return null;A.look.getByteFrequencyData(A.bins);return A.bins},get ctx(){return A?.c}};
})();
