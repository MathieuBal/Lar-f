import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {SCENES} from '../docs/scene-layout.mjs';
import {isRoom} from '../docs/rooms.mjs';
import {KEY} from '../docs/engine.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const url=process.env.LAREF_URL||'http://localhost:8147/docs/';
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[],requested=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',req=>requested.push(req.url()));
 await page.goto(url);
 const rooms=SCENES.filter(isRoom);
 for(const room of rooms){
  const ids=Object.keys(room.placements);
  await page.evaluate(({id,clue,key})=>{
   localStorage.setItem('labz:garage:scene',id);
   localStorage.setItem(key,JSON.stringify({[clue]:{status:'found',hints:0}}));
  },{id:room.id,clue:ids[0],key:KEY});
  await page.reload();
  await page.waitForSelector('[data-clue="'+ids[0]+'"].done',{state:'attached'});
  assert.equal(new URL(page.url()).hash,'#'+room.id+'-3d');
  assert.equal(await page.locator('#found3d').textContent(),'1 / '+ids.length);
  assert.equal(await page.locator('.room-tab').count(),SCENES.length);
  assert.equal(await page.locator('.picker-item').count(),SCENES.length);
  await page.tap('#leave');await page.tap('#nav-scenes');
  const card=page.locator('#picker-scene-'+room.id);
  assert.match(await card.textContent(),/3D/);
  await card.tap();
  await page.waitForSelector('[data-clue="'+ids[0]+'"].done',{state:'attached'});
  await page.tap('#leave');
  console.log(room.id,'save, picker, score OK');
 }
 for(const s of rooms)assert.ok(!requested.includes(new URL(s.image,url).href),s.image);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
