// What a clown collects on a run through South Tyrol: ten things from the kitchens and farms, drawn pixel by pixel.
// And the little friends who may come along, chosen in the wardrobe. Nothing is loaded.
const TREATS=(()=>{
  const N=20,sheet=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
  // a dark line around every shape, then a light one, so it can be seen in front of any landscape
  const line=(c,col)=>{const s=sheet(c.width,c.height,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height)});return sheet(c.width,c.height,x=>{for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]])x.drawImage(s,a,b);x.drawImage(c,0,0)})};
  const paint=fn=>line(line(sheet(N,N,x=>{
    const r=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
    // a round body with light from the upper left: [light, main, deep]
    const ball=(cx,cy,rx,ry,[l,m,d],test)=>{for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let q=Math.ceil(cx-rx);q<=cx+rx;q++){const u=(q-cx)/rx,v=(y-cy)/ry;if(u*u+v*v>1.02||test&&!test(q,y))continue;const k=u*.7+v*.8;r(q,y,1,1,k<-.55?l:k>.5?d:m)}};
    fn(r,ball)}),'#23150f'),'#fff6dc');
  const apple=c=>(r,b)=>{b(7.5,11.5,4.8,5.2,c);b(12,11.5,4.6,5.2,c);r(9,6,2,1,c[2]);r(10,3,1,4,'#6d4a30');r(11,3,4,2,'#5fae4a');r(12,2,3,1,'#8fd36b');r(5,9,2,2,'#ffffff');r(5,11,1,1,'#ffffff')};
  const LIST=[
    ['RED APPLE','#ff5a4a',apple(['#ff8a74','#e2322f','#9c1a24'])],
    ['GREEN APPLE','#a8e05a',apple(['#dcf58c','#8fcf3c','#4f8f24'])],
    ['SPECK','#ff9a8c',(r,b)=>{ // a slice with its dark smoked rind
      r(3,5,14,10,'#5a2a1c');r(4,4,12,1,'#5a2a1c');r(3,6,14,2,'#fff0e2');r(3,8,14,3,'#c9343e');r(3,11,14,1,'#ffd9cf');r(3,12,14,3,'#a8242f');r(4,8,5,1,'#e8606a');r(11,9,4,1,'#e8606a');r(6,12,5,1,'#d0434c');r(8,9,2,1,'#ffd9cf')}],
    ['PIG SNOUT','#ff9fc0',(r,b)=>{r(3,3,3,4,'#f07fa2');r(14,3,3,4,'#f07fa2');r(4,4,1,2,'#c9557c');r(15,4,1,2,'#c9557c');b(9.5,10.5,7,6,['#ffd3df','#ffa9c1','#e27898']);b(9.5,11.5,4.6,3.4,['#ffb9cc','#f07fa2','#d85f88']);r(7,10,2,3,'#7a2444');r(11,10,2,3,'#7a2444')}],
    ['GRAPES','#b58cff',(r,b)=>{const g=['#c9a2ff','#7a44c4','#472082'];r(9,2,2,4,'#6d4a30');r(11,3,5,3,'#5fae4a');r(12,2,3,1,'#8fd36b');for(const [x,y] of [[5,7],[9.5,7],[14,7],[7,10.5],[12,10.5],[9.5,14]])b(x,y,2.6,2.6,g)}],
    ['SPECKKNÖDEL','#ffe2a0',(r,b)=>{b(9.5,10,7,6.5,['#fff3d2','#e9cb92','#b98d52']);for(const [x,y] of [[6,8],[11,6],[13,10],[8,12],[11,13]])r(x,y,2,2,'#c9343e');for(const [x,y] of [[9,8],[5,11],[13,7],[10,10],[14,13],[7,5]])r(x,y,1,1,'#4b9a3b')}],
    ['STRUDEL','#ffd27a',(r,b)=>{b(9.5,9,7.6,5,['#ffe0a0','#e0a050','#a86428']);r(2,12,16,4,'#c98540');b(9.5,12,5.5,3,['#fff0b4','#f0d070','#c99a3c']);r(6,12,2,1,'#6d3a24');r(11,11,2,1,'#6d3a24');r(9,13,1,1,'#6d3a24');for(const [x,y] of [[5,6],[8,5],[11,5],[13,7],[7,8],[10,7]])r(x,y,1,1,'#ffffff')}],
    ['CHESTNUT','#e0905a',(r,b)=>{b(9.5,11,7,5.6,['#c97a48','#8a4524','#54240f']);r(9,4,2,3,'#c97a48');b(9.5,14.6,4.6,2,['#f0d9ae','#dcbc86','#b48f58']);r(7,8,5,1,'#fff0c4');r(9,7,1,4,'#fff0c4');r(5,8,1,2,'#e8a070')}],
    ['SCHÜTTELBROT','#e9c48c',(r,b)=>{b(9.5,10,8,7.4,['#e9bd80','#c08748','#875326']);for(const [x,y] of [[5,7],[9,5],[13,8],[7,12],[12,13],[10,9]]){r(x,y,2,2,'#f3d9a8');r(x,y+1,1,1,'#a56c34')}for(const [x,y] of [[8,8],[4,11],[14,11],[11,15],[12,5]])r(x,y,1,1,'#5a3416')}],
    ['ALPINE CHEESE','#ffe27a',(r,b)=>{for(let i=0;i<9;i++)r(3+i,10-i*.7|0,14-i,1,'#ffe88c');for(let y=6;y<11;y++)r(Math.max(3,12-(y-4)*1.7|0),y,17-Math.max(3,12-(y-4)*1.7|0),1,'#ffe88c');r(3,10,14,6,'#f5b93c');r(3,15,14,1,'#c9862a');r(16,6,1,10,'#c9862a');r(5,12,2,2,'#b9741f');r(10,11,3,3,'#b9741f');r(14,13,1,2,'#b9741f');r(11,8,2,1,'#d9a53c')}]];
  const done=[],pic=i=>done[i]||(done[i]=paint(LIST[i][2]));

  // ---------- little friends ----------
  const P={o:'#1b1c26',w:'#ffffff',y:'#ffd34f',k:'#2a2118',b:'#dff2ff',u:'#8a5a34',U:'#b98552',c:'#e9dcc4',g:'#4f9a4a',G:'#8fd36b',d:'#2f6b3a',r:'#e8453c',R:'#ff8a7a',p:'#ff9fc0',s:'#6d717c',n:'#54381f',e:'#101018',t:'#f3a53c'};
  const put=(rows,w)=>sheet(w,rows.length,x=>rows.forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=P[ch]||'#f0f';x.fillRect(i,y,1,1)}})));
  const PALS={
    bee:[['....obbo.obbo...','....obbbobbbo...','.....obbbbbo....','...ooooooooo....','..oykkyykkyyoo..','.oyykkyykkyyyyo.','ooyykkyykkyyeyo.','.oyykkyykkyyyyo.','..oykkyykkyypo..','...oooooooooo...'],
         ['................','................','....ooooooo.....','...obbbbbbboo...','..oybbbbbbbyoo..','.oyykkyykkyyyyo.','ooyykkyykkyyeyo.','.oyykkyykkyyyyo.','..oykkyykkyypo..','...oooooooooo...']],
    sparrow:[['....oo..........','...onno.........','...onUno..oooo..','....onUnoonnnno.','oo...onUUnnnneno','onnoooUUUUcccctt','.onnnUUUUUccckt.','..ooUUUUUccccco.','....oocccccco...','......oooooo....'],
         ['................','..........oooo..','.........onnnno.','oo....ooonnnneno','onnooonnnnncccctt'.slice(0,16),'.onnnUnnnUUccct.','..ooUnUnUccccco.','....onUnocccco..','.....onoooooo...','......o.........']],
    marmot:[['.....orrro......','....orRrrro.....','....orRrrro.....','....orrrrro.....','.....orrro......','......oro.......','.......s........','.......s........','......s.........','....oo.oo.......','...oUUoUUo......','...oUUUUUUo.....','..oUeUUUeUUo....','..oUUUkUUUUo....','..oUcwwccUUoo...','...occcccUUUuo..','...oUccccUUUuuo.','...oUUccUUUUoo..','....oo.ooooo....']],
    worm:[['....o...o.......','...oGo.oGo......','...oGGGGGo......','..oGeGGeGGo.....','..oGGGGGGGo..o..','..oGrrGGGGo.oGo.','...ooGGGGGooGdo.','....oGyyGGdGGo..','...oGoyyGGGGdo..','...oo.oyyGGGoo..','......ooGGoGo...','.......oo.oo....'],
         ['....o...o.......','...oGo.oGo......','...oGGGGGo......','..oGeGGeGGo..oo.','..oGGGGGGGo.oGGo','..oGGGGGGGo.oGdo','...ooGGGGGooGdo.','....oGyyGGGGGo..','....oGyyGdGGo...','...oGooyyGGGo...','...oo.ooGoGGo...','.........ooo....']],
    cow:[['......bb..bb....','.....obbbobbbo..'.slice(0,16),'.o.o..obbobbo...','ouooouoooooooo..','.ouuuuwwuuuwwwo.','owwuwwuwwuuuwwwo','oweuwewwwwuuwwoo','.ouuuuowwwwwwwo.','oppppppowwwuuwo.','opkppkpowwwuuwo.','.oppppoowooowwo.','..oooo.oko..oko.'],
         ['................','................','.o.o............','ouooouoooooooo..','.ouuuubbbubbbwo.','owwuwwbbbbbbbbwo','oweuweobbbobbboo','.ouuuuowwwwwwwo.','oppppppowwwuuwo.','opkppkpowwwuuwo.','.oppppoowooowwo.','..oooo.oko..oko.']]};
  const made={},pal=(id,t)=>{const a=PALS[id];if(!a)return null;const i=Math.floor(t*(id==='worm'||id==='marmot'?3:9))%a.length;return made[id+i]||(made[id+i]=line(put(a[i].map(r=>'.'+r+'.'),18),'#fff6dc'))};
  return{pic,pal,N,count:LIST.length,name:i=>LIST[i][0],tint:i=>LIST[i][1]}})();
