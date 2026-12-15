import * as T from './vendor/three.mjs';
import {shell,section,grid,onRay} from './workshop-space.mjs?v=tv1';
import {mount,map,surface,grad} from './workshop-world.mjs?v=tv1';
import {castTexture,detailView} from './workshop-props.mjs?v=props5';

const scale=Math.PI/887;
const frames={
 lamp:[0,10,106,499,332],lumiere:[0,613,4,306,488],snow:[0,1110,31,341,437],
 cinder:[0,30,572,464,395],pinocchio:[0,555,506,420,512],poppins:[0,1046,501,439,506],
 bioshock:[1,76,3,390,500],hallows:[1,563,10,405,492],pirates:[1,1024,30,500,473],
 lion:[1,37,516,410,494],spirited:[1,513,519,510,480],totoro:[1,1051,517,448,493],
 treasure:[2,19,21,480,458],grinch:[2,536,9,465,482],case:[2,1048,13,469,462],
 stool:[2,32,580,451,406],books:[2,512,539,486,454],scope:[2,1048,513,456,503]
};
// Longitude, support height above the floor, exhibit width and radius in metres.
const layout={
 lumiere:[887,1.08,.51,2.52],cinder:[754,1.19,.53,3.2],snow:[1016,1.18,.46,3.12],
 lamp:[610,.98,.79,2.83],hallows:[489,1.19,.54,3.38],pinocchio:[350,.87,.7,2.85],
 grinch:[204,1.04,.59,3.12],poppins:[84,0,.92,2.56],totoro:[1742,.74,.57,2.79],
 spirited:[1622,1.16,.71,3.32],lion:[1492,.76,.82,2.79],treasure:[1352,.89,.99,3.54],
 pirates:[1237,.97,.69,2.72],bioshock:[1124,1.16,.63,3.55]
};
async function load(name){
 const img=new Image();img.src=new URL('./art/mus360-'+name+'.webp',import.meta.url).href;
 await img.decode();return img;
}
function crop(sheets,id){
 const [sheet,x,y,width,height]=frames[id];
 const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
 c.drawImage(sheets[sheet],x,y,width,height,0,0,width,height);return c.canvas;
}
function sea(world,jobs){
 // Reflections are drawn only on the sea between the window mullions.
 const c=Object.assign(document.createElement('canvas'),{width:840,height:180}).getContext('2d');
 const tex=map(c.canvas);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 const geom=grid(751,480,280,60,48,9,(u,v)=>onRay(u,v,5.2));
 world.add(new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})));
 c.scale(3,3);c.beginPath();
 for(const [a,b] of [[6,13],[20,27],[45,55],[64,78],[90,108],[114,133],[139,157],[164,181],[195,208],[215,226],[246,256],[262,266]])c.rect(a,8,b-a,48);
 c.clip();
 jobs.push(t=>{
  c.clearRect(0,0,280,60);
  for(let i=0;i<120;i++){
   const x=143+Math.cos(i*7.51)*Math.sin(i*1.9)*88,y=10+i*7.37%46;
   c.globalAlpha=(.28+.27*Math.sin(i+t*2))*Math.exp(-Math.abs(x-143)/38);
   c.fillStyle='#beeeff';c.fillRect(x+Math.sin(t+i)*4,y+Math.sin(t*1.45+i)*1.3,1+i%11,.7);
  }
  tex.needsUpdate=true;
 });
}
function grain(wood){
 const c=Object.assign(document.createElement('canvas'),{width:512,height:512}).getContext('2d');
 const pixels=c.createImageData(512,512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const n=x+7*Math.sin(y*.025+x*.04)+2*Math.sin(x*.17-y*.057);
  const veins=wood?Math.sin(n*.27+Math.sin(n)*.42):Math.sin(n*.07+y*.085+Math.sin(y*.072));
  const shine=wood?30*veins+15*Math.cos(n*1.7):62*Math.pow(Math.abs(veins),25)+14*Math.cos(n*.12);
  const i=4*(y*512+x);
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=168+shine+Math.random()*32;pixels.data[i+3]=255;
 }
 c.putImageData(pixels,0,0);return map(c.canvas);
}
function contact(root,width,soft){
 const shade=surface(root,width*2.7,width*2.55,soft,0x020108,.98);
 shade.rotation.x=-Math.PI/2;shade.position.y=.003;
 const rim=surface(root,width*1.65,width*1.32,soft,0x050103,1);
 rim.rotation.x=-Math.PI/2;rim.position.set(0,.004,width*.29);
}
function furniture(world,blockers,soft){
 const metal=new T.MeshStandardMaterial({color:0xc39853,metalness:.78,roughness:.31});
 const stone=new T.MeshStandardMaterial({map:grain(false),color:0x254652,roughness:.48,metalness:.24});
 const wood=new T.MeshStandardMaterial({map:grain(true),color:0x783c25,roughness:.5});
 const velvet=new T.MeshStandardMaterial({color:0x64162d,roughness:1});
 return (parent,w,h,index)=>{
  const radius=w*.59+.054,round=index%3!==1,mat=round?stone:wood;
  function layer(width,y,height,material){
   const geo=round?new T.CylinderGeometry(width,width,height,40):new T.BoxGeometry(width*2,height,width*1.52);
   const mesh=new T.Mesh(geo,material);mesh.position.y=y-height/2;
   parent.add(mesh);blockers.push(mesh);
  }
  layer(radius*.81,h-.064,h-.064,mat);
  layer(radius*.98,.097,.097,mat);layer(radius*.96,.105,.014,metal);
  layer(radius*.87,h-.083,.035,metal);layer(radius,h-.02,.065,mat);
  layer(radius,h-.012,.012,metal);layer(radius*.96,h,.012,velvet);
  const plate=new T.Mesh(new T.BoxGeometry(.23,.092,.012),metal);
  plate.position.set(0,h-.215,radius*(round?.81:.616));parent.add(plate);blockers.push(plate);
  const c=Object.assign(document.createElement('canvas'),{width:240,height:92}).getContext('2d');
  c.fillStyle='#351804';c.textAlign='center';c.font='bold 34px Georgia';c.fillText('N° '+String(index+1).padStart(2,'0'),120,59);
  c.strokeStyle='#351804';c.lineWidth=3;c.strokeRect(7,7,226,78);
  const tag=surface(plate,.225,.09,map(c.canvas));tag.position.z=.007;
  contact(parent,2*radius,soft);
  if(!round){
   for(const side of [-1,1]){
    const trim=new T.Mesh(new T.BoxGeometry(.012,h-.24,.014),metal);
    trim.position.set(side*radius*.725,h*.5,radius*.618);parent.add(trim);
   }
  }else{
   layer(radius*.822,h-.31,.012,metal);layer(radius*.822,.17,.012,metal);
  }
 };
}
export async function makeWorld(){
 const [photo,...sheets]=await Promise.all(['room','tales','gallery','travel'].map(load));
 const world=new T.Scene(),targets=[],blockers=[],originals=new Map(),jobs=[],soft=grad();
 const texture=map(photo);shell(world,texture);
 const env=texture.clone();env.mapping=T.EquirectangularReflectionMapping;world.environment=env;
 world.add(new T.HemisphereLight(0xffe6be,0x88705c,1.36));
 const source=new T.PointLight(0xffc97f,64,9);source.position.y=2.3;world.add(source);
 const blue=new T.PointLight(0x74cfff,25,6);blue.position.set(0,1.7,-4);world.add(blue);
 const stand=furniture(world,blockers,soft);
 sea(world,jobs);
 // Project the two stone jambs forward from the window.
 for(const x of [634,1070])section(world,blockers,photo,4.14,[[x,302],[x+69,301],[x+69,566],[x,566]]);
 function place(id,[u,base,w,d],index){
  const art=crop(sheets,id),h=w*art.height/art.width;
  const root=mount(world,new T.Group(),u,443.5,d);root.position.y=-1.55;
  if(base>0)stand(root,w,base,index);else contact(root,w,soft);
  const shadow=surface(root,w*1.46,w*.27,soft,0x050206,.93);shadow.position.y=base+.006;
  const cast=surface(root,w*1.19,w*.4,castTexture(art,false),0x060609,.68);
  cast.position.set(.03,base+.056*w,-.016);
  const node=surface(root,w,h,map(art));node.position.y=base+h/2;
  node.material.alphaTest=.15;node.material.depthWrite=true;node.renderOrder=1;
  node.userData={alpha:art.getContext('2d').getImageData(0,0,art.width,art.height),u};
  if(index===undefined){blockers.push(node);return}
  node.userData.id=id;originals.set(id,art);targets.push(node);
  if(id==='lumiere'){
   const bloom=surface(node,w*.93,w*.9,soft,0xff1839,.37,true);
   bloom.position.set(0,h*.23,.01);bloom.renderOrder=2;
   const rose=new T.PointLight(0xff3246,.38,1.1);rose.position.set(0,base+.37,.32);root.add(rose);
   jobs.push(t=>{const pulse=.5+.5*Math.sin(t*1.7);bloom.material.opacity=.16+.25*pulse;rose.intensity=.22+.32*pulse});
  }
  if(id==='lamp'){
   const mist=Array.from({length:24},()=>{
    const p=surface(root,.24,.21,soft,0x6fdcff,.22,true);p.renderOrder=2;return p;
   });
   jobs.push(t=>mist.forEach((p,i)=>{
    const a=(i/24+t*.34)%1;
    p.position.set(-w*.48-.12*Math.sin(a*7+t)*a,base+h*.66+a*.87,.01);
    p.scale.setScalar(.23+a*1.6);p.material.opacity=.16*(1-a);
   }));
  }
  if(id==='pinocchio'){
   const thread=new T.Mesh(new T.CylinderGeometry(.003,.003,2.68,6),new T.MeshBasicMaterial({color:0xad9360}));
   thread.position.y=base+h+1.32;root.add(thread);
   const loop=new T.Group();root.add(loop);loop.position.y=base+h;loop.add(node);node.position.y=-h/2;
   jobs.push(t=>{loop.rotation.z=.034*Math.sin(t*1.9);loop.rotation.y=.095*Math.sin(t*1.52)});
  }
 }
 Object.entries(layout).forEach(([id,params],i)=>place(id,params,i));
 place('case',[550,0,.58,2.1]);
 place('scope',[278,0,.88,3.16]);
 // Dust inside the shaft of moonlight, well behind the central exhibit.
 const points=new T.BufferGeometry(),pts=[];
 for(let i=0;i<210;i++)pts.push(Math.sin(i*17)*1.22,Math.cos(i*7.18)*1.63,-3-i%19*.084);
 points.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const motes=new T.Points(points,new T.PointsMaterial({map:soft,color:0xcaeeff,size:.026,transparent:true,opacity:.65,depthWrite:false}));
 world.add(motes);jobs.push(t=>{motes.position.x=.18*Math.sin(t*.27);motes.position.y=.16*Math.cos(t*.44)});
 let last=-1;
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){
  if(t-last<.04)return;last=t;for(const job of jobs)job(t);
 }};
}
