import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import vm from 'node:vm';
const read=p=>file(new URL(p,import.meta.url),'utf8');
const noop=()=>{};
const context=new Proxy({},{get:()=>noop});
const elements={};
function element(){
 return {style:{setProperty:noop},getContext:()=>context,firstChild:{getContext:()=>context},
  append:noop,replaceChildren:noop,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:315,height:352.5})}
}
const global={
 document:{getElementById:key=>elements[key]??=element(),createElement:element},
 performance,location:{hash:'',protocol:'file:'},scrollTo:noop,requestAnimationFrame:noop,
 localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]}},
 onhashchange:null,onpageshow:null,onkeydown:null,innerWidth:390,assert
};
const run=vm.createContext(global);
const test=code=>vm.runInContext(code,run);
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
vm.runInNewContext(read('pondeli.html').split('<script>')[1].split('</script>')[0]+`
reset();for(let j=0;j<650&&state==='play';j++){target=food[0];update(.016);draw(.016)}
assert.equal(r,2);start();update(.016);draw(.016);assert.equal(past.length,1);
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
for(const path of ['',manifest.start_url,'index.html#radio','pondeli.html?x=3','games.js','style.css','app.webmanifest',...manifest.icons.map(i=>i.src)]){
 let pending;listeners.fetch({request:new Request(new URL(path,scope)),respondWith:p=>pending=p});
 assert.ok(await pending,path)
}
console.log('Offline simulation: all game assets, manifest, scope and cache cleanup OK');
