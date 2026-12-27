// Who waits at the end of each level: three old legends of South Tyrol, drawn from small squares.
// Their life sinks with every note that is hit on the last stage. They never block the way, so nobody can fail because of them.
const BOSS=(()=>{
  const LIST=[
    {id:'laurin',name:'King Laurin',sub:'LORD OF THE ROSE GARDEN',c:'#ff7f9f',bits:['#ff5f8f','#ffd34f','#ffffff','#c93f5f']},
    {id:'witch',name:'The Snow Witch',sub:'SHE BRINGS THE COLD',c:'#8fdcff',bits:['#c9f0ff','#ffffff','#6fa8e8','#3f6fc4']},
    {id:'saltner',name:'The Saltner',sub:'KEEPER OF THE VINEYARDS',c:'#ffb347',bits:['#ff8a4a','#7fd36b','#a85cf0','#ffe2a0']}];
  const W=64,H=66,done={};
  const pic=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
  // a dark line around everything, so he stands out from every sky
  const rim=(c,col)=>{const s=pic(W,H,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,W,H)});return pic(W,H,x=>{for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])x.drawImage(s,a,b);x.drawImage(c,0,0)})};
  const eyes=(r,y,a,b,mad,c='#1b1c26')=>{r(a,y,3,mad?2:3,c);r(b,y,3,mad?2:3,c);r(a,y,1,1,'#fff');r(b,y,1,1,'#fff');for(let i=0;i<4;i++){r(a-1+i,y-3+(i>1?1:0),1,1,c);r(b+3-i,y-3+(i>1?1:0),1,1,c)}};
  const ART={
    laurin(r,up,ow){ // a small king with a very big beard, a cape of roses and a sceptre
      for(let i=0;i<30;i++){const w=14+i*.62;r(32-w,28+i,w*2,1,i%7===6?'#8c1f45':i<4?'#ffd27a':'#b92f5c');if(i>4)r(32-w,28+i,3,1,'#e8587f')}
      for(const [a,b] of [[14,42],[47,46],[18,53],[44,36],[50,55]]){r(a,b,4,4,'#ff8fb0');r(a+1,b+1,2,2,'#ffd3df')}
      r(22,30,20,22,'#5a3a8c');r(22,30,5,22,'#7a52b8');r(20,50,24,3,'#ffd34f');r(30,49,4,5,'#7fe3d6');r(23,57,7,4,'#3a2030');r(35,57,7,4,'#3a2030');
      r(21,16,22,15,'#f0bd94');r(21,16,5,15,'#ffd9b5');r(19,21,3,5,'#e0a57c');r(42,21,3,5,'#e0a57c');eyes(r,21,25,36,!ow);if(ow){r(24,20,5,1,'#1b1c26');r(35,20,5,1,'#1b1c26')}
      r(30,23,5,4,'#e8836f');r(31,23,2,2,'#ffb3a3');
      for(let i=0;i<20;i++){const w=i<5?12:12-(i-5)*.68;r(32-w,27+i,w*2,1,i%4===3?'#d9cdb8':'#f6efe0');r(32-w,27+i,2,1,'#fff')}r(27,28,11,2,ow?'#7a2030':'#c9b99c');if(ow)r(30,28,5,4,'#7a2030');
      r(20,11,24,5,'#e0a030');r(20,11,24,1,'#fff0b0');for(let i=0;i<5;i++){r(20+i*5,5+(i%2)*2,4,7,'#ffd34f');r(20+i*5,5+(i%2)*2,1,6,'#fff6cf');r(21+i*5,3+(i%2)*2,2,2,['#ff5f8f','#7fe3d6'][i%2])}
      const y=up?21:29;r(11,34,9,6,'#b92f5c');r(8,y+4,5,up?18:12,'#b92f5c');r(7,y,6,6,'#ffd9b5');r(8,y-14,3,34,'#c9963c');r(9,y-14,1,34,'#ffe79a');r(5,y-21,9,8,'#ff5f8f');r(7,y-19,5,4,'#ffd3df');r(8,y-22,3,1,'#ff8fb0');r(44,36,8,6,'#b92f5c');r(50,38,5,5,'#ffd9b5')},
    witch(r,up,ow){ // tall hat, long white hair, a staff of ice
      for(let i=0;i<32;i++){const w=9+i*.6;r(32-w,29+i,w*2,1,i%8===7?'#23448c':'#3566b8');r(32-w,29+i,4,1,'#6f9fe0');if(i>28)r(32-w,29+i,w*2,1,i%2?'#eaf8ff':'#c9ecff')}
      for(const [a,b] of [[27,38],[37,44],[23,50],[33,53],[43,55]]){r(a+1,b,1,3,'#dff4ff');r(a,b+1,3,1,'#dff4ff')}
      for(const s of [0,1])for(let i=0;i<26;i++){const a=s?41+Math.sin(i*.6)*1.4:18+Math.sin(i*.6)*1.4;r(a,17+i,5,1,i%5===4?'#b9cfe6':'#eef7ff')}
      r(22,17,20,16,'#bfe3ee');r(22,17,5,16,'#dcf5fa');eyes(r,22,25,36,!ow,'#1d3c7c');r(31,24,4,3,'#8fc4d8');r(33,26,5,2,'#8fc4d8');r(36,27,1,1,'#4f8fae');
      if(ow){r(28,29,8,3,'#28406e');r(30,29,2,1,'#fff')}else{r(27,29,10,1,'#28406e');r(26,28,1,1,'#28406e');r(37,28,1,1,'#28406e');r(33,30,2,1,'#fff')}
      r(12,14,40,3,'#1c3a78');r(12,14,40,1,'#5f8fdc');for(let i=0;i<15;i++){const w=11-i*.68;r(33+i*.35-w,13-i,w*2,1,i<3?'#eaf8ff':'#2a529c');if(i>2)r(33+i*.35-w,13-i,3,1,'#5f8fdc')}r(36,0,5,3,'#eaf8ff');
      const y=up?10:25;r(43,34,8,6,'#3566b8');r(49,y+4,5,up?27:14,'#3566b8');r(50,y,6,6,'#dcf5fa');r(52,y-6,2,34,'#7fc4ec');r(52,y-6,1,34,'#e6fbff');for(const [a,b,w,h] of [[52,-9,2,14],[46,-3,14,2]])r(a,Math.max(0,y+b),w,h,'#e6fbff');for(const [a,b] of [[48,-7],[56,-7],[48,1],[56,1]])r(a,Math.max(0,y+b),2,2,'#9fdcff');r(12,38,9,5,'#3566b8');r(9,40,5,5,'#dcf5fa')},
    saltner(r,up,ow){ // the watchman of the vines: feathers and fox tails on his hat, teeth around his neck, a halberd
      for(let i=0;i<26;i++){const w=12+i*.22;r(32-w,32+i,w*2,1,i%9===8?'#4a2f1c':'#7a4f2c');r(32-w,32+i,4,1,'#a5744a')}r(27,32,10,24,'#e9dfc8');r(27,32,2,24,'#c93f3f');r(35,32,2,24,'#c93f3f');r(19,48,26,3,'#2f5a2f');r(29,47,6,5,'#ffd34f');
      for(let i=0;i<7;i++)r(21+i*3.4,35+Math.sin(i/6*3.14)*5,2,3,'#fff6e2');r(22,57,8,5,'#33241a');r(35,57,8,5,'#33241a');
      r(22,18,20,15,'#e0a57c');r(22,18,5,15,'#f4c39c');eyes(r,22,25,36,!ow);r(30,24,5,4,'#d9715a');
      for(const s of [-1,1])for(let i=0;i<9;i++)r(32+s*(2+i)-1,28+Math.sin(i*.5)*1.5-(i>6?2:0),2,3,i%3===2?'#3a2416':'#5a3a22');if(ow)r(30,31,5,3,'#5a1c1c');
      r(11,14,42,5,'#33241a');r(11,14,42,1,'#6d4a30');r(20,7,24,8,'#4a3320');r(20,11,24,2,'#c93f3f');
      for(let i=0;i<9;i++){const a=14+i*4.2,h=10+Math.sin(i/8*3.14)*4;r(a,Math.max(0,13-h),3,h,['#7fd36b','#ffb347','#6fc3ff','#e8453c'][i%4]);r(a+1,Math.max(0,13-h),1,h,'#fff6dc')}
      for(const s of [0,1])for(let i=0;i<16;i++)r(s?50+Math.sin(i*.4)*2:9+Math.sin(i*.4)*2,16+i,5,1,i>12?'#fff1dc':i%4===3?'#c9601c':'#ee7f2d');
      const y=up?14:28;r(44,36,8,6,'#7a4f2c');r(50,y+4,5,up?25:12,'#7a4f2c');r(51,y,6,6,'#f4c39c');r(53,Math.max(0,y-14),2,48,'#6d4a30');for(let i=0;i<9;i++){r(55,Math.max(0,y-13)+i,i<5?1+i:9-i,1,'#dfe5ee');r(51-(i<3?i:0),Math.max(0,y-13)+i,2,1,'#8d96a8')}r(53,Math.max(0,y-18),2,5,'#fff');r(12,38,9,6,'#7a4f2c');r(9,41,5,5,'#f4c39c')}};
  function draw(level,up=false,ow=false){const L=LIST[level],k=L.id+up+ow;if(done[k])return done[k];return done[k]=rim(rim(pic(W,H,x=>ART[L.id]((a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b)+2,Math.max(1,Math.round(w)),Math.round(h))},up,ow)),'#14151d'),L.c)}
  return{LIST,draw,W,H,START:128};
})();
