import {clueSheet,frames3d} from './clue-sheet.mjs';
import * as T from './vendor/three.mjs';
import {shell,section,attached} from './workshop-space.mjs?v=orb1';
import {mount,map,surface,grad} from './workshop-world.mjs?v=orb1';
import {castTexture,detailView} from './workshop-props.mjs?v=props5';

const scale=Math.PI/887;
const frames={
 barbie:[0,12,83,495,415],pulp:[3,...frames3d.pulp],sunshine:[0,1040,32,492,445],
 spacejam:[3,...frames3d.spacejam],taxi:[3,...frames3d.taxi],grease:[3,...frames3d.grease],
 freddy:[3,...frames3d.freddy],ratatouille:[1,515,35,508,422],dragonball:[1,1107,11,354,445],
 kart:[1,9,543,491,424],yoshi:[1,532,580,449,368],nuka:[1,1199,514,178,492],
 futurama:[3,...frames3d.futurama],onepiece:[2,512,66,508,383],table:[2,1077,26,421,457],
 stool:[2,101,516,314,484],coffee:[2,519,569,456,390],case:[2,1024,613,505,312]
};
// Longitude, contact point, width on the panorama and distance from the player.
const layout={
 barbie:[1588,511,62,3.05],pulp:[887,489,76,2.52],sunshine:[1695,622,60,2.22],
 spacejam:[402,626,84,2.65],taxi:[635,537,57,2.02],grease:[422,473,90,3.18],
 freddy:[1331,508,77,3.09],ratatouille:[751,487,75,2.56],dragonball:[197,357,31,2.83],
 kart:[546,487,51,2.63],yoshi:[1133,538,48,2.06],nuka:[1001,488,23,2.55],
 futurama:[1504,618,65,2.42],onepiece:[35,574,94,1.94]
};
function canvas(width,height){return Object.assign(document.createElement('canvas'),{width,height})}
async function load(name){
 const img=new Image();img.src=new URL('./art/diner360-'+name+'.webp',import.meta.url).href;
 await img.decode();return img;
}
function crop(sheets,id){
 const [sheet,x,y,w,h]=frames[id],art=canvas(w,h),c=art.getContext('2d',{willReadFrequently:true});
 c.drawImage(sheets[sheet],x,y,w,h,0,0,w,h);
 if(id==='barbie'){
  // Chrome display riser behind the skates, carrying the model car.
  c.save();c.globalCompositeOperation='destination-over';
  const rim=c.createLinearGradient(36,0,234,0);
  ['#54352d','#ffe9b7','#6a4b41','#abc5bf','#362322'].forEach((col,i)=>rim.addColorStop(i/4,col));
  c.fillStyle=rim;c.fillRect(100,253,26,129);
  c.beginPath();c.ellipse(135,383,95,16,0,0,Math.PI*2);c.fill();
  c.beginPath();c.ellipse(157,254,131,18,.04,0,Math.PI*2);c.fill();c.restore();
 }
 if(sheet===2){
  const pixels=c.getImageData(0,0,w,h),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const min=Math.min(a[i],a[i+1],a[i+2]);
   if(a[i+3]<232&&min>182)a[i+3]*=Math.max(0,(225-min)/43);
  }
  c.putImageData(pixels,0,0);
 }
 return art;
}
// Use the same cylindrical projection as each local surface.
function panel(world,x,y,w,h,source){
 const art=canvas(w*3,h*3),ctx=art.getContext('2d'),tex=map(art);
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 attached(world,tex,x,y,w,h,source);ctx.setTransform(3,0,0,3,-x*3,-y*3);
 return draw=>{ctx.clearRect(x,y,w,h);ctx.save();draw(ctx);ctx.restore();tex.needsUpdate=true};
}
function kitchen(world,jobs){
 const dial=panel(world,788,256,106,105);
 let previous=-1;
 jobs.push(t=>{
  const second=Math.floor(t);
  if(second===previous)return;
  previous=second;
  dial(c=>{
   c.translate(841,308);c.scale(1,.97);
   const face=c.createRadialGradient(3,6,6,0,0,50);
   face.addColorStop(0,'#ffc98c');face.addColorStop(1,'#c18355');
   c.fillStyle=face;c.beginPath();c.arc(0,0,48.2,0,2*Math.PI);c.fill();
   c.fillStyle='#341b10';
   for(let i=0;i<60;i++){c.fillRect(-.65,-46,1.3,i%5?2:7);c.rotate(Math.PI/30)}
   const hand=(angle,w,l,col)=>{
    c.save();c.rotate(angle*Math.PI*2);c.fillStyle=col;c.fillRect(-w/2,-l,w,l+6);c.restore();
   };
   const now=second+19*3600+18*60+38;
   hand(now/43200,3.9,27,'#301710');hand(now/3600,2.4,39,'#23110b');hand(now/60,1.2,41,'#b42513');
   c.beginPath();c.arc(0,0,3.4,0,Math.PI*2);c.fillStyle='#472310';c.fill();
  });
 });
 for(const [x,tilt,items] of [[572,-.055,['ALL DAY','SHORT STACK     2.50','EGGS & TOAST    1.95','CHERRY PIE      1.50']],[982,.055,['ICE COLD','VANILLA MALT    1.85','ROOT BEER       1.20','PINK LEMONADE   1.00']]]){
  panel(world,x,282,123,80)(c=>{
   c.translate(x+4,302-tilt*55);c.transform(1,tilt,0,1,0,0);
   items.forEach((s,i)=>{c.fillStyle=i?'#ffecc5':'#88f0d7';c.font=i?'bold 9px monospace':'bold 12px monospace';c.fillText(s,i?0:26,14*i)});
  });
 }
}
function highway(world,jobs){
 const road=panel(world,1168,437,533,33);
 jobs.push(t=>road(c=>{
  // The posts, trees and window sills stay in front of the passing traffic.
  c.beginPath();
  for(const [left,right] of [[1174,1187],[1198,1272],[1288,1441],[1468,1519],[1529,1594],[1605,1694]])c.rect(left,438,right-left,29);
  c.clip();
  for(const [speed,phase,y] of [[53,206,457],[-46,476,453]]){
   const x=(t*Math.abs(speed)+phase)%825;
   c.save();c.translate(speed>0?1090+x:1770-x,y);c.scale(Math.sign(speed)*.72,.72);
   c.fillStyle=speed>0?'#472b37':'#244053';
   c.beginPath();c.moveTo(-20,0);c.lineTo(-18,-5);c.lineTo(-11,-6);c.lineTo(-7,-10);c.lineTo(5,-10);c.lineTo(11,-6);c.lineTo(19,-4);c.lineTo(20,0);c.fill();
   const glass=c.createLinearGradient(0,-10,0,-5);
   glass.addColorStop(0,'#deb198');glass.addColorStop(1,'#716284');c.fillStyle=glass;
   c.beginPath();c.moveTo(-9,-6);c.lineTo(-6,-9);c.lineTo(4,-9);c.lineTo(9,-6);c.fill();
   c.fillStyle='#352841';c.fillRect(-2,-9,1,4);
   c.fillStyle='#bf9087';c.fillRect(-18,-5,35,.65);
   c.fillStyle='#38314e88';c.fillRect(-19,1,40,1.8);
   for(const a of [-12,11]){c.beginPath();c.arc(a,0,2.6,0,7);c.fillStyle='#201929';c.fill();c.fillStyle='#977a79';c.fillRect(a-1,-1,2,2)}
   c.shadowBlur=8;c.shadowColor=c.fillStyle='#ff3e21';c.fillRect(-20,-4,4,2);
   c.shadowColor=c.fillStyle='#fff5bf';c.fillRect(16,-4,4,2);
   const beam=c.createLinearGradient(19,0,60,0);beam.addColorStop(0,'#ffdea682');beam.addColorStop(1,'#ffe9b100');
   c.fillStyle=beam;c.beginPath();c.moveTo(19,-4);c.lineTo(60,-5);c.lineTo(60,4);c.lineTo(19,-2);c.fill();c.restore();
  }
 }));
}
function music(world,jobs,jukebox){
 const lights=panel(world,112,354,170,235,jukebox);
 jobs.push(t=>lights(c=>{
  c.globalCompositeOperation='lighter';
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   const a=.1+.45*Math.pow(Math.max(0,Math.cos(i*.51-t*2.7+j)),3);
   c.fillStyle='rgba(255,176,65,'+a+')';c.fillRect(j?263:130,458+7*i,7,5);
  }
  c.fillStyle='#ffdb7877';c.fillRect(173+Math.floor(t*2)%8*10,431,8,19);
 }));
}
export async function makeWorld(){
 const [photo,...sheets]=await Promise.all([...['room','road','food','travel'].map(load),clueSheet('diner')]);
 const world=new T.Scene(),targets=[],blockers=[],originals=new Map(),jobs=[],soft=grad();
 shell(world,map(photo));
 const cut=(d,p)=>section(world,blockers,photo,d,p);
 cut(2.42,[[452,493],[821,498],[1190,493],[1188,512],[459,510]]);
 cut(3.0,[[1274,511],[1374,511],[1372,517],[1274,516]]);
 cut(2.97,[[1546,511],[1647,511],[1644,517],[1545,517]]);
 const jukebox=cut(3.02,[[108,427],[124,382],[160,355],[214,350],[256,369],[275,415],[279,614],[121,624]]);
 for(const u of [513,634,756,887,1012,1133]){
  cut(1.97,[[u-38,538],[u+38,538],[u+37,556],[u-37,556]]);
 }
 kitchen(world,jobs);highway(world,jobs);music(world,jobs,jukebox);
 function place(id,[u,v,span,d],decor=false){
  const art=crop(sheets,id),w=2*d*Math.tan(span*scale/2),h=w*art.height/art.width;
  const anchor=mount(world,new T.Group(),u,v,d),wall=id==='grease';
  const shadow=surface(anchor,w*1.35,wall?h*1.2:w*.25,soft,0x241105,.94);
  shadow.position.y=wall?h*.45:.005;
  const cast=surface(anchor,w*1.18,wall?h:w*.45,castTexture(art,wall),0x2a1209,.64);
  cast.position.set(.03,wall?h*.45:.05*w,-.016);
  const node=surface(anchor,w,h,map(art));node.position.y=h/2;
  node.material.color.setHex(u>1150?0xecd5ca:0xffe0c3);
  node.material.alphaTest=.15;node.material.depthWrite=true;node.renderOrder=1;
  node.userData={alpha:art.getContext('2d').getImageData(0,0,art.width,art.height),u,v};
  if(decor)blockers.push(node);
  else{node.userData.id=id;originals.set(id,art);targets.push(node)}
  if(id==='nuka'||id==='dragonball'){
   const glow=surface(anchor,h*1.12,h*1.1,soft,id==='nuka'?0x22dbff:0xff7612,.4,true);
   glow.position.set(0,h*.48,.01);glow.renderOrder=2;
   jobs.push(t=>{glow.material.opacity=.29+.13*Math.sin(t*2.2+u)});
  }
  if(id==='coffee'){
   const steam=canvas(128,192),c=steam.getContext('2d'),tex=map(steam);
   const vapor=surface(anchor,w,w*1.5,tex,0xffeee0,.67,true);
   vapor.position.set(-w*.03,h*.8+w*.75,.01);vapor.renderOrder=2;
   jobs.push(t=>{
    c.clearRect(0,0,128,192);
    for(let i=0;i<26;i++){
     const a=(i/26+t*.29)%1,x=62+Math.sin(a*7+t*2)*a*27+Math.sin(7*i)*8,y=191-187*a;
     const r=15+25*a,g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba(250,248,240,'+.106*(1-a)+')');g.addColorStop(1,'#ffffff00');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    tex.needsUpdate=true;
   });
  }
 }
 for(const entry of Object.entries(layout))place(...entry);
 place('coffee',[1061,489,43,2.51],true);
 place('table',[36,655,139,1.99],true);
 place('case',[1694,651,111,2.31],true);
 place('stool',[149,681,74,1.65],true);
 let last=-1;
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){
  if(t-last<.03)return;last=t;for(const job of jobs)job(t);
 }};
}
