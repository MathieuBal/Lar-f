import * as T from './vendor/three.mjs';
import {shell,section,grid,onRay} from './workshop-space.mjs?v=tv1';
import {mount,map,surface,grad} from './workshop-world.mjs?v=tv1';
import {castTexture,detailView} from './workshop-props.mjs?v=props5';

const scale=Math.PI/887;
const frames={
 friends:[0,8,157,493,297],himym:[0,557,56,422,432],got:[0,1113,3,342,488],
 peaks:[0,15,664,478,286],hannah:[0,556,514,403,492],wed:[0,1073,515,406,503],
 queens:[1,23,92,472,337],office:[1,510,84,491,358],b99:[1,1004,100,510,324],
 xfiles:[1,83,526,353,444],spong:[1,514,549,488,409],sever:[1,1039,541,470,410],
 bear:[2,3,1,514,498],muppet:[2,563,4,393,483],perry:[2,1006,32,522,410],
 rick:[2,37,523,437,480],camera:[2,544,496,387,520],case:[2,1017,550,512,447]
};
// Longitude, contact point, angular width and horizontal distance in metres.
const layout={
 friends:[883,497,192,5.45],got:[696,491,69,5.8],himym:[1045,493,77,5.5],
 peaks:[766,547,55,3.8],muppet:[585,518,55,3.06],
 hannah:[447,525,79,4.8],wed:[332,546,77,3.91],
 queens:[245,467,45,4.65],bear:[298,463,38,4.63],perry:[390,485,46,4.51],
 xfiles:[113,364,63,5.8],b99:[28,501,47,3.93],
 spong:[1645,476,61,4.36],sever:[1225,442,56,4.61],
 office:[1340,449,35,4.58],rick:[1496,449,33,4.54]
};
function canvas(width,height){return Object.assign(document.createElement('canvas'),{width,height})}
function image(name){
 const img=new Image();img.src=new URL('./art/studio-'+name+'.webp',import.meta.url).href;
 return img.decode().then(()=>img);
}
function crop(sheets,id){
 const [sheet,x,y,w,h]=frames[id],art=canvas(w,h);
 art.getContext('2d').drawImage(sheets[sheet],x,y,w,h,0,0,w,h);return art;
}

// Update only the glass of the two clue props. The same artwork is retained
// at full resolution for the inspector.
function signal(id,node,art){
 const live=canvas(art.width,art.height),c=live.getContext('2d');
 const tex=node.material.map;tex.image=live;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 let last=-1;
 return t=>{
  if(t-last<.084)return;last=t;
  c.clearRect(0,0,live.width,live.height);c.drawImage(art,0,0);c.save();
  if(id==='spong'){
   c.beginPath();c.rect(25,84,430,266);c.clip();
   for(let i=0;i<32;i++){
    const p=(t*(.22+.035*(i%6))+i*.381)%1;
    const x=(i%2?343:61)+13*Math.sin(p*8+i)+i%5*5,y=351-267*p;
    c.lineWidth=1.5;c.strokeStyle='rgba(192,247,255,'+.8*Math.sin(p*Math.PI)+')';
    c.beginPath();c.arc(x,y,1+i%6,0,5.6);c.stroke();
   }
   c.globalCompositeOperation='screen';c.strokeStyle='#7defff72';c.lineWidth=3;
   c.beginPath();for(let x=25;x<458;x+=3)c.lineTo(x,88+Math.sin(x*.05+t*3)*3);c.stroke();
  }else{
   c.beginPath();c.roundRect(82,50,203,152,16);c.clip();
   c.fillStyle='#061506';c.fillRect(82,50,203,152);
   c.font='23px monospace';c.shadowColor='#9af578';c.shadowBlur=5;
   for(let i=0;i<50;i++){
    c.fillStyle=(i+Math.floor(t*4))%21?'#9ae66d':'#edffd8';
    c.fillText(String((Math.floor(t*(1+i%4))+i*7)%10),99+i%10*18,80+Math.floor(i/10)*26);
   }
   c.fillStyle='#afffb530';c.fillRect(82,50+t*42%152,203,8);
  }
  c.restore();tex.needsUpdate=true;
 };
}
function controlRoom(world,photo){
 // A projected patch shares the background coordinates, leaving bezels fixed.
 const panel=canvas(728,432),c=panel.getContext('2d'),tex=map(panel);
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 const geom=grid(1250,278,364,216,54,32,(u,v)=>onRay(u,v,5.18));
 const screen=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 world.add(screen);c.setTransform(2,0,0,2,-2500,-556);
 const tvs=[[1283,319,25,18],[1327,312,29,20],[1378,303,47,25],[1455,296,37,21],
  [1322,347,27,19],[1374,347,63,47],[1460,337,36,23],[1533,323,33,22],
  [1284,386,21,17],[1329,390,22,17],[1462,381,34,21]];
 let last=-1;
 return t=>{
  if(t-last<.075)return;last=t;
  c.clearRect(1250,278,364,216);
  for(const [x,y,w,h] of tvs){
   c.save();c.beginPath();c.roundRect(x,y,w,h,3);c.clip();
   c.fillStyle='#9ddfff24';c.fillRect(x,y,w,h);
   c.fillStyle='#06142447';for(let j=y;j<y+h;j+=2)c.fillRect(x,j,w,.6);
   c.fillStyle='#b8f5ff58';c.fillRect(x,y+((t*15+x)%(h+5))-5,w,5);c.restore();
  }
  for(const x of [1558,1589]){
   c.save();c.translate(x,392.5);c.beginPath();c.arc(0,0,13.4,0,Math.PI*2);c.clip();
   c.rotate(t*1.7);c.drawImage(photo,-x,-392.5);c.restore();
  }
  for(let i=0;i<17;i++){
   c.fillStyle=i%4?'#5df2ad':'#f8923d';
   c.fillRect(1288+i*4,435,2,-(1+5*Math.abs(Math.sin(t*5+i*.47)*Math.cos(i+t*2))));
  }
  tex.needsUpdate=true;
 };
}
function setFurniture(world,soft){
 const metal=new T.MeshStandardMaterial({color:0x958477,roughness:.27,metalness:.8});
 const wood=new T.MeshStandardMaterial({color:0x672b13,roughness:.44});
 const add=(g,geo,mat,y)=>{
  const mesh=new T.Mesh(geo,mat);mesh.position.y=y;g.add(mesh);return mesh;
 };
 const table=mount(world,new T.Group(),766,590,3.8);
 const height=3.8*(Math.tan((590-443.5)*scale)-Math.tan((547-443.5)*scale));
 const cyl=(r,h)=>new T.CylinderGeometry(r,r,h,40);
 add(table,cyl(.4,.055),metal,.028);add(table,cyl(.052,height),metal,height/2);
 add(table,cyl(.59,.069),wood,height-.035);add(table,cyl(.596,.014),metal,height-.023);
 const mic=mount(world,new T.Group(),988,500,5);
 add(mic,cyl(.21,.045),metal,.023);add(mic,cyl(.014,1.39),metal,.69);
 add(mic,cyl(.028,.39),metal,.3);
 add(mic,new T.CapsuleGeometry(.071,.115,6,16),metal,1.46);
 for(let i=0;i<6;i++)add(mic,cyl(.072,.009),wood,1.408+i*.021);
 for(const g of [mic,table]){
  const shade=surface(g,1.65,.24,soft,0x0c0200,.9);shade.position.y=.008;
 }
 const lamp=new T.SpotLight(0xffbb77,38,9,.36,.95);lamp.position.set(-1.6,3,-3);
 lamp.target=table;world.add(lamp);
 world.add(new T.HemisphereLight(0xffdaba,0x785344,1.2));
}
export async function makeWorld(){
 const [photo,...sheets]=await Promise.all(['room','stage','desk','cases'].map(image));
 const world=new T.Scene(),targets=[],blockers=[],originals=new Map(),jobs=[],soft=grad();
 const texture=map(photo);shell(world,texture);
 const env=texture.clone();env.mapping=T.EquirectangularReflectionMapping;world.environment=env;
 const cut=(r,poly)=>section(world,blockers,photo,r,poly);
 cut(4.3,[[150,473],[341,460],[341,468],[151,481]]);
 cut(4.2,[[1257,448],[1439,455],[1514,459],[1511,469],[1256,455]]);
 cut(4.9,[[596,497],[705,509],[884,515],[1060,509],[1174,497],[1174,516],[1045,528],[854,536],[657,520],[595,510]]);
 cut(4.15,[[1617,476],[1675,476],[1680,519],[1620,521]]);
 cut(3.64,[[0,503],[79,501],[79,548],[49,568],[0,559]]);
 setFurniture(world,soft);
 jobs.push(controlRoom(world,photo));
 function place(id,[u,v,span,d],decor=false){
  const art=crop(sheets,id),w=2*d*Math.tan(span*scale/2),h=w*art.height/art.width;
  const anchor=mount(world,new T.Group(),u,v,d);
  const wall=id==='xfiles';
  const shadow=surface(anchor,w*1.56,wall?h*1.42:w*.35,soft,0x080200,.95);
  shadow.position.set(0,wall?h*.47:.004,-.025);
  const cast=surface(anchor,w*1.28,wall?h*1.22:w*.47,castTexture(art,wall),0x0a0401,.65);
  cast.position.set(.03,wall?h*.47:.065*w,-.016);
  const node=surface(anchor,w,h,map(art));node.position.y=h/2;
  node.material.color.setHex(u>1160&&u<1650?0xcbd6e3:0xf9dfc1);
  node.material.alphaTest=.13;node.material.depthWrite=true;node.renderOrder=1;
  node.userData={alpha:art.getContext('2d').getImageData(0,0,art.width,art.height),u,v};
  if(decor)blockers.push(node);
  else {node.userData.id=id;originals.set(id,art);targets.push(node);}
  if(id==='spong'||id==='sever')jobs.push(signal(id,node,art));
  if(id==='camera'){
   const tally=surface(anchor,w*.16,w*.15,soft,0xff2311,.9,true);tally.renderOrder=2;
   tally.position.set(0,h*.91,.01);
   jobs.push(t=>{tally.material.opacity=.35+.44*Math.sin(t*2.7)});
  }
 }
 for(const entry of Object.entries(layout))place(...entry);
 place('camera',[1150,597,126,2.56],true);
 place('case',[585,584,98,3.09],true);
 for(const [u,v] of [[733,281],[884,272],[1037,281],[550,356],[1728,332],[60,337]]){
  const halo=mount(world,surface(world,2.3,2.3,soft,0xff8a30,.24,true),u,v,5.3);
  jobs.push(t=>{halo.material.opacity=.22+.055*Math.sin(t*2+u)+.018*Math.cos(t*7)});
 }
 const dust=new T.BufferGeometry(),pts=[];
 for(let i=0;i<240;i++)pts.push(Math.random()*8-4,Math.random()*4-1.4,-3.3-Math.random()*2);
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const motes=new T.Points(dust,new T.PointsMaterial({map:soft,color:0xffdaa4,size:.026,transparent:true,opacity:.43,depthWrite:false}));
 world.add(motes);jobs.push(t=>{motes.position.x=.17*Math.sin(.31*t);motes.position.y=.11*Math.cos(.5*t)});
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){for(const job of jobs)job(t)}};
}
