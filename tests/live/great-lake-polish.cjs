'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.origin,'http://127.0.0.1:'+url.port);
assert.equal(url.pathname+url.search,'/haigen.html');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({origin,base})=>{
   if(location.origin===origin&&!sessionStorage.getItem('lakePolishFixture')){
    sessionStorage.setItem('lakePolishFixture','1');
    localStorage.setItem('wandererV127PreviewSave',JSON.stringify({...base,daytime:30,jettyBuilt:true,
     raftBuilt:true,raftBerth:'shore'}));
   }
  },{origin:url.origin,base});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.lakeQA={
     status(){const d=jettyDeck();const tip={x:d.x+d.length*d.ux,y:d.y+d.length*d.uy};
      return {d,tip,atRoot:lakeLevel(d.x,d.y),atTip:lakeLevel(tip.x,tip.y),
       deckWalk:walkingLakeLevel(tip.x-d.ux*5,tip.y-d.uy*5),
       beside:onJetty(tip.x-d.ux*10-d.uy*28,tip.y-d.uy*10+d.ux*28),
       fish:draw.lakeFishSchools?.flatMap(s=>s.fish).length,
       fishClip:draw.fishWaterClip instanceof Path2D,fishTint:draw.fishWaterAtlases instanceof WeakMap,
       raftAfloat:state.raftAfloat};
     },
     view(where){
      state.autonomy=false;state.daytime=30;cameraDetached=true;cameraZoom=1.1;
      const d=jettyDeck();
      if(where==='jetty'){
       state.x=d.x+d.ux*(d.length-12);state.y=d.y+d.uy*(d.length-12);
       cam.x=d.x+d.ux*(d.length*.70);cam.y=d.y+d.uy*(d.length*.70);
      }else if(where==='raft'){
       const r=raftEnds();const p=raftMooring(r);
       state.x=p.x;state.y=p.y;cam.x=p.x-55;cam.y=p.y;
      }else{cam.x=pond.x;cam.y=pond.y;}
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.lakeQA,null,{timeout:45000});
  await page.evaluate(()=>lakeQA.view('jetty'));
  await page.waitForFunction(()=>lakeQA.status().fishClip&&lakeQA.status().fishTint,null,{timeout:30000});
  const d=await page.evaluate(()=>lakeQA.status());
  assert.ok(d.atRoot>1&&d.atTip<.96&&d.d.length>86,JSON.stringify(d));
  assert.ok(d.deckWalk>1&&d.beside===false,'only visible decking counts as dry ground');
  assert.ok(d.fish>0);
  if(process.env.LAKE_CAPTURE)await page.screenshot({path:process.env.LAKE_CAPTURE+'-jetty.png'});
  await page.evaluate(()=>lakeQA.view('fish'));
  if(process.env.LAKE_CAPTURE)await page.screenshot({path:process.env.LAKE_CAPTURE+'-fish.png'});
  await page.evaluate(()=>lakeQA.view('raft'));
  await page.locator('#interactBtn').tap();
  assert.equal(await page.evaluate(()=>lakeQA.status().raftAfloat),true);
  if(process.env.LAKE_CAPTURE)await page.screenshot({path:process.env.LAKE_CAPTURE+'-raft.png'});
  await page.locator('#interactBtn').tap();
  assert.equal(await page.evaluate(()=>lakeQA.status().raftAfloat),false);
  assert.deepEqual(errors,[]);
  console.log('Great Lake: dry walkable jetty reaches wet end, shaded fish render inside the water layer, raft boards and disembarks by touch.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
