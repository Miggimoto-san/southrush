// What stands in the way: things from the pastures, the snow and the vineyards of South Tyrol, and their dark cousins in MasterRush.
// Every one is as wide and as high as its place in the way needs it. Drawn pixel by pixel, nothing is loaded.
const THINGS=(()=>{
  const H=18,sheet=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
  const line=(c,col)=>{const w=c.width,h=c.height,s=sheet(w,h,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h)});return sheet(w,h,x=>{for(const [a,b] of [[0,-1],[1,0],[-1,0]])x.drawImage(s,a,b);x.drawImage(c,0,0)})};
  const {round,sin,cos,PI}=Math;
  const disc=(r,cx,cy,R,c,l)=>{for(let y=-R;y<=R;y++)for(let q=-R;q<=R;q++)if(q*q+y*y<=R*R+.8)r(cx+q,cy+y,1,1,l&&q+y<-R*.6?l:c)};
  const log=(r,cx,cy)=>{disc(r,cx,cy,2,'#d9a866','#f0cd94');r(cx,cy,1,1,'#8a5a30');for(const [a,b] of [[-2,0],[2,0],[0,2],[0,-2]])r(cx+a,cy+b,1,1,'#7a4a28')};
  const barrel=(r,x,y,w,h,[l,m,d],hoop)=>{for(let i=0;i<h;i++){const b=round(sin((i+.5)/h*PI)*1.6);r(x-b,y+i,w+b*2,1,m);r(x-b,y+i,3,1,l);r(x+w+b-3,y+i,3,1,d)}for(const k of [1,h-3])r(x-1,y+k,w+2,2,hoop);for(let i=3;i<w-2;i+=3)r(x+i,y+3,1,h-6,d)};
  const crate=(r,x,y,w,h)=>{r(x,y,w,h,'#8a5a30');for(let i=0;i<h;i+=4){r(x,y+i,w,3,'#c48a4c');r(x,y+i,w,1,'#e2b070')}r(x,y,2,h,'#a56c38');r(x+w-2,y,2,h,'#a56c38')};
  const straw=(r,x,y,w,h)=>{r(x,y,w,h,'#d9ac42');for(let i=0;i<w*h/3;i++)r(x+(i*7)%w,y+(i*5)%h,2,1,i%3?'#f2d47a':'#b0822c')};
  const snow=(r,x,y,w)=>{r(x,y,w,2,'#ffffff');r(x+1,y+2,w-3,1,'#cfe0f5')};
  const fish=(r,x,y,c='#8fa06a')=>{r(x,y,7,3,c);r(x+1,y-1,4,1,c);r(x+1,y+3,4,1,'#5f7046');r(x-3,y-1,2,5,c);r(x-1,y+1,1,1,c);r(x+5,y,1,1,'#fff');r(x+2,y,1,3,'#dfe6c0');r(x+4,y+1,1,2,'#dfe6c0')};
  const A={
    // Seiser Alm
    can:['milk can',18,r=>{r(4,6,10,12,'#a9b4c4');r(5,3,8,3,'#8d96a8');r(4,1,10,2,'#e3e9f1');r(5,7,2,10,'#f1f5fa');r(11,6,3,12,'#74809a');r(2,6,2,5,'#74809a');r(14,6,2,5,'#74809a');for(const [a,b,w] of [[7,9,2],[10,9,2],[7,10,5],[8,11,3],[9,12,1]])r(a,b,w,1,'#e8453c')}],
    hay:['hay bale',18,r=>{straw(r,1,5,16,13);r(4,5,1,13,'#c9433a');r(13,5,1,13,'#c9433a');for(const [a,b] of [[2,3],[6,4],[9,2],[12,4],[15,3]])r(a,b,2,2,'#f2d47a')}],
    fence:['fence',18,r=>{for(const a of [2,8,14]){r(a,2,3,16,'#7a5232');r(a,2,1,16,'#b5824e');r(a,1,2,1,'#b5824e')}for(const b of [5,11]){r(0,b,18,3,'#8f6038');r(0,b,18,1,'#cf9a60')}for(const [a,b] of [[3,6],[9,6],[15,6],[3,12],[9,12],[15,12]])r(a,b,1,1,'#3a2416')}],
    logs:['wood pile',18,r=>{for(const [a,b] of [[3,15],[9,15],[15,15],[6,10],[12,10],[9,5]])log(r,a,b)}],
    bell:['cow bell',18,r=>{r(4,0,10,3,'#7a2f2f');r(5,1,2,1,'#ffe2a0');r(8,1,2,1,'#ffe2a0');r(11,1,2,1,'#ffe2a0');r(7,3,4,2,'#8a5a18');for(let i=0;i<11;i++){const w=8+round(i*.65);r(9-w/2,5+i,w,1,i%5===4?'#c98a22':'#e8ae3c');r(9-w/2,5+i,2,1,'#fff0b0');r(9+w/2-2,5+i,2,1,'#a56c1c')}r(7,15,4,3,'#5a3a10');r(8,8,2,5,'#fff6dc');r(7,10,4,1,'#fff6dc')}],
    trough:['water trough',34,r=>{r(1,8,32,8,'#7a5232');r(1,8,32,1,'#cf9a60');r(1,12,32,1,'#5a3a22');r(3,9,28,2,'#5fb4e8');r(5,9,8,1,'#d9f2ff');r(20,9,5,1,'#d9f2ff');r(3,16,4,2,'#4a3020');r(27,16,4,2,'#4a3020');r(26,0,3,9,'#8f6038');r(26,0,1,9,'#cf9a60');r(20,3,6,2,'#8d96a8');r(20,5,1,4,'#bfe8ff');for(const [a,c] of [[4,'#ff8fb8'],[9,'#fff'],[14,'#ffd34f']]){r(a,13,2,2,c)}}],
    cart:['hay cart',34,r=>{straw(r,3,2,27,8);for(const [a,b] of [[5,1],[11,0],[18,1],[25,1]])r(a,b,3,1,'#f2d47a');r(1,10,31,3,'#8f6038');r(1,10,31,1,'#cf9a60');for(const a of [8,25]){disc(r,a,14,3,'#5a3a22');disc(r,a,14,2,'#b5824e');r(a,11,1,7,'#5a3a22');r(a-3,14,7,1,'#5a3a22')}}],
    // Pfelders
    mandl:['stone man',18,r=>{for(const [x,y,w,h,c] of [[1,14,16,4,'#7d879c'],[3,10,12,4,'#98a2b6'],[4,7,10,3,'#6f798e'],[5,3,8,4,'#a7b1c4'],[7,1,4,2,'#7d879c']]){r(x,y,w,h,c);r(x,y,w,1,'#d5dcea');r(x+w-2,y+1,2,h-1,'#525c72')}snow(r,5,2,8);snow(r,2,13,6);r(8,0,2,1,'#fff')}],
    ice:['ice crystal',18,r=>{const spike=(cx,top,w)=>{for(let y=top;y<18;y++){const k=(y-top)/(18-top)*w;r(cx-k,y,k*2+1,1,'#5fb4e8');r(cx-k,y,k+1,1,'#e8f9ff')}};spike(4,8,3);spike(14,7,3);spike(9,0,4)}],
    skis:['pair of skis',18,r=>{for(let i=0;i<16;i++){r(3+i*.72,1+i,2,2,i%5===2?'#fff':'#e8453c');r(13-i*.72,1+i,2,2,i%5===2?'#fff':'#3f8fe0')}r(0,14,18,4,'#eaf2ff');r(2,12,14,2,'#ffffff');r(0,17,18,1,'#b9cbe6')}],
    sign:['signpost',18,r=>{r(8,0,3,18,'#7a5232');r(8,0,1,18,'#b5824e');for(const [x,y,s] of [[1,3,-1],[4,9,1]]){r(x,y,13,4,'#e8b545');r(x,y,13,1,'#ffe79a');if(s<0)r(0,y+1,1,2,'#e8b545');else r(17,y+1,1,2,'#e8b545');r(x+3,y+1,3,1,'#c9302c');r(x+3,y+2,3,1,'#fff');r(x+7,y+2,4,1,'#5a3a10')}snow(r,7,0,5);snow(r,0,15,18)}],
    sledge:['sledge',18,r=>{r(2,2,2,15,'#8f6038');r(14,2,2,15,'#8f6038');r(2,1,2,1,'#cf9a60');r(14,1,2,1,'#cf9a60');for(const b of [3,7,11])r(1,b,16,2,b===7?'#d8404c':'#cf9a60');r(4,5,10,1,'#7a5232');r(0,15,18,3,'#eef4ff');r(1,14,8,1,'#ffffff')}],
    tree:['fallen spruce',34,r=>{r(1,10,30,6,'#6d4a30');r(1,10,30,1,'#a5744a');disc(r,31,13,2,'#d9a866','#f0cd94');for(let i=0;i<8;i++){r(2+i*3.4,5+i%2*2,4,6,'#2f5a3a');r(3+i*3.4,4+i%2*2,2,3,'#4b7f45')}snow(r,2,4,8);snow(r,13,5,8);snow(r,22,7,8);r(0,16,34,2,'#eef4ff')}],
    blocks:['avalanche',34,r=>{for(const [x,y,w,h] of [[0,8,12,10],[10,3,13,15],[22,7,12,11]]){r(x,y,w,h,'#bcd3ee');r(x,y,w,3,'#ffffff');r(x,y,3,h,'#e6f1ff');r(x+w-3,y+3,3,h-3,'#86a4cc')}r(15,8,4,3,'#7d879c');r(4,13,3,2,'#7d879c');r(26,12,4,2,'#7d879c')}],
    // Lake Kaltern
    barrel:['wine barrel',18,r=>{barrel(r,3,1,12,17,['#d99a5a','#a86430','#6d3a1c'],'#8d96a8');r(7,7,4,4,'#5a1c34');r(8,8,2,2,'#c9485a')}],
    grapes:['crate of grapes',18,r=>{for(let i=0;i<12;i++){const a=2+(i%6)*2.4+(i>5?1:0),b=i>5?2:5;r(a,b,3,3,'#472082');r(a,b,2,2,i%3?'#8f55dc':'#b58cff')}r(8,0,3,2,'#5fae4a');r(12,1,3,2,'#8fd36b');crate(r,1,8,16,10)}],
    apples:['crate of apples',18,r=>{for(let i=0;i<9;i++){const a=3+(i%5)*3+(i>4?1:0),b=i>4?3:6;disc(r,a,b,2,i%3===1?'#8fcf3c':'#e2322f',i%3===1?'#dcf58c':'#ff8a74')}crate(r,1,8,16,10);r(6,12,6,2,'#fff6e0')}],
    vine:['vine',18,r=>{r(8,1,2,17,'#7a5232');for(let i=0;i<14;i++)r(8+sin(i*.9)*3,3+i,2,1,'#4a3020');for(const [a,b] of [[1,2],[11,1],[3,7],[12,8],[1,11]]){r(a,b,5,4,'#4f8f24');r(a+1,b,3,1,'#a8e05a');r(a+2,b+4,1,1,'#4f8f24')}for(const [a,b] of [[3,12],[12,13]])for(const [e,f] of [[0,0],[2,0],[1,2]]){r(a+e,b+f,2,2,'#7a44c4');r(a+e,b+f,1,1,'#c9a2ff')}}],
    flask:['wine flask',18,r=>{r(7,0,4,2,'#8a5a30');r(7,2,4,4,'#3f7a4a');r(7,2,1,4,'#9fe0a8');disc(r,9,11,6,'#d9a24c','#f2cd7c');for(let i=0;i<5;i++)for(let j=0;j<5;j++)r(4+i*2.4+j%2,7+j*2,1,1,'#8a5a22');r(4,16,10,2,'#8a5a22');r(4,10,10,1,'#8a5a22')}],
    rack:['two barrels',34,r=>{barrel(r,2,2,12,15,['#d99a5a','#a86430','#6d3a1c'],'#8d96a8');barrel(r,20,2,12,15,['#c98548','#94552a','#5a2f16'],'#c9a24c');r(0,16,34,2,'#5a3a22');for(const a of [7,25]){r(a,8,3,3,'#5a1c34');r(a,8,1,1,'#ff8fb0')}}],
    wagon:['grape wagon',34,r=>{for(let i=0;i<20;i++){const a=4+(i%10)*2.7+(i>9?1:0),b=i>9?1:4;r(a,b,3,3,'#472082');r(a,b,2,2,i%4?'#8f55dc':'#b58cff')}crate(r,2,6,30,7);for(const a of [8,25]){disc(r,a,14,3,'#5a3a22');disc(r,a,14,2,'#b5824e');r(a,11,1,7,'#5a3a22');r(a-3,14,7,1,'#5a3a22')}}],
    // MasterRush, the witches' pasture
    stump:['old stump',18,r=>{r(3,6,12,12,'#2c2230');r(3,6,2,12,'#4d3c52');r(1,15,4,3,'#2c2230');r(13,14,4,4,'#2c2230');r(2,1,3,6,'#2c2230');r(12,2,3,5,'#2c2230');r(1,0,2,2,'#4d3c52');r(5,9,3,3,'#a8ff5a');r(10,9,3,3,'#a8ff5a');r(6,10,1,2,'#1a2a08');r(11,10,1,2,'#1a2a08');r(5,14,8,1,'#a8ff5a');for(const a of [6,9,11])r(a,14,1,2,'#2c2230')}],
    kettle:['witches\' kettle',18,r=>{disc(r,9,11,6,'#23242e','#565a6e');r(3,6,12,3,'#3a3d4c');r(4,5,10,2,'#8dff5a');r(6,3,3,3,'#8dff5a');r(11,2,2,2,'#c9ff9a');r(7,0,2,2,'#c9ff9a');for(const [a,h] of [[2,3],[6,4],[10,3],[14,4]]){r(a,18-h,2,h,'#ff7a2a');r(a,18-h+1,1,h-1,'#ffd34f')}}],
    thorns:['thorn bush',18,r=>{for(let k=0;k<5;k++)for(let i=0;i<15;i++){const a=1+k*3.6+sin(i*.6+k*2)*2.4;r(a,3+i,2,1,k%2?'#4a1f3a':'#6d2a4c');if(i%4===k%4)r(a+(i%8<4?-2:2),3+i,2,1,'#ff6f8a')}r(5,3,3,3,'#e8303a');r(12,6,3,3,'#e8303a');r(6,3,1,1,'#ffb0b8')}],
    embers:['burning trunk',34,r=>{r(1,9,32,8,'#2a1c1e');r(1,9,32,1,'#5a3c3a');for(let i=0;i<9;i++){r(3+i*3.3,12+i%3,2,1,'#ff8a2a');r(4+i*3.3,13+i%3,1,1,'#ffe27a')}for(let i=0;i<8;i++){const h=3+(i*5)%5;r(3+i*3.8,9-h,3,h,'#e8451c');r(4+i*3.8,10-h,1,h-1,'#ffd34f')}r(0,16,34,2,'#17101a')}],
    // MasterRush, the valley of the Krampus
    mask:['Krampus mask',18,r=>{for(const s of [-1,1])for(let i=0;i<9;i++)r(9+s*(4+sin(i/8*2.4)*4)-1,7-i*.8,3-i*.15,2,i%3?'#d9c39a':'#8a6f4a');r(4,5,10,10,'#7a2a22');r(4,5,3,10,'#a8402f');r(3,4,12,2,'#1f1614');r(5,7,3,2,'#ffe14a');r(10,7,3,2,'#ffe14a');r(6,8,1,1,'#200a08');r(11,8,1,1,'#200a08');r(8,9,2,2,'#4a1612');r(5,12,8,2,'#200a08');r(5,12,1,2,'#fff6dc');r(12,12,1,2,'#fff6dc');r(8,13,3,5,'#ff4a5a');r(2,15,3,3,'#4a3020');r(13,15,3,3,'#4a3020')}],
    chains:['chains',18,r=>{for(let j=0;j<4;j++)for(let i=0;i<6-j;i++){const a=1+j*1.3+i*2.8,b=14-j*3.4;r(a,b,3,3,'#8d96a8');r(a+1,b+1,1,1,'#20242f');r(a,b,2,1,'#dfe5ee')}r(6,0,6,4,'#c98a22');r(6,0,2,4,'#ffe79a');r(8,4,2,2,'#5a3a10');r(0,17,18,1,'#5a6272')}],
    blackice:['black ice',18,r=>{const spike=(cx,top,w)=>{for(let y=top;y<18;y++){const k=(y-top)/(18-top)*w;r(cx-k,y,k*2+1,1,'#1c2350');r(cx-k,y,k*.7+1,1,'#7f9cff')}};spike(4,7,3);spike(14,5,3);spike(9,0,4);r(8,9,2,2,'#ff4a5a')}],
    icewall:['black ice wall',34,r=>{const spike=(cx,top,w)=>{for(let y=top;y<18;y++){const k=(y-top)/(18-top)*w;r(cx-k,y,k*2+1,1,'#1c2350');r(cx-k,y,k*.7+1,1,'#7f9cff')}};[[4,8,4],[29,7,4],[23,2,4],[11,3,4],[17,0,5]].forEach(a=>spike(...a))}],
    // MasterRush, the night of the Egetmann
    rotten:['foul barrel',18,r=>{barrel(r,3,2,12,16,['#7d6a44','#5a4a30','#3a2e20'],'#4a5263');r(3,2,12,2,'#9dff5a');for(const [a,h] of [[4,8],[8,5],[12,10]]){r(a,3,2,h,'#7fe03c');r(a,3,1,h,'#d5ff9a')}r(6,0,2,2,'#c9ff8a');r(10,0,3,1,'#c9ff8a');r(1,17,16,1,'#5fae2a')}],
    fishbox:['box of old fish',18,r=>{fish(r,4,6);fish(r,9,3,'#a0a878');r(6,1,2,6,'#8fa06a');r(5,0,4,2,'#8fa06a');crate(r,1,9,16,9);r(4,12,1,4,'#9dff5a');r(12,11,1,5,'#9dff5a')}],
    deadvine:['dead vine',18,r=>{r(8,2,2,16,'#4a3c44');for(let i=0;i<15;i++){r(8+sin(i*.8)*5,2+i,2,1,'#2c222c');r(9+cos(i*.7)*6,2+i,1,1,'#6d5a66')}for(const [a,b] of [[2,4],[12,3],[3,11],[13,10]]){r(a,b,3,2,'#7a3a2a');r(a+1,b+2,1,1,'#5a261c')}r(5,8,2,2,'#c9ff5a');r(11,7,2,2,'#c9ff5a')}],
    fishheap:['heap of old fish',34,r=>{r(1,13,32,5,'#5f7046');for(const [a,b,c] of [[4,13],[13,14,'#a0a878'],[22,13],[9,9,'#a0a878'],[18,9],[14,5,'#8fa06a'],[25,10,'#a0a878']])fish(r,a,b,c);for(const [a,b] of [[6,4],[16,1],[27,5]])r(a,b,1,3,'#9dff5a')}]};
  const SETS=[[['can','fence','hay','bell','logs'],['trough','cart']],[['mandl','sign','skis','ice','sledge'],['tree','blocks']],[['barrel','apples','vine','grapes','flask'],['rack','wagon']],
    [['stump','kettle','thorns'],['embers']],[['mask','chains','blackice'],['icewall']],[['rotten','fishbox','deadvine'],['fishheap']]];
  const made={},pic=id=>made[id]||(made[id]=line(line(sheet(A[id][1]+4,H+2,x=>A[id][2]((a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(round(a)+2,round(b)+2,Math.max(1,round(w)),Math.max(1,round(h)))})),'#191a24'),'#fff1d6'));
  // Neighbours are never the same.
  const lot=(spikes,level)=>{let n=0,w=0;const [a,b]=SETS[level];for(const s of spikes)s.id=s.w>50?b[w++%b.length]:a[(n++*2+level)%a.length]};
  // The mark that says "jump here": an edelweiss, inlaid in the way in cross-stitch between two hearts
  const FL=['....w....','.ww.w.ww.','.wwwwwww.','..wyyyw..','wwwyoywww','..wyyyw..','.wwwwwww.','.ww.w.ww.','....w....'],HE=['r.r','rrr','.r.'],C={w:'#fffdf0',y:'#ffd34f',o:'#c9963c',r:'#ff6f86'};
  const mark=sheet(29,13,x=>{const sew=(a,X,Y)=>a.forEach((l,j)=>[...l].forEach((k,i)=>{if(k!=='.'){x.fillStyle=C[k];x.fillRect(X+i,Y+j,1,1)}}));for(let i=0;i<29;i+=2){const d=Math.abs(i-14)/14;x.fillStyle='#ffe2a0';x.fillRect(i,round(d*6),1,1);x.fillRect(i,12-round(d*6),1,1)}sew(FL,10,2);sew(HE,5,5);sew(HE,21,5)});
  return{pic,lot,mark,name:id=>A[id]?.[0]||'rock',SETS}})();
