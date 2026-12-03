'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8774/haigen.html');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:820,height:1024},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/(haigen-engine-v588|ember-playtest-engine)\.js\?/,async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));await r.fulfill({response,body:source.replace(mark,`
    const commerceStart={trade:state.emberTrade?{...state.emberTrade}:null,work:state.emberForgeWork?{...state.emberForgeWork}:null,
      gold:atelier.purse,hinges:state.emberHinges||0,food:state.food,provisions:emberCrew.provisions};
    window.emberCommerce={
     load:()=>commerceStart,
     setAtTally(guest=false){
      if(!emberRoom){const g=emberInteriorAPI.gates.service;emberGateCooldown=0;emberEnter(g,guest);}
      Object.assign(emberRoom,{x:955,y:510,guest});if(state.emberVisit)Object.assign(state.emberVisit,{x:955,y:510});
     },
     setup(){
      const work=emberForgeWork();Object.assign(work,emberForge.clean({version:1,ore:0,bars:1}));
      for(const d of emberCrew.people){d.mode='work';d.elapsed=0;d.hunger=0;d.fatigue=0;}
      emberCrew.provisions=8;atelier.purse=7;state.food=3;state.emberHinges=0;this.setAtTally();
     },
     advance(n){for(let i=0;i<n;i++)tickEmberCrew(50);return this.read();},
     read(){return {trade:state.emberTrade?{...state.emberTrade}:null,work:{...emberForgeWork()},
      gold:atelier.purse,hinges:state.emberHinges||0,food:state.food,provisions:emberCrew.provisions};},
     persist(){pageSuspended=true;save();return this.read();}
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberCommerce,undefined,{timeout:45000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await page.evaluate(()=>emberCommerce.setup());
  const close=()=>page.locator('#closeBtn').tap(),collect=()=>page.locator('#interactBtn').tap();
  const openTrade=async()=>{await collect();await page.locator('#emberOpenTrade').tap();};
  await openTrade();
  assert.ok(await page.locator('#emberBuyHinge').isDisabled());
  assert.ok(await page.locator('#emberSellRation').isDisabled());
  await close();
  const mid=await page.evaluate(()=>{emberCommerce.advance(60);return emberCommerce.persist()});
  assert.equal(mid.work.bars,0);assert.equal(mid.trade.reserved,true);assert.equal(mid.trade.hinges,0);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const returned=await page.evaluate(()=>emberCommerce.load());
  assert.equal(returned.trade.reserved,true);
  assert.equal(returned.trade.elapsed,Math.floor(mid.trade.elapsed));
  assert.equal(returned.work.bars,0);
  const stocked=await page.evaluate(()=>emberCommerce.advance(140));
  assert.equal(stocked.trade.hinges,1);assert.equal(stocked.trade.crafted,1);assert.equal(stocked.work.bars,0);
  await page.evaluate(()=>emberCommerce.setAtTally());
  await openTrade();
  await page.evaluate(()=>window.oldBuyClick=document.querySelector('#emberBuyHinge').onclick);
  await page.locator('#emberBuyHinge').tap();
  await page.evaluate(()=>oldBuyClick());
  assert.ok(await page.locator('#emberBuyHinge').isDisabled());
  await page.locator('#emberSellRation').tap();
  await page.locator('#emberSellRation').tap();
  assert.ok(await page.locator('#emberSellRation').isDisabled());
  const end=await page.evaluate(()=>emberCommerce.read());
  assert.equal(end.trade.sold,1);assert.equal(end.hinges,1);assert.equal(end.trade.hinges,0);
  assert.equal(end.trade.gold,0);assert.equal(end.gold,7);
  assert.equal(end.food,1);assert.equal(end.provisions,10);
  assert.equal(end.trade.rationsBought,2);
  await close();await page.evaluate(()=>emberCommerce.setAtTally(true));await collect();
  assert.equal(await page.locator('#emberOpenTrade').count(),0,'camera visits do not unlock trade actions');
  assert.deepEqual(errors,[]);
  console.log('PASS: real Ore tally buttons, one-bar craft and exact mid-craft reload, stale click rejected, two paid meals and camera visit read-only.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
