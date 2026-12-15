import {clueSheet,frames3d} from './clue-sheet.mjs';
import * as T from './vendor/three.mjs';
import {shell,section} from './workshop-space.mjs?v=orb1';
import {mount,map,surface,grad} from './workshop-world.mjs?v=orb1';
import {castTexture,detailView} from './workshop-props.mjs?v=props5';

const scale=Math.PI/887;
const frames={
 trek:[4,...frames3d.trek],stargate:[0,565,12,406,481],hal:[0,1150,13,256,480],
 interstellar:[4,...frames3d.interstellar],dune:[0,594,523,350,487],masseff:[0,1036,531,493,458],
 atlas:[1,107,11,288,485],outerwilds:[1,514,12,494,481],kerbal:[3,...frames3d.kerbal],
 subnautica:[1,17,543,455,459],bebop:[3,...frames3d.bebop],expanse:[4,...frames3d.expanse],
 astro:[2,5,19,504,435],guardians:[2,525,39,483,432],crate:[2,1025,84,508,355],
 stool:[2,44,519,417,500],cable:[2,517,596,488,377],cart:[2,1024,532,506,479]
};
const layout={
 hal:[887,516,46,2.38],trek:[726,514,82,2.43],interstellar:[1015,514,75,2.5],
 stargate:[607,511,78,2.58],expanse:[1265,613,91,2.66],
 outerwilds:[219,483,74,2.73],kerbal:[334,487,75,2.69],bebop:[449,490,79,2.64],
 atlas:[1342,493,29,3.01],subnautica:[1461,491,64,2.88],dune:[1618,480,40,3.03],
 guardians:[1241,499,62,2.63],astro:[46,579,84,1.98],masseff:[1671,588,80,2.15]
};
function canvas(width,height){return Object.assign(document.createElement('canvas'),{width,height})}
async function load(name){
 const img=new Image();img.src=new URL('./art/orbit-'+name+'.webp',import.meta.url).href;
 await img.decode();return img;
}
function crop(sheets,id){
 const [sheet,x,y,w,h]=frames[id],art=canvas(w,h);
 art.getContext('2d').drawImage(sheets[sheet],x,y,w,h,0,0,w,h);return art;
}
function orbit(world,room,planet,jobs){
 const c=canvas(1774,887).getContext('2d');
 c.drawImage(room,0,0);
 c.globalCompositeOperation='destination-out';c.beginPath();
 c.ellipse(886,338,171,153,0,0,Math.PI*2);c.fill();
 const hull=shell(world,map(c.canvas));hull.material.alphaTest=.5;
 world.background=new T.Color(0x020714);
 const points=new T.BufferGeometry(),positions=[];
 for(let i=1;i<=1800;i++){
  positions.push(21*Math.sin(i*17.472),5+17*Math.cos(i*8.351),-16);
 }
 points.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const stars=new T.Points(points,new T.PointsMaterial({color:0xb1cce3,size:.042,depthWrite:false}));
 stars.renderOrder=-22;world.add(stars);
 // The actual sphere sits beyond the hull. Its surface rotates independently
 // of the lighting direction. Opaque stars and sphere draw before the hull.
 const globe=new T.Mesh(new T.SphereGeometry(5.5,80,56),new T.ShaderMaterial({
  uniforms:{globeMap:{value:map(planet)}},depthWrite:false,
  vertexShader:`varying vec2 coord;varying vec3 n;varying vec3 eye;
  void main(){
   coord=uv;n=mat3(modelMatrix)*normal;
   vec4 p=modelMatrix*vec4(position,1.0);eye=cameraPosition-p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`uniform sampler2D globeMap;
  varying vec2 coord;varying vec3 n;varying vec3 eye;
  void main(){
   vec3 norm=normalize(n);
   float rim=pow(1.-clamp(dot(norm,normalize(eye)),0.,1.),3.);
   float sun=dot(norm,normalize(vec3(-.68,.74,.24)));
   vec3 day=texture2D(globeMap,coord).rgb;
   vec3 color=day*(.022+1.35*max(0.,sun))+vec3(.001,.008,.024);
   color+=vec3(.19,.62,1.)*rim*smoothstep(-.46,.46,sun);
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }));
 globe.position.set(1.7,-1.55,-12.5);globe.rotation.order='ZXY';globe.rotation.z=-.31;
 globe.renderOrder=-18;world.add(globe);
 jobs.push(t=>{globe.rotation.y=.35+t*.018;globe.position.y=-1.55+.28*Math.sin(t*.061)});
}
function liveProp(id,art,tex,jobs){
 const c=canvas(art.width,art.height).getContext('2d');
 tex.image=c.canvas;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 let last=-1;
 jobs.push(t=>{
  if(t-last<.055)return;last=t;
  c.clearRect(0,0,art.width,art.height);c.drawImage(art,0,0);c.save();
  if(id==='hal'){
   c.beginPath();c.arc(130,199,69,0,Math.PI*2);c.clip();
   const g=c.createRadialGradient(130,199,1,130,199,57);
   g.addColorStop(0,'#ffec8a');g.addColorStop(.28,'#ff1700');g.addColorStop(1,'#ff000000');
   c.globalCompositeOperation='screen';c.globalAlpha=.35+.26*Math.sin(t*2.7);c.fillStyle=g;c.fillRect(50,119,160,160);
  }else if(id==='subnautica'){
   c.beginPath();c.rect(164,246,52,127);c.clip();
   c.strokeStyle='#c2fbff9c';c.lineWidth=1.5;
   for(let i=0;i<15;i++){
    const a=(i*.417+t*(.4+i%4*.082))%1;
    c.globalAlpha=Math.sin(a*Math.PI);c.beginPath();c.arc(193+Math.sin(i+a*6)*12,373-125*a,1+i%4,0,6.1);c.stroke();
   }
  }else if(id==='guardians'){
   for(const [x,y] of [[160,278],[218,271]]){
    c.save();c.translate(x,y);c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.clip();
    c.rotate(t*2);c.drawImage(art,-x,-y);c.restore();
   }
  }else if(id==='atlas'){
   c.globalCompositeOperation='source-atop';
   const y=188+175*Math.sin(t*1.35),g=c.createLinearGradient(0,y-52,0,y+52);
   g.addColorStop(0,'#ff302000');g.addColorStop(.5,'#ff967745');g.addColorStop(1,'#ff302000');
   c.fillStyle=g;c.fillRect(103,21,84,355);
  }
  c.restore();tex.needsUpdate=true;
 });
}
export async function makeWorld(){
 const [photo,planet,...sheets]=await Promise.all([...['room','planet','flight','research','tools'].map(load),clueSheet('play'),clueSheet('extra')]);
 const world=new T.Scene(),targets=[],blockers=[],originals=new Map(),jobs=[],soft=grad();
 orbit(world,photo,planet,jobs);
 const cut=(d,p)=>section(world,blockers,photo,d,p);
 cut(2.28,[[541,519],[882,526],[1217,519],[1217,534],[878,543],[540,534]]);
 cut(2.55,[[119,482],[520,497],[520,505],[119,491]]);
 cut(2.56,[[1190,504],[1668,478],[1668,485],[1190,514]]);
 function place(id,[u,v,span,d],decor=false){
  const art=crop(sheets,id),w=2*d*Math.tan(span*scale/2),h=w*art.height/art.width;
  const anchor=mount(world,new T.Group(),u,v,d);
  const shadow=surface(anchor,w*1.5,w*.28,soft,0x030916,.96);
  shadow.position.y=.006;
  const cast=surface(anchor,w*1.26,w*.4,castTexture(art,false),0x071120,.56);
  cast.position.set(.03,.055*w,-.016);
  const node=surface(anchor,w,h,map(art));node.position.y=h/2;
  node.material.color.setHex(u<525?0xffd5a5:u>1170?0xc0e4ff:0xeee7db);
  node.material.alphaTest=.15;node.material.depthWrite=true;node.renderOrder=1;
  node.userData={alpha:art.getContext('2d').getImageData(0,0,art.width,art.height),u,v};
  if(decor)blockers.push(node);
  else{
   if(id==='stargate')node.userData.pickY=-h*.265;
   node.userData.id=id;originals.set(id,art);targets.push(node);
   if(['hal','guardians','subnautica','atlas'].includes(id))liveProp(id,art,node.material.map,jobs);
  }
 }
 for(const entry of Object.entries(layout))place(...entry);
 place('cart',[49,650,138,2.04],true);
 place('crate',[1671,634,121,2.22],true);
 place('stool',[519,652,86,2.12],true);
 place('cable',[1362,651,82,2.17],true);
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){for(const job of jobs)job(t)}};
}
