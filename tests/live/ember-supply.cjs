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
     dwarves:emberCrew.people.map(d=>d.id)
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
      let timber=false,lava=false;
      for(let i=0;i<n;i++){
       tickEmberSupply(50);
       const a=emberTrade.supply.pose(state.emberSupply,emberSupplyTrail);
       if(a){
        timber||=Math.abs(a.x-ashenBridgeX)<9&&Math.abs(a.y-ashenBridgeY)<5;
        lava||=emberCrossingDeck(a.x,a.y)&&emberLavaAt(a.x,a.y);
       }
       if(stopAt==='timber'&&timber||stopAt==='return'&&state.emberSupply.kind==='return')break;
      }
      return {...readSupply(),timber,lava};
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
  await page.evaluate(()=>emberSupplyQA.tally());
  await page.locator('#interactBtn').tap();await page.locator('#emberTradeLedger summary').tap();
  assert.match(await page.locator('#emberTradeLedger').innerText(),/Saltwick deliveries: 2 fish portions · Paid to Saltwick: 4 gold/);
  assert.deepEqual(errors,[]);
  console.log('PASS: actual two-bridge courier, one drawn person, real market and moving reload, arrival-only payment/food, both returns and touch ledger',vp);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
