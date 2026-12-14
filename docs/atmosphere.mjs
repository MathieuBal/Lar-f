import {depth} from './depth.mjs';
// Anchor the masks in illustration space. The rack handles all zoom and pan.
export const cues={
 garage:{light:[[151,65,21,'#ffb048'],[118,17,25,'#81cbff']],dust:22},
 studio:{steam:[29,131],light:[[102,18,26],[135,151,35]],dust:35},
 arcade:{light:[[121,58,27,'#406fff'],[11,171,20]],dust:16},
 diner:{light:[[84,51,32,'#ff4834'],[164,12,32]]},
 museum:{light:[[71,42,29],[16,80,18]],dust:57},
 space:{light:[[111,46,37,'#4999ff'],[178,60,15,'#ff4534']]},
 attic:{dust:65,light:[[254,15,34,'#72bfff'],[123,6,36]]},
 manga:{light:[[193,6,37],[292,26,32,'#ee57ff']]},
 video:{light:[[275,12,31,'#6952ff'],[134,11,26]]},
 train:{light:[[69,50,24],[233,50,24],[154,8,28]],dust:15},
 fair:{wheel:[204,60.5,10],light:[[199,64,23,'#f065ec'],[268,22,44]]},
 harbor:{light:[[129,50,41,'#00caec'],[31,41,20]]},
 garden:{dust:25,light:[[157,16,36],[268,22,30]]},
 music:{light:[[154,9,38],[81,58,20,'#fc46df']],dust:44},
 winter:{steam:[112,104],light:[[179,14,21],[215,71,12]]},
 'terror-archive':{dust:52,light:[[60,4,36],[166,4,29]]},
 'terror-manor':{light:[[220,24,20]],dust:24},
 'terror-games':{light:[[279,43,20,'#36baff']],dust:32},
 'genre-creatures':{light:[[54,21,35],[16,35,30,'#13e3ff']],dust:22},
 'genre-detectives':{light:[[261,54,20]],dust:24},
 'genre-comedies':{light:[[274,6,33],[112,3,27]],dust:24},
 'crime-cold-cases':{dust:30,light:[[5,64,26]]},
 'crime-hotel':{light:[[264,27,30],[25,15,25]],dust:27}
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
 function dot(x,y,r,a,color='#ffeed1'){
  c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.globalAlpha=1;
 }
 for(const [x,y,r,color='#ffb04c'] of q.light)
  haze(x,y,r,color,.14+.095*sin(t*2.7+x)+.035*sin(8*t+y));
 for(let i=0;i<(q.dust||0);i++){
  const z=.4+(i%7)*.1,a=.5+.5*sin(i+2*t);
  dot((i*177.42)%300+sin(i+.36*t)*7,(i*79.2+2*z*t)%200,.37*z,a*.4);
 }
 if(q.steam){
  const [x,y]=q.steam;
  for(let i=0;i<20;i++){
   const p=(t*.38+i/20)%1;
   haze(x+p*5*sin(6*p-t*1.7),y-p*30,1.3+p*5,'#fff9ee',.15*(1-p),1.6);
  }
 }
 if(q.wheel){
  const [x,y,r]=q.wheel;
  for(let i=0;i<20;i++){const a=i*tau/20;dot(x+r*cos(a),y+r*sin(a),.58,.5+.48*sin(3*a-t*4));}
 }

}

export function atmosphere(rack,button,storage){
 const planes=depth(rack);
 const layer=document.createElement('canvas'),c=layer.getContext('2d');
 layer.width=900;layer.height=600;layer.className='atmosphere';layer.setAttribute('aria-hidden','true');
 rack.append(layer);c.scale(3,3);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key='laref:ambience';
 let quiet=false,scene,frame=0,last=0;
 try{quiet=storage?.getItem(key)==='off';}catch{}
 function loop(now){
  if(now-last>=48){planes.draw(now/1000);paint(c,scene,now/1000);last=now;}
  frame=requestAnimationFrame(loop);
 }
 function refresh(){
  cancelAnimationFrame(frame);
  const active=!quiet&&!reduced.matches;
  button.hidden=reduced.matches;
  button.setAttribute('aria-pressed',String(active));
  button.textContent=active?'Ⅱ':'▶';
  layer.hidden=!active||!scene;planes.show(!layer.hidden);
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
 const set=target=>{scene=cues[target?.id];planes.set(target);c.clearRect(0,0,300,200);refresh();};
 set.offset=planes.offset;return set;
}
