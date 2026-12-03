/* The canonical game, real storage keys, isolated browser contexts. No live player data. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const fixture=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','never seed a public game origin');
assert.equal(url.pathname,'/haigen.html','test the canonical entry');
assert.equal(url.search,'','do not enable game reset or test flags');
const primary='wandererV127PreviewSave',legacy='wandererV126PreviewSave',backup='wandererV127CorruptBackup';
const original=JSON.stringify(fixture),bad='{"wood":37,"incaMind":',olderBad='{"preexisting":"damaged"';
const haigenStock=['wood','stone','berries','mushrooms','food'];
function checkStock(actual){
 for(const k of haigenStock)assert.equal(actual[k],fixture[k],'Haigen '+k);
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [mode,entries] of [
   ['existing save',[[primary,original]]],
   ['damaged primary / valid legacy',[[primary,bad],[legacy,original]]],
   ['damaged primary / earlier backup',[[primary,bad],[legacy,original],[backup,olderBad]]]
  ]){
   const ctx=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
   await ctx.addInitScript(({entries,origin})=>{
    if(location.origin!==origin||sessionStorage.getItem('siblingSaveFixture'))return;
    for(const [k,v] of entries)localStorage.setItem(k,v);
    sessionStorage.setItem('siblingSaveFixture','seeded once');
   },{entries,origin:url.origin});
   if(process.env.JSZIP_FILE){
    await ctx.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
      r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
   }
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&
    document.getElementById('incaGoldHud')?.textContent.includes('23'),null,{timeout:45000});
   const read=()=>page.evaluate(([primary,legacy,backup])=>({
    primary:localStorage.getItem(primary),legacy:localStorage.getItem(legacy),
    backup:localStorage.getItem(backup),blocked:!!window.__haigenSaveWriteBlocked
   }),[primary,legacy,backup]);
   const haigen=page.getByRole('button',{name:'Control Haigen'});
   const inca=page.getByRole('button',{name:'Control Inca'});
   await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   checkStock(await page.evaluate(()=>window.__v127Bridge.snapshot()));
   assert.match(await page.locator('#haigenGoldHud').textContent(),/11/);
   await inca.tap();
   assert.equal(await inca.getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#incaMeter_mana').getAttribute('aria-valuenow'),'59');
   await haigen.tap();
   assert.equal(await haigen.getAttribute('aria-pressed'),'true');
   // Wait for a real autosave rather than invoking the engine or modifying state.
   if(mode.endsWith('earlier backup')){
    await page.waitForTimeout(5500);
   }else{
    await page.waitForFunction(([key,before])=>{
     const raw=localStorage.getItem(key);
     if(!raw||raw===before)return false;
     try{return Number.isFinite(JSON.parse(raw).lastSavedAt)}catch{return false}
    },[primary,original],{timeout:20000});
   }
   const first=await read();
   if(mode.startsWith('damaged'))assert.equal(first.legacy,original,'legacy bytes changed');
   if(mode.endsWith('earlier backup')){
    assert.equal(first.primary,bad,'autosave overwrote unrecovered bytes');
    assert.equal(first.backup,olderBad,'earlier backup overwritten');
    assert.equal(first.blocked,true,'protecting old backup should block writes');
   }else{
    assert.equal(first.blocked,false);
    assert.equal(first.backup,mode.startsWith('damaged')?bad:null);
    const saved=JSON.parse(first.primary);
    checkStock(saved);
    assert.equal(saved.atelier.purse,fixture.atelier.purse);
    assert.equal(saved.incaMind.coins,fixture.incaMind.coins);
    for(const [k,v] of Object.entries(fixture.incaMind.inventory))assert.equal(saved.incaMind.inventory[k],v,'Inca '+k);
    assert.ok(saved.memories.includes(fixture.memories[0]));
   }
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   checkStock(await page.evaluate(()=>window.__v127Bridge.snapshot()));
   assert.equal((await read()).backup,first.backup);
   assert.deepEqual(errors,[]);
   console.log('PASS '+mode+': both siblings selectable, inventory and recovery verified across reload.');
   await ctx.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
