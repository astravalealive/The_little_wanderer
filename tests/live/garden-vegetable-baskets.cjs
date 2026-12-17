'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8927/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
const fixture={...base,daytime:25,gardenTier:1,vegetables:17,food:2,gardenSeeds:{},
  farmSharedGrid:true,gardenSlots:{turnips:Array.from({length:6},()=>({ready:1,picked:0}))}};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(({key,fixture,origin})=>{
   if(location.origin===origin&&!sessionStorage.getItem('vegetableBasketsSeeded')){
    localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('vegetableBasketsSeeded','1');
   }
  },{key,fixture,origin:url.origin});
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),src=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(src.split(mark).length,2);
   await r.fulfill({response,body:src.replace(mark,`
    window.basketQA={
     place(at,who='haigen'){
      state.autonomy=false;state.resting=false;initFoodStore();controlledSibling=who;
      const a=nikoActor(),q=at==='garden'?gardenPlot:foodStore;
      const foot={x:q.x,y:q.y+(at==='garden'?70:at==='far'?260:72)};
      Object.assign(a,foot);if(who==='inca')Object.assign(a,{ready:true,room:null,target:null,moving:false,activity:null,napping:false});
      focusGameSiblingCamera(a);
      cam.x=q.x;cam.y=q.y-35;
      return {foot,dry:autoStand(foot.x,foot.y)};
     },
     target(){
      const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {x:r.left+(W/2+(foodStore.x-cam.x)*z)*r.width/W,
              y:r.top+(H/2+(foodStore.y-78-cam.y)*z)*r.height/H};
     },
     stock(){return [state.vegetables,vegetableBasket(),vegetableBasket(true),state.gardenSeeds.turnips,
                      state.gardenSlots.turnips.filter(s=>s?.ready).length];},
     walk(who){
      const inca=who==='inca',a=nikoActor(who),start=farmCropPoint('turnips',0);
      Object.assign(a,start);
      if(inca){Object.assign(a,{ready:true,room:null,target:null,moving:false,activity:null,napping:false});Object.assign(incaMind().needs,{energy:90,hunger:90});}
      state.daytime=20;state.autonomy=false;state.resting=false;controlledSibling=inca?'haigen':'inca';
      state.playerInstruction=null;autoResetNav();autoRouteRetryAt=0;blockedAutoGoals.clear();awakeningRoutes.clear();basketRoutes[who]=null;pageSuspended=true;
      const before=vegetableBasket(inca);let travelled=0,maxStep=0,prior={...start},attempt=0;
      for(;attempt<770&&vegetableBasket(inca)===before;attempt++){
       time+=40;walkGardenBasket(a,40,inca);
       const step=dist(a,prior);travelled+=step;maxStep=Math.max(step,maxStep);prior={x:a.x,y:a.y};
      }
      pageSuspended=false;
      return {before,after:vegetableBasket(inca),travelled,maxStep,attempt,position:prior,route:basketRoutes[who],reach:foodStoreReach(a)};
     }
    };`+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.basketQA,null,{timeout:45000});
  const stock=()=>p.evaluate(()=>basketQA.stock());
  const close=()=>p.getByRole('button',{name:'Close panel'}).tap();
  const store=async(who)=>{
   await p.evaluate(who=>basketQA.place('store',who),who);
   const target=await p.evaluate(()=>basketQA.target());await p.touchscreen.tap(target.x,target.y);
   await p.getByRole('heading',{name:'Camp food store'}).waitFor({timeout:5000});
  };
  const garden=async(who)=>{
   await p.evaluate(who=>basketQA.place('garden',who),who);
   await p.locator('#interactBtn').tap();
   await p.getByRole('heading',{name:'Viking farm · Level 1'}).waitFor({timeout:5000});
  };
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await p.evaluate(()=>basketQA.place('far'));
  const far=await p.evaluate(()=>basketQA.target());await p.touchscreen.tap(far.x,far.y);
  assert.equal(await p.getByRole('heading',{name:'Camp food store'}).count(),0,'no remote warehouse');
  await garden('haigen');
  for(let i=0;i<4;i++)await p.locator('[data-pick="turnips:'+i+'"]').tap();
  assert.equal(await p.locator('[data-pick="turnips:4"]').isDisabled(),true);
  await close();assert.deepEqual(await stock(),[17,4,0,4,2]);
  await garden('inca');await p.locator('[data-pick="turnips:4"]').tap();await close();
  assert.deepEqual(await stock(),[17,4,1,5,1]);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await stock(),[17,4,1,5,1]);
  await store('inca');
  assert.equal(await p.locator('[data-pantry=vegetables] strong').textContent(),'17');
  assert.equal(await p.locator('#vegetableBasketCount').textContent(),'1 / 4 carried');
  await p.locator('#takeVegetables').tap();assert.deepEqual(await stock(),[14,4,4,5,1]);
  assert.equal(await p.locator('#takeVegetables').isDisabled(),true);
  await p.locator('#storeVegetables').tap();assert.deepEqual(await stock(),[18,4,0,5,1]);
  assert.equal(await p.locator('#storeVegetables').isDisabled(),true);
  await close();
  await garden('inca');await p.locator('[data-pick="turnips:5"]').tap();await close();
  const h=await p.evaluate(()=>basketQA.walk('haigen'));
  const i=await p.evaluate(()=>basketQA.walk('inca'));
  for(const trip of [h,i])assert.ok(trip.before>0&&trip.after===0&&trip.reach&&trip.travelled>600&&trip.maxStep<18,JSON.stringify(trip));
  assert.deepEqual(await stock(),[23,0,0,6,0]);
  await p.reload({waitUntil:'domcontentloaded'});await ready();assert.deepEqual(await stock(),[23,0,0,6,0]);
  await store('haigen');assert.equal(await p.locator('[data-pantry=vegetables] strong').textContent(),'23');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,height,harvested:6,pantry:23,haigen:h,inca:i}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
