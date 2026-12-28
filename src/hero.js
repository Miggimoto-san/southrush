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
  // Every costume has a shape of its own: a hat, something on the back and a different front. The tip of the hat still tells the class.
  const GEAR=(()=>{
    const tip=(r,kind,y,[d,m,l])=>{
      if(kind==='mage'){for(let i=0;i<9;i++){const w=10-i;r(13-w/2+i*.55,y-1-i,w,1,i%4===3?l:m);r(13-w/2+i*.55,y-1-i,1,1,l)}r(17,y-12,3,3,'#ffe9a8');r(18,y-13,1,5,'#ffffff')}
      if(kind==='barbarian')for(const s of [0,1])for(let i=0;i<8;i++)r(s?21+Math.min(4,i*1.2):1-Math.min(4,i*1.2),y+4-i,4-i*.35,1,i%3===2?'#c9b48d':'#f6ead0');
      if(kind==='hunter')for(let i=0;i<13;i++)r(18+i*.75-(i>9?(i-9)*.8:0),y+3-i,3-(i>10?1:0),1,i%3===2?d:i%2?'#ff9a4a':'#ffd27a');
      if(kind==='clown')for(const s of [0,1]){for(let i=0;i<8;i++)r(s?19+i*.9:3-i*.9,y+1-Math.sin(i/7*2.5)*5,4,3,s?l:m);r(s?25:-3,y-1,4,4,'#ffd34f');r(s?25:-3,y-1,2,1,'#fff6cf')}};
    const G={
      tracht:{map:{one:'#f6f1e6',two:'#e6dcc8',collar:'#d8404c',b:'#6d4322',sock:'#f6f1e6',boot:'#4a2c18'},
        hat(r,k){tip(r,k,-8,['#24391f','#4b7f45','#8fbf6a']);r(2,-2,22,2,'#2f4a2c');r(2,-2,22,1,'#4b7f45');r(6,-8,14,6,'#4b7f45');r(6,-8,3,6,'#6fa866');r(11,-8,4,1,'#2f4a2c');r(6,-4,14,2,'#c93f3a');for(let i=0;i<5;i++)r(7+i*3,-4,1,2,'#fff6e0');r(8,-6,5,1,'#fff');r(10,-8,1,5,'#fff');r(9,-7,3,3,'#fff');r(10,-6,1,1,'#ffd34f')},
        body(r){r(5,13,5,3,'#2f6b3f');r(16,13,5,3,'#2f6b3f');r(9,13,1,3,'#c93f3a');r(16,13,1,3,'#c93f3a');r(6,17,14,1,'#8a5a34');r(11,16,4,2,'#c9963c');r(12,13,1,1,'#c9963c');r(12,15,1,1,'#c9963c');r(11,11,4,2,'#d8404c');r(10,12,2,2,'#a3222f');r(14,12,2,2,'#a3222f')},
        back(r,t,go){for(let i=0;i<7;i++)r(1-i*go,11+i*.6+Math.sin(t*9-i)*(i/4),4,2,i%3===2?'#fff6e0':'#d8404c')}},
      vintner:{map:{one:'#f6f1e6',two:'#ddd2ba',collar:'#7a44c4',b:'#1c3c8c',sock:'#5a4632',boot:'#3a2a20'},
        hat(r,k){tip(r,k,-8,['#472082','#7a44c4','#c9a2ff']);r(-2,-3,30,2,'#e9c978');r(-1,-1,28,1,'#a8803c');r(6,-8,14,5,'#dcb868');for(let i=0;i<14;i+=2)for(let j=0;j<5;j+=2)r(6+i+j%4/2,-8+j,1,1,'#fff0b8');for(let i=-2;i<28;i+=3)r(i,-3,1,2,'#c79a48');r(6,-4,14,1,'#7a44c4');for(const [a,b] of [[16,-6],[18,-6],[17,-4],[20,-5],[19,-3]])r(a,b,2,2,'#8f55dc');r(13,-7,3,2,'#5fae4a')},
        body(r){r(8,13,10,8,'#2450b0');r(8,13,2,8,'#3f74e6');r(7,16,12,1,'#1c3c8c');r(10,14,6,1,'#fff6e0');r(12,17,1,3,'#fff6e0');r(11,18,3,1,'#fff6e0');r(6,13,1,3,'#2450b0');r(19,13,1,3,'#2450b0')},
        back(r,t){r(-9,3,13,16,'#3a2416');r(-8,4,11,14,'#a5744a');for(let i=0;i<3;i++)r(-8,7+i*4,11,1,'#6d4322');for(const a of [-6,-2,1])r(a,6,1,12,'#7a5132');for(let i=0;i<9;i++){const a=-9+i%5*2.6+(i>4?1:0),b=i>4?-1:1;r(a,b,3,3,'#472082');r(a,b,2,2,'#8f55dc')}r(-4,-4,4,3,'#5fae4a')}},
      rescue:{map:{one:'#e2323a',two:'#c2242e',collar:'#20242f',b:'#20242f',sock:'#20242f',boot:'#ffb52e'},
        hat(r,k){tip(r,k,-8,['#7a0f18','#e2323a','#ffffff']);r(4,-2,18,3,'#a51e2a');r(5,-6,16,4,'#e2323a');r(7,-8,12,2,'#ff6a60');r(11,-8,4,8,'#ffffff');r(4,-3,18,1,'#20242f');r(18,-5,5,4,'#20242f');r(19,-4,4,2,'#fff3a8');r(4,1,1,8,'#20242f');r(21,1,1,8,'#20242f')},
        body(r){r(5,15,16,1,'#f4ff7a');r(6,17,14,1,'#20242f');for(let i=0;i<8;i++)r(6+i*1.8,12+i*.75,3,2,i%2?'#ff9a3c':'#7fe3ff');r(15,13,4,1,'#fff');r(16.500,12,1,3,'#fff')},
        back(r,t){r(-7,7,12,13,'#20242f');r(-6,8,10,11,'#ff8a2a');r(-6,8,10,3,'#ffb45a');r(-5,13,7,4,'#c9601c');r(-6,18,10,1,'#f4ff7a');r(-6,3,9,4,'#20242f');r(-5,4,7,2,'#4f7fd0');r(2,-1,1,9,'#d9dde6');r(0,-2,5,1,'#d9dde6')},
        glow(t){return[21,-3,'#fff3a8']}},
      krampus:{map:{one:'#2a1a18',two:'#3b2622',collar:'#5a3a2a',b:'#8a5a3a',w:'#7a4632',p:'#a03a2a',r:'#d8302a',d:'#5a3020',sock:'#2a1a18',boot:'#120c0c'},
        hat(r,k){for(const s of [-1,1])for(let i=0;i<17;i++){const x=13+s*(6+Math.sin(i/16*2.5)*8),w=Math.max(1,5-i*.26);r(x-w/2,-2-i,w,1.5,i%4===3?'#8a6f4a':i>12?'#fff6dc':'#d9c39a')}
          r(4,-4,18,5,'#2a1a18');for(let i=0;i<9;i++)r(4+i*2,-6-(i*5%3),2,4,i%2?'#3b2622':'#1f1614');r(1,1,4,3,'#7a4632');r(21,1,4,3,'#7a4632');
          if(k==='mage'){r(11,-9,4,5,'#a51e1e');r(12,-11,2,2,'#ffd34f')}if(k==='barbarian')for(let i=0;i<6;i++)r(12-i*.2,-6-i*1.4,3,2,i%2?'#c9b48d':'#f6ead0');if(k==='hunter')for(let i=0;i<9;i++)r(15+i*.6,-5-i,2,1,i%2?'#ff9a4a':'#ffd27a');if(k==='clown')for(const a of [6,18]){r(a,-3,4,4,'#ffd34f');r(a,-3,2,1,'#fff6cf')}},
        body(r,t){for(let i=0;i<8;i++){r(3+(i%2),13+i*.8,2,2,'#3b2622');r(20+(i%2),13+i*.8,2,2,'#3b2622')}for(let i=0;i<14;i++)r(6+i,14+(i*7%4),1,2,i%2?'#5a3a2c':'#1f1614');r(8,1,3,2,'#ffd34f');r(16,1,3,2,'#ffd34f');r(9,1,1,2,'#d8302a');r(17,1,1,2,'#d8302a');r(8,9,1,2,'#fff6dc');r(17,9,1,2,'#fff6dc');r(12,9,3,6+Math.round(Math.sin(t*7)),'#e8303a');r(13,9,1,5,'#ff7a70');for(const a of [6,18]){r(a,16,3,3,'#ffc94a');r(a,16,1,1,'#fff3c0')}},
        back(r,t){for(let i=0;i<13;i++)r(2-i*1.1,19-Math.sin(i/12*2.6+Math.sin(t*5)*.25)*9,2,2,'#2a1a18');const y=19-Math.sin(2.6+Math.sin(t*5)*.25)*9;r(-15,y-3,5,5,'#a51e1e');for(let i=0;i<6;i++)r(-8+i*2,12+i*1.6-(i>3?(i-3)*2:0),2,2,i%2?'#8d96a8':'#5a6272')}},
      winter:{map:{one:'#eaf6ff',two:'#d3e6f5',collar:'#d8404c',b:'#24527f',sock:'#24527f',boot:'#8a5a34'},
        hat(r,k){tip(r,k,-9,['#1f456b','#3f86bd','#a9e0ff']);r(6,-8,14,6,'#2f6a9c');r(8,-10,10,2,'#3f86bd');for(let i=0;i<14;i++)r(6+i,-6+(i%4===0?0:i%4===2?2:1),1,1,'#fff');r(4,-3,18,4,'#f4fbff');for(let i=0;i<9;i++)r(4+i*2,-3,1,4,'#bcd8ea');r(3,1,3,7,'#2f6a9c');r(20,1,3,7,'#2f6a9c');if(k!=='mage'){r(10,-15,6,5,'#ffffff');r(9,-14,8,3,'#ffffff');r(13,-12,3,2,'#cfe4f2')}},
        body(r){for(let i=0;i<14;i++){r(6+i,14+(i%4===0?0:i%4===2?2:1),1,1,'#2f6a9c');r(6+i,17,1,1,i%2?'#d8404c':'#fff')}r(4,10,18,3,'#d8404c');for(let i=0;i<6;i++)r(5+i*3,10,1,3,'#fff6e0');r(4,13,18,1,'#8f2430')},
        back(r,t,go){for(let i=0;i<16;i++)r(3-i*1.05*go,10+i*(go?.15:.7)+Math.sin(t*8-i*.55)*(i/5),2,5-(i>14?2:0),i%4===3?'#fff6e0':'#d8404c');for(const a of [0,2,4])r(-13*go,10+a+Math.sin(t*8-8)*3+(go?2:10),2,1,'#fff6e0')}},
      neon:{map:{one:'#12152a',two:'#1b2034',collar:'#58f0d6',b:'#ff6fb0',sock:'#2a3152',boot:'#58f0d6'},
        hat(r,k){tip(r,k,-8,['#8a2f9c','#ff6fb0','#58f0d6']);r(4,-6,18,7,'#161a2c');r(7,-8,12,2,'#2a3152');r(4,-2,18,1,'#58f0d6');for(let i=0;i<6;i++)r(6+i*2.500,-7+(i%2),1,4,i%2?'#ff6fb0':'#58f0d6');r(2,1,3,7,'#ff6fb0');r(21,1,3,7,'#ff6fb0');r(2,3,1,3,'#fff');r(23,3,1,3,'#fff')},
        body(r,t){r(6,0,14,5,'#0a0d1c');r(6,0,14,1,'#58f0d6');r(6,4,14,1,'#ff6fb0');const g=(t*9)%22;r(7+Math.min(11,g),1,1,3,'#fff');for(const a of [8,15])r(a,2,3,1,'#58f0d6');r(12,13,1,3,'#58f0d6');r(6,13,1,4,'#ff6fb0');r(19,13,1,4,'#58f0d6');for(let i=0;i<4;i++)r(8+i*3,15-(Math.floor(t*4+i*1.7)%3),2,1+(Math.floor(t*4+i*1.7)%3),i%2?'#ff6fb0':'#58f0d6')},
        back(r,t,go){for(const [a,c] of [[11,'#58f0d6'],[14,'#ff6fb0'],[17,'#ffe27a']])for(let i=0;i<18;i++)r(5-i*1.1*(go||.35),a+Math.sin(t*10-i*.5+a)*(i/6)+(go?0:i*.35),2,1,c)}},
      gold:{map:{one:'#c98f22',two:'#f0c556',collar:'#ffffff',b:'#8a2f3c',sock:'#fff3c0',boot:'#8a2f3c'},
        hat(r,k){if(k!=='barbarian')tip(r,k,-6,['#8a2f3c','#c9485a','#ff9aa8']);else tip(r,k,-6,['','','']);r(4,-4,18,4,'#d09a2e');r(4,-4,18,1,'#fff3c0');for(let i=0;i<5;i++){const h=i%2?4:7;r(4+i*4,-4-h,2,h,'#ffd34f');r(4+i*4,-4-h,1,h,'#fff6cf');r(4+i*4,-6-h,2,2,['#ff5f8f','#7fe3d6','#ffffff'][i%3])}for(let i=0;i<4;i++)r(6+i*4,-3,2,2,['#ff5f8f','#7fe3d6','#8fb6ff','#a8e05a'][i])},
        body(r,t){r(4,12,18,2,'#ffffff');for(let i=0;i<5;i++)r(6+i*3.500,12+i%2,1,1,'#20232b');r(2,13,4,3,'#ffd34f');r(20,13,4,3,'#ffd34f');r(2,15,4,1,'#a8701c');r(20,15,4,1,'#a8701c');r(11,14,5,5,'#fff');r(12,15,3,3,'#ffd34f');r(13,13,1,7,'#fff');r(10,16,7,1,'#fff');r(12,15,3,3,'#e8453c');if(t%1.6<.3){r(7,14,1,3,'#fff');r(6,15,3,1,'#fff')}},
        back(r,t,go){for(let i=0;i<22;i++){const w=6+i*(go?.75:.3),s=Math.sin(t*7-i*.3)*(i/8);r(5-w,11+i*.55+s,w,1,i%6===5?'#e8586a':'#a8283c');r(3-w,11+i*.55+s,2,1,i%4===2?'#20232b':'#ffffff')}}}};
    return G})();
  const hats={},hatOf=(skin,kind)=>hats[skin+kind]||(hats[skin+kind]=rim(sheet(52,40,x=>GEAR[skin].hat((a,y,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a)+12,Math.round(y)+30,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))},kind)),PAL.k));
  let look='';
  // W × H: size of the picture in pixels; the feet stand on row FOOT, the middle of the body is column MID.
  const W=128,H=116,FOOT=74,MID=60;
  const buf=sheet(W,H,()=>{}),b=buf.getContext('2d');b.imageSmoothingEnabled=false;
  const HOLD=.8,held=(a,px,py,rot)=>{b.save();b.translate(Math.round(px),Math.round(py));b.rotate(rot);b.scale(HOLD,HOLD);b.drawImage(a.c,-a.ax,-a.ay);b.restore()};
  const glove=(x,y)=>put(b,['.kkk.','kwwwk','kwwdk','.kkk.'],Math.round(x)-2,Math.round(y)-2);
  // run: phase of the steps (or null when he stands), air: speed upwards (−1 to 1, or null on the ground), hit: 0 to 1 through a strike, t: seconds
  // bare: without his weapon, power: 0 to 5, how strong the weapon has become
  function draw(kind,{run=null,air=null,hit=-1,t=0,bare=false,power=0,skin=look}={}){
    const G=GEAR[skin],Q=SKINS[skin]?.[kind],K=Q?{...KIT[kind],...Q,...G?.map}:KIT[kind],tool=arm(kind,power),map={...Q,...G?.map,1:K.one,2:K.two,c:K.collar,b:G?.map.b||PAL.b};b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);
    const bob=run===null?Math.round(Math.sin(t*3)*.6):Math.round(Math.abs(Math.sin(run*Math.PI))*-2),ox=MID-13,oy=FOOT-23+bob; // oy: first row of the face
    const s=hit<0?0:Math.sin(Math.min(1,hit)*Math.PI),r=(a,y,w,h,c)=>{b.fillStyle=c;b.fillRect(Math.round(ox+a),Math.round(oy+y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
    // cape: flutters behind him
    if(G)G.back(r,t,run===null&&air===null?0:1);
    else if(!bare){const c=Q?Q.cape:kind==='mage'?['#3a2c6b','#4b3a86']:kind==='barbarian'?['#5a3c26','#7a5132']:kind==='clown'?['#8a6a2c','#cfa24c']:['#234f38','#2f6b4a'];
      for(let i=0;i<15;i++){const sway=Math.round(Math.sin(t*9-i*.35)*(i/6)),len=run===null&&air===null?7-i*.3:9+i*.35;b.fillStyle=c[i%5===4?1:0];b.fillRect(ox+6-Math.round(len*(i/14))+sway*(i>4),oy+12+i*.75|0,Math.round(len),1)}}
    // the weapon behind the body: the barbarian's second axe
    if(kind==='barbarian'&&!bare){const r=hit<0?-.5+Math.sin(t*3)*.05:-.5-hit*Math.PI*2;held(tool,ox+2,oy+16,r);glove(ox+2,oy+16)}
    // legs and boots
    const leg=(at,ph)=>{let dx=0,dy=0;if(air!==null){dx=at<13?-2:3;dy=at<13?-1:-3}else if(run!==null){dx=Math.round(Math.cos(ph)*5);dy=Math.min(0,Math.round(-Math.sin(ph)*4))}
      const top=oy+18,foot=FOOT-3+dy,x0=ox+at;for(let y=top;y<foot;y++){const k=(y-top)/Math.max(1,foot-top);b.fillStyle=PAL.k;b.fillRect(Math.round(x0+dx*k)-1,y,5,1);b.fillStyle=K.sock||K.boot;b.fillRect(Math.round(x0+dx*k),y,3,1)}
      b.fillStyle=PAL.k;b.fillRect(x0+dx-2,foot-1,8,4);b.fillStyle=K.boot;b.fillRect(x0+dx-1,foot,6,2)};
    leg(8,(run||0)*Math.PI);leg(15,((run||0)+1)*Math.PI);
    put(b,BODY,ox,oy,map);
    if(G){G.body(r,t);b.drawImage(hatOf(skin,kind),ox-13,oy-31+(air!==null&&air<0?-1:0));if(G.glow){const [a,y,c]=G.glow(t);b.globalAlpha=.16;for(const q of [9,6,3])r(a-q/2,y-q/2,q,q,c);b.globalAlpha=1}}
    else put(b,K.hat,ox+(kind==='mage'?1:0),oy-K.top+(kind==='hunter'?0:kind==='barbarian'?-0:-1)+(air!==null&&air<0?-1:0),map);
    if(kind==='barbarian'&&!G){for(let i=0;i<9;i++){b.fillStyle=i%2?'#c9b48d':'#a08a62';b.fillRect(ox+4+i*2,oy+12,2,2+(i*7%3))}}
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
