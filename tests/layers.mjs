import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {isBoard} from '../docs/rooms.mjs';
import {SCENES} from '../docs/scene-layout.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.LAREF_URL||'http://localhost:8147/docs/';
const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']
});
const errors=[];
const ready=page=>page.waitForFunction(()=>document.querySelector('#racks .hotspot')&&
 !document.querySelector('#racks').inert&&document.querySelector('#scene-image').naturalWidth>0);
try{
 const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 mobile.on('pageerror',err=>errors.push(err.message));
 await mobile.goto(url);await ready(mobile);
 await mobile.waitForSelector('[data-prop="naruto"]');
 await mobile.locator('#prop-naruto').tap();
 const box=await mobile.locator('#inspect-art').boundingBox();
 const client=await mobile.context().newCDPSession(mobile);
 const touch=(type,dx=0,dy=0)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width/2+dx,y:box.y+box.height/2+dy}]});
 await touch('touchStart');await touch('touchMove',65,-34);await touch('touchMove',90,-42);
 await mobile.waitForFunction(()=>document.querySelector('#inspect-art').style.getPropertyValue('--beam'));
 await touch('touchEnd');
 await mobile.waitForFunction(()=>!document.querySelector('#inspect-art').style.getPropertyValue('--beam'));
 await mobile.locator('[data-close="inspect"]').tap();
 await mobile.locator('#motion').tap();
 assert.equal(await mobile.locator('.piece:visible').count(),0);
 await mobile.locator('#motion').tap();
 await mobile.emulateMedia({reducedMotion:'reduce'});
 await mobile.waitForSelector('.plate',{state:'hidden'});
 await mobile.close();
 console.log('Touch tilt, return, pause and reduced motion OK');
 const desktop=await browser.newPage({viewport:{width:1280,height:940}});
 desktop.on('pageerror',err=>errors.push(err.message));
 await desktop.goto(url);await ready(desktop);
 for(const scene of SCENES.filter(isBoard)){
  await desktop.locator('#scene-tab-'+scene.id).click();await ready(desktop);
  await desktop.waitForFunction(n=>document.querySelectorAll('[data-prop]').length===n,Object.keys(scene.placements).length);
  await desktop.mouse.move(944,524);
  await desktop.waitForTimeout(210);
  assert.deepEqual(errors,[]);
  assert.equal(await desktop.locator('.piece[data-prop]:visible').count(),Object.keys(scene.placements).length);
  if(process.env.SHOTS&&['terror-manor','winter','crime-cold-cases','arcade'].includes(scene.id))
   await desktop.locator('#racks').screenshot({path:process.env.SHOTS+'/'+scene.id+'.png'});
 }
 await desktop.close();
 console.log('All classic prop layers mounted');
 // Loading failure is recoverable without dismissing or reselecting a board.
 const page=await browser.newPage();
 let first=true;
 await page.route('**/art/manga-night.webp',route=>{
  if(first){first=false;return route.abort();}
  return route.continue();
 });
 await page.goto(url);
 await page.locator('#retry-scene').waitFor();
 assert.equal(await page.locator('#racks').evaluate(el=>el.inert),true);
 await page.locator('#retry-scene').click();await ready(page);
 assert.equal(await page.locator('#retry-scene').isVisible(),false);
 await page.close();
 assert.deepEqual(errors,[]);
 console.log('Retry after forced image error OK');
}finally{await browser.close();}
