'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const shots=process.env.EMBER_QA_OUT;
const sheets=['ember-chamber-architecture.webp','ember-rooms-fittings.webp','ember-smelter-review.webp'];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const mode of ['missing','transient']){
   const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
   const errors=[],calls=new Map();
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',e=>{if(e.text().includes('Haigen world rendering error'))errors.push(e.text());});
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route(/ember-(chamber-architecture|rooms-fittings|smelter-review)\.webp/,r=>{
    const sheet=new URL(r.request().url()).pathname.split('/').at(-1),n=(calls.get(sheet)||0)+1;
    calls.set(sheet,n);
    if(mode==='missing'||(sheet===sheets[0]&&n===1))return r.abort('failed');
    return r.continue();
   });
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
    assert.equal(s.split(mark).length,2);
    await r.fulfill({response,body:s.replace(mark,`
     window.emberResilienceQA={
      enter(){emberEnter(emberInteriorAPI.gates.great,false,'haigen');emberRoom.x=638;emberRoom.y=399;state.autonomy=false;},
      status(){return {ready:emberLiveArt?.ready(),frames:emberLiveArt?.frameCount()||0};},
      layers(){
       const screen=document.createElement('canvas');screen.width=2350;screen.height=1190;
       const ctx=screen.getContext('2d',{willReadFrequently:true});
       const floor=emberLiveArt.paintFloorLayer(ctx,true);
       const housing=emberLiveArt.paintHousingLayer(ctx);
       const east=ctx.getImageData(2025,199,12,12).data;
       const light=ctx.getImageData(174,140,200,65).data;
       let hot=0;for(let i=0;i<light.length;i+=4)if(light[i]>185&&light[i+1]>42&&light[i+2]<145)hot++;
       return {floor,housing,painted:east[3]===255,hot};
      }
     };
    `+mark)});
   });
   const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
   assert.equal(url.hostname,'127.0.0.1');
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberResilienceQA,null,{timeout:35000});
   assert.equal(calls.size,0,'painted sheets remain lazy outside');
   await page.evaluate(()=>emberResilienceQA.enter());
   await page.waitForFunction(()=>emberResilienceQA.status().frames>2,null,{timeout:15000});
   if(mode==='missing'){
    assert.equal((await page.evaluate(()=>emberResilienceQA.status())).ready,false);
    const x=await page.evaluate(()=>emberResilienceQA.layers());
    assert.ok(x.floor&&x.housing&&x.painted&&x.hot>35,JSON.stringify(x));
    await page.waitForTimeout(3400);
    if(shots)await page.screenshot({path:shots+'/missing-sheets.jpg',quality:86});
    assert.deepEqual(sheets.map(s=>calls.get(s)),[3,3,3],'retries cap at two per sheet');
   }else{
    await page.waitForFunction(()=>emberResilienceQA.status().ready,null,{timeout:15000});
    assert.deepEqual(sheets.map(s=>calls.get(s)),[2,1,1],'only the failing sheet retries');
    if(shots)await page.screenshot({path:shots+'/recovered-sheets.jpg',quality:86});
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS Ember phone layout preserves distinct slabs, furnace and east rooms',mode);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
