// Vertex coordinates are local to a group of windows in 1200 x 800 artwork space.
// Leave the jambs, mullions, blinds, curtains and foreground props outside the glass.
const panes=(left,top,...shapes)=>shapes.map(shape=>shape.map((n,i)=>n+(i%2?top:left)));
const rect=(x,y,r,b)=>[x,y,r,y,r,b,x,b];
export const windows={
 garage:[381,441,502,708,767,826].flatMap(x=>[rect(x,x===441||x===502?76:72,x+53,119),rect(x,129,x+53,176)]),
 diner:panes(0,0,
  [82,0,219,0,219,46,174,43,98,51,82,69],[84,143,233,150,233,289,197,293,187,291,163,301,85,306],
  [292,39,360,68,360,133,322,129,316,98,294,81],[292,151,361,154,361,172,301,172,301,245,361,243,361,275,292,282]),
 manga:panes(1000,0,
  [40,0,92,0,92,49,40,59],[104,0,140,0,140,29,152,30,152,35,104,45],[166,0,200,0,200,26,166,33],
  [40,72,93,62,93,146,40,151],[104,57,152,47,152,60,143,61,143,134,152,134,152,139,104,145],
  [168,44,200,38,200,133,168,136,168,129,195,126,194,61,168,62],
  [40,163,94,157,94,250,40,250],[105,156,154,150,154,249,105,249],[168,147,200,144,200,250,168,250],
  [42,261,95,261,95,352,58,350,58,326,42,326],[107,261,156,261,156,357,107,353],[170,261,200,261,200,363,170,360]),
 video:panes(770,0,
  [48,19,130,13,129,19,129,113,48,110],[95,120,128,120,128,175,95,175],
  [148,24,186,21,183,181,146,176],[203,43,247,40,246,121,201,121],[201,129,245,129,243,182,200,180]),
 garden:panes(440,0,
  [90,77,125,74,125,104,91,95],[134,73,164,72,164,114,134,105],
  [170,72,182,72,185,90,201,94,218,87,224,86,224,131,184,134,184,119,170,115],
  [184,140,223,138,223,159,211,162,210,175,200,179,196,160],
  [337,156,369,106,389,93,389,271,336,271],[195,205,222,204,222,228,196,230]),
 winter:panes(680,0,
  [72,106,183,80,183,171,72,180],[219,72,342,45,343,217,245,225,236,215,220,212],
  [375,37,520,4,520,151,482,153,474,176,452,173,441,184,425,177,419,208,377,211]),
 'terror-manor':panes(980,0,
  [83,56,94,20,133,14,133,113,83,117],[143,14,207,6,207,106,143,113],
  [80,133,130,129,130,229,86,229,80,217],[142,127,204,122,203,228,142,229],
  [141,240,201,238,201,325,139,325,139,305,165,304,165,284,141,284]),
 'terror-games':panes(680,0,
  [28,91,94,107,95,149,62,152,50,169,46,218,32,175,28,173],
  [119,112,145,111,145,92,252,80,252,165,156,149,119,147],
  [264,78,334,70,334,97,301,109,282,150,280,178,264,181],
  [370,76,380,75,381,67,509,52,509,109,395,118,387,123,384,145,370,145]),
 'genre-detectives':panes(440,0,
  [58,56,143,51,143,89,58,91],[59,103,143,100,143,201,97,199,97,167,59,165],
  [170,50,237,45,237,87,170,89],[246,45,319,41,319,85,246,86],
  [170,98,236,96,236,168,170,168],[246,96,318,93,317,130,309,165,246,168],
  rect(170,176,235,204),rect(246,176,317,206)),
 'crime-cold-cases':panes(0,0,rect(42,30,92,108),rect(99,31,145,108),rect(156,33,203,108),
  rect(921,26,957,112),rect(964,27,1007,112),rect(1016,28,1055,112),rect(1169,46,1200,84)),
 'crime-hotel':panes(360,0,rect(60,0,76,140),rect(85,0,149,140),rect(189,0,251,140),rect(264,0,327,140),
  [86,151,149,151,149,179,103,190,86,203],[189,151,251,151,251,173,211,167,205,172,189,172],
  [264,151,327,151,327,191,319,187,295,179,264,174])
};

function bounds(shapes){
 const points=shapes.flat(),xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2);
 const x=Math.min(...xs),y=Math.min(...ys);
 return [x,y,Math.max(...xs)-x,Math.max(...ys)-y];
}
function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const tau=2*Math.PI;
function bead(c,src,x,y,r,speed){
 // The dark lip and small caustic catch the light of the scenery inside each lens.
 c.save();c.translate(x,y);c.scale(r,r*(1.17+speed*.45));
 c.beginPath();c.arc(0,0,1,0,tau);c.clip();
 if(r>1.45){
  const u=src.naturalWidth/1200,v=src.naturalHeight/800;
  c.drawImage(src,(x-3*r)*u,(y-4*r)*v,6*r*u,6*r*v,-1,-1,2,2);
 }
 c.fillStyle='#06152663';c.fillRect(-1,-1,2,2);
 c.fillStyle='#cdf0ff9c';c.beginPath();c.ellipse(.13,.5,.56,.27,-.3,0,tau);c.fill();
 c.fillStyle='#effaffd9';c.fillRect(-.46,-.68,.37,.31);
 c.restore();
}
export function glass(rack){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.className='glass';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;rack.append(canvas);
 let image;
 let mask,particles,box,snow;
 function set(id,source){
  image=source;
  canvas.hidden=true;mask=null;
  const shapes=windows[id];if(!shapes)return;
  mask=new Path2D();particles=[];snow=id==='winter';
  box=bounds(shapes);
  const [left,top,width,height]=box;
  Object.assign(canvas.style,{left:left/12+'%',top:top/8+'%',width:width/12+'%',height:height/8+'%'});
  canvas.width=width*2;canvas.height=height*2;c.setTransform(2,0,0,2,-left*2,-top*2);
  const rand=random(1343+left);
  for(const shape of shapes){
   mask.moveTo(shape[0],shape[1]);
   for(let i=2;i<shape.length;i+=2)mask.lineTo(shape[i],shape[i+1]);
   mask.closePath();
   const [x,y,w,h]=bounds([shape]);
   for(let i=0;i<Math.ceil(w*h/(snow?680:380));i++){
    particles.push({x:x+w*rand(),y,h,phase:rand(),r:.55+1.24*rand()**2,period:5+rand()*12,run:i%10===0});
   }
  }
 }
 function draw(t,dx,dy){
  if(!mask||!image?.naturalWidth)return;
  canvas.hidden=false;
  const [left,top,w,h]=box;
  c.clearRect(left,top,w,h);c.save();c.clip(mask);
  // Only the distant scenery moves. Two pixels of inset protect the frame edges.
  c.drawImage(image,dx*1.65,dy*1.3,1200,800);
  for(const a of particles){
   const f=(t/a.period+a.phase)%1;
   if(snow){
    c.globalAlpha=.35+a.r*.23;c.fillStyle='#e2f6ff';c.beginPath();
    c.arc(a.x+Math.sin(7*f+a.x)*6+dx*3,a.y+f*a.h,a.r*.86,0,tau);c.fill();
    c.globalAlpha=1;continue;
   }
   if(!a.run){
    bead(c,image,a.x,a.y+a.h*a.phase,a.r*(.88+.12*Math.sin(6*f)),0);continue;
   }
   // A drop clings, gains mass, then slips down an irregular track.
   const slip=Math.max(0,(f-.43)/.57),d=a.h*(.04+slip**2);
   const wobble=s=>a.x+1.3*Math.sin(s*.11)+.54*Math.sin(s*.29);
   const trail=Math.min(d,6+slip*28);
   c.beginPath();
   for(let j=0;j<=8;j++){const v=d-trail*(1-j/8);c.lineTo(wobble(v),a.y+v);}
   c.lineWidth=.95;c.strokeStyle='#c2e9ff42';c.stroke();
   bead(c,image,wobble(d),a.y+d,.55+Math.min(f*4,2.1),slip);
  }
  c.restore();
 }
 return {set,draw,hide(){canvas.hidden=true;}};
}
