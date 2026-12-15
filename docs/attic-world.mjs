import {clueSheet,frames3d} from './clue-sheet.mjs';
import * as T from './vendor/three.mjs';
import {shell,section,attached} from './workshop-space.mjs?v=orb1';
import {mount,map,surface,grad} from './workshop-world.mjs?v=orb1';
import {castTexture,detailView} from './workshop-props.mjs?v=props5';

const scale=Math.PI/887;
const frames={
 woody:[0,3,62,509,406],balloons:[0,537,4,462,506],monstres:[0,1070,9,457,488],
 cars:[0,2,619,509,341],nemo:[0,515,568,503,409],emotions:[0,1028,580,506,377],
 coco:[1,39,1,434,504],kiki:[1,573,0,399,498],howl:[1,1086,1,401,502],
 iceage:[1,4,555,475,432],shrek:[3,...frames3d.shrek],po:[1,1029,534,504,490],
 stitch:[3,...frames3d.stitch],baymax:[3,...frames3d.baymax],house:[2,1057,2,436,480],
 trunk:[2,8,616,516,343],stool:[2,576,530,385,478],camera:[2,1141,512,287,493]
};
// Contact points on the desk, toy bench, armchair and travel trunks.
const layout={
 up:[887,475,86,2.52],howl:[706,514,77,2.71],emotions:[1014,515,84,2.64],
 woody:[155,509,83,2.81],cars:[289,512,63,2.79],monstres:[399,508,64,2.87],
 iceage:[535,497,49,2.94],nemo:[1283,443,76,3.12],stitch:[1423,558,103,2.52],
 coco:[1166,628,110,2.58],kiki:[1694,618,87,2.47],po:[1539,639,66,2.05],
 shrek:[54,650,94,2.12],baymax:[255,619,81,1.98]
};
function canvas(width,height){return Object.assign(document.createElement('canvas'),{width,height})}
async function load(name){
 const img=new Image();img.src=new URL('./art/loft-'+name+'.webp',import.meta.url).href;
 await img.decode();return img;
}
function crop(sheets,id){
 const [sheet,x,y,w,h]=frames[id],art=canvas(w,h);
 art.getContext('2d').drawImage(sheets[sheet],x,y,w,h,0,0,w,h);return art;
}
// The tether endpoints are computed from both moving parts of the mobile.
// The same canvas drives the texture, hit silhouette and close-up.
function mobile(sheets){
 const balloons=crop(sheets,'balloons'),house=crop(sheets,'house');
 const art=canvas(480,1040),c=art.getContext('2d',{willReadFrequently:true});
 const ties=[[.15,.76],[.32,.92],[.47,.98],[.62,.92],[.83,.77]];
 function draw(t){
  c.clearRect(0,0,480,1040);
  const x=34+15*Math.sin(t*.85),y=19+9*Math.cos(t*1.1);
  const hx=78+11*Math.sin(t*.85-.54),hy=639+9*Math.cos(t*1.1-.12);
  c.lineWidth=2;c.strokeStyle='#694525';c.beginPath();
  for(const [a,b] of ties){
   c.moveTo(x+412*a,y+452*b);c.lineTo(hx+201,hy+45);
  }
  c.moveTo(hx+201,hy+45);c.lineTo(hx+55,hy+151);
  c.moveTo(hx+201,hy+45);c.lineTo(hx+280,hy+121);c.stroke();
  c.drawImage(balloons,x,y,412,452);c.drawImage(house,hx,hy,324,357);
 }
 draw(0);return {art,draw};
}
function sky(world,jobs){
 const sky=canvas(900,342),c=sky.getContext('2d'),tex=map(sky);
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 attached(world,tex,660,208,450,171);
 c.scale(2,2);c.beginPath();
 for(const x of [0,238]){c.rect(x,0,215,89);c.rect(x,106,215,65)}
 c.clip();c.beginPath();c.ellipse(226,99,220,172,0,0,Math.PI*2);c.clip();
 jobs.push(t=>{
  c.clearRect(0,0,450,171);c.strokeStyle='#503e5399';c.lineWidth=1.05;
  for(let i=0;i<5;i++){
   const x=(t*29+180)%840-22*i,y=119-x*.18+Math.sin(i*1.6)*11+Math.sin(t*1.4+i)*3;
   const beat=3*Math.sin(t*8+i*3);
   c.beginPath();c.moveTo(x-6,y+beat);c.quadraticCurveTo(x-2,y-2,x,y);
   c.quadraticCurveTo(x+2,y-2,x+6,y+beat);c.stroke();
  }
  tex.needsUpdate=true;
 });
}
function mechanism(id,art,tex,jobs){
 const c=canvas(art.width,art.height).getContext('2d');
 tex.image=c.canvas;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 let last=-1;
 jobs.push(t=>{
  if(t-last<.045)return;last=t;
  c.clearRect(0,0,art.width,art.height);c.drawImage(art,0,0);
  if(id==='emotions'){
   c.globalCompositeOperation='screen';
   for(const [i,x] of [86,170,256,340,423].entries()){
    const glow=c.createRadialGradient(x,100,2,x,100,39);
    glow.addColorStop(0,'#ffecbc');glow.addColorStop(1,'#ffebc000');
    c.globalAlpha=.12+.48*Math.max(0,Math.cos(t*1.5-i*1.25))**4;
    c.fillStyle=glow;c.fillRect(x-39,61,78,78);
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }else if(id==='nemo'){
   c.save();c.beginPath();c.rect(53,85,402,245);c.clip();
   for(let i=0;i<25;i++){
    const a=(i*.462+t*(.24+i%5*.048))%1;
    const x=(i%2?70:248)+11*Math.sin(a*7+i)+i%4*4;
    c.globalAlpha=.66*Math.sin(a*Math.PI);c.strokeStyle='#e7fcff';c.lineWidth=1.4;
    c.beginPath();c.arc(x,332-a*248,1+i%4,0,Math.PI*1.84);c.stroke();
   }
   c.restore();
  }else if(id==='howl'){
   for(const [x,y] of [[85,172],[137,277],[218,176],[323,155],[177,123]]){
    const glow=c.createRadialGradient(x,y,0,x,y,14);glow.addColorStop(0,'#ffde72');glow.addColorStop(1,'#ff960000');
    c.globalAlpha=.38+.21*Math.sin(t*3+x);c.fillStyle=glow;c.fillRect(x-14,y-14,28,28);
   }
   c.globalAlpha=1;
  }
  tex.needsUpdate=true;
 });
}
export async function makeWorld(){
 const [photo,...sheets]=await Promise.all([...['room','toys','tales','cinema'].map(load),clueSheet('tales')]);
 const world=new T.Scene(),targets=[],blockers=[],originals=new Map(),jobs=[],soft=grad();
 shell(world,map(photo));sky(world,jobs);
 const cut=(d,p)=>section(world,blockers,photo,d,p);
 cut(2.45,[[619,522],[895,527],[1151,522],[1151,532],[626,534]]);
 cut(2.68,[[52,510],[216,516],[433,510],[614,496],[614,501],[430,518],[155,522],[52,515]]);
 cut(2.36,[[1354,558],[1485,560],[1488,578],[1351,575]]);
 cut(3.04,[[1227,447],[1353,443],[1354,453],[1227,458]]);
 const hanging=mobile(sheets);
 function place(id,[u,v,span,d],decor=false){
  const art=id==='up'?hanging.art:crop(sheets,id);
  const w=2*d*Math.tan(span*scale/2),h=w*art.height/art.width;
  const anchor=mount(world,new T.Group(),u,v,d);
  const shadow=surface(anchor,w*1.46,w*.25,soft,0x250e06,.95);
  shadow.position.y=.006;
  const cast=surface(anchor,w*1.22,w*.41,castTexture(art,false),0x24130c,.56);
  cast.position.set(.03,.055*w,-.016);
  const node=surface(anchor,w,h,map(art));node.position.y=h/2;
  node.material.color.setHex(u>1130?0xffddbe:0xffe6ce);
  node.material.alphaTest=.14;node.material.depthWrite=true;node.renderOrder=1;
  const ctx=art.getContext('2d');
  node.userData={alpha:ctx.getImageData(0,0,art.width,art.height),u,v};
  if(decor)blockers.push(node);
  else{
   node.userData.id=id;originals.set(id,art);targets.push(node);
   if(id==='up'){
    node.userData.pickY=-h*.28;cast.visible=false;
    shadow.position.y=-.355;shadow.material.opacity=.45;
    const tex=node.material.map;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
    // Refresh the hit mask only when the player actually taps the moving model.
    let mask;
    Object.defineProperty(node.userData,'alpha',{get:()=>mask??=ctx.getImageData(0,0,art.width,art.height)});
    jobs.push(t=>{hanging.draw(t);mask=null;tex.needsUpdate=true;shadow.position.x=.02*Math.sin(t*.85-.54)});
   }
   if(['nemo','emotions','howl'].includes(id))mechanism(id,art,node.material.map,jobs);
  }
 }
 for(const entry of Object.entries(layout))place(...entry);
 place('trunk',[255,656,124,2.05],true);
 place('stool',[1540,668,61,2.11],true);
 place('camera',[582,673,114,2.02],true);
 const dust=new T.BufferGeometry(),pts=[];
 for(let i=0;i<170;i++)pts.push(Math.sin(i*78)*1.46-.42,Math.sin(i*7.85)*1.33,-2.3-(i%28)*.049);
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const motes=new T.Points(dust,new T.PointsMaterial({map:soft,color:0xffdb94,size:.015,transparent:true,opacity:.43,depthWrite:false}));
 world.add(motes);jobs.push(t=>{motes.position.x=.12*Math.sin(.28*t);motes.position.y=.09*Math.cos(.42*t)});
 let last=-1;
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){
  if(t-last<.033)return;last=t;for(const job of jobs)job(t);
 }};
}
