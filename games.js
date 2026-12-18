'use strict';
const $=id=>document.getElementById(id);
const catalog=[
 ['Pondělí má zuby','#d6ff48','Sežer mozky dřív, než tě sežere tvoje včerejší já.','pondeli'],
 ['Devátá navíc','#ff87b1','Zapamatuj si třídu. Po cvaknutí se jeden spolužák vymění.','foto','Kdo sem nepatří?','Prohlédni si všechny obličeje. Po záblesku klepni na ten, kterému přibylo nebo ubylo oko.','Na fotce je teď o jednoho fotografa míň.'],
 ['Skříňky nespí','#90eaff','Uspi celou šatnu. Každé víčko má společný nerv se sousedy.','skrinky','Zhasni všechny oči','Klepnutí otočí stav oka i jeho sousedů nahoře, dole a po stranách. Zavři všechny oči, než ti dojdou tahy.','Skříňky spí. Z jedné se ozývá tvoje chrápání.'],
 ['Rádio 0 FM','#ffb45c','Nalaď vysílání ze školního sklepa, který škola nemá.','radio','Chyť mrtvou vlnu','Táhni po obou stupnicích. Srovnej barevnou vlnu s bílou a vydrž chvíli v zeleném pásmu. Zvuk nepotřebuješ.','Volali zítra. Prý dneska radši nechoď domů.'],
 ['Vrátnice 666','#c8a4ff','Příšery falšují průkazy. Přepočítej jim oči a zuby.','vratnice','Pusť jen pravé','Porovnej počet očí a zubů s průkazem. Táhni doprava, když obojí sedí, doleva při podvodu. Můžeš i klepnout na verdikt.','Dovnitř se dostali jen samí slušní démoni.'],
 ['Duše v akci','#70f4ca','Jednou čarou zabal uprchlé duše. Pozor na červené parazity.','duse','Nakresli past','Obkruž prstem všechny světlé duše najednou. Čára se při puštění sama uzavře. Uvnitř nesmí být žádná červená příšera.','Všechny duše vráceny. Jedna tvrdí, že je tvoje.']
];
const ink='#14121e',paper='#fff6e5',red='#ff5376',green='#d6ff48',tau=Math.PI*2;
const cv=$('board'),ctx=cv.getContext('2d');
ctx.scale(2,2);
let c=ctx,accent,id=0,mode='menu',stage,score,time,duration,game,held=null,audio,sound=true,now=0,last=0;
const rand=(a,b)=>a+Math.random()*(b-a),pick=n=>Math.floor(Math.random()*n),clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function read(key){try{return +localStorage.getItem(key)||0}catch{return 0}}
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
function tone(hz,d=.12,end=hz){
 if(!sound)return;
 try{
  audio??=new AudioContext();audio.resume();
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
  o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+d);
  v.gain.value=.1;v.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(v);v.connect(audio.destination);o.start();o.stop(t+d);
 }catch{}
}
function box(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function path(pts,color,w=3,fill=false){
 c.beginPath();for(const p of pts)c.lineTo(...p);
 if(fill){c.closePath();c.fillStyle=color;c.fill()}
 else{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
}
function txt(str,x,y,size,color=paper){
 c.fillStyle=color;c.font='900 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
}
function at(x,y,s,angle,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()}
function eye(x,y,r,dx=0){
 dot(x,y,r+2,ink);dot(x,y,r,paper);dot(x+dx,y,r*.54,ink);dot(x+dx-r*.18,y-r*.2,r*.16,'white')
}
function face(x,y,size,color,eyes=2,teeth=3,type=0,tilt=0){
 at(x,y,size/100,tilt,()=>{
  for(const s of [-1,1]){
   if(type%3===0)path([[s*39,-14],[s*52,-61],[s*10,-27]],color,1,true);
   if(type%3===1){path([[s*22,-20],[s*32,-54]],color,6);dot(s*32,-54,8,paper)}
   if(type%3===2)dot(s*44,-8,15,color);
  }
  box(-48,-40,96,84,type%2?34:22,ink);box(-45,-38,90,78,type%2?32:20,color);
  for(let i=0;i<eyes;i++)eye((i-(eyes-1)/2)*(eyes===2?34:25),-12,eyes===1?20:eyes===2?14:10,1);
  box(-33,9,66,23,11,ink);
  for(let i=0;i<teeth;i++){let x=(i-(teeth-1)/2)*13;path([[x-5,10],[x+5,10],[x,25]],paper,1,true)}
  dot(-34,4,3,'#ffffff8a')
 })
}
function soul(x,y,r){
 at(x,y,r/20,0,()=>{
  dot(0,-3,19,paper);path([[-19,-4],[-19,21],[-8,14],[0,22],[10,14],[19,20],[19,-4]],paper,1,true);
  dot(-7,-4,4,ink);dot(7,-4,4,ink);dot(0,6,3,ink)
 })
}
function wave(x,y,w,f,a,color,phase=0){
 const pts=[];for(let i=0;i<=w;i+=2)pts.push([x+i,y+Math.sin(i/w*f*tau+phase)*a]);
 path(pts,color,4)
}
function poster(el,i,color){
 c=el.getContext('2d');c.scale(2,2);box(0,0,360,170,0,color);
 for(let y=0;y<180;y+=9)for(let x=0;x<360;x+=9)dot(x,y,1.3,'#14121e27');
 at(180,86,1,-.12,()=>{
  for(let j=0;j<20;j++)at(0,0,1,j*tau/20,()=>path([[0,0],[150,-10],[150,10]],'#ffffff30',1,true));
  if(i===0){for(let j of [-1,1])face(j*88,7,92,red,2,4,0,j*.3);face(0,5,129,color,2,3,1)}
  if(i===1){box(-106,-65,212,137,6,paper);box(-99,-58,198,105,4,ink);for(let j of [-1,1,0])face(j*62,-1,j?61:84,j?'#8f79d8':color,j?2:3,2,j?2:0);txt('IX. B   /   199?',0,60,14,ink)}
  if(i===2){for(let j of [-1,0,1]){box(j*82-39,-72,78,144,6,ink);box(j*82-34,-67,68,134,5,'#3f5886');for(let k=0;k<3;k++)box(j*82-19,-54+7*k,38,3,1,ink);eye(j*82,4,j?20:30,j*6);box(j*82-20,44,40,9,3,color)}}
  if(i===3){box(-113,-53,226,116,14,ink);box(-101,-42,202,66,8,'#393044');wave(-93,-10,186,3,24,color);for(let j=0;j<8;j++)box(-94+j*12,33,6,18,3,paper);dot(75,44,14,color);eye(35,44,12)}
  if(i===4){box(-103,-60,206,132,9,ink);box(-95,-52,190,115,7,paper);face(-37,7,92,color,3,4,2);for(let j=0;j<4;j++)box(20,-30+j*16,60-j*7,6,2,ink);at(54,34,1,-.3,()=>{box(-43,-14,86,28,2,red);txt('FAKE',0,1,21,ink)})}
  if(i===5){c.beginPath();c.ellipse(0,0,89,61,.2,0,tau);c.lineWidth=7;c.strokeStyle=ink;c.stroke();soul(-29,-8,31);soul(34,12,24);face(105,-42,56,red,1,3)}
  if(i===signalId){
   box(-110,-63,220,126,11,ink);box(-99,-52,198,66,5,paper);
   for(const x of [-62,62])eye(x,-19,23,4);
   txt('1987',0,-19,23,ink);txt('● REC   /   IX. B',0,37,17,color)
  }else if(i>=6)night.poster(i,color)
 });
 txt(String(i+1).padStart(2,'0'),26,23,17,ink);c=ctx
}
const key=i=>i?'best'+i:'pondeliBest';
let filter=0,returnY=0;
const filters=[
 ['Všechny',()=>true],
 ['Jako Pondělí',i=>i===0||i>=6&&i<=13||i===25],
 ['Na postřeh',i=>[1,3,4,14,15,16,17,18,19,20,21,23].includes(i)],
 ['Na přemýšlení',i=>[2,5,22,24].includes(i)],
 ['Nové',i=>i>=6]
];
function lobby(){
 mode='menu';$('room').hidden=true;$('lobby').hidden=false;$('cards').replaceChildren();
 $('filters').replaceChildren();
 filters.forEach(([label,keep],j)=>{
  const button=document.createElement('button');button.textContent=label+' · '+catalog.filter((_,k)=>keep(k)).length;
  button.setAttribute('aria-pressed',String(filter===j));
  button.onclick=()=>{filter=j;returnY=0;lobby()};
  $('filters').append(button)
 });
 const order=[0,...catalog.map((_,i)=>i).slice(6,signalId),1,2,3,4,5];
 if(catalog[signalId])order.unshift(signalId);
 order.filter(filters[filter][1]).forEach(i=>{
  const [name,color,copy,slug]=catalog[i];
  let card=document.createElement('a');card.href=i?'#'+slug:'pondeli.html';card.className='card';card.style.setProperty('--a',color);
  card.innerHTML='<canvas width="720" height="340"></canvas><div class="copy"><h3>'+name+'</h3><p>'+copy+'</p><div class="row"><span>'+(read('win'+i)?'★ ':'')+'REKORD '+read(key(i))+'</span><b>HRÁT →</b></div></div>';
  if(i===signalId)card.querySelector('.row span').textContent=read('win'+i)?'★ Nikdy tě neopustím':'TAJNÁ HRA';
  card.onclick=()=>{returnY=scrollY};
  $('cards').append(card);poster(card.firstChild,i,color)
 });
 $('wins').textContent='Dohráno '+catalog.filter((_,i)=>read('win'+i)).length+' / '+catalog.length
 if(returnY)scrollTo(0,returnY)
}
function dialog(type,title,copy,button,action){
 mode=type;held=null;$('dialog').hidden=false;$('heading').textContent=title;$('description').textContent=copy;
 $('tag').textContent=type==='intro'?'NOČNÍ SMĚNA '+String(id+1).padStart(2,'0'):'KOLO '+stage+' / 6   •   '+score+' B.';
 $('ok').textContent=button;$('ok').onclick=action;$('pause').disabled=!['play','pause'].includes(type)
}
function route(){
 held=null;night.reset();
 id=catalog.findIndex(a=>a[3]===location.hash.slice(1));if(id<1)return lobby();
 $('lobby').hidden=true;$('room').hidden=false;scrollTo(0,0);
 const [name,color,,slug,title,copy]=catalog[id];accent=color;$('room').style.setProperty('--accent',color);
 $('name').textContent=name;$('hint').textContent=copy;stage=1;score=0;game=factories[id]();time=0;duration=game.limit;draw();
 dialog('intro',title,copy,'Začít →',start)
}
function start(){night.reset();time=0;game=factories[id]();duration=game.limit;tone(250,.16,650);resume();draw()}
function resume(){mode='play';last=performance.now();$('dialog').hidden=true;$('pause').disabled=false}
function pause(){
 if(mode==='play'){game.cancel?.();dialog('pause','Čas stojí',game.hint(),'Pokračovat',resume)}
 else if(mode==='pause')resume()
}
function finish(ok,reason){
 if(mode!=='play')return;
 if(ok)score+=100*stage+Math.ceil((duration?Math.max(0,duration-time):game.left)*10);
 save(key(id),Math.max(score,read(key(id))));tone(ok?390:220,.32,ok?1040:49);
 if(ok&&stage<6)return dialog('next',reason,'Další kolo bude o něco divnější.','Kolo '+(stage+1)+' →',()=>{stage++;start()});
 if(!ok&&id>=6)return dialog('end',reason,game.hint(),'Opakovat kolo '+stage,start);
 if(ok)save('win'+id,1);
 dialog('end',ok?'Směna skončila!':reason,(ok?catalog[id][6]:'Škola tě zapisuje mezi inventář.')+' Rekord '+read(key(id))+ ' b.','Hrát znovu',()=>{score=0;stage=1;start()})
}

// A class portrait changes behind a brief shutter.
function photo(){
 const side=stage<=2?3:stage<=4?4:5,step=390/side,delay=3.8+side*.28-stage*.23;
 const pupils=Array.from({length:side*side},()=>[catalog[pick(6)][1],1+pick(3),pick(3)]);
 const spy=pick(pupils.length),other=pupils[spy][1]%3+1;
 return {
  limit:delay+9-stage*.55,
  hint:()=>time<delay?'Zapamatuj si oči. Po cvaknutí se jeden obličej změní.':'Klepni na obličej s jiným počtem očí.',
  info:()=>time<delay?'FOTÍME ZA '+Math.ceil(delay-time):'KDO SE ZMĚNIL?',
  tick(dt){if(time>=delay&&time-dt<delay)tone(900,.1,80)},
  down(x,y){
   if(time<delay+.32||x<15||x>=405||y<40||y>=430)return;
   const hit=Math.floor((y-40)/step)*side+Math.floor((x-15)/step);
   finish(hit===spy,hit===spy?'Tohle není Karel.':'Karel to odnesl za něj.')
  },
  paint(){
   box(8,30,404,411,8,paper);
   pupils.forEach(([color,count,type],i)=>{
    let x=15+i%side*step,y=40+Math.floor(i/side)*step;
    box(x+2,y+2,step-4,step-4,7,'#403454');
    face(x+step/2,y+step*.54,step*.76,color,time>=delay&&i===spy?other:count,3,type)
   });
   if(time>=delay&&time<delay+.32){box(8,30,404,411,8,ink);txt('CVAK!',210,235,42,accent)}
  }
 }
}

// XOR is its own inverse. A legal scramble yields a solution within budget.
function lockers(){
 const side=stage<3?3:stage<5?4:5,step=384/side,count=side*side;
 const cells=Array(count).fill(false),moves=stage+1;
 function toggle(i){
  cells.forEach((v,j)=>{
   if(Math.abs(i%side-j%side)+Math.abs(Math.floor(i/side)-Math.floor(j/side))<=1)cells[j]=!v
  })
 }
 let scramble;
 do{
  cells.fill(false);scramble=[];
  while(scramble.length<moves){let i=pick(count);if(!scramble.includes(i)){scramble.push(i);toggle(i)}}
 }while(!cells.some(Boolean));
 const undo=[];
 return {
  limit:0,left:moves+2,
  info(){return 'ZBÝVÁ TAHŮ '+this.left},
  hint:()=> 'Klepni na oko. Přepneš i sousedy ve tvaru +. Zavři celou šatnu.',
  down(x,y){
   if(y>=410){if(undo.length){toggle(undo.pop());this.left++;tone(240)}return}
   if(x<18||x>=402||y<15||y>=399)return;
   let i=Math.floor((y-15)/step)*side+Math.floor((x-18)/step);
   toggle(i);undo.push(i);this.left--;tone(170+25*i);
   if(!cells.some(Boolean))finish(true,'Ani mrknutí.');
   else if(!this.left)finish(false,'Šatna tě vidí.')
  },
  paint(){
   cells.forEach((open,i)=>{
    const x=18+(i%side+.5)*step,y=15+(Math.floor(i/side)+.5)*step;
    box(x-step/2+3,y-step/2+3,step-6,step-6,10,open?'#407ca1':'#37334c');
    for(let k=-1;k<=1;k++)box(x+k*10-3,y-step*.37,6,3,1,ink);
    if(open)eye(x,y,step*.235,Math.sin(now+i)*3);
    else{path([[x-17,y],[x,y+5],[x+17,y]],accent,4);for(let k=-1;k<=1;k++)path([[x+10*k,y+4],[x+11*k,y+10]],accent,2)}
   });
   box(20,411,380,51,12,'#423852');txt('↶  Vrátit poslední tah',210,437,18,undo.length?paper:'#a195b9')
  }
 }
}

function radio(){
 const goals=[rand(.12,.88),rand(.12,.88)],values=goals.map(v=>v>.5?.14:.86);
 const tolerance=.072-.006*stage;
 let track=-1,lock=0,dwell=0;
 // The left detent lies outside every normal target.
 const tuned=()=>values[0]<=.035;
 const release=()=>{track=-1;dwell=0};
 function goal(i){return goals[i]+(stage>=4&&i===1?.06*Math.sin(time*(stage-2)*.5):0)}
 const diff=i=>Math.abs(goal(i)-values[i]);
 const match=()=>diff(0)<tolerance&&diff(1)<tolerance;
 function slide(x){
  if(track>=0)values[track]=clamp((x-40)/340,0,1);
  if(!tuned())dwell=0
 }
 return {
  limit:17-stage,
  hint:()=>tuned()?'87,7 MHz · Drž horní jezdec na levém dorazu 5 sekund.':'Horní jezdec mění počet vln, dolní výšku. Oba dostaň do zelených okének a vydrž 0,8 s.',
  info:()=>tuned()?'87,7 MHz · '+(5-dwell).toFixed(1)+' s':match()?'SPOJENÍ…':'HLEDÁM SIGNÁL',
  down(x,y){track=y<235?-1:y<350?0:1;slide(x)},move:slide,up:release,cancel:release,
  tick(dt){
   if(track===0&&tuned()){
    dwell+=dt;
    if(dwell>=5-1e-8){
     unlockSignal();tone(1400,.45,48);
     dialog('secret','Zachycen signál z roku 1987','Ve školním rozhlase cvakla kazeta. Na štítku je tvoje jméno.','Otevřít Signál 1987',()=>{
      filter=0;returnY=0;location.hash='signal-1987'
     });
     $('tag').textContent='87,7 MHz  •  TAJNÁ HRA 27';
     return
    }
   }
   lock=match()?lock+dt:0;
   if(lock>=.8)finish(true,['„Haló? Tady tvoje lavice.“','„Pod židlí máš portál.“','„Neotvírej šesté dveře.“','„Páté taky ne.“','„Kdo zvedl ten telefon?“','„Už tě slyším dýchat.“'][stage-1])
  },
  paint(){
   box(15,18,390,201,22,ink);
   for(let j=0;j<10;j++)path([[30+j*40,35],[30+j*40,199]],'#30273c',1);
   wave(30,116,360,1+goal(0)*4,18+goal(1)*61,paper,time);
   wave(30,116,360,1+values[0]*4,18+values[1]*61,match()?green:accent,time);
   box(25,227,370*Math.min(1,lock/.8),6,3,green);
   if(dwell){
    for(let n=0;n<18;n++)box(rand(26,290),rand(34,192),rand(10,96),2,0,'#ffffff60');
    box(25,227,370*dwell/5,6,3,accent)
   }
   values.forEach((v,i)=>{
    let y=304+i*107;
    txt(i?'VÝŠKA':'FREKVENCE   '+(87.7+Math.max(0,v-.035)*21).toFixed(1).replace('.',',')+' MHz',210,y-39,15);
    box(40,y-9,340,18,9,ink);box(40+(goal(i)-tolerance)*340,y-12,680*tolerance,24,5,green);
    dot(40+v*340,y,21,accent);dot(40+v*340,y,8,ink)
   })
  }
 }
}

function gate(){
 let eyes,teeth,shownE,shownT,dx=0,startX,startY,done=0,kind,color,cool=0;
 function roll(){
  eyes=1+pick(3);teeth=1+pick(5);shownE=eyes;shownT=teeth;kind=pick(3);color=catalog[pick(6)][1];
  if(pick(2)){if(pick(2))shownE=eyes%3+1;else shownT=teeth%5+1}
 }
 roll();
 const need=stage+2;
 return {
  limit:need*(3.7-stage*.32),
  hint:()=> 'Oči i zuby souhlasí? Doprava. Jinak doleva. Můžeš také klepnout dole.',
  info:()=> 'KONTROLA '+(done+1)+' / '+need,
  tick(dt){cool=Math.max(0,cool-dt)},
  down(x,y){startX=x;startY=y},
  move(x){dx=clamp(x-startX,-115,115)},
  cancel(){dx=0},
  up(x,y){
   const delta=x-startX;dx=0;
   if(cool||Math.abs(delta)<45&&(startY<370||y<370))return;
   const admit=Math.abs(delta)>=45?delta>0:x>210;
   if(admit!==(eyes===shownE&&teeth===shownT))return finish(false,admit?'Prošel podvodník!':'Vyhodil jsi ředitele.');
   done++;tone(320+done*65);cool=.18;
   if(done===need)finish(true,'Vrátný měsíce.');else roll()
  },
  paint(){
   at(210+dx,180,1,dx*.002,()=>{
    box(-155,-156,310,327,18,paper);box(-142,-143,284,198,12,'#48365c');
    face(0,-29+Math.sin(now*3)*3,179,color,eyes,teeth,kind);
    txt('PRŮKAZ  /  '+(stage*100+done+1),0,80,16,ink);txt('OČI  '+shownE+'     ZUBY  '+shownT,0,124,27,ink)
   });
   box(10,376,193,78,14,red);box(217,376,193,78,14,green);txt('← FALEŠNÝ',106,416,21,ink);txt('PUSTIT →',313,416,21,ink)
  }
 }
}

// Even-odd rule also handles loops that cross themselves.
function inside([x,y],poly){
 let yes=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[u,v]=poly[j];
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)yes=!yes
 }
 return yes
}
function souls(){
 const count=stage<4?2:3,items=[],spots=Array.from({length:16},(_,i)=>[60+i%4*100,68+Math.floor(i/4)*110]);
 for(let i=0;i<count+stage;i++)items.push([...spots.splice(pick(spots.length),1)[0],rand(0,tau)]);
 let trace=[],miss='',tries=3;
 const positions=()=>items.map(([x,y,a])=>[x+Math.sin(time*1.6+a)*stage*3,y+Math.cos(time*2+a)*stage*3]);
 function add(x,y){if(!trace.length||Math.hypot(x-trace.at(-1)[0],y-trace.at(-1)[1])>2)trace.push([x,y])}
 return {
  limit:18,
  hint:()=> 'Obkruž všechny bílé duše jedním tahem. Rozhoduje střed postavy v okamžiku puštění.',
  info:()=>miss||'POKUSY '+tries,
  down(x,y){miss='';trace=[[x,y]]},move:add,cancel(){trace=[]},
  up(x,y){
   add(x,y);if(trace.length<3){trace=[];return}
   const caught=positions().map(p=>inside(p,trace));trace=[];
   if(caught.slice(count).some(Boolean))miss='PARAZIT UVNITŘ!';
   else if(!caught.slice(0,count).every(Boolean))miss='DUŠE UTEKLA!';
   else return finish(true,'Zabaleno bez parazitů.');
   tone(200,.2,85);if(!--tries)finish(false,'Děravá past.')
  },
  paint(){
   if(trace.length>1){c.beginPath();trace.forEach(q=>c.lineTo(...q));c.fillStyle='#70f4ca2b';c.fill('evenodd');path(trace,accent,5);c.setLineDash([6,7]);path([trace.at(-1),trace[0]],paper,2);c.setLineDash([])}
   positions().forEach(([x,y],i)=>i<count?soul(x,y,22):face(x,y,51,red,1,3))
  }
 }
}
const factories=[null,photo,lockers,radio,gate,souls];
const night=addNightGames();
const signalId=catalog.length;
function unlockSignal(){
 if(catalog[signalId])return;
 save('creepy.signal1987',1);
 catalog.push(['Signál 1987','#ff758d','Kazeta ze školního rozhlasu. Nahráno zítra.','signal-1987',
  'Páska č. 27','Zadej rok vysílání. Každá chyba přetočí pásku na začátek.']);
 factories.push(signal1987)
}
if(read('creepy.signal1987'))unlockSignal();

function signal1987(){
 const code='1987',keys='7891';
 let entered='',error=0;
 function play(){
  if(navigator.onLine===false){
   $('description').textContent='Záznam je na YouTube. Připoj se a zkus to znovu.';
   return
  }
  save('win'+signalId,1);
  dialog('reward','Nikdy tě neopustím','★ Tajný odznak získán. Kazeta je tvoje.','Přehrát znovu',play);
  $('tag').textContent='87,7 MHz  •  ARCHIV';
  window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ','_blank','noopener,noreferrer')
 }
 return {
  limit:0,hint:()=> 'Kód je rok, ze kterého přišel signál.',
  info:()=>error?'PŘETÁČÍM…':'PÁSKA 27',
  tick(dt){error=Math.max(0,error-dt)},
  down(x,y){
   if(error||y<291||y>385)return;
   const i=Math.floor((x-24)/94);
   if(i<0||i>=4||Math.abs(x-(69+i*94))>40)return;
   if(keys[i]!==code[entered.length]){entered='';error=.42;tone(220,.35,60);return}
   entered+=keys[i];tone(280+entered.length*100);
   if(entered===code){
    dialog('recording','Záznam obnoven','Někdo na druhém konci pořád čeká. Otevře se YouTube.','Přehrát zachycený záznam',play);
    $('tag').textContent='IX. B   •   1987'
   }
  },
  paint(){
   box(19,43,382,212,15,ink);box(32,57,356,135,9,paper);
   txt('ŠKOLNÍ ROZHLAS   /   IX. B',210,81,17,ink);
   for(const x of [98,322])at(x,139,1,time*(error?-12:1),()=>{
    dot(0,0,39,ink);dot(0,0,12,accent);
    for(let n=0;n<6;n++)dot(27*Math.cos(n*tau/6),27*Math.sin(n*tau/6),5,paper)
   });
   txt(entered.padEnd(4,'_').split('').join(' '),210,139,23,ink);
   txt('●   REC    87,7 MHz',210,224,19,error?red:accent);
   [...keys].forEach((key,i)=>{
    const x=69+i*94;
    box(x-40,298,80,94,10,ink);box(x-40,291,80,94,10,entered.includes(key)?green:accent);
    txt(key,x,338,40,ink)
   })
  }
 }
}
function draw(){
 box(0,0,420,470,0,'#241f35');
 for(let y=10;y<470;y+=20)for(let x=10;x<420;x+=20)dot(x,y,1,'#43395b');
 game.paint();if(id>=6)night.effects();$('round').textContent='KOLO '+stage+'/6';$('info').textContent=game.info();
 if(id===signalId){$('round').textContent='ARCHIV';$('time').textContent='87,7 MHz'}
 else $('time').textContent=duration?Math.max(0,duration-time).toFixed(1)+' s':score+' b.';
 const hint=game.hint();if($('hint').textContent!==hint)$('hint').textContent=hint
}
function frame(ms){
 const dt=clamp((ms-last)/1000,0,.06);last=ms;now+=dt;
 if(mode==='play'){
  if(!game.waiting?.()){time+=dt;game.tick?.(dt)}
  if(duration&&time>=duration)finish(false,'Zazvonilo!');
  if(mode==='play')draw()
 }
 requestAnimationFrame(frame)
}
function point(e){const b=cv.getBoundingClientRect();return [(e.clientX-b.left)*420/b.width,(e.clientY-b.top)*470/b.height]}
cv.onpointerdown=e=>{
 if(mode!=='play'||held!==null)return;
 held=e.pointerId;cv.setPointerCapture(held);game.down(...point(e))
};
cv.onpointermove=e=>{
 if(mode!=='play')return;
 if(held===e.pointerId)game.move?.(...point(e));
 else if(held===null&&e.pointerType==='mouse')game.hover?.(...point(e))
};
cv.onpointerup=e=>{if(held===e.pointerId){held=null;game.up?.(...point(e))}};
cv.onlostpointercapture=cv.onpointercancel=e=>{if(held===e.pointerId){held=null;game.cancel?.()}};
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫ Zvuk':'♪ Ticho';tone(440)};
$('pause').onclick=pause;
onkeydown=e=>{if(id>0&&!e.repeat&&['p','Escape'].includes(e.key))pause()};
document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')pause()};
onhashchange=route;onpageshow=e=>{if(e.persisted)route()};route();requestAnimationFrame(frame);
if(location.protocol==='file:')$('offline').textContent='● MÍSTNÍ KOPIE';
else if('serviceWorker' in navigator){
 $('offline').textContent='UKLÁDÁM HRY…';
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const worker=reg.installing;
  if(worker)worker.addEventListener('statechange',()=>{
   if(worker.state==='redundant'&&!reg.active)$('offline').textContent='OFFLINE NEDOSTUPNÉ'
  });
  return navigator.serviceWorker.ready
 }).then(()=>{
  $('offline').textContent='● OFFLINE PŘIPRAVENO'
 }).catch(()=>{$('offline').textContent='OFFLINE NEDOSTUPNÉ'})
}else $('offline').textContent='OFFLINE VYŽADUJE HTTPS';
