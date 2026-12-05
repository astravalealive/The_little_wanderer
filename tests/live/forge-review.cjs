'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {PNG}=require(process.env.PNGJS_MODULE||'pngjs');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const blocker='{"marker":"native save must stay untouched","campTier":3}';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const attempts=[['tablet',1024,768],['phone',390,844]];
  for(const [label,width,height] of attempts){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const native=await context.newPage();
   await native.goto(new URL('/haigen-version.json',url).href);
   await native.evaluate(v=>localStorage.setItem('wandererV127PreviewSave',v),blocker);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const res=await r.fetch(),js=await res.text(),mark=' window.__v127Bridge={';
    assert.ok(js.includes(mark));
    await r.fulfill({response:res,body:js.replace(mark,`
    window.reviewQA={
      snapshot(){return {room:emberRoom?{x:emberRoom.x,y:emberRoom.y,gate:emberRoom.gate}:null,view:emberRoom&&emberView(),clock:emberClock,
       crew:emberCrew.people.map(a=>a.id),phase:state.emberForgeWork?.phase,
       hall:emberInteriorAPI.floor.find(a=>a[4]==='Great Forge'&&a[2]>200)};},
      tests(){const test=emberInteriorAPI.walkable;
       return {west:test(300,365),east:test(975,365),leftWall:!test(205,371),lava:!test(625,188),gate:test(638,410),ore:test(1130,555)};},
      frame(){
       const co=document.createElement('canvas');co.width=400;co.height=116;const g=co.getContext('2d');
       g.translate(-441,-130);emberInteriorAPI.paintFlow(g,emberClock);return co.toDataURL();
      }
    };
    `+mark)});
   });
   await page.goto(new URL('/forge-review.html',url).href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.reviewQA?.snapshot().room,null,{timeout:65000});
   const info=()=>page.evaluate(()=>reviewQA.snapshot());
   const init=await info();
   assert.equal(init.room.gate,'great');
   assert.deepEqual(init.crew,[0,1,2,3]);
   assert.equal(init.hall[2],788);
   assert.ok(Object.values(await page.evaluate(()=>reviewQA.tests())).every(Boolean));
   const animated=await page.evaluate(()=>[reviewQA.frame(),reviewQA.snapshot().clock]);
   await page.waitForFunction(t=>reviewQA.snapshot().clock>t+480,animated[1],{timeout:8000});
   assert.notEqual(await page.evaluate(()=>reviewQA.frame()),animated[0]);
   // The edited current and spillhead must not paint on safe, walkable floor.
   const flow=PNG.sync.read(Buffer.from(animated[0].split(',')[1],'base64'));
   let lavaPixels=0;
   for(let y=0;y<flow.height;y++)for(let x=0;x<flow.width;x++){
    const alpha=flow.data[(y*flow.width+x)*4+3];if(!alpha)continue;
    assert.ok(x+441>=467&&x+441<815&&y+130>=146&&y+130<234,'animated art left the lava footprint');
    lavaPixels++;
   }
   assert.ok(lavaPixels>12000,'the flow paints substantial visible lava');
   const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')));
   assert.equal(save.emberVisit.gate,'great');
   assert.equal(save.marker,undefined);
   await page.locator('#forgeReviewBadge').waitFor({state:'visible'});
   if(process.env.FORGE_QA_OUT){
    fs.mkdirSync(process.env.FORGE_QA_OUT,{recursive:true});
    const out=path.join(process.env.FORGE_QA_OUT,label+'.png');
    const bytes=await page.screenshot({path:out});
    const im=PNG.sync.read(bytes);
    const warm=Array.from({length:im.width*im.height},(_,i)=>i*4).some(i=>im.data[i]>205&&im.data[i]-im.data[i+2]>120);
    assert.ok(warm,'warm forge highlights must render');
   }
   if(label==='tablet'){
    // Real touch on the normal joystick into the newly added west wing.
    const box=await page.locator('#joy').boundingBox(),cdp=await context.newCDPSession(page);
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    try{
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-46,y}]});
     await page.waitForFunction(()=>reviewQA.snapshot().room.x<340,null,{timeout:12000});
    }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    assert.ok((await info()).room.x>=253,'touch stays inside new wall');
   }
   assert.equal(await native.evaluate(()=>localStorage.getItem('wandererV127PreviewSave')),blocker);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.reviewQA?.snapshot().room,null,{timeout:65000});
   assert.ok(Math.abs((await info()).room.x-638)<1,'review session resets, not the real save');
   assert.equal(await native.evaluate(()=>localStorage.getItem('wandererV127PreviewSave')),blocker);
   assert.deepEqual(errors,[]);
   console.log(label,init.hall,init.crew,'room visible, live lava, save isolation and reset passed');
   await context.close();
  }
  const closed=await browser.newContext();
  const native=await closed.newPage();await native.goto(new URL('/haigen-version.json',url).href);
  await native.evaluate(v=>localStorage.setItem('wandererV127PreviewSave',v),blocker);
  const denied=await closed.newPage(),requests=[];
  denied.on('request',r=>requests.push(r.url()));
  await denied.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{value:window.localStorage,configurable:false});
  });
  await denied.goto(new URL('/forge-review.html',url).href,{waitUntil:'domcontentloaded'});
  await denied.getByText('This browser could not open an isolated review.').waitFor();
  assert.equal(await denied.evaluate(()=>window.__haigenWorldReady),undefined);
  assert.ok(!requests.some(u=>/haigen-engine-v588.js\?/.test(u)),'do not even load the game before isolation succeeds');
  assert.equal(await native.evaluate(()=>localStorage.getItem('wandererV127PreviewSave')),blocker);
  await closed.close();
  console.log('Unsupported storage isolation refuses to load the game; original save untouched.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
