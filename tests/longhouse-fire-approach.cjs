'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8766';
const root=path.join(__dirname,'..'),marker=' window.__v127Bridge={';
const inject=`
window.longhouseFireQA={
 info(){
  const near=state.structures.find(f=>f.id==='door-ring'),distant=state.structures.find(f=>f.id==='distant');
  const main=campsiteFire(),g=homeExteriorGeometry();
  return {near,distant,main,spare:state.structures.find(f=>f.id==='clear-spare'),roast:state.fishRoast,
   oldEncroaches:typeof spareFireCrowdsLonghouse==='function'&&spareFireCrowdsLonghouse(1620,1450),
   newEncroaches:near&&typeof spareFireCrowdsLonghouse==='function'&&spareFireCrowdsLonghouse(near.x,near.y),
   newLegal:near&&autoStand(near.x,near.y),tier:state.campTier,wood:state.wood,stone:state.stone,twigs:state.twigs,
   step:g.stepY,side:near&&Math.hypot(near.x-firstFire.x,near.y-firstFire.y)};
 },
 buildOnSteps(){
  const prev=Math.random,xy={x:state.x,y:state.y};
  try{
   Math.random=()=>.5;state.x=1620-97.5;state.y=1450-80;
   build(recipes.findIndex(r=>r.kind==='campfire'));
  }finally{Math.random=prev;Object.assign(state,xy);}
  return {toast:$('toast').textContent,ringCount:state.structures.filter(f=>f.kind==='campfire').length};
 },
 persist(){return save();}
};
`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXE,headless:true,args:['--no-sandbox']});
 try{
  for(const [viewport,tier,loaded,old] of [
   [{width:390,height:844},5,false,true],
   [{width:390,height:844},5,false,false],
   [{width:1024,height:768},3,true,false],
   [{width:844,height:390},2,false,false]
  ]){
   const page=await b.newPage({viewport,isMobile:true,hasTouch:true});
   const faults=[];page.on('pageerror',e=>faults.push(e.message));
   await page.addInitScript(({tier,loaded})=>{
    const key='wandererV127PreviewSave';
    if(localStorage.getItem(key))return;
    localStorage.setItem(key,JSON.stringify({
     x:1540,y:1406,campTier:tier,campClearingDone:true,autonomy:false,wood:19,stone:12,twigs:8,
     structures:[
      {kind:'campfire',id:'main',x:1522,y:1833,loaded:true,lit:true,fuel:500},
      {kind:'campfire',id:'door-ring',x:1620,y:1450,loaded,lit:loaded,fuel:loaded?450:0},
      {kind:'campfire',id:'clear-spare',x:1668,y:1518,loaded:true,lit:false,fuel:121},
      {kind:'campfire',id:'distant',x:3400,y:450,loaded:false,lit:false,fuel:0},
      {kind:'trailLantern',id:'side-lantern',x:1650,y:1530,lit:false}
     ],fishRoast:loaded?{x:1522,y:1833,elapsed:320}:null
    }));
   },{tier,loaded});
   const src=fs.readFileSync(old?process.env.BASELINE_ENGINE:path.join(root,'haigen-engine-v588.js'),'utf8');
   assert.equal(src.split(marker).length,2);
   await page.route('**/haigen-engine-v588.js?*',r=>r.fulfill({body:src.replace(marker,inject+marker),contentType:'application/javascript'}));
   if(process.env.JSZIP_FILE)await page.route('**/jszip@*/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE}));
   await page.goto(base+'/haigen.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.longhouseFireQA,null,{timeout:90000});
   const get=()=>page.evaluate(()=>longhouseFireQA.info());
   const before=await get();
   assert.equal(before.tier,tier);assert.equal(before.main.id,'main');
   assert.deepEqual([before.main.x,before.main.y,before.main.lit],[1522,1833,true]);
   assert.deepEqual([before.distant.x,before.distant.y],[3400,450]);
   assert.deepEqual([before.spare.x,before.spare.y,before.spare.fuel],[1668,1518,121]);
   if(old){
    assert.deepEqual([before.near.x,before.near.y],[1620,1450]); 
   }else{
    assert.equal(before.oldEncroaches,true);assert.equal(before.newEncroaches,false);
    assert.ok(before.newLegal&&before.side>=245);
    assert.equal(before.near.loaded,loaded);assert.equal(before.near.lit,loaded);
    if(loaded)assert.deepEqual([before.roast.x,before.roast.y],[1522,1833]);
    const placement=await page.evaluate(()=>longhouseFireQA.buildOnSteps());
    assert.equal(placement.ringCount,4);assert.equal(placement.toast,'Leave the longhouse steps clear.');
    const after=await get();assert.deepEqual([after.wood,after.stone,after.twigs],[before.wood,before.stone,before.twigs]);
    await page.evaluate(()=>longhouseFireQA.persist());
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__haigenWorldReady&&window.longhouseFireQA,null,{timeout:90000});
    const restored=await get();assert.deepEqual([restored.near.x,restored.near.y],[before.near.x,before.near.y]);
    assert.equal(restored.main.id,'main');
   }
   assert.deepEqual(faults,[]);
   console.log(JSON.stringify({viewport,tier,loaded,old,before}));
   await page.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
