import {panoramas,isRoom,isBoard} from './rooms.mjs?v=clues2';
import {isolatedDetail} from './objects.mjs';
import {inspectorControls} from './inspect.mjs';
import {atmosphere} from './atmosphere.mjs?v=2';

import {SCENES,SIZE,focusRect} from './scene-layout.mjs?v=dossiers-policiers-3';
import {REFERENCES} from './references.mjs?v=clues2';
import {loadState,persist,getRecord,getScore,transition} from './engine.mjs?v=clues2';
const $=id=>document.getElementById(id);
const storage=(()=>{try{return window.localStorage}catch{return null}})();
const labels={film:'Film',jeu:'Jeu vidéo',serie:'Série'};
let state=loadState(storage), current=null, from=null, dirty=false;
const savedScene=(()=>{try{return storage?.getItem('labz:garage:scene')}catch{return null}})();
const rooms=SCENES.filter(isRoom);
const picker=$('scene-picker');
let immersive=null,scene=SCENES.find(s=>s.id===savedScene&&isBoard(s))??SCENES.find(isBoard);
const refsFor=s=>REFERENCES.filter(r=>Object.hasOwn(s.placements,r.id));
function el(tag,cl,content){const node=document.createElement(tag);if(cl)node.className=cl;if(content!==undefined)node.textContent=content;return node;}
function detail(ref){
 const item=isolatedDetail(scene,ref.id,$('scene-image'));if(item)return item;
 const [x,y,w,h]=focusRect(scene.placements[ref.id]);
 const n=el('div','photo-detail'), pic=el('img');
 pic.src=scene.image;pic.alt='';pic.draggable=false;
 n.style.aspectRatio=w+'/'+h; n.style.setProperty('--crop-ratio',w/h);
 pic.style.width=SIZE.width/w*100+'%';pic.style.left=-x/w*100+'%';pic.style.top=-y/h*100+'%';
 n.append(pic);return n;
}
function openDialog(node){
 if(!node.open){node.showModal();syncNav();queueViewport();}
}
function syncNav(){
 const key=picker.open?(picker.dataset.mode==='rooms'?'open-3d':'nav-scenes'):$('ledger').open?'nav-ledger':'nav-explore';
 for(const id of ['nav-explore','nav-scenes','open-3d','nav-ledger']){
  if(id===key)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
 }
}
const inspector=$('inspect'), answer=$('answer'), composer=$('guess');
const showItem=inspectorControls($('inspect-art'));
const compactInspector=window.matchMedia('(max-width:680px), (max-width:1024px) and (pointer:coarse)');
let viewportFrame=0;
function editing(on){
 if(on&&(!inspector.open||!compactInspector.matches))return;
 inspector.toggleAttribute('data-composing',on);
 $('see-object').hidden=!on;
 if(on)inspector.scrollTop=0;
 queueViewport();
}
function keepComposerVisible(){
 const row=composer.querySelector('.guess-row');
 const control=document.activeElement;
 if(!row||!(control===answer||row.contains(control)))return;
 const view=inspector.getBoundingClientRect(), box=row.getBoundingClientRect();
 const top=view.top+8, bottom=view.top+inspector.clientHeight-8;
 if(box.top<top)inspector.scrollTop+=box.top-top;
 else if(box.bottom>bottom)inspector.scrollTop+=box.bottom-bottom;
}
function queueViewport(){
 if(viewportFrame)return;
 viewportFrame=window.requestAnimationFrame(()=>{
  viewportFrame=0;
  const vv=window.visualViewport, root=document.documentElement;
  // Do not infer the keyboard inset from a timer: visualViewport may update
  // only at the end of Safari's animation (WebKit 265578).
  const scale=vv?.scale??1;
  const visual=vv&&Math.abs(scale-1)<.01 ? vv : null;
  const height=Math.round(visual?.height??root.clientHeight);
  const top=Math.max(0,Math.round(visual?.offsetTop??0));
  const bottom=Math.max(0,root.clientHeight-height-top);
  root.style.setProperty('--sheet-max',height+'px');
  root.style.setProperty('--sheet-top',top+'px');
  root.style.setProperty('--sheet-bottom',bottom+'px');
  inspector.toggleAttribute('data-keyboard',inspector.open&&inspector.hasAttribute('data-composing')&&root.clientHeight-height>100);
  if(inspector.open&&inspector.hasAttribute('data-composing'))keepComposerVisible();
 });
}
window.visualViewport?.addEventListener('resize',queueViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',queueViewport,{passive:true});
window.addEventListener('resize',queueViewport,{passive:true});
compactInspector.addEventListener('change',()=>editing(compactInspector.matches&&document.activeElement===answer));
answer.addEventListener('focus',()=>editing(true));
answer.addEventListener('blur',queueViewport);
$('see-object').addEventListener('click',()=>{
 // Keep the draft and restore focus to a visible control, not the keyboard.
 answer.blur();
 editing(false);
 inspector.querySelector('.close').focus({preventScroll:true});
 inspector.scrollTop=0;
});


function setFeedback(msg,kind=''){const e=$('feedback');e.className='feedback'+(kind?' '+kind:'');e.textContent=msg;}
function renderScore(){
 const {found,revealed,total}=getScore(state);
 $('score').textContent=String(found).padStart(2,'0');
 $('total').textContent=total;$('bar').max=total;$('bar').value=found;$('tray-count').textContent=found+'/'+total;
 $('reveal-count').textContent=revealed+' '+(revealed===1?'réponse révélée':'réponses révélées');
 $('reveal-count').hidden=revealed===0;
 const room=getScore(state,refsFor(scene));
 $('room-count').textContent=room.found+'/'+room.total+' trouvées'+(room.revealed?' · '+room.revealed+' révélée'+(room.revealed>1?'s':''):'');
 for(const s of SCENES){
  const tally=getScore(state,refsFor(s));
  $('scene-count-'+s.id).textContent=tally.found+'/'+tally.total;
  $('scene-tab-'+s.id).setAttribute('aria-pressed',String(s===scene));
  $('picker-count-'+s.id).textContent=tally.found+'/'+tally.total+' trouvées';
  $('picker-scene-'+s.id).setAttribute('aria-pressed',String(s===(immersive??scene)));
 }
 $('finish').hidden=found+revealed<total;
 $('finish').textContent=found===total?'Inventaire complet · Voir le carnet':'Toutes les pièces examinées · Voir le carnet';
}
let zoom=0;
const levels=[1,1.55,2.25,3.2], viewport=$('scene-window'), canvas=$('racks');
const animateScene=atmosphere(canvas,$('motion'),storage);
function setZoom(next){
 const box=viewport.getBoundingClientRect(),photo=canvas.getBoundingClientRect();
 const limit=n=>Math.max(0,Math.min(1,n));
 const x=photo.width?limit((box.left+viewport.clientWidth/2-photo.left)/photo.width):.5;
 const y=photo.height?limit((box.top+viewport.clientHeight/2-photo.top)/photo.height):.5;
 zoom=Math.max(0,Math.min(next,levels.length-1));
 viewport.dataset.zoomed=String(zoom>0);
 canvas.style.width=levels[zoom]*100+'%';
 viewport.scrollLeft=zoom===0?0:canvas.clientWidth*x-viewport.clientWidth/2;
 viewport.scrollTop=zoom===0?0:canvas.clientHeight*y-viewport.clientHeight/2;
 $('zoom-in').disabled=zoom===levels.length-1;$('zoom-out').disabled=zoom===0;
 $('zoom-fit').setAttribute('aria-pressed',String(zoom===0));
}
const toggleTargets=$('show-targets');
toggleTargets.onclick=()=>{
 const enabled=toggleTargets.getAttribute('aria-pressed')!=='true';
 toggleTargets.setAttribute('aria-pressed',String(enabled));
 canvas.classList.toggle('show-targets',enabled);
};
// Choose the nearest participating object; never expand a hit area across
// a neighbouring object's actual rectangle. Pointer clicks only: keyboard
// activation continues to use each native button.
function hotspotAt(clientX,clientY,coarse){
 const photo=canvas.getBoundingClientRect();
 const x=clientX-photo.left,y=clientY-photo.top;
 if(x<0||y<0||x>photo.width||y>photo.height)return null;
 let best=null, distance=Infinity;
 for(const [id,p] of Object.entries(scene.placements)){
  const [sx,sy]=animateScene.offset(id);
  const [left,top,w,h]=[p[0]+sx,p[1]+sy,p[2],p[3]].map((n,i)=>n*(i%2===0 ? photo.width/SIZE.width : photo.height/SIZE.height));
  const dx=Math.abs(x-left-w/2),dy=Math.abs(y-top-h/2);
  const gap=Math.hypot(Math.max(0,dx-w/2),Math.max(0,dy-h/2));
  if(gap>0&&(!coarse||gap>8))continue;
  const rank=(gap>0 ? 2+gap/8 : 0)+Math.hypot(dx/(w/2),dy/(h/2));
  if(rank<distance){distance=rank;best=id;}
 }
 return best;
}
let drag=null,suppressClick=false;
canvas.addEventListener('click',e=>{
 if(e.detail===0)return;
 e.stopImmediatePropagation();
 if(suppressClick||canvas.inert)return;
 const mouse=e.pointerType==='mouse'&&!e.sourceCapabilities?.firesTouchEvents;
 const coarse=e.pointerType==='touch'||e.pointerType==='pen'||(!mouse&&matchMedia('(pointer:coarse)').matches);
 const id=hotspotAt(e.clientX,e.clientY,coarse);
 if(id)inspect(refsFor(scene).find(ref=>ref.id===id),$('prop-'+id));
},true);
viewport.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||zoom===0)return;
 suppressClick=false;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:viewport.scrollLeft,t:viewport.scrollTop,moved:false};
});
viewport.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||e.buttons!==1)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved && Math.abs(dx)+Math.abs(dy)<7)return;
 if(!drag.moved){drag.moved=true;viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging');}
 viewport.scrollLeft=drag.l-dx;viewport.scrollTop=drag.t-dy;e.preventDefault();
});
function endDrag(){if(drag?.moved){suppressClick=true;setTimeout(()=>{suppressClick=false},0);}drag=null;viewport.classList.remove('dragging');}
viewport.addEventListener('pointerup',endDrag);
viewport.addEventListener('pointercancel',endDrag);
viewport.addEventListener('lostpointercapture',endDrag);
$('zoom-out').onclick=()=>setZoom(zoom-1);
$('zoom-in').onclick=()=>setZoom(zoom+1);
$('zoom-fit').onclick=()=>setZoom(0);
function makeSwitcher(){
 for(const s of SCENES){
  const spatial=isRoom(s),key=s.id;
  const title=s.title+(spatial?' · 3D':'');
  const select=()=>openScene(s);
  const b=el('button','room-tab'); b.type='button'; b.id='scene-tab-'+key;b.setAttribute('aria-controls',spatial?'workshop':'atelier');
  const label=el('span','room-tab-label',title), count=el('span','room-tab-count');count.id='scene-count-'+key;
  b.append(label,count);b.onclick=select;$('scene-switcher').append(b);
  const card=el('button','picker-item');card.type='button';card.id='picker-scene-'+key;
  const pic=el('img');pic.alt='';pic.loading='lazy';pic.decoding='async';
  const room=panoramas[key];
  if(room?.card!=null){
   // A single strip of gameplay captures avoids loading seven full panoramas.
   pic.dataset.src='./art/room-cards.webp';
   pic.style.height='700%';
   pic.style.top=(-100*room.card)+'%';
   pic.style.objectPosition='50% '+(100*room.card/6)+'%';
  }else pic.dataset.src=spatial?'./art/'+room.image+'.webp':s.image;
  const cardLabel=el('span','picker-item-title',s.title);
  if(spatial)cardLabel.append(el('span','room-tag',' · 3D'));
  const cardCount=el('span','picker-item-count');cardCount.id='picker-count-'+key;
  card.append(pic);
  if(s.theme)card.append(el('span','picker-item-theme',s.theme));
  card.append(cardLabel,cardCount);
  card.onclick=()=>{
   picker.close();
   if(immersive&&spatial){
    if(immersive!==s){
     history.replaceState(null,'','#'+key+'-3d');
     route();
    }
    return;
   }
   select();
   viewport.focus({preventScroll:true});
  };
  $('picker-grid').append(card);
 }
 // Keep the most recent additions easy to find, without changing scene/save IDs.
 for(const s of [...SCENES].reverse()){
  if(s.newPack&&!s.theme)$('picker-grid').prepend($('picker-scene-'+s.id));
 }
 for(const s of [...SCENES].reverse()){
  if(s.theme)$('picker-grid').prepend($('picker-scene-'+s.id));
 }
 for(const s of [...SCENES].reverse()){
  if(s.fresh)$('picker-grid').prepend($('picker-scene-'+s.id));
 }
 $('picker-grid').prepend(...rooms.map(s=>$('picker-scene-'+s.id)));
}
function loadPickerPhoto(pic) {
 if(!pic?.dataset.src)return;
 pic.src=pic.dataset.src;
 delete pic.dataset.src;
}
let pickerPhotos;
function showPicker(onlyRooms=false){
 const sheet=picker;
 sheet.dataset.mode=onlyRooms?'rooms':'all';
 $('picker-title').textContent=onlyRooms?'Choisir une scène 3D':'Choisir un tableau';
 sheet.querySelector('.close').setAttribute('aria-label','Fermer la sélection');
 for(const s of SCENES)$('picker-scene-'+s.id).hidden=onlyRooms&&!isRoom(s);
 renderScore();
 sheet.scrollTop=0;
 openDialog(sheet);
 const pending=$('picker-grid').querySelectorAll('.picker-item:not([hidden]) img[data-src]');
 if(onlyRooms||!('IntersectionObserver' in window)){
  pending.forEach(loadPickerPhoto);
  return;
 }
 if(!pickerPhotos)pickerPhotos=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   loadPickerPhoto(entry.target);pickerPhotos.unobserve(entry.target);
  }
 },{root:sheet,rootMargin:'100px 0px'});
 pending.forEach(pic=>pickerPhotos.observe(pic));
}

let sceneLoad=0;
function openScene(target){
 if(isRoom(target)){location.hash=target.id+'-3d';return}
 const seq=++sceneLoad;
 animateScene(null);
 scene=target;
 try{storage?.setItem('labz:garage:scene',scene.id)}catch{}
 const image=$('scene-image');
 const status=$('scene-load');
 const retry=$('retry-scene');
 image.onload=image.onerror=null;
 canvas.inert=true;status.hidden=false;retry.hidden=true;$('load-message').textContent='Chargement du décor…';
 const ready=()=>{if(seq!==sceneLoad)return;canvas.inert=false;status.hidden=true;if($('workshop').hidden)animateScene(target);};
 const failed=()=>{
  if(seq!==sceneLoad)return;
  $('load-message').textContent='Le décor n’a pas chargé.';
  retry.hidden=false;retry.onclick=()=>openScene(target);
 };
 image.src=scene.image;image.alt=scene.alt;
 viewport.setAttribute('aria-label',scene.title+'. Utilisez les commandes de zoom pour mieux voir les détails.');
 if(typeof image.decode==='function'){
  image.decode().then(ready,()=>{
   if(seq!==sceneLoad)return;
   if(image.complete){image.naturalWidth?ready():failed();return;}
   image.onload=ready;image.onerror=failed;
  });
 }else if(image.complete){image.naturalWidth?ready():failed();}
 else {image.onload=ready;image.onerror=failed;}
 $('room-title').textContent=scene.title;
 canvas.querySelectorAll('.hotspot').forEach(n=>n.remove());setZoom(0);
 if(window.matchMedia('(max-width:680px) and (orientation:portrait)').matches)setZoom(2);
 renderGarage();
}
function renderGarage(){
 const refs=refsFor(scene);
 if(!canvas.querySelector('.hotspot')){
  for(const ref of refs){
   const [x,y,w,h]=scene.placements[ref.id],b=el('button','hotspot');
   b.type='button';b.dataset.id=ref.id;b.id='prop-'+ref.id;
   const box=[x/SIZE.width,y/SIZE.height,w/SIZE.width,h/SIZE.height];
   for(const [key,value] of ['left','top','width','height'].map((key,j)=>[key,box[j]]))b.style[key]=value*100+'%';
   b.append(el('span','hotspot-state'));
   b.onclick=()=>{if(!suppressClick)inspect(ref,b);};canvas.append(b);
  }
 }
 for(const ref of refs){
  const rec=getRecord(state,ref.id),b=$('prop-'+ref.id),marker=b.querySelector('.hotspot-state');
  b.classList.toggle('done',rec.status==='found');b.classList.toggle('revealed',rec.status==='revealed');
  marker.textContent=rec.status==='found'?'✓':rec.status==='revealed'?'○':'';
  marker.hidden=rec.status==='open';
  b.setAttribute('aria-label','Examiner : '+ref.label+(rec.status==='found'?', trouvé':rec.status==='revealed'?', réponse révélée':''));
 }
 renderScore();
}
function nextUnfinishedScene(){
 if(refsFor(scene).some(ref=>getRecord(state,ref.id).status==='open'))return null;
 const n=SCENES.indexOf(scene);
 return SCENES.map((_,i)=>SCENES[(n+i+1)%SCENES.length]).find(s=>s!==scene&&refsFor(s).some(ref=>getRecord(state,ref.id).status==='open'))??null;
}
function updateInspector(){
 const ref=current, rec=getRecord(state,ref.id),closed=rec.status!=='open';
 $('inspect-tag').textContent=(immersive??scene).title+" · "+labels[ref.kind];
 $('object-title').textContent=closed?ref.title:'D’où vient cet objet ?';
 $('intro-copy').textContent=closed?(rec.status==='found'?'Référence trouvée.':'Réponse révélée, non comptée dans le score.'):'Écris le titre de l’œuvre. Français ou anglais.';
 $('guess').hidden=closed;$('answer').disabled=closed;$('hint').hidden=closed||rec.hints>=ref.hints.length;
 $('hint').textContent=rec.hints===0?'Un indice':'Un autre indice';
 $('reveal').hidden=closed||rec.hints<ref.hints.length;
 $('next').hidden=!closed;
 $('next').textContent=!workshop.hidden?'Retour à la scène':nextUnfinishedScene()?'Changer de tableau':'Revenir à l’image';
 $('hints').replaceChildren();$('hints').hidden=rec.hints<1||closed;
 ref.hints.slice(0,rec.hints).forEach((h,i)=>$('hints').append(el('p','', 'Indice '+(i+1)+' : '+h)));
}
function inspect(ref,source){
 if(!Object.hasOwn((immersive??scene).placements,ref.id))return;
 from=source??null;current=ref;dirty=false;
 inspector.dataset.reference=ref.id;
 showItem(!workshop.hidden&&visit?visit.detail(ref.id):detail(ref),ref.id);
 $('answer').value='';setFeedback('');updateInspector();openDialog($('inspect'));
}
function act(action,value){
 const {state:next,outcome}=transition(state,current,action,value);
 if(next!==state){state=next;persist(storage,state);renderGarage();updateInspector();if(!workshop.hidden)score3d();}
 if(outcome==='wrong'){dirty=true;setFeedback('Pas tout à fait. Réessaie ou prends un indice.','bad');$('answer').focus();}
 if(outcome==='empty')setFeedback('Entre un titre pour valider.','bad');
 if(outcome==='found'){dirty=false;editing(false);setFeedback('Bien vu, l’objet est identifié !','ok');$('next').focus();}
 if(outcome==='hint'&&dirty)setFeedback('');
 if(outcome==='revealed'){dirty=false;editing(false);setFeedback('Tu peux passer à une autre pièce.');$('next').focus();}
}
function showLedger(){
 const score=getScore(state);
 $('ledger-info').textContent=score.found+'/'+score.total+' références trouvées'+(score.revealed?' · '+score.revealed+' révélée'+(score.revealed>1?'s':''):'')+'.';
 const list=$('ledger-list');list.replaceChildren();
 for(const s of SCENES){
  const refs=refsFor(s), tally=getScore(state,refs);
  const li=el('li','ledger-room'), head=el('h3','',s.title+' · '+tally.found+'/'+tally.total);
  li.append(head);
  const seen=refs.filter(ref=>getRecord(state,ref.id).status!=='open');
  if(!seen.length)li.append(el('p','muted','Aucune référence identifiée.'));
  else {const names=el('ul','ledger-names');for(const ref of seen){const row=el('li','');row.append(el('span','',ref.title),el('span','',getRecord(state,ref.id).status==='found'?'Trouvé ✓':'Révélé'));names.append(row);}li.append(names);}
  list.append(li);
 }
 $('reset-check').hidden=true;$('reset').hidden=false;openDialog($('ledger'));
}
$('guess').onsubmit=e=>{e.preventDefault();act('guess',$('answer').value);};
$('hint').onclick=()=>act('hint');$('reveal').onclick=()=>act('reveal');
$('next').onclick=()=>{
 const next=nextUnfinishedScene();$('inspect').close();if(!workshop.hidden)return;
 if(next){openScene(next);const tab=$('scene-tab-'+next.id);(tab.getClientRects().length?tab:viewport).focus({preventScroll:true});}
};
$('open-ledger').onclick=showLedger;$('finish').onclick=showLedger;
$('nav-ledger').onclick=showLedger;$('nav-scenes').onclick=()=>showPicker();
$('nav-explore').onclick=()=>viewport.focus({preventScroll:true});
for(const sheet of document.querySelectorAll('dialog.app-sheet')){
 sheet.addEventListener('close',()=>{syncNav();queueViewport();});
 let outside=false;
 function onBackdrop(e){
  const bounds=sheet.getBoundingClientRect();
  return e.target===sheet&&(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom);
 }
 sheet.addEventListener('pointerdown',e=>{outside=onBackdrop(e)});
 sheet.addEventListener('click',e=>{if(outside&&onBackdrop(e))sheet.close();outside=false});
}
$('reset').onclick=()=>{$('reset-check').hidden=false;$('reset').hidden=true;$('cancel-reset').focus();};
$('cancel-reset').onclick=()=>{$('reset-check').hidden=true;$('reset').hidden=false;$('reset').focus();};
$('confirm-reset').onclick=()=>{state={};persist(storage,state);renderGarage();showLedger();};
document.querySelectorAll('[data-close]').forEach(n=>n.onclick=()=>$(n.dataset.close).close());
inspector.addEventListener('close',()=>{editing(false);inspector.scrollTop=0;if(!$('ledger').open&&!inspector.open&&(document.activeElement===document.body||inspector.contains(document.activeElement)))from?.focus({preventScroll:true});});
makeSwitcher();
openScene(scene);
for(const id of ['nav-explore','nav-scenes','nav-ledger','open-ledger'])$(id).disabled=false;
queueViewport();

// Share the original answer dialog, clues and progress with the flat board.
const workshop=$('workshop'),help3d=$('help3d');
let visit,serial=0;
for(const button of [$('open-3d'),document.querySelector('.visit'),$('swap3d')]){
 button.onclick=()=>showPicker(true);
}
function leave(){
 history.replaceState(null,'',location.pathname+location.search);
 route();
}
$('leave').onclick=leave;
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!workshop.hidden&&!document.querySelector('dialog[open]'))leave();
});
function score3d(){
 const {found,total}=getScore(state,refsFor(immersive));
 $('found3d').textContent=found+' / '+total;
 visit?.refresh();
}
async function route(){
 const target=rooms.find(s=>location.hash==='#'+s.id+'-3d')??null;
 if(immersive===target)return;
 const seq=++serial;
 visit?.stop();
 if(picker.open)picker.close();
 if(inspector.open)inspector.close();
 immersive=target;
 workshop.hidden=!target;
 $('garage').inert=!!target;document.querySelector('.app-dock').inert=!!target;
 if(!target){openScene(scene);$('open-3d').focus({preventScroll:true});return}
 animateScene(null);
 $('room3d').textContent=target.title.length>12?panoramas[target.id].name:target.title;

 workshop.setAttribute('aria-label','Scène 3D · '+target.title);
 $('look').setAttribute('aria-label',target.title+' à 360 degrés. Fais glisser ou utilise les flèches pour regarder autour de toi.');
 $('look').style.opacity=0;
 help3d.hidden=false;help3d.textContent='Ouverture de la scène…';
 score3d();$('leave').focus();
 try{
  const m=await import('./workshop.mjs?v=clues2');
  if(seq!==serial)return;
  visit??=m.createWorkshop({
   status:id=>getRecord(state,id).status,
   inspectItem:ref=>inspect(ref,$('look'))
  });
  await visit.openRoom(target.id,refsFor(target));
  if(seq===serial){visit.start();$('look').style.opacity=1}
 }catch(error){
  if(seq!==serial)return;
  console.error(error);
  help3d.hidden=false;help3d.textContent='Impossible d’ouvrir la scène. Vérifie la connexion et WebGL 2 ou reviens au tableau avec la flèche.';
 }
}
window.addEventListener('hashchange',route);
const legacy=rooms.find(s=>location.hash==='#'+s.id||(!location.hash&&savedScene===s.id));
if(legacy)history.replaceState(null,'','#'+legacy.id+'-3d');
route();
