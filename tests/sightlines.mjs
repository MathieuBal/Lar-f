import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {SCENES} from '../docs/scene-layout.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const url=process.env.LAREF_URL||'http://localhost:8147/docs/';
try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.goto(url);
 for(const room of SCENES.slice(0,3)){
 const rows=await page.evaluate(async id=>{
  const T=await import('./vendor/three.mjs');
  const {makeWorld}=await (id==='arcade'?import('./arcade-world.mjs'):id==='studio'?import('./studio-world.mjs'):import('./workshop-world.mjs'));
  const {world,targets,animate}=await makeWorld();
  const solids=[];
  world.traverse(o=>{if(o.isMesh&&o.material.depthWrite)solids.push(o)});
  const ray=new T.Raycaster(),eye=new T.Vector3(),v=new T.Vector3();
  function first(hits){
   return hits.find(({object,uv})=>{
    const {alpha,id}=object.userData;
    if(!alpha)return true;
    const i=Math.floor(uv.x*alpha.width),j=Math.floor((1-uv.y)*alpha.height);
    return alpha.data[4*(j*alpha.width+i)+3]>(id?35:119);
   })?.object;
  }
  const scores=targets.map(o=>({id:o.userData.id,visible:100,hiddenBy:''}));
  for(const [turn,pitch,t] of [[0,0,0],[.64,.15,.76],[-.64,-.15,2.3],[0,-.4,4],[0,.4,5.25]]){
   animate(t);world.updateMatrixWorld(true);
   targets.forEach((obj,n)=>{
    const {id,u}=obj.userData;
    const a=(u-887)*Math.PI/887+turn;
    eye.set(.112*Math.sin(a)*Math.cos(pitch),.078*Math.sin(pitch),-.112*Math.cos(a)*Math.cos(pitch));
    const {width,height,radius}=obj.geometry.parameters;
    let count=0,seen=0;
    const occluders=new Set();
    const conflicts=new Set();
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
     v.set(i*(width||2*radius)/19,j*(height||2*radius)/19,0).applyMatrix4(obj.matrixWorld);
     ray.set(eye,v.sub(eye).normalize());
     if(!first(ray.intersectObject(obj,false)))continue;
     count++;
     const front=first(ray.intersectObjects(solids,false));
     if(front?.userData.id&&front!==obj)conflicts.add(front.userData.id);
     if(front===obj)seen++;
     else occluders.add(front?.userData.id||front?.name||'furniture');
    }
    if(conflicts.size)throw Error(id+' behind '+[...conflicts].join(','));
    const visible=count?Math.round(seen*100/count):0;
    if(visible<scores[n].visible)scores[n]={id,visible,hiddenBy:[...occluders].join(',')};
   });
  }
  return scores;
 },room.id);
 console.table(rows);
 assert.deepEqual(rows.map(row=>row.id).sort(),Object.keys(room.placements).sort());
 for(const {id,visible,hiddenBy} of rows){
  assert.ok(visible>=(id==='police'?80:90),id+' obscured by '+hiddenBy);
 }
 }
}finally{await browser.close()}
