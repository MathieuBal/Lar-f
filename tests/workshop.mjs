import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {isRoom} from '../docs/rooms.mjs';
import {SCENES} from '../docs/scene-layout.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
const url=process.env.LAREF_URL||'http://localhost:8147/docs/';
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(30000);
 await page.goto(url);
 await page.locator('#open-3d').tap();
 assert.equal(await page.locator('.picker-item:visible').count(),SCENES.filter(isRoom).length);
 await page.tap('#picker-scene-garage');
 await page.waitForSelector('#pins button',{state:'attached'});
 await page.locator('#pause3d').tap();
 assert.equal(await page.locator('#pause3d').getAttribute('aria-pressed'),'false');
 assert.equal(await page.locator('[data-clue]').count(),17);
 await page.locator('#pins3d').tap();
 const car=page.locator('[data-clue=delorean]');
 await car.waitFor();
 const start=await car.boundingBox();
 const client=await page.context().newCDPSession(page);
 const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await touch('touchStart',320,320);await touch('touchMove',190,310);await touch('touchMove',50,320);await touch('touchEnd');
 await page.waitForFunction(()=>document.querySelector('[data-clue=delorean]').hidden);
 assert.ok(!await page.locator('#inspect').isVisible());
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 await page.locator('#home3d').tap();await car.waitFor();
 await page.locator('#pins3d').tap();
 await page.touchscreen.tap(start.x+22,start.y+33);
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'delorean');
 await page.locator('#answer').fill('Retour vers le futur');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 17');
 // Look left toward the lit bench. No marker is enabled or used for the tap.
 await touch('touchStart',40,380);await touch('touchMove',190,380);await touch('touchMove',340,380);await touch('touchEnd');
 await touch('touchStart',50,380);await touch('touchMove',145,380);await touch('touchMove',200,380);await touch('touchEnd');
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/vrbench.png'});
 await page.touchscreen.tap(200,383);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'mask');
 await page.locator('#answer').fill('Breaking Bad');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'2 / 17');
 await page.tap('#swap3d');await page.tap('#picker-scene-studio');
 await page.waitForSelector('[data-clue=friends]',{state:'attached'});
 assert.equal(await page.locator('[data-clue]').count(),16);
 await page.touchscreen.tap(195,425);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'friends');
 await page.locator('#answer').fill('Friends');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 16');
 await page.tap('#swap3d');await page.tap('#picker-scene-arcade');
 await page.waitForSelector('[data-clue=tetris]',{state:'attached'});
 assert.equal(await page.locator('[data-clue]').count(),17);
 await page.touchscreen.tap(195,350);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'tetris');
 await page.locator('#answer').fill('Tetris');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 17');
 await page.tap('#swap3d');await page.tap('#picker-scene-diner');
 await page.waitForSelector('[data-clue=pulp]',{state:'attached'});
 assert.equal(await page.locator('[data-clue]').count(),14);
 await page.touchscreen.tap(195,422);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'pulp');
 await page.locator('#answer').fill('Pulp Fiction');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 14');
 await page.tap('#swap3d');await page.tap('#picker-scene-museum');
 await page.waitForSelector('[data-clue=lumiere]',{state:'attached'});
 assert.equal(await page.locator('[data-clue]').count(),14);
 await page.touchscreen.tap(195,401);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'lumiere');
 await page.locator('#answer').fill('La Belle et la Bête');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 14');
 await page.tap('#swap3d');await page.tap('#picker-scene-space');
 await page.waitForSelector('[data-clue=hal]',{state:'attached'});
 assert.equal(await page.locator('[data-clue]').count(),14);
 await page.touchscreen.tap(195,485);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'hal');
 await page.locator('#answer').fill('2001');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 14');
 await page.tap('#swap3d');await page.tap('#picker-scene-attic');
 await page.waitForSelector('[data-clue=up]',{state:'attached'});
 assert.equal(await page.locator('[data-clue]').count(),14);
 await page.touchscreen.tap(195,435);
 await page.locator('#inspect[open]').waitFor();
 assert.equal(await page.locator('#inspect').getAttribute('data-reference'),'up');
 await page.locator('#answer').fill('Là-haut');await page.locator('#answer').press('Enter');
 await page.locator('#next').tap();
 assert.equal(await page.locator('#found3d').textContent(),'1 / 14');
 await page.tap('#swap3d');await page.tap('#picker-scene-garage');
 await page.waitForSelector('[data-clue=mask]',{state:'attached'});
 assert.equal(await page.locator('#found3d').textContent(),'2 / 17');
 await page.locator('#leave').tap();
 assert.equal(await page.locator('#score').textContent(),'08');
 console.log('Breaking Bad, mobile drag, pause, ray pick, score and exit OK');
 await page.close();
 for(const room of SCENES.filter(isRoom)){
 const p=await browser.newPage({viewport:{width:960,height:590},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.click('.visit');await p.click('#picker-scene-'+room.id);
 await p.waitForSelector('#pins button',{state:'attached'});
 await p.locator('#pins3d').click();
 const seen=new Set();
 const twoRows=['arcade','diner','museum','space','attic'].includes(room.id);
 if(['space','attic'].includes(room.id))for(let j=0;j<2;j++)await p.keyboard.press('ArrowDown');
 await p.keyboard.press(twoRows?'ArrowDown':'ArrowUp');
 for(let i=0;i<(twoRows?17:9);i++){
  if(i===8&&twoRows)for(let j=0;j<3;j++)await p.keyboard.press('ArrowUp');
  await p.waitForTimeout(450);
  const ids=await p.locator('#pins button:visible').evaluateAll(nodes=>nodes.filter(n=>{
   const r=n.getBoundingClientRect();return r.x>20&&r.x<900&&r.y>10&&r.y<510;
  }).map(n=>n.dataset.clue));
  // Record projected positions, then remove the assist layer before picking.
  const positions=await p.locator('#pins button:visible').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>{
   const r=n.getBoundingClientRect();return [n.dataset.clue,[r.x+r.width/2,r.y+r.height/2]];
  })));
  await p.locator('#pins3d').click();await p.locator('#pins button:visible').first().waitFor({state:'hidden'});
  for(const id of ids){
   if(seen.has(id))continue;
   const [x,y]=positions[id];
   for(const [dx,dy] of [[0,0],[0,9],[-8,0],[9,-7],[-13,10],[0,19]]){
    await p.mouse.click(x+dx,y+dy);
    if(await p.locator('#inspect').isVisible())break;
   }
   if(!await p.locator('#inspect').isVisible())continue;
   assert.equal(await p.locator('#inspect').getAttribute('data-reference'),id);
   assert.ok(await p.locator('#inspect-art canvas').first().evaluate(c=>c.width>20&&c.height>20&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((n,i)=>i%4===3&&n>100)),id+' inspection');
   await p.locator('[data-close=inspect]').click();seen.add(id);
  }
  await p.locator('#pins3d').click();await p.mouse.move(489,310);await p.mouse.wheel(0,227);
 }
 console.log('Reached',seen.size,'items');
 assert.deepEqual([...seen].sort(),Object.keys(room.placements).sort());
 await p.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
