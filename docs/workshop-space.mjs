import * as T from './vendor/three.mjs';

const unit=Math.PI/887;
// Project points from the workshop photograph back onto room surfaces.
// The horizontal origin is the centre of the shutter. Y=0 is eye level.
export function onRay(u,v,range){
 const angle=(u-887)*unit;
 return [range*Math.sin(angle),range*Math.tan((443.5-v)*unit),-range*Math.cos(angle)];
}
export function grid(left,top,w,h,cols,rows,point){
 const mesh=new T.PlaneGeometry(1,1,cols,rows);
 const {position,uv}=mesh.attributes;
 for(let i=0;i<position.count;i++){
  const u=left+uv.getX(i)*w,v=top+(1-uv.getY(i))*h;
  position.setXYZ(i,...point(u,v));
 }
 return mesh;
}
export function shell(world,texture){
 const walls=grid(0,0,1774,887,240,126,(u,v)=>{
  const a=(u-887)*unit,b=(443.5-v)*unit;
  // The door is recessed behind the storage bays at the back.
  const extent=Math.cos(a)>0?6.2:10;
  const r=Math.min(5.5/Math.abs(Math.sin(a)),extent/Math.abs(Math.cos(a)),
   (b>0?3.2:1.55)/Math.abs(Math.tan(b)));
  return onRay(u,v,r);
 });
 const backdrop=new T.Mesh(walls,new T.MeshBasicMaterial({map:texture,depthWrite:false,side:T.DoubleSide}));
 // Feather the longitude join through the rear doorway and its reflection.
 backdrop.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
   #include <map_fragment>
   float seam = min(vMapUv.x, 1.-vMapUv.x);
   if (seam < .004) {
    vec3 other = texture2D(map,vec2(1.-vMapUv.x,vMapUv.y)).rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb,other,.5*(1.-smoothstep(0.,.004,seam)));
   }
  `);
 };
 backdrop.renderOrder=-10;world.add(backdrop);
 world.userData.panorama=backdrop;
 return backdrop;
}

// Copy the actual triangles supporting a patch. Interpolating their UVs gives
// exactly the same projection at every neck position, even across wall corners.
export function attached(world,texture,x,y,w,h,source=world.userData.panorama){
 const geo=source.geometry,{position,uv}=geo.attributes;
 const [left,top,width,height]=source.userData.region??[0,0,1774,887];
 const coords=[],pixels=[],tri=[[0,0,0],[0,0,0],[0,0,0]];
 for(let i=0;i<geo.index.count;i+=3){
  for(let j=0;j<3;j++){
   const k=geo.index.getX(i+j);
   tri[j][0]=k;tri[j][1]=(left+uv.getX(k)*width-x)/w;tri[j][2]=1-(top+(1-uv.getY(k))*height-y)/h;
  }
  if([1,2].some(a=>tri.every(p=>p[a]<0)||tri.every(p=>p[a]>1)))continue;
  for(const [k,u,v] of tri){
   coords.push(position.getX(k),position.getY(k),position.getZ(k));pixels.push(u,v);
  }
 }
 const part=new T.BufferGeometry();
 part.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 part.setAttribute('uv',new T.Float32BufferAttribute(pixels,2));
 const mat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   if(any(lessThan(vMapUv,vec2(0.)))||any(greaterThan(vMapUv,vec2(1.)))) discard;
   #include <map_fragment>
  `);
 };
 const patch=new T.Mesh(part,mat);patch.renderOrder=-9;world.add(patch);
 return patch;
}

// Each cutout writes depth. The picking ray tests the same alpha as the
// renderer, so a tool or a shelf hides both the clue and its hit surface.
function obstacle(world,blockers,geometry,c){
 const texture=new T.CanvasTexture(c.canvas);texture.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture,alphaTest:.47,side:T.DoubleSide}));
 mesh.userData.alpha=c.getImageData(0,0,c.canvas.width,c.canvas.height);
 world.add(mesh);blockers.push(mesh);return mesh;
}
export function section(world,blockers,image,range,vertices){
 const xs=vertices.map(p=>p[0]),ys=vertices.map(p=>p[1]);
 const x=Math.min(...xs),y=Math.min(...ys),width=Math.max(...xs)-x,height=Math.max(...ys)-y;
 const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
 c.translate(-x,-y);c.beginPath();
 for(const p of vertices)c.lineTo(...p);
 c.closePath();c.clip();c.drawImage(image,0,0,1774,887);
 const geo=grid(x,y,width,height,Math.ceil(width/7),Math.ceil(height/8),(u,v)=>onRay(u,v,range));
 const piece=obstacle(world,blockers,geo,c);piece.userData.region=[x,y,width,height];return piece;
}

export async function gearAtlas(){
 const image=new Image();image.src=new URL('./art/workshop-gear.webp',import.meta.url).href;
 await image.decode();return image;
}

export function buildSpace(world,texture,gear,soft){
 shell(world,texture);
 const blockers=[];
 const cut=(r,poly)=>section(world,blockers,texture.image,r,poly);
 // Uprights, lip and stock of the left shelving bay in front of the alcove.
 cut(4.5,[[112,386],[146,377],[146,369],[243,358],[269,366],[269,544],[249,562],[114,520]]);
 cut(4.19,[[319,473],[476,464],[650,453],[650,462],[476,475],[319,484]]);
 cut(4.24,[[339,460],[339,441],[333,439],[337,424],[348,423],[352,432],[385,432],[391,423],[401,423],[406,445],[401,456],[388,457],[390,464],[339,466]]);
 cut(4.2,[[444,437],[457,435],[461,442],[493,441],[493,462],[444,463]]);
 cut(4.12,[[1220,457],[1261,457],[1324,461],[1462,461],[1564,454],[1564,463],[1463,472],[1323,472],[1220,466]]);
 cut(4.14,[[1234,437],[1250,437],[1253,426],[1265,426],[1270,439],[1264,442],[1260,453],[1270,455],[1269,459],[1234,458]]);
 cut(4.16,[[1482,405],[1529,405],[1529,448],[1481,449]]);
 cut(4.62,[[1659,387],[1704,365],[1731,377],[1741,477],[1684,506],[1659,506]]);

 // Distinct near objects in metres, separated from both the fixtures and
 // the car. Their bottoms are anchored to the floor or work surface.
 function stock(frame,u,v,span,range,tint,lean=0){
  const [x,y,width,height]=frame;
  const c=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
  c.drawImage(gear,x,y,width,height,0,0,width,height);
  const w=2*range*Math.tan(span*unit/2),h=w*height/width;
  const mesh=obstacle(world,blockers,new T.PlaneGeometry(w,h),c);
  mesh.material.color.setHex(tint);
  mesh.position.set(...onRay(u,v,range));mesh.position.y+=h/2;
  mesh.rotation.set(0,-(u-887)*unit,lean,'YXZ');
  for(const [size,depth,opacity] of [[2.05,.55,1],[1.45,.21,1]]){
   const shade=new T.Mesh(new T.PlaneGeometry(w*size,w*depth),
    new T.MeshBasicMaterial({color:0x090402,transparent:true,map:soft,depthWrite:false,opacity}));
   shade.position.set(...onRay(u,v-(frame[0]===32?12:2),range+.02));shade.rotation.copy(mesh.rotation);
   world.add(shade);
  }
 }
 stock([32,6,554,620],678,599,116,2.55,0xc0ad9c);
 stock([670,26,526,594],1087,594,96,2.61,0xbfae98);
 stock([24,661,587,587],187,594,89,2.62,0xb89c84);
 stock([630,646,618,605],1427,459,36,4.1,0xc2a68c);
 return blockers;
}
