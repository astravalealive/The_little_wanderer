'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.EMBER_COMMONS_URL||'http://127.0.0.1:8767/ember-playtest.html';
const out=process.env.EMBER_COMMONS_OUT||'/tmp/ember-commons-qa';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 try{
  const page=await b.newPage({viewport:{width:1024,height:768},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  if(process.env.EMBER_COMMONS_INTERIOR_OVERRIDE)await page.route('**/ember-playtest-interior.js?*',r=>r.fulfill({
   path:process.env.EMBER_COMMONS_INTERIOR_OVERRIDE,contentType:'application/javascript'
  }));
  await page.route(/\/(haigen-engine-v588|ember-playtest-engine)\.js\?/,async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));
   await r.fulfill({response,body:source.replace(mark,`
    window.commonsQA={
     stage(){
      const g=emberInteriorAPI.gates.great;
      const p=emberInteriorAPI.artPoint(...(g.threshold?[g.threshold[0],g.threshold[1]+13]:g.approach.at(-2)));
      state.x=cam.x=p.x;state.y=cam.y=p.y;state.daytime=48;state.autonomy=false;state.resting=false;cameraDetached=false;emberGateCooldown=0;
     },
     walk(points){
      for(const [x,y] of points){
       for(let i=0;i<500;i++){
        if(!emberRoom)return false;
        const dx=x-emberRoom.x,dy=y-emberRoom.y,d=Math.hypot(dx,dy);if(d<2.5)break;
        joy={x:dx/d,y:dy/d};updateEmberInterior(Math.min(40,d*4.3));
       }
       if(!emberRoom||Math.hypot(x-emberRoom.x,y-emberRoom.y)>5){joy={x:0,y:0};return {point:[x,y],actual:emberRoom};}
      }
      joy={x:0,y:0};return true;
     },
     read(){return emberRoom?{...emberRoom,area:emberInteriorAPI.area(emberRoom.x,emberRoom.y),target:emberInteriorAPI.target(emberRoom.x,emberRoom.y)}:null;}
    };
   `+mark)});
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.commonsQA,undefined,{timeout:45000});
  await page.evaluate(()=>commonsQA.stage());
  const walkIn=url.includes('ember-playtest.html');
  if(walkIn)await page.keyboard.down('ArrowUp');else await page.keyboard.press('Space');
  await page.waitForFunction(()=>commonsQA.read()?.area==='Gatehall',undefined,{timeout:12000});
  if(walkIn)await page.keyboard.up('ArrowUp');
  const walk=async points=>{const r=await page.evaluate(p=>commonsQA.walk(p),points);assert.equal(r,true,JSON.stringify(r));};
  await walk([[638,755],[790,755],[920,755],[1088,764]]);
  assert.equal(await page.evaluate(()=>commonsQA.read().area),'Mess Hall');
  assert.equal(await page.evaluate(()=>commonsQA.read().target.label),'Mess table');
  await page.screenshot({path:path.join(out,'ember-mess-hall.png'),timeout:45000});
  await page.keyboard.press('Space');
  assert.match(await page.locator('#toast').textContent(),/Four places/);
  await walk([[1220,755],[1220,870],[1212,930],[1205,995],[950,1002]]);
  assert.equal(await page.evaluate(()=>commonsQA.read().area),'Bunkroom');
  assert.equal(await page.evaluate(()=>commonsQA.read().target.label),'Dwarves’ bunks');
  await page.screenshot({path:path.join(out,'ember-bunkroom.png'),timeout:45000});
  await page.keyboard.press('Space');
  assert.match(await page.locator('#toast').textContent(),/Four wool blankets/);
  await page.setViewportSize({width:393,height:668});
  await page.waitForTimeout(350);
  await page.screenshot({path:path.join(out,'ember-bunkroom-phone.png'),timeout:45000});
  await walk([[1205,995],[1212,930],[1220,870],[1220,755],[920,755],[790,755],[638,755]]);
  assert.equal(await page.evaluate(()=>commonsQA.read().area),'Gatehall');
  assert.deepEqual(errors,[]);
  console.log('PASS: entered Great Gate, walked to both new chambers, inspected table and bunks, and returned through the entrance hall.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
