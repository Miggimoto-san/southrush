// Who waits at the end of each level: old legends of South Tyrol, drawn from small squares. The last three only come out in MasterRush.
// Their life sinks with every note that is hit on the last stage. They never block the way, so nobody can fail because of them.
const BOSS=(()=>{
  const LIST=[
    {id:'laurin',name:'King Laurin',sub:'LORD OF THE ROSE GARDEN',c:'#ff7f9f',bits:['#ff5f8f','#ffd34f','#ffffff','#c93f5f']},
    {id:'witch',name:'The Snow Witch',sub:'SHE BRINGS THE COLD',c:'#8fdcff',bits:['#c9f0ff','#ffffff','#6fa8e8','#3f6fc4']},
    {id:'saltner',name:'The Saltner',sub:'KEEPER OF THE VINEYARDS',c:'#ffb347',bits:['#ff8a4a','#7fd36b','#a85cf0','#ffe2a0']},
    {id:'orco',name:'The Orco',sub:'HE KNOWS EVERY PATH AT NIGHT',c:'#a8ff5a',bits:['#a8ff5a','#4d3c62','#2c2240','#e8ffb0']},
    {id:'krampus',name:'The Krampus King',sub:'YOU HEARD HIS BELLS',c:'#ff5a4a',bits:['#ff5a4a','#ffd34f','#5a3a30','#ffffff']},
    {id:'snapper',name:'The Schnappviech',sub:'IT CAME FROM TRAMIN TO SNAP',c:'#ff9a4a',bits:['#ff9a4a','#8d6a50','#fff6dc','#d8404c']}];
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
      const y=up?14:28;r(44,36,8,6,'#7a4f2c');r(50,y+4,5,up?25:12,'#7a4f2c');r(51,y,6,6,'#f4c39c');r(53,Math.max(0,y-14),2,48,'#6d4a30');for(let i=0;i<9;i++){r(55,Math.max(0,y-13)+i,i<5?1+i:9-i,1,'#dfe5ee');r(51-(i<3?i:0),Math.max(0,y-13)+i,2,1,'#8d96a8')}r(53,Math.max(0,y-18),2,5,'#fff');r(12,38,9,6,'#7a4f2c');r(9,41,5,5,'#f4c39c')},
    orco(r,up,ow){ // a shaggy giant out of the forest: antlers of dead wood, green eyes, hands like roots
      for(let i=0;i<38;i++){const w=14+Math.sin(i/38*2.6)*11;r(32-w,22+i,w*2,1,i%5===4?'#1f1830':'#33284a');r(32-w,22+i,4,1,'#54436f')}
      for(let i=0;i<40;i++){const a=11+(i*13)%42,b=30+(i*7)%27;r(a,b,2,4,i%2?'#4d3c62':'#1f1830')}for(let i=0;i<12;i++)r(9+i*4,57+(i%3),3,5,i%2?'#33284a':'#1f1830');
      for(const s of [-1,1]){for(let i=0;i<17;i++)r(32+s*(9+i*.75)-1,19-i,3,2,i%4===3?'#8a6a4a':'#5f4632');for(const [a,b,n] of [[14,9,7],[18,4,5]])for(let i=0;i<n;i++)r(32+s*(a+i)-1,b-i*.5,2,2,'#5f4632')}
      for(const [a,s] of [[20,0],[35,1]]){r(a-1,25,11,9,'#0f0b18');r(a,26,9,7,ow?'#ffffff':'#a8ff5a');r(a+(ow?3:4-s),28,3,4,'#0f0b18');r(a+1,26,2,2,'#f4ffd8')}
      r(30,34,5,3,'#1a1228');const m=ow?9:up?7:4;r(19,40,27,m,'#0f0b18');for(let i=0;i<7;i++){r(20+i*4,40,2,3,'#fff6dc');if(m>5)r(22+i*4,40+m-3,2,3,'#e8dcc0')}if(m>5)r(26,40+m-3,12,2,'#a83a5a');
      const y=up?20:40;for(const s of [-1,1]){const x=32+s*26;for(let i=0;i<16;i++)r(32+s*(20+i*.4)-3,38+(y-38)*i/16,7,3,'#33284a');r(x-4,y-3,9,8,'#4d3c62');for(let k=0;k<4;k++)r(x-4+k*3,y+(up?-9:4),2,7,'#54436f')}},
    krampus(r,up,ow){ // horns that touch the clouds, a tongue down to the belt, a rod of birch and burning eyes
      for(let i=0;i<34;i++){const w=13+i*.3;r(32-w,30+i,w*2,1,i%6===5?'#1a0f0d':'#3a241e');r(32-w,30+i,3,1,'#6b463a')}for(let i=0;i<36;i++)r(19+(i*11)%28,33+(i*5)%26,1,4,i%2?'#5a3a30':'#1a0f0d');for(let i=0;i<9;i++){r(17-(i%2)*2,32+i*3,3,3,'#3a241e');r(45+(i%2)*2,32+i*3,3,3,'#3a241e')}
      for(const s of [-1,1])for(let i=0;i<30;i++){const k=i/29,x=32+s*(8+Math.sin(k*2.7)*17),w=Math.max(2,6-k*4);r(x-w/2,19-k*19+(k>.8?(k-.8)*10:0),w,2,i%5===4?'#7a5f3c':k>.75?'#fff6dc':'#d9c39a')}
      r(21,14,22,20,'#8a2c20');r(21,14,6,20,'#b8442f');r(39,16,4,18,'#5f1c16');r(20,12,24,4,'#1a0f0d');for(let i=0;i<8;i++)r(20+i*3,9+(i*5%4),3,5,'#1a0f0d');r(18,20,3,6,'#8a2c20');r(43,20,3,6,'#8a2c20');
      for(const a of [24,34]){r(a,19,7,2,'#1a0f0d');r(a,21,6,4,ow?'#ffffff':'#ffe14a');r(a+2,22,2,3,'#c9200c')}r(29,25,6,4,'#5f1c16');r(30,27,1,1,'#1a0f0d');r(33,27,1,1,'#1a0f0d');r(24,30,16,ow||up?5:3,'#1a0808');for(const a of [24,27,35,38])r(a,30,2,4,'#fff6dc');r(29,32,6,ow?18:12,'#ff3f52');r(30,32,2,ow?16:10,'#ff8f98');
      r(18,50,28,4,'#8a5a3a');for(let i=0;i<4;i++){r(19+i*7,51,5,5,'#ffc94a');r(19+i*7,51,2,2,'#fff3c0');r(21+i*7,56,1,2,'#5a3a10')}
      const y=up?16:36;for(let i=0;i<14;i++)r(47+i*.4,38+(y-38)*i/14,7,3,'#3a241e');r(51,y-2,7,7,'#6b463a');for(let k=0;k<6;k++)for(let i=0;i<16;i++)r(54+(k-2.5)*i*.09,y-3-i,1,1,k%2?'#a5744a':'#6d4a30');
      for(let i=0;i<9;i++)r(12-(i%2),40+i*2.4,3,2,i%2?'#8d96a8':'#dfe5ee');r(12,34,8,8,'#3a241e');r(9,37,6,6,'#6b463a')},
    snapper(r,up,ow){ // the beast of the Egetmann parade: a tower of fur, ribbons, cow horns and a wooden mouth
      for(let i=0;i<34;i++){const w=11+i*.36;r(36-w,31+i,w*2,1,i%6===5?'#3f2c22':i%2?'#755441':'#8a654e');r(36-w,31+i,4,1,'#a87f64')}for(let i=0;i<9;i++){const c=['#d8404c','#f2cd7c','#5fae6a','#5b8cf0','#ff8fb8'][i%5];r(26+(i*7)%22,36+(i*5)%22,2,7,c);r(25+(i*7)%22,35+(i*5)%22,4,2,c)}
      r(24,14,26,19,'#8a654e');r(24,14,6,19,'#a87f64');for(let i=0;i<14;i++)r(25+(i*5)%23,15+(i*7)%15,1,3,'#5f4333');for(const s of [0,1])for(let i=0;i<13;i++)r(s?47+Math.sin(i*.22)*8:25-Math.sin(i*.22)*8,14-i,4-i*.2,2,i%4===3?'#8a6f4a':'#ecdcb4');
      for(const a of [27,38]){r(a,16,8,7,'#fff6dc');r(a+(ow?3:1),18,4,4,'#c9200c');r(a+(ow?4:2),19,2,2,'#1a0808');r(a-1,14,9,2,'#3f2c22')}
      const o=ow?13:up?9:3;r(2,24,40,7,'#b8442f');r(2,24,40,2,'#e0704f');r(1,25,4,5,'#8a2c20');r(4,25,2,2,'#1a0808');for(let i=0;i<9;i++)r(4+i*4,31,2,3,'#fff6dc');
      r(6,31+o,36,6,'#94331f');r(6,31+o,36,1,'#d8604a');for(let i=0;i<8;i++)r(7+i*4,29+o,2,3,'#fff6dc');if(o>4){r(10,32,30,o-1,'#2a0c0c');r(12,30+o-3,24,3,'#ff6a7a');for(let i=0;i<9;i++)r(4+i*4,31,2,3,'#fff6dc')}
      r(26,62,8,3,'#1f1614');r(40,62,8,3,'#1f1614')}};
  function draw(level,up=false,ow=false){const L=LIST[level],k=L.id+up+ow;if(done[k])return done[k];return done[k]=rim(rim(pic(W,H,x=>ART[L.id]((a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b)+2,Math.max(1,Math.round(w)),Math.round(h))},up,ow)),'#14151d'),L.c)}
  return{LIST,draw,W,H,START:128};
})();
