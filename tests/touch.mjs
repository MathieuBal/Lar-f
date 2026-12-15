import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {isBoard} from '../docs/rooms.mjs';
import {SCENES} from '../docs/scene-layout.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.LAREF_URL||'http://localhost:8147/docs/';
const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM||undefined,
 args:['--no-sandbox']
});
const errors=[];
const ready=page=>page.waitForFunction(()=>document.querySelector('#racks .hotspot')&&
 !document.querySelector('#racks').inert&&document.querySelector('#scene-image').naturalWidth>0);
try{
 for(const config of [
  {viewport:{width:320,height:690},isMobile:true,hasTouch:true},
  {viewport:{width:390,height:844},isMobile:true,hasTouch:true},
  {viewport:{width:1280,height:940},isMobile:false,hasTouch:false}
 ]){
  const page=await browser.newPage(config);
  const tap=(x,y)=>config.hasTouch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url);await ready(page);
  let count=0;
  for(const s of SCENES.filter(isBoard)){
   if(config.hasTouch){await page.locator('#nav-scenes').tap();await page.locator('#picker-scene-'+s.id).tap();}
   else await page.locator('#scene-tab-'+s.id).click();
   await ready(page);
   assert.equal(await page.locator('#room-title').textContent(),s.title);
   assert.ok(await page.locator('#scene-image').evaluate(img=>Math.abs(img.naturalWidth/img.naturalHeight-1.5)<.004),s.id+' image proportions');
   const control=page.locator('#show-targets');
   await control.click();
   assert.equal(await control.getAttribute('aria-pressed'),'true');
   await control.click();
   assert.equal(await control.getAttribute('aria-pressed'),'false');
   for(const id of Object.keys(s.placements)){
    const btn=page.locator('#prop-'+id);
    await btn.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
    const box=await btn.boundingBox();
    assert.ok(box?.width>0&&box?.height>0,s.id+'/'+id);
    await tap(box.x+box.width/2,box.y+box.height/2);
    assert.equal(await page.locator('#inspect').getAttribute('open'),'',s.id+'/'+id+' did not open');
    assert.equal(await page.locator('#inspect').getAttribute('data-reference'),id,s.id+'/'+id+' opened a different clue');
    await page.locator('[data-close="inspect"]').click();
    count++;
   }
  }
  console.log(config.viewport.width+'px: '+count+' actual '+(config.hasTouch?'touches':'clicks')+' opened the correct clue across '+(SCENES.filter(isBoard).length)+' boards');
  if(config.viewport.width===390){
   await page.locator('#nav-scenes').tap();await page.locator('#picker-scene-crime-cold-cases').tap();
   await ready(page);
   await page.locator('#prop-dexterslides').tap();
   await page.locator('#answer').fill('Dexter');await page.locator('#answer').press('Enter');
   assert.match(await page.locator('#feedback').textContent(),/identifié/);
   await page.reload();await ready(page);
   assert.ok(await page.locator('#prop-dexterslides').evaluate(el=>el.classList.contains('done')));
   await page.locator('#nav-scenes').tap();await page.locator('#picker-scene-terror-archive').tap();
   await ready(page);
   assert.ok(await page.locator('#prop-dexterslides').evaluate(el=>el.classList.contains('done')));
   assert.equal(await page.locator('#score').textContent(),'01');
  }
  await page.close();
 }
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
 console.log('Retry after forced image error, Dexter answer and shared score after reload OK');
}finally{await browser.close();}
