'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const vp=process.env.EMBER_SUPPLY_PHONE?{width:390,height:844}:{width:820,height:1024};
  const page=await b.newPage({viewport:vp,hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));await r.fulfill({response,body:source.replace(mark,`
    const readSupply=()=>({
     market:state.emberTrade?{...state.emberTrade}:null,pantry:emberCrew.provisions,fish:saltwickResidents.stock.fish,
     supply:{...state.emberSupply},pose:emberTrade.supply.pose(state.emberSupply,emberSupplyTrail),
     dwarves:emberCrew.people.map(d=>d.id),fittings:saltwickResidents.stock.fittings,fold:{...saltwickResidents.fold},
     player:{gold:atelier.purse,fish:state.fish,hinges:state.emberHinges,wood:state.wood},
     receipt:residentBook.actors['saltwick-torsten'].memory.filter(m=>m.tag==='saltwickForgeImport')
    });
    const loadedSupply=readSupply();
    window.emberSupplyQA={
     load:()=>loadedSupply, read:readSupply,
     setup(){
      state.daytime=100;saltwickResidents.cursor=100;if(hamletFarm)hamletFarm.cursor=100;
      state.autonomy=false;
      state.emberTrade=emberTrade.clean({version:1,active:true,hinges:1,gold:0});
      atelier.purse=4;
      if(!emberTrade.buy(state.emberTrade,state,atelier))throw Error('No starting player sale');
      state.emberSupply=restoreEmberSupply(null);
      saltwickResidents.stock.fish=12;emberCrew.provisions=0;
     },
     reciprocal(){
      pageSuspended=true;state.daytime=100;state.autonomy=false;saltwickResidents.cursor=100;saltwickResidents.day=0;
      if(hamletFarm)hamletFarm.cursor=100;
      state.emberTrade=emberTrade.clean({version:1,active:true,hinges:2,gold:4});
      state.emberSupply=restoreEmberSupply(null);emberCrew.provisions=0;
      Object.assign(saltwickResidents.stock,{fish:12,fittings:1,timber:0,grain:12,bread:8});
      Object.assign(saltwickResidents.fold,{wear:3,request:-1,outcome:null});
      Object.assign(saltwickResidents.aid,{day:-1,going:false,agreed:false});
      save();return readSupply();
     },
     interrupted(){
      const before=readSupply(),set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(){throw Error('disposable interrupted reciprocal save')};
      try{tickEmberSupply(50);}finally{Storage.prototype.setItem=set;}
      return {before,after:readSupply()};
     },
     useRepair(){
      const count=saltwickResidents.fold.count;
      state.daytime=121;advanceSaltwickNetwork();const repaired=readSupply();
      // Once genuinely at his shed on the following workday Torsten can
      // read the delivery tally. Do not simulate a remote conversation.
      state.daytime=180+55;advanceSaltwickNetwork();save();
      return {count,repaired,after:readSupply()};
     },
     legacy(){
      const {oldSpan,newLength}=emberSupplyRoute;
      const input={version:1,kind:'return',distance:oldSpan.start+oldSpan.len*.5,cargo:2,
       sellerGold:8,delivered:4,failed:1,nextDay:17};
      const before={...input};
      const now=restoreEmberSupply(input),again=restoreEmberSupply(now);
      const pose=emberTrade.supply.pose(now,emberSupplyTrail);
      return {before,input,now,again,expected:oldSpan.start+newLength*.5,dry:autoStand(pose.x,pose.y)};
     },
     drive(n,stopAt=''){
      let timber=false,lava=false,walk=0,dry=true,maxStep=0;
      for(let i=0;i<n;i++){
       const previous=emberTrade.supply.pose(state.emberSupply,emberSupplyTrail);
       tickEmberSupply(50);
       const a=emberTrade.supply.pose(state.emberSupply,emberSupplyTrail);
       if(a){
        dry&&=autoStand(a.x,a.y);if(previous){const step=dist(previous,a);walk+=step;maxStep=Math.max(maxStep,step);}
        timber||=Math.abs(a.x-ashenBridgeX)<9&&Math.abs(a.y-ashenBridgeY)<5;
        lava||=emberCrossingDeck(a.x,a.y)&&emberLavaAt(a.x,a.y);
       }
       if(stopAt==='timber'&&timber||stopAt==='return'&&state.emberSupply.kind==='return'||stopAt==='edge'&&state.emberSupply.kind==='outbound'&&state.emberSupply.distance>=emberSupplyTrail.total-5.5||stopAt==='unloading'&&state.emberSupply.kind==='unloading')break;
      }
      return {...readSupply(),timber,lava,walk,dry,maxStep};
     },
     figure(){
      const a=emberTrade.supply.pose(state.emberSupply,emberSupplyTrail);if(!a)return 0;
      cam.x=a.x;cam.y=a.y;cameraDetached=true;
      const drawables=[];drawEmberSupply(drawables);for(const d of drawables)d.draw();
      return drawables.length;
     },
     pause(){pageSuspended=true;save();return readSupply();},
     tally(){
      if(!emberRoom){const g=emberInteriorAPI.gates.service;emberGateCooldown=0;emberEnter(g,false);}
      Object.assign(emberRoom,{x:955,y:510,guest:false});
      controlledSibling='haigen';
     }
    };
   `+mark)});});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberSupplyQA,undefined,{timeout:55000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const legacy=await page.evaluate(()=>emberSupplyQA.legacy());
  assert.deepEqual(legacy.before,legacy.input,'migration must not mutate the old record');
  assert.deepEqual(legacy.now,legacy.again,'migration only once');
  assert.ok(legacy.dry&&Math.abs(legacy.now.distance-legacy.expected)<.001,JSON.stringify(legacy));
  for(const key of ['kind','cargo','sellerGold','delivered','failed','nextDay'])assert.equal(legacy.now[key],legacy.input[key]);
  await page.evaluate(()=>emberSupplyQA.setup());
  const mid=await page.evaluate(()=>emberSupplyQA.drive(2200,'timber'));
  assert.equal(mid.timber,true,JSON.stringify(mid));assert.equal(mid.supply.kind,'outbound');assert.equal(mid.supply.cargo,2);
  assert.equal(mid.market.gold,4);assert.equal(mid.fish,10);assert.equal(mid.supply.delivered,0);
  assert.equal(await page.evaluate(()=>emberSupplyQA.figure()),1,'actual painter queues one courier');
  const saved=await page.evaluate(()=>emberSupplyQA.pause());
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const resumed=await page.evaluate(()=>emberSupplyQA.load());
  assert.deepEqual(resumed.supply,saved.supply);assert.deepEqual(resumed.pose,saved.pose);
  assert.equal(resumed.fish,10);assert.equal(resumed.market.gold,4);
  const delivered=await page.evaluate(()=>emberSupplyQA.drive(1900,'return'));
  assert.equal(delivered.lava,true);assert.equal(delivered.supply.kind,'return');
  assert.equal(delivered.supply.delivered,2);assert.equal(delivered.supply.cargo,0);
  assert.equal(delivered.supply.sellerGold,4);assert.equal(delivered.market.gold,0);
  assert.deepEqual(delivered.dwarves,[0,1,2,3]);
  assert.equal(delivered.pantry,2);assert.equal(delivered.fish,10);
  const home=await page.evaluate(()=>emberSupplyQA.drive(2700));
  assert.equal(home.lava,true);assert.equal(home.timber,true);
  assert.equal(home.supply.kind,'idle');assert.equal(home.supply.delivered,2);
  const start=await page.evaluate(()=>emberSupplyQA.reciprocal());
  const edge=await page.evaluate(()=>emberSupplyQA.drive(6000,'edge'));
  assert.ok(edge.dry&&edge.walk>5000&&edge.maxStep<=5.51&&edge.timber&&edge.lava,JSON.stringify(edge));
  assert.equal(edge.supply.fittingWanted,true);assert.equal(edge.supply.fittingsCargo,0);assert.equal(edge.market.hinges,2);
  const rollback=await page.evaluate(()=>emberSupplyQA.interrupted());
  for(const k of ['market','pantry','fish','fittings','supply','player'])assert.deepEqual(rollback.after[k],rollback.before[k],'interrupted reciprocal save '+k);
  const paid=await page.evaluate(()=>emberSupplyQA.drive(10,'return'));
  assert.equal(paid.market.hinges,1);assert.equal(paid.market.gold,4);assert.equal(paid.pantry,2);
  assert.equal(paid.supply.sellerGold,4);assert.equal(paid.supply.fittingsBought,1);assert.equal(paid.supply.fittingsCargo,1);
  assert.equal(paid.supply.fittingsDelivered,0);assert.equal(paid.fittings,1);assert.deepEqual(paid.player,start.player);
  assert.equal(paid.receipt.length,start.receipt.length,'Torsten cannot learn of remote purchase');
  const carry=await page.evaluate(()=>emberSupplyQA.pause());
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const carried=await page.evaluate(()=>emberSupplyQA.load());assert.deepEqual(carried.supply,carry.supply);assert.deepEqual(carried.pose,carry.pose);
  const doorstep=await page.evaluate(()=>emberSupplyQA.drive(6000,'unloading'));
  assert.ok(doorstep.dry&&doorstep.walk>5000&&doorstep.maxStep<=5.51&&doorstep.timber&&doorstep.lava,JSON.stringify(doorstep));
  assert.equal(doorstep.supply.kind,'unloading');assert.equal(doorstep.supply.fittingsCargo,1);assert.equal(doorstep.fittings,1);
  const unloadRollback=await page.evaluate(()=>emberSupplyQA.interrupted());
  for(const k of ['market','pantry','fish','fittings','supply','player'])assert.deepEqual(unloadRollback.after[k],unloadRollback.before[k],'interrupted unloading '+k);
  const returned=await page.evaluate(()=>emberSupplyQA.drive(1));
  assert.equal(returned.supply.kind,'idle');assert.equal(returned.supply.fittingsCargo,0);assert.equal(returned.supply.fittingsDelivered,1);
  assert.equal(returned.fittings,2);assert.equal(returned.fish,10);assert.deepEqual(returned.player,start.player);
  assert.equal(returned.receipt.length,start.receipt.length,'delivery alone is not a witnessed local receipt');
  await page.evaluate(()=>emberSupplyQA.pause());
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const homeReload=await page.evaluate(()=>emberSupplyQA.load());assert.equal(homeReload.supply.fittingsDelivered,1);assert.equal(homeReload.fittings,2);
  const repair=await page.evaluate(()=>emberSupplyQA.useRepair());
  assert.equal(repair.repaired.fold.count,repair.count+1);assert.equal(repair.repaired.fold.wear,0);assert.equal(repair.repaired.fittings,1);
  assert.equal(repair.after.supply.fittingsSeen,1);assert.ok(repair.after.receipt.some(m=>m.author==='saltwick-torsten'&&m.source==='saltwick-torsten'&&m.via==='firsthand'),JSON.stringify(repair));
  assert.deepEqual(repair.after.player,start.player);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const observed=await page.evaluate(()=>emberSupplyQA.load());assert.equal(observed.supply.fittingsSeen,1);assert.deepEqual(observed.receipt,repair.after.receipt);
  console.log('RECIPROCAL PASS',JSON.stringify({vp,outbound:edge.walk,return:doorstep.walk,rollback:true,unloadRollback:true,paid:{gold:paid.market.gold,hinges:paid.market.hinges,cargo:paid.supply.fittingsCargo},home:returned.fittings,repair:repair.repaired.fold,receipt:observed.receipt}));
  await page.evaluate(()=>emberSupplyQA.tally());
  await page.locator('#interactBtn').tap();await page.locator('#emberTradeLedger summary').tap();
  assert.match(await page.locator('#emberTradeLedger').innerText(),/Saltwick deliveries: 2 fish portions · Paid to Saltwick: 4 gold/);
  assert.deepEqual(errors,[]);
  console.log('PASS: actual two-bridge courier, one drawn person, real market and moving reload, arrival-only payment/food, both returns and touch ledger',vp);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
