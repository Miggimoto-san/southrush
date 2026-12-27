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
  const axeArt=map=>sheet(23,30,x=>{
    for(let y=2;y<30;y++){x.fillStyle=PAL.k;x.fillRect(10,y,4,1);x.fillStyle=y>22&&y%2?PAL.Y:PAL.U;x.fillRect(11,y,2,1)}
    put(x,['..kk.....kkk.....kk....','.kWSk....kyk....kSWk...','kWSSsk..kkykk..ksSSWk..','kWSSSskkkyyykkksSSSWk..','kWSSSSsssyyysssSSSSWk..','kWSSSSSssyYyssSSSSSWk..','kWSSSSsssyyysssSSSSWk..','kWSSSskkkyyykkksSSSWk..','kWSSsk..kkykk..ksSSWk..','.kWSk....kyk....kSWk...','..kk.....kkk.....kk....'],1,1,map)});
  const bowArt=map=>sheet(32,24,x=>{
    put(x,['....................kkk.........','...................kSSsk........','....................kkSsk.......','......................kSsk......','.......................kSsk.....','.......................kSsk.....','........................kSsk....','........................kSsk....','...kkkkkkkkkkkkkkkkkkkkkkSskkk..','..kUUUUUUUUUyUUUUUUUUyUUUSsWWWk.','.kUuuuuuuuuuYuuuuuuuuYuuuSsWWWWk','.kuukkkkkkkkkkkkkkkkkkkkkSskkkk.','.kuuk....kyk............kSsk....','.kuk.....kk.............kSsk....','..k....................kSsk.....','.......................kSsk.....','......................kSsk......','....................kkSsk.......','...................kSSsk........','....................kkk.........'],0,2,map);
    x.fillStyle='#e9dfc8';for(let i=0;i<9;i++){x.fillRect(20-Math.round(i*.7)+0,4+i,1,1);x.fillRect(20-Math.round(i*.7),20-i,1,1)}});
  const malletArt=([light,main,deep])=>sheet(27,34,x=>{ // a very big toy hammer
    for(let y=12;y<34;y++){x.fillStyle=PAL.k;x.fillRect(11,y,5,1);x.fillStyle=y%6<3?'#fbf4e8':'#ff6f91';x.fillRect(12,y,3,1)}
    x.fillStyle=PAL.k;x.fillRect(1,0,25,14);x.fillRect(0,1,27,12);x.fillStyle=main;x.fillRect(5,1,17,12);x.fillStyle=light;x.fillRect(5,2,17,3);x.fillStyle=deep;x.fillRect(5,10,17,3);
    for(const [a,l] of [[1,0],[22,1]]){x.fillStyle='#ffd27a';x.fillRect(a,1,4,12);x.fillStyle=l?'#c9963c':'#fff0c4';x.fillRect(a+(l?2:0),2,1,10)}
    put(x,['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.'],10,4,{y:'#ffe9a8'})});
  // Every weapon has six shapes, one for each level: it grows, takes the colour of its level and gets new parts.
  const TIER=[['#ff8a7a','#e8453c','#a51e32'],['#dcffe8','#35c777','#17744a'],['#dff2ff','#3f9df5','#1d4f9c'],['#f0dcff','#a85cf0','#5a2a9c'],['#fff4c4','#ffb52e','#b0641a'],['#ffffff','#ff7fc8','#8a4be0']],GLOW=['#ffb08a','#6ff0a8','#6fc3ff','#c58cff','#ffc24a','#ff9fe0'];
  const rim=(c,col)=>{const w=c.width+2,h=c.height+2,s=sheet(w,h,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h)});return sheet(w,h,x=>{for(const [a,b] of [[0,1],[2,1],[1,0],[1,2]])x.drawImage(s,a,b);x.drawImage(c,1,1)})};
  const grow=(c,k,top=0)=>sheet(Math.round(c.width*k),Math.round(c.height*k)+top,x=>{x.imageSmoothingEnabled=false;x.drawImage(c,0,top,Math.round(c.width*k),Math.round(c.height*k))});
  const forged={};
  function arm(kind,p=0){
    const key=kind+p;if(forged[key])return forged[key];const [l,m,d]=TIER[p],k=[1,1,1.07,1.07,1.14,1.14][p];let c,ax,ay;
    if(kind==='mage'){
      if(!p){c=staff;ax=6.5;ay=27}
      else{ // the gem grows a little, its golden claws become horns and then wings
        const R=3+Math.ceil(p/2),cx=R+9,cy=R+7,end=cy+R+37;ax=cx+.5;ay=cy+R+16;
        c=sheet(cx*2+1,end,x=>{const dot=(a,b,s,q)=>{x.fillStyle=q;x.fillRect(Math.round(a),Math.round(b),s,s)},T=0,hn=R+(p>>1);
          for(let y=cy+R;y<end;y++){const g=(y-cy-R)%11<2;x.fillStyle=g?PAL.y:PAL.U;x.fillRect(cx-1-T,y,1+T,1);x.fillStyle=g?PAL.Y:PAL.u;x.fillRect(cx,y,2+T,1)}
          for(let a=8;a<=172;a+=5){const u=a*Math.PI/180;dot(cx+Math.cos(u)*(R+2)-.5,cy+Math.sin(u)*(R+2)-.5,2,a<90?PAL.Y:PAL.y)}
          if(p>1)for(const s of [-1,1])for(let i=0;i<hn;i++)dot(cx+s*(R+2+Math.sin(i/hn*3)*1.6)-.5,cy-i*.9,i<R?2:1,s<0?PAL.y:PAL.Y);
          if(p>3)for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<4-r;i++)dot(cx+s*(R+3+i),cy+3-r*3-i*.8,s<0?1:1,i%2?PAL.y:'#fff6dc');
          for(let y=-R;y<=R;y++)for(let q=-R;q<=R;q++){const o=Math.max(Math.abs(q),Math.abs(y),(Math.abs(q)+Math.abs(y))*.72);if(o>R)continue;x.fillStyle=o>R-1?d:q+y<-R*.7?l:q+y>R*.6?d:Math.abs(q-y)<1.2?l:m;x.fillRect(cx+q,cy+y,1,1)}
          x.fillStyle='#ffffff';x.fillRect(cx-Math.round(R*.5),cy-Math.round(R*.55),p>2?3:2,2);x.fillRect(cx-Math.round(R*.55),cy-Math.round(R*.1),1,p>2?2:1);
          if(p>4)for(const [a,b] of [[0,-R-5],[-R*.6,-R-3],[R*.6,-R-3]])for(const [e,f] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])dot(cx+a+e,cy+b+f,1,e||f?l:'#ffffff')})}}
    else if(kind==='barbarian'){const base=axeArt(p?{W:l,s:p>2?d:PAL.s,y:m,Y:d}:null);
      const top=p>2?p:0;c=p?grow(base,k,top):base;ax=12*k;ay=24*k+top;
      if(p){const x=c.getContext('2d'),mx=Math.round(12*k),my=Math.round(7.5*k)+top;
        for(const s of [-1,1]){for(const [a,b] of p>1?[[6,0],[7,-1],[7,1],[8,0]]:[[7,0]]){x.fillStyle=l;x.fillRect(Math.round(mx+s*a*k*.9)-1,Math.round(my+b*k),2,2)}
          if(p>3)for(let i=0;i<3;i++){x.fillStyle=i%2?l:m;x.fillRect(mx+s*Math.round(10*k)-(s<0?0:1),my-4+i*4,1,2)}}
        if(p>2)for(let i=0;i<top+2;i++){const w=Math.max(1,Math.round((i+1)*.55));x.fillStyle=PAL.k;x.fillRect(mx-w-1,i,w*2+2,1);x.fillStyle=i<3?l:m;x.fillRect(mx-w,i,w*2,1)}}}
    else if(kind==='hunter'){const base=bowArt(p?{W:l,S:p>2?l:PAL.S,s:p>1?m:PAL.s,y:m,Y:d}:null);
      const two=p>2?sheet(37,24,x=>{x.drawImage(base,19,0,13,24,24,0,13,24);x.drawImage(base,0,0)}):base; // a second bow in front of the first
      c=p?grow(two,k):base;ax=5*k;ay=11*k;
      if(p){const x=c.getContext('2d'),w=Math.round((p>2?35:31)*k);x.fillStyle=l;for(let i=0;i<2+(p>>1);i++)x.fillRect(w-i-2,Math.round(11.5*k)-Math.ceil(i/2),1,1+i);if(p>3)for(const y of [4,18]){x.fillStyle=PAL.U;x.fillRect(Math.round(8*k),Math.round(y*k),Math.round(18*k),2);x.fillStyle=l;x.fillRect(Math.round(25*k),Math.round(y*k)-1,3,4)}}}
    else{const base=malletArt(TIER[p]);c=p?grow(base,k):base;ax=13.5*k;ay=29*k;
      if(p>2){const x=c.getContext('2d');for(const y of [0,.9])for(let i=0;i<5;i++){x.fillStyle=i%2?l:'#ffd27a';x.fillRect(Math.round((4+i*4.4)*k),Math.round((y?12:0)*k),2,2)}}}
    if(p){c=rim(c,GLOW[p]);ax+=1;ay+=1}
    return forged[key]={c,ax,ay}}
  // Other colours for all heroes: one,two = suit, the rest replaces the letters of the hats.
  const SKINS={
    tracht:{mage:{m:'#2f4a2c',M:'#4b7f45',L:'#8fbf6a',y:'#f6f1e6',Y:'#c93f3a',one:'#8a5a34',two:'#a5744a',boot:'#3a2a20',collar:'#ffffff',cape:['#2f4a2c','#4b7f45']},barbarian:{s:'#2f4a2c',S:'#4b7f45',W:'#8fbf6a',y:'#f6f1e6',Y:'#c93f3a',one:'#8a5a34',two:'#a5744a',boot:'#3a2a20',cape:['#2f4a2c','#4b7f45']},hunter:{g:'#6d4a30',G:'#9a6c45',f:'#f6f1e6',F:'#ffffff',one:'#c93f3a',two:'#8a5a34',boot:'#3a2a20',collar:'#ffffff',cape:['#4a3222','#6d4a30']},clown:{v:'#4b7f45',q:'#8a5a34',y:'#f6f1e6',Y:'#c93f3a',one:'#8a5a34',two:'#a5744a',boot:'#3a2a20',cape:['#2f4a2c','#4b7f45']}},
    vintner:{mage:{m:'#a8803c',M:'#dcb868',L:'#ffe9ae',y:'#7a44c4',Y:'#472082',one:'#2450b0',two:'#3a6fe0',boot:'#3a2a20',collar:'#f6f1e6',cape:['#472082','#7a44c4']},barbarian:{s:'#a8803c',S:'#dcb868',W:'#ffe9ae',y:'#7a44c4',Y:'#472082',one:'#2450b0',two:'#3a6fe0',boot:'#3a2a20',cape:['#472082','#7a44c4']},hunter:{g:'#a8803c',G:'#dcb868',f:'#7a44c4',F:'#c9a2ff',one:'#2450b0',two:'#3a6fe0',boot:'#3a2a20',collar:'#f6f1e6',cape:['#472082','#7a44c4']},clown:{v:'#7a44c4',q:'#dcb868',y:'#8fcf3c',Y:'#4f8f24',one:'#2450b0',two:'#3a6fe0',boot:'#3a2a20',cape:['#472082','#7a44c4']}},
    rescue:{mage:{m:'#a51e2a',M:'#e2323a',L:'#ffffff',y:'#ffffff',Y:'#d9dde6',one:'#e2323a',two:'#c2242e',boot:'#20242f',collar:'#ffd34f',cape:['#20242f','#4a5263']},barbarian:{s:'#c2242e',S:'#f04a4a',W:'#ffffff',y:'#ffffff',Y:'#d9dde6',one:'#e2323a',two:'#c2242e',boot:'#20242f',cape:['#20242f','#4a5263']},hunter:{g:'#a51e2a',G:'#e2323a',f:'#ffd34f',F:'#ffffff',one:'#e2323a',two:'#20242f',boot:'#20242f',collar:'#ffffff',cape:['#20242f','#4a5263']},clown:{v:'#e2323a',q:'#f6f1e6',y:'#ffd34f',Y:'#c9963c',one:'#e2323a',two:'#f6f1e6',boot:'#20242f',cape:['#20242f','#4a5263']}},
    krampus:{mage:{m:'#1f1614',M:'#3b2622',L:'#6d4238',y:'#ff5a3a',Y:'#a51e1e',one:'#2a1a18',two:'#4a2a22',boot:'#120c0c',collar:'#8a5a3a',cape:['#6d1418','#a51e1e']},barbarian:{h:'#5a4632',H:'#c9b48d',s:'#1f1614',S:'#3b2622',W:'#6d4238',y:'#ff5a3a',Y:'#a51e1e',one:'#2a1a18',two:'#4a2a22',boot:'#120c0c',cape:['#6d1418','#a51e1e']},hunter:{g:'#1f1614',G:'#3b2622',f:'#ff5a3a',F:'#ffb08a',one:'#2a1a18',two:'#4a2a22',boot:'#120c0c',collar:'#8a5a3a',cape:['#6d1418','#a51e1e']},clown:{v:'#3b2622',q:'#a51e1e',y:'#e9dcc4',Y:'#ff5a3a',one:'#2a1a18',two:'#4a2a22',boot:'#120c0c',cape:['#6d1418','#a51e1e']}},
    winter:{mage:{m:'#24527f',M:'#3f86bd',L:'#a9e0ff',y:'#eaf6ff',Y:'#9cc8e6',one:'#24527f',two:'#3f86bd',boot:'#1c3450',cape:['#1f456b','#2f6a9c']},barbarian:{s:'#6d8fb0',S:'#a9d3ee',W:'#f4fbff',y:'#eaf6ff',Y:'#8fb9d8',one:'#33597f',two:'#5f8fb8',boot:'#22394f',cape:['#27486a','#3d6d99']},hunter:{g:'#2a6a8c',G:'#4fa3c7',f:'#9cc8e6',F:'#ffffff',one:'#2a6a8c',two:'#6f8da3',boot:'#22394f',cape:['#1d4d68','#2a6a8c']},clown:{v:'#3b78ad',q:'#9ccbe8',y:'#eaf6ff',Y:'#9cc8e6',one:'#3b78ad',two:'#9ccbe8',boot:'#22394f',cape:['#2f6a9c','#7fb4d8']}},
    neon:{mage:{m:'#161a2c',M:'#2a3152',L:'#58f0d6',y:'#ff6fb0',Y:'#b93f7c',one:'#161a2c',two:'#2a3152',boot:'#58f0d6',cape:['#b93f7c','#ff6fb0']},barbarian:{s:'#1b2034',S:'#39436b',W:'#58f0d6',y:'#ff6fb0',Y:'#b93f7c',one:'#1b2034',two:'#39436b',boot:'#58f0d6',cape:['#1c8f80','#58f0d6']},hunter:{g:'#161a2c',G:'#2f3960',f:'#ff6fb0',F:'#ffc0dd',y:'#58f0d6',one:'#161a2c',two:'#2f3960',boot:'#ff6fb0',cape:['#1c8f80','#58f0d6']},clown:{v:'#2a3152',q:'#ff6fb0',y:'#58f0d6',Y:'#1c8f80',one:'#2a3152',two:'#ff6fb0',boot:'#58f0d6',cape:['#b93f7c','#ff6fb0']}},
    gold:{mage:{m:'#7d4a12',M:'#d09a2e',L:'#ffe79a',y:'#fff8dc',Y:'#ffd27a',one:'#a8701c',two:'#e8b545',boot:'#6b3f12',cape:['#8a5a18','#d09a2e']},barbarian:{s:'#a87a22',S:'#f0c556',W:'#fff3c0',y:'#fff8dc',Y:'#d09a2e',one:'#a8701c',two:'#e8b545',boot:'#6b3f12',cape:['#8a2f3c','#c9485a']},hunter:{g:'#8a5f16',G:'#e0ad3c',f:'#fff3c0',F:'#ffffff',one:'#a8701c',two:'#e8b545',boot:'#6b3f12',cape:['#8a5a18','#d09a2e']},clown:{v:'#b47b1e',q:'#ffd873',y:'#fff8dc',Y:'#d09a2e',one:'#b47b1e',two:'#ffd873',boot:'#6b3f12',cape:['#8a2f3c','#c9485a']}}};
  let look='';
  // W × H: size of the picture in pixels; the feet stand on row FOOT, the middle of the body is column MID.
  const W=128,H=116,FOOT=74,MID=60;
  const buf=sheet(W,H,()=>{}),b=buf.getContext('2d');b.imageSmoothingEnabled=false;
  const held=(a,px,py,rot)=>{b.save();b.translate(Math.round(px),Math.round(py));b.rotate(rot);b.drawImage(a.c,-a.ax,-a.ay);b.restore()};
  const glove=(x,y)=>put(b,['.kkk.','kwwwk','kwwdk','.kkk.'],Math.round(x)-2,Math.round(y)-2);
  // run: phase of the steps (or null when he stands), air: speed upwards (−1 to 1, or null on the ground), hit: 0 to 1 through a strike, t: seconds
  // bare: without his weapon, power: 0 to 5, how strong the weapon has become
  function draw(kind,{run=null,air=null,hit=-1,t=0,bare=false,power=0,skin=look}={}){
    const Q=SKINS[skin]?.[kind],K=Q?{...KIT[kind],...Q}:KIT[kind],tool=arm(kind,power),map={...Q,1:K.one,2:K.two,c:K.collar,b:PAL.b};b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);
    const bob=run===null?Math.round(Math.sin(t*3)*.6):Math.round(Math.abs(Math.sin(run*Math.PI))*-2),ox=MID-13,oy=FOOT-23+bob; // oy: first row of the face
    const s=hit<0?0:Math.sin(Math.min(1,hit)*Math.PI);
    // cape: flutters behind him
    if(!bare){const c=Q?Q.cape:kind==='mage'?['#3a2c6b','#4b3a86']:kind==='barbarian'?['#5a3c26','#7a5132']:kind==='clown'?['#8a6a2c','#cfa24c']:['#234f38','#2f6b4a'];
      for(let i=0;i<15;i++){const sway=Math.round(Math.sin(t*9-i*.35)*(i/6)),len=run===null&&air===null?7-i*.3:9+i*.35;b.fillStyle=c[i%5===4?1:0];b.fillRect(ox+6-Math.round(len*(i/14))+sway*(i>4),oy+12+i*.75|0,Math.round(len),1)}}
    // the weapon behind the body: the barbarian's second axe
    if(kind==='barbarian'&&!bare){const r=hit<0?-.5+Math.sin(t*3)*.05:-.5-hit*Math.PI*2;held(tool,ox+2,oy+16,r);glove(ox+2,oy+16)}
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
    else if(kind==='mage'){held(tool,hx+s*5,hy+1-s*3,.1+Math.sin(t*3)*.03+s*1.15);glove(hx+s*5,hy+1-s*3)}
    else if(kind==='barbarian'){const r=hit<0?.45+Math.sin(t*3+1)*.05:.45+hit*Math.PI*2;held(tool,hx+s*3,hy,r);glove(hx+s*3,hy)}
    else if(kind==='clown'){const r=hit<0?.4+Math.sin(t*3)*.05:hit<.3?.4-hit*4:-.8+(hit-.3)*3.6;held(tool,hx+s*6,hy-s*4,r);glove(hx+s*6,hy-s*4)}
    else{const back=hit<0?0:hit<.25?-6*hit*4:-6*(1-hit);held(tool,ox+13+back,oy+16,-.06+Math.sin(t*3)*.02-(hit>=0?.12*s:0));glove(ox+14+back,oy+18);glove(ox+22+back,oy+17)}
    return buf}
  return{KIT,draw,arm,TIER,GLOW,SKINS,wear(s){look=SKINS[s]?s:''},W,H,FOOT,MID,PAL,kinds:Object.keys(KIT)};
})();
