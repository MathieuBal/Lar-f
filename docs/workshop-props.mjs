import * as T from './vendor/three.mjs';


// Tight individual UV rectangles. Some props extend across the nominal thirds.
const frames={
 police:[64,0,281,421],scooby:[412,46,418,336],pipboy:[858,48,386,366],
 amber:[426,442,367,369],donut:[813,455,441,347],
 ring:[23,838,350,413],pills:[380,895,455,326],tri:[848,818,384,433]
};
const clues={
 mask:[7,72,600,501],minion:[639,29,603,527],
 walle:[17,652,561,570],bb8:[647,668,582,547]
};
const devices={
 lights:[17,118,603,404],portal:[650,29,580,555],
 pick:[38,654,563,576],ball:[709,701,457,475]
};
export async function loadProps(){
 return Promise.all(['props','clues','devices','coupe'].map(async name=>{
  const sheet=new Image();
  sheet.src=new URL('./art/workshop-'+name+'.webp',import.meta.url).href;
  await sheet.decode();return sheet;
 }));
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

// Object silhouette masks in the equipment atlas, including the openings
// between the coils and the transparent centres of the two standing gates.
const outlines={
 pick:'M169 658H391V700H440V741H505V797H554V841H595V1044H558V1086H491V1036H448V917H410V855H373V919H329V961H285V1003H243V1047H198V1093H157V1143H114V1186H86V1224H43V1145H87V1098H131V1051H174V1006H217V962H258V919H300V883H346V803H299V797H170V761H121V704H169Z',
 portal:'M664 571V506L729 482L726 338L717 311Q716 38 800 34Q853 20 863 189L871 194V238L863 243Q867 348 828 430L866 431L870 407H884L888 362L900 355H990L1000 366L1002 408H1014L1017 432L1056 430Q1015 358 1022 236L1015 233V190L1022 185Q1030 35 1083 34Q1149 29 1161 192L1160 323L1154 341L1152 448L1215 501V570H1202V578H1167V571H717V578H680V571Z M793 84Q832 186 795 395Q756 296 793 84Z M1082 83Q1124 281 1087 396Q1049 242 1082 83Z'
};
export function paintProp(id,sheets){
 const [main,bench,equipment,car]=sheets;
 const sheet=frames[id]?main:clues[id]?bench:devices[id]?equipment:car;
 const [x,y,w,h]=frames[id]||clues[id]||devices[id]||[0,0,car.width,car.height];
 const art=canvas(w,h),ctx=art.getContext('2d');
 if(id==='donut')badge(ctx);
 ctx.translate(-x,-y);
 if(outlines[id])ctx.clip(new Path2D(outlines[id]),'evenodd');
 if(id==='ball'){ctx.beginPath();ctx.ellipse(938,938,225,235,0,0,2*Math.PI);ctx.clip();}
 ctx.drawImage(sheet,x,y,w,h,x,y,w,h);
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
 g.addColorStop(1,id==='mask'?'#082a4210':model?'#12090052':'#0e07004d');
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

export function sphereRelief(node,w){
 const geo=new T.SphereGeometry(w*.5,48,32),{position,uv}=geo.attributes;
 for(let i=0;i<position.count;i++){
  uv.setXY(i,.5+.982*position.getX(i)/w,.5+.982*position.getY(i)/w);
 }
 node.geometry.dispose();node.geometry=geo;
 node.material=new T.MeshStandardMaterial({map:node.material.map,metalness:.22,roughness:.27,envMapIntensity:1.55});
}
