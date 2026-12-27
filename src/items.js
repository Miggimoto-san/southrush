// The treasures of Rush: three for every class and one legendary for all. Each can be used once.
// kind: save (works by itself in the moment of danger) · clear (all dangers in sight) · slow (seven seconds) · rose (legendary)
// The card says only what it does and how: a glance has to be enough.
const ITEMS=(()=>{
  const LIST={
    phoenix:{cls:'mage',kind:'save',name:'Phoenix Feather'},
    comet:{cls:'mage',kind:'clear',name:'Comet Scroll'},
    hourglass:{cls:'mage',kind:'slow',name:'Frost Hourglass'},
    bear:{cls:'barbarian',kind:'save',name:'Bear Heart'},
    horn:{cls:'barbarian',kind:'clear',name:'Avalanche Horn'},
    drum:{cls:'barbarian',kind:'slow',name:'Giant Drum'},
    clover:{cls:'hunter',kind:'save',name:'Lucky Clover'},
    quiver:{cls:'hunter',kind:'clear',name:'Storm Quiver'},
    falcon:{cls:'hunter',kind:'slow',name:'Falcon Eye'},
    rose:{cls:'',kind:'rose',name:'Laurin\'s Rose'}};
  const TYPE={save:'Extra life',clear:'Clear screen',slow:'Slow motion',rose:'Unstoppable'};
  const HOW={save:'Automatic',clear:'Press E',slow:'7 sec · Press E',rose:'18 sec · Press E'};
  // what happens when the treasure is used at the right moment
  const PLUS={save:'+ Overdrive',clear:'+ longer Overdrive',slow:'+ treats count double',rose:'+ treats count double'};
  const TINT={save:'#8fe8ff',clear:'#ffb347',slow:'#b9a4ff',rose:'#ff8fb8'};
  const P={o:'#1b1c26',r:'#e8453c',R:'#ff8a4a',y:'#ffd27a',Y:'#c9963c',w:'#fff6e2',b:'#5aa9d6',B:'#bfeaff',g:'#3f8f4f',G:'#7fd36b',u:'#6d4a30',U:'#a5744a',v:'#6a4fc0',V:'#a18cf0',p:'#ff8fb8',q:'#c93f78',s:'#8d96a8',S:'#dfe5ee',k:'#3a2a20'};
  const ART={
    phoenix:['............oo..','..........ooyo..','........ooRyyo..','.......oRRyyo...','......orRywRo...','.....orRRwyRo...','....orrRwyRo....','....orRwRRro....','...orrwRRro.....','...orwRRro......','..oorwrro.......','..oowroo........','..owooo.........','.owo............','.oo.............','................'],
    comet:['..oooooooooo....','.oUwwwwwwwwUo...','.oUwwwwwwwwUo...','..owvvwwwwwo....','..owwwwwyywo....','..owwwwyyRwo....','..owwwyyRwwo....','..owwyRRwwwo....','..owRRwwwwwo....','..owRwwwvvwo....','..owwwwwwwwo....','..owvvvwwwwo....','.oUwwwwwwwwUo...','.oUwwwwwwwwUo...','..oooooooooo....','................'],
    hourglass:['..oooooooooo....','..oYyyyyyyYo....','...oBwwwwBo.....','...oBbbbbBo.....','...oBbbbbBo.....','....oBbbBo......','.....oBBo.......','......oo........','.....oBBo.......','....oBbwBo......','...oBwwbwBo.....','...oBwbbwBo.....','...oBbbbbBo.....','..oYyyyyyyYo....','..oooooooooo....','................'],
    bear:['.ooo......ooo...','oUUUoooooooUUUo.','oUkUUUUUUUUkUUo.','.oUUUUUUUUUUUo..','.oUUoUUUUUoUUo..','.oUUoUUUUUoUUo..','.oUUUwwwwwUUUo..','.oUUwwoooawUUo..','..oUwwwowwwUo...','..oUUwoooawUo...','...oUUwwwUUo....','..orroooorro....','..orrrrrrrro....','...orrrrrro.....','....orrrro......','.....oooo.......'],
    horn:['...........ooo..','.........ooyyo..','........oUwyyo..','.......oUwwUyo..','......oUwwUUo...','.....oywwUUo....','....oyywUUo.....','...oUyyUUo......','..oUwUyUo.......','..oUwUUo........','.oUwUUo.........','.oYYUo..........','oYyYo...........','oyYo............','.oo.............','................'],
    drum:['................','.uu.........uu..','..uUu.....uUu...','...uUuoooouUu...','...ooSSSSSSoo...','..oSSSwwwwSSSo..','..owSSSSSSSSwo..','..orooSSSSooro..','..oryrooooryro..','..orryrrrryrro..','..orrryrryrrro..','..orrrryyrrrro..','..oYrrryyrrrYo..','...oYYrrrrYYo...','....oooooooo....','................'],
    clover:['....ooo.ooo.....','...oGGGoGGGo....','..oGGgGGGgGGo...','..oGgGGGGGgGo...','.oooGGGgGGGooo..','oGGGoGgwgGoGGGo.','oGGgGGgwgGGgGGo.','oGgGGGwwwGGGgGo.','oGGgGGgwgGGgGGo.','oGGGoGgwgGoGGGo.','.oooGGGgGGGooo..','..oGgGGgGGgGo...','..oGGgGogGGGo...','...oGGoogoGo....','....oo..ogo.....','.........oo.....'],
    quiver:['..SoSo.So.......','.oSoSoSSo.......','.ouououo........','.ououoUoo.......','..oyyyyyyo......','..oUUUUUUUo.....','...ogGGGGGo.....','...ogGyGGGGo....','....ogGGyGGo....','....ogGGGGGGo...','.....ogyGGGGo...','.....ogGGGyGGo..','......ogGGGGGo..','......oyyyyyyo..','.......oooooo...','................'],
    falcon:['................','.....oooooo.....','...ooyyyyyyoo...','..oyyYYYYYYyyo..','.oyYYwwwwwwYYyo.','oyYwwwoooowwwYyo','oYwwwooVVoowwwYo','owwwwoVvwVowwwwo','oYwwwooVVoowwwYo','.oYwwwoooowwwYo.','..oYYwwwwwwYYo..','...ooYYYYYYoo...','.....oooooo.....','......o..o......','.....o....o.....','................'],
    rose:['.....oooooo.....','...ooppppppoo...','..oppqqqqqpppo..','.oppqppppqqppqo.','.opqppwpppqppqo.','.opqpwqqppqpqqo.','.opqppqpqppqqqo.','.oqpqppqqpqqqo..','..oqqppppqqqo...','...ooqqqqqoo....','.....oogoo......','..ooo.ogo.oo....','.oGGgooGooggo...','..oGGgoGogGo....','...oooogGoo.....','......ogo.......']};
  P.a='#1b1c26';
  const pics={};
  function pic(id){if(pics[id])return pics[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');ART[id].forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=P[ch]||'#f0f';x.fillRect(i,y,1,1)}}));return pics[id]=c}
  // Three cards for this class: one of each kind. Now and then the rose takes the place of one of them. The clown borrows from everybody.
  function deal(cls,rnd=Math.random){
    const any=['mage','barbarian','hunter'],cards=['save','clear','slow'].map(kind=>{const c=cls==='clown'?any[Math.floor(rnd()*3)]:cls;return Object.keys(LIST).find(k=>LIST[k].cls===c&&LIST[k].kind===kind)});
    if(rnd()<.15)cards[Math.floor(rnd()*3)]='rose';return cards}
  return{LIST,TYPE,HOW,PLUS,TINT,pic,deal};
})();
