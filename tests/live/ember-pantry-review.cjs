'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(base.hostname,'127.0.0.1','Use disposable browser storage');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{const storage=window.localStorage;storage.setItem('pantry-review-canary','untouched');window.readPantryCanary=()=>[storage.getItem('pantry-review-canary'),storage.getItem('wandererV127PreviewSave')];});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const resp=await r.fetch(),js=await resp.text(),mark=' window.__v127Bridge={';assert.ok(js.includes(mark));
    await r.fulfill({response:resp,body:js.replace(mark,`
     window.pantryQA={
      setup(){
       pageSuspended=true; // Only explicit 50 ms simulation steps run in this fixture.
       emberCrew.provisions=0;atelier.purse=7;state.food=2;state.emberHinges=0;
       state.emberTrade=emberTrade.clean({version:1,active:true,hinges:1});
       state.emberForgeWork=emberForge.clean({version:1});
       this.restCrew();
      },
      restCrew(){for(const d of emberCrew.people){d.mode='sleep';d.elapsed=0;d.hunger=0;d.fatigue=0;}},
      state(){return {q:emberCrew.provisions,food:state.food,gold:atelier.purse,
       smithGold:state.emberTrade.gold,hinges:state.emberHinges,smithHinges:state.emberTrade.hinges,
       sold:state.emberTrade.sold,bought:state.emberTrade.rationsBought};},
      arrive(i){
       this.restCrew();
       const d=emberCrew.people[i],q=emberForge.quartersPaths(emberInteriorAPI.commons,i);
       d.mode='toMeal';d.hunger=40;
       const before=emberCrew.provisions;
       for(let t=0;t<q.ms.toMeal-50;t+=50)tickEmberCrew(50);
       const enRoute=emberCrew.provisions;tickEmberCrew(50);
       const after=emberCrew.provisions,mode=d.mode;tickEmberCrew(50);
       return {before,enRoute,after,mode,again:emberCrew.provisions};
      },
      serialize(){
       save();
       const data=JSON.parse(localStorage.getItem('wandererV127PreviewSave'));
       const crew=emberForge.cleanCrew(data.emberCrew,data.emberForgeWork);
       const trade=emberTrade.clean(data.emberTrade);
       emberForge.duty(crew,data.emberForgeWork,50,()=>false,emberInteriorAPI.commons);
       return {stock:crew.provisions,bought:trade.rationsBought,sold:trade.sold,food:data.food};
      },
      walk(ps){
       try{for(const [x,y] of ps){
        for(let i=0;i<500;i++){
         const dx=x-emberRoom.x,dy=y-emberRoom.y,d=Math.hypot(dx,dy);
         if(d<2)break;joy.x=dx/d;joy.y=dy/d;updateEmberInterior(Math.min(32,d*4.54));
        }
        if(Math.hypot(x-emberRoom.x,y-emberRoom.y)>3)return {want:[x,y],at:[emberRoom.x,emberRoom.y]};
       }return true;}finally{joy.x=joy.y=0;}
      }
     };
    `+mark)});
   });
   const url=new URL('/forge-review.html?forge=chambers&room=commons',base);
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.pantryQA,null,{timeout:65000});
   const read=()=>p.evaluate(()=>pantryQA.state());
   const walk=async q=>{const got=await p.evaluate(q=>pantryQA.walk(q),q);assert.equal(got,true,JSON.stringify(got));};
   const check=async re=>{
    const old=await read();await p.keyboard.press('Space');
    assert.match(await p.locator('#toast').textContent(),re);
    assert.deepEqual(await read(),old,'inspection cannot consume or sell');
   };
   await p.evaluate(()=>pantryQA.setup());
   const way=[[852,836],[856,875],[952,875],[952,755],[790,755],[638,755],[638,560],[810,560],[900,560],[955,506]];
   await walk([[856,875],[852,836],[802,839]]);
   await check(/No prepared meals left/);
   assert.deepEqual(await p.evaluate(()=>pantryQA.arrive(0)),{before:0,enRoute:0,after:0,mode:'fromMeal',again:0});
   await walk(way);await p.locator('#interactBtn').tap();await p.locator('#emberOpenTrade').tap();
   assert.ok(await p.locator('#emberSellRation').isDisabled());
   await p.locator('#emberBuyHinge').tap();
   await p.locator('#emberSellRation').tap();await p.locator('#emberSellRation').tap();
   assert.ok(await p.locator('#emberSellRation').isDisabled());
   assert.deepEqual(await read(),{q:2,food:0,gold:7,smithGold:0,hinges:1,smithHinges:0,sold:1,bought:2});
   await p.locator('#closeBtn').tap();
   await walk([...way.slice(0,-1).reverse(),[802,839]]);
   await check(/2 prepared meals in stock/);
   assert.deepEqual(await p.evaluate(()=>pantryQA.arrive(0)),{before:2,enRoute:2,after:1,mode:'meal',again:1});
   await check(/1 prepared meal in stock/);
   assert.deepEqual(await p.evaluate(()=>pantryQA.arrive(1)),{before:1,enRoute:1,after:0,mode:'meal',again:0});
   await check(/No prepared meals left/);
   assert.deepEqual(await p.evaluate(()=>pantryQA.serialize()),{stock:0,bought:2,sold:1,food:0});
   assert.deepEqual(await p.evaluate(()=>readPantryCanary()),['untouched',null]);
   await p.reload({waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.pantryQA,null,{timeout:65000});
   assert.deepEqual(await p.evaluate(()=>readPantryCanary()),['untouched',null]);
   assert.deepEqual(errors,[]);
   console.log(profile,'0→2→1→0 pantry, balanced trade, two separate actual meal arrivals and isolated reload passed');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
