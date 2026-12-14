// Local moving surfaces in artwork coordinates. A moving prop owns its paint
// context, so even at maximum parallax its bezel and screen travel together.
const {sin,cos,PI}=Math,tau=PI*2;
export function mechanisms(id,rack,list,source){
 const jobs=[],extras=[];
 function region(owner,x,y,w,h,paint){
  const item=owner&&list.find(p=>p.id===owner);
  if(owner&&!item?.path)return;
  const node=item?item.node:document.createElement('canvas');
  if(!item){
   node.className='piece';node.setAttribute('aria-hidden','true');
   node.width=w*2;node.height=h*2;
   Object.assign(node.style,{left:x/12+'%',top:y/8+'%',width:w/12+'%',height:h/8+'%'});
   rack.insertBefore(node,rack.querySelector('.atmosphere'));extras.push(node);
  }
  const c=node.getContext('2d'),tile=document.createElement('canvas');
  tile.width=w*2;tile.height=h*2;
  tile.getContext('2d').drawImage(source,-2*x,-2*y,2400,1600);
  jobs.push(t=>{
   c.save();
   if(item){c.clip(item.path,'evenodd');c.translate(x,y);}
   else{c.scale(2,2);c.clearRect(0,0,w,h);}
   c.beginPath();c.rect(0,0,w,h);c.clip();
   if(item)c.drawImage(tile,0,0,w,h);
   paint(c,t,w,h,tile);c.restore();
  });
 }
 function reel(owner,x,y,a,b,speed){
  region(owner,x-a,y-b,a*2,b*2,(c,t,w,h,tile)=>{
   c.translate(a,b);c.scale(a,b);c.beginPath();c.arc(0,0,1,0,tau);c.clip();
   c.rotate(t*speed);c.drawImage(tile,-1,-1,2,2);
  });
 }
 function screen(owner,x,y,w,h,night=false){
  const signal=document.createElement('canvas');signal.width=w;signal.height=h;
  const ctx=signal.getContext('2d'),noise=ctx.createImageData(w,h);
  region(owner,x,y,w,h,(c,t)=>{
   c.beginPath();c.roundRect(0,0,w,h,night?1:w*.12);c.clip();
   for(let i=0;i<noise.data.length;i+=4){
    const v=Math.random()*168+55;
    noise.data.set([v*.81,v*.94,v+28,255],i);
   }
   ctx.putImageData(noise,0,0);
   c.globalAlpha=night?.065:.84;c.drawImage(signal,0,0);
   c.globalAlpha=.16;c.fillStyle='#06102b';
   for(let j=0;j<h;j+=2)c.fillRect(0,j,w,.7);
   c.fillStyle='#e7ffff';c.fillRect(0,(t*21)%(h+7)-7,w,6);
  });
 }
 // Heat travels up from the embers. Sample the masonry once to preserve
 // metalwork and the edges of the logs while replacing the hot pixels.
 function hearth(x,y,w,h){
  const field=document.createElement('canvas'),W=w*2,H=h*2;
  field.width=W;field.height=H;
  const ctx=field.getContext('2d'),frame=ctx.createImageData(W,H),flame=frame.data;
  const heat=new Float32Array(W*H),fuel=new Float32Array(W*H);
  let last=0;
  region(null,x,y,w,h,(c,t,_,__,tile)=>{
   if(!last){
    const base=tile.getContext('2d').getImageData(0,0,W,H).data;
    for(let i=0;i<heat.length;i++){
     const u=i%W,v=Math.floor(i/W),k=i*4;
     const hot=Math.max(0,Math.min(1,(base[k]-122)/112));
     fuel[i]=heat[i]=hot*(.42+.58*base[k+1]/255);
     flame[k+3]=255*Math.min(hot*2,Math.min(u,v,W-u,H-v)/14);
    }
   }
   const steps=Math.max(1,Math.min(6,Math.round((t-last)*76)));
   last=t;
   for(let n=0;n<steps;n++){
    for(let v=1;v<H-3;v++){
     const wind=Math.round(1.3*sin(v*.05+t*5)+.6*sin(v*.14-t*9));
     for(let u=3;u<W-3;u++){
      const i=v*W+u,j=i+2*W+wind;
      const rising=(heat[j-1]+heat[j]*2+heat[j+1])*.25;
      heat[i]=rising*.81+fuel[i]*(.14+.11*Math.random()+.05*sin(u*.18+t*9));
     }
    }
   }
   for(let i=0;i<heat.length;i++){
    const f=heat[i]*.79+fuel[i]*.25,k=i*4;
    flame[k]=85+385*f;flame[k+1]=15+255*f*f;flame[k+2]=8+193*f**4;
   }
   ctx.putImageData(frame,0,0);c.drawImage(field,0,0,w,h);
  });
 }
 function ripple(owner,x,y,a,b){
  region(owner,x-a,y-b,2*a,2*b,(c,t,w,h,tile)=>{
   c.beginPath();c.ellipse(a,b,a-2,b-2,0,0,tau);c.clip();
   for(let j=0;j<h;j++)c.drawImage(tile,0,2*j,w*2,2,2*sin(j*.15+3*t),j,w,1);
   c.translate(a,b);c.scale(a,b);c.strokeStyle='#e0faff';c.lineWidth=.024;
   for(let i=0;i<3;i++){
    const p=(t*.43+i/3)%1;
    c.globalAlpha=.34*sin(p*PI);c.beginPath();c.arc(0,0,.49+p*.46,i*2+t,i*2+t+1.5);c.stroke();
   }
  });
 }
 function bubbles(owner,x,y,h){
  region(owner,x,y,18,h,(c,t)=>{
   for(let i=0;i<8;i++){
    const f=(t*(.2+i*.024)+i*.381)%1;
    c.globalAlpha=.65*sin(PI*f);c.strokeStyle='#dafbff';c.lineWidth=.55;
    c.beginPath();c.arc(9+4*sin(11*f+i),h*(1-f),.7+i*.17,.3,5);c.stroke();
   }
  });
 }
 switch(id){
  case 'garage': ripple('portal',982,496,19,60);ripple('portal',1125,495,19,60);break;
  case 'studio':region(null,758,368,38,38,(c,t)=>{
   c.translate(19,19);c.rotate(Math.floor(t)*tau/60);c.fillStyle='#8c301d';c.fillRect(-.44,-16,.88,20);
  });break;
  case 'arcade':region('tetris',474,188,35,60,(c,t,w,h,tile)=>{
   c.fillStyle='#040e24';c.fillRect(0,6,w,23);
   c.drawImage(tile,4,14,60,44,2,7+Math.floor(t*2%4)*9,30,22);
  });break;
  case 'diner':region('sunshine',209,93,26,18,(c,t)=>{
   c.globalCompositeOperation='screen';c.fillStyle='rgba(255,195,82,'+(.5+.43*sin(t*3))+')';
   c.beginPath();c.ellipse(6,7,3,5,-.4,0,tau);c.fill();
  });break;
  case 'museum':region('lumiere',779,455,75,132,(c,t)=>{
   const p=t*.09%1;
   c.globalAlpha=sin(p*PI);c.translate(38+28*sin(p*8),131*p);c.rotate(t*2);
   c.fillStyle='#891126';c.beginPath();c.ellipse(0,0,6,2+1.5*sin(t*4),.4,0,tau);c.fill();
  });break;
  case 'space':ripple('stargate',443,191,63,101);break;
  case 'attic':bubbles('nemo',765,105,73);break;
  case 'manga':region(null,972,395,83,63,(c,t,w,h,tile)=>{
   c.clip(new Path2D('M5 23L17 4 25 25Z M51 27L62 8 73 28Z M6 32Q39 47 77 36Q43 83 6 32'));
   c.drawImage(tile,0,0,w,h);c.globalCompositeOperation='multiply';
   c.fillStyle='rgba(255,150,35,'+(.37+.2*sin(t*8)+.15*sin(t*15))+')';c.fillRect(0,0,w,h);
  });break;
  case 'video':screen(null,717,73,58,47);break;
  case 'train':region('twilight',795,59,91,75,(c,t,w,h,tile)=>{
   const d=1.6*sin(t*2);c.beginPath();c.ellipse(45,40,9,8,0,0,tau);c.clip();c.drawImage(tile,d,0,w,h);
  });break;
  case 'fair':reel(null,816,242,38,38,.085);break;
  case 'harbor':bubbles('jaws',918,192,64);break;
  case 'garden':region(null,774,167,65,188,(c,t)=>{
   for(let i=0;i<5;i++){
    c.globalAlpha=Math.max(0,sin(1.7*t+i*3))**3;c.shadowBlur=9;c.shadowColor=c.fillStyle='#ffec84';
    c.beginPath();c.arc(32+23*sin(t*.5+4*i),24+i*34+14*cos(t*.8+i),1.2,0,tau);c.fill();
   }
  });break;
  case 'music':for(const x of [74,116])reel(null,x,238,20,29,1.36);break;
  case 'winter':hearth(0,330,96,123);break;
  case 'terror-archive':for(const [i,x] of [682,728,739,748].entries())region('bateshouse',x,i?535:542,7,19,(c,t,w,h)=>{
   c.globalAlpha=.94*Math.min(1,Math.max(0,3*sin(t*.67-i*.85)));
   c.fillStyle='#201713';c.fillRect(0,0,w,h);
  });break;
  case 'terror-manor':hearth(625,412,62,97);screen('poltergeist',515,224,102,77);break;
  case 'terror-games':screen('outlast',179,443,61,41,true);break;
  case 'genre-creatures':bubbles(null,665,459,141);bubbles(null,787,459,141);break;
  case 'genre-detectives':reel(null,201,52,7,7,4);break;
  case 'genre-comedies':region(null,419,231,74,78,(c,t)=>{
   for(let i=0;i<24;i++){
    const f=(i/24+t*.55)%1;
    c.fillStyle='rgba(240,239,237,'+(.08*(1-f)*Math.max(0,sin(t*1.6-f)))+')';
    c.filter='blur(4px)';c.beginPath();c.arc(36+f*16*sin(6*f-2*t),76-72*f,2+10*f,0,tau);c.fill();
   }
  });break;
  case 'crime-cold-cases':for(const x of [603,701])reel('mindtapedeck',x,508,44,33,1.12);break;
  case 'crime-hotel':region('vertigospiral',624,417,177,170,(c,t,w,h,tile)=>{
   c.translate(90,85);c.rotate(.032*sin(t*1.8));c.drawImage(tile,-90,-85,w,h);
  });break;
 }
 return {draw(t){for(const job of jobs)job(t)},show(on){for(const n of extras)n.hidden=!on},clear(){for(const n of extras)n.remove()}};
}
