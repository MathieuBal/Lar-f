import * as T from './vendor/three.mjs';
import {drawPiece} from './objects.mjs';

// Tight individual UV rectangles. Some props extend across the nominal thirds.
const frames={
 police:[64,0,281,421],scooby:[412,46,418,336],pipboy:[858,48,386,366],
 mask:[4,423,401,414],amber:[426,442,367,369],donut:[813,455,441,347],
 ring:[23,838,350,413],pills:[380,895,455,326],tri:[848,818,384,433]
};
export async function loadProps(){
 const sheet=new Image();
 sheet.src=new URL('./art/workshop-props.webp',import.meta.url).href;
 await sheet.decode();
 return sheet;
}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

function badge(ctx){
 ctx.save();ctx.translate(70,305);ctx.rotate(-.16);
 ctx.fillStyle='#beaa79';ctx.fillRect(-57,-29,151,97);
 ctx.fillStyle='#285b46';ctx.fillRect(-52,-24,141,87);
 ctx.fillStyle='#e3d497';ctx.font='bold 17px monospace';ctx.fillText('CENTRALE',-42,0);
 ctx.fillStyle='#e3bb50';ctx.font='40px sans-serif';ctx.fillText('☢',-42,44);
 for(let i=0;i<18;i++)ctx.fillRect(4+i*4,15,1+i%3,28);
 ctx.restore();
}

export function paintProp(item,sheet,room){
 const {id,x,y,w,h}=item,frame=frames[id];
 if(frame){
  const [u,v,width,height]=frame;
  const art=canvas(width,height),ctx=art.getContext('2d');
  if(id==='donut')badge(ctx);
  ctx.drawImage(sheet,u,v,width,height,0,0,width,height);
  return art;
 }
 const art=canvas(Math.ceil(w*1.65),Math.ceil(h*1.65)),ctx=art.getContext('2d');
 ctx.scale(art.width/w,art.height/h);ctx.translate(-x,-y);
 drawPiece(ctx,room,item);
 if(item.sprite){
  const pixels=ctx.getImageData(0,0,art.width,art.height);
  let bottom=art.height-1;
  while(bottom>0){
   let count=0;
   for(let i=0;i<art.width;i++)if(pixels.data[4*(bottom*art.width+i)+3]>90)count++;
   if(count>art.width*.05)break;
   bottom--;
  }
  const fitted=canvas(art.width,bottom+1);
  fitted.getContext('2d').drawImage(art,0,0);
  return fitted;
 }
 return art;
}

export function detailView(art){
 const m=Math.ceil(Math.max(art.width,art.height)*.08);
 const out=canvas(art.width+2*m,art.height+2*m);
 out.getContext('2d').drawImage(art,m,m);
 const wrap=document.createElement('div');wrap.className='photo-detail isolated';
 wrap.style.aspectRatio=out.width+'/'+out.height;
 wrap.style.setProperty('--crop-ratio',out.width/out.height);
 wrap.append(out);return wrap;
}

// Colour the room copy, leaving the full-detail inspection texture intact.
export function lightProp(art,id){
 const {width:w,height:h}=art,out=canvas(w,h),c=out.getContext('2d');
 c.drawImage(art,0,0);
 const cold=['pipboy','mask','scooby','bb8','portal'].includes(id);
 const model=['walle','bb8','minion'].includes(id);
 c.globalCompositeOperation='source-atop';
 const g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'#ffb9530a');g.addColorStop(.52,'#2615020c');
 g.addColorStop(1,model?'#120900a1':'#0e07004d');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 const edge=c.createLinearGradient(0,0,w,h*.15);
 edge.addColorStop(0,cold?'#79caff46':'#e7cda019');
 edge.addColorStop(.37,'#442d1200');edge.addColorStop(1,model?'#19090061':'#19090020');
 c.fillStyle=edge;c.fillRect(0,0,w,h);
 return out;
}

// A soft footprint made from the prop's own silhouette. Hangings cast onto
// the panel behind them, standing objects cast away from the task lamp.
export function castTexture(art,wall){
 const out=canvas(256,192),c=out.getContext('2d');
 c.filter='blur(5px)';
 if(!wall)c.transform(1,0,-.17,-1,26,192);
 c.drawImage(art,28,16,200,160);
 const map=new T.CanvasTexture(out);map.generateMipmaps=true;
 return map;
}

export function displayBase(anchor,width,depth){
 const brass=new T.MeshStandardMaterial({color:0xa07138,metalness:.8,roughness:.36});
 const enamel=new T.MeshStandardMaterial({color:0x282522,metalness:.4,roughness:.44});
 for(const [a,b,r,material] of [[0,.09,.57,enamel],[.067,.014,.58,brass],[.09,.025,.52,enamel]]){
  const part=new T.Mesh(new T.CylinderGeometry(r*width,r*width,b*width,40),material);
  part.position.y=(a+b/2)*width;part.scale.z=depth;anchor.add(part);
 }
}

// A spun glass cover. Reflections follow the same workshop environment as
// the metalwork. Only the rim is bright when viewed at grazing angles.
export function cloche(anchor,w,h){
 const shape=[[.55,.09],[.55,.13],[.533,.15],[.533,h/w+.06],[.526,h/w+.14],
  [.49,h/w+.22],[.42,h/w+.3],[.30,h/w+.36],[.14,h/w+.4],[0,h/w+.41]];
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 normalView;
   varying vec3 viewDir;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    normalView=normalMatrix*normal;
    viewDir=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 normalView;
   varying vec3 viewDir;
   void main(){
    vec3 n=normalize(normalView),v=normalize(viewDir);
    vec3 r=reflect(-v,n)*mat3(viewMatrix);
    float edge=pow(1.-max(0.,dot(n,v)),3.);
    float strip=pow(max(0.,dot(normalize(r.xz),normalize(vec2(-.88,-.48)))),80.)*smoothstep(-.6,.6,r.y);
    float lamp=pow(max(0.,dot(r,normalize(vec3(.4,.8,-.4)))),54.);
    vec3 c=vec3(.11,.18,.21)*(.009+.63*edge)+vec3(.56,.82,1.)*strip*.18+vec3(1.,.64,.27)*lamp*.57;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
  blending:T.AdditiveBlending
 });
 const cover=new T.Mesh(new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(w*x,w*y)),48),glass);
 cover.renderOrder=3;anchor.add(cover);
}

export function sphereRelief(node,w){
 const geo=new T.SphereGeometry(w*.5,48,32),{position,uv}=geo.attributes;
 for(let i=0;i<position.count;i++){
  uv.setXY(i,.5+.982*position.getX(i)/w,.5+.982*position.getY(i)/w);
 }
 node.geometry.dispose();node.geometry=geo;
 node.material=new T.MeshStandardMaterial({map:node.material.map,metalness:.22,roughness:.27,envMapIntensity:1.55});
}

// Wall rack with a perforated face and four brass fasteners.
export function toolRack(anchor,w,h){
 const face=canvas(256,256),c=face.getContext('2d');
 const grad=c.createLinearGradient(0,0,45,256);
 grad.addColorStop(0,'#70513b');grad.addColorStop(1,'#291c13');
 c.fillStyle=grad;c.fillRect(0,0,256,256);
 for(let i=12;i<256;i+=16)for(let j=12;j<256;j+=16){
  c.fillStyle='#956b4a';c.fillRect(i,j+1,4,5);
  c.fillStyle='#130e0a';c.fillRect(i,j,4,5);
 }
 const texture=new T.CanvasTexture(face);texture.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.BoxGeometry(w*1.25,h*1.25,.04),new T.MeshStandardMaterial({map:texture,roughness:.7}));
 panel.position.set(0,h/2,-.057);anchor.add(panel);
 const metal=new T.MeshStandardMaterial({color:0xc5934a,metalness:.75,roughness:.35});
 for(const x of [-.54,.54])for(const y of [-.045,1.045]){
  const bolt=new T.Mesh(new T.CylinderGeometry(.021,.021,.022,6),metal);
  bolt.rotation.x=Math.PI/2;bolt.position.set(w*x,y*h,-.034);anchor.add(bolt);
 }
}
