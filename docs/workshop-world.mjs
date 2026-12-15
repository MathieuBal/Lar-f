import {clueSheet,frames3d} from './clue-sheet.mjs';
import * as T from './vendor/three.mjs';
import {loadProps,paintProp,lightProp,castTexture,detailView,sphereRelief} from './workshop-props.mjs?v=props5';
import {buildSpace,gearAtlas,attached} from './workshop-space.mjs?v=orb1';
import {SCENES} from './scene-layout.mjs';

const {sin,cos,PI}=Math,turn=2*PI;
// Longitude and elevation measured on the 2:1 light probe. Distance is
// horizontal range in metres, origin at the visitor's eye.
const unit=turn/1774;
export function mount(parent,node,u,v,d){
 const a=(u-887)*unit;
 node.rotation.y=-a;
 node.position.set(d*sin(a),d*Math.tan((443.5-v)*unit),-d*cos(a));
 parent.add(node);return node;
}
function canvas(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h;return el;
}
export function map(el){
 const texture=new T.CanvasTexture(el);texture.colorSpace=T.SRGBColorSpace;return texture;
}
export function grad(){
 const el=canvas(128,128),c=el.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [p,a] of [[0,1],[.18,.74],[.44,.35],[.75,.075],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);return map(el);
}
export function surface(parent,w,h,texture,color=0xffffff,opacity=1,shine=false){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
  map:texture,color,transparent:true,depthWrite:false,opacity,
  blending:shine?T.AdditiveBlending:T.NormalBlending
 }));
 parent.add(mesh);return mesh;
}
function part(parent,geometry,mat,x,y,z){
 const m=new T.Mesh(geometry,mat);parent.add(m);m.position.set(x,y,z);return m;
}
function metal(color,roughness=.42){
 return new T.MeshStandardMaterial({color,roughness,metalness:.63});
}
// Belt-driven workshop fan, stationary grille and rotating blades.
function ventilator(world,soft){
 const stand=mount(world,new T.Group(),1646,544,4.15);
 stand.scale.setScalar(.79);
 const steel=metal(0x504337,.43),paint=metal(0x182122,.42),brass=metal(0x604126,.46);
 const rod=(r,h)=>new T.CylinderGeometry(r,r,h,24);
 part(stand,rod(.43,.11),paint,0,.06,0);
 part(stand,rod(.3,.045),brass,0,.13,0);
 part(stand,rod(.044,1.3),steel,0,.79,0);
 part(stand,rod(.065,.65),paint,0,.5,0);
 const head=new T.Group();stand.add(head);head.position.y=1.36;
 part(head,rod(.19,.46),paint,0,0,-.17).rotation.x=PI/2;
 const blades=new T.Group();head.add(blades);
 const outline=new T.Shape();
 outline.moveTo(0,.06);outline.bezierCurveTo(-.18,.21,-.19,.55,.13,.47);
 outline.bezierCurveTo(.36,.39,.2,.24,0,.06);
 const blade=new T.ExtrudeGeometry(outline,{depth:.012,bevelThickness:.004,bevelSize:.004,bevelSegments:2});
 for(let i=0;i<4;i++)part(blades,blade,brass,0,0,0).rotation.set(0,.2,i*PI/2,'ZYX');
 for(const r of [.13,.25,.39,.51,.525]){
  part(head,new T.TorusGeometry(r,.008,6,56),steel,0,0,.205-.42*r*r);
 }
 const spoke=new T.CylinderGeometry(.006,.006,.56,6);
 for(let i=0;i<14;i++){
  const a=i*turn/14;
  part(head,spoke,steel,.26*sin(a),.26*cos(a),.15).rotation.set(-.22,0,-a,'ZXY');
 }
 part(head,rod(.115,.19),paint,0,0,.14).rotation.x=PI/2;
 part(head,rod(.066,.02),brass,0,0,.24).rotation.x=PI/2;
 const shade=surface(stand,2.1,1.6,soft,0x000000,1);
 shade.rotation.x=-PI/2;shade.position.y=-.011;
 part(stand,rod(.45,.025),steel,0,.027,0);
 for(const y of [.23,.27,.68,.72,.76,1.08])part(stand,rod(.073,.021),brass,0,y,0);
 const core=part(head,new T.SphereGeometry(.09,24,16),brass,0,0,.24);
 core.scale.z=.35;
 const bounce=new T.PointLight(0xffc880,.85,3);
 bounce.position.set(-.7,1.9,1.1);stand.add(bounce);
 return t=>{blades.rotation.z=-t*6.8;head.rotation.y=.62*sin(.73*t);};
}
// A work light suspended from a beam. Cable, socket, filament, wire guard
// and light source share one pivot. Period follows the suspension length.
function hangingLight(world,soft){
 const pivot=mount(world,new T.Group(),639,203,2.7),length=2.32;
 const cage=new T.Group();pivot.add(cage);cage.position.y=-length;
 const dark=metal(0x302b25),copper=metal(0x946035,.24);
 part(pivot,new T.CylinderGeometry(.009,.009,length,10),dark,0,-length/2,0);
 part(cage,new T.CylinderGeometry(.055,.078,.18,18),dark,0,.01,0);
 part(cage,new T.CylinderGeometry(.072,.11,.08,18),copper,0,-.078,0);
 part(cage,new T.SphereGeometry(.076,24,16),new T.MeshBasicMaterial({color:0xfff3c4}),0,-.207,0).scale.y=1.38;
 for(const y of [-.118,-.27,-.364]){
  part(cage,new T.TorusGeometry(.117,.006,6,24),copper,0,y,0).rotation.x=PI/2;
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  part(cage,new T.CylinderGeometry(.004,.004,.25,6),dark,.117*sin(a),-.24,.117*cos(a));
 }
 const bloom=surface(cage,.93,.93,soft,0xff902e,.66,true);bloom.position.set(0,-.21,.13);
 const lamp=new T.PointLight(0xffa459,.6,1.3);lamp.position.y=-.21;cage.add(lamp);
 const pool=mount(world,surface(world,2.35,.49,soft,0xff994c,.29,true),635,572,3.8);
 return t=>{
  pivot.rotation.z=.079*sin(t*Math.sqrt(9.81/length))+.012*sin(t*3);
  pool.position.x=-2.96+.2*sin(t*2.06);
  bloom.material.opacity=.61+.04*sin(t*5.7);
 };
}
function shower(world){
 // Keep each rivulet in the transparent area of a single pane. The window
 // occupies only a fraction of the environment so update a small UV patch.
 const pane=canvas(540,230),c=pane.getContext('2d'),tex=map(pane);
 attached(world,tex,125,230,540,230);
 const drops=[];
 for(const [columns,rows] of [
  [[322,352,384,414,443,469,492],[257,285,323,363,402,437]],
  [[149,164,183,204,222,240],[302,322,345,361]],
  [[523,538,556,575,591,607,618],[300,342,373,405]]
 ]){
  for(let i=1;i<columns.length;i++)for(let j=1;j<rows.length;j++){
   const x=columns[i-1]+3,y=rows[j-1]+5;
   if((y>364&&x<440)||(x<241&&y>326)||(x>521&&y>374))continue;
   for(let n=0;n<4;n++)drops.push([x-125+Math.random()*(columns[i]-x-3),y-230,rows[j]-y-4,Math.random(),2+Math.random()*8]);
  }
 }
 let last=-1;
 return t=>{
  if(t-last<.07)return;last=t;c.clearRect(0,0,540,230);
  for(const [x,y,h,r,speed] of drops){
   const f=(t/speed+r)%1,slip=Math.max(0,(f-.35)/.65),v=y+h*slip**2;
   c.fillStyle='rgba(190,230,255,'+(.5*sin(f*PI))+')';
   c.beginPath();c.ellipse(x,v,.62,1.04,0,0,turn);c.fill();c.fillStyle='#b9defc25';c.fillRect(x,Math.max(y,v-7),.6,Math.min(v-y,7));
  }
  tex.needsUpdate=true;
 };
}
function cutout(sheet,x,y,width,height){
 const art=Object.assign(document.createElement('canvas'),{width,height});
 art.getContext('2d').drawImage(sheet,x,y,width,height,0,0,width,height);
 return art;
}
export async function makeWorld(){
 const world=new T.Scene(),soft=grad(),jobs=[],targets=[];
 const originals=new Map();
 const [tv,extra,sheet,gear,texture]=await Promise.all([clueSheet('tv'),clueSheet('extra'),loadProps(),gearAtlas(),new T.TextureLoader().loadAsync(new URL('./art/workshop.webp',import.meta.url).href)]);
 texture.colorSpace=T.SRGBColorSpace;
 const blockers=buildSpace(world,texture,gear,soft);
 const env=texture.clone();env.mapping=T.EquirectangularReflectionMapping;world.environment=env;world.environmentIntensity=.58;
 world.add(new T.HemisphereLight(0xffebcc,0x815e48,.5));
 const key=new T.DirectionalLight(0xffcc88,3.8);key.position.set(1,3,-2);world.add(key);
 const rim=new T.DirectionalLight(0x85cbfc,2);rim.position.set(-5,1,0);world.add(rim);
 jobs.push(ventilator(world,soft),hangingLight(world,soft),shower(world));
 // [probe x, bottom y, horizontal width in probe pixels, range].
 const placement={
  delorean:[886,555,293,3.6],bb8:[604,457,34,4.34],ball:[1026,564,25,3.18],
  lights:[1550,318,80,5.65],police:[95,498,54,7.65],tri:[1588,459,35,5],
  portal:[267,578,83,3.05],mask:[455,470,72,4.12],pipboy:[550,461,33,4.55],
  scooby:[194,366,45,4.54],pick:[1364,423,33,5.25],minion:[526,419,37,4.58],
  walle:[1201,428,42,4.57],donut:[1281,457,32,4.33],ring:[1471,453,21,4.51],
  amber:[1504,405,26,4.72],pills:[1388,456,36,4.45]
 };
 for(const id of Object.keys(SCENES[0].placements)){
  const [u,v,span,d]=placement[id];
  const source=id==='mask'?cutout(extra,...frames3d.mask):
   id==='walle'?cutout(tv,...frames3d.walle):paintProp(id,sheet);
  originals.set(id,source);
  const art=lightProp(source,id),ctx=art.getContext('2d');
  const W=2*d*Math.tan(span*unit/2),H=W*art.height/art.width;
  const anchor=mount(world,new T.Group(),u,v,d);
  const node=surface(anchor,W,H,map(art));node.position.y=H/2;
  node.material.alphaTest=.09;node.material.depthWrite=true;node.renderOrder=1;
  if(id==='ball')sphereRelief(node,W);
  node.userData={id,alpha:ctx.getImageData(0,0,art.width,art.height),u,v};targets.push(node);
  if(id==='police')node.material.color.setHex(0xbab6b1);
  const wall=['lights','tri','pick'].includes(id);
  const cast=surface(anchor,W*1.32,wall?H*1.2:W*.56,castTexture(art,wall),0x0c0602,wall?.72:.58);
  cast.position.set(W*(wall?.04:-.08),wall?H*.44:W*.08,-.035);
  if(id==='delorean'){
   cast.position.set(0,.086,-.035);cast.scale.y=.35;cast.rotation.z=.066;
  }
  const shadow=surface(anchor,W*1.5,wall?H*1.5:W*(id==='delorean'?.22:.35),soft,0x050200,.98);
  shadow.position.set(0,wall?H*.44:.005,-.015);
  if(id==='delorean'||id==='portal'){
   const reflected=surface(anchor,W,H,map(art),0xd6ac87,.17);
   reflected.scale.y=-.45;reflected.position.set(0,-H*.225,-.022);
   reflected.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\ndiffuseColor.a *= pow(1.0-vMapUv.y,3.0);');
   };
  }
  if(id==='delorean'){
   shadow.scale.set(1.09,1.35,1);
   shadow.rotation.z=.067;shadow.position.y=.125;
   // Seat each tyre individually on the sloping line of the axles.
   for(const [a,b] of [[-.32,.037],[-.076,.003],[.374,.055]]){
    const rubber=surface(anchor,W*.365,W*.062,soft,0x020100,1);
    rubber.position.set(a*W,b*W-.008,-.006);
   }
   for(const [a,b] of [[-.46,.118],[-.303,.091]]){
    const flash=surface(anchor,W*.17,W*.095,soft,0xff9637,.4,true);
    flash.position.set(W*a,W*b,.018);flash.renderOrder=2;
    const pool=surface(anchor,W*.31,W*.16,soft,0xfa7a22,.32,true);
    pool.position.set(W*a,-.09,.035);pool.renderOrder=2;
    jobs.push(t=>{const pulse=Math.max(0,Math.sin(t*4.4))**3;
     flash.material.opacity=.13+.63*pulse;pool.material.opacity=.04+pulse*.22;});
   }
   const under=surface(anchor,W*1.19,W*.125,soft,0x040100,1);under.position.set(-.04,.105,-.01);under.rotation.z=.068;
  }
  if(!wall&&id!=='delorean'){
   const contact=surface(anchor,W*1.25,W*.16,soft,0x060300,.98);
   contact.position.set(0,.01,-.005);
  }
  if(id==='pipboy'||id==='police'){
   const terminal=id==='pipboy';
   const lamp=surface(anchor,W*.54,W*.49,soft,terminal?0x87ff40:0xffaf55,.3,true);
   lamp.position.set(terminal?W*.194:W*.044,H*.65,.015);
   lamp.renderOrder=2;
   jobs.push(t=>{lamp.material.opacity=terminal?.16+.1*sin(t*4.3):.18+.08*sin(t*2.7)});
  }
  if(id==='portal'||id==='lights'){
   // Coordinates in the new device cutouts, relative to their top left.
   const lights=id==='portal'?[[183,210,0x008cff],[397,210,0xff650b]]:
    [[82,77,0xff2a00],[163,82,0x42caff],[244,89,0xffb51b],[307,95,0xff4630],[383,90,0x43faff],[455,81,0x00fff2],[526,75,0xffaf12],
     [76,173,0x66e4ff],[158,182,0xff3021],[242,185,0x32d4ff],[311,179,0xffc15b],[378,178,0xaaff66],[447,173,0xff2222],[521,175,0xffee62],
     [70,274,0xffbf22],[165,280,0x64ff30],[251,282,0xff2727],[351,280,0xffac20],[407,270,0x6fff93],[464,274,0xffbb33],[537,274,0xff3261]];
   lights.forEach(([a,b,col],i)=>{
    const portal=id==='portal',light=surface(anchor,W*(portal?.42:.15),H*(portal?1.04:.22),soft,col,1,true);
    light.position.set((a/art.width-.5)*W,(1-b/art.height)*H,.018);light.renderOrder=2;
    if(portal){
     const glow=surface(anchor,W*.76,W*.18,soft,col,.46,true);
     glow.position.set(light.position.x,-.012,.025);
     jobs.push(t=>{glow.material.opacity=.32+.12*sin(4*t+i)});
    }
    jobs.push(t=>{light.material.opacity=portal?.38+.17*sin(4*t+i):.08+.91*Math.max(0,cos(i*.95-t*3))**4;});
   });
  }
 }
 // Warm practical bulbs.
 for(const [u,v] of [[891,260],[272,298],[65,272],[1715,272],[420,396]]){
  const light=mount(world,surface(world,2.4,2.4,soft,0xff9a41,.28,true),u,v,7);
  jobs.push(t=>{light.material.opacity=.24+.035*sin(8*t+u)+.019*sin(t*16);});
 }
 const points=new Float32Array(400*3);
 for(let i=0;i<points.length;i++)points[i]=(Math.random()-.5)*9;
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.BufferAttribute(points,3));
 const motes=new T.Points(dust,new T.PointsMaterial({color:0xffe0b0,map:soft,size:.016,transparent:true,opacity:.3,depthWrite:false}));
 world.add(motes);jobs.push(t=>{motes.position.x=.08*sin(t*.23);motes.position.y=.11*sin(t*.32)});
 return {world,targets,blockers,detail:id=>detailView(originals.get(id)),animate(t){for(const job of jobs)job(t)}};
}
