'use strict';
const assert=require('node:assert/strict');
const fs=require('fs');
const http=require('http');
const path=require('path');
const {chromium}=require('playwright-core');
const {readCanonicalEntry,launchOptions}=require('./canonical-entry.cjs');

(async()=>{
 const root=path.join(__dirname,'../..');
 const {engine,version:ver}=readCanonicalEntry(root);
 assert.ok(Number(ver.build)>=428,'Job 229 homestead style requires GAME_BUILD >= 428');
 assert.match(engine,/drawHomesteadStyleLock/);
 assert.match(engine,/nearHomestead/);
 assert.match(engine,/nordicContactShadow/);
 assert.match(engine,/homesteadStyle/);
 assert.match(engine,/haigen-reference-walk-atlas|drawApprovedHaigen/);
 assert.match(engine,/drawApprovedDylan/);
 assert.match(engine,/drawApprovedSkolli/);
 assert.match(engine,/wandererV127PreviewSave/);
 assert.match(engine,/campProtectionRadius/);

 const server=http.createServer((req,res)=>{
  let rel=decodeURIComponent((req.url||'/').split('?')[0]);
  if(rel==='/')rel='/haigen.html';
  const file=path.join(root,rel.replace(/^\//,''));
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return}
  res.writeHead(200);fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const port=server.address().port;
 const browser=await chromium.launch(launchOptions());
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${port}/haigen.html?v=229qa`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady,undefined,{timeout:45000});
 await page.waitForFunction(()=>window.__v125DylanStatus?.()?.loaded&&window.__v126SkolliStatus?.()?.loaded,undefined,{timeout:30000});
 const info=await page.evaluate(()=>{
  const raw=localStorage.getItem('wandererV127PreviewSave');
  const state=raw?JSON.parse(raw):null;
  return {
   build:window.__haigenBuild,
   x:state?.x,y:state?.y,
   dylan:window.__v125DylanStatus?.()?.loaded,
   skolli:window.__v126SkolliStatus?.()?.loaded
  };
 });
 assert.equal(info.build,Number(ver.build));
 assert.ok(info.build>=428);
 assert.ok(info.dylan,'Dylan atlas must remain loaded');
 assert.ok(info.skolli,'Skölli atlas must remain loaded');
 assert.ok(!errors.length,'page errors '+JSON.stringify(errors));
 await page.screenshot({path:path.join(root,'tests/live/homestead-style-229-evidence.png')}).catch(()=>{});
 await browser.close();
 server.close();
 console.log('PASS Job 229 homestead style: V'+info.build+' identity, approved companions, save key intact');
})().catch(e=>{console.error(e);process.exit(1)});
