// The SouthRush logo, drawn from numbers only: a shield, the Schlern with its two needles, the sun with the beat ring of the game, and an edelweiss.
// The letters are our own, no font is needed. One list of shapes serves the game (SVG and canvas), the icon and the print files.
window.LOGO=(()=>{
  const n=v=>+v.toFixed(1),poly=p=>'M'+p.map(q=>n(q[0])+' '+n(q[1])).join('L')+'Z';
  // letters on a field 8 wide and 10 high, corners cut like carved wood
  const A={S:[8,[[2,0],[8,0],[8,2.9],[3,2.9],[3,3.6],[6,3.6],[8,5.6],[8,8],[6,10],[0,10],[0,7.1],[5,7.1],[5,6.4],[2,6.4],[0,4.4],[0,2]]],
    O:[8,[[2,0],[6,0],[8,2],[8,8],[6,10],[2,10],[0,8],[0,2]],[[3,3.4],[3,6.6],[3.5,7.1],[4.5,7.1],[5,6.6],[5,3.4],[4.5,2.9],[3.5,2.9]]],
    U:[8,[[0,0],[3,0],[3,6.6],[3.5,7.1],[4.5,7.1],[5,6.6],[5,0],[8,0],[8,8],[6,10],[2,10],[0,8]]],
    T:[7.8,[[0,0],[7.8,0],[7.8,2.9],[5.4,2.9],[5.4,10],[2.4,10],[2.4,2.9],[0,2.9]]],
    H:[8,[[0,0],[3,0],[3,3.5],[5,3.5],[5,0],[8,0],[8,10],[5,10],[5,6.4],[3,6.4],[3,10],[0,10]]],
    R:[8.4,[[0,0],[6,0],[8,2],[8,4.9],[6.6,6.3],[8.4,10],[5.1,10],[3.7,7],[3,7],[3,10],[0,10]],[[3,2.8],[3,4.5],[4.6,4.5],[5,4.1],[5,3.2],[4.6,2.8]]]};
  const wide=t=>[...t].reduce((s,c)=>s+A[c][0]+.75,-.75);
  // a word as one path: x is its middle, leaning forward and rising a little
  function word(t,x,y,W,h,rise=-.06,lean=.17){const u=W/wide(t),v=h/10;let p=-W/2,d='';for(const c of t){for(const l of A[c].slice(1))d+=poly(l.map(([a,b])=>{const X=p+a*u+(5-b)*v*lean,Y=(b-5)*v;return [x+X,y+Y+X*rise]}));p+=(A[c][0]+.75)*u}return d}
  const shield=(g=0)=>{const l=120+g,r=880-g,t=66+g,q=960-g*1.25;return `M${l} ${t+22}Q310 ${t+18} 500 ${t-42}Q690 ${t+18} ${r} ${t+22}V${540}C${r} ${740-g*.3} ${690-g*.4} ${880-g*.8} 500 ${q}C${310+g*.4} ${880-g*.8} ${l} ${740-g*.3} ${l} 540Z`};
  // the Schlern: a long table and two needles, light from the left
  const ROCK={all:[[60,620],[60,500],[150,420],[196,330],[262,262],[330,250],[470,256],[566,248],[600,286],[618,400],[640,410],[662,250],[684,138],[700,122],[722,190],[742,330],[754,392],[776,300],[792,262],[812,330],[836,430],[940,500],[940,620]],
    lit:[[[150,420],[196,330],[262,262],[262,330],[230,420],[250,620],[120,620]],[[262,262],[330,250],[322,350],[344,440],[330,620],[290,620],[296,420],[262,330]],[[396,253],[424,254],[416,330],[436,400],[428,470],[440,620],[404,620],[412,440],[392,350]],[[486,255],[566,248],[548,330],[560,400],[566,620],[500,620],[516,430],[498,340]],[[662,250],[684,138],[700,122],[700,230],[690,330],[702,460],[690,620],[640,620],[640,410]],[[776,300],[792,262],[793,350],[786,440],[790,620],[752,620],[754,392]]]};
  // small places need a simpler mountain
  const PEAK={all:[[60,620],[60,500],[180,300],[250,240],[540,240],[596,420],[650,150],[690,90],[740,260],[800,440],[940,540],[940,620]],lit:[[[180,300],[250,240],[262,380],[240,620],[80,620],[80,470]],[[350,240],[450,240],[446,400],[470,620],[370,620],[380,400]],[[650,150],[690,90],[694,300],[680,620],[600,620],[596,420]]]};
  // edelweiss: eight pointed leaves, golden heart
  function flower(x,y,r,k=8,turn=0){let d='';for(let i=0;i<k;i++){const a=i*2*Math.PI/k+turn,R=r*(i%2?.84:1),P=(f,g)=>[x+Math.cos(a+g)*R*f,y+Math.sin(a+g)*R*f];d+=poly([P(.12,0),P(.55,-.3),P(.82,-.17),P(1,0),P(.82,.17),P(.55,.3)])}return d}
  const ring=(x,y,r)=>`M${n(x-r)} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
  const rays=(x,y,R,k=16)=>{let d='';for(let i=0;i<k;i++){const a=i*2*Math.PI/k,b=a+Math.PI/k;d+=poly([[x,y],[x+Math.cos(a)*R,y+Math.sin(a)*R],[x+Math.cos(b)*R,y+Math.sin(b)*R]])}return d};
  // colours running from top to bottom: y from, y to, stops
  const RUN={sky:[40,560,['#1d2c66',0],['#6a3f86',.5],['#ff9a5e',1]],gold:[30,960,['#ffe9a8',0],['#f0bd55',.45],['#b87a22',1]],
    lit:[120,600,['#ffd9a0',0],['#ff8f62',1]],dark:[120,600,['#8a4a86',0],['#41265f',1]],alm:[540,960,['#2f7a4f',0],['#12382d',1]],
    white:[400,640,['#ffffff',0],['#efe4cc',1]],rush:[560,810,['#ffe08a',0],['#f6b53c',.55],['#e07f1f',1]]};
  const INK='#11131c',CREAM='#fbf5e6';
  // full: emblem with name, mark: emblem with SR for small places, word: the name alone
  function bloom(put,ink,leaf,heart,under){const x=500,y=868,q=-Math.PI/2,a=flower(x,y,96,8,q),b=flower(x,y,70,8,q+Math.PI/8);put(a,ink,{s:ink,w:26});if(under!==undefined)put(a,under);else put(a,leaf);put(b,leaf);if(ink===1)put(ring(x,y,27),1);let d='';for(let i=0;i<6;i++){const g=i*Math.PI/3;d+=ring(n(x+Math.cos(g)*17),n(y+Math.sin(g)*17),7.500)}put(d+ring(x,y,7.500),heart)}
  function shapes(kind='full'){const o=[],put=(d,f,x={})=>o.push({d,f,...x});
    if(kind!=='word'){const mark=kind==='mark',tiny=kind==='tiny',S=shield(38);
      put(shield(-14),INK);put(shield(6),'gold');put(shield(32),INK);put(S,'sky');
      const R=tiny?PEAK:ROCK,[sx,sy,sr]=tiny?[430,240,180]:[430,246,112];put(rays(sx,sy,760),'#ffe6a8',{o:.15,clip:S});
      if(!tiny)put(ring(sx,sy,sr+36)+ring(sx,sy,sr+25),'#ffe9ad',{clip:S,beat:1});put(ring(sx,sy,sr),'#ffedb8',{clip:S});
      put(poly(R.all),'dark',{clip:S});for(const l of R.lit)put(poly(l),'lit',{clip:S});
      put('M80 560Q300 500 500 540T920 520V1000H80Z','alm',{clip:S});
      if(!mark&&!tiny)bloom(put,INK,CREAM,'#f0b63f','#cfd6c4');
      if(mark||tiny){const w=word('SR',500,665,tiny?660:590,tiny?330:290);put(w,INK,{s:INK,w:tiny?78:64});put(word('SR',500,679,tiny?660:590,tiny?330:290),'#8a4d14',{s:'#8a4d14',w:8});put(w,'rush2');return o}}
    const a=word('SOUTH',492,500,850,158),b=word('RUSH',506,696,850,206);
    put(a+b,INK,{s:INK,w:62});put(word('SOUTH',492,512,850,158),'#7d86a8',{s:'#7d86a8',w:5});put(word('RUSH',506,711,850,206),'#8a4d14',{s:'#8a4d14',w:5});put(a,'white');put(b,'rush');return o}
  RUN.rush2=[520,820,['#fff0bd',0],['#f8bd48',.5],['#e07f1f',1]];
  // one ink only: everything is either ink or left free
  function plain(kind='full'){const o=[],put=(d,f,x={})=>o.push({d,f,...x}),S=shield(34);
    if(kind!=='word'){put(shield(-14),1);put(shield(14),0);put(shield(30),1);const R=kind==='tiny'?PEAK:ROCK,[sx,sy,sr]=kind==='tiny'?[430,240,180]:[430,246,112];if(kind!=='tiny')put(ring(sx,sy,sr+37)+ring(sx,sy,sr+24),0,{clip:S});put(ring(sx,sy,sr),0,{clip:S});put(poly(R.all),1,{s:1,w:16,clip:S});for(const l of R.lit)put(poly(l),0,{clip:S});
      put('M80 560Q300 500 500 540T920 520V1000H80Z',1,{clip:S});
      if(kind==='full')bloom(put,1,0,0);else{const w=word('SR',500,665,kind==='tiny'?660:590,kind==='tiny'?330:290);put(w,1,{s:1,w:64});put(w,0);return o}}
    const a=word('SOUTH',492,500,850,158)+word('RUSH',506,696,850,206);if(kind==='word')put(a,1);else{put(a,1,{s:1,w:62});put(a,0)}return o}
  const BOX={full:[20,0,960,985],mark:[92,0,816,985],tiny:[92,0,816,985],word:[8,358,984,500]};
  let id=0;
  function svg(kind='full',{ink,paper,ns=''}={}){const u='sr'+ ++id,B=BOX[kind],L=ink?plain(kind):shapes(kind),clips=[],col=f=>ink?(paper?(f?ink:paper):(f?'#fff':'#000')):RUN[f]?`url(#${u}${f})`:f;
    const body=L.map(q=>{let c='';if(q.clip){let k=clips.indexOf(q.clip);if(k<0)k=clips.push(q.clip)-1;c=` clip-path="url(#${u}c${k})"`}return `<g${c}><path d="${q.d}" fill="${col(q.f)}" fill-rule="evenodd"${q.s!==undefined?` stroke="${col(q.s)}" stroke-width="${q.w}" stroke-linejoin="round"`:''}${q.o?` opacity="${q.o}"`:''}${q.beat?' class="beat"':''}/></g>`}).join('');
    const defs=(ink?'':Object.entries(RUN).map(([k,[a,b,...s]])=>`<linearGradient id="${u}${k}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}">${s.map(([c,p])=>`<stop offset="${p}" stop-color="${c}"/>`).join('')}</linearGradient>`).join(''))+clips.map((d,k)=>`<clipPath id="${u}c${k}"><path d="${d}"/></clipPath>`).join('');
    const free=ink&&!paper;return `<svg${ns?` xmlns="${ns}"`:''} viewBox="${B.join(' ')}" role="img" aria-label="SouthRush"><defs>${defs}${free?`<mask id="${u}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">${body}</mask>`:''}</defs>${free?`<rect width="1000" height="1000" fill="${ink}" mask="url(#${u}m)"/>`:body}</svg>`}
  // the same picture on a canvas, as wide as asked for
  function paint(q,kind,x,y,w){const B=BOX[kind],z=w/B[2],h=B[3]*z;q.save();q.translate(x,y);q.scale(z,z);q.translate(-B[0],-B[1]);q.lineJoin='round';for(const s of shapes(kind)){q.save();if(s.clip)q.clip(new Path2D(s.clip));const p=new Path2D(s.d);let f=s.f;if(RUN[f]){const [a,b,...t]=RUN[f],g=q.createLinearGradient(0,a,0,b);t.forEach(([c,k])=>g.addColorStop(k,c));f=g}if(s.o)q.globalAlpha*=s.o;if(s.s){q.strokeStyle=s.s;q.lineWidth=s.w;q.stroke(p)}q.fillStyle=f;q.fill(p,'evenodd');q.restore()}q.restore();return h}
  return {svg,paint,BOX,ratio:k=>BOX[k][3]/BOX[k][2]}})();
