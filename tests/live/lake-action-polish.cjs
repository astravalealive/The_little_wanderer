'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['phone',390,844],['tablet',1024,768]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const rs=await r.fetch(),src=await rs.text(),mark=' window.__v127Bridge={';assert.ok(src.includes(mark));
    await r.fulfill({response:rs,body:src.replace(mark,`
     function stageLake(x,y,dir){
      Object.assign(state,{x,y,resting:false,autonomy:false,clothingLevel:3,energy:100,health:100,hunger:100,daytime:76});
      playerMotion.dir=dir;playerMotion.moving=false;
      cam.x=x;cam.y=y;cameraDetached=true;cameraLastPanAt=performance.now();look.x=0;look.y=0;
     }
     window.lakePolishQA={
      gather(){
       const options=objects.filter(o=>o.type==='bush'&&berryReady(o)&&rbWoodland(o.x,o.y)&&o.x<2000&&o.y<2250);
       for(const o of options){
        const x=o.x-6,y=o.y+24;
        if(blockedBySolid(x,y)||!drySceneryGround(x,y,4)||campfireAt(x,y,112)||dist({x,y},einar)<78||
         (foodStore?.ready&&dist({x,y},foodStore)<130)||dist({x,y},firstFire)<132||
         dist({x,y},landingSite())<210)continue;
        stageLake(x,y,'left');equipTool('hands');silenceWorldToast();return o.id;
       }
       throw Error('No dry ready bush');
      },
      jetty(){
       state.jettyBuilt=true;
       const d=jettyDeck(),x=d.x+d.ux*112,y=d.y+d.uy*112;
       stageLake(x,y,'right');state.fishingRod=true;state.tools.rod=true;equipTool('rod');silenceWorldToast();
       return {standing:onJetty(x,y)&&walkingLakeLevel(x,y)>1&&!blockedBySolid(x,y),under:fishableWaterAt(x,y)};
      },
      audit(){
       const shelf=[],deep=[];
       for(let i=0;i<36;i++)for(const depth of [.32,.62,.84]){
        const p=lakeEdgePoint(i*Math.PI/18,depth);
        p.x+=lakeDeepArt.dx;p.y+=lakeDeepArt.dy;
        if(fishableWaterAt(p.x,p.y)!=='lake'||onJetty(p.x,p.y))continue;
        const cast=fishingSpot(p.x,p.y)?.water==='lake';
        if(haigenLakeBasinLevel(p.x,p.y)<lakeDeepArt.edge)deep.push(cast);
        else if(!blockedBySolid(p.x,p.y,true))shelf.push(cast);
       }
       return {shelf,deep};
      },
      read(){
       const c=state.rodCast,r=window.__haigenRodProbe;
       return {render:window.__haigenSpriteProbe,rod:r,sound:soundMode,berries:state.berries,bite:state.biteNotified,
        cast:c?{x:c.x,y:c.y,water:c.water,deck:onJetty(c.x,c.y),delay:state.biteAt-state.castAt}:null,
        bag:state.fish,ledger:state.fishLifecycle.rodFish,stock:draw.lakeFishSchools?lakeWildlifeAPI.totalFish(draw.lakeFishSchools):null};
      }
     };
    `+mark)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.lakePolishQA?.read().stock>24,null,{timeout:75000});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   const read=()=>p.evaluate(()=>lakePolishQA.read());
   const snap=async name=>{if(process.env.LAKE_ACTION_OUT){fs.mkdirSync(process.env.LAKE_ACTION_OUT,{recursive:true});await p.screenshot({path:process.env.LAKE_ACTION_OUT+'/'+profile+'-'+name+'.png'});}};
   const act=p.locator('#interactBtn'),tool=p.locator('#useBtn');
   await p.evaluate(()=>lakePolishQA.gather());
   await p.waitForFunction(()=>lakePolishQA.read().render?.source==='haigen_level_03_sprite_sheet');
   const before=await read();await act.tap();
   await p.waitForFunction(()=>lakePolishQA.read().render?.pose==='gather'&&lakePolishQA.read().render?.depth>.6);
   const bent=await read();assert.equal(bent.render.source,before.render.source);assert.equal(bent.render.ground,before.render.ground);
   assert.equal(bent.berries,before.berries+3);
   await snap('gather');
   const spot=await p.evaluate(()=>lakePolishQA.jetty());assert.deepEqual(spot,{standing:true,under:'lake'});
   await p.waitForFunction(()=>lakePolishQA.read().rod?.stage==='ready');
   assert.equal((await read()).sound,0,'no sound provides the signal');
   assert.equal((await read()).render.source,'haigen_level_03_sprite_sheet');
   await tool.tap();await p.waitForFunction(()=>lakePolishQA.read().rod?.stage==='cast');
   const cast=await read();assert.ok(cast.cast&&cast.cast.water==='lake'&&!cast.cast.deck);
   assert.ok(cast.cast.delay>=5500&&cast.cast.delay<=9500);
   assert.equal(cast.render.source,'haigen_level_03_sprite_sheet');
   await snap('cast');
   await tool.tap();await p.waitForFunction(()=>lakePolishQA.read().rod?.stage==='reel');
   const early=await read();assert.equal(early.bag,cast.bag);assert.equal(early.ledger,cast.ledger);assert.ok(early.cast);
   assert.notDeepEqual(cast.rod.tip,early.rod.tip);
   await p.waitForFunction(()=>lakePolishQA.read().bite&&lakePolishQA.read().rod?.stage==='bite'&&
    document.querySelector('#useBtn').getAttribute('aria-label')==='Reel in'&&document.querySelector('#useBtn').classList.contains('is-ready'),null,{timeout:12000});
   await snap('bite');
   const bite=await read();assert.ok(bite.rod.line);
   await tool.tap();await p.waitForFunction(()=>lakePolishQA.read().rod?.stage==='land');
   const landed=await read(),n=landed.bag-bite.bag;
   assert.ok(n>=1&&n<=2);assert.equal(bite.stock-landed.stock,n);assert.equal(landed.ledger-bite.ledger,n);
   assert.equal(landed.cast,null);assert.equal(landed.render.source,'haigen_level_03_sprite_sheet');
   await snap('land');
   await tool.tap();const again=await read();
   assert.equal(again.bag,landed.bag);assert.equal(again.ledger,landed.ledger);
   const checks=await p.evaluate(()=>lakePolishQA.audit());
   assert.ok(checks.shelf.length>12&&checks.shelf.every(Boolean),'the shelf can be fished on foot');
   assert.ok(checks.deep.length>12&&checks.deep.every(v=>!v),'the dark basin still needs a boat for access');
   assert.deepEqual(errors,[]);
   console.log(profile+' matched outfit, true quiet bite '+cast.cast.delay+' ms, cast/reel/land, off-deck float, stock delta '+n+', no duplicate');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
