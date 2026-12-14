// The garage master already contains five transparent objects. Decode them once,
// keeping the original SVG as a complete fallback on slow or offline loads.
export const sprites=['walle','scooby','pipboy','bb8','minion'];
let parts,loading;
export function garageParts(){
 if(!loading)loading=fetch(new URL('./art/garage-expanded.svg',import.meta.url))
 .then(response=>response.text()).then(async text=>{
  const svg=new DOMParser().parseFromString(text,'image/svg+xml');
  const nodes=[...svg.querySelectorAll('image')];
  if(nodes.length!==sprites.length+1)throw Error('Missing garage layers');
  const entries=await Promise.all(nodes.map(async (node,i)=>{
   const image=new Image(),src=node.getAttribute('href');
   if(!/^data:image\/(png|webp);base64,/.test(src))throw Error('Unexpected image source');
   image.src=src;await image.decode();
   const [x,y,w,h]=['x','y','width','height'].map(k=>Number(node.getAttribute(k)));
   const scale=Math.min(w/image.width,h/image.height);
   const width=image.width*scale,height=image.height*scale;
   return [sprites[i-1]||'room',{image,x:x+(w-width)/2,y:y+h-height,width,height}];
  }));
  parts=Object.fromEntries(entries);return parts;
 }).catch(()=>{loading=null;return null;});
 return loading;
}
// Silhouette paths use the original 1200 x 800 design space.
export const outlines={
 lights:'M114 64 L330 64 331 191 113 191Z',
 police:'M126 352 L129 344 136 342 136 251 131 250 131 237 138 235 138 230 164 230 166 225 166 216 163 215 174 207 184 215 181 216 182 229 202 230 217 239 217 255 212 254 212 341 218 349 215 352Z',
 delorean:'M200 599 L207 592 212 570 239 560 271 551 387 537 Q430 512 467 499 L453 456 445 453 386 450 389 438 376 437 387 417 449 408 458 393 467 392 463 404 539 398 556 411 546 415 548 422 523 442 536 489 570 492 596 453 610 447 630 432 661 422 659 405 668 405 676 420 Q732 417 748 424 L748 430 742 428 740 436 690 449 667 490 704 497 821 526 834 532 850 552 850 566 856 571 847 602 813 622 Q801 685 741 667 L724 648 490 664 Q475 701 421 694 Q397 690 387 666 L324 672 Q282 677 267 657 L225 646 226 625 202 619Z',
 amber:'M826 296 Q821 283 831 272 L846 250 867 240 894 248 916 261 926 276 925 294 913 315 900 321 844 319 832 314Z',
 donut:'M702 344 C702 317 778 309 783 344 Q786 374 746 375 Q701 375 702 344Z M731 338 Q742 346 755 338 Q744 329 731 338Z',
 pick:'M997 130 L1074 100 1079 115 1093 110 1107 165 1095 169 1086 148 1074 154 1070 165 1059 170 1060 182 1047 187 1048 198 1037 203 1036 213 1024 219 1012 225 998 234 986 241 982 229 997 221 993 211 1006 206 1004 195 1016 190 1012 179 1025 174 1022 163 1036 157 1033 147 1052 137 1047 123 1002 144Z',
 portal:'M957 441 L979 431 1013 430 1013 552 1029 552 1026 500 1047 494 1093 497 1095 547 1084 553 1096 554 1100 451 1117 431 1134 433 1158 463 1158 567 1144 585 1140 612 1072 622 1033 620 965 606 947 584 946 551 954 537Z',
 pills:'M911 388 Q909 381 916 381 L934 379 Q944 380 938 390 L917 392 Q912 392 911 388Z M959 382 Q960 378 965 379 L982 382 Q989 385 984 392 L963 390 Q957 389 959 382Z',
 ring:'M914 651 C917 631 1007 632 1015 653 L1018 672 C1017 698 914 696 912 665Z M922 651 C925 667 1006 667 1008 652 C1001 637 928 638 922 651Z',
 ball:'M92 674 A47 48 0 1 1 186 674 A47 48 0 1 1 92 674Z',
 mask:'M464 272 Q463 259 477 257 L472 253 472 244 478 244 Q484 211 507 213 Q531 213 536 243 L541 244 541 253 535 256 Q556 257 549 277 Q542 294 526 285 L515 288 498 287 486 286 Q469 293 464 272Z',
 tri:'M1045 294 Q1075 286 1092 272 Q1111 287 1138 294 L1134 336 Q1127 368 1092 389 Q1059 370 1049 337Z'
};
import {silhouettes} from './silhouettes.mjs';
function bounds(path){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',path);
 svg.style.cssText='position:fixed;visibility:hidden';svg.append(p);document.body.append(svg);
 const box=p.getBBox();svg.remove();return box;
}
export function pieces(scene){
 const paths=scene.id==='garage'?outlines:silhouettes[scene.id];
 const group=[];
 for(const id of Object.keys(scene.placements)){
  const sprite=scene.id==='garage'&&parts?.[id];
  const d=paths?.[id];if(!sprite&&!d)continue;
  const {x,y,width:w,height:h}=sprite||bounds(d);
  group.push({id,path:d&&new Path2D(d),sprite,x,y,w,h,depth:Math.pow((y+h)/800,1.7)});
 }
 return group.sort((a,b)=>a.depth-b.depth);
}
export function room(scene,photo){
 return scene.id==='garage'&&parts?parts.room.image:photo;
}
export function drawPiece(c,src,item){
 const {sprite,path,x,y,w,h}=item;
 if(sprite)c.drawImage(sprite.image,x,y,w,h);
 else {
  c.save();c.clip(path,'evenodd');
  c.drawImage(src,0,0,1200,800);c.restore();
 }
}
export function isolatedDetail(scene,id,image){
 const d=scene.id==='garage'?outlines[id]:silhouettes[scene.id]?.[id];
 const sprite=scene.id==='garage'&&parts?.[id];if(!sprite&&!d)return null;
 const {x,y,width:w,height:h}=sprite||bounds(d);
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 const wrap=document.createElement('div');wrap.className='photo-detail isolated';
 const margin=Math.max(w,h)*.08,width=w+2*margin,height=h+2*margin;
 const scale=Math.min(5,850/Math.max(width,height));
 canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
 c.scale(scale,scale);c.translate(margin-x,margin-y);
 drawPiece(c,room(scene,image),{sprite,path:d&&new Path2D(d),x,y,w,h});
 wrap.style.aspectRatio=width+'/'+height;wrap.style.setProperty('--crop-ratio',width/height);
 wrap.append(canvas);return wrap;
}
