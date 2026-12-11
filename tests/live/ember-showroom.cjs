'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8874/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const p=await b.newPage({viewport:process.env.EMBER_SHOWROOM_TABLET?{width:1024,height:768}:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async route=>{
   const response=await route.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));
   await route.fulfill({response,body:source.replace(mark,`
    window.showroomQA={
     start(owner='haigen'){
      controlledSibling=owner;state.autonomy=false;state.resting=false;emberGateCooldown=0;
      if(emberRoom)emberLeave(emberInteriorAPI.gates.great);
      emberGateCooldown=0;emberEnter(emberInteriorAPI.gates.great,false,owner);
      for(const d of emberCrew.people){d.mode='work';d.elapsed=10000;d.hunger=0;d.fatigue=0;}
      emberCrew.provisions=8;atelier.purse=10;state.tools.axe=0;state.tools.crossbow=0;state.gloamBoss.defeated=false;
      state.emberTrade=emberTrade.clean({version:1,active:true,hinges:3,gold:7});
      Object.assign(emberForgeWork(),emberForge.clean({version:1,ore:0,bars:2,phase:'idle'}));
     },
     data(){return {at:emberRoom?[emberRoom.x,emberRoom.y]:null,who:emberRoom?.who,view:emberRoom&&emberView(),
      shop:state.emberShowroom,watch:emberCrew.people[3].mode,gold:atelier.purse,treasury:state.emberTrade?.gold,
      bars:state.emberForgeWork?.bars,axe:state.tools.axe,cookset:state.emberCookset,holding:emberClerk?.holding,
      pose:emberClerk?[emberClerk.x,emberClerk.y]:null,picked:!!emberClerk?.picked,
      valid:!emberClerk||emberInteriorAPI.walkable(emberClerk.x,emberClerk.y),
      legacyOpen:emberShopOpen(), crew:emberForge.insideCrew(emberCrew,emberForgeWork(),emberForge.commonsFor(emberInteriorAPI)).map(p=>p.id)};},
     stepCrew(n=1){for(let i=0;i<n;i++)tickEmberCrew(50);return this.data();},
     legacy(on){
      const d=emberCrew.people[0];d.mode=on?'sleep':'work';d.elapsed=0;delete d.quarters;return this.data().legacyOpen;
     },
     repositionTestOnly(x,y){
      if(!emberInteriorAPI.walkable(x,y))throw Error('not walkable');Object.assign(emberRoom,{x,y});Object.assign(state.emberVisit,{x,y});
     }
    };
   `+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.showroomQA,null,{timeout:65000});
  const state=()=>p.evaluate(()=>showroomQA.data());
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await p.evaluate(()=>showroomQA.start());
  // Use the genuine central touch stick from the Gatehall to the display.
  const stick=await p.locator('#joy').boundingBox();
  assert.ok(stick);
  const session=await p.context().newCDPSession(p),x=stick.x+stick.width/2,y=stick.y+stick.height/2,force=stick.width*.41;
  const event=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
  await event('touchStart',[{x,y,id:1}]);
  try{
   for(const [tx,ty] of [[790,766],[908,762],[987,758],[1055,763],[1088,770]]){
    let stopped=false;
    for(let i=0;i<200;i++){
     const {at}=await state(),dx=tx-at[0],dy=ty-at[1],d=Math.hypot(dx,dy);
     if(d<12){stopped=true;break;}
     const strength=d<36?.45:1;
     await event('touchMove',[{x:x+dx/d*force*strength,y:y+dy/d*force*strength,id:1}]);await p.waitForTimeout(24);
    }
    assert.ok(stopped,'missing real touch arrival at '+[tx,ty]+' from '+(await state()).at);
   }
  }finally{await event('touchEnd',[]);}
  assert.deepEqual((await state()).crew,[0,1,2,3]);
  assert.equal(await p.evaluate(()=>showroomQA.legacy(true)),false,'old saved sleeper retains old rooms');
  assert.equal(await p.evaluate(()=>showroomQA.legacy(false)),true);
  const evidence=await p.evaluate(()=>{
   const trail=[];for(let j=0;j<270;j++){const a=showroomQA.stepCrew();if(a.pose)trail.push(a);if(a.holding)break;}return trail;
  });
  assert.ok(evidence.length>5,'same watch traverses rather than appearing at the counter');
  assert.ok(evidence.every(d=>d.valid),'physically traverses only walkable floor');
  assert.ok(evidence.some(d=>d.picked),'watch stops at rack before bringing a genuine parcel');
  assert.ok(evidence.at(-1).holding);assert.deepEqual(evidence.at(-1).pose,[1043,730]);
  assert.equal((await state()).bars,1,'one real finished bar deducted at delivery');
  assert.equal((await state()).shop.stock.axe,1);
  const collect=()=>p.locator('#interactBtn').tap();
  assert.equal(await p.locator('#overlay').evaluate(e=>e.classList.contains('open')),false,'no modal opens automatically');
  if(process.env.EMBER_QA_OUT){
   require('node:fs').mkdirSync(process.env.EMBER_QA_OUT,{recursive:true});
   await p.screenshot({path:process.env.EMBER_QA_OUT+'/'+(process.env.EMBER_SHOWROOM_TABLET?'tablet':'phone')+'-showroom.png'});
  }
  await collect();
  await p.locator('[data-ember-sku="axe"]').waitFor({state:'visible'});
  assert.match(await p.locator('[data-ember-sku="crossbow"]').textContent(),/Defeat Gloamjaw/);
  await p.evaluate(()=>window.oldShopClick=document.querySelector('[data-ember-sku="axe"]').onclick);
  await p.locator('[data-ember-sku="axe"]').tap();
  await p.evaluate(()=>window.oldShopClick());
  assert.equal((await state()).gold,7);
  assert.equal((await state()).treasury,10);
  assert.equal((await state()).axe,1);
  assert.equal((await state()).shop.stock.axe,0);
  await p.locator('[data-ember-sku="cookset"]').tap();
  assert.equal((await state()).gold,3);
  assert.equal((await state()).cookset,'carried');
  await p.locator('#closeBtn').tap();
  await p.evaluate(()=>showroomQA.repositionTestOnly(960,763));
  const departure=await p.evaluate(()=>showroomQA.stepCrew());
  assert.ok(departure.pose&&!departure.holding,'on exit starts a visible return to actual patrol origin');
  const home=await p.evaluate(()=>showroomQA.stepCrew(280));
  assert.equal(home.pose,null);assert.equal(home.watch,'work');
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const loaded=await state();
  assert.equal(loaded.gold,3);assert.equal(loaded.treasury,14);assert.equal(loaded.axe,1);
  assert.equal(loaded.cookset,'carried');assert.equal(loaded.shop.stock.axe,0);assert.equal(loaded.shop.lastRestock,1);
  await p.evaluate(()=>{showroomQA.start('inca');showroomQA.repositionTestOnly(1088,767);showroomQA.stepCrew(150);});
  await collect();
  assert.match(await p.locator('#modalBody').innerText(),/Have a look, Inca/);
  assert.equal(await p.locator('[data-ember-sku="cookset"]').isDisabled(),true);
  assert.deepEqual(errors,[]);
  console.log('Chromium touchscreen: real touch arrival, old saved sleeper guard, watch physically fetches and returns, finite inventory, explicit sale, saved receipts, Gloamjaw gate and Inca browse.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
