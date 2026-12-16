/* Run against an isolated local game, never the live save. */
'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');
assert.equal(base.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
const saved=JSON.stringify({x:994,y:13,daytime:61125,worldLayout:3000,wood:74,health:100,
 campClearingDone:true,haigenLastVisit:Date.now(),lastSavedAt:Date.now(),
 haigenLetters:Array.from({length:600},(_,i)=>({text:'Test letter '+i,read:false}))});
(async()=>{
 const useWebkit=process.env.BROWSER==='webkit';
 const browser=await (useWebkit?webkit:chromium).launch({headless:true,
  ...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:useWebkit?{}:{channel:'chrome'}),
  ...(useWebkit?{}:{args:['--no-sandbox']})});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:665},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,saved})=>{
   if(!sessionStorage.getItem('startupQA')){localStorage.setItem(key,saved);sessionStorage.setItem('startupQA','1');}
  },{key,saved});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'text/javascript'}));
  const module='**/family-resident-ai.js?*';
  // A dependency failed after the stock page and its early HUD were installed.
  // Let the real engine fault; don't inject a fabricated error into the banner.
  await page.route(module,r=>r.fulfill({body:'/* startup QA: unavailable dependency */',contentType:'text/javascript'}));
  await page.goto(base.href,{waitUntil:'domcontentloaded'});
  await page.locator('#worldError').waitFor({state:'visible'});
  const first=await page.locator('#worldError').textContent();
  assert.match(first,/load|HaigenFamilyResidentAI/i);
  await page.waitForTimeout(5600);
  assert.equal(await page.locator('#worldError').textContent(),first,'The first failure must not be overwritten by an uninitialised UI timer');
  assert.ok(!errors.some(e=>/controlledSibling/.test(e)),JSON.stringify(errors));
  assert.ok(await page.evaluate(({key,saved})=>localStorage.getItem(key)===saved,{key,saved}),'Failed boot must leave a valid save byte-for-byte intact');
  await page.unroute(module);
  const retry=page.getByRole('button',{name:'Reload game'});
  await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),retry.tap()]);
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady,null,{timeout:25000});
  assert.equal(await page.locator('#worldError').isVisible(),false);
  assert.equal(await page.evaluate(()=>window.__v127Bridge.snapshot().wood),74);
  assert.equal(await page.evaluate(()=>window.__v127Bridge.snapshot().day),340);
  console.log('Preserved the real startup error and all save bytes; the same tab reloaded Day 340 correctly.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
