'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','use disposable saves');
const source=fs.readFileSync(path.join(__dirname,'../../haigen-engine-v588.js'),'utf8');
assert.ok(!source.includes('garden-tier-')&&!source.includes('function worldDrawGarden('),'obsolete schematic is retired');
const sizes=[[1419,537],[1536,1024],[1672,925],[1672,924],[1671,941]];
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[],requests=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/viking_farm_|garden-crops-weathered|garden-tier-/.test(r.url()))requests.push(r.url())});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 if(width===1024)await p.route('**/assets/garden-crops-weathered.webp*',r=>r.request().url().includes('?retry=1')?r.continue():r.abort());
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const a=await r.fetch(),s=await a.text(),key=' window.__v127Bridge={';
  assert.equal(s.split(key).length,2);
  await r.fulfill({response:a,body:s.replace(key,`
   window.gardenArtQA={
    orderStart(){
     this.prepare(1);state.daytime=22*180+31;state.teamOrders=[];teamSelection=null;
     state.vegetables=2;setVegetableBasket(false,0);setVegetableBasket(true,0);
     for(const key of gardenCrops)state.gardenSlots[key]=[];
     state.gardenSeeds.turnips=0;
     state.gardenSlots.cabbage[1]={ready:Date.now()-4000,picked:0};
     state.gardenSlots.turnips[10]={ready:Date.now()-5000,picked:0};
     controlledSibling='haigen';Object.assign(state,{x:1540,y:1406});
     const a=incaActor;const at=[150,185,116,215].map(d=>({x:gardenPlot.x,y:gardenPlot.y+d}))
      .find(q=>incaLand(q.x,q.y)&&autoStand(q.x,q.y)&&!campDanger(q.x,q.y));
     if(!at)return null;
     Object.assign(a,at,{room:null,ready:true,activity:null,target:null,napping:false,nightRest:false,foodPause:0,farmApproach:null,route:null});
     Object.assign(incaMind().needs,{hunger:92,energy:94,health:100});
     const spot=farmCropPoint('turnips',10);draw();
     const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
     const point=(x,y)=>({x:r.left+(W/2+(x-cam.x)*z)*r.width/W,y:r.top+(H/2+(y-cam.y)*z)*r.height/H});
     return {crop:point(spot.x,spot.y-7),empty:point(gardenPlot.x,gardenPlot.y+151),id:teamCropId('turnips',10),
      pantry:foodStore?.ready};
    },
    cropMemories(){return incaMind().memories.filter(m=>m.kind==='marked-work');},
    orderState(){
     return {selected:teamSelection?.id??null,verb:teamOrderVerb(),orders:state.teamOrders.map(j=>[j.ref.id,j.actor]),
      marked:gardenCropVisualStage('turnips',10),other:gardenCropVisualStage('cabbage',1),
      basket:vegetableBasket(true),villager:[incaActor.x,incaActor.y],player:[state.x,state.y],
      seed:state.gardenSeeds.turnips,pantry:state.vegetables,route:incaActor.farmApproach?.id||null};
    },
    pantryStatus(full){
     state.vegetables=full?30:2;return this.orderState();
    },
    statusFrame(){
     const drawn=[],saved=ctx.fillText;ctx.fillText=function(text,x,y,maxWidth){
      if(/^(Assigned:|Pantry full$)/.test(text))drawn.push(text);
      return saved.apply(this,arguments);
     };
     try{draw();drawWorldActionPrompt(performance.now());}finally{ctx.fillText=saved;}
     return {...this.orderState(),drawn};
    },
    orderWork(n){
     let covered=0,maxStep=0,dry=true;
     for(let i=0;i<n&&state.teamOrders.length;i++){
      const a=incaActor,p={x:a.x,y:a.y};time+=50;teamScanOrders();teamWalkOrder('inca',50);
      const d=dist(a,p);covered+=d;maxStep=Math.max(maxStep,d);dry=dry&&incaLand(a.x,a.y);
     }
     return {...this.orderState(),covered,maxStep,dry};
    },
    replaceCrop(){
     state.gardenSlots.turnips[10]={ready:Date.now()-10000,picked:0};
     teamScanOrders();save();return this.orderState();
    },
    prepare(tier){
     pageSuspended=true;state.gardenTier=tier;state.autonomy=false;state.resting=false;state.campClearingDone=true;
     state.weather.mode='clear';state.daytime=21*180+50;
     Object.assign(state,{x:gardenPlot.x,y:gardenPlot.y+70});
     Object.assign(cam,{x:gardenPlot.x,y:gardenPlot.y-25});cameraDetached=true;cameraZoom=.83;cameraLastPanAt=performance.now();
     return this.frame(tier);
    },
    frame(tier){
     draw();
     const a=vikingFarmImages[tier-1];
     return {geom:farmDimensions(tier),loaded:a?.naturalWidth?[a.naturalWidth,a.naturalHeight]:null,
      reached:vikingFarmImages.map((im,i)=>im?i+1:null).filter(Boolean)};
    },
    tap(){
     const q={x:gardenPlot.x-56,y:gardenPlot.y+10};
     const v=gameCanvas.getBoundingClientRect(),z=worldZoom();
     return {x:v.left+(W/2+(q.x-cam.x)*z)*v.width/W,y:v.top+(H/2+(q.y-cam.y)*z)*v.height/H};
    },
    plantReady(){
     state.gardenSeeds.turnips=1;
     for(const c of gardenCrops)state.gardenSlots[c]=state.gardenSlots[c].map(()=>null);
     this.prepare(1);return this.tap();
    },
    plantState(){return [state.gardenSeeds.turnips,gardenCropVisualStage('turnips',0),vegetableBasket()];},
    growth(){
     draw();
     return {crop:vikingCropAtlas?.naturalWidth||0,paint:farmFrameCache.size};
    },
    ripen(){
     state.gardenSlots.turnips[0].ready=1;
     draw();
     return gardenCropVisualStage('turnips',0);
    }
   };
  `+key)});
 });
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.gardenArtQA,null,{timeout:65000,polling:200});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 assert.ok(requests.every(s=>s.includes('/viking_farm_1-weathered.webp')),'startup must not fetch other tiers or crop atlas');
 for(const t of [1,2,3,4,5]){
  const start=await p.evaluate(t=>gardenArtQA.prepare(t),t);
  const [iw,ih]=sizes[t-1],w=[360,440,520,600,680][t-1];
  assert.deepEqual(start.geom,{w,h:w*(ih/iw)});
  await p.waitForFunction(t=>gardenArtQA.frame(t).loaded,t,{timeout:30000,polling:200});
  const end=await p.evaluate(t=>gardenArtQA.frame(t),t);
  assert.deepEqual(end.geom,start.geom);assert.deepEqual(end.loaded,sizes[t-1]);
  assert.deepEqual(end.reached,Array.from({length:t},(_,i)=>i+1));
 }
 assert.ok(requests.every(s=>!s.includes('garden-crops-weathered')&&!s.includes('garden-tier-')));
 assert.equal(requests.filter(s=>s.includes('viking_farm_')).length,5);
 const point=await p.evaluate(()=>gardenArtQA.plantReady());await p.touchscreen.tap(point.x,point.y);
 await p.getByRole('button',{name:'Plant or harvest crops'}).tap();
 await p.locator('[data-plant="turnips:0"]').tap();
 assert.deepEqual(await p.evaluate(()=>gardenArtQA.plantState()),[0,'planted',0]);
 await p.getByRole('button',{name:'Close panel'}).tap();
 await p.waitForFunction(()=>gardenArtQA.growth().crop===1536&&gardenArtQA.growth().paint>0,null,{timeout:25000,polling:200});
 assert.equal(requests.filter(s=>s.includes('garden-crops-weathered')).length,width===1024?2:1);
 assert.equal(await p.evaluate(()=>gardenArtQA.ripen()),'ripe');
 await p.touchscreen.tap(point.x,point.y);await p.getByRole('button',{name:'Plant or harvest crops'}).tap();
 await p.locator('[data-pick="turnips:0"]').tap();
 const picked=await p.evaluate(()=>gardenArtQA.plantState());assert.equal(picked[0],1);assert.equal(picked[2],1);
 await p.getByRole('button',{name:'Close panel'}).tap();
 if(process.env.GARDEN_QA_OUT)await p.screenshot({path:process.env.GARDEN_QA_OUT+'/garden-'+width+'.png'});
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 assert.equal((await p.evaluate(()=>gardenArtQA.plantState()))[2],picked[2]);
 const garden=await p.evaluate(()=>gardenArtQA.orderStart());assert.ok(garden);
 await p.touchscreen.tap(garden.crop.x,garden.crop.y);
 assert.deepEqual(await p.evaluate(()=>[gardenArtQA.orderState().selected,gardenArtQA.orderState().verb]),[garden.id,'Harvest']);
 await p.touchscreen.tap(garden.empty.x,garden.empty.y);
 const cleared=await p.evaluate(()=>gardenArtQA.orderState());assert.equal(cleared.selected,null);assert.equal(cleared.basket,0);assert.deepEqual(cleared.orders,[]);
 await p.touchscreen.tap(garden.crop.x,garden.crop.y);
 await p.locator('#interactBtn').tap();
 const queued=await p.evaluate(()=>gardenArtQA.orderState());
 assert.deepEqual(queued.orders,[[garden.id,'inca']]);assert.equal(queued.basket,0);
 await p.touchscreen.tap(garden.crop.x,garden.crop.y);
 const inspect=await p.evaluate(()=>gardenArtQA.statusFrame());assert.equal(inspect.verb,'Assigned: Inca');assert.ok(inspect.drawn.includes('Assigned: Inca'));assert.deepEqual(inspect.orders,queued.orders);
 await p.getByRole('button',{name:'Assigned: Inca',exact:true}).waitFor({timeout:5000});
 await p.evaluate(()=>gardenArtQA.pantryStatus(true));
 const blocked=await p.evaluate(()=>gardenArtQA.statusFrame());assert.equal(blocked.verb,'Pantry full');assert.ok(blocked.drawn.includes('Pantry full'));assert.deepEqual(blocked.orders,queued.orders);assert.equal(blocked.basket,0);
 await p.getByRole('button',{name:'Pantry full',exact:true}).waitFor({timeout:5000});
 await p.evaluate(()=>gardenArtQA.pantryStatus(false));assert.equal((await p.evaluate(()=>gardenArtQA.orderState())).verb,'Assigned: Inca');
 const underway=await p.evaluate(()=>gardenArtQA.orderWork(4));assert.ok(underway.route&&underway.covered>0&&underway.basket===0);
 await p.getByRole('button',{name:'Cancel job',exact:true}).waitFor({timeout:5000});await p.getByRole('button',{name:'Cancel job',exact:true}).tap();
 const cancelled=await p.evaluate(()=>gardenArtQA.orderState());assert.deepEqual(cancelled.orders,[]);assert.equal(cancelled.route,null);assert.equal(cancelled.marked,'ripe');assert.equal(cancelled.other,'ripe');assert.equal(cancelled.basket,0);assert.equal(cancelled.pantry,2);
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')).teamOrders),[]);
 await p.touchscreen.tap(garden.crop.x,garden.crop.y);await p.locator('#interactBtn').tap();
 assert.deepEqual((await p.evaluate(()=>gardenArtQA.orderState())).orders,queued.orders);
 console.log('Actual marked crop cancellation before harvest and reissue',width,height);
 const savedMark=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')).teamOrders[0].ref);
 assert.deepEqual(savedMark,{kind:'crop',id:garden.id});
 const beforeMemory=await p.evaluate(()=>gardenArtQA.cropMemories());
 const ripe=await p.evaluate(()=>gardenArtQA.orderWork(480));
 const afterMemory=await p.evaluate(()=>gardenArtQA.cropMemories());
 assert.equal(afterMemory.length,beforeMemory.length+1);assert.match(afterMemory.at(-1).thought,/harvested the marked turnips.*basket/);

 assert.ok(ripe.dry&&ripe.covered>60&&ripe.maxStep<9&&ripe.orders.length===0,JSON.stringify(ripe));
 assert.equal(ripe.other,'ripe');assert.notEqual(ripe.marked,'ripe');
 assert.equal(ripe.basket,1);assert.equal(ripe.seed,1);assert.equal(ripe.pantry,2);
 assert.deepEqual(ripe.player,[1540,1406]);
 const next=await p.evaluate(()=>gardenArtQA.orderStart());assert.ok(next);
 await p.touchscreen.tap(next.crop.x,next.crop.y);await p.locator('#interactBtn').tap();
 const stale=await p.evaluate(()=>gardenArtQA.replaceCrop());
 assert.deepEqual(await p.evaluate(()=>gardenArtQA.cropMemories()),afterMemory,'stale replacement is not a completed job');
 assert.equal(stale.marked,'ripe');assert.equal(stale.basket,0);assert.deepEqual(stale.orders,[]);
 assert.deepEqual(errors,[]);
 console.log('PASS current-tier-only requests, fixed geometry, actual crop paint, manual and exact marked harvest, stale target, gate route and basket',width,height);
 await p.close();
}}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
