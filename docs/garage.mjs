
import {SCENES,SIZE,focusRect} from './scene-layout.mjs';
import {REFERENCES} from './references.mjs';
import {loadState,persist,getRecord,getScore,transition} from './engine.mjs';
const $=id=>document.getElementById(id);
const storage=(()=>{try{return window.localStorage}catch{return null}})();
const labels={film:'Film',jeu:'Jeu vidéo',serie:'Série'};
let state=loadState(storage), current=null, from=null, dirty=false;
const savedScene=(()=>{try{return storage?.getItem('labz:garage:scene')}catch{return null}})();
let scene=SCENES.find(s=>s.id===savedScene)??SCENES[0];
const refsFor=s=>REFERENCES.filter(r=>Object.hasOwn(s.placements,r.id));
function el(tag,cl,content){const node=document.createElement(tag);if(cl)node.className=cl;if(content!==undefined)node.textContent=content;return node;}
function detail(ref){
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
 const key=$('scene-picker').open?'nav-scenes':$('ledger').open?'nav-ledger':'nav-explore';
 for(const id of ['nav-explore','nav-scenes','nav-ledger']){
  if(id===key)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
 }
}
let viewportFrame=0;
function queueViewport(){
 if(viewportFrame)return;
 viewportFrame=window.requestAnimationFrame(()=>{
  viewportFrame=0;
  const vv=window.visualViewport;
  const root=document.documentElement;
  if(!vv){root.style.removeProperty('--sheet-max');root.style.removeProperty('--sheet-bottom');return;}
  // iOS can resize only the visual viewport while the layout viewport keeps its old height.
  const layoutHeight=root.clientHeight;
  const focused=$('inspect').open&&document.activeElement===$('answer');
  const covered=focused&&Math.abs(vv.scale-1)<.01 ? Math.max(0,layoutHeight-vv.height-vv.offsetTop):0;
  root.style.setProperty('--sheet-max',Math.round(vv.height)+'px');
  root.style.setProperty('--sheet-bottom',Math.round(covered)+'px');
 });
}
window.visualViewport?.addEventListener('resize',queueViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',queueViewport,{passive:true});
window.addEventListener('resize',queueViewport,{passive:true});
$('answer').addEventListener('focus',queueViewport);
$('answer').addEventListener('blur',queueViewport);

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
  $('picker-scene-'+s.id).setAttribute('aria-pressed',String(s===scene));
 }
 $('finish').hidden=found+revealed<total;
 $('finish').textContent=found===total?'Inventaire complet · Voir le carnet':'Toutes les pièces examinées · Voir le carnet';
}
let zoom=0;
const levels=[1,1.55,2.25,3.2], viewport=$('scene-window'), canvas=$('racks');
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
let drag=null,suppressClick=false;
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
  const b=el('button','room-tab'); b.type='button'; b.id='scene-tab-'+s.id;b.setAttribute('aria-controls','atelier');
  const label=el('span','room-tab-label',s.title), count=el('span','room-tab-count');count.id='scene-count-'+s.id;
  b.append(label,count);b.onclick=()=>openScene(s);$('scene-switcher').append(b);
  const card=el('button','picker-item');card.type='button';card.id='picker-scene-'+s.id;
  const pic=el('img');pic.alt='';pic.loading='lazy';pic.decoding='async';pic.dataset.src=s.image;
  const cardLabel=el('span','picker-item-title',s.title);
  const cardCount=el('span','picker-item-count');cardCount.id='picker-count-'+s.id;
  card.append(pic);
  if(s.theme)card.append(el('span','picker-item-theme',s.theme));
  card.append(cardLabel,cardCount);
  card.onclick=()=>{
   $('scene-picker').close();openScene(s);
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
}
function loadPickerPhoto(pic) {
 if(!pic?.dataset.src)return;
 pic.src=pic.dataset.src;
 delete pic.dataset.src;
}
let pickerPhotos;
function showPicker(){
 const sheet=$('scene-picker');
 openDialog(sheet);
 const pending=$('picker-grid').querySelectorAll('img[data-src]');
 if(!('IntersectionObserver' in window)){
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
 const seq=++sceneLoad;
 scene=target;
 try{storage?.setItem('labz:garage:scene',scene.id)}catch{}
 const image=$('scene-image');
 const status=$('scene-load');
 canvas.inert=true;status.hidden=false;status.textContent='Chargement du décor…';
 image.src=scene.image;image.alt=scene.alt;
 viewport.setAttribute('aria-label',scene.title+'. Utilisez les commandes de zoom pour mieux voir les détails.');
 image.decode().then(()=>{
  if(seq!==sceneLoad)return;canvas.inert=false;status.hidden=true;
 },()=>{
  if(seq!==sceneLoad)return;status.textContent='Le décor n’a pas chargé. Retouche le nom du tableau pour réessayer.';
 });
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
 $('inspect-tag').textContent=scene.title+" · "+labels[ref.kind];
 $('object-title').textContent=closed?ref.title:'D’où vient cet objet ?';
 $('intro-copy').textContent=closed?(rec.status==='found'?'Référence trouvée.':'Réponse révélée, non comptée dans le score.'):'Écris le titre de l’œuvre. Français ou anglais.';
 $('guess').hidden=closed;$('answer').disabled=closed;$('hint').hidden=closed||rec.hints>=ref.hints.length;
 $('hint').textContent=rec.hints===0?'Un indice':'Un autre indice';
 $('reveal').hidden=closed||rec.hints<ref.hints.length;
 $('next').hidden=!closed;
 $('next').textContent=nextUnfinishedScene()?'Changer de tableau':'Revenir à l’image';
 $('hints').replaceChildren();$('hints').hidden=rec.hints<1||closed;
 ref.hints.slice(0,rec.hints).forEach((h,i)=>$('hints').append(el('p','', 'Indice '+(i+1)+' : '+h)));
}
function inspect(ref,source){
 if(!Object.hasOwn(scene.placements,ref.id))return;
 from=source??null;current=ref;dirty=false;
 $('inspect-art').replaceChildren(detail(ref));
 $('answer').value='';setFeedback('');updateInspector();openDialog($('inspect'));
}
function act(action,value){
 const {state:next,outcome}=transition(state,current,action,value);
 if(next!==state){state=next;persist(storage,state);renderGarage();updateInspector();}
 if(outcome==='wrong'){dirty=true;setFeedback('Pas tout à fait. Réessaie ou prends un indice.','bad');$('answer').focus();}
 if(outcome==='empty')setFeedback('Entre un titre pour valider.','bad');
 if(outcome==='found'){dirty=false;setFeedback('Bien vu, l’objet est identifié !','ok');$('next').focus();}
 if(outcome==='hint'&&dirty)setFeedback('');
 if(outcome==='revealed'){dirty=false;setFeedback('Tu peux passer à une autre pièce.');$('next').focus();}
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
 const next=nextUnfinishedScene();$('inspect').close();
 if(next){openScene(next);const tab=$('scene-tab-'+next.id);(tab.getClientRects().length?tab:viewport).focus({preventScroll:true});}
};
$('open-ledger').onclick=showLedger;$('finish').onclick=showLedger;
$('nav-ledger').onclick=showLedger;$('nav-scenes').onclick=showPicker;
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
$('inspect').addEventListener('close',()=>{if(!$('ledger').open&&!$('inspect').open&&(document.activeElement===document.body||$('inspect').contains(document.activeElement)))from?.focus({preventScroll:true});});
makeSwitcher();
openScene(scene);
for(const id of ['nav-explore','nav-scenes','nav-ledger','open-ledger'])$(id).disabled=false;
queueViewport();
