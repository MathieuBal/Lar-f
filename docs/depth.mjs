import {mechanisms} from './mechanisms.mjs';
import {garageParts,pieces,room,drawPiece} from './objects.mjs';
import {glass} from './glass.mjs';
function layer(rack,name){
 const node=document.createElement('canvas');node.className=name;node.setAttribute('aria-hidden','true');
 rack.append(node);return node;
}
// Extend the surrounding material into a narrow band behind the extracted props.
// Only this band can become visible within the permitted camera travel.
function backplate(canvas,source,items){
 const k=source.naturalWidth/1200;
 canvas.width=source.naturalWidth;canvas.height=source.naturalHeight;
 const c=canvas.getContext('2d');c.drawImage(source,0,0);
 c.save();c.scale(k,canvas.height/800);c.globalCompositeOperation='destination-out';
 for(const item of items)if(item.path)c.fill(item.path,'evenodd');
 c.restore();
 c.globalCompositeOperation='destination-over';
 for(const step of [1,2,4,8]){
  for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])c.drawImage(canvas,x*step,y*step);
 }
 c.fillStyle='#14100e';c.fillRect(0,0,canvas.width,canvas.height);
}
export function depth(rack){
 const photo=rack.querySelector('img'),viewport=rack.parentElement;
 const plate=layer(rack,'plate'),weather=glass(rack);
 let machines,list=[],seq=0,current=null,x=0,y=0,px=0,py=0,enabled=false;
 const offsets=new Map();
 function aim(e){
  if(e.pointerType==='touch')return;
  const r=viewport.getBoundingClientRect();
  px=(e.clientX-r.left)/r.width*2-1;py=(e.clientY-r.top)/r.height*2-1;
 }
 viewport.addEventListener('pointermove',aim);
 viewport.addEventListener('pointerleave',()=>{px=py=0});
 function show(on){
  enabled=on;machines?.show(on);
  plate.hidden=!on||!list.length;
  if(!on)weather.hide();
  for(const item of list){
   item.node.hidden=!on;
   if(!on)item.button.style.translate='';
  }
  if(!on)offsets.clear();
 }
 function set(scene){
  machines?.clear();machines=null;const token=++seq;current=scene;
  weather.set(null);plate.hidden=true;
  for(const item of list)item.node.remove();
  list=[];offsets.clear();x=y=0;
  if(!scene)return;
  function build(){
   if(token!==seq)return;
   const source=room(scene,photo);
   list=pieces(scene);
   if(!list.length)return;
   weather.set(scene.id,source);
   backplate(plate,source,list);
   for(const item of list){
    const {id,x,y,w,h,sprite}=item,node=layer(rack,'piece');
    node.dataset.prop=id;item.node=node;item.button=document.getElementById('prop-'+id);
    node.width=Math.ceil(w*1.5);node.height=Math.ceil(h*1.5);
    Object.assign(node.style,{left:x/12+'%',top:y/8+'%',width:w/12+'%',height:h/8+'%'});
    const c=node.getContext('2d');c.scale(node.width/w,node.height/h);c.translate(-x,-y);
    drawPiece(c,source,item);
    if(sprite)node.classList.add('sprite');
   }
   machines=mechanisms(scene.id,rack,list,source);show(enabled);
  }
  if(scene.id==='garage')garageParts().then(build);else build();
 }
 function draw(t){
  if(!current)return;
  const w=viewport.scrollWidth-viewport.clientWidth,h=viewport.scrollHeight-viewport.clientHeight;
  const tx=w>1?viewport.scrollLeft/w*2-1:px,ty=h>1?viewport.scrollTop/h*2-1:py;
  x+=(Math.min(1,Math.max(-1,tx))-x)*.21;y+=(Math.min(1,Math.max(-1,ty))-y)*.21;
  weather.draw(t,x,y);machines?.draw(t);
  for(const item of list){
   const {id,depth,w,h,button,node}=item;
   const dx=-x*depth*4.2,dy=-y*depth*2.7;
   const prev=offsets.get(id);if(prev&&Math.abs(prev[0]-dx)+Math.abs(prev[1]-dy)<.025)continue;
   offsets.set(id,[dx,dy]);
   node.style.translate=dx/w*100+'% '+dy/h*100+'%';
   const box=current.placements[id];
   button.style.translate=dx/box[2]*100+'% '+dy/box[3]*100+'%';
  }
 }
 return {set,draw,show,offset:id=>offsets.get(id)||[0,0]};
}
