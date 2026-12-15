import assert from 'node:assert/strict';
import * as T from '../docs/vendor/three.mjs';
import {shell,attached} from '../docs/workshop-space.mjs';

// A point on a local animation must project to exactly the same image pixel
// as its background for any camera translation, including across wall corners.
const world=new T.Scene(),wall=shell(world,new T.Texture());
const ray=new T.Raycaster();
for(const [x,y,w,h] of [[125,230,540,230],[1250,278,364,216],[1340,314,300,144],[1168,437,533,33],[751,480,280,60]]){
 const patch=attached(world,new T.Texture(),x,y,w,h);
 const pos=patch.geometry.attributes.position;
 assert.ok(pos.count>0);
 for(const offset of [-.112,0,.112]){
  const eye=new T.Vector3(offset,offset*.7,-.06);
  for(let i=0;i<pos.count;i+=Math.max(3,3*Math.floor(pos.count/60))){
   const point=new T.Vector3();
   for(let j=0;j<3;j++)point.add(new T.Vector3().fromBufferAttribute(pos,i+j));
   ray.set(eye,point.divideScalar(3).sub(eye).normalize());
   const surface=ray.intersectObject(wall)[0],effect=ray.intersectObject(patch)[0];
   assert.ok(surface.point.distanceTo(effect.point)<1e-5);
   assert.ok(Math.abs(1774*surface.uv.x-(x+w*effect.uv.x))<.001);
   assert.ok(Math.abs(887*(1-surface.uv.y)-(y+h*(1-effect.uv.y)))<.001);
  }
 }
}
console.log('Five animated surfaces aligned at three camera offsets');
