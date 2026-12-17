'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const engine=process.env.WANDERER_WEBKIT?'webkit':'chromium';
 const b=await (engine==='webkit'?webkit.launch({headless:true,...(process.env.WEBKIT_EXE?{executablePath:process.env.WEBKIT_EXE}:{})}):
  chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})}));
 try{
  const size=process.env.WANDERER_TABLET?{width:1024,height:768}:{width:390,height:844};
  const p=await b.newPage({viewport:size,hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'text/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    const loadedMarket={receipt:{...wandererReceipt},position:state.wandererPosition,news:state.wandererTrailNews};
    window.wandererQA={
     loaded:()=>loadedMarket,
     read(){return {point:[wanderer.x,wanderer.y],receipt:{...wandererReceipt},
      news:state.wandererTrailNews||null,key:wanderer.marketStop,greeting:wanderer.greeting,
      gold:atelier.purse,food:state.food,far:Math.hypot(wanderer.x-cam.x,wanderer.y-cam.y),plan:farmPlans()[2]===true,
      seed:gardenCrops.map(c=>state.gardenSeeds[c]||0),allDry:nicoGround(wanderer.x,wanderer.y)}},
     away(){state.autonomy=false;state.resting=false;autoDestination=null;joy={x:0,y:0};cam.x=state.x=3600;cam.y=state.y=2700;cameraDetached=true;},
     near(){state.autonomy=false;state.resting=false;autoDestination=null;joy={x:0,y:0};controlledSibling='haigen';
      cam.x=state.x=wanderer.x;cam.y=state.y=wanderer.y+35;cameraDetached=false;},
     seed(t,x,y){
      this.away();state.daytime=t;state.weather.rain=0;delete state.wandererTrailNews;
      Object.assign(wandererReceipt,wandererMarket.restore());
      Object.assign(wanderer,{x,y,ready:false,target:null,wait:0,marketStop:'',greeting:0,greetAgain:0,greeted:false,scoutCheck:0,skippedScout:''});
      state.wandererPosition={x,y};atelier.purse=0;state.food=0;state.gardenTier=1;state.farmBlueprints={};
     },
     weather(n){state.weather.rain=n;},
     run(t,n){state.daytime=t;let max=0,dry=true;for(let i=0;i<n;i++){
      const x=wanderer.x,y=wanderer.y;updateWanderer(50);dry=dry&&wandererDry(wanderer.x,wanderer.y);max=Math.max(max,Math.hypot(wanderer.x-x,wanderer.y-y));
     }return {...this.read(),max,dry};},
     dawn(){
      const oldX=cam.x,oldY=cam.y;
      cam.x=artCart.x;cam.y=artCart.y+58;
      let current=this.run(170,1),counts=[];
      for(const t of [171,179.9,180.1,186]){
       const prev=current.point;
       current=this.run(t,t===171?1:360);
       const original=ctx.drawImage;let trader=0,stall=0;
       ctx.drawImage=function(source,...args){
        if(source===wandererArt)trader++;
        if(source===artProps&&args[0]===55)stall++;
        return original.call(this,source,...args);
       };
       try{draw();}finally{ctx.drawImage=original;}
       counts.push({t,trader,stall,point:current.point,max:current.max,allDry:current.allDry,delta:Math.hypot(current.point[0]-prev[0],current.point[1]-prev[1])});
      }
      cam.x=oldX;cam.y=oldY;
      return counts;
     },
     money(n){atelier.purse=n;},
     freeze(){pageSuspended=true;save();return this.read();}
    };
   `+mark)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.wandererQA,null,{timeout:50000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const close=()=>p.locator('#closeBtn').tap();
  const visit=async()=>{await p.evaluate(()=>wandererQA.near());await p.locator('#interactBtn').tap();await p.locator('[data-wanderer=b0]').waitFor();};
  await p.evaluate(()=>wandererQA.seed(42,1470,970));
  const legacy=await p.evaluate(()=>wandererQA.run(42,1));
  assert.ok(Math.hypot(legacy.point[0]-1470,legacy.point[1]-970)<8,'saved positions are not snapped');
  const morning=await p.evaluate(()=>wandererQA.run(42,360));
  assert.ok(Math.hypot(morning.point[0]-1410,morning.point[1]-930)<3&&morning.far>1000&&morning.allDry);
  assert.ok(morning.max<8,'continuous far movement');
  const ordinary=await p.evaluate(()=>wandererQA.run(90,520));
  assert.ok(Math.hypot(ordinary.point[0]-1570,ordinary.point[1]-1050)<3);
  assert.equal(ordinary.receipt.site,''); 
  const night=await p.evaluate(()=>wandererQA.run(160,700));
  assert.ok(Math.hypot(night.point[0]-1305,night.point[1]-990)<3);
  await p.waitForFunction(()=>window.__haigenTrailsReady);
  const dawn=await p.evaluate(()=>wandererQA.dawn());
  assert.ok(dawn.every(r=>r.trader>0&&r.stall>0&&r.allDry&&r.max<8),JSON.stringify(dawn));
  assert.ok(dawn[0].delta>0&&dawn[0].delta<8,'leaves his rest spot at dawn in real steps');
  assert.ok(dawn.slice(1).every(r=>Math.hypot(r.point[0]-1410,r.point[1]-930)<3),'reaches his morning stall and keeps it through daylight');
  console.log('Dawn visibility and route:',JSON.stringify(dawn));


  await p.evaluate(()=>{wandererQA.seed(42,1410,930);wandererQA.run(42,5);wandererQA.near()});
  const hello=await p.evaluate(()=>wandererQA.run(55,20));
  assert.deepEqual(hello.point,[1410,930]);assert.ok(hello.greeting>0);
  const westBend=await p.evaluate(()=>wandererQA.run(56,360));
  assert.ok(Math.hypot(westBend.point[0]-1290,westBend.point[1]-892)<3&&westBend.dry&&westBend.max<8,JSON.stringify(westBend));
  assert.equal(westBend.news,null,'a route intention is not a trail report');
  const west=await p.evaluate(()=>wandererQA.run(63,360));
  assert.ok(Math.hypot(west.point[0]-1190,west.point[1]-846)<3&&west.dry&&west.max<8,JSON.stringify(west));
  assert.deepEqual(west.news,{day:0,side:'west'});
  const eastBend=await p.evaluate(()=>{wandererQA.away();wandererQA.run(90,660);return wandererQA.run(101,340)});
  assert.ok(Math.hypot(eastBend.point[0]-1650,eastBend.point[1]-1040)<3&&eastBend.dry&&eastBend.max<8,JSON.stringify(eastBend));
  const east=await p.evaluate(()=>wandererQA.run(109,360));
  assert.ok(Math.hypot(east.point[0]-1780,east.point[1]-985)<3&&east.dry&&east.max<8,JSON.stringify(east));
  assert.deepEqual(east.news,{day:0,side:'east'});
  await visit();
  assert.match(await p.locator('#modalBody').innerText(),/far bend in the eastern woods today/);
  const openShopPosition=await p.evaluate(()=>wandererQA.run(125,120));
  assert.deepEqual(openShopPosition.point,east.point,'an open shop is an explicit trade stop');
  if(process.env.WANDERER_SCREENSHOT)await p.screenshot({path:process.env.WANDERER_SCREENSHOT});
  await close();
  const back=await p.evaluate(()=>wandererQA.run(125,420));
  assert.ok(Math.hypot(back.point[0]-1570,back.point[1]-1050)<3&&back.dry,JSON.stringify(back));
  const report=await p.evaluate(()=>wandererQA.freeze());
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>wandererQA.loaded().news),report.news);
  const wet=await p.evaluate(()=>{wandererQA.seed(42,1410,930);wandererQA.weather(.94);return wandererQA.run(63,500)});
  assert.deepEqual(wet.point,[1410,930]);assert.equal(wet.news,null);assert.equal(wet.key,'stall');
  console.log('Both trails completed, greeting released, shop conversation held, reports reload, storms postpone the outing.');
  await p.evaluate(()=>{wandererQA.seed(42,1470,970);wandererQA.run(42,360)});
  await visit();
  assert.ok(await p.locator('[data-wanderer=b0]').isDisabled());
  assert.equal(await p.evaluate(()=>wandererQA.read().receipt.site),'','showing a shop is not a purchase');
  await close();
  await p.evaluate(()=>wandererQA.money(14));await visit();
  await p.locator('[data-wanderer=b0]').tap();
  const meal=await p.evaluate(()=>wandererQA.read());
  assert.equal(meal.food,1);assert.equal(meal.gold,11);assert.equal(meal.receipt.site,'stall');
  const seed0=meal.seed.reduce((a,b)=>a+b,0);
  await p.locator('[data-wseed]').first().tap();
  assert.equal(await p.evaluate(()=>wandererQA.read().seed.reduce((a,b)=>a+b,0)),seed0+1);
  await p.locator('#buyFarmPlan').tap();
  assert.equal(await p.evaluate(()=>wandererQA.read().plan),true);
  assert.equal(await p.evaluate(()=>wandererQA.read().gold),1);
  await close();
  const beforeSave=await p.evaluate(()=>wandererQA.freeze());
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const loaded=await p.evaluate(()=>wandererQA.loaded());
  assert.deepEqual(loaded.receipt,beforeSave.receipt);
  assert.deepEqual([loaded.position.x,loaded.position.y],beforeSave.point);
  const repeat=await p.evaluate(()=>{wandererQA.away();return wandererQA.run(270,500)});
  assert.ok(Math.hypot(repeat.point[0]-1410,repeat.point[1]-930)<3);
  await visit();
  assert.match(await p.locator('#modalBody').innerText(),/Trade went well by Inca’s stall/);
  assert.deepEqual(errors,[]);
  console.log('PASS: same existing Wanderer, continuous route, offscreen schedule, real touch food/seed/plan, remembered sale changes his actual next stop',size);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
