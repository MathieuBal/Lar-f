import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {REFERENCES} from '../docs/references.mjs';
import {SIZE,SCENES,focusRect} from '../docs/scene-layout.mjs';
import {KEY,normalize,identify,loadState,persist,getScore,transition} from '../docs/engine.mjs';
assert.ok(SCENES.length>=4);
assert.deepEqual(SCENES.slice(0,9).map(s=>[s.id,Object.keys(s.placements).length]),[['garage',17],['studio',16],['arcade',17],['diner',14],['museum',14],['space',14],['attic',14],['manga',14],['video',14]]);
assert.deepEqual(SCENES.slice(9,15).map(s=>[s.id,Object.keys(s.placements).length]),[['train',14],['fair',14],['harbor',14],['garden',14],['music',13],['winter',14]]);
assert.deepEqual(SCENES.slice(15,18).map(s=>[s.id,Object.keys(s.placements).length]),[['terror-archive',12],['terror-manor',11],['terror-games',12]]);
assert.equal(new Set(SCENES.map(s=>s.id)).size,SCENES.length);
assert.equal(new Set(SCENES.map(s=>s.image)).size,SCENES.length);
const keys=SCENES.flatMap(s=>Object.keys(s.placements));
assert.deepEqual([...new Set(keys)].sort(),REFERENCES.map(x=>x.id).sort());
for(const scene of SCENES){
 assert.ok(existsSync('./docs/'+scene.image.replace(/^\.\//,'')),scene.id);
 const areas=Object.entries(scene.placements);
 assert.ok(areas.length>=(scene.theme?8:12),scene.id);
 for(const [id,p] of areas){
  for(const [x,y,w,h] of [p,focusRect(p)])assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=SIZE.width&&y+h<=SIZE.height,id);
  const [x,y,w,h]=p;
  for(const [other,[a,b,c,d]] of areas){
   if(other===id)continue;
   assert.ok(!(a<=x+w/2&&a+c>=x+w/2&&b<=y+h/2&&b+d>=y+h/2),id+' centre masqué par '+other);
  }
 }
}
for(const ref of REFERENCES){
 for(const title of [ref.title,...ref.aliases]){
  assert.ok(identify(ref,title));assert.ok(identify(ref,' '+title.toUpperCase()+' ! '));
  for(const other of REFERENCES.filter(o=>o!==ref)){
   const related=[['bb8','vader'],['nuka','pipboy'],['hallows','snitch']].some(group=>group.includes(ref.id)&&group.includes(other.id));
   if(!related)assert.ok(!identify(other,title),title+' -> '+other.title);
  }
 }
 assert.ok(!identify(ref,'babar'));assert.ok(!identify(ref,''));
}
assert.ok(identify(REFERENCES[0],'back to the futur'));
assert.ok(!identify(REFERENCES[0],'voiture'));assert.equal(normalize(' Pokémon ! '),'pokemon');
const mem=new Map(),api={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
api.setItem(KEY,JSON.stringify({delorean:{status:'found',hints:0},unlisted:{status:'found',hints:2}}));
let state=loadState(api);assert.deepEqual(state,{delorean:{status:'found',hints:0}});
assert.equal(getScore(state).found,1);
let x=transition(state,REFERENCES[1],'guess','aucune idée');assert.equal(x.outcome,'wrong');assert.equal(x.state,state);
assert.equal(transition(state,REFERENCES[1],'reveal').outcome,'confirm-hints');
state=transition(state,REFERENCES[1],'hint').state;state=transition(state,REFERENCES[1],'hint').state;
x=transition(state,REFERENCES[1],'reveal');assert.equal(x.outcome,'revealed');state=x.state;
assert.equal(transition(state,REFERENCES[1],'guess',REFERENCES[1].title).outcome,'closed');
let solved={};
for(const ref of REFERENCES){const t=transition(solved,ref,'guess',ref.title);assert.equal(t.outcome,'found');solved=t.state;}
persist(api,solved);assert.deepEqual(loadState(api),solved);
assert.deepEqual(getScore(solved),{found:REFERENCES.length,revealed:0,total:REFERENCES.length});
for(const scene of SCENES){const refs=REFERENCES.filter(x=>Object.hasOwn(scene.placements,x.id));assert.equal(getScore(solved,refs).found,refs.length);}
console.log(SCENES.map(s=>s.title+' : '+Object.keys(s.placements).length).join(' · ')+' · cibles, solutions et sauvegarde OK');
const {cues}=await import('../docs/atmosphere.mjs');
assert.deepEqual(Object.keys(cues).sort(),SCENES.map(s=>s.id).sort());
for(const scene of Object.values(cues)){
 for(const effect of ['rain','snow','scan','stars','bubbles']){
  for(const area of scene[effect]||[])assert.ok(Array.isArray(area)&&area.length===4&&area.every(Number.isFinite));
 }
}

import {silhouettes} from '../docs/silhouettes.mjs';
import {sprites,outlines} from '../docs/objects.mjs';
import {windows} from '../docs/glass.mjs';
for(const scene of SCENES){
 const ids=scene.id==='garage'?[...sprites,...Object.keys(outlines)]:Object.keys(silhouettes[scene.id]);
 assert.deepEqual(ids.sort(),Object.keys(scene.placements).sort(),scene.id);
 for(const points of windows[scene.id]||[]){
  assert.ok(points.length>=6&&points.length%2===0);
  assert.ok(points.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=(i%2?800:1200)),scene.id);
 }
}
