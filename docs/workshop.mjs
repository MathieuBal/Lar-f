import * as T from './vendor/three.mjs';

import {panoramas} from './rooms.mjs?v=clues2';

function releaseRoom({world}){
 const resources=new Set();
 world.traverse(node=>{
  if(node.geometry)resources.add(node.geometry);
  if(!node.material)return;
  for(const mat of [node.material].flat()){
   resources.add(mat);
   for(const value of Object.values(mat))if(value?.isTexture)resources.add(value);
  }
 });
 if(world.environment)resources.add(world.environment);
 for(const resource of resources)resource.dispose();
}

export function createWorkshop({status,inspectItem}){
 const $=id=>document.getElementById(id);
 const view=$('look'),help=$('help3d'),pins=$('pins'),toggle=$('pins3d');
 const renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false});
 let refs,world,targets,animate,detail,solids,markers=[],roomId,loadToken=0;
 const cache=new Map();
 const camera=new T.PerspectiveCamera(65,1,.05,30),ray=new T.Raycaster();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=T.MathUtils.clamp;
 const initialPitch=id=>id==='space' ? .105 : id==='attic' ? .055 : -.12;
 const defaultZoom=()=>view.clientWidth<view.clientHeight*.6?.66:.81;
 let run=false,frame=0,last=0,t=0,yaw=0,pitch=-.12,zoom=defaultZoom(),show=false,paused=motion.matches;
 const touches=new Map();
 let drag=null;
 async function openRoom(id,list){
  const token=++loadToken;
  if(!cache.has(id)){
   const pending=panoramas[id].load().then(m=>m.makeWorld());
   cache.set(id,pending);
   pending.catch(()=>{if(cache.get(id)===pending)cache.delete(id)});
  }
  const bundle=await cache.get(id);
  if(token!==loadToken)return;
  // Keep the active room only. Decoded atlases and GPU resources add up on phones.
  for(const [key,pending] of cache){
   if(key===id)continue;
   cache.delete(key);
   pending.then(releaseRoom,()=>{});
  }
  ({world,targets,animate,detail}=bundle);
  refs=list;solids=[...targets,...bundle.blockers];
  pins.replaceChildren();
  if(roomId!==id){
   yaw=0;pitch=initialPitch(id);zoom=defaultZoom();show=false;toggle.setAttribute('aria-pressed','false');
  }
  roomId=id;
  markers=targets.map(target=>{
   const id=target.userData.id,ref=refs.find(r=>r.id===id);
   const pin=document.createElement('button');pin.dataset.clue=id;pin.hidden=true;
   const dot=document.createElement('span');pin.append(dot);pins.append(pin);
   const labels={stitch:'Peluche bleue aux grandes oreilles',baymax:'Robot blanc et trousse médicale',kerbal:'Casque vert et fusée',astro:'Casque doré et sac à modules colorés',totoro:'Hibou gris coiffé d’une feuille',freddy:'Ours en peluche, haut-de-forme et pizza',yoshi:'Œuf à pois verts et queue de dinosaure',spyro:'Œuf violet à cornes',kirby:'Boule rose sur un socle étoilé',crash:'Caisse marquée et fruits',dq:'Goutte bleue en verre',among:'Casque spatial rouge',pac:'Disque jaune et pastilles',muppet:'Banjo et grenouille sur une petite scène',got:'Trône hérissé de lames',mask:'Chapeau noir, respirateur et cristaux bleus',minion:'Lunettes de protection et salopette',bb8:'Sphère mécanique orange',walle:'Botte avec une jeune pousse et extincteur'};
   pin.setAttribute('aria-label','Examiner '+(labels[id]||ref.label));
   pin.onclick=()=>inspectItem(ref);
   return {pin,target,ref,dot};
  });
 }
 function refresh(){
  for(const {pin,ref,dot} of markers){
   const state=status(ref.id);pin.classList.toggle('done',state!=='open');
   dot.textContent=state==='found'?'✓':state==='revealed'?'○':'';
  }
  schedule();
 }
 function resize(){
  if(!run)return;
  const w=view.clientWidth,h=view.clientHeight;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2350000/(w*h))));
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.fov=clamp(2*Math.atan(.92/camera.aspect)*180/Math.PI,46,87);
  schedule();
 }
 const position=new T.Vector3();
 function paint(){
  camera.rotation.set(pitch,-yaw,0,'YXZ');
  // A small neck pivot gives the near tools more travel than the back wall.
  camera.position.set(.112*Math.sin(yaw)*Math.cos(pitch),.078*Math.sin(pitch),-.112*Math.cos(yaw)*Math.cos(pitch));
  camera.zoom=zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  renderer.render(world,camera);
  $('direction').style.backgroundPositionX=(-yaw*180/Math.PI*2)+'px';
  for(const {pin,target} of markers){
   if(!show){pin.hidden=true;continue;}
   target.localToWorld(position.set(0,target.userData.pickY??0,0)).project(camera);
   pin.hidden=position.z>1||position.z<0||Math.abs(position.x)>1||Math.abs(position.y)>1;
   pin.style.left=(position.x+1)*50+'%';pin.style.top=(1-position.y)*50+'%';
  }
 }
 function schedule(){
  if(run&&!frame&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(loop);
 }
 function loop(now){
  frame=0;if(!run)return;
  if(!paused){t+=Math.min(.08,(now-last)/1000);animate(t);}
  last=now;paint();if(!paused)schedule();
 }
 function aim(a,b,z){
  yaw=a%(2*Math.PI);pitch=clamp(b,-1.47,1.47);zoom=clamp(z, .64,3.8);
  help.hidden=true;schedule();
 }
 function pick(x,y,touch){
  const r=view.getBoundingClientRect();
  ray.setFromCamera({x:(x-r.left)/r.width*2-1,y:1-(y-r.top)/r.height*2},camera);
  for(const {object,uv} of ray.intersectObjects(solids,false)){
   const {alpha,id}=object.userData;
   if(!alpha)return;
   const a=Math.floor(uv.x*alpha.width),b=Math.floor((1-uv.y)*alpha.height);
   if(alpha.data[(b*alpha.width+a)*4+3]>(id?35:119)){if(id)inspectItem(refs.find(ref=>ref.id===id));return;}
  }
  // Give very small items a fingertip-sized target without capturing empty
  // space inside large silhouettes. A true hit always wins over a near miss.
  if(!touch)return;
  let best=null,limit=21;
  for(const marker of markers){
   const {target}=marker;
   target.localToWorld(position.set(0,target.userData.pickY??0,0)).project(camera);
   if(position.z<0||position.z>1)continue;
   const distance=Math.hypot((position.x+1)*r.width/2+r.left-x,(1-position.y)*r.height/2+r.top-y);
   if(distance<limit){limit=distance;best=marker;}
  }
  if(best)inspectItem(best.ref);
 }
 const gap=()=>{const [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
 view.onpointerdown=e=>{
  if(e.button!==0)return;
  view.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  drag={x:e.clientX,y:e.clientY,yaw,pitch,zoom,gap:touches.size>1?gap():0,moved:touches.size>1};
 };
 view.onpointermove=e=>{
  if(!drag||!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>1){aim(yaw,pitch,drag.zoom*gap()/drag.gap);return;}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;
  drag.moved=true;
  const k=2*Math.tan(camera.fov*Math.PI/360)/(view.clientHeight*zoom);
  aim(drag.yaw-dx*k,drag.pitch+dy*k,zoom);
 };
 function release(e){
  if(!touches.delete(e.pointerId))return;
  if(touches.size){
   const [p]=touches.values();drag={...p,yaw,pitch,zoom,moved:true,gap:touches.size>1?gap():0};return;
  }
  if(drag&&!drag.moved&&e.type==='pointerup')pick(e.clientX,e.clientY,e.pointerType!=='mouse');
  drag=null;
 }
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=release;
 $('workshop').addEventListener('wheel',e=>{
  e.preventDefault();
  const scale=e.deltaMode===1?16:1;
  if(e.ctrlKey)aim(yaw,pitch,zoom*Math.exp(-e.deltaY*.01));
  else aim(yaw+(e.deltaX||(e.shiftKey?0:e.deltaY))*scale*.0028/zoom,
   pitch-(e.deltaX||e.shiftKey?e.deltaY:0)*scale*.0028/zoom,zoom);
 },{passive:false});
 // Chromium sometimes suppresses click immediately after a swipe.
 // Recentring is idempotent and can also respond directly to touch release.
 const home=$('home3d');
 home.onclick=()=>aim(0,initialPitch(roomId),defaultZoom());
 home.onpointerup=e=>{
  if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===home)home.onclick();
 };
 $('near').onclick=()=>aim(yaw,pitch,zoom*1.35);
 $('far').onclick=()=>aim(yaw,pitch,zoom/1.35);
 toggle.onclick=()=>{show=!show;toggle.setAttribute('aria-pressed',String(show));help.hidden=true;schedule()};
 function pause(value){
  paused=value;$('pause3d').setAttribute('aria-pressed',String(!paused));$('pause3d').textContent=paused?'▶︎':'Ⅱ';schedule();
 }
 $('pause3d').onclick=()=>pause(!paused);
 motion.addEventListener('change',()=>pause(motion.matches));
 window.addEventListener('keydown',e=>{
  if(!run||document.querySelector('dialog[open]'))return;
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(delta){e.preventDefault();aim(yaw+delta[0]*.15/zoom,pitch+delta[1]*.13/zoom,zoom);}
 });
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',schedule);
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',schedule));
 view.addEventListener('webglcontextrestored',resize);
 return {
  openRoom,detail:id=>detail(id),
  start(){
   run=true;resize();refresh();pause(paused);animate(t);
   help.hidden=false;help.textContent='Glisse pour regarder autour de toi. Touche un objet pour l’examiner.';
   view.focus({preventScroll:true});
  },
  stop(){++loadToken;pins.replaceChildren();run=false;cancelAnimationFrame(frame);frame=0;touches.clear();drag=null},
  refresh
 };
}
