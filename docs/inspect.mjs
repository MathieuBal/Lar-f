// One shared renderer. Build a shallow relief from the silhouette proportions
// on first interaction. A single view cannot supply the reverse of a prop.
function renderer(){
 const view=document.createElement('canvas'),gl=view.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function attach(type,code){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 point;
 uniform vec2 angle, extent;
 out vec2 uv;
 out vec3 world;
 void main(){
  uv=point.xy;
  vec3 p=vec3((uv-.5)*extent,point.z);
  vec2 s=sin(angle),c=cos(angle);
  p.xz=mat2(c.x,-s.x,s.x,c.x)*p.xz;
  p.yz=mat2(c.y,-s.y,s.y,c.y)*p.yz;
  world=p;
  gl_Position=vec4(p.xy*vec2(2.,-2.)/extent,-p.z,1.-p.z*.27);
 }`);
 attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 uv;
 in vec3 world;
 uniform sampler2D photo;
 uniform vec2 angle;
 out vec4 color;
 void main(){
  vec4 pixel=texture(photo,uv);
  vec3 n=normalize(cross(dFdy(world),dFdx(world)));
  vec3 light=normalize(vec3(-.6,-.6,1.));
  float amount=min(1.,length(angle)*3.);
  float spec=pow(max(0.,dot(n,normalize(vec3(-.4,-.23,1.)))),25.);
  float brightness=clamp(dot(n,light)-.75,-.55,.22);
  color=vec4(pixel.rgb*(1.+brightness*amount*.55)+spec*.115*amount,pixel.a);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 const angle=gl.getUniformLocation(program,'angle'),extent=gl.getUniformLocation(program,'extent');
 const n=96,stride=n+1,indices=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*stride+x;indices.push(i,i+1,i+stride,i+1,i+stride+1,i+stride);
 }
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 function load(source,id){
  const {width:w,height:h}=source,long=Math.max(w,h);
  view.width=w;view.height=h;gl.viewport(0,0,w,h);gl.uniform2f(extent,w/long,h/long);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  const dx=w/long,dy=h/long;
  const vertices=[];
  const flat=['lights','xfiles','treasure','tetris','pac','invaders','zodiacfilm','gothampress','broadcliffs','billboards','rail'].includes(id);
  const ball=['dragonball','ball','castaway','mario','iceage','pennywise'].includes(id);
  for(let i=0;i<stride*stride;i++){
   const u=i%stride/n,v=Math.floor(i/stride)/n;
   const a=2*u-1,b=2*v-1;
   let z=.068*Math.min(dx,dy)*(1-a*a)*(1-b*b);
   if(flat)z=0;
   if(ball)z=.19*Math.sqrt(Math.max(0,1-a*a-b*b));
   if(id==='delorean')z=.046*(1-u)*(.5+v);
   vertices.push(u,v,z);
  }
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STREAM_DRAW);
 }
 function draw(x,y){
  gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(angle,x,y);
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
 }
 return {view,load,draw};
}
export function inspectorControls(stage){
 let item,source,model,origin,active=false,frame=0,x=0,y=0,id;
 const hint=document.createElement('span');hint.className='turn-hint';hint.textContent='↔  Glisse pour incliner';
 stage.tabIndex=0;stage.setAttribute('aria-label','Incliner l’objet en glissant ou avec les flèches. Échap ferme la vue.');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=n=>Math.min(1,Math.max(-1,n));
 function pose(a,b){
  x=clamp(a);y=clamp(b);hint.hidden=true;
  if(!active&&source){
   try{
    if(model===undefined)model=renderer();
    if(model){model.load(source,id);item.append(model.view);source.hidden=true;active=true;}
   }catch{model=null;}
  }
  if(active)model.draw(x*.36,y*.29);
  else item.style.transform='perspective(720px) rotateY('+20*x+'deg) rotateX('+(-15*y)+'deg)';
  stage.style.setProperty('--beam',(50-x*33)+'% '+(50-y*33)+'%');
 }
 function reset(){
  cancelAnimationFrame(frame);origin=null;
  if(active){model.view.remove();source.hidden=false;active=false;}
  if(item)item.style.transform='';
  x=y=0;stage.style.removeProperty('--beam');hint.hidden=false;
 }
 function settle(){
  origin=null;cancelAnimationFrame(frame);
  if(reduced.matches||!item.isConnected){reset();return;}
  const start=performance.now(),a=x,b=y;
  function relax(now){
   const f=Math.max(0,1-(now-start)/280);
   if(!f){reset();return;}
   pose(a*f*f,b*f*f);frame=requestAnimationFrame(relax);
  }
  frame=requestAnimationFrame(relax);
 }
 stage.onpointerdown=e=>{
  if(origin||e.button!==0)return;
  cancelAnimationFrame(frame);origin={id:e.pointerId,x:e.clientX,y:e.clientY,a:x,b:y};
  stage.setPointerCapture(e.pointerId);
 };
 stage.onpointermove=e=>{
  if(origin?.id!==e.pointerId)return;
  pose(origin.a+(e.clientX-origin.x)/112,origin.b+(e.clientY-origin.y)/85);
 };
 stage.onlostpointercapture=e=>{if(origin?.id===e.pointerId)settle()};
 stage.onkeydown=e=>{
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
  if(!dir)return;e.preventDefault();cancelAnimationFrame(frame);pose(x+dir[0]*.25,y+dir[1]*.25);
 };
 stage.onkeyup=e=>{if(e.key.startsWith('Arrow'))settle()};
 stage.closest('dialog').addEventListener('close',reset);
 return (node,key)=>{
  reset();id=key;item=node;source=node.querySelector('canvas');stage.replaceChildren(item,hint);
 };
}
