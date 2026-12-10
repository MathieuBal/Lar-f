
import {REFERENCES} from './references.mjs?v=dossiers-policiers-3';
export const KEY='labz:garage-des-mondes:v1';
export function normalize(value){
 return String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
}
function editAtMostOne(a,b){
 if(a===b)return true;
 if(Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 if(a.length===b.length){
  if(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))return true;
  return a.slice(i+1)===b.slice(i+1);
 }
 const long=a.length>b.length?a:b,short=a.length>b.length?b:a;
 return long.slice(i+1)===short.slice(i);
}
export function identify(ref,guess){
 const normalized=normalize(guess);if(!normalized)return false;
 const a=normalized.replaceAll(' ','');
 return [ref.title,...ref.aliases].map(normalize).some(v=>{
  const b=v.replaceAll(' ','');
  return a===b||b.length>=7&&a.length>=6&&editAtMostOne(a,b);
 });
}
export function loadState(storage){
 try{
  const x=JSON.parse(storage?.getItem(KEY)??'{}')??{}, out={};
  for(const ref of REFERENCES){
   const rec=x[ref.id];if(!rec||typeof rec!=='object')continue;
   const status=['found','revealed'].includes(rec.status)?rec.status:'open';
   const hints=Math.max(0,Math.min(ref.hints.length,Number.isInteger(rec.hints)?rec.hints:0));
   out[ref.id]={status,hints};
  }
  return out;
 }catch{return {};}
}
export function persist(storage,state){try{storage?.setItem(KEY,JSON.stringify(state));return !!storage;}catch{return false;}}
export function getRecord(state,id){return state[id]??{status:'open',hints:0};}
export function getScore(state,refs=REFERENCES){
 const records=refs.map(ref=>getRecord(state,ref.id));
 return {found:records.filter(x=>x.status==='found').length,revealed:records.filter(x=>x.status==='revealed').length,total:refs.length};
}
export function transition(state,ref,action,value){
 const current=getRecord(state,ref.id);
 if(current.status!=='open')return {state,outcome:'closed'};
 let next=current,outcome;
 if(action==='guess'){if(!normalize(value))return {state,outcome:'empty'};if(!identify(ref,value))return {state,outcome:'wrong'};next={...current,status:'found'};outcome='found';}
 else if(action==='hint'){if(current.hints>=ref.hints.length)return {state,outcome:'no-more-hints'};next={...current,hints:current.hints+1};outcome='hint';}
 else if(action==='reveal'){if(current.hints<ref.hints.length)return {state,outcome:'confirm-hints'};next={...current,status:'revealed'};outcome='revealed';}
 else return {state,outcome:'unknown'};
 return {state:{...state,[ref.id]:next},outcome};
}

