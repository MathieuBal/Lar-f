// Anchor the masks in illustration space. The rack handles all zoom and pan.
export const cues={
 garage:{rain:[[94,17,46,29],[176,17,47,29]],light:[[151,65,21,'#ffb048'],[118,17,25,'#81cbff']],shine:[42,171,166,29],dust:22},
 studio:{steam:[29,131],light:[[102,18,26],[135,151,35]],dust:35},
 arcade:{scan:[[58,47,36,26],[110,42,27,34],[148,44,28,30]],light:[[121,58,27,'#406fff'],[11,171,20]],dust:16},
 diner:{light:[[84,51,32,'#ff4834'],[164,12,32]],shine:[12,165,185,34],rain:[[23,36,47,37]]},
 museum:{light:[[71,42,29],[16,80,18]],dust:57,shine:[137,153,72,16]},
 space:{stars:[[164,14,124,39]],light:[[111,46,37,'#4999ff'],[178,60,15,'#ff4534']],shine:[24,153,167,42]},
 attic:{dust:65,light:[[254,15,34,'#72bfff'],[123,6,36]],stars:[[221,8,47,24]]},
 manga:{rain:[[262,3,33,81]],light:[[193,6,37],[292,26,32,'#ee57ff']],shine:[130,127,95,11]},
 video:{rain:[[210,1,44,53]],scan:[[180,18,13,11]],light:[[275,12,31,'#6952ff'],[134,11,26]],shine:[18,87,190,20]},
 train:{pass:true,light:[[69,50,24],[233,50,24],[154,8,28]],dust:15},
 fair:{rain:[[93,2,146,134]],wheel:[204,64,10],shine:[123,121,96,79],light:[[199,64,23,'#f065ec'],[268,22,44]]},
 harbor:{bubbles:[[122,33,36,28],[225,49,42,24]],shine:[40,159,168,28],light:[[129,50,41,'#00caec'],[31,41,20]]},
 garden:{rain:[[119,3,110,89]],dust:25,light:[[157,16,36],[268,22,30]],shine:[147,102,72,30]},
 music:{light:[[154,9,38],[81,58,20,'#fc46df']],dust:44,shine:[16,133,61,23]},
 winter:{snow:[[183,22,32,21],[225,13,30,39],[262,18,36,31]],steam:[112,104],fire:[12,103],light:[[179,14,21],[215,71,12]]},
 'terror-archive':{dust:52,light:[[60,4,36],[166,4,29]],shine:[41,156,182,17]},
 'terror-manor':{rain:[[264,2,34,72]],fire:[165,125],scan:[[130,60,24,16]],light:[[220,24,20]],dust:24},
 'terror-games':{rain:[[195,16,34,46],[253,9,45,19]],scan:[[272,36,18,11]],light:[[279,43,20,'#36baff']],dust:32},
 'genre-creatures':{bubbles:[[147,120,54,34]],light:[[54,21,35],[16,35,30,'#13e3ff']],dust:22},
 'genre-detectives':{rain:[[124,1,63,45],[194,3,24,38]],pass:true,light:[[261,54,20]],dust:24},
 'genre-comedies':{steam:[222,115],light:[[274,6,33],[112,3,27]],shine:[114,163,111,12],dust:24},
 'crime-cold-cases':{rain:[[9,2,41,27],[231,2,54,27]],reels:[[151,128],[177,128]],dust:30,light:[[5,64,26]]},
 'crime-hotel':{rain:[[104,0,65,34]],light:[[264,27,30],[25,15,25]],dust:27,shine:[44,154,177,23]}
};
const {sin,cos,PI}=Math, tau=PI*2;
function paint(c,q,t){
 c.clearRect(0,0,300,200);
 function haze(x,y,r,color,alpha,aspect=1){
  c.save();c.translate(x,y);c.scale(1,aspect);c.globalAlpha=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
 }
 function mask([x,y,w,h],draw){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore();
 }
 function dot(x,y,r,a,color='#ffeed1'){
  c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.globalAlpha=1;
 }
 for(const [x,y,r,color='#ffb04c'] of q.light)
  haze(x,y,r,color,.14+.095*sin(t*2.7+x)+.035*sin(8*t+y));
 for(const k of ['rain','snow','bubbles','stars','dust']){
  for(const area of (k==='dust'&&q.dust?[[0,0,300,200]]:q[k]||[]))mask(area,(w,h)=>{
   const count=k==='dust'?q.dust:Math.max(12,Math.ceil(w*h/100));
   for(let i=0;i<count;i++){
    const seed=i*17.73+area[0],x=(seed*41.7)%w,y=(seed*18.6)%h;
    const z=.4+(i%7)*.1,a=.5+.5*sin(seed+2*t);
    if(k==='rain'){
     const v=(y+t*z*95)%(h+5);
     c.strokeStyle='rgba(200,225,255,.35)';c.lineWidth=.25;c.beginPath();
     c.moveTo(x,v);c.lineTo(x+.9*z,v-4*z);c.stroke();
    }else if(k==='stars')dot(x,y,.37*z,.8*a);
    else if(k==='bubbles'){
     const v=h-(y+t*z*8)%h;dot(x+sin(i+t*2),v,.53*z,.65*a,'#a4faff');
    }else if(k==='snow')dot(x+sin(i+t)*3,(y+t*12*z)%h,.67*z,.76,'#e4f6ff');
    else dot(x+sin(i+.36*t)*7,(y+2*z*t)%h,.42*z,a*.51);
   }
  });
 }
 for(const box of q.scan||[])mask(box,(w,h)=>{
  c.fillStyle='#87dbff48';c.fillRect(0,(22*t)%h,w,.8);
  c.fillStyle='#a0caff1f';for(let j=0;j<h;j+=1.2)c.fillRect(0,j,w,.27);
 });
 if(q.shine)mask(q.shine,(w,h)=>{
  const p=(t%8)/5;
  if(p<1)haze(w*(p*1.6-.3),h/2,w*.24,'#fde8c4',.16*sin(p*PI),h/w*2);
 });
 if(q.pass){
  const u=(t%7)/2.4;
  if(u<1)haze(u*420-60,73,55,'#8dcfff',.21*sin(u*PI),3);
 }
 if(q.steam){
  const [x,y]=q.steam;
  for(let i=0;i<20;i++){
   const p=(t*.38+i/20)%1;
   haze(x+p*5*sin(6*p-t*1.7),y-p*30,1.3+p*5,'#fff9ee',.15*(1-p),1.6);
  }
 }
 if(q.fire){
  const [x,y]=q.fire;haze(x,y,28,'#ff7516',.3+.08*sin(9*t)+.06*sin(17*t));
  for(let i=0;i<9;i++){
   const p=(t*.6+i*.13)%1;dot(x+6*sin(9*i+p),y-21*p,.46,1-p,'#ffcd68');
  }
 }
 if(q.wheel){
  const [x,y,r]=q.wheel;
  for(let i=0;i<20;i++){const a=i*tau/20;dot(x+r*cos(a),y+r*sin(a),.58,.5+.48*sin(3*a-t*4));}
 }
 for(const [x,y] of q.reels||[]){
  c.save();c.translate(x,y);c.rotate(t*1.8);
  for(let i=0;i<3;i++){c.rotate(tau/3);dot(5,0,1.6,.6,'#261e16');}
  c.restore();
 }
}

export function atmosphere(rack,button,storage){
 const layer=document.createElement('canvas'),c=layer.getContext('2d');
 layer.width=900;layer.height=600;layer.className='atmosphere';layer.setAttribute('aria-hidden','true');
 rack.append(layer);c.scale(3,3);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key='laref:ambience';
 let quiet=false,scene,frame=0,last=0;
 try{quiet=storage?.getItem(key)==='off';}catch{}
 function loop(now){
  if(now-last>=48){paint(c,scene,now/1000);last=now;}
  frame=requestAnimationFrame(loop);
 }
 function refresh(){
  cancelAnimationFrame(frame);
  const active=!quiet&&!reduced.matches;
  button.hidden=reduced.matches;
  button.setAttribute('aria-pressed',String(active));
  button.textContent=active?'Ⅱ':'▶';
  layer.hidden=!active||!scene;
  if(!layer.hidden&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(loop);
 }
 button.onclick=()=>{
  quiet=!quiet;try{storage?.setItem(key,quiet?'off':'on');}catch{}
  refresh();
 };
 reduced.addEventListener('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 const observer=new MutationObserver(refresh);
 for(const d of document.querySelectorAll('dialog'))observer.observe(d,{attributes:true,attributeFilter:['open']});
 return id=>{scene=cues[id];c.clearRect(0,0,300,200);refresh();};
}
