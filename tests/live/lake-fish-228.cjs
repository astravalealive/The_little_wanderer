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
 assert.ok(Number(ver.build)>=427,'build must be at least V427 for lake fish');
 assert.match(engine,/lakeFishSpeciesCatalog/);
 assert.match(engine,/drawNordicFishSprite/);
 assert.match(engine,/pickLakeFishSpecies/);
 assert.match(engine,/lakeFishThreats/);
 assert.match(engine,/species:'perch'|id:'perch'/);
 assert.match(engine,/id:'char'/);
 assert.match(engine,/id:'minnow'/);
 assert.match(engine,/id:'pikelet'/);
 assert.match(engine,/fishLifecycle/);
 assert.match(engine,/wandererV127PreviewSave/);
 assert.doesNotMatch(engine,/ellipse\(0,0,14,6,body\)/);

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
 await page.goto(`http://127.0.0.1:${port}/haigen.html?v=228qa`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady,undefined,{timeout:45000});
 // Boot may write a provisional save before the first lake render initializes
 // fishLifecycle. Assert a real, later serialized lake snapshot rather than
 // declaring that provisional save to be a broken fish schema.
 await page.waitForFunction(()=>{
  const raw=localStorage.getItem('wandererV127PreviewSave');
  const life=raw?JSON.parse(raw).fishLifecycle:null;
  return !!life&&Array.isArray(life.clutches)&&Array.isArray(life.stock);
 },undefined,{timeout:15000});
 const info=await page.evaluate(()=>{
  const raw=localStorage.getItem('wandererV127PreviewSave');
  const state=raw?JSON.parse(raw):null;
  return {
   build:window.__haigenBuild,
   saveKey:'wandererV127PreviewSave',
   hasLifecycle:!!(state&&state.fishLifecycle&&typeof state.fishLifecycle==='object'),
   clutchArray:Array.isArray(state?.fishLifecycle?.clutches),
   stockArray:Array.isArray(state?.fishLifecycle?.stock),
   fishCount:Number(state?.fish)||0,
   osprey:state?.ospreyFamily&&typeof state.ospreyFamily==='object'
  };
 });
 assert.ok(info.build>=427);
 assert.equal(info.hasLifecycle,true);
 assert.equal(info.clutchArray,true);
 assert.equal(info.stockArray,true);
 assert.ok(!errors.length,'page errors '+JSON.stringify(errors));
 await browser.close();
 server.close();
 console.log('PASS Job 228 lake fish: Nordic species, schooling hooks, V427 identity, save schema intact');
})().catch(e=>{console.error(e);process.exit(1)});
