import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import vm from 'node:vm';
const read=p=>file(new URL(p,import.meta.url),'utf8');
const noop=()=>{};
const context=new Proxy({},{get:()=>noop});
const elements={};
function element(){
 return {style:{setProperty:noop},getContext:()=>context,firstChild:{getContext:()=>context},
  setAttribute:noop,append:noop,replaceChildren:noop,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:315,height:352.5})}
}
const global={
 document:{getElementById:key=>elements[key]??=element(),createElement:element},
 performance,location:{hash:'',protocol:'file:'},scrollTo:noop,requestAnimationFrame:noop,
 localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]}},
 onhashchange:null,onpageshow:null,onkeydown:null,innerWidth:390,assert
};
const run=vm.createContext(global);
const test=code=>vm.runInContext(code,run);
test(read('noc.js'));
test(read('games.js'));
// Record canvas primitives to solve each board using the same pointer handlers as a phone.
test(`
let faces=[],eyes=[],windows=[],labels=[],whites=[];
const F=face,E=eye,T=txt,B=box,S=soul;
face=(...a)=>{faces.push(a);F(...a)};
eye=(...a)=>{eyes.push(a);E(...a)};
txt=(...a)=>{labels.push(a);T(...a)};
box=(...a)=>{windows.push(a);B(...a)};
soul=(...a)=>{whites.push(a);S(...a)};
function render(){faces=[];eyes=[];windows=[];labels=[];whites=[];draw()}
function send(type,x,y){cv['onpointer'+type]({pointerId:1,clientX:x*.75,clientY:y*.75})}
function tap(x,y){send('down',x,y);send('up',x,y)}
function visit(i){location.hash='#'+catalog[i][3];route();assert.equal(mode,'intro');$('ok').onclick();pause();assert.equal(mode,'pause');pause();assert.equal(mode,'play')}
for(let i=1;i<=5;i++){
 visit(i);
 for(let round=1;round<=6;round++){
  assert.equal(stage,round);render();
  if(i===1){
   const before=faces;time=6;render();const changed=faces.filter((f,j)=>before[j][4]!==f[4]);
   assert.equal(changed.length,1);tap(...changed[0])
  }
  if(i===2){
   const side=round<3?3:round<5?4:5,step=384/side;
   const cell=(x,y)=>Math.floor((x-18)/step)+side*Math.floor((y-15)/step);
   let bits=eyes.reduce((m,[x,y])=>m|(1<<cell(x,y)),0);
   const toggles=Array.from({length:side*side},(_,k)=>{
    let m=1<<k;if(k%side)m|=1<<(k-1);if(k%side!==side-1)m|=1<<(k+1);
    if(k>=side)m|=1<<(k-side);if(k+side<side*side)m|=1<<(k+side);return m
   });
   function solve(m,left,start){
    if(!m)return [];
    if(left)for(let k=start;k<toggles.length;k++){
     let tail=solve(m^toggles[k],left-1,k+1);if(tail)return [k,...tail]
    }
   }
   const answer=solve(bits,round+1,0);assert.ok(answer);
   for(let j of answer)tap(18+(j%side+.5)*step,15+(Math.floor(j/side)+.5)*step)
  }
  if(i===3){
   for(let j=0;j<20&&mode==='play';j++){
    render();for(let [x,y,w,h,r,col] of windows)if(col===green&&h===24)tap(x+w/2,y+12);
    time+=.05;game.tick(.05)
   }
  }
  if(i===4){
   for(let j=0;j<round+2;j++){
    render();const [e,t]=labels.find(([s])=>s.startsWith('OČI'))[0].match(/\u005cd+/g).map(Number);
    const ok=faces[0][4]===e&&faces[0][5]===t;
    game.tick(.21);send('down',210,160);send('up',ok?320:100,160)
   }
  }
  if(i===5){
   send('down',5,5);
   for(let [x,y] of whites){
    for(let [a,b] of [[-25,-25],[25,-25],[25,25],[-25,25],[-25,-25]])send('move',x+a,y+b);
    send('move',5,5)
   }
   send('up',5,5)
  }
  assert.equal(mode,round===6?'end':'next','game '+i+' round '+round);
  if(round<6)$('ok').onclick()
 }
 assert.equal(read('win'+i),1);
 visit(i);if(i!==2){time=duration;frame(last+10);assert.equal(mode,'end')}
}
assert.equal(inside([1,1],[[0,0],[4,0],[4,4],[0,4]]),true);
assert.equal(inside([6,1],[[0,0],[4,0],[4,4],[0,4]]),false);
`);
console.log('Five games: 30 rounds, pointer scaling, pause, timeout and progress OK');
// Exercise all six stages of every new game on a scaled canvas.
test(`
assert.equal(catalog.length,26);
assert.equal(new Set(catalog.map(g=>g[3])).size,26);
let seed=12345678;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let index=6;index<26;index++){
 visit(index);
 for(let level=1;level<=6;level++){
  stage=level;start();render();
  send('down',154,228);send('move',236,170);
  for(let n=0;n<12&&mode==='play';n++)frame(last+34);
  send('up',269,170);
  if(mode==='play'){pause();assert.equal(held,null);pause();finish(false,'test')}
  assert.equal(mode,'end');$('ok').onclick();assert.equal(stage,level);assert.equal(time,0);
  assert.equal(mode,'play');render()
 }
}
// Play using only visible shapes and pointer events. Fixed inputs for repeatability.
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const nearest=(a,targets)=>targets.slice().sort((u,v)=>distance(u,a)-distance(v,a))[0];
let strokes=[],dots=[];
const oldPath=path,oldDot=dot;
path=(points,col,w,fill)=>{strokes.push({points,col,w});oldPath(points,col,w,fill)};
dot=(x,y,r,col)=>{dots.push([x,y,r,col]);oldDot(x,y,r,col)};
function step(seconds=.025){
 if(mode!=='play')return;
 if(!game.waiting?.()){time+=seconds;game.tick?.(seconds)}now+=seconds;
 if(duration&&time>=duration)finish(false,'timeout');
 strokes=[];dots=[];render()
}
function drag(a,b){send('down',...a);send('move',...b);send('up',...b)}
function playRound(index,level){
 stage=level;start();step(.001);
 let pressed=false,history=[],prev=-1,aim=null;
 for(let f=0;f<1120&&mode==='play';f++){
  const me=faces.find(a=>a[2]===39);
  const target=me&&nearest(me,whites);
  if([6,8,10].includes(index)&&target)tap(...target);
  if(index===10){
   // Predict the danger of a straight run, including recently collected food.
   const r=72+level*7,fuse=1.35-level*.1;
   if(!aim)aim=[];
   for(const q of dots.filter(q=>q[2]===12&&q[3]===red)){
    if(!aim.some(v=>distance(v,q)<1))aim.push([q[0],q[1],time+fuse])
   }
   aim=aim.filter(q=>q[2]+.46>=time);
   if(f%3===0){
    const choices=[...whites,...Array.from({length:16},(_,i)=>[
      Math.max(23,Math.min(397,me[0]+145*Math.cos(i*tau/16))),
      Math.max(23,Math.min(447,me[1]+145*Math.sin(i*tau/16)))])];
    const cost=q=>{
     const d=distance(me,q),goal=whites.length?distance(q,nearest(q,whites)):0;
     let danger=0;
     for(let [x,y,t] of aim){
      for(let a=.04;a<.8;a+=.05){
       if(time+a<t-.075||time+a>t+.49)continue;
       const k=Math.min(1,295*a/(d||1));
       const gap=Math.hypot(me[0]+(q[0]-me[0])*k-x,me[1]+(q[1]-me[1])*k-y);
       danger+=Math.max(0,r+16-gap)*(1-a)*10
      }
     }
     return d+goal*1.35+danger
    };
    tap(...choices.map(q=>[q,cost(q)]).sort((a,b)=>a[1]-b[1])[0][0])
   }
  }
  if(index===7){
   // Use the narrow clear corridor between the projected teeth.
   const projected=whites.map(([x,y])=>[Math.min(x,420-x),y]);
   if(!aim||!projected.some(v=>distance(v,aim)<1))aim=nearest(me,projected);
   if(aim){
    if(Math.abs(me[1]-aim[1])<4)tap(...aim);
    else if(Math.abs(me[0]-105)>3)tap(105,me[1]);
    else tap(105,aim[1])
   }
  }
  if(index===9){
   const queue=Number(game.info().split(' ').at(-1));
   if(queue)tap(210,235);else if(target)tap(...target)
  }
  if(index===11){
   if(game.info()==='BĚŽ!'&&target){send(pressed?'move':'down',...target);pressed=true}
   else if(pressed){send('up',0,0);pressed=false}
  }
  if(index===12){
   const q=nearest(me,faces.filter(a=>a[2]===31));
   if(q){let a=Math.atan2(me[1]-q[1],me[0]-q[0]);tap(q[0]+64*Math.cos(a),q[1]+64*Math.sin(a))}
  }
  if(index===13&&target){
   if(!aim||!whites.some(w=>distance(w,aim)<48))aim=whites.slice().sort((a,b)=>b[1]-a[1])[0];
   aim=nearest(aim,whites);tap(aim[0],Math.min(448,aim[1]+44))
  }
  if(index===14){
   let a=Math.atan2(me[1]-235,me[0]-210);
   const next=whites.slice().sort((u,v)=>{
    const delta=q=>(Math.atan2(q[1]-235,q[0]-210)-a+tau)%tau;
    return delta(u)-delta(v)
   })[0];
   if(next&&Math.abs(distance(next,[210,235])-distance(me,[210,235]))>30)tap(20,25)
  }
  if(index===15){
   const next=windows.find(q=>q[2]===46&&q[0]>37&&q[1]===0);
   const y=me[1],v=(y-(prev===-1?y:prev))/.025;prev=y;
   const goal=next?next[3]+28+(214-12*level)/2:235;
   const should=y+v*.28>goal;
   if(should!==pressed){send(should?'down':'up',50,210);pressed=should}
  }
  if(index===16){
   let objects=[...whites.map(q=>[q[0],q[1],false]),...windows.filter(q=>q[2]===42).map(q=>[q[0]+21,q[1]+21,true])];
   const q=objects.sort((a,b)=>b[1]-a[1])[0];
   if(q)tap(q[2]?(q[0]>210?125:295):q[0],410)
  }
  if(index===17){
   const q=windows.find(q=>q[2]===30);
   const forecast=210+116*Math.sin((time+.55)*(.64+.07*level)+level);
   if(q&&Math.abs(q[0]+15-forecast)<42)tap(200,88)
  }
  if(index===18){
   const q=labels.find(a=>String(a[0])===game.info().split(' ')[1]);if(q)tap(q[1],q[2])
  }
  if(index===19){
   const bar=windows.find(a=>a[2]===76),marker=windows.find(a=>a[2]===116);
   const should=marker[1]+5>bar[1]+bar[3]/2;
   if(should!==pressed){send(should?'down':'up',88,222);pressed=should}
  }
  if(index===20){
   const q=strokes.find(a=>a.w===5&&a.col===paper);
   if(q){let [x,y]=q.points[0];drag([x-15,y+82],[x+15,y+82])}
  }
  if(index===21){
   const pts=strokes.find(a=>a.col==='#ead487').points;
   send('down',...pts[0]);pts.slice(1).forEach(q=>send('move',...q));send('up',...pts.at(-1))
  }
  if(index===22&&!f){
   const arrows=strokes.filter(a=>a.col===paper&&a.w===3);
   const q=faces.find(v=>!arrows.some(a=>distance(v,a.points[1])<1));tap(...q)
  }
  if(index===23){
   const lit=faces.findIndex(a=>a[2]===124);
   if(lit>=0&&prev!==lit)history.push(lit);prev=lit;
   if(!game.info().startsWith('POSL'))history.reverse().forEach(j=>tap(...faces[j]))
  }
  if(index===24&&!f){
   const side=level<4?3:4,cell=336/side;
   const matrix=faces.filter(q=>q[0]>68).map(q=>catalog.findIndex(v=>v[1]===q[3]));
   const goal=matrix.map((_,j)=>Math.floor(j/side));
   // Bidirectional search uses only the visible tile colors.
   function pathsFrom(initial,depth,other){
    const paths=new Map([[initial.join(),[]]]),queue=[initial];
    for(const cells of queue){
     const key=cells.join(),moves=paths.get(key);
     if(other?.has(key))return moves.concat(other.get(key).slice().reverse().map(([h,i,d])=>[h,i,-d]));
     if(moves.length>=depth)continue;
     for(let h of [true,false])for(let i=0;i<side;i++)for(let d of [-1,1]){
      const at=j=>h?i*side+j:j*side+i,copy=cells.slice();
      for(let j=0;j<side;j++)copy[at(j)]=cells[at((j-d+side)%side)];
      const k=copy.join();if(paths.has(k))continue;
      queue.push(copy);paths.set(k,[...moves,[h,i,d]])
     }
    }
    return paths
   }
   const moves=pathsFrom(matrix,Math.floor((level+1)/2),pathsFrom(goal,Math.ceil((level+1)/2)));
   assert.ok(Array.isArray(moves));
   for(const [h,i,d] of moves){
    const x=70+(.5+(h?1:i))*cell,y=66+(.5+(h?i:1))*cell;
    drag([x,y],[x+(h?d*48:0),y+(h?0:d*48)])
   }
  }
  if(index===25){
   if(!f){
    aim=[0,1].map(k=>(Math.min(...whites.map(q=>q[k]))+Math.max(...whites.map(q=>q[k])))/2);
    send('down',...aim)
   }
   if(dots.some(q=>q[3]==='#ff99dc55'&&q[2]>=Math.max(...whites.map(w=>distance(w,aim)))))send('up',...aim)
  }
  step()
 }
 return mode==='next'||(mode==='end'&&read('win'+index)===1)
}
for(let i=6;i<26;i++){
 visit(i);
 for(let level=1;level<=6;level++){
  let won=false;
  for(let attempt=0;attempt<24&&!won;attempt++)won=playRound(i,level);
  assert.ok(won,catalog[i][0]+' '+level+' '+$('heading').textContent)
 }
}
`);
console.log('20 new games: all 120 stage initializations, retries and 120 round wins OK');

vm.runInNewContext(read('pondeli.html').split('<script>')[1].split('</script>')[0]+`
reset();for(let j=0;j<650&&state==='play';j++){target=food[0];update(.016);draw(.016)}
assert.equal(r,2);start();update(.016);draw(.016);assert.equal(past.length,1);
const first=past[0][0],original=[W,H,first.x,first.y,first.t,p.x,p.y];
orientBoard(true);assert.ok(W>H);assert.equal(first.x,W-original[3]);
orientBoard(false);assert.deepEqual([W,H,first.x,first.y,first.t,p.x,p.y],original);
ghost();assert.ok(phase>0);pause();assert.equal(state,'pause');pause();assert.equal(state,'play');
`,{...global});
console.log('Monday: first round, echo, ghost and pause OK');
const listeners={},scope='https://school.invalid/arcade/',stored=new Set(),deleted=[];
const cache={addAll:async reqs=>reqs.forEach(req=>{
 const name=req.url.slice(scope.length);assert.ok(file(new URL(name,import.meta.url)).length);
 assert.ok(read('Dockerfile').includes(name));stored.add(req.url)
}),match:async url=>stored.has(url)?url:null};
const sw={self:{registration:{scope},clients:{claim:noop},addEventListener:(k,fn)=>listeners[k]=fn},
 caches:{open:async()=>cache,keys:async()=>['foreign','creepygames:'+scope+':old'],delete:async k=>deleted.push(k)},
 URL,Request,fetch:()=>assert.fail('offline network request')};
vm.runInNewContext(read('sw.js'),sw);
for(const k of ['install','activate']){let pending;listeners[k]({waitUntil:p=>pending=p});await pending}
assert.deepEqual(deleted,['creepygames:'+scope+':old']);
const manifest=JSON.parse(read('app.webmanifest'));
for(const path of ['',manifest.start_url,'index.html#radio','pondeli.html?x=3','games.js','noc.js','style.css','fullscreen.js','fullscreen.css','app.webmanifest',...manifest.icons.map(i=>i.src)]){
 let pending;listeners.fetch({request:new Request(new URL(path,scope)),respondWith:p=>pending=p});
 assert.ok(await pending,path)
}
console.log('Offline simulation: all game assets, manifest, scope and cache cleanup OK');

// Simulate browser fullscreen, denied requests and viewport-only mode.
for(const type of ['standard','webkit','denied','viewport']){
 const handlers={},attrs={},events={},main={hidden:false,addEventListener:(k,f)=>events[k]=f};
 const listen=(k,f)=>handlers[k]=f;
 const root={classList:{toggle:(k,on)=>root.active=on}};
 const button={addEventListener:listen,closest:()=>main,setAttribute:(k,v)=>attrs[k]=v};
 const panel={style:{removeProperty(k){delete this[k]}}};
 const board={width:840,height:940,id:'board'};
 const field={clientWidth:360,clientHeight:700,querySelector:s=>s==='canvas'?board:panel};
 const doc={documentElement:root,getElementById:()=>button,querySelector:()=>field,addEventListener:listen};
 const env={document:doc,window:{addEventListener:listen,matchMedia:()=>({addEventListener:listen})},mode:'play',pause:()=>env.mode='pause'};
 const webkit=type==='webkit',prop=webkit?'webkitFullscreenElement':'fullscreenElement';
 const change=webkit?'webkitfullscreenchange':'fullscreenchange';
 if(type!=='viewport'){
  root[webkit?'webkitRequestFullscreen':'requestFullscreen']=async()=>{
   if(type==='denied')throw Error('disabled');
   doc[prop]=root;handlers[change]()
  };
  doc[webkit?'webkitExitFullscreen':'exitFullscreen']=async()=>{doc[prop]=null;handlers[change]()};
 }
 function checkSelection(active){
  for(const name of ['selectstart','dragstart','contextmenu']){
   for(const target of [board,{isContentEditable:true},{closest:()=>true}]){
    let blocked=false;
    events[name]({target,preventDefault(){blocked=true}});
    assert.equal(blocked,active&&target===board,type+' '+name)
   }
  }
 }
 vm.runInNewContext(read('fullscreen.js'),env);
 checkSelection(false);
 await handlers.click();
 checkSelection(true);
 assert.ok(root.active);assert.equal(attrs['aria-pressed'],'true');assert.equal(panel.style.width,'360px');
 field.clientWidth=700;field.clientHeight=320;handlers.change();
 assert.equal(env.mode,'pause');assert.equal(panel.style.height,'320px');
 await handlers.click();assert.equal(root.active,false);assert.equal(panel.style.height,undefined);
 checkSelection(false);
 await handlers.click();handlers.keydown({key:'Escape',stopImmediatePropagation:noop,preventDefault:noop});
 assert.equal(root.active,false);
 await handlers.click();main.hidden=true;handlers.hashchange();assert.equal(root.active,false)
}
console.log('Fullscreen: standard, WebKit, fallback, rotation, Escape and lobby OK');
