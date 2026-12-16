// Both pages use their existing canvas coordinates, even after rotation.
(()=>{
 const root=document.documentElement;
 const button=document.getElementById('fullscreen');
 const field=document.querySelector('.playfield');
 const board=field.querySelector('canvas');
 const panel=field.querySelector('section');
 const native=()=>document.fullscreenElement||document.webkitFullscreenElement;
 let active=false;
 const room=button.closest('main');
 for(const name of ['selectstart','dragstart','contextmenu']){
  room.addEventListener(name,event=>{
   if(!active||event.target.isContentEditable||event.target.closest?.('input,textarea'))return;
   event.preventDefault()
  })
 }
 function fit(){
  if(!active)return;
  if(board.id==='game')orientBoard(field.clientWidth>field.clientHeight);
  const scale=Math.min(field.clientWidth/board.width,field.clientHeight/board.height);
  panel.style.width=Math.floor(board.width*scale)+'px';
  panel.style.height=Math.floor(board.height*scale)+'px';
 }
 function show(value){
  active=value;
  root.classList.toggle('expanded',value);
  button.setAttribute('aria-pressed',String(value));
  button.title=value?'Ukončit celou obrazovku':'Celá obrazovka';
  button.setAttribute('aria-label',button.title);
  if(value)fit();
  else{
   panel.style.removeProperty('width');
   panel.style.removeProperty('height')
  }
 }
 async function leave(){
  show(false);
  if(native()===root){
   try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}
   catch{show(native()===root)}
  }
 }
 button.addEventListener('click',async()=>{
  if(active)return leave();
  show(true);
  const request=root.requestFullscreen||root.webkitRequestFullscreen;
  // Keep the viewport-sized layout if the platform denies native fullscreen.
  if(request){
   try{await request.call(root)}catch{fit()}
  }
 });
 function sync(){
  if(native()===root&&(!active||button.closest('main').hidden))leave();
  else show(native()===root)
 }
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync);
 window.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'){
   e.stopImmediatePropagation();e.preventDefault();leave()
  }
 },true);
 window.addEventListener('hashchange',()=>{if(active&&button.closest('main').hidden)leave()});
 window.addEventListener('pagehide',()=>{if(active)leave()});
 window.addEventListener('resize',fit);
 if(window.ResizeObserver)new ResizeObserver(fit).observe(field);
 const orientation=window.matchMedia('(orientation: landscape)');
 function rotate(){
  if(!active)return;
  if((board.id==='game'?state:mode)==='play')pause();
  fit()
 }
 if(orientation.addEventListener)orientation.addEventListener('change',rotate);
 else orientation.addListener(rotate);
 show(false)
})();
