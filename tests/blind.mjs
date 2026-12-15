import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {KEY} from '../docs/engine.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const url=process.env.LAREF_URL||'http://localhost:8147/docs/';
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'test-objets.html');
 const seen=new Set();
 for(let i=0;i<30;i++){
  await p.waitForSelector('#guess:visible');
  assert.equal(await p.textContent('#title'),'À quelle œuvre penses-tu ?');
  assert.ok(await p.locator('canvas').evaluate(c=>c.width>100&&c.height>100));
  if(i===0){
   await p.fill('#answer','Une autre idée');
   await p.tap('#guess .primary');
  }else await p.tap('#skip');
  seen.add(await p.textContent('#title'));
  await p.tap(i%2?'#unknown':'#miss');
 }
 assert.equal(seen.size,30);
 assert.match(await p.textContent('#stats'),/0 reconnues sur 15/);
 assert.equal(await p.evaluate(key=>localStorage.getItem(key),KEY),null);
 assert.deepEqual(errors,[]);
 console.log('30 distinct blind trials, no score changes');
}finally{await browser.close()}
