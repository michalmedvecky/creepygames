import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=['noc.js','games.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')).join('\n');
const noop=()=>{},data=new Map(),opened=[];
const ctx=new Proxy({},{get:()=>noop});
function element(){
 return {children:[],append(c){this.children.push(c)},replaceChildren(){this.children=[]},
  firstChild:{getContext:()=>ctx},getContext:()=>ctx,style:{setProperty:noop},
  querySelector:()=>({}),setAttribute:noop,setPointerCapture:noop,
  getBoundingClientRect:()=>({left:0,top:0,width:420,height:470})}
}
function boot(hash){
 const els={},get=k=>els[k]??=element();
 const env=vm.createContext({document:{getElementById:get,createElement:element},
  localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},
  location:{hash,protocol:'file:'},performance,scrollTo:noop,requestAnimationFrame:noop,
  navigator:{onLine:false},window:{open:(...args)=>opened.push(args)}});
 vm.runInContext(source,env);
 return {get,run:s=>vm.runInContext(s,env)}
}
const {get,run}=boot('#signal-1987');
assert.equal(get('cards').children.length,26);
run("location.hash='#radio';route();start()");
const press=()=>get('board').onpointerdown({pointerId:1,clientX:40,clientY:304});
press();
run('game.tick(4);draw()');
get('board').onpointercancel({pointerId:1});
press();
run('game.tick(1.1);game.move(180);game.move(40);game.tick(4.99)');
assert.equal(run('mode'),'play');
run('game.tick(.01)');
assert.equal(run('mode'),'secret');
get('ok').onclick();
assert.equal(run('location.hash'),'signal-1987');
const fresh=boot('');
assert.equal(fresh.get('cards').children.length,27);
assert.equal(fresh.get('cards').children[0].href,'#signal-1987');
fresh.run("location.hash='#signal-1987';route();start();game.down(69,338);game.tick(.5);draw()");
for(const x of [351,257,163,69])fresh.run('game.down('+x+',338)');
assert.equal(fresh.run('mode'),'recording');
assert.equal(opened.length,0);
fresh.get('ok').onclick();
assert.equal(opened.length,0);
assert.ok(!data.has('win26'));
fresh.run('navigator.onLine=true');
fresh.get('ok').onclick();
assert.equal(opened.length,1);
assert.equal(opened[0][0],'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
assert.equal(data.get('win26'),1);
assert.equal(boot('').get('wins').textContent,'Dohráno 1 / 27');
console.log('Signal 1987 OK');
