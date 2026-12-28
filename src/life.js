// The living picture behind the way: animals and people of South Tyrol who pass by quietly, like in a hidden object book.
// Everything is drawn pixel by pixel while it moves. A scene knows two things: u, its way across the screen (0 comes in, 1 leaves), and t, the seconds.
const LIFE=(()=>{
  const U=2,HIGH=300,FLOOR=260,GAP=390,PAR=.15,PI=Math.PI,{sin,cos,abs,round,floor,min,max}=Math;let q=null,lamps=[],E={};
  const cl=(v,a=0,b=1)=>max(a,min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k)},wave=(t,a,b)=>ease((t-a)/(b-a));
  const R=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(round(x)*U,round(y)*U,w*U,h*U)};
  const limb=(x,y,a,len,w,c)=>{for(let i=0;i<len;i++)R(x+sin(a)*i,y+cos(a)*i,w,w>1?1+(abs(sin(a))>.6):1,c)}; // angle 0 hangs down, positive points forward
  const at=(x,y,dir,fn,rot=0,z=1)=>{q.save();q.translate(x,y);if(rot)q.rotate(rot);q.scale(dir*z,z);fn();q.restore()};
  const lamp=(x,y,c='#ffe2a0',r=26)=>{const m=q.getTransform();lamps.push([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,c,r])};
  const poly=(c,...p)=>{q.fillStyle=c;q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.fill()};
  const line=(c,w,...p)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()};
  const heart=(x,y,z=1,c='#ff6f91')=>{for(const [a,b,w] of [[-3,-2,2],[1,-2,2],[-4,-1,8],[-3,0,6],[-2,1,4],[-1,2,2]])q.fillStyle=c,q.fillRect(x+a*z,y+b*z,w*z,z+.5)};
  const note=(x,y,c='#fff3cf')=>{q.fillStyle=c;q.fillRect(x+4,y-10,2,11);q.fillRect(x,y-1,6,4);q.fillRect(x+4,y-10,6,3)};
  const rise=(t,n,fn)=>{for(let i=0;i<n;i++){const k=((t*.45+i/n)%1+1)%1;q.globalAlpha=sin(k*PI);fn(k,i);q.globalAlpha=1}};

  // ---------- four legs ----------
  const HORN={gams:[[1,-1,1,4],[0,-5,1,1],[3,-1,1,3]],ibex:[[1,-1,2,2],[0,-3,2,2],[-1,-5,2,2],[-3,-6,2,2],[-5,-7,3,2],[-7,-6,2,2],[-8,-5,1,2]],deer:[[0,-2,1,3],[-1,-5,1,3],[-2,-8,1,3],[-1,-9,1,1],[1,-4,1,1],[2,-5,1,2],[-3,-6,1,1],[-4,-7,1,2],[3,-2,1,2],[4,-5,1,3],[5,-7,1,2],[3,-7,1,2]]};
  const K={
    gams:{L:13,B:6,leg:7,neck:5,hw:5,hh:3,c:'#96693f',back:'#5c3d24',belly:'#b98c5c',dark:'#4a3020',far:'#3a2618',horn:'gams',hc:'#2a2018',face:'#f2e2c4'},
    ibex:{L:15,B:7,leg:6,neck:4,hw:5,hh:4,c:'#8d7965',back:'#6a5847',belly:'#b5a48e',dark:'#54463a',far:'#43382f',horn:'ibex',hc:'#5a4a38',beard:1},
    deer:{L:15,B:7,leg:9,neck:6,hw:5,hh:3,c:'#a5673a',back:'#7e4a28',belly:'#d1a070',dark:'#7e4a28',far:'#5e3820',horn:'deer',hc:'#e6d2ac',tail:'#f5e8d0'},
    hind:{L:14,B:6,leg:8,neck:6,hw:5,hh:3,c:'#b0744a',back:'#8a5634',belly:'#dcb184',dark:'#8a5634',far:'#6a4228',tail:'#f5e8d0'},
    bear:{L:19,B:11,leg:5,neck:3,hw:7,hh:7,lw:4,c:'#7a4d2c',back:'#925f38',belly:'#5f3a20',dark:'#5f3a20',far:'#472a16',ear:2,snout:'#c69a6c',low:3},
    boar:{L:16,B:9,leg:4,neck:2,hw:7,hh:5,c:'#5a4a40',back:'#372c26',belly:'#6d5b4e',dark:'#372c26',far:'#2a211c',snout:'#a88a7a',low:4,bristle:1,tusk:1},
    piglet:{L:8,B:4,leg:3,neck:1,hw:4,hh:3,lw:1,c:'#b98452',back:'#f0d6a4',belly:'#c9986a',dark:'#8a5c36',far:'#6b4628',low:2,snout:'#d8a88c'},
    badger:{L:14,B:6,leg:3,neck:2,hw:6,hh:4,c:'#8f9098',back:'#b9bac2',belly:'#34343a',dark:'#26262b',far:'#1b1b20',low:2,mask:1,tail:'#d5d6dc'},
    marten:{L:12,B:4,leg:3,neck:3,hw:4,hh:3,lw:1,c:'#7a4c2c',back:'#5c3820',belly:'#9a6640',dark:'#4a2c18',far:'#3a2212',bib:'#f2cf7c',brush:1},
    hare:{L:8,B:5,leg:3,neck:2,hw:4,hh:3,c:'#a88d6c',back:'#8a7154',belly:'#d8c6a8',dark:'#8a7154',far:'#6c5840',long:1,tail:'#ffffff'}};
  K.snowhare={...K.hare,c:'#eef2fa',back:'#ffffff',belly:'#d6deec',dark:'#cfd8e8',far:'#b4c0d6'};
  function beast(name,{walk=null,eat=0}={}){
    const k=K[name],{L,B,leg}=k,top=-leg-B,bob=walk===null?0:round(abs(sin(walk))*.8),lw=k.lw||2;
    const foot=(x,p,c)=>limb(x,-leg-1,walk===null?0:sin(walk+p)*.6,leg+1,lw,c);
    foot(-L/2+3,PI,k.far);foot(L/2-lw-2,0,k.far);
    if(k.brush)for(let i=0;i<9;i++)R(-L/2-i,top+1-i*.5+sin(i*.6)*.8,2,i>2?3:2,i>6?'#3a2212':k.back);
    if(k.tail)R(-L/2-1,top+1,2,3,k.tail);
    R(-L/2+1,top-bob,L-2,B,k.c);R(-L/2,top+1-bob,L,B-2,k.c);R(-L/2+2,-leg-2-bob,L-4,2,k.belly);R(-L/2+2,top-bob,L-5,name==='badger'?2:1,k.back);
    if(name==='piglet')R(-L/2+1,top+2-bob,L-2,1,k.back);if(k.bristle)for(let i=0;i<7;i++)R(-L/2+4+i*1.6,top-1-bob-(i%2),1,2,k.back);
    foot(-L/2+1,0,k.dark);foot(L/2-lw,PI,k.dark);
    const a=(PI-.85)*(1-eat)+.5*eat,len=k.neck*(1-eat)+max(1,leg+B-(k.low||0)-k.hh-1)*eat,nx=L/2-3,ny=top+(k.low||1)-bob,w=k.low?4:3;
    limb(nx,ny,a,len+1,w,k.c);if(k.bib)R(nx+1,ny,2,3,k.bib);
    const hx=nx+sin(a)*len+(k.low?1:0),hy=ny+cos(a)*len-(eat>.5?0:k.hh/2);
    if(k.long){R(hx,hy-5,1,5,k.back);R(hx+2,hy-5,1,5,k.c)}
    R(hx,hy,k.hw,k.hh,k.c);R(hx+k.hw-1,hy+1,2,max(2,k.hh-2),k.snout||k.belly);R(hx+k.hw,hy+1,1,1,'#17110d');
    if(k.face){R(hx+1,hy,k.hw-1,k.hh,k.face);R(hx+1,hy+1,k.hw-1,1,'#3a2618')}
    if(k.mask){R(hx,hy,k.hw+1,k.hh,'#f4f4f6');R(hx,hy+1,k.hw,1,'#1b1b20')}
    if(k.ear===2){R(hx,hy-2,2,2,k.c);R(hx+3,hy-1,2,1,k.far)}else if(!k.long)R(hx,hy-1,1,2,k.back);
    R(hx+k.hw-3,hy+(k.mask?1:.6),1,1,'#120d0a');if(k.beard)R(hx+2,hy+k.hh,1,3,k.dark);if(k.tusk)R(hx+k.hw-1,hy+k.hh-2,1,2,'#fff6e2');
    if(k.horn)for(const [x,y,ww,h] of HORN[k.horn])R(hx+x,hy+y-(h>2?h-2:0),ww,h,k.hc)}

  // ---------- small animals ----------
  const hedgehog=(p,z=1,apple)=>at(0,0,1,()=>{for(const i of [-3,-1,2,4])R(i+(sin(p+i)>.3),-1,1,1,'#4a3526');R(-5,-5,9,4,'#5e4632');R(-4,-7,7,2,'#5e4632');for(let i=0;i<9;i++)R(-5+i,-6-(i%3)-(i>1&&i<7?1:0),1,2,i%2?'#a58a68':'#3c2c1f');R(4,-4,3,3,'#e0bd90');R(7,-3,1,1,'#120d0a');R(5,-4,1,1,'#120d0a');if(apple){R(-2,-11,3,3,'#d9402f');R(-1,-12,1,1,'#5b8a3a')}},0,z);
  const robin=(hop,sing)=>{const y=-round(hop*3);R(-4,-5+y,2,1,'#6b5236');R(-3,-6+y,5,4,'#7d6242');R(0,-8+y,4,4,'#7d6242');R(1,-7+y,3,4,'#ee6a2c');R(0,-3+y,3,1,'#f2ead8');R(2,-7+y,1,1,'#120d0a');R(4,-6+y-(sing?1:0),1,1,'#e0a63c');if(sing)R(4,-5+y,1,1,'#e0a63c');R(-1,-2+y,1,2,'#8a5a34');R(1,-2+y,1,2,'#8a5a34')};
  const marmot=(up,look)=>{const y=round((1-up)*15);if(up<=.02)return;q.save();q.beginPath();q.rect(-30,-60,60,60);q.clip();R(-3,-10+y,7,11,'#a87c4c');R(-1,-8+y,4,8,'#d0a670');R(-3+(look>0?1:0),-15+y,6,6,'#a87c4c');R(-3,-16+y,2,2,'#7c5832');R(2,-16+y,2,2,'#7c5832');R(look>0?2:-2,-13+y,1,1,'#120d0a');R(0,-11+y,2,2,'#fff6e2');R(-4,-8+y,1,4,'#7c5832');R(4,-8+y,1,4,'#7c5832');q.restore();poly(E.dirt,[-16,3],[-9,-5],[9,-5],[16,3])};
  const snake=(t,len)=>{for(let i=0;i<len;i++){const x=-i,y=-1.4+sin(i*.55-t*5)*1.6;R(x,y-(i<3?2:0),2,2,i%5<2?'#3f5230':'#7f9a4a')}R(1,-4,3,2,'#7f9a4a');R(3,-4,1,1,'#120d0a');if(t%1.4<.35)R(4,-3,3,1,'#e8453c')};
  const duck=(c,z=1)=>at(0,0,1,()=>{R(-5,-3,9,3,c?'#8a6a48':'#cfd3da');R(-6,-4,2,2,c?'#6b4f34':'#4a4f5a');R(3,-7,3,4,c?'#a5835c':'#1f7a4d');R(3,-4,3,1,'#f5f5f5');R(6,-6,2,1,'#e8a53c');R(4,-6,1,1,'#120d0a')},0,z);
  const heron=k=>{limb(-1,-9,0,9,1,'#8a7a5a');limb(2,-9,0,9,1,'#8a7a5a');R(-6,-14,10,5,'#9aa6b8');R(-7,-12,4,3,'#5c687c');const a=(PI-.25)*(1-k)+.7*k;limb(3,-14,a,9,2,'#e8edf5');const x=3+sin(a)*9,y=-14+cos(a)*9;R(x,y-1,3,2,'#e8edf5');R(x-2,y-1,3,1,'#22283a');limb(x+3,y,PI/2-.2+k*-.7,5,1,'#e8a53c')};
  const cow=(t)=>{const e=ease(sin(t*.5)*2);R(-11,-14,20,9,'#8f5b38');R(-6,-14,7,5,'#efe6d6');for(const x of [-10,-7,4,7])R(x,-5,2,5,'#6d4228');R(-12,-13+round(sin(t*2)),1,8,'#6d4228');const y=-17+e*11;R(8,y+2-e*2,4,5,'#8f5b38');R(10,y,6,5,'#8f5b38');R(15,y+1,2,4,'#efc4b0');R(9,y-1,2,1,'#e8dcc4');R(12,y+1,1,1,'#120d0a');R(9,y+6-e,2,2,'#ffd27a')};

  // ---------- everything that hums and flutters ----------
  const WING=['#ffb347','#7fd4ff','#ff8fb8','#fff1a8','#b79cff'];
  const flit=(x,y,c,t,z=1)=>at(x,y,1,()=>{const w=.3+.7*abs(sin(t*8));q.fillStyle=c;q.fillRect(-1-8*w,-7,8*w,7);q.fillRect(-1-6*w,0,6*w,5);q.fillRect(1,-7,8*w,7);q.fillRect(1,0,6*w,5);q.fillStyle='rgba(255,255,255,.6)';q.fillRect(-1-6*w,-5,2,2);q.fillRect(4*w,-5,2,2);q.fillStyle='#241a14';q.fillRect(-1,-6,2,11);q.fillRect(-3,-9,1,3);q.fillRect(2,-9,1,3)},sin(t*2)*.35,z);
  const bee=(x,y,t,dir=1,z=1)=>at(x,y,dir,()=>{q.fillStyle='rgba(234,246,255,.85)';q.fillRect(-3,-8+round(sin(t*20)),4,5);q.fillRect(1,-7-round(sin(t*20)),3,4);q.fillStyle='#ffc93c';q.fillRect(-5,-3,10,6);q.fillStyle='#2a1e12';q.fillRect(-2,-3,2,6);q.fillRect(2,-3,2,6);q.fillRect(5,-2,2,3)},0,z);
  const bloomy=(x,c,h,t)=>{const s=sin(t*1.4+x)*1.5;line('#4c7a34',2,[x,3],[x+s,-h]);q.fillStyle=c;q.fillRect(x+s-5,-h-2,10,4);q.fillRect(x+s-2,-h-5,4,10);q.fillStyle='#ffd34f';q.fillRect(x+s-2,-h-2,4,4)};
  const sparrow=(hop=0,peck=0,fly=0,t=0)=>{const y=-round(hop*3),hx=1+peck,hy=-8+y+round(peck*4);R(-6,-4+y,3,1,'#5a4330');R(-3,-5+y,6,4,'#8a6442');R(-2,-3+y,5,2,'#cdbfa8');if(fly){const w=sin(t*26)>0;R(-3,w?-9+y:-5+y,4,w?5:2,'#6b4a2e');if(!w)R(-4,-3+y,4,4,'#6b4a2e')}else{R(-3,-5+y,4,2,'#5a3d26');R(-2,-4+y,2,1,'#e6dfd2');R(-1,-1+y,1,1,'#b98a6a');R(1,-1+y,1,1,'#b98a6a')}R(hx,hy,4,1,'#7c7a78');R(hx,hy+1,4,3,'#e6dfd2');R(hx,hy+1,1,3,'#8a4a2a');R(hx+2,hy+3,2,1,'#1b1410');R(hx+4,hy+2,1,1,'#4a4038');R(hx+2,hy+1,1,1,'#120d0a')};
  const squirrel=(walk=null,nut=false,t=0)=>{const b=walk===null?0:abs(sin(walk))*2,sw=round(sin(t*3));if(nut){R(-7,-9+sw*.5,4,8,'#a5481f');R(-8,-13+sw*.5,4,6,'#c8642f');R(-6,-14,3,2,'#e08a4a');R(-3,-7,5,7,'#b5532a');R(0,-6,2,5,'#f5e2c8');R(-2,-1,5,1,'#8a3c1a');R(-1,-11,5,4,'#b5532a');R(-1,-13,1,2,'#8a3c1a');R(2,-13,1,2,'#8a3c1a');R(2,-10,1,1,'#120d0a');R(2,-6,3,1,'#b5532a');R(4,-7+round(abs(sin(t*9))),2,2,'#7a4a1e')}
    else{for(let i=0;i<7;i++)R(-5-i,-4-b-sin(i*.55+.4)*4,3,4,i%3?'#c8642f':'#a5481f');R(-4,-5-b,8,4,'#b5532a');R(-2,-2-b,5,1,'#f5e2c8');R(3,-7-b,4,4,'#b5532a');R(3,-9-b,1,2,'#8a3c1a');R(5,-9-b,1,2,'#8a3c1a');R(5,-6-b,1,1,'#120d0a');R(-3+sin(walk)*2,-1,1,1,'#8a3c1a');R(3-sin(walk)*2,-1,1,1,'#8a3c1a')}};
  const cat=(t,low=0,leap=0)=>{const y=round(low*3);for(let i=0;i<8;i++)R(-9-i*.7,-6+y-i*(leap?.2:1)+sin(t*3+i*.5),2,2,i>5?'#f7e6d0':'#c97830');for(const [x,p] of [[-7,0],[-4,2],[3,1],[6,3]])R(x+(leap?(x<0?-3:3):0),-4+y,2,leap?2:4-y,p%2?'#a85e22':'#d98a3d');R(-8,-9+y,16,5,'#d98a3d');for(let i=0;i<4;i++)R(-6+i*3,-9+y,1,3,'#a85e22');R(-6,-5+y,11,1,'#f7e6d0');R(6,-13+y*1.6,6,6,'#d98a3d');R(6,-15+y*1.6,2,2,'#a85e22');R(10,-15+y*1.6,2,2,'#a85e22');R(10,-9+y*1.6,3,2,'#f7e6d0');R(9,-11+y*1.6,1,1,'#2f7a3a');R(12,-10+y*1.6,1,1,'#d9707a')};
  const owl=(t,awake)=>{const turn=awake?round(sin(t*.9)*1.6):0,blink=t%3.4<.16||!awake;R(-5,-13,10,12,'#7a5c40');for(let i=0;i<3;i++)for(let j=0;j<3;j++)R(-3+i*2+j%2,-9+j*2,1,1,'#d8c09a');R(-6,-11,2,8,'#5c432c');R(4,-11,2,8,'#5c432c');R(-5,-20,10,8,'#8a6a4a');R(-6,-22,2,3,'#5c432c');R(4,-22,2,3,'#5c432c');R(-4+turn,-18,4,4,'#e8d8b8');R(turn,-18,4,4,'#e8d8b8');if(!blink){R(-3+turn,-17,2,2,'#ffb82e');R(1+turn,-17,2,2,'#ffb82e');R(-3+turn,-17,1,1,'#120d0a');R(2+turn,-17,1,1,'#120d0a')}else{R(-3+turn,-16,2,1,'#5c432c');R(1+turn,-16,2,1,'#5c432c')}R(-.5+turn,-15,1,2,'#e0a63c');R(-3,-1,2,1,'#e0a63c');R(1,-1,2,1,'#e0a63c')};
  const snail=(t,z=1,c='#c98a4a')=>at(0,0,1,()=>{const s=abs(sin(t*1.6));R(-6-s,-2,14+s,2,'#d9c39a');R(6,-6,2,5,'#d9c39a');R(6,-9,1,3,'#d9c39a');R(8,-8,1,3,'#d9c39a');R(6,-10,1,1,'#120d0a');R(8,-9,1,1,'#120d0a');R(-5,-8,8,6,c);R(-4,-9,6,8,c);R(-3,-7,4,4,'#8a5426');R(-2,-6,2,2,'#f0cf9a')},0,z);
  const frog=(air,croak)=>{const y=-round(air);R(-5,-5+y,10,4,'#5fa83c');R(-3,-2+y,7,2,'#d8ecb0');R(1,-8+y,5,4,'#6fbf48');R(2,-10+y,2,2,'#6fbf48');R(5,-10+y,2,2,'#6fbf48');R(3,-9+y,1,1,'#120d0a');R(6,-9+y,1,1,'#120d0a');if(croak)R(5,-5+y,4,3,'#eaf5c8');if(air>1){R(-10,-3+y,6,1,'#4a8a2e');R(4,-1+y,5,1,'#4a8a2e')}else{R(-7,-3,4,3,'#4a8a2e');R(3,-1,4,1,'#4a8a2e')}};
  const dragonfly=(x,y,t,c)=>at(x,y,cos(t*.9)<0?-1:1,()=>{q.fillStyle='rgba(220,245,255,.75)';const w=round(sin(t*18)*2);q.fillRect(-3,-9-w,3,9);q.fillRect(2,-9+w,3,9);q.fillStyle=c;q.fillRect(-16,-1,20,2);q.fillRect(0,-2,6,4);q.fillStyle='#17303a';q.fillRect(5,-2,3,4)});

  // ---------- people ----------
  const LOOK=[{shirt:'#d9483b',pants:'#33415f',hair:'#5a3820'},{shirt:'#3a86c8',pants:'#54483c',hair:'#2a211c'},{shirt:'#f0b53c',pants:'#3a4a3c',hair:'#b9803c'},{shirt:'#4f9d6a',pants:'#6b5a48',hair:'#7a4a26'},{shirt:'#b565b0',pants:'#2f3850',hair:'#e0b060'},{shirt:'#ef7f5a',pants:'#4a5a78',hair:'#3a2618',skin:'#c98f62'}];
  function man(o={},{legs=[0,0],arms=[.2,-.2],y=0,sit=false,lean=0}={}){
    const {shirt='#d9483b',pants='#33415f',skin='#f2cba4',hair='#4a3020',kid=0,hat,dress,pack,trunks}=o,lg=kid?4:7,bd=kid?5:7,h=-lg-bd+y,X=lean*2,leg=trunks?skin:pants;
    if(sit){R(0,-lg+y-1,5,2,leg);R(4,-lg+y,2,lg-1,leg);R(4,-1+y,3,1,'#2a211c')}else{limb(-2,-lg+y,legs[1],lg,2,leg);limb(1,-lg+y,legs[0],lg,2,leg);if(!trunks){R(-2+sin(legs[1])*lg,-1+y+cos(legs[1])*lg-lg,3,1,'#2a211c');R(1+sin(legs[0])*lg,-1+y+cos(legs[0])*lg-lg,3,1,'#2a211c')}}
    limb(X-1,h+1,arms[1],bd-1,kid?1:2,trunks?skin:shirt);if(pack){R(X-5,h+1,3,5,pack);R(X-5,h,3,1,'#f2e2c4')}
    for(let i=0;i<bd;i++)R(-2+X*(1-i/bd),h+i,kid?4:5,1,trunks&&i<bd-1?skin:shirt);if(dress)for(let i=0;i<5;i++)R(-2-i*.6,-lg+y-1+i,5+i,1,dress);if(trunks)R(-2,-lg+y-1,5,2,trunks);
    R(X-2,h-5,5,5,skin);R(X-2,h-6,5,2,hair);R(X-2,h-5,1,3,hair);R(X+1,h-3,1,1,'#1b1410');
    if(hat==='felt'){R(X-4,h-6,9,1,'#2f5a3c');R(X-2,h-8,5,2,'#2f5a3c');R(X+3,h-10,1,3,'#f2ead8')}if(hat==='helmet'){R(X-2,h-7,6,3,o.cap||'#f5f5f5');R(X+3,h-5,2,1,'#20242e')}if(hat==='beanie'){R(X-2,h-7,5,3,o.cap||'#e8453c');R(X,h-9,2,2,'#ffffff')}if(hat==='cap'){R(X-2,h-6,5,2,o.cap||'#e8453c');R(X+3,h-5,3,1,o.cap||'#e8453c')}if(hat==='long'){R(X-3,h-5,2,8,hair)}
    limb(X+1,h+1,arms[0],bd-1,kid?1:2,skin)}
  const step=p=>({legs:[sin(p)*.55,-sin(p)*.55],arms:[-sin(p)*.5,sin(p)*.5]});
  function bike(o,p){
    q.lineWidth=2;for(const x of [-15,15]){q.strokeStyle='#20242e';q.beginPath();q.arc(x,-10,10,0,7);q.stroke();q.strokeStyle='rgba(230,236,245,.55)';q.lineWidth=1;q.beginPath();for(let i=0;i<4;i++){const a=p*1.6+i*PI/4;q.moveTo(x-cos(a)*9,-10-sin(a)*9);q.lineTo(x+cos(a)*9,-10+sin(a)*9)}q.stroke();q.lineWidth=2}
    line(o.frame,3,[-15,-10],[-5,-25],[10,-25],[15,-10]);line(o.frame,3,[-5,-25],[0,-10],[-15,-10]);line(o.frame,3,[0,-10],[10,-25],[12,-31]);
    for(const f of [PI,0]){const a=p+f,fx=cos(a)*6,fy=-10+sin(a)*6;line(f?'#20242e':o.pants,4,[-5,-29],[5+cos(a)*2,-22+sin(a)*3],[fx,fy])}
    line(o.shirt,9,[-5,-30],[5,-42]);line(o.skin||'#f2cba4',3,[5,-41],[13,-32]);at(8,-41,1,()=>{R(-2,-5,5,5,o.skin||'#f2cba4');R(-3,-7,7,3,o.cap);R(1,-3,1,1,'#120d0a')})}

  // ---------- things that stand around ----------
  const spruce=(x,s,c)=>{q.fillStyle='#4a3324';q.fillRect(x-2,-s*.12,4,s*.12+3);for(let k=0;k<4;k++)poly(E.snow&&k<3?E.pine2:c,[x,-s+k*s*.18],[x-s*(.1+k*.055),-s*.6+k*s*.18],[x+s*(.1+k*.055),-s*.6+k*s*.18])};
  const tree=(x,s)=>{q.fillStyle='#5f4430';q.fillRect(x-6,-s,12,s+3);q.fillStyle='#77583e';q.fillRect(x-6,-s,3,s+3);for(const [a,b,r] of [[0,-1.12,.3],[-.26,-.98,.24],[.27,-1,.25],[-.1,-1.3,.22],[.14,-1.28,.2]]){q.fillStyle=b<-1.2?E.leaf2:E.leaf;q.beginPath();q.arc(x+a*s,b*s,r*s,0,7);q.fill()}if(E.snow){q.fillStyle='#e6eefb';for(const [a,b,r] of [[-.1,-1.42,.12],[.14,-1.4,.1],[-.3,-1.14,.1]]){q.beginPath();q.ellipse(x+a*s,b*s,r*s*1.5,r*s*.5,0,0,7);q.fill()}}};
  const LEDGE=[[-66,0],[-40,-17],[-14,-39],[8,-61],[24,-88]];
  const rock=()=>{poly(E.stone2,[-78,5],[-54,-14],[-30,-18],[-26,-36],[-4,-40],[-4,-58],[12,-62],[14,-84],[30,-90],[38,-62],[52,-44],[56,-20],[82,5]);poly(E.stone,[-78,5],[-54,-14],[-30,-18],[-26,-36],[-4,-40],[-4,-58],[12,-62],[14,-84],[20,-86],[16,-40],[2,5]);q.fillStyle=E.snow?'#eaf1ff':'rgba(255,255,255,.35)';for(const [x,y,w] of [[-54,-17,28],[-26,-39,24],[-4,-61,18],[14,-88,17]])q.fillRect(x,y,w,E.snow?4:2)};
  const climb=(k,P=LEDGE)=>{const n=P.length-1,f=cl(k)*n,i=min(n-1,floor(f)),h=wave(f-i,.45,1);return{x:P[i][0]+(P[i+1][0]-P[i][0])*h,y:P[i][1]+(P[i+1][1]-P[i][1])*h-sin(h*PI)*12,go:h>0&&h<1}};
  const rope=(t,x0,x1,y0,front)=>{const a=t*5.6,s=sin(a),deep=cos(a);if((deep>0)!==front)return;q.strokeStyle='#ffe9b0';q.lineWidth=2;q.beginPath();q.moveTo(x0,y0);q.quadraticCurveTo((x0+x1)/2,y0-s*56,x1,y0);q.stroke()};

  // ---------- MasterRush: those who walk when it is dark ----------
  // a Krampus: fur, horns, a red tongue, bells on his belt and a chain that swings along
  function kramp(p,{arm=[.5,-.4],torch=0,z=1}={}){
    const b=round(abs(sin(p))*1.4);for(const [x,f] of [[-3,PI],[1,0]]){limb(x,-9,sin(p+f)*.55,9,3,'#241614');R(x+sin(p+f)*6,-1,4,1,'#0e0808')}
    R(-5,-20-b,10,12,'#35221e');for(let i=0;i<7;i++){R(-6+(i%2),-19-b+i*1.6,1,2,'#4d332b');R(5-(i%2),-19-b+i*1.6,1,2,'#241614');R(-3+i,-17-b+i*3%8,1,2,'#5f4036')}
    R(-5,-11-b,10,2,'#8a5a3a');for(const x of [-4,-1,2])R(x,-10-b,2,2,'#ffc94a');limb(-4,-18-b,arm[1],9,2,'#35221e');for(let i=0;i<6;i++)R(-6+sin(arm[1])*9+sin(p*2+i*.5)*i*.4,-9-b+i*1.5,1,1,i%2?'#8d96a8':'#dfe5ee');
    R(-3,-26-b,7,7,'#8a3226');R(-3,-27-b,7,2,'#1a100f');R(1,-24-b,1,1,'#ffe14a');R(3,-24-b,1,1,'#ffe14a');R(0,-21-b,4,1,'#1a0808');R(2,-20-b,1,4,'#ff4a5a');R(0,-21-b,1,1,'#fff');R(3,-21-b,1,1,'#fff');
    for(const s of [-1,1])for(let i=0;i<9;i++)R(s*(2+sin(i/8*2.5)*4)+.5,-28-b-i,i>5?1:2,1,i%3===2?'#8a6f4a':'#d9c39a');
    limb(3,-18-b,arm[0],9,2,'#35221e');const hx=4+sin(arm[0])*9,hy=-18-b+cos(arm[0])*9;
    if(torch){R(hx,hy-9,1,10,'#7a5232');for(let i=0;i<4;i++)R(hx-1+sin(torch*9+i)*1.2,hy-11-i*1.6,3-i*.6,2,['#fff0a0','#ffc24a','#ff8a2a','#e8451c'][i]);lamp(hx*U,(hy-12)*U,'#ff9a4a',46)}
    else for(let i=0;i<5;i++)limb(hx,hy,2.5+i*.16,9,1,i%2?'#7a5232':'#5a3a22');lamp(4,(-24-b)*U,'#ffe14a',9)}
  // a rotten fish of the Egetmann parade: bones, a dead eye, flies and a green smell behind it
  const fish=(x,px,py,t,i=0,z=1)=>{const was=q;q=x;at(px,py,1,()=>{for(let k=0;k<7;k++){const a=(t*1.3+k/7+i*.3)%1;q.globalAlpha=.5*(1-a);q.fillStyle='#a8ff5a';const s=4+a*7;q.fillRect(16+a*46,-4+sin(a*9+i+k)*7,s,s*.6)}q.globalAlpha=1;
    const w=round(sin(t*9+i)*2);R(-8,-3,13,6,'#6f8050');R(-6,-4,9,8,'#8c9c62');R(-6,-4,9,2,'#b9c488');R(-9,-2,2,4,'#a5b078');R(-10,0,2,1,'#3a2a2a');R(-8,-2,2,2,'#fff');R(-7,-1,1,1,'#c9302c');
    for(const k of [-3,-1,1]){R(k,-2,1,5,'#eef0d0')}R(-4,0,8,1,'#eef0d0');R(5,-1,2,2,'#7a8a58');R(6,-4+w,2,4,'#8c9c62');R(6,1+w,2,4,'#8c9c62');R(-2,-6,4,2,'#6f8050');R(-1,4,3,1,'#5a6a40');
    q.fillStyle='#12100c';for(let k=0;k<3;k++)q.fillRect(cos(t*7+k*2.1+i)*22,-14+sin(t*9+k*1.7)*8,3,2)},sin(t*2.2+i)*.5,z);q=was};
  // the Schnappviech from Tramin: a tower of fur with a wooden mouth that never stops snapping
  function snapper(t,p){const o=abs(sin(t*4.2)),y=-round(abs(sin(p))*2);for(const x of [-6,3])R(x+sin(p+(x>0?PI:0))*2,-4,4,4,'#1f1614');for(let i=0;i<24;i++){const w=8+i*.42;R(-w/1.6,-28+i+y,w*1.3,1,i%4===3?'#3a2a22':i%2?'#6b4d3a':'#7d5c46')}for(let i=0;i<5;i++)R(-6+i*3,-20+(i*5%9)+y,2,3,['#d8404c','#f2cd7c','#5fae6a','#5b8cf0','#ff8fb8'][i]);
    R(-6,-38+y,11,9,'#7d5c46');for(const s of [-7,3])for(let i=0;i<7;i++)R(s+(s<0?-i*.6:i*.6)+1,-39-i+y,2,1,'#d9c39a');R(0,-36+y,3,3,'#fff');R(1,-35+y,1,1,'#c9302c');
    at(0,(-31+y)*U,1,()=>{R(3,-4,17,4,'#a5402f');R(3,-4,17,1,'#d8604a');for(let i=0;i<6;i++)R(5+i*2.6,0,1,2,'#fff')},-o*.42);at(0,(-31+y)*U,1,()=>{R(3,1,16,3,'#8a3226');R(5,0,12,1,'#ff6a7a');for(let i=0;i<5;i++)R(6+i*2.7,-1,1,2,'#fff')},o*.3);lamp(4,(-34+y)*U,'#ffe14a',12)}
  const witch=(t,p)=>{const s=sin(t*3+p);R(-4,-12,9,12,'#2a1c3a');R(-6,-4,13,4,'#2a1c3a');R(-5,-10,2,8,'#4b3166');R(-2,-18,6,6,'#a8c48a');R(4,-15,2,1,'#8aa86c');R(2,-16,1,1,'#1a0808');R(-5,-19,12,2,'#17101f');for(let i=0;i<7;i++)R(-1+i*.5,-20-i,6-i*.8,1,i<2?'#8dff5a':'#17101f');limb(3,-11,2+s*.4,8,2,'#2a1c3a');limb(-3,-11,-2-s*.4,8,2,'#2a1c3a')};
  const blaze=(t,z=1)=>{for(let i=0;i<9;i++)R(-7+i*1.7,-(3+abs(sin(t*6+i*1.9))*11)*z,2,(3+abs(sin(t*6+i*1.9))*11)*z,i%3?'#ff8a2a':'#e8451c');for(let i=0;i<5;i++)R(-4+i*2,-(2+abs(sin(t*8+i*2.3))*6)*z,2,(2+abs(sin(t*8+i*2.3))*6)*z,'#ffe27a');R(-9,-2,19,2,'#3a2416');lamp(0,-18,'#ff9a4a',90)};
  const bat=(x,y,t)=>at(x,y,1,()=>{const w=sin(t*13)>0;R(-1,-1,3,3,'#1a1020');R(-7,w?-3:0,6,2,'#1a1020');R(2,w?-3:0,6,2,'#1a1020');R(0,0,1,1,'#ff5a4a')});

  // ---------- the scenes ----------
  const S={
    krampus:(u,t)=>{const x=-90+u*180;[0,1,2].forEach(i=>at(x-i*52+(i>1?-10:0),0,1,()=>kramp(t*4.6+i*1.7,{arm:[1.9+sin(t*3+i)*.3,-.4],torch:i%2?0:t+i})))},
    krampusfire:(u,t)=>{blaze(t);[-64,64].forEach((x,i)=>at(x,-abs(sin(t*4+i))*12,i?-1:1,()=>kramp(t*7+i*2,{arm:[2.4+sin(t*8+i)*.5,-1.9]})));at(-118,0,1,()=>kramp(t*2,{arm:[.8,-.4]}))},
    witches:(u,t)=>{blaze(t,.6);R(-8,-13,17,8,'#20212b');R(-9,-14,19,2,'#3a3d4c');R(-7,-15,15,1,'#8dff5a');lamp(0,-30,'#8dff5a',40);rise(t,5,(k,i)=>{q.fillStyle='#a8ff6a';q.fillRect(-14+i*7+sin(k*7+i)*4,-34-k*40,5,5)});at(-52,-abs(sin(t*3))*8,1,()=>witch(t,0));at(54,-abs(sin(t*3+1))*8,-1,()=>witch(t,2));at(-150+u*300,-130+sin(t*1.4)*12,1,()=>{R(-14,1,30,1,'#7a5232');for(let i=0;i<4;i++)R(-20,-1+i,7,1,'#c98a3c');witch(t,1)},.1,.8)},
    snapper:(u,t)=>{at(-60+u*110,0,1,()=>snapper(t,t*4),0,1.15);at(-116+u*110,0,1,()=>kramp(t*4.6,{torch:t,arm:[1.9,-.4]}))},
    bats:(u,t)=>{q.strokeStyle='#0b0810';q.lineCap='round';line('#0b0810',9,[0,4],[-3,-50]);line('#0b0810',5,[-3,-46],[-34,-84]);line('#0b0810',5,[-3,-50],[26,-92]);line('#0b0810',3,[-20,-68],[-44,-70]);line('#0b0810',3,[14,-74],[40,-76]);for(let i=0;i<7;i++)bat(sin(t*(.7+i*.09)+i*2)*70,-84+sin(t*1.3+i*1.7)*34,t+i*.3);at(-34,-88,1,()=>owl(t,true),0,.8);lamp(-34,-118,'#ffc861',16)},
    parade:(u,t)=>{const x=-70+u*150;at(x,0,1,()=>{R(-24,-13,46,5,'#6d4a30');R(-24,-14,46,1,'#a5744a');for(const w of [-16,14]){q.strokeStyle='#3a2416';q.lineWidth=5;q.beginPath();q.arc(w*2,-14,13,0,7);q.stroke();for(let i=0;i<3;i++){const a=t*2.4+i*PI/3;line('#3a2416',2,[w*2-cos(a)*12,-14-sin(a)*12],[w*2+cos(a)*12,-14+sin(a)*12])}}at(-14,-28,1,()=>man({shirt:'#17171f',pants:'#17171f',hair:'#17171f',skin:'#e8d8c0',hat:'felt'},{arms:[1.6+sin(t*2)*.5,-.3]}));at(14,-28,-1,()=>man({shirt:'#e8e2d2',dress:'#f4f0e4',pants:'#e8e2d2',hair:'#5a3a24',skin:'#e8d8c0',hat:'long'},{arms:[1.2,-.4]}))});
      at(x+74,0,1,()=>kramp(t*4.6,{torch:t,arm:[1.9,-.4]}));for(let i=0;i<3;i++){const k=(t*.5+i/3)%1,was=q;fish(q,x-20-k*110,-50-sin(k*PI)*70,t,i,.7)}},
    gams:(u,t)=>{rock();const c=climb((u-.12)/.42);at(c.x,c.y,1,()=>beast('gams',{walk:c.go?t*14:null,eat:u>.62?ease(sin(t*.8)*1.5):0}));at(62,0,-1,()=>beast('gams',{eat:ease(.6+sin(t*.9))}))},
    ibex:(u,t)=>{rock();at(24,-88,1,()=>beast('ibex',{}));const k=t%4,run=k<1?ease(k):k<1.25?1-(k-1)*1.2:max(0,.7-(k-1.25)*.6);for(const d of [-1,1])at(110-d*(40-run*22),0,d,()=>beast('ibex',{walk:k<1||k>1.25&&k<2.4?t*12:null,eat:k>.7&&k<1.3?.35:0}));if(k>.95&&k<1.2)for(let i=0;i<5;i++)R(55+cos(i*1.3)*6,-14+sin(i*1.3)*6,1,1,'#fff3cf')},
    deer:(u,t)=>{spruce(-64,84,E.pine);const w=wave(u,.05,.34);at(-60+w*80,0,1,()=>beast('deer',{walk:w>0&&w<1?t*7:null,eat:w<1?0:ease(sin(t*.7)*1.8)}));at(76,0,-1,()=>beast('hind',{eat:ease(sin(t*.6+2)*1.8)}));spruce(-86,60,E.pine)},
    bear:(u,t)=>{tree(26,78);const k=wave(u,.3,.56);q.fillStyle='#e0a63c';q.beginPath();q.ellipse(44,-66,9,12,0,0,7);q.fill();for(const y of [-72,-66,-60])q.fillRect(35,y,18,1.5);for(let i=0;i<5;i++){const a=t*3+i*1.7;R(22+cos(a)*(7+i),-34+sin(a*1.3)*8,1,1,i%2?'#2a211c':'#ffd34f')}
      if(k<=0){const w=wave(u,0,.28);at(-84+w*78,0,1,()=>beast('bear',{walk:w<1?t*6:null}))}else at(21,-20-k*34,1,()=>beast('bear',{walk:k<1?t*8:t*2}),-PI/2)},
    marten:(u,t)=>{tree(0,86);const k=(t*.16)%1,up=k<.5?ease(k*2):1-ease(k*2-1);at(k<.5?-7:7,-12-up*56,1,()=>beast('marten',{walk:t*16}),k<.5?-PI/2:PI/2)},
    badger:(u,t)=>{const w=wave(u,.1,.4);at(-50+w*60,0,1,()=>beast('badger',{walk:w<1?t*8:null,eat:w<1?.3:.75+.25*sin(t*9)}));if(w>=1)for(let i=0;i<7;i++){const k=(t*1.6+i*.143)%1;R(14-k*(9+i),-sin(k*PI)*(4+i%3*2),1,1,E.dirt)}poly(E.dirt,[24,3],[36,-7],[46,-5],[56,3])},
    hedgehog:(u,t)=>{const x=-46+u*92;at(x,0,1,()=>hedgehog(t*9,1.15,true));at(x-34,0,1,()=>hedgehog(t*11,.75));at(x-56,0,1,()=>hedgehog(t*11+1,.75));for(const m of [-70,62]){R(m/2,-4,2,4,'#f2e8d4');R(m/2-2,-7,6,3,'#d9402f');R(m/2-1,-7,1,1,'#fff');R(m/2+2,-6,1,1,'#fff')}},
    robin:(u,t)=>{q.fillStyle='#6d4e34';q.fillRect(-3,-30,7,33);q.fillRect(-34,-22,70,4);q.fillRect(-32,-26,5,29);q.fillRect(30,-26,5,29);const k=t%3;at(k<1.5?0:22,k<1.5?-30:-22,k<1.5?1:-1,()=>robin(k>1.35&&k<1.6?1:abs(sin(t*6))*.5,k<1.5));if(k<1.5)rise(t*1.6,2,(j,i)=>note(16+i*8+sin(j*5)*4,-46-j*30))},
    boar:(u,t)=>{const x=-60+u*130;at(x,0,1,()=>beast('boar',{walk:t*8,eat:.15}));for(let i=0;i<4;i++)at(x-38-i*19,0,1,()=>beast('piglet',{walk:t*13+i}))},
    snake:(u,t)=>{poly(E.stone,[20,3],[28,-12],[46,-16],[60,-6],[64,3]);poly(E.stone2,[40,3],[46,-16],[60,-6],[64,3]);at(48-u*90,0,-1,()=>snake(t,24))},
    marmot:(u,t)=>{const p=i=>ease(sin(t*.9+i*2.1)*2+.6);[-46,0,44].forEach((x,i)=>at(x,0,1,()=>marmot(p(i),sin(t*.7+i))));if(t%5<1.1)rise(t*2,1,k=>note(12,-34-k*16))},
    hare:(u,t)=>{const h=t*7,x=-70+u*150;at(x,-abs(sin(h/2))*12,1,()=>beast(E.snow?'snowhare':'hare',{walk:h}));at(80,0,-1,()=>beast(E.snow?'snowhare':'hare',{eat:ease(sin(t)*2)}))},
    cows:(u,t)=>{at(-30,0,1,()=>cow(t));at(46,2,-1,()=>cow(t+3))},
    bikes:(u,t)=>{[0,1,2,3].forEach(i=>at(-120+u*230-i*46+sin(t*.8+i)*5,0,1,()=>bike({...LOOK[i],frame:['#f2cd7c','#7fe3d6','#ef7f5a','#e8edf5'][i],cap:['#e8453c','#f5f5f5','#3a86c8','#f0b53c'][i]},t*6+i)))},
    hikers:(u,t)=>{const x=-50+u*110;[0,1,2,3].forEach(i=>at(x-i*27,0,1,()=>{const p=t*4.4+i*1.3,o={...LOOK[i+1],pack:['#e8453c','#4f9d6a','#f0b53c','#3a86c8'][i],hat:i?i===2?'cap':undefined:'felt',kid:i===3};man(o,step(p));if(i<3)line('#d9c9a8',2,[10+sin(p)*5,-19],[13-sin(p)*7,0]);if(E.dark)lamp(8,-38)}))},
    yodel:(u,t)=>{poly(E.stone,[-40,4],[-26,-14],[18,-16],[34,4]);const on=t%4<2.4;at(-6,-15,1,()=>man({...LOOK[3],hat:'felt',shirt:'#f5f0e4',pants:'#7a4a26'},{arms:on?[2.3,2.1]:[.2,-.2],lean:on?-.6:0}));if(on)rise(t*1.8,3,(k,i)=>note(16+k*44,-46-k*22-i*6,'#ffe2a0'));at(58,0,-1,()=>beast('hind',{eat:on?0:1}))},
    couple:(u,t)=>{tree(-46,72);q.fillStyle='#7d5a3c';q.fillRect(-22,-14,50,4);q.fillRect(-22,-28,50,3);q.fillRect(-18,-12,3,14);q.fillRect(21,-12,3,14);const k=ease(sin(t*.8)*2);at(-6+k*2,0,1,()=>man(LOOK[1],{sit:true,arms:[1.1,.6],lean:k*.6}));at(16-k*2,0,-1,()=>man({...LOOK[4],hat:'long'},{sit:true,arms:[.5,.2],lean:k*.6}));rise(t,3,(j,i)=>heart(5+sin(j*6+i)*9,-46-j*42,1.6+(i%2)*.6))},
    rope:(u,t)=>{rope(t,-34,36,-17,false);at(-40,0,1,()=>man({...LOOK[4],kid:1,hat:'long',dress:'#e07fc0'},{arms:[1.2+sin(t*5.6)*.4,-.2]}));at(42,0,-1,()=>man({...LOOK[0],kid:1},{arms:[1.2+sin(t*5.6)*.4,-.2]}));const j=max(0,-sin(t*5.6+.5));at(0,-j*13,1,()=>man({...LOOK[2],kid:1,hat:'long',dress:'#7fe3d6'},{legs:[j*.5,-j*.4],arms:[.9,-.9]}));rope(t,-34,36,-17,true)},
    ball:(u,t)=>{const P=[-52,0,54],n=floor(t/1.1),k=t/1.1-n,seq=[0,1,2,1],a=P[seq[n%4]],b=P[seq[(n+1)%4]];P.forEach((x,i)=>{const hit=seq[n%4]===i&&k<.25||seq[(n+1)%4]===i&&k>.8;at(x,hit?-5:0,i<2?1:-1,()=>man({...LOOK[[5,2,1][i]],hat:i===1?'long':i?'cap':undefined},{arms:hit?[2.8,2.6]:[.8,.5],legs:hit?[.3,-.3]:[.15,-.15]}))});const x=a+(b-a)*k,y=-46-sin(k*PI)*38;q.save();q.translate(x,y);q.rotate(t*5);q.fillStyle='#fff6e2';q.beginPath();q.arc(0,0,6,0,7);q.fill();q.fillStyle='#e8453c';q.fillRect(-6,-1.500,12,3);q.fillStyle='#3a86c8';q.fillRect(-1.500,-6,3,12);q.restore()},
    dance:(u,t)=>{at(-46,0,1,()=>{man({...LOOK[0],hat:'felt',shirt:'#f5f0e4',pants:'#5a3a24'},{arms:[1.2,1]});const s=round(sin(t*6)*2);R(3,-13,5+s,6,'#c9302c');for(let i=0;i<5+s;i+=2)R(3+i,-13,1,6,'#fff3cf');R(8+s,-13,2,6,'#2a211c')});const f=cos(t*2.4);at(18,-abs(sin(t*4.8))*5,f<0?-1:1,()=>{at(-7,0,1,()=>man({...LOOK[1],hat:'felt',shirt:'#f5f0e4',pants:'#5a3a24'},{...step(t*4.8),arms:[1.5,2.4]}));at(9,0,-1,()=>man({...LOOK[4],hat:'long',dress:'#b8322e',shirt:'#2f5a3c'},{...step(t*4.8),arms:[1.5,2.4]}))});rise(t,2,(k,i)=>note(-30+i*14,-44-k*30))},
    glider:(u,t)=>{const x=-120+u*240,y=-150+sin(t*.6)*16+u*24;q.save();q.translate(x,y);q.rotate(sin(t*.7)*.1);for(let i=0;i<7;i++){const a=-PI+.35+i*(PI-.7)/7,b=a+(PI-.7)/7;poly(i%2?'#ffd27a':'#e8453c',[cos(a)*38,sin(a)*20-8],[cos(b)*38,sin(b)*20-8],[cos(b)*34,sin(b)*13-6],[cos(a)*34,sin(a)*13-6])}for(const i of [-30,-12,12,30])line('rgba(255,255,255,.5)',1,[i,-14],[0,20]);at(0,38,1,()=>man({...LOOK[1],hat:'helmet',kid:1},{sit:true,arms:[2.6,2.6]}));q.restore()},
    ski:(u,t)=>{[0,1,2].forEach(i=>{const x=-130+u*(290+i*30)-i*46+sin(t*1.7+i)*12,l=cos(t*1.7+i);at(x,0,1,()=>{man({...LOOK[i],hat:'helmet',cap:['#ffd27a','#7fe3d6','#ff8fb8'][i]},{legs:[.35,.1],arms:[.9,-.6],lean:.8+l*.2,y:l>0?0:1});line('#e8edf5',2,[-20,1],[16,1],[21,-3]);line('#cfd8e8',1.5,[10,-18],[-10,-2]);if(E.dark)lamp(10,-36)});for(let k=0;k<6;k++){const j=(t*2+k/6+i)%1;q.globalAlpha=1-j;R((x-14-j*26)/2,-j*7-(k%3),1,1,'#ffffff');q.globalAlpha=1}})},
    board:(u,t)=>{poly(E.ice,[-60,4],[-20,-3],[4,-19],[8,-19],[10,4]);const k=(t*.36)%1,x=-110+k*230,air=cl((k-.5)/.32),fly=k>.5&&k<.82;const y=k<.33?0:k<.5?-wave(k,.33,.5)*19:fly?-19-sin(air*PI)*46+air*19:0;at(x,y,1,()=>{man({...LOOK[5],hat:'beanie',cap:'#7fe3d6',shirt:'#8a5ad0'},{legs:[.5,-.5],arms:[1.5,-1.5],lean:.3,y:-1});R(-9,-1,19,2,'#ffb347');R(-10,-2,1,1,'#ffb347');R(10,-2,1,1,'#ffb347')},fly?-air*PI*2:0);if(k>.82)for(let i=0;i<6;i++)R((x-10-i*5)/2,-i%4,1,1,'#fff');at(94,0,-1,()=>man({...LOOK[2],hat:'beanie'},{arms:fly?[2.8,2.6]:[.3,-.2]}))},
    sled:(u,t)=>{const x=-110+u*240,y=-abs(sin(t*5))*2;at(x,y,1,()=>{line('#7d5a3c',3,[-20,-1],[18,-1],[24,-9]);line('#a5744a',4,[-18,-8],[16,-8]);for(const i of [-13,10])line('#7d5a3c',2,[i,-8],[i,-1]);at(-8,-3,1,()=>man({...LOOK[0],kid:1,hat:'beanie',cap:'#3a86c8'},{sit:true,arms:[2.7,2.5]}));at(8,-3,1,()=>man({...LOOK[3],kid:1,hat:'beanie'},{sit:true,arms:[1.2,1]}))});for(let k=0;k<5;k++){const j=(t*2.4+k/5)%1;q.globalAlpha=1-j;R((x-24-j*22)/2,-j*6,1,1,'#fff');q.globalAlpha=1}},
    snowman:(u,t)=>{for(const [y,r] of [[-12,14],[-33,10],[-48,7]]){q.fillStyle='#f4f8ff';q.beginPath();q.arc(0,y,r,0,7);q.fill();q.fillStyle='rgba(120,150,210,.28)';q.beginPath();q.arc(3,y+2,r-3,0,7);q.fill()}R(1,-25,1,1,'#17110d');R(3,-25,1,1,'#17110d');R(2,-24,4,1,'#ff8a3c');R(-4,-28,8,1,'#20242e');R(-2,-32,5,4,'#20242e');R(-5,-21,10,1,'#e8453c');line('#5f4430',2,[-9,-34],[-24,-44]);line('#5f4430',2,[9,-34],[24,-42]);const k=(t*.7)%1;at(-60,0,1,()=>man({...LOOK[1],kid:1,hat:'beanie'},{arms:[k<.25?2.8:.7,-.3]}));at(62,0,-1,()=>man({...LOOK[4],kid:1,hat:'beanie',cap:'#ffd27a'},{arms:[k>.85?2.6:.4,-.2],y:k>.8?1:0}));if(k>.12&&k<.9){const j=(k-.12)/.78;R((-54+j*112)/2,(-22-sin(j*PI)*48)/2,2,2,'#ffffff')}},
    crib:(u,t)=>{spruce(80,74,E.pine);q.fillStyle='#6d4e34';q.fillRect(-14,-16,30,4);line('#6d4e34',3,[-10,2],[12,-14]);line('#6d4e34',3,[12,2],[-10,-14]);q.fillStyle='#d8b860';q.fillRect(-15,-22,32,7);poly('#5a3f2a',[-24,-40],[1,-54],[26,-40]);q.fillRect(-13,-40,3,20);at(-44,0,1,()=>beast('deer',{eat:.42+.1*sin(t*3)}));at(46,0,-1,()=>beast('hind',{eat:.42+.1*sin(t*3+1)}))},
    // small wings, small feet
    hives:(u,t)=>{['#d9a441','#4f8fb5','#c85a3c','#7da05a'].forEach((c,i)=>{const x=-26+i*34;q.fillStyle='#5f4430';q.fillRect(x-10,-6,3,9);q.fillRect(x+8,-6,3,9);q.fillStyle=c;q.fillRect(x-13,-36,27,30);q.fillStyle='rgba(255,255,255,.28)';q.fillRect(x-13,-22,27,2);q.fillRect(x-13,-36,3,30);q.fillStyle='#2a1e12';q.fillRect(x-7,-12,15,3);q.fillStyle='#6a5040';q.fillRect(x-17,-41,35,6);if(E.snow){q.fillStyle='#eaf1ff';q.fillRect(x-17,-44,35,4)}});
      at(-78,0,1,()=>{man({shirt:'#f4f0e4',pants:'#e8e2d2',hair:'#4a3020',hat:'felt'},{arms:[1.2+sin(t*1.3)*.2,.3]});q.fillStyle='rgba(240,240,235,.5)';q.fillRect(-6,-38,14,12);R(8,-15,3,4,'#8f9098')});rise(t,4,(k,i)=>{q.fillStyle='#dfe3ea';const r=3+k*6;q.fillRect(-56+k*26+sin(k*7+i)*4,-32-k*26,r,r)});
      for(let i=0;i<10;i++){const a=t*(1.1+i%3*.35)+i*2.1;bee(24+cos(a)*(34+i*5),-34+sin(a*1.7)*(12+i%4*6),t+i,sin(a)>0?-1:1,.9)}},
    butterflies:(u,t)=>{for(let i=0;i<9;i++)bloomy(-92+i*23,['#f08fc8','#ffffff','#7fb4ff','#ffb347'][i%4],10+i*7%9,t);for(let i=0;i<6;i++)flit(-70+i*30+sin(t*.8+i*1.9)*26,-44+sin(t*1.3+i*2.3)*22-i%3*8,WING[i%5],t+i,1.15);const x=-120+u*210,p=t*7;at(x,0,1,()=>{man({...LOOK[2],kid:1,hat:'long',dress:'#ffd27a'},{...step(p),arms:[2+sin(t*3)*.3,-.5]});line('#8a6748',2,[8,-22],[24,-44+sin(t*3)*5]);q.fillStyle='rgba(255,255,255,.45)';q.beginPath();q.ellipse(29,-48+sin(t*3)*5,9,7,.5,0,7);q.fill()})},
    sparrows:(u,t)=>{q.fillStyle='#7d5a3c';for(const x of [-70,-24,22,68])q.fillRect(x,-30,6,33);q.fillRect(-76,-26,158,4);q.fillRect(-76,-13,158,4);[-60,-38,-6,12,48].forEach((x,i)=>{const k=(t+i*.35)%7,f=k>5.2?(k-5.2)/1.8:0;at(x+sin(f*PI*2)*26,-26-sin(f*PI)*58,i%2?-1:1,()=>sparrow(f?0:abs(sin(t*5+i*2))*(sin(t*.8+i)>.2?1:0),f?0:ease(sin(t*1.7+i*1.3)*3-1.6),f>0,t+i))});for(const [x,i] of [[-46,0],[34,1]])at(x,0,i?-1:1,()=>sparrow(0,abs(sin(t*4+i))))},
    cat:(u,t)=>{poly(E.stone2,[-86,4],[-86,-24],[-30,-26],[-28,4]);q.fillStyle=E.stone;for(const [x,y] of [[-82,-20],[-60,-21],[-72,-10],[-48,-10]])q.fillRect(x,y,17,8);const k=(t*.13)%1,s=wave(k,.05,.5),l=k>.62&&k<.74?(k-.62)/.12:0,x=-20+s*44+(k>.74?46:l*46);at(x,-sin(l*PI)*30,1,()=>cat(t,k<.62?.9:0,l>0));const f=cl((k-.64)/.16);if(f<1)[70,86,102].forEach((b,i)=>at(b+f*(60+i*20),-f*(90+i*22),i===1?-1:1,()=>sparrow(0,f?0:abs(sin(t*4+i)),f>0,t+i)))},
    squirrel:(u,t)=>{tree(-14,88);const k=(t*.2)%1,up=k<.5?ease(k*2):1-ease(k*2-1);at(k<.5?-22:-6,-10-up*54,1,()=>squirrel(t*15,false,t),k<.5?-PI/2:PI/2);at(38,0,-1,()=>squirrel(null,true,t));for(const x of [22,54,66])R(x/2,-2,2,2,'#7a4a1e')},
    owl:(u,t)=>{tree(6,92);q.fillStyle='#5f4430';q.fillRect(-52,-44,60,5);at(-34,-44,1,()=>owl(t,E.dark));if(E.dark){lamp(-37,-77,'#ffc861',15);lamp(-29,-77,'#ffc861',15)}else rise(t*.6,2,(j,i)=>note(-26+i*9,-92-j*18,'#e6ecf8'))},
    snail:(u,t)=>{for(const m of [-60,44,58]){R(m/2,-5,3,5,'#f2e8d4');R(m/2-2,-9,7,4,'#c8412f');R(m/2-1,-8,1,1,'#fff');R(m/2+2,-7,1,1,'#fff')}const x=-34+u*60;at(x,0,1,()=>snail(t,1.25));at(x-30,0,1,()=>snail(t+1,.75,'#a5b05a'));at(74-u*30,0,-1,()=>{R(-2,-3,5,3,'#e8453c');R(0,-3,1,3,'#17110d');R(3,-2,1,2,'#17110d')});flit(x+4+sin(t)*20,-46+sin(t*1.7)*10,WING[1],t)},
    feeder:(u,t)=>{q.fillStyle='#6d4e34';q.fillRect(-3,-52,6,55);q.fillRect(-26,-54,52,4);q.fillRect(-22,-76,3,22);q.fillRect(19,-76,3,22);poly('#5a3f2a',[-34,-74],[0,-94],[34,-74]);if(E.snow)poly('#eaf1ff',[-34,-78],[0,-98],[34,-78],[20,-80],[0,-90],[-20,-80]);[-14,4].forEach((x,i)=>at(x,-54,i?-1:1,()=>sparrow(0,abs(sin(t*4+i*1.4)))));const k=(t*.25)%1;at(90-k*78,-90+k*36+sin(k*PI)*-14,-1,()=>sparrow(0,0,1,t));[-44,-62,46].forEach((x,i)=>at(x,0,i%2?1:-1,()=>sparrow(abs(sin(t*5+i)),ease(sin(t*2+i)*2))));at(70,0,-1,()=>squirrel(null,true,t))},
    // on the water
    frog:(u,t)=>{for(let i=0;i<8;i++)line('#6f7f3c',2,[-96+i*6,6],[-96+i*6+sin(t+i)*3,-30-(i*7)%16]);for(const x of [-40,8,56]){q.fillStyle='#4f8a3c';q.beginPath();q.ellipse(x,2,19,5,0,0,7);q.fill();q.fillStyle='#f7c6dc';q.fillRect(x+9,-5,7,5);q.fillStyle='#fff3f8';q.fillRect(x+11,-7,3,5)}const n=floor(t/2.2),k=t/2.2-n,P=[-40,8,56,8],a=P[n%4],b=P[(n+1)%4],j=cl((k-.62)/.3);at(a+(b-a)*j,-sin(j*PI)*34,b>a?1:-1,()=>frog(j>0&&j<1?2:0,k<.5&&sin(t*8)>0));dragonfly(20+sin(t*.9)*60,-46+sin(t*2.1)*12,t,'#3fb6d8');dragonfly(-30+sin(t*.9+2)*50,-66+sin(t*1.7)*10,t+2,'#e0605a')},
    bathe:(u,t)=>{const b=i=>sin(t*1.8+i)*2;q.fillStyle='#8a6748';q.fillRect(38,-8,62,4);for(const x of [44,66,90])q.fillRect(x,-8,3,18);const k=(t*.3)%1;if(k<.45)at(66,-8,-1,()=>man({...LOOK[2],kid:1,trunks:'#e8453c'},{arms:k>.3?[2.8,2.6]:[.3,-.3]}));else if(k<.62){const j=(k-.45)/.17;at(60-j*36,-8-sin(j*PI*.8)*34+j*8,-1,()=>man({...LOOK[2],kid:1,trunks:'#e8453c'},{arms:[2.9,2.9],legs:[.3,.2]}),-j*1.7)}else{const j=(k-.62)/.38;if(j<.5)for(let i=0;i<9;i++){const a=-PI*(i+.5)/9;R((24+cos(a)*j*46)/2,(sin(a)*sin(j*2*PI)*28)/2,1,2,'#eafaff')}}
      q.save();q.beginPath();q.rect(-140,-90,180,90);q.clip();at(-20,16+b(0),1,()=>man({...LOOK[0],trunks:'#33415f'},{arms:[1.8+sin(t*3)*.5,2.4]}));at(-52,18+b(2),-1,()=>man({...LOOK[4],trunks:'#e07fc0',hat:'long'},{arms:[1.9,1.3+sin(t*3)*.5]}));q.restore();const x=-96+sin(t*.35)*22;q.strokeStyle='#ffd27a';q.lineWidth=6;q.beginPath();q.ellipse(x,-3+b(4),14,5,0,0,7);q.stroke();at(x,-1+b(4),1,()=>{R(-2,-7,5,5,'#f2cba4');R(-2,-8,5,2,'#5a3820');R(-3,-3,7,2,'#4f9d6a')});q.fillStyle='rgba(255,255,255,.5)';for(const [i,w] of [[-36,34],[-70,30],[x-16,34]])q.fillRect(i,1,w,1.500)},
    sup:(u,t)=>{at(-70+u*140,sin(t*1.5)*1.5,1,()=>{R(-13,-1,27,2,'#ffb347');R(14,-2,2,1,'#ffb347');man({...LOOK[1],trunks:'#e8453c'},{arms:[.9+sin(t*2.4)*.5,.6+sin(t*2.4)*.5],legs:[.25,-.25],y:-1});line('#e8edf5',2,[6-sin(t*2.4)*8,-34],[14+sin(t*2.4)*13,6])})},
    ducks:(u,t)=>{const x=50-u*110;at(x,sin(t*2),-1,()=>duck(1));for(let i=0;i<4;i++)at(x+26+i*15,sin(t*2+i+1),-1,()=>duck(1,.55));at(x-34,sin(t*2+3),-1,()=>duck(0))},
    heron:(u,t)=>{for(let i=0;i<9;i++)line('#6f7f3c',2,[-52+i*6,6],[-52+i*6+sin(t+i)*3,-26-(i*7)%14]);const k=t%5;at(0,3,1,()=>heron(k>3.4&&k<3.9?ease(sin((k-3.4)*2*PI)):0))}};
  const WATER=new Set(['bathe','sup','ducks','heron','frog']);
  const SCENES=[['marmot','hives','hikers','gams','butterflies','rope','deer','sparrows','bikes','couple','squirrel','cows','yodel','hare','cat','ball','robin','dance','snail','glider','badger','owl','hedgehog','bear','boar'],
    ['ski','ibex','snowman','feeder','deer','board','squirrel','marten','hikers','gams','sled','owl','crib','hare','ski','feeder','bear','glider','board','couple'],
    ['bikes','frog','robin','hives','boar','sup','couple','cat','snake','ball','ducks','butterflies','hedgehog','bathe','hikers','squirrel','bear','heron','badger','sparrows','rope','sup','snail','marten','frog','deer','owl','dance']];
  const DARKS=[['witches','krampus','bats','snapper','krampusfire','owl','boar'],['krampus','krampusfire','bats','snapper','krampus','owl','witches'],['parade','krampus','snapper','bats','krampusfire','snake','witches']];
  const BASE=[-38,-88,-36];
  const ground=(l,X)=>BASE[l]+7*sin(X/170+l)+3.5*sin(X/71); // height of the quiet path the life moves on, seen from the lane
  let layer=null;
  // o: b, W, GY, t, level, seed, c (colours of this moment), night (0 to 1), low (less detail)
  function draw(x,o){
    const {b,W,GY,t,level:l,c,night,grim}=o,off=b*330*PAR,top=GY-FLOOR;lamps=[];
    if(!layer)layer=document.createElement('canvas');const w=Math.ceil(W);if(layer.width!==w||layer.height!==HIGH){layer.width=w;layer.height=HIGH}
    q=layer.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,w,HIGH);
    E={snow:l===1,dark:night>.35,stone:c.rock,stone2:c.shade,dirt:l===1?'#b9c6e0':'#7a5a3c',pine:'#2f5a3a',pine2:'#cfdcf2',leaf:l===2?'#b0762e':'#4f8a3c',leaf2:l===2?'#d99a3c':'#6aa84c',ice:'#e6eefb'};
    if(l===1){E.leaf='#4a5a78';E.leaf2='#6478a0'}if(grim){E.leaf='#1c1622';E.leaf2='#2a2030';E.pine='#16201c';E.pine2='#56607a'}
    const seen=[];for(let n=floor((off-220)/GAP);n<=(off+W+220)/GAP;n++){if(n<0)continue;const list=(grim?DARKS:SCENES)[l],name=list[(n+o.seed)%list.length],X=n*GAP+160+(n*97%60),sx=X-off;if(sx<-210||sx>W+210)continue;seen.push([name,X,sx,1-(sx+210)/(W+420),n])}
    const show=([name,X,sx,u,n],y)=>{q.save();q.translate(round(sx),round(y));S[name](u,t+n*1.7,E);q.restore()};
    for(const s of seen)if(WATER.has(s[0]))show(s,FLOOR-64);
    // the path itself: a meadow, a slope of snow or the shore of the lake
    const g=q.createLinearGradient(0,FLOOR+BASE[l]-10,0,HIGH);g.addColorStop(0,c.path);g.addColorStop(1,c.deep);q.fillStyle=g;q.beginPath();q.moveTo(0,HIGH);for(let i=0;i<=w+16;i+=16)q.lineTo(i,FLOOR+ground(l,i+off));q.lineTo(w+16,HIGH);q.fill();
    for(const s of seen)if(!WATER.has(s[0]))show(s,FLOOR+ground(l,s[1])+2);
    // between the scenes: flowers with butterflies and bees, fireflies when it gets dark, sparrows in the snow
    for(let n=floor((off-60)/GAP);n<=(off+W+60)/GAP;n++){const X=n*GAP+355+(n*53%50),sx=X-off;if(n<0||sx<-60||sx>W+60)continue;const y=FLOOR+ground(l,X)+2,s=t+n*2.3;q.save();q.translate(round(sx),round(y));
      if(grim){for(let i=0;i<3;i++){const h=5+(i*3+n)%4;R(-14+i*13,-h,2,h,'#cfc4b0');R(-17+i*13,-h-4,8,4,['#7a2a5a','#a8302c','#4a7a2a'][(i+n)%3]);R(-15+i*13,-h-3,1,1,'#e8ffb0');lamp(-26+i*26,-h*2-4,['#ff6ab0','#ff6a4a','#a8ff5a'][(i+n)%3],14)}for(let i=0;i<2;i++)bat(sin(s*1.1+i*2.5)*44,-50+sin(s*1.8+i)*16,s+i)}
      else if(l===1){if(n%2)for(const d of [-16,14])at(d,0,d<0?1:-1,()=>sparrow(abs(sin(s*5+d))*(sin(s+d)>0?1:0),ease(sin(s*1.6+d)*2)))}
      else{for(let i=0;i<4;i++)bloomy(-30+i*19,['#f08fc8','#ffffff','#7fb4ff','#ffb347'][(i+n)%4],7+(i*5+n)%7,t);if(night<.5){if(n%2)for(let i=0;i<3;i++)bee(sin(s*1.3+i*2)*30,-24+sin(s*2.1+i*1.7)*10,s+i,cos(s*1.3+i*2)<0?-1:1,.85);else for(let i=0;i<2;i++)flit(sin(s*.9+i*2.5)*34,-34+sin(s*1.5+i)*13,WING[(n+i)%5],s+i)}
        else for(let i=0;i<4;i++){const a=.5+.5*sin(s*1.5+i*1.9),fx=sin(s*.5+i*1.7)*52,fy=-30+sin(s*.8+i*2.6)*22;q.globalAlpha=a;q.fillStyle='#eaff9a';q.fillRect(fx-1.5,fy-1.5,3,3);q.globalAlpha=1;if(a>.25)lamp(fx,fy,'#d8f56a',6+14*a)}}q.restore()}
    q.globalCompositeOperation='source-atop';q.globalAlpha=.16+.42*night;q.fillStyle=c.haze;q.fillRect(0,0,w,HIGH);q.globalAlpha=1; // air lies between them and the way
    x.drawImage(layer,0,top);return lamps.map(([a,y,k,r])=>[a,y+top,k,r])}
  // a butterfly for the way itself, drawn into any picture
  const guest=(x,px,py,i,t,z=1)=>{const was=q;q=x;flit(px,py,WING[i%5],t,z);q=was};
  return{draw,S,SCENES,DARKS,PAR,K,guest,fish}})();
