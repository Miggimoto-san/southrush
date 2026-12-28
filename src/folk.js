// South Tyrol on every page: cross-stitch borders and carved wood, drawn here stitch by stitch and handed to the style sheet as pictures.
const FOLK=(()=>{
  const C={r:'#d8404c',R:'#a3222f',w:'#fff6e0',g:'#5fae6a',G:'#2f7a48',y:'#f2cd7c',b:'#5b8cf0',B:'#2f55b8'};
  const HEART=['.rr.rr.','rrwrrrr','rrrrrrr','.rrrrr.','..rRr..','...R...'],GENTIAN=['b..b..b','bb.b.bb','.bbbbb.','.bByBb.','..bBb..','.g.b.g.','..ggg..'],TULIP=['r..r..r','rr.r.rr','rrrrrrr','.rryrr.','..rrr..','g..g..g','.g.g.g.','..ggg..'],STAR=['....w....','.ww.w.ww.','.wwwwwww.','..wyyyw..','wwwyRywww','..wyyyw..','.wwwwwww.','.ww.w.ww.','....w....'],DOT=['.y.','yRy','.y.'];
  const make=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
  // every stitch is a small square with a darker lower corner, so the band looks like cloth and not like print
  const S=3,sew=(x,a,X,Y)=>a.forEach((l,j)=>[...l].forEach((k,i)=>{if(k==='.')return;x.fillStyle=C[k];x.fillRect((X+i)*S,(Y+j)*S,S,S);x.fillStyle='rgba(0,0,0,.26)';x.fillRect((X+i)*S+S-1,(Y+j)*S+S-1,1,1);x.fillRect((X+i)*S+S-1,(Y+j)*S,1,1)}));
  const band=(list,rim)=>{const w=list.length*12,h=14;return make(w*S,h*S,x=>{list.forEach((m,i)=>sew(x,m,i*12+6-Math.floor(m[0].length/2)-1,7-Math.floor(m.length/2)));if(rim)for(let i=0;i<w;i+=3)for(const y of [0,h-1])sew(x,['yy'],i,y)})};
  const url=c=>'url('+c.toDataURL()+')',set=(k,c)=>document.documentElement.style.setProperty(k,url(c));
  const BAND=band([HEART,DOT,STAR,DOT,GENTIAN,DOT,STAR,DOT,TULIP,DOT,STAR,DOT],true);set('--stitch',BAND);set('--row',band([TULIP,DOT,STAR,DOT,HEART,DOT,GENTIAN,DOT],false));
  set('--cloth',make(26*S,26*S,x=>{x.fillStyle='#24427f';x.fillRect(0,0,26*S,26*S);sew(x,STAR,3,3);sew(x,HEART,16,16);sew(x,DOT,18,5);sew(x,DOT,5,18)}));
  // spruce boards with soft lines and a knot
  set('--wood',make(240,120,x=>{for(let b=0;b<3;b++){x.fillStyle=['#5a3a22','#533420','#603f26'][b];x.fillRect(0,b*40,240,40);for(let i=0;i<9;i++){x.strokeStyle='rgba('+(i%2?'25,12,4':'214,160,98')+','+(i%2?.24:.1)+')';x.beginPath();const y=b*40+4+i*4;x.moveTo(0,y);x.bezierCurveTo(80,y+2,160,y-2,240,y);x.stroke()}x.fillStyle='rgba(18,8,2,.6)';x.fillRect(0,b*40+38,240,2)}
    x.fillStyle='rgba(34,16,6,.55)';x.beginPath();x.ellipse(70,60,8,4,0,0,7);x.ellipse(190,18,6,3,0,0,7);x.fill()}));
  return{BAND}})();