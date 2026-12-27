// The clown of SouthRush in three costumes, and as himself once he is unlocked, drawn pixel by pixel. Nothing is loaded.
const HERO=(()=>{
  const PAL={k:'#20232b',w:'#fbf4e8',d:'#ddd0bd',r:'#e8846f',y:'#f2d27c',Y:'#c9963c',p:'#f4bba9',
    m:'#4b3a86',M:'#7560c4',L:'#a18cf0', s:'#7d8796',S:'#b9c2ce',W:'#eef3f8', h:'#c9b48d',H:'#f6ead0', g:'#2f6b4a',G:'#4b9a6b', f:'#e79a3c',F:'#ffd27a', u:'#6d4a30',U:'#9a6c45', b:'#3a2a20', v:'#6b7486',q:'#4a5263'};
  // Rows 10 to 28 of the jester from the app: face, collar, suit. Two letters of the suit (1, 2) and the boots (3) take the colours of the costume.
  const BODY=['.....kwwwwwwwwwwwwwwk.....','.....kwwkkwwwwwwkkwwk.....','.....kwkwwkwwwwkwwkwk.....','.....kwwwwwwrrwwwwwwk.....','.....kppwwwrrrrwwwppk.....','.....kppwwwwrrwwwwppk.....','.....kwwwwwwwwwwwwwwk.....','.....kwkwwwwwwwwwwkwk.....','.....kwwkwwwwwwwwkwwk.....','.....kwwwkkkkkkkkwwwk.....','......kwwwwwwwwwwwwk......','.......kkwwwwwwwwkk.......','....kcccccccccccccccck....','.....k11111112222222k.....','....k1111111122222222k....','....k111y1111222y2222k....','....kbbbbbbbYYbbbbbbbk....','.....k11111112222222k.....','......kkkkkkkkkkkkkk......'];
  const KIT={
    mage:{name:'Mage',size:.9,trait:'Longer light',dusk:.8,one:'#4b3a86',two:'#7560c4',boot:'#2d2550',collar:'#f2d27c',spark:['#ff5a4a','#ff9a5c','#ffd27a','#a18cf0'],top:14,
      hat:['................kkk.....','..............kkmMk.....','.............kmMMk......','............kmMMk.......','...........kmMMMk.......','..........kmMyMMMk......','.........kmMyyyMMk......','.........kmMMyMMMMk.....','........kmMMMMMMMMk.....','........kmMMMMMMyMMk....','.......kmMMMMMMyyyMk....','.......kyyyyyyyyyyyk....','....kkkkYYYYYYYYYYYkkk..','..kkmMMMMMMMMMMMMMMMMmk.','.kmMMLLLLLLLLLLLLLMMMMmk','..kkkkkkkkkkkkkkkkkkkkk.']},
    barbarian:{name:'Barbarian',size:1.05,trait:'Tough combo',dusk:1.2,one:'#7a5132',two:'#9a6c45',boot:'#4a3222',collar:'#c9b48d',spark:['#eef3f8','#b9c2ce','#f2d27c','#e79a3c'],top:10,
      hat:['.kk....................kk.','kHhk..................khHk','kHHhk................khHHk','.kHHhk...kkkkkkkk...khHHk.','.kkHHhkkksSSWWSSskkkhHHkk.','...kHHhkssSSWWSSsskhHHk...','....kkhksSSSWWSSSskhkk....','.....kkssSSSyySSSsskk.....','.....ksssSSyyyySSsssk.....','....kyyyyyyyyyyyyyyyyk....','....kYYkYYYkYYkYYYkYYk....']},
    hunter:{name:'Hunter',size:1,trait:'Double reach',dusk:1.2,one:'#2f6b4a',two:'#6d4a30',boot:'#3a2a20',collar:'#4b9a6b',spark:['#7fe3b0','#4b9a6b','#ffd27a','#f6ead0'],top:10,
      hat:['...................kfk....','..................kfFk....','.......kkkkkkkk..kfFk.....','.....kkgGGGGGGgkkkfFk.....','....kgGGGGGGGGGGgkfk......','...kgGGGGGGGGGGGGgk.......','...kgGGGGGGGGGGGGGgk......','...kgGGGGGGGGGGGGGGgk.....','...kgGGgggggggggGGGgk.....','...kgGgkkkkkkkkkkgGGgk....','...kgGk............kgGk...','...kgGk............kgGk...','...kgGk............kgGk...','....kgk............kgk....','....kgk............kgk....','....kgGk..........kGgk....']},
    clown:{name:'Clown',size:1,legend:true,trait:'Free shield',dusk:1,one:'#2f7d76',two:'#cfa24c',boot:'#4a5263',collar:'#fbf4e8',spark:['#ff8fb8','#7fe3d6','#ffd27a','#a18cf0','#8fe08a'],top:10,
      hat:['....yy..............yy....','...yyyy............yyyy...','....yyk............kyy....','.....kvk..........kqk.....','.....kvvk........kqqk.....','......kvvk......kqqk......','......kvvvk....kqqqk......','.....kvvvvvkkkkqqqqqk.....','.....kvvvvvvvqqqqqqqk.....','....kkyykyykyykyykyykk....']}};
  const put=(x,rows,ox,oy,map)=>rows.forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=(map&&map[ch])||PAL[ch]||'#f0f';x.fillRect(ox+i,oy+y,1,1)}}));
  const sheet=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
  const staff=sheet(13,48,x=>{
    put(x,['.....kkk.....','....kaBAk....','...kaBBAAk...','..kaBBAAAAk..','.ykaBAAAACky.','.yykAAAACkyy.','.kyykAACkyyk.','..kyykCkyyk..','...kyyyyyk...','....kYyYk....','.....kyk.....'],0,0,{a:'#ff9a8c',B:'#ffe3dc',A:'#ee3a3f',C:'#a51e32'});
    for(let y=11;y<48;y++){x.fillStyle=PAL.k;x.fillRect(4,y,5,1);x.fillStyle=y%11===3?PAL.y:PAL.U;x.fillRect(5,y,1,1);x.fillStyle=y%11===3?PAL.Y:PAL.u;x.fillRect(6,y,2,1)}});
  const axe=sheet(23,30,x=>{
    for(let y=2;y<30;y++){x.fillStyle=PAL.k;x.fillRect(10,y,4,1);x.fillStyle=y>22&&y%2?PAL.Y:PAL.U;x.fillRect(11,y,2,1)}
    put(x,['..kk.....kkk.....kk....','.kWSk....kyk....kSWk...','kWSSsk..kkykk..ksSSWk..','kWSSSskkkyyykkksSSSWk..','kWSSSSsssyyysssSSSSWk..','kWSSSSSssyYyssSSSSSWk..','kWSSSSsssyyysssSSSSWk..','kWSSSskkkyyykkksSSSWk..','kWSSsk..kkykk..ksSSWk..','.kWSk....kyk....kSWk...','..kk.....kkk.....kk....'],1,1)});
  const bow=sheet(32,24,x=>{
    put(x,['....................kkk.........','...................kSSsk........','....................kkSsk.......','......................kSsk......','.......................kSsk.....','.......................kSsk.....','........................kSsk....','........................kSsk....','...kkkkkkkkkkkkkkkkkkkkkkSskkk..','..kUUUUUUUUUyUUUUUUUUyUUUSsWWWk.','.kUuuuuuuuuuYuuuuuuuuYuuuSsWWWWk','.kuukkkkkkkkkkkkkkkkkkkkkSskkkk.','.kuuk....kyk............kSsk....','.kuk.....kk.............kSsk....','..k....................kSsk.....','.......................kSsk.....','......................kSsk......','....................kkSsk.......','...................kSSsk........','....................kkk.........'],0,2);
    x.fillStyle='#e9dfc8';for(let i=0;i<9;i++){x.fillRect(20-Math.round(i*.7)+0,4+i,1,1);x.fillRect(20-Math.round(i*.7),20-i,1,1)}});
  const mallet=sheet(27,34,x=>{ // a very big toy hammer
    for(let y=12;y<34;y++){x.fillStyle=PAL.k;x.fillRect(11,y,5,1);x.fillStyle=y%6<3?'#fbf4e8':'#ff6f91';x.fillRect(12,y,3,1)}
    x.fillStyle=PAL.k;x.fillRect(1,0,25,14);x.fillRect(0,1,27,12);x.fillStyle='#e8453c';x.fillRect(5,1,17,12);x.fillStyle='#ff8a7a';x.fillRect(5,2,17,3);x.fillStyle='#a51e32';x.fillRect(5,10,17,3);
    for(const [a,l] of [[1,0],[22,1]]){x.fillStyle='#ffd27a';x.fillRect(a,1,4,12);x.fillStyle=l?'#c9963c':'#fff0c4';x.fillRect(a+(l?2:0),2,1,10)}
    put(x,['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.'],10,4,{y:'#ffe9a8'})});
  // W × H: size of the picture in pixels; the feet stand on row FOOT, the middle of the body is column MID.
  const W=84,H=77,FOOT=68,MID=38;
  const buf=sheet(W,H,()=>{}),b=buf.getContext('2d');b.imageSmoothingEnabled=false;
  let big=1; // the weapon grows with its power
  const held=(img,px,py,ax,ay,rot,flip)=>{b.save();b.translate(Math.round(px),Math.round(py));b.rotate(rot);b.scale(flip?-big:big,big);b.drawImage(img,-ax,-ay);b.restore()};
  const glove=(x,y)=>put(b,['.kkk.','kwwwk','kwwdk','.kkk.'],Math.round(x)-2,Math.round(y)-2);
  // run: phase of the steps (or null when he stands), air: speed upwards (−1 to 1, or null on the ground), hit: 0 to 1 through a strike, t: seconds
  // bare: without his weapon, power: 0 to 5, how strong the weapon has become
  function draw(kind,{run=null,air=null,hit=-1,t=0,bare=false,power=0}={}){big=1+.05*power;
    const K=KIT[kind],map={1:K.one,2:K.two,c:K.collar,b:PAL.b};b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);
    const bob=run===null?Math.round(Math.sin(t*3)*.6):Math.round(Math.abs(Math.sin(run*Math.PI))*-2),ox=MID-13,oy=FOOT-23+bob; // oy: first row of the face
    const s=hit<0?0:Math.sin(Math.min(1,hit)*Math.PI);
    // cape: flutters behind him
    if(!bare){const c=kind==='mage'?['#3a2c6b','#4b3a86']:kind==='barbarian'?['#5a3c26','#7a5132']:kind==='clown'?['#8a6a2c','#cfa24c']:['#234f38','#2f6b4a'];
      for(let i=0;i<15;i++){const sway=Math.round(Math.sin(t*9-i*.35)*(i/6)),len=run===null&&air===null?7-i*.3:9+i*.35;b.fillStyle=c[i%5===4?1:0];b.fillRect(ox+6-Math.round(len*(i/14))+sway*(i>4),oy+12+i*.75|0,Math.round(len),1)}}
    // the weapon behind the body: the barbarian's second axe
    if(kind==='barbarian'&&!bare){const r=hit<0?-.5+Math.sin(t*3)*.05:-.5-hit*Math.PI*2;held(axe,ox+2,oy+16,12,24,r);glove(ox+2,oy+16)}
    // legs and boots
    const leg=(at,ph)=>{let dx=0,dy=0;if(air!==null){dx=at<13?-2:3;dy=at<13?-1:-3}else if(run!==null){dx=Math.round(Math.cos(ph)*5);dy=Math.min(0,Math.round(-Math.sin(ph)*4))}
      const top=oy+18,foot=FOOT-3+dy,x0=ox+at;for(let y=top;y<foot;y++){const k=(y-top)/Math.max(1,foot-top);b.fillStyle=PAL.k;b.fillRect(Math.round(x0+dx*k)-1,y,5,1);b.fillStyle=K.boot;b.fillRect(Math.round(x0+dx*k),y,3,1)}
      b.fillStyle=PAL.k;b.fillRect(x0+dx-2,foot-1,8,4);b.fillStyle=K.boot;b.fillRect(x0+dx-1,foot,6,2)};
    leg(8,(run||0)*Math.PI);leg(15,((run||0)+1)*Math.PI);
    put(b,BODY,ox,oy,map);
    put(b,K.hat,ox+(kind==='mage'?1:0),oy-K.top+(kind==='hunter'?0:kind==='barbarian'?-0:-1)+(air!==null&&air<0?-1:0),map);
    if(kind==='barbarian'){for(let i=0;i<9;i++){b.fillStyle=i%2?'#c9b48d':'#a08a62';b.fillRect(ox+4+i*2,oy+12,2,2+(i*7%3))}}
    // the weapon in front
    const hx=ox+23,hy=oy+16;
    if(bare){glove(hx-1+Math.sin(t*9),hy-4+Math.cos(t*9)*2);glove(ox+2,hy-2)}
    else if(kind==='mage'){held(staff,hx+s*5,hy+1-s*3,6.5,27,.1+Math.sin(t*3)*.03+s*1.15);glove(hx+s*5,hy+1-s*3)}
    else if(kind==='barbarian'){const r=hit<0?.45+Math.sin(t*3+1)*.05:.45+hit*Math.PI*2;held(axe,hx+s*3,hy,12,24,r);glove(hx+s*3,hy)}
    else if(kind==='clown'){const r=hit<0?.4+Math.sin(t*3)*.05:hit<.3?.4-hit*4:-.8+(hit-.3)*3.6;held(mallet,hx+s*6,hy-s*4,13.5,29,r);glove(hx+s*6,hy-s*4)}
    else{const back=hit<0?0:hit<.25?-6*hit*4:-6*(1-hit);held(bow,ox+13+back,oy+16,5,11,-.06+Math.sin(t*3)*.02-(hit>=0?.12*s:0));glove(ox+14+back,oy+18);glove(ox+22+back,oy+17)}
    return buf}
  return{KIT,draw,ARMS:{mage:staff,barbarian:axe,hunter:bow,clown:mallet},W,H,FOOT,MID,PAL,kinds:Object.keys(KIT)};
})();
