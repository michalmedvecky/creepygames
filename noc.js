// Second collection. Each factory owns one round. The shared clock stops on pause.
function addNightGames(){
 const art=new Map();
 function add(slug,name,color,summary,rule,ending,factory,cover){
  const i=catalog.length;
  art.set(i,cover);
  catalog.push([name,color,summary,slug,name,rule,ending]);
  factories.push(()=>({
   hint:()=>rule,
   info:()=>'',limit:18,down(){},
   ...factory(stage)
  }))
 }
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const point=(x,y)=>({x,y}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const center=()=>point(210,235);
 const polar=(p,r,a)=>point(p.x+r*Math.cos(a),p.y+r*Math.sin(a));
 const xy=p=>[p.x,p.y];
 const safe=(p,r=20)=>point(clamp(p.x,r,420-r),clamp(p.y,r,470-r));
 const ring=(p,r,col,w=3,from=0,to=tau)=>{
  c.beginPath();c.arc(p.x,p.y,r,from,to);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 };
 const line=(a,b,col,w=3)=>path([xy(a),xy(b)],col,w);
 const hero=(p,col=accent,size=39)=>face(p.x,p.y,size,col,2,3,1,.08*Math.sin(6*time));
 const enemy=(p,size=40)=>face(p.x,p.y,size,red,1,3,0);
 const food=p=>soul(p.x,p.y,14);
 const progress=(a,b)=>a+' / '+b;
 function reward(p){
  tone(480+pick(4)*100,.13,1100);
  if(p)bursts.push({...p,t:time})
 }
 let bursts=[];
 function scatter(n,avoid=[],gap=74,pad=40){
  const out=[];
  for(let i=0;i<n;i++){
   let best,space=-1;
   for(let j=0;j<90;j++){
    const p=point(rand(pad,420-pad),rand(pad,470-pad));
    const d=Math.min(...avoid.concat(out).map(q=>dist(p,q)));
    if(d>space){space=d;best=p}
    if(space>gap)break
   }
   out.push(best)
  }
  return out
 }
 function approach(p,to,step){
  const f=Math.min(1,step/(dist(p,to)||1));
  p.x+=(to.x-p.x)*f;p.y+=(to.y-p.y)*f
 }
 // Drag, tap a waypoint, or steer with the mouse. Cap speed in board units.
 function pilot(p,speed=295){
  let to={...p};
  function aim(x,y){to=safe(point(x,y),22)}
  return {down:aim,move:aim,hover:aim,cancel(){to={...p}},fly(dt){approach(p,to,dt*speed)}}
 }
 function collect(p,items,r=29){
  const j=items.findIndex(v=>dist(v,p)<r);
  if(j<0)return false;
  reward(items.splice(j,1)[0]);return true
 }
 function coverTrail(color){
  path([[-115,30],[-70,-34],[-12,23],[48,-35],[115,20]],ink,8);
  enemy(point(-67,-33),55);face(9,8,90,color,2,3,1);soul(82,-24,24)
 }

 add('utery','Úterý tě kopíruje','#cbff5d','Žvýkačka je zpátky. A běží ti po zádech.',
 'Táhni žvýkačku za bílými dušemi. Kopie běží po tvé trase se zpožděním. Nezastavuj a nevracej se jim do pusy.',
 'Středa podala žádost o ochranu svědka.',s=>{
  const p=center(),drive=pilot(p,310),n=4+s,items=scatter(n,[p],86);
  let started=false;
  function chase(x,y){started=true;drive.down(x,y)}
  const trail=[],clones=[],lag=2.05-.15*s;
  return {...drive,down:chase,move:chase,hover:chase,limit:13,
   waiting:()=>!started,
   info:()=>!started?'TÁHNI PRO START':progress(n-items.length,n)+'  •  '+clones.length+' × TY',
   tick(dt){
    drive.fly(dt);trail.push({...p,t:time});
    clones.length=0;
    for(let i=1;i<=Math.ceil(s/2);i++){
     const a=trail.find(q=>q.t>=time-i*lag);
     if(time>i*lag&&a)clones.push(a)
    }
    while(trail.length>2&&trail[1].t<time-lag*3)trail.shift();
    if(clones.some(q=>dist(q,p)<30))return finish(false,'Doběhlo tě úterý.');
    if(collect(p,items)&&!items.length)finish(true,'O chlup před sebou.')
   },
   paint(){
    if(trail.length)path(trail.map(xy),'#655074',5);
    items.forEach(food);clones.forEach(q=>enemy(q));hero(p);
    if(!started){txt('TÁHNI',210,276,15,accent)}
    else if(time<lag){ring(center(),24,red,3,-Math.PI/2,-Math.PI/2+tau*time/lag);txt('KOPIE',210,271,11,red)}
   }
  }
 },coverTrail);

 add('zrcadlo','Dvojče ze záchodu','#81e9ff','Jedna ruka, dvě těla a velmi špatné zrcadlo.',
 'Táhni vlevo. Dvojče napravo kopíruje tvůj pohyb zrcadlově. Sbírej duše na obou stranách a oběma těly se vyhni zubům.',
 'V zrcadle už se zase odráží jen jeden z vás.',s=>{
  const p=point(100,233),other=()=>point(420-p.x,p.y),drive=pilot(p);
  const mirrored=q=>point(420-q.x,q.y);
  const teeth=seq(1+Math.floor(s/2),i=>point(i%2?66:145,[117,345,340,120][i]));
  const n=s+3,items=[];
  // Place food away from both projected danger zones.
  for(let i=0;i<n;i++){
   let q;
   for(let tries=0;tries<300;tries++){
    q=point(rand(29,181),rand(34,436));
    if([p,...teeth,...items].every(b=>dist(b,q)>52))break
   }
   items.push(q)
  }
  const visible=items.map((q,i)=>i%2?mirrored(q):q);
  function aim(x,y){drive.down(Math.min(x,420-x,185),y)}
  return {down:aim,move:aim,hover:aim,cancel:drive.cancel,limit:19,info:()=>progress(n-visible.length,n),
   tick(dt){
    drive.fly(dt);
    if(teeth.some(q=>dist(p,q)<30))return finish(false,'Sedm let smůly.');
    collect(p,visible);collect(other(),visible);
    if(!visible.length)finish(true,'Zrcadlo prasklo.')
   },
   paint(){
    box(208,0,4,470,2,accent);visible.forEach(food);
    teeth.forEach((q,i)=>enemy(i%2?q:mirrored(q)));
    hero(p);hero(other(),'#bb91ff')
   }
  }
 },col=>{box(-4,-82,8,164,2,ink);for(let i of [-1,1])face(i*54,4,91,i>0?'#ab73ff':paper,2,3,0,i*.2)});

 add('inkoust','Sešit tě škrtne','#ff97d4','Co jednou načmáráš, to tě může kousnout.',
 'Sbírej duše. Za tebou tuhne inkoust. Nekřiž vlastní červenou čáru. Zmizí, když chvíli počkáš.',
 'Úkol splněn. Sešit žádá o přestup.',s=>{
  const p=center(),drive=pilot(p),n=s+4,items=scatter(n,[p],78),trail=[];
  let length=0,prev={...p};
  return {...drive,limit:15,info:()=>progress(n-items.length,n),
   tick(dt){
    drive.fly(dt);
    while(trail.length&&time-trail[0].t>2+s*.65)trail.shift();
    if(dist(p,prev)>4){
     length+=dist(p,prev);trail.push({...p,t:time,d:length});prev={...p}
    }
    if(trail.some(q=>length-q.d>46&&dist(p,q)<19))return finish(false,'Škrt přes rozpočet.');
    if(collect(p,items)&&!items.length)finish(true,'Čistopis prošel.')
   },
   paint(){
    for(let y=20;y<470;y+=32)path([[0,y],[420,y]],'#42334f',1);
    for(const q of trail)dot(q.x,q.y,7,length-q.d>46?red:accent);
    items.forEach(food);hero(p)
   }
  }
 },col=>{path([[-110,50],[-69,-45],[47,50],[78,-50],[-6,-15]],ink,12);face(-7,-12,71,paper,3,2,2);dot(79,-46,16,red)});

 add('vysavac','Vysavač duchů','#68efc4','Sbírej duchy na šňůru a dovez je do prádelny.',
 'Táhni vysavač k duchům. Vleč je do kruhu uprostřed. Čím víc jich vezeš, tím pomaleji jedeš. Červená tlama hlídá trasu.',
 'Vypráno na 90 stupňů. Straší už jen ponožky.',s=>{
  const p=center(),drive=pilot(p,315),n=3+s,items=scatter(n,[p],100),tow=[];
  const guard=()=>polar(center(),126,time*(.6+s*.15));
  return {...drive,limit:23,info:()=>progress(n-items.length-tow.length,n)+'  •  VEZEŠ '+tow.length,
   tick(dt){
    drive.fly(dt/(1+tow.length*.37));
    if(dist(p,guard())<29)return finish(false,'Ucpaný filtr.');
    const j=items.findIndex(q=>dist(p,q)<38);
    if(j>=0){tow.push(items.splice(j,1)[0]);reward(p)}
    tow.forEach((q,i)=>approach(q,i?tow[i-1]:p,dist(q,i?tow[i-1]:p)*dt*7));
    if(dist(p,center())<47&&tow.length){tow.length=0;reward(p);if(!items.length)finish(true,'Buben je plný.')}
   },
   paint(){
    ring(center(),45,accent,6);txt('DOMŮ',210,237,14);
    ring(center(),126,'#563345',2);enemy(guard());
    items.forEach(food);tow.forEach((q,i)=>{line(q,i?tow[i-1]:p,accent);food(q)});hero(p)
   }
  }
 },col=>{ring(point(45,0),58,ink,12);face(45,0,76,ink,1,3,2);for(let j=0;j<3;j++)soul(-25-j*32,Math.sin(j*4)*32,19)});

 add('popcorn','Mozkový popcorn','#ffbd5b','Každé sousto za tebou za chvíli pukne.',
 'Seber bílé duše. Po každé zůstane tikající pukavec. Uteč z tečkovaného kruhu dřív, než zčervená.',
 'Mikrovlnka dostala důtku.',s=>{
  const p=center(),drive=pilot(p),n=s+5,items=scatter(n,[p],72),bombs=[];
  const fuse=1.35-s*.1,r=62+7*s;
  return {...drive,limit:14,info:()=>items.length?progress(n-items.length,n):'UTEČ Z KRUHU!',
   tick(dt){
    drive.fly(dt);
    for(const q of bombs){
     if(time-q.t>=fuse&&time-q.t<fuse+.45&&dist(p,q)<r+10)return finish(false,'PUK!')
    }
    const j=items.findIndex(q=>dist(q,p)<30);
    if(j>=0){bombs.push({...items.splice(j,1)[0],t:time});reward(p)}
    if(!items.length&&time-bombs.at(-1).t>fuse+.45)finish(true,'Zbyla jen sůl.')
   },
   paint(){
    for(const q of bombs){
     let a=(time-q.t)/fuse;
     if(a<1){
      c.setLineDash([6,7]);ring(q,r,accent,2);c.setLineDash([]);
      dot(q.x,q.y,12,red);ring(q,18,red,4,0,tau*a)
     }else if(time-q.t<fuse+.45){dot(q.x,q.y,r,'#ff537665');ring(q,r,red,5)}
    }
    items.forEach(food);hero(p)
   }
  }
 },col=>{for(let j=0;j<11;j++){let q=polar(point(0,0),62,j*tau/11);dot(q.x,q.y,20,paper)}face(0,7,100,red,1,4,0)});

 add('dozor','Dozor za víčky','#ddadff','Když školník mrkne, můžeš dělat úplně všechno.',
 'Drž prst a táhni pro duše. Před otevřením oka prst zvedni. Když oko zčervená, nesmíš se pohnout.',
 'Školník si myslí, že jsi věšák.',s=>{
  const p=point(210,410),drive=pilot(p,260),n=s+3,items=scatter(n,[p],75);
  items.forEach(q=>q.y=90+q.y*.77);
  let touching=false;
  const span=2.6-.18*s,clock=()=>time%(span+1),open=()=>clock()>=span;
  return {down(x,y){touching=true;drive.down(x,y)},move:drive.move,up(){touching=false},cancel(){touching=false},
   limit:19,info:()=>open()?'ANI HNOUT!':clock()>span-.62?'PUSŤ!':'BĚŽ!',
   tick(dt){
    const from={...p};if(touching)drive.fly(dt);
    if(open()&&dist(from,p)>.15)return finish(false,'Přistižen při životě.');
    if(collect(p,items)&&!items.length)finish(true,'Nápadně nenápadný.')
   },
   paint(){
    box(8,7,404,76,20,open()?red:clock()>span-.62?'#ffbf61':accent);
    if(open())eye(210,45,31,(p.x-210)*.045);
    else{path([[165,32],[210,54],[255,32]],ink,7);box(20,71,380*(1-clock()/span),6,3,ink)}
    items.forEach(food);hero(p)
   }
  }
 },col=>{eye(0,0,65,13);for(let i=-2;i<=2;i++)path([[i*21,-47],[i*34,-86]],ink,8)});

 add('rovnatka','Orbitální rovnátka','#ff98aa','Hlava se bojí. Zub na provázku má hlad.',
 'Táhni hlavu. Jen obíhající zub dokáže sníst červené bakterie. Když se bakterie dotkne hlavy, máš kaz.',
 'Zubař se odhlásil ze systému.',s=>{
  const p=center(),drive=pilot(p,235),n=s+2,items=scatter(n,[p],94,59);
  const tooth=()=>polar(p,64,time*(2.85+.22*s));
  return {...drive,limit:22,info:()=>progress(n-items.length,n),
   tick(dt){
    drive.fly(dt);
    if(items.some(q=>dist(q,p)<27))return finish(false,'Kaz jako vrata.');
    if(collect(tooth(),items,31)&&!items.length)finish(true,'Čisté svědomí i chrup.')
   },
   paint(){ring(p,64,'#79576e',2);line(p,tooth(),accent,4);items.forEach(q=>enemy(q,31));hero(p);
    const q=tooth();box(q.x-13,q.y-15,26,26,8,paper);
    for(let i of [-1,1])dot(q.x+i*8,q.y+10,5,paper);eye(q.x,q.y-3,6)}
  }
 },col=>{ring(point(0,0),61,ink,4);face(0,0,82,paper,2,5,0);soul(60,0,24);enemy(point(-84,-29),48)});

 add('stado','Tělocvik pro duchy','#b2f291','Duchové před tebou prchají. Zažeň je do sprch.',
 'Táhni strašidlo za bílé duchy. Plašíš je směrem od sebe. Vyžeň všechny horním zeleným okrajem.',
 'Všichni se osprchovali. I ti bez těla.',s=>{
  const p=point(210,418),drive=pilot(p,355),n=2+s,items=scatter(n,[p],77);
  items.forEach(q=>q.y=110+q.y*.55);
  return {...drive,limit:25,info:()=>progress(n-items.length,n),
   tick(dt){
    drive.fly(dt);
    for(let j=items.length-1;j>=0;j--){
     const q=items[j],d=dist(q,p);
     if(d<112){
      let step=dt*(230-d)/(d||1);
      q.x=clamp(q.x+(q.x-p.x)*step,29,391);
      q.y=Math.min(409,q.y+(q.y-p.y)*step);
     }
     if(q.y<48){items.splice(j,1);reward(q)}
    }
    if(!items.length)finish(true,'Třída je v páře.')
   },
   paint(){box(0,0,420,42,0,green);txt('↑   SPRCHY   ↑',210,22,18,ink);ring(p,112,'#bcff8044',2);items.forEach(food);hero(p)}
  }
 },col=>{face(0,37,93,ink,3,3,0);for(let i=-1;i<=1;i++)soul(i*60,-38+Math.abs(i)*16,25)});

 add('sifon','Vír v umyvadle','#7edaff','Jedeš do odpadu. Přestupuj mezi dvěma proudy.',
 'Klepnutím přeskoč na druhou kružnici. V každé dvojici zamiř na bílou duši. Červená tlama tě spolkne.',
 'Odtok vyplivl tvou omluvenku.',s=>{
  let lane=0,a=0;
  const n=3+s,step=tau/(n+1),speed=.89+.16*s;
  const coins=seq(n,i=>({a:step*(i+1),lane:(i+Math.floor(i/3))%2,got:false}));
  const pos=(k,b)=>polar(center(),k?169:105,b);
  return {limit:2*tau/speed+.1,info:()=>progress(coins.filter(q=>q.got).length,n),
   down(){lane=1-lane;tone(300+250*lane)},
   tick(dt){
    a+=dt*speed;
    for(const q of coins){
     if(q.got||Math.abs(Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a)))>.18)continue;
     if(lane!==q.lane)return finish(false,'Spolkla tě výlevka.');
     q.got=true;reward(pos(lane,q.a))
    }
    if(coins.every(q=>q.got))finish(true,'Proti proudu!')
   },
   paint(){
    [105,169].forEach(r=>ring(center(),r,'#544870',7));
    for(let i=0;i<5;i++)ring(center(),12+i*12,accent,3,i+time,i+time+4);
    for(const q of coins)if(!q.got){food(pos(q.lane,q.a));enemy(pos(1-q.lane,q.a),32)}
    hero(pos(lane,a));txt('↻',210,235,28)
   }
  }
 },col=>{for(let r of [36,68,101])ring(point(0,0),r,ink,5);soul(-67,2,23);enemy(point(40,0),54)});

 add('kytice','Kytice v žaludku','#ff8ab8','Školní masožravka spolkla tvůj batoh. Proleť jí krkem.',
 'Držením stoupáš, puštěním klesáš. Proleť mezi zuby až na konec krku. Držet můžeš kdekoliv.',
 'Batoh se vrátil. Domácí úkol byl stráven.',s=>{
  let y=235,vy=0,held=false;
  const speed=100+14*s,gap=214-12*s,n=4+s;
  const gates=seq(n,i=>point(365+i*207,235+Math.sin(i*1.52+s)*86));
  return {limit:30,info:()=>progress(gates.filter(q=>q.x<74).length,n),
   down(){held=true},up(){held=false},cancel(){held=false},
   tick(dt){
    vy=clamp(vy+dt*(held?-465:348),-215,215);y=clamp(y+vy*dt,21,449);
    if(y===21||y===449)vy=0;
    for(let q of gates){
     const x=q.x;q.x-=dt*speed;
     if(Math.abs(q.x-94)<34&&Math.abs(q.y-y)>gap/2-14)return finish(false,'Jsi přesnídávka.');
     if(x>=60&&q.x<60)reward(point(94,y))
    }
    if(gates.at(-1).x<55)finish(true,'Venku z krku.')
   },
   paint(){
    for(let q of gates)if(q.x<454&&q.x>-34){
     for(let dir of [-1,1]){
      const h=q.y+dir*gap/2;
      box(q.x-23,dir<0?0:h+28,46,dir<0?h-28:470-h-28,8,red);
      path([[q.x-22,h+dir*40],[q.x+22,h+dir*40],[q.x,h]],paper,1,true)
     }
    }
    hero(point(94,y));txt(held?'↑':'↓',43,y,28,accent)
   }
  }
 },col=>{for(let i=-2;i<=2;i++)for(let d of [-1,1])path([[i*45-20,d*85],[i*45+20,d*85],[i*45,d*38]],paper,1,true);face(0,0,66,ink,1,3,2)});

 add('aktovka','Aktovka bez dna','#ffc35c','Chytej svačiny. Vyplivni učebnice.',
 'Táhni batoh doleva a doprava. Chytej bílé duše a uhýbej červeným učebnicím. Dvě chyby a letíš.',
 'Batoh je sytý. Ty máš pořád hlad.',s=>{
  const p=point(210,406),n=s+4,drops=[];
  let next=0,good=0,miss=0,to=210;
  function aim(x){to=clamp(x,39,381)}
  return {limit:24,down:aim,move:aim,hover:aim,info:()=>progress(good,n)+'  •  CHYBY '+miss+'/2',
   tick(dt){
    approach(p,point(to,p.y),dt*540);
    if(time>=next){
     const bad=drops.length%3===1;
     drops.push({...point(48+pick(5)*81,21),bad});next=time+1.12-.08*s
    }
    for(const q of drops){
     q.y+=dt*(148+s*23);
     if(q.done||q.y<387)continue;
     q.done=true;
     if((Math.abs(q.x-p.x)<58)===q.bad){miss++;tone(110);if(miss>=2)return finish(false,'Dvojka z chytání.')}
     else if(!q.bad){good++;reward(p);if(good===n)return finish(true,'Svačina v bezpečí.')}
    }
   },
   paint(){
    for(const q of drops)if(!q.done){
     if(q.bad){box(q.x-21,q.y-21,42,42,5,red);txt('1+1',q.x,q.y,16,ink)}else food(q)
    }
    box(p.x-43,p.y-15,86,67,13,accent);box(p.x-36,p.y-9,72,17,6,ink);eye(p.x,p.y+29,15)
   }
  }
 },col=>{box(-62,-31,124,102,18,ink);eye(0,29,25);box(-49,-21,98,15,7,red);soul(-9,-47,24);box(59,-55,45,43,6,red);txt('1+1',81,-33,17,ink)});

 add('mlecny','Mléčný déšť','#a3e6fa','Zoubková víla má hlad. Tref pohyblivou pusu.',
 'Klepni a pusť zub svisle dolů. Pusa mezitím jede dál. Tři zuby vedle a víla kouše.',
 'Víla ti pod polštář vrátila drobné i s dásní.',s=>{
  let falling=null,got=0,miss=0;
  const n=2+Math.ceil(s/2),wide=72-s*4;
  const hook=()=>210+152*Math.sin(time*(1.55+.18*s));
  const mouth=()=>210+116*Math.sin(time*(.64+.07*s)+s);
  return {limit:27,info:()=>progress(got,n)+'  •  VEDLE '+miss+'/3',
   down(){if(!falling){falling=point(hook(),84);tone(760,.3,190)}},
   tick(dt){
    if(!falling)return;
    falling.y+=dt*550;
    if(falling.y>=374){
     if(Math.abs(mouth()-falling.x)<=wide){reward(falling);if(++got===n)return finish(true,'Stomatologická trefa.')}
     else if(++miss===3)return finish(false,'Víla cvakla naprázdno.');
     else tone(100);
     falling=null
    }
   },
   paint(){
    const x=mouth();
    box(x-wide-12,348,wide*2+24,102,25,accent);box(x-wide,368,wide*2,47,19,ink);
    for(let j of [-1,1])eye(x+j*24,346,19);
    const q=falling||point(hook(),84);
    if(!falling){line(point(q.x,0),q,accent,5);c.setLineDash([5,9]);line(q,point(q.x,374),'#ffffff55',2);c.setLineDash([])}
    box(q.x-15,q.y-16,30,30,9,paper);for(let j of [-1,1])dot(q.x+j*9,q.y+13,6,paper);eye(q.x,q.y-3,8)
   }
  }
 },col=>{face(0,30,114,'#aa7be2',2,5,0);box(-18,-79,36,39,10,paper);eye(0,-62,9);path([[-65,-40],[-50,-18],[-35,-40]],ink,6)});

 add('pusa','Pusu na zip','#ffbf80','Z úst ti utíkají čísla. Pochytej je po řadě.',
 'Klepej na čísla od jedničky nahoru. Čísla se pohybují a občas schovají. Dvě chyby probudí učitele.',
 'Konečně někdo spočítal tvoje výmluvy.',s=>{
  const n=4+s,spots=seq(12,i=>point(62+i%4*99,92+Math.floor(i/4)*143));
  const nums=seq(n,i=>({...spots.splice(pick(spots.length),1)[0],i,phase:rand(0,tau)}));
  let wanted=1,miss=0;
  const pos=q=>polar(q,13+s*1.2,time*(1+s*.33)+q.phase);
  return {limit:12,info:()=> 'NAJDI '+wanted+'  •  '+progress(wanted-1,n),
   down(x,y){
    let h=nums.find(q=>q.i>=wanted-1&&dist(point(x,y),pos(q))<37);
    if(!h)return;
    if(h.i!==wanted-1){tone(110);if(++miss===2)finish(false,'Špatné pořadí.');return}
    reward(pos(h));if(++wanted>n)finish(true,'Ticho jako v lavici.')
   },
   paint(){
    for(const q of nums)if(q.i>=wanted-1){
     let p=pos(q);dot(p.x,p.y,34,accent);dot(p.x,p.y,29,ink);
     if(time>1&&Math.sin(q.phase+time*3)>.94-.055*s)eye(p.x,p.y,18);
     else txt(q.i+1,p.x,p.y,29)
    }
   }
  }
 },col=>{for(let j=-1;j<=1;j++){dot(j*65,j*21,34,ink);txt([3,1,2][j+1],j*65,j*21,36)}eye(-18,-60,18)});

 add('dech','Dýchá za tebe','#93f1ca','V plicích ti bydlí nájemník. Nauč ho dýchat.',
 'Drž pro nádech, pusť pro výdech. Udrž bílou ručičku v pohyblivém zeleném pásmu. Získaný čas se sčítá.',
 'Nájemník zaplatil za vzduch.',s=>{
  let level=.5,held=false,got=0;
  const goal=()=>.5+.28*Math.sin(time*(.65+.12*s)),width=.175-.012*s,need=3+s*.45;
  const y=v=>415-v*360;
  return {limit:15,info:()=>got.toFixed(1)+' / '+need.toFixed(1)+' s',
   down(){held=true},up(){held=false},cancel(){held=false},
   tick(dt){
    level=clamp(level+(held?.58:-.47)*dt,0,1);
    if(Math.abs(goal()-level)<width){got+=dt;if(got>=need)finish(true,'Ještě dýcháš!')}
   },
   paint(){
    box(300,45,84,380,25,ink);box(304,y(goal()+width),76,width*720,10,green);
    box(283,y(level)-5,116,10,5,paper);
    for(let j of [-1,1]){
     let x=146+j*51;box(x-43,245-110*level,86,90+136*level,42,accent);eye(x,274-46*level,22)
    }
    path([[146,102],[146,188],[100,231]],paper,12);path([[146,188],[190,231]],paper,12);
    txt(held?'NÁDECH':'VÝDECH',146,65,21);box(20,442,380*got/need,8,4,green)
   }
  }
 },col=>{for(let j of [-1,1]){box(j*47-40,-44,80,113,37,ink);eye(j*47,13,23)}path([[0,-74],[0,-25],[-31,4]],paper,9);path([[0,-25],[31,4]],paper,9)});

 function segment(p,a,b){
  const u=b.x-a.x,v=b.y-a.y;
  const f=clamp(((p.x-a.x)*u+(p.y-a.y)*v)/(u*u+v*v||1),0,1);
  return dist(p,point(a.x+f*u,a.y+f*v))
 }
 add('pavouk','Nitě paní třídní','#baadff','Přestřihni provázky loutek. Rudé nitě vedou do sborovny.',
 'Přejeď prstem přes bílé nitě. Červených se při tahu nedotkni. Mezi tahy můžeš prst zvednout.',
 'Třída se poprvé hýbe dobrovolně.',s=>{
  const n=3+Math.ceil(s/2),step=348/(n-1),cut=new Set(),trace=[];
  const cord=i=>point(36+i*step,238+85*Math.sin(i+time*(.8+s*.18)));
  const threat=i=>point(36+(i+.5)*step,235+Math.sin(time*1.6+i)*102);
  function slice(x,y){
   const b=point(x,y),a=trace.at(-1);trace.push(b);if(!a)return;
   for(let j=0;j<n-1;j++){
    const q=threat(j);
    if(segment(q,a,b)<13||segment(point(q.x,q.y-56),a,b)<10||segment(point(q.x,q.y+56),a,b)<10||
     [a,b].some(p=>Math.abs(p.x-q.x)<6&&Math.abs(p.y-q.y)<60)||
     (b.x!==a.x&&(a.x-q.x)*(b.x-q.x)<=0&&Math.abs(a.y+(b.y-a.y)*(q.x-a.x)/(b.x-a.x)-q.y)<64))
     return finish(false,'Zazvonil alarm!')
   }
   for(let i=0;i<n;i++){
    const q=cord(i);
    if(!cut.has(i)&&(a.x-q.x)*(b.x-q.x)<=0&&a.x!==b.x&&Math.abs(a.y+(b.y-a.y)*(q.x-a.x)/(b.x-a.x)-q.y)<99){
     cut.add(i);reward(q)
    }
   }
   if(cut.size===n)finish(true,'Bez závěsu.')
  }
  function clear(){trace.length=0}
  return {limit:17,info:()=>progress(cut.size,n),down(x,y){clear();slice(x,y)},move:slice,up(x,y){slice(x,y);clear()},cancel:clear,
   paint(){
    for(let i=0;i<n;i++)if(!cut.has(i)){
     const q=cord(i);line(point(q.x,q.y-99),point(q.x,q.y+99),paper,5);
     dot(q.x,q.y-99,7,accent);food(point(q.x,q.y+110))
    }
    for(let i=0;i<n-1;i++){
     const q=threat(i);line(point(q.x,q.y-60),point(q.x,q.y+60),red,8);enemy(q,27)
    }
    if(trace.length)path(trace.map(xy),accent,5)
   }
  }
 },col=>{for(let i=-1;i<=1;i++){line(point(i*63,-90),point(i*63,25),i?ink:red,5);face(i*63,26,61,i?paper:red,2,2,2)}});

 add('nerv','Obnažený nerv','#f5e369','Doveď mravenčení z palce až do mozku.',
 'Začni na oku dole. Jedním tahem projeď světlým nervem až nahoru. Mimo něj to brní. Máš tři pokusy.',
 'Mozek potvrdil příjem palce.',s=>{
  const nodes=seq(5+s,i=>point(i?(i%2?rand(68,176):rand(244,352)):210,426-382*i/(s+4)));
  const radius=34-2*s;
  let p=null,tries=3,next=1;
  function reset(){p=null;next=1}
  function miss(){reset();tone(100);if(!--tries)finish(false,'Ztracené spojení.')}
  function trace(x,y){
   if(!p)return;
   const dest=point(x,y),steps=Math.ceil(dist(p,dest)/4);
   for(let i=0;i<steps;i++){
    approach(p,dest,4);
    if(dist(p,nodes[next])<radius){
     reward(nodes[next]);if(++next===nodes.length){finish(true,'Signál dorazil.');return}
    }else if(segment(p,nodes[next-1],nodes[next])>radius)return miss()
   }
  }
  return {limit:24,info:()=> 'POKUSY '+tries,
   down(x,y){if(dist(point(x,y),nodes[0])<43)p={...nodes[0]}},move:trace,
   up(x,y){trace(x,y);if(mode==='play'&&p)miss()},cancel:reset,
   paint(){
    path(nodes.map(xy),'#655945',radius*2+5);path(nodes.map(xy),'#ead487',radius*2);
    nodes.forEach((v,i)=>dot(v.x,v.y,7,i<next?ink:'#a77b32'));
    eye(210,426,22);face(nodes.at(-1).x,44,40,accent,2,3);
    if(p)dot(p.x,p.y,13,ink)
   }
  }
 },col=>{path([[-118,55],[-89,-39],[8,43],[85,-52],[104,17]],ink,20);eye(0,35,27);eye(82,-49,17)});

 add('zivani','Nakažlivé zívání','#9bf3dc','Máš jediné zívnutí na celou třídu.',
 'Klepni na jednoho žáka. Zívnutí přeskočí po šipkách. Najdi toho, od kterého nakazíš všechny.',
 'Konec vyučování byl jednohlasně prospán.',s=>{
  const n=s+4,side=n<=6?2:3,rows=Math.ceil(n/side),spacing=365/rows;
  const pupils=seq(n,i=>point(210+(i%side-(side-1)/2)*(side===2?195:133),55+spacing*(Math.floor(i/side)+.5)));
  // A random rooted spanning tree points from one unique source.
  const source=pick(n),seen=[source],edges=[];
  while(seen.length<n){
   const choices=[];
   for(let u of seen)for(let v=0;v<n;v++){
    if(!seen.includes(v)&&(Math.abs(v%side-u%side)+Math.abs(Math.floor(v/side)-Math.floor(u/side))===1))choices.push([u,v])
   }
   const edge=choices[pick(choices.length)];seen.push(edge[1]);edges.push(edge)
  }
  let infected=new Set(),pulse=0;
  return {limit:20,info:()=>progress(infected.size,n),
   down(x,y){
    if(infected.size)return;
    const i=pupils.findIndex(q=>dist(q,point(x,y))<40);
    if(i>=0){infected.add(i);pulse=time;reward(pupils[i])}
   },
   tick(){
    if(!infected.size||time-pulse<.32)return;
    pulse=time;const more=edges.filter(([u,v])=>infected.has(u)&&!infected.has(v));
    if(!more.length)return finish(infected.size===n,infected.size===n?'Spí úplně všichni.':'Někdo zůstal vzhůru.');
    for(let [,v] of more){infected.add(v);reward(pupils[v])}
   },
   paint(){
    for(let [u,v] of edges){
     const a=pupils[u],b=pupils[v],ar=Math.atan2(b.y-a.y,b.x-a.x),m=polar(a,dist(a,b)/2+7,ar);
     const col=infected.has(u)?green:paper;
     line(a,b,col,3);path([xy(polar(m,14,ar-2.55)),xy(m),xy(polar(m,14,ar+2.55))],col,5)
    }
    pupils.forEach((q,i)=>{
     dot(q.x,q.y,31,ink);
     if(infected.has(i))txt('Zz',q.x,q.y,22,green);else face(q.x,q.y,50,accent,1+i%3,2,i)
    })
   }
  }
 },col=>{face(-63,-14,83,paper,1,2,0);face(42,19,95,ink,2,3,2);txt('Z z',46,-47,34,ink)});

 add('ozvena','Rozhlas pozpátku','#ff91db','Reproduktor vrací tvoje slova od konce.',
 'Sleduj pořadí rozsvícených příšer. Až rozhlas ztichne, klepni na ně v opačném pořadí. Poslední jde první.',
 'Školní rozhlas právě odvolal celé pondělí.',s=>{
  const pads=[point(113,144),point(307,144),point(113,330),point(307,330)];
  const n=2+s,pattern=seq(n,()=>pick(4)),period=.93-s*.045;
  let got=0,on=-1,previous=-1,until=0;
  const playing=()=>time<.4+n*period;
  return {limit:12+n*period,info:()=>playing()?'POSLOUCHEJ OČIMA':'POZPÁTKU '+progress(got,n),
   tick(){
    if(playing()){
     const k=(time-.4)/period,j=Math.floor(k);
     on=k<0||k-j>.7?-1:pattern[j];
     if(j>=0&&j!==previous){tone(250+on*115,.23);previous=j}
    }else if(time>until)on=-1
   },
   down(x,y){
    if(playing())return;
    const i=pads.findIndex(q=>dist(q,point(x,y))<83);if(i<0)return;
    if(i!==pattern[n-got-1])return finish(false,'Ozvěna se zakoktala.');
    on=i;until=time+.23;tone(250+on*115);
    if(++got===n)finish(true,'!ěnvárpS')
   },
   paint(){
    txt(playing()?'ZAPAMATUJ SI':'TEĎ OD KONCE',210,32,18,accent);
    pads.forEach((q,i)=>{
     dot(q.x,q.y,84,i===on?paper:ink);face(q.x,q.y,i===on?124:91,catalog[i][1],1+i%3,1+i,i);
     if(on===i)ring(q,80,green,7)
    })
   }
  }
 },col=>{for(let i=1;i<=4;i++)ring(point(-30,0),30+i*18,ink,6,-1,1);face(-49,0,100,paper,3,4,0)});

 add('presazeni','Přesaď si kostru','#ffc364','Posuň celou lavici. Na konci řady se propadneš na začátek.',
 'Táhni po řádku nebo sloupci. Všichni se posunou o jedno místo dokola. Srovnej každou řadu s příšerou na levém okraji.',
 'Každý sedí ve své dimenzi.',s=>{
  const side=s<4?3:4,cell=336/side,ox=70,oy=66;
  const tiles=seq(side,()=>[]);let drag=null;
  function shift(horizontal,index,dir){
   const slice=seq(side,i=>horizontal?tiles[index][i]:tiles[i][index]);
   for(let j=0;j<side;j++){
    const v=slice[(j-dir+side)%side];
    if(horizontal)tiles[index][j]=v;else tiles[j][index]=v
   }
  }
  const solved=()=>tiles.every((row,i)=>row.every(v=>v===i));
  do{
   tiles.forEach((_,i)=>tiles[i]=Array(side).fill(i));
   for(let k=0;k<s+1;k++)shift(k%2===1,pick(side),pick(2)?1:-1)
  }while(solved());
  return {limit:0,left:3*s+5,info(){return 'TAHY '+this.left},
   down(x,y){drag=x>=ox&&x<ox+336&&y>=oy&&y<oy+336?point(x,y):null},
   cancel(){drag=null},
   up(x,y){
    if(!drag)return;
    const dx=x-drag.x,dy=y-drag.y,h=Math.abs(dx)>Math.abs(dy);
    if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
    shift(h,Math.floor((h?drag.y-oy:drag.x-ox)/cell),Math.sign(h?dx:dy));drag=null;
    tone(370);this.left--;
    if(solved())finish(true,'Třídní pořádek.');else if(!this.left)finish(false,'Přesazeno do sklepa.')
   },
   paint(){
    txt('↕   POSUŇ CELOU ŘADU   ↔',210,31,16,accent);
    tiles.forEach((row,i)=>{
     const y=oy+cell*(i+.5);
     face(31,y,43,catalog[i][1],i%3+1,i+1,i);
     row.forEach((v,j)=>{
      const x=ox+cell*(j+.5);
      box(x-cell/2+2,y-cell/2+2,cell-4,cell-4,10,v===i?'#43584e':ink);
      face(x,y,cell*.65,catalog[v][1],v%3+1,v+1,v)
     })
    })
   }
  }
 },col=>{for(let i=-1;i<=1;i++)for(let j of [-1,1])face(i*67,j*36,61,catalog[(i+j+3)%3][1],i+2,3,2)});

 add('bublina','Poslední žvýkačka','#fc8abb','Nafoukni bublinu kolem duchů, než ji propíchnou zuby.',
 'Přidrž prst mezi duchy a pusť, až bublina zakryje jejich středy. Pozor na červené zuby. Posbírej všechny nejvýš na tři bubliny.',
 'Škola odletěla. Příští zastávka je víkend.',s=>{
  const mid=point(210+24*Math.sin(s*3),235+48*Math.cos(s*2)),n=3+s,offset=rand(0,tau);
  const items=seq(n,i=>polar(mid,70+(i%2)*18,offset+i*tau/n));
  const spikes=()=>seq(2+s,j=>polar(mid,149+16*Math.sin(time*2+j),time*(1+s*.15)+j*tau/(s+2)));
  let bubble=null,r=0,left=3;
  function cancel(){bubble=null;r=0}
  function pop(){
   cancel();tone(170,.12,80);if(!--left)finish(false,'Praskla ti poslední.')
  }
  return {limit:16,info:()=> 'BUBLINY '+left+'  •  '+progress(n-items.length,n),
   down(x,y){bubble=point(x,y);r=8},cancel,
   tick(dt){
    if(!bubble)return;
    r+=dt*(82+s*13);
    if(spikes().some(q=>dist(q,bubble)<r+15))pop()
   },
   up(){
    if(!bubble)return;
    for(let i=items.length-1;i>=0;i--)if(dist(items[i],bubble)<=r)reward(items.splice(i,1)[0]);
    if(!items.length)finish(true,'To byla bublina!');else pop()
   },
   paint(){
    if(bubble){dot(bubble.x,bubble.y,r,'#ff99dc55');ring(bubble,r,accent,4)}
    for(let q of items){food(q);if(bubble&&dist(q,bubble)<=r)ring(q,23,green,3)}
    spikes().forEach(q=>enemy(q,35))
   }
  }
 },col=>{dot(0,0,70,'#fff6e58a');ring(point(0,0),70,paper,5);soul(0,0,34);enemy(point(-77,26),44);enemy(point(83,-27),53)});
 return {
  poster(i,color){art.get(i)?.(color)},
  reset(){bursts=[]},
  effects(){
   bursts=bursts.filter(p=>time-p.t<.38);
   for(const p of bursts){
    const t=(time-p.t)/.38;
    for(let j=0;j<8;j++){const v=polar(p,12+t*34,j*tau/8);dot(v.x,v.y,4*(1-t),accent)}
   }
  }
 }
}
