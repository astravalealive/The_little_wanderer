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
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.ok(source.includes(mark));
   const needle='const active=wandererMarket.activeCamp(wandererKit,state.daytime)?.key,preferred=wanderer.campSite;';
   assert.equal(source.split(needle).length,2);
   // Keep the first actual rehydrated site assessment, before any movement.
   const raw=source.replace(needle,needle+`if(active&&!window.campReloadAssessment){const p=wandererMarket.stops[active];window.campReloadAssessment={active,healthy:wandererCampHealthy(active),gap:dist(wanderer,p),dry:wandererRouteStand(p.x,p.y),danger:campDanger(p.x,p.y),land:islandDepth(p.x,p.y),lake:walkingLakeLevel(p.x,p.y),foot:[-68,-34,0,34,68].flatMap(dx=>[-15,0,15].map(dy=>({dx,dy,ok:wandererDry(p.x+dx,p.y+dy)}))).filter(v=>!v.ok),edge:wandererDry(p.x,p.y+92)};}`);
   await r.fulfill({response,body:raw.replace(mark,`
    const loadedMarket={receipt:{...wandererReceipt},position:state.wandererPosition,news:state.wandererTrailNews,kit:structuredClone(wandererKit),rack:structuredClone(state.wandererRackNote||null),day:state.daytime};
    window.wandererQA={
     ward(){return {east:dist(wandererMarket.stops.eastTrail,ruins),ward:FENRIR_WARD,study:210,eastOpen:wandererRouteStand(wandererMarket.stops.eastTrail.x,wandererMarket.stops.eastTrail.y),stoneClosed:!fenrirOutsideWard(ruins.x,ruins.y)};},
     artReady:()=>artProps.naturalWidth>0&&wandererArt.naturalWidth>0&&wandererSleepArt.naturalWidth>0,
     loaded:()=>loadedMarket,
     rack(){return wandererRackNotice();},
     atRack(){
      Object.assign(state,{x:artCart.x,y:artCart.y+43,autonomy:false});cameraDetached=false;controlledSibling='haigen';
      if(nico.ready&&!nikoAtHideaway()&&dist(state,nico)<110){const q=[{x:2378,y:1923},{x:1880,y:1780},{x:1900,y:1200}].find(p=>nicoGround(p.x,p.y));if(q){Object.assign(nico,q,{goal:null,route:[],wait:90000,followTime:0});state.nicoPosition=q;}}
      focusGameSiblingCamera(state);
     },
     read(){return {point:[wanderer.x,wanderer.y],receipt:{...wandererReceipt},
      news:state.wandererTrailNews||null,key:wanderer.marketStop,greeting:wanderer.greeting,
      kit:structuredClone(wandererKit),campPoint:wandererKit.camp?wandererMarket.stops[wandererKit.camp.key]:null,action:wanderer.action,isLit:wandererMarket.flame(wandererKit,state.daytime),
      blocked:(()=>{const c=wandererMarket.activeCamp(wandererKit,state.daytime);if(!c)return false;const q=wandererMarket.stops[c.key];return blockedBySolid(q.x,q.y+66)})(),
      gold:atelier.purse,food:state.food,far:Math.hypot(wanderer.x-cam.x,wanderer.y-cam.y),plan:farmPlans()[2]===true,
      seed:gardenCrops.map(c=>state.gardenSeeds[c]||0),allDry:nicoGround(wanderer.x,wanderer.y)}},
     away(){state.autonomy=false;state.resting=false;autoDestination=null;joy={x:0,y:0};cam.x=state.x=3600;cam.y=state.y=2700;cameraDetached=true;},
     near(){state.autonomy=false;state.resting=false;autoDestination=null;joy={x:0,y:0};controlledSibling='haigen';
      // Choose an actual dry merchant approach clear of another resident's
      // higher-priority companion prompt; do not bypass the game's Interact.
      const spots=[[0,35],[0,70],[70,0],[-70,0],[50,50],[-50,50],[78,0],[-78,0]];
      const safe=spots.map(([dx,dy])=>({x:wanderer.x+dx,y:wanderer.y+dy})).filter(q=>autoStand(q.x,q.y)&&dist(q,artCart)>=82);
      let q=safe.find(q=>(!brianActor.ready||brianActor.inside||dist(q,brianActor)>112)&&(!nico.ready||nikoAtHideaway()||dist(q,nico)>122));
      // The old stable P320 can genuinely offer Brian instead when he
      // independently visits the stall. Isolate the targeted merchant
      // interaction if no dry position can distinguish the two.
      if(!q){q=safe[0];if(q&&brianActor.ready&&!brianActor.inside&&dist(q,brianActor)<=112){Object.assign(brianActor,brianHomeFoot,{target:null,wait:90000});}
       if(q&&nico.ready&&!nikoAtHideaway()&&dist(q,nico)<=122){const q2=[{x:2378,y:1923},{x:1880,y:1780},{x:1900,y:1200}].find(p=>nicoGround(p.x,p.y));if(q2){Object.assign(nico,q2,{goal:null,route:[],wait:90000,followTime:0});state.nicoPosition=q2;}}}
      if(!q)q={x:wanderer.x,y:wanderer.y+35};
      cam.x=state.x=q.x;cam.y=state.y=q.y;cameraDetached=false;},
     seed(t,x,y){
      this.away();state.daytime=t;state.weather.rain=0;delete state.wandererTrailNews;delete state.wandererRackNote;wanderer.rackDepartureReady=false;Object.assign(wandererKit,wandererMarket.provision());
      Object.assign(wandererReceipt,wandererMarket.restore());
      Object.assign(wanderer,{x,y,ready:false,target:null,wait:0,marketStop:'',greeting:0,greetAgain:0,greeted:false,scoutCheck:0,skippedScout:'',campCheck:0});
      wandererCampFailed.clear();wandererMindRun.trip=null;wandererMindRun.retry=0;wanderer.campSite='';state.wandererPosition={x,y};atelier.purse=0;state.food=0;state.gardenTier=1;state.farmBlueprints={};
     },
     weather(n){state.weather.rain=n;},
     earlyLegacyTrip(forceFallback=false){
      const t=9*180+15.9,prev=wandererMarket.target,origin=wandererMarket.stops.stall;
      this.seed(t,origin.x,origin.y);
      Object.assign(wandererReceipt,{site:'stall',day:8});
      // A greedy path failure must not strand a traveller on otherwise dry ground.
      if(forceFallback)wandererMarket.target=()=>null;
      let dry=true,max=0;
      try{
       for(let i=0;i<1700;i++){
        const x=wanderer.x||origin.x,y=wanderer.y||origin.y;
        state.daytime+=50*.00015;time+=50;
        updateWanderer(50);
        dry&&=wandererDry(wanderer.x,wanderer.y);
        max=Math.max(max,Math.hypot(wanderer.x-x,wanderer.y-y));
        if(state.wandererTrailNews?.side==='west')break;
       }
       return {...this.read(),dry,max,phase:state.daytime%180};
      }finally{wandererMarket.target=prev;}
     },
     run(t,n){state.daytime=t;let max=0,dry=true;for(let i=0;i<n;i++){
      const x=wanderer.x,y=wanderer.y;updateWanderer(50);dry=dry&&wandererDry(wanderer.x,wanderer.y);max=Math.max(max,Math.hypot(wanderer.x-x,wanderer.y-y));
     }return {...this.read(),max,dry};},
     dawn(){
      const oldX=cam.x,oldY=cam.y;
      cam.x=artCart.x;cam.y=artCart.y+58;
      let current=this.run(170,1),counts=[];
      for(const t of [171,179.9,180.1,186]){
       const prev=current.point;
       // Offscreen movement is budgeted; the first 50ms callback may
       // legitimately be skipped. Observe the first real departure step.
       if(t===171){
        for(let i=0;i<10;i++){current=this.run(t,1);if(Math.hypot(current.point[0]-prev[0],current.point[1]-prev[1])>.001)break;}
       }else current=this.run(t,1160);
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
     sleepPose(){time+=1600;},
     money(n){atelier.purse=n;},
     supplies(food,gold){state.food=food;wandererKit.gold=gold;},
     frameCamp(){cam.x=wanderer.x+8;cam.y=wanderer.y-65;draw();},
     fireArtReady(){return woodlandHearthArt.naturalWidth===840&&campfireArt.every(i=>i.naturalWidth>0);},
     holdFireFrame(held){pageSuspended=held;},
     hearthSource(broken){woodlandHearthArt.src=broken?'data:image/webp,unreadable':'./assets/first-clearing-hearth-v1.webp';},
     hearthFailed(){return woodlandHearthArt.complete&&!woodlandHearthArt.naturalWidth;},
     fireFrame(phase,mode='wanderer',later=0){
      const site=wandererMarket.stops[wandererKit.camp.key];
      const fireX=mode==='travel'?site.x+34:site.x,fireY=mode==='travel'?site.y+24:site.y+66;
      const saved={daytime:state.daytime,resting:state.resting,travelCamp,time,wandererReady:wanderer.ready};
      cam.x=site.x+12;cam.y=site.y-60;cameraDetached=true;
      state.daytime=phase;time+=later;
      if(mode==='travel'){state.resting=true;travelCamp=site;wanderer.ready=false;}
      const calls=[],original=ctx.drawImage;
      ctx.drawImage=function(source,...a){
       if((source===woodlandHearthArt||campfireArt.includes(source))&&
          Math.abs(a.at(-4)+a.at(-2)/2-fireX)<.1)
        calls.push({source:source===woodlandHearthArt?'hearth':campfireArt.indexOf(source),a});
       return original.call(this,source,...a);
      };
      try{draw();}finally{
       ctx.drawImage=original;state.daytime=saved.daytime;state.resting=saved.resting;
       travelCamp=saved.travelCamp;time=saved.time;wanderer.ready=saved.wandererReady;
      }
      return {calls,x:fireX,y:fireY};
     },
     blockCamp(){
      pageSuspended=true;const c=wandererMarket.activeCamp(wandererKit,state.daytime);
      if(!c)throw Error('No real occupied remote camp');
      const site=wandererMarket.stops[c.key],o={id:99000380,type:'rock',x:site.x+68,y:site.y,size:.7};
      const key=Math.floor(o.x/solidCellSize)+','+Math.floor(o.y/solidCellSize),bucket=solidCells.get(key)||[];
      const start={x:wanderer.x,y:wanderer.y},fuel=wandererKit.wood,meals=wandererKit.meals;
      bucket.push(o);solidCells.set(key,bucket);objects.push(o);
      try{
       const obstruction=!wandererDry(site.x+68,site.y);
       const unsafe=!wandererCampHealthy(c.key);wanderer.campCheck=0;
       let moved=0,max=0,dry=true;
       for(let i=0;i<120;i++){const q={x:wanderer.x,y:wanderer.y};time+=50;state.residentClock+=50;updateWanderer(50);const d=dist(q,wanderer);moved+=d;max=Math.max(max,d);if(d>.01)dry&&=wandererDry(wanderer.x,wanderer.y);}
       return {obstruction,unsafe,moved,max,dry,away:dist(start,wanderer)>10,lit:wandererMarket.flame(wandererKit,state.daytime),fuel,meals,afterFuel:wandererKit.wood,afterMeals:wandererKit.meals};
      }finally{bucket.splice(bucket.indexOf(o),1);objects.splice(objects.indexOf(o),1);}
     },
     freeze(){pageSuspended=true;const ok=writeGameSave(true);if(!ok)throw Error(window.__haigenLastSaveError||'fixture save failed');return this.read();}
    };
   `+mark)});});
  const ready=async()=>{await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.wandererQA?.artReady(),null,{timeout:65000});await p.waitForFunction(()=>{const e=document.querySelector('#woodlandOpening');return !e||e.hidden||getComputedStyle(e).pointerEvents==='none'||getComputedStyle(e).display==='none';},null,{timeout:65000});};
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
  const night=await p.evaluate(()=>wandererQA.run(160,1400));
  assert.ok(night.kit.camp?.key&&night.campPoint&&Math.hypot(night.point[0]-night.campPoint.x,night.point[1]-night.campPoint.y)<3&&Math.hypot(night.point[0]-1410,night.point[1]-930)>900&&Math.hypot(night.point[0]-1500,night.point[1]-1500)>1050&&Math.hypot(night.point[0]-2160,night.point[1]-460)>850&&night.dry&&night.max<8,JSON.stringify(night));
  assert.equal(night.kit.lastCamp,night.kit.camp.key);assert.equal(night.isLit,true);assert.equal(night.blocked,true);assert.equal(night.kit.wood,1);
  assert.equal(night.kit.meals,2,'meal must warm before consumption');
  const eaten=await p.evaluate(()=>wandererQA.run(161,20));
  assert.equal(eaten.kit.meals,1);assert.ok(eaten.kit.food>night.kit.food);
  assert.equal(eaten.action,'eat');
  const asleep=await p.evaluate(()=>{wandererQA.sleepPose();return wandererQA.run(161,2)});
  assert.equal(asleep.action,'sleep');
  await p.waitForFunction(()=>wandererQA.fireArtReady());
  const frame=async(phase,mode,later)=>p.evaluate(([phase,mode,later])=>wandererQA.fireFrame(phase,mode,later),[phase,mode,later]);
  function painted(scene,lit){
   assert.deepEqual(scene.calls.map(c=>c.source),lit?['hearth','hearth','hearth']:['hearth','hearth']);
   const ring=scene.calls[0].a;
   assert.deepEqual(ring.slice(0,4),[0,0,312,216],'same painted stone cut as the main hearth');
   assert.ok(Math.abs(ring[6]-53.04)<.001&&Math.abs(ring[5]+ring[7]-scene.y)<.001,'small fire is grounded at its own front edge');
   assert.equal(scene.calls[1].a[1],lit?112:0,'flame sits on embers; a cold fire has wood and no flame');
  }
  async function capture(phase,mode,path){
   if(!path)return frame(phase,mode);
   await p.evaluate(()=>wandererQA.holdFireFrame(true));
   try{const shot=await frame(phase,mode);await p.screenshot({path});return shot;}
   finally{await p.evaluate(()=>wandererQA.holdFireFrame(false));}
  }
  const nightFrame=await capture(161,'wanderer',process.env.WANDERER_CAMP_SCREENSHOT);
  painted(nightFrame,true);
  const motionA=await frame(161,'wanderer',0),motionB=await frame(161,'wanderer',240);
  assert.notDeepEqual(motionA.calls.at(-1).a.slice(0,2),motionB.calls.at(-1).a.slice(0,2));
  await p.emulateMedia({reducedMotion:'reduce'});
  const stillA=await frame(161,'wanderer',0),stillB=await frame(161,'wanderer',440);
  assert.deepEqual(stillA.calls,stillB.calls,'reduced motion uses a single flame cel and fixed contact');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const travel=await capture(90,'travel',process.env.WANDERER_DAY_SCREENSHOT);
  painted(travel,true);
  assert.deepEqual(travel.calls[0].a.slice(0,4),nightFrame.calls[0].a.slice(0,4),'temporary player camp shares the painted art cut');
  assert.deepEqual(travel.calls[0].a.slice(6),nightFrame.calls[0].a.slice(6),'same painted hearth scale, separately grounded clear of the adult bedroll');
  await p.evaluate(()=>wandererQA.hearthSource(true));
  await p.waitForFunction(()=>wandererQA.hearthFailed());
  const fallback=await frame(161);
  assert.deepEqual(fallback.calls.map(c=>c.source),[0,2],'bad shared atlas uses the existing painted ring and flame');
  await p.evaluate(()=>wandererQA.hearthSource(false));
  await p.waitForFunction(()=>wandererQA.fireArtReady());
  console.log('Trail hearth art: grounded ring in day/night, animated flame, fixed reduced motion, and painted decode fallback.');
  const campSave=await p.evaluate(()=>{wandererQA.away();return wandererQA.freeze()});
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>wandererQA.loaded().kit),campSave.kit);
  const campReturn=await p.evaluate(()=>{wandererQA.away();return wandererQA.run(162,30)});
  assert.equal(campReturn.kit.meals,1);assert.equal(campReturn.kit.wood,1);
  const assessment=await p.evaluate(()=>window.campReloadAssessment);
  assert.ok(assessment&&assessment.active===campSave.kit.camp.key&&assessment.gap<3,JSON.stringify(assessment));
  let safeReload=assessment.healthy;
  if(assessment.healthy){
   assert.equal(campReturn.isLit,true);
   assert.equal(campReturn.kit.camp.key,assessment.active);
  }else{
   // A generated solid can occupy the bed edge after rehydrate. Departure
   // is correct only when an actual failed footprint/danger check proves it.
   assert.ok(!assessment.dry||assessment.danger||assessment.land<190||assessment.lake<1.14||assessment.foot.length||!assessment.edge,JSON.stringify(assessment));
   assert.equal(campReturn.isLit,false);assert.equal(campReturn.kit.camp,null);
   assert.ok(campReturn.dry&&Math.hypot(campReturn.point[0]-campSave.point[0],campReturn.point[1]-campSave.point[1])>2);
  }
  await p.waitForFunction(()=>window.__haigenTrailsReady);
  const dawn=await p.evaluate(()=>wandererQA.dawn());
  assert.ok(dawn.every(r=>r.stall>0&&r.allDry&&r.max<8)&&dawn.slice(1).every(r=>r.trader>0),JSON.stringify(dawn));
  assert.ok(dawn[0].delta>0&&dawn[0].delta<8,'leaves his rest spot at dawn in real steps');
  assert.ok(dawn.slice(1).every(r=>Math.hypot(r.point[0]-1410,r.point[1]-930)<3),'reaches his morning stall and keeps it through daylight');
  console.log('Dawn visibility and route:',JSON.stringify(dawn));
  for(const force of [false,true]){
   const early=await p.evaluate(force=>wandererQA.earlyLegacyTrip(force),force);
   assert.ok(early.phase<39&&early.news?.side==='west'&&early.dry&&early.max<8,JSON.stringify({force,early}));
   assert.ok(Math.hypot(early.point[0]-860,early.point[1]-1250)<3);
  }
  console.log('A legacy rack sale does not hold him at the rack; a blocked short route takes the dry fallback.');

  await p.evaluate(()=>{wandererQA.seed(42,1410,930);wandererQA.run(42,5);wandererQA.near()});
  const hello=await p.evaluate(()=>wandererQA.run(55,20));
  assert.deepEqual(hello.point,[1410,930]);assert.ok(hello.greeting>0);
  const westBend=await p.evaluate(()=>wandererQA.run(56,360));
  assert.ok(Math.hypot(westBend.point[0]-1290,westBend.point[1]-892)<3&&westBend.dry&&westBend.max<8,JSON.stringify(westBend));
  assert.equal(westBend.news,null,'a route intention is not a trail report');
  const west=await p.evaluate(()=>wandererQA.run(63,360));
  assert.ok(Math.hypot(west.point[0]-860,west.point[1]-1250)<3&&west.dry&&west.max<8,JSON.stringify(west));
  assert.deepEqual(west.news,{day:0,side:'west'});
  const eastBend=await p.evaluate(()=>{wandererQA.away();wandererQA.run(90,660);return wandererQA.run(101,340)});
  assert.ok(Math.hypot(eastBend.point[0]-1650,eastBend.point[1]-1040)<3&&eastBend.dry&&eastBend.max<8,JSON.stringify(eastBend));
  const east=await p.evaluate(()=>wandererQA.run(109,360));
  const ward=await p.evaluate(()=>wandererQA.ward());assert.ok(ward.east>ward.ward&&ward.ward>ward.study&&ward.eastOpen&&ward.stoneClosed,JSON.stringify(ward));
  assert.ok(Math.hypot(east.point[0]-2050,east.point[1]-700)<3&&east.dry&&east.max<8,JSON.stringify(east));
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
  const eastCamp=await p.evaluate(()=>{wandererQA.seed(320,1570,1050);return wandererQA.run(336,1400)});
  assert.ok(eastCamp.kit.camp?.key&&eastCamp.campPoint&&Math.hypot(eastCamp.point[0]-eastCamp.campPoint.x,eastCamp.point[1]-eastCamp.campPoint.y)<3&&Math.hypot(eastCamp.point[0]-1410,eastCamp.point[1]-930)>900&&Math.hypot(eastCamp.point[0]-1500,eastCamp.point[1]-1500)>1050&&Math.hypot(eastCamp.point[0]-2160,eastCamp.point[1]-460)>850&&eastCamp.dry&&eastCamp.max<8,JSON.stringify(eastCamp));
  assert.equal(eastCamp.kit.lastCamp,eastCamp.kit.camp.key);assert.equal(eastCamp.kit.wood,1);
  const eastSave=await p.evaluate(()=>{wandererQA.away();return wandererQA.freeze()});
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>wandererQA.loaded().kit),eastSave.kit);
  const eastAssess=await p.evaluate(()=>window.campReloadAssessment);
  assert.ok(eastAssess&&eastAssess.active===eastSave.kit.camp.key&&eastAssess.gap<3,JSON.stringify(eastAssess));
  assert.ok(eastAssess.healthy,'Second surveyed remote site should remain dry and clear after reload');
  safeReload||=eastAssess.healthy;assert.ok(safeReload);
  const stillEast=await p.evaluate(()=>{wandererQA.away();return wandererQA.run(336,20)});
  assert.equal(stillEast.isLit,true);assert.equal(stillEast.kit.wood,eastSave.kit.wood);
  assert.equal(stillEast.kit.meals,eastSave.kit.meals);

  const rainCamp=await p.evaluate(()=>{wandererQA.weather(.95);return wandererQA.run(337,120)});
  assert.equal(rainCamp.isLit,false);assert.equal(rainCamp.blocked,false);
  painted(await frame(337),false);
  const nextSunrise=await p.evaluate(()=>{wandererQA.weather(0);return wandererQA.run(353,1400)});
  assert.equal(nextSunrise.kit.camp,null);assert.equal(nextSunrise.isLit,false);
  console.log('Sunrise camp return',JSON.stringify(nextSunrise));assert.ok(Math.hypot(nextSunrise.point[0]-1410,nextSunrise.point[1]-930)<3,JSON.stringify(nextSunrise));
  console.log('Private camps alternate and pack away; one fuel and meal survive reload without duplication.');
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
  const purchase=await p.evaluate(()=>wandererQA.read());
  assert.equal(purchase.kit.gold,37,'meal, seed and plan pay the Wanderer');
  await p.locator('[data-wanderer=s5]').tap();
  const sale=await p.evaluate(()=>wandererQA.read());
  assert.equal(sale.food,0);assert.equal(sale.gold,4);
  assert.equal(sale.kit.gold,34);assert.equal(sale.kit.meals,purchase.kit.meals+1);
  await close();
  await p.evaluate(()=>wandererQA.supplies(1,0));
  await visit();assert.ok(await p.locator('[data-wanderer=s5]').isDisabled());
  assert.equal((await p.evaluate(()=>wandererQA.read())).food,1);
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
  await close();
  await p.evaluate(()=>wandererQA.seed(9*180+15.9,1410,930));
  const beforeWalk=await p.evaluate(()=>wandererQA.run(9*180+15.9,8));
  assert.equal(await p.evaluate(()=>wandererQA.rack()),null);
  const firstSteps=await p.evaluate(()=>wandererQA.run(9*180+17,12));
  assert.ok(firstSteps.max>0&&firstSteps.max<8&&firstSteps.dry);
  assert.equal(await p.evaluate(()=>wandererQA.rack()),null,'a planned walk cannot leave a note before departure');
  const out=await p.evaluate(()=>wandererQA.run(9*180+17,180));
  const expected={version:1,day:9,side:'west'};
  assert.deepEqual(await p.evaluate(()=>wandererQA.rack()),expected);
  assert.equal(out.news,null,'the note is written before he has reached the trail');
  assert.equal(out.gold,beforeWalk.gold);assert.equal(out.food,beforeWalk.food);
  await p.evaluate(()=>wandererQA.atRack());
  await p.getByRole('button',{name:'View paintings',exact:true}).tap();
  await p.getByRole('button',{name:'Read the Traveller’s note',exact:true}).tap();
  await p.getByRole('heading',{name:'The Traveller’s note',exact:true}).waitFor();
  assert.match(await p.locator('#modalBody').innerText(),/towards the west trail/);
  assert.match(await p.locator('#modalBody').innerText(),/Left on day 10/);
  await p.getByRole('button',{name:'Back to paintings',exact:true}).tap();
  await p.getByRole('heading',{name:'Inca’s Art Stall',exact:true}).waitFor();
  await close();
  await p.evaluate(()=>{wandererQA.away();wandererQA.freeze();});
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  // Read exactly what was restored before the first live frame. A slow
  // opening may let the genuine traveler return to the stall meanwhile.
  const restored=await p.evaluate(()=>wandererQA.loaded());
  assert.deepEqual(restored.rack,expected,'note is present in the restored save');
  assert.ok(Math.hypot(restored.position.x-1410,restored.position.y-930)>76);
  if(!(await p.evaluate(()=>wandererQA.rack()))){
   const arrived=await p.evaluate(()=>wandererQA.read());
   assert.ok(Math.hypot(arrived.point[0]-1410,arrived.point[1]-930)<13,'a removed note requires actual return during startup');
   // Create another note through a genuine dry departure, not a fabricated
   // save record, so the explicit clock-vs-physical-return check still runs.
   await p.evaluate(()=>{wandererQA.seed(9*180+15.9,1410,930);wandererQA.run(9*180+15.9,8);wandererQA.run(9*180+17,192);});
  }
  assert.deepEqual(await p.evaluate(()=>wandererQA.rack()),expected);
  const turning=await p.evaluate(()=>{wandererQA.away();return wandererQA.run(9*180+42,2);});
  assert.ok(Math.hypot(turning.point[0]-1410,turning.point[1]-930)>25);
  assert.deepEqual(await p.evaluate(()=>wandererQA.rack()),expected,'the clock alone cannot clear the note');
  const homeAgain=await p.evaluate(()=>wandererQA.run(9*180+42,540));
  assert.ok(Math.hypot(homeAgain.point[0]-1410,homeAgain.point[1]-930)<3&&homeAgain.dry);
  assert.equal(await p.evaluate(()=>wandererQA.rack()),null,'the note comes down on his physical return');
  await p.evaluate(()=>wandererQA.atRack());
  await p.getByRole('button',{name:'View paintings',exact:true}).tap();
  assert.equal(await p.getByRole('button',{name:'Read the Traveller’s note',exact:true}).count(),0);
  // A real occupied remote camp with a newly obstructed bed edge must be
  // abandoned, not teleport or burn a second bundle of fuel.
  await p.evaluate(()=>{document.getElementById('overlay').classList.remove('open');wandererQA.seed(320,1570,1050);wandererQA.run(336,1400);wandererQA.run(337,20);});
  const blockedCamp=await p.evaluate(()=>wandererQA.blockCamp());
  assert.ok(blockedCamp.obstruction&&blockedCamp.unsafe&&blockedCamp.away&&blockedCamp.dry&&blockedCamp.max<8&&!blockedCamp.lit,JSON.stringify(blockedCamp));
  assert.equal(blockedCamp.afterFuel,blockedCamp.fuel);assert.equal(blockedCamp.afterMeals,blockedCamp.meals);
  console.log('Actual blocked remote camp evacuated without duplicating provisions.',JSON.stringify(blockedCamp));
  assert.deepEqual(errors,[]);
  console.log('PASS: same existing Wanderer, continuous route, offscreen schedule, real touch food/seed/plan, remembered sale changes his actual next stop',size);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

