'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 const source=s.replace('function drawGameFeelBuildReward(p,f){','function drawGameFeelBuildReward(p,f){window.rewardFrames??=[];if(window.rewardFrames.length<200)window.rewardFrames.push(f);');
 await r.fulfill({response:res,body:source.replace(k,`
 function rewardCamera(x,y,z=.63){cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=x;cam.y=y;setCameraZoom(z);}
 window.rewardQA={
  setupHome(tier=1){
   close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;idleTime=0;state.daytime=60;state.health=100;state.campClearingDone=true;state.campTier=tier;housePreviewTier=0;
   const i=recipes.findIndex(r=>r.kind===campStages[tier].kind),r=recipes[i];state.wood=r.wood;state.woodStored=0;state.stone=r.stone;state.twigs=r.twigs||0;state.leaves=r.leaves||0;
   const g=homeExteriorGeometry(tier+1);state.x=g.doorX;state.y=g.stepY+55;rewardCamera(g.x,g.top+g.h*.64);window.rewardFrames=[];campBuild();return {i,cost:[r.wood,r.stone,r.twigs,r.leaves],...this.read()};
  },
  read(){return {serial:gameFeelSerial,frames:window.rewardFrames||[],slots:gameFeelPool.filter(q=>q.end>performance.now()).map(q=>({type:q.material,x:q.x,y:q.y,spread:q.spread})),tier:state.campTier,preview:housePreviewTier,coop:state.coopTier,wood:state.wood,stone:state.stone,twigs:state.twigs,leaves:state.leaves,project:state.lifeProject?.kind??null,savedFX:Object.keys(state).some(k=>/gamefeel|rewardfx/i.test(k))};},
  deny(i){const wood=state.wood;state.wood=0;build(i);state.wood=wood;return this.read();},
  auto(){close();state.autonomy=true;state.playerInstruction=null;state.hunger=100;state.campClearingDone=true;state.coopTier=0;state.lifeProject={kind:'coop',stage:2,work:2399};state.wood=1;state.stone=1;state.twigs=1;state.x=coopPlot.x+88;state.y=coopPlot.y+40;rewardCamera(coopPlot.x,coopPlot.y-35,1);window.rewardFrames=[];const before=this.read(),result=lifeProjectTick(2);state.autonomy=false;return {before,after:this.read(),result};},
  stress(){const before=JSON.stringify([state.wood,state.stone,state.campTier,state.coopTier]);for(let i=0;i<50;i++)gameFeelBuildReward(cam.x,cam.y,180,cam.y);return {size:gameFeelPool.length,active:gameFeelPool.filter(q=>q.end>performance.now()).length,ledger:before===JSON.stringify([state.wood,state.stone,state.campTier,state.coopTier])};}
 };`+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rewardQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 const init=await p.evaluate(()=>rewardQA.setupHome());await p.locator('#houseNext').tap();const preview=await p.evaluate(()=>rewardQA.read());assert.equal(preview.tier,init.tier);assert.equal(preview.serial,init.serial);assert.equal(preview.preview,2);
 const refused=await p.evaluate(i=>rewardQA.deny(i),init.i);assert.equal(refused.tier,1);assert.equal(refused.serial,init.serial);
 await p.locator('[data-camp-recipe="'+init.i+'"]').tap();const done=await p.evaluate(()=>rewardQA.read());assert.equal(done.tier,2);assert.equal(done.preview,0);assert.equal(done.serial,init.serial+1);assert.equal(done.wood,0);assert.equal(done.stone,0);assert.equal(done.leaves,0);assert.equal(done.twigs,0);assert.equal(done.slots[0].type,'reward');assert.equal(done.savedFX,false);
 await p.waitForFunction(()=>rewardQA.read().frames.some(f=>f>.22&&f<.75),undefined,{timeout:5000});if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'home-'+width+'.png')});
 await p.waitForFunction(()=>rewardQA.read().slots.length===0,undefined,{timeout:5000});console.log('HOME',width,JSON.stringify({init,preview,refused,done}));
 const auto=await p.evaluate(()=>rewardQA.auto());assert.equal(auto.result,true);assert.equal(auto.before.coop,0);assert.equal(auto.after.coop,1);assert.equal(auto.after.project,null);assert.equal(auto.after.serial,auto.before.serial+1);assert.equal(auto.after.wood,0);assert.equal(auto.after.stone,0);assert.equal(auto.after.twigs,0);assert.equal(auto.after.slots[0].type,'reward');
 await p.waitForFunction(()=>rewardQA.read().frames.some(f=>f>.18&&f<.75),undefined,{timeout:5000});if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'coop-'+width+'.png')});
 console.log('AUTO',width,JSON.stringify(auto));const stress=await p.evaluate(()=>rewardQA.stress());assert.deepEqual(stress,{size:8,active:8,ledger:true});await p.waitForFunction(()=>rewardQA.read().slots.length===0,undefined,{timeout:5000});
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.rewardQA,undefined,{timeout:120000});const reload=await p.evaluate(()=>rewardQA.read());assert.equal(reload.tier,2);assert.equal(reload.coop,1);assert.equal(reload.slots.length,0);assert.equal(reload.savedFX,false);
 await p.emulateMedia({reducedMotion:'reduce'});const reduce=await p.evaluate(()=>rewardQA.setupHome());await p.locator('[data-camp-recipe="'+reduce.i+'"]').tap();const low=await p.evaluate(()=>rewardQA.read());assert.equal(low.tier,2);assert.equal(low.serial,reduce.serial);assert.equal(low.slots.length,0);assert.deepEqual(errors,[]);console.log('RELOAD / REDUCED',width,JSON.stringify({reload,low,stress}));await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
