import {clueSheet,frames3d} from './clue-sheet.mjs';
import * as T from './vendor/three.mjs';
import {shell,section,attached} from './workshop-space.mjs?v=orb1';
import {mount,map,surface,grad} from './workshop-world.mjs?v=orb1';
import {castTexture,detailView} from './workshop-props.mjs?v=props5';

const scale=Math.PI/887;
const frames={
 mario:[0,80,5,362,496],sonic:[3,...frames3d.sonic],spyro:[0,1073,18,402,490],
 halo:[0,43,518,442,491],kirby:[4,...frames3d.kirby],ac:[0,1048,519,438,479],
 crash:[1,36,4,438,485],dq:[4,...frames3d.dq],sack:[3,...frames3d.sack],
 fort:[1,59,513,415,504],kratos:[3,...frames3d.kratos],over:[3,...frames3d.over],
 among:[2,46,8,441,485],umbrella:[2,530,42,478,396],radio:[2,1036,60,495,368],
 stool:[2,78,516,358,500],corn:[2,585,514,356,499],table:[2,1031,518,498,493]
};
// Panorama longitude, bottom edge, apparent width, depth in metres.
const layout={
 mario:[246,498,46,2.38],sonic:[476,487,50,2.53],spyro:[568,484,40,2.64],
 ac:[377,492,48,2.46],fort:[139,421,68,2.75],sack:[1627,545,56,2.38],
 kirby:[327,495,43,2.43],dq:[1567,503,45,2.92],over:[1412,503,57,2.94],
 crash:[629,617,78,2.22],halo:[758,614,55,1.98],among:[1123,485,36,2.51],
 kratos:[1212,349,58,3.05],umbrella:[1519,544,55,2.43]
};
function canvas(width,height){return Object.assign(document.createElement('canvas'),{width,height})}
async function load(name){
 const img=new Image();img.src=new URL('./art/arc360-'+name+'.webp',import.meta.url).href;
 await img.decode();return img;
}
function crop(sheets,id){
 const [sheet,x,y,w,h]=frames[id],art=canvas(w,h),c=art.getContext('2d',{willReadFrequently:true});
 c.drawImage(sheets[sheet],x,y,w,h,0,0,w,h);
 if(sheet===1){
  // The prize sheet has a residual light matte in its translucent pixels.
  const pixels=c.getImageData(0,0,w,h),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const min=Math.min(a[i],a[i+1],a[i+2]);
   if(min>205)a[i+3]*=Math.max(0,(238-min)/33);
  }
  c.putImageData(pixels,0,0);
 }
 return art;
}

// Three original attract loops, drawn in the local coordinates of each CRT.
function display(id,c,t){
 const colors=['#ff5788','#4be9ff','#f4be55','#ab83ff'];
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 rect(0,0,240,180,'#060c21');
 c.shadowBlur=6;
 if(id==='pac'){
  c.shadowColor='#164fff';
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   c.strokeStyle='#3864ff';c.lineWidth=4;c.beginPath();c.roundRect(11+58*i,15+j*112,44,37,8);c.stroke();
  }
  for(let i=0;i<14;i++)rect(7+17*i,88,5,5,'#fff6ca');
  c.shadowColor='#ffc82a';c.fillStyle='#ffde33';c.beginPath();c.arc(37+48*(1+Math.sin(t*1.6)),90,16,0,Math.PI*2);c.fill();
  for(let i=0;i<3;i++){c.shadowColor=colors[i];rect(147+i*29,79+4*Math.sin(t*4+i),17,20,colors[i])}
 }else if(id==='tetris'){
  for(let i=0;i<12;i++)for(let j=0;j<1+(i*7%5);j++)rect(i*20+1,161-j*20,18,18,colors[(i+j)%4]);
  const step=Math.floor(t*4)%18,y=step%6*20+2,x=[81,21,161][Math.floor(step/6)];
  c.shadowColor=colors[1];
  for(const [a,b] of [[0,0],[1,0],[1,1],[2,1]])rect(x+20*a,y+20*b,18,18,colors[1]);
 }else{
  const tick=Math.floor(t*3);
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const x=18+33*i+12*Math.sin(tick*.5),y=13+31*j+(tick%8)*3;
   c.shadowColor=colors[j];rect(x+4,y,12,4,colors[j]);rect(x,y+4,20,9,colors[j]);
   rect(x+4,y+6,3,4,'#101229');rect(x+13,y+6,3,4,'#101229');
   for(const k of [0,16])rect(x+k,y+13,4,tick%2?7:3,colors[j]);
  }
  rect(110+82*Math.sin(t*2),160,23,6,'#efffff');rect(117,150-(t*80%60),3,9,'#efffff');
 }
 c.shadowBlur=0;for(let i=0;i<180;i+=4)rect(0,i,240,1,'#0008');
 rect(0,(t*36)%180,240,6,'#bdeaff13');
}
function windowRain(world,jobs){
 const art=canvas(600,288),ctx=art.getContext('2d'),tex=map(art);
 attached(world,tex,1340,314,300,144);
 ctx.scale(2,2);ctx.beginPath();
 // Keep drops below pendant lights and clear of the plant at the left.
 for(const x of [25,75,143,214]){
  const w=x===25?35:x===214?45:58;
  ctx.rect(x,63,w,79);
  ctx.rect(x,5,w,x===143?43:23);
 }
 ctx.clip();
 jobs.push(t=>{
  ctx.clearRect(0,0,300,144);
  for(let i=0;i<105;i++){
   const y=((i*43.1+t*(3+i%15))%166)-9,x=i*71.37%288+Math.sin(i+y*.19)*.65;
   ctx.fillStyle='#00153860';ctx.beginPath();ctx.ellipse(x,y,1,1.65,0,0,7);ctx.fill();
   ctx.fillStyle='#a8e8ff68';ctx.fillRect(x,y+.6,.85,.7);
   ctx.fillStyle='#afdfff27';ctx.fillRect(x,y-i%9,.65,i%9);
  }
  tex.needsUpdate=true;
 });
}
export async function makeWorld(){
 const [photo,...sheets]=await Promise.all([...['room','prizes','toys','lounge'].map(load),clueSheet('play'),clueSheet('extra')]);
 const world=new T.Scene(),targets=[],blockers=[],originals=new Map(),jobs=[],soft=grad();
 shell(world,map(photo));
 const cut=(d,p)=>section(world,blockers,photo,d,p);
 cut(2.32,[[128,491],[196,503],[613,482],[613,566],[193,636],[128,598]]);
 cut(2.68,[[630,484],[643,296],[790,290],[969,287],[1137,296],[1147,481],[1141,608],[637,611]]);
 cut(3.21,[[1146,354],[1194,340],[1275,356],[1275,577],[1152,592]]);
 cut(2.85,[[1369,505],[1461,504],[1460,509],[1371,511]]);
 cut(2.8,[[1516,504],[1613,504],[1611,510],[1516,510]]);
 windowRain(world,jobs);
 for(const [id,u,v,w,h] of [['pac',721,412,104,80],['tetris',887,411,117,82],['invaders',1055,412,104,80]]){
  const art=canvas(240,180),ctx=art.getContext('2d'),tex=map(art),d=2.674;
  tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  const anchor=mount(world,new T.Group(),u,v,d);
  const screen=surface(anchor,w*scale*d,h*scale*d,tex);
  // Match the cabinet curvature. A tangent plane cuts through the bezel at both edges.
  const glass=new T.PlaneGeometry(w*scale*d,h*scale*d,24,16);
  const {position,uv}=glass.attributes;
  for(let k=0;k<position.count;k++){
   const angle=(uv.getX(k)-.5)*w*scale;
   const elevation=(443.5-v+(uv.getY(k)-.5)*h)*scale;
   position.setXYZ(k,d*Math.sin(angle),d*Math.tan(elevation)-anchor.position.y,d*(1-Math.cos(angle)));
  }
  screen.geometry.dispose();screen.geometry=glass;
  screen.material.depthWrite=true;screen.renderOrder=1;
  display(id,ctx,0);
  screen.userData={id,u,v,alpha:ctx.getImageData(0,0,240,180)};
  targets.push(screen);originals.set(id,art);
  const glow=surface(anchor,1.58,1.27,soft,id==='tetris'?0x9e5aff:0x218eff,.18,true);
  glow.position.z=.01;glow.renderOrder=2;
  jobs.push(t=>{display(id,ctx,t);tex.needsUpdate=true;glow.material.opacity=.09+.025*Math.sin(t*5+u)});
 }
 function place(id,[u,v,span,d],decor=false){
  const art=crop(sheets,id),w=2*d*Math.tan(span*scale/2),h=w*art.height/art.width;
  const anchor=mount(world,new T.Group(),u,v,d);
  const shadow=surface(anchor,w*1.38,w*.26,soft,0x080311,.96);
  shadow.position.y=.006;
  const cast=surface(anchor,w*1.23,w*.42,castTexture(art,false),0x071120,.6);
  cast.position.set(.03,.055*w,-.016);
  const node=surface(anchor,w,h,map(art));node.position.y=h/2;
  node.material.color.setHex(u<600?0xffdbcd:0xdbcced);
  node.material.alphaTest=.17;node.material.depthWrite=true;node.renderOrder=1;
  node.userData={alpha:art.getContext('2d').getImageData(0,0,art.width,art.height),u,v};
  if(id==='fort'){
   shadow.visible=cast.visible=false;
   const pivot=new T.Group();pivot.position.y=h+.82;anchor.add(pivot);
   const rope=new T.Mesh(new T.CylinderGeometry(.008,.008,1.08,8),new T.MeshBasicMaterial({color:0xc79568}));
   rope.position.y=-.54;pivot.add(rope);pivot.add(node);node.position.y=-.82-h/2;
   jobs.push(t=>{pivot.rotation.z=.034*Math.sin(t*1.65);node.rotation.y=.12*Math.sin(t*1.12)});
  }
  if(decor)blockers.push(node);
  else{node.userData.id=id;originals.set(id,art);targets.push(node)}
 }
 for(const entry of Object.entries(layout))place(...entry);
 place('stool',[758,652,57,2.03],true);
 place('radio',[1660,601,93,2.21],true);
 place('table',[36,657,137,1.93],true);
 place('corn',[39,582,42,1.89],true);
 for(const [u,v] of [[472,381],[1415,366],[1577,366],[1253,404]]){
  const glow=mount(world,surface(world,2.4,2.4,soft,u===472?0xff1060:u===1253?0x00baff:0xff9a32,.25,true),u,v,3);
  glow.renderOrder=2;jobs.push(t=>{glow.material.opacity=.21+.05*Math.sin(t*3+u)});
 }
 let last=-1;
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){
  if(t-last<.041)return;last=t;for(const job of jobs)job(t);
 }};
}
