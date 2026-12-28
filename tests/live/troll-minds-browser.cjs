'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
   await r.fulfill({response:a,body:s.replace(k,`
    const loadedTrolls=Object.fromEntries(Object.entries(structuredClone(residentBook.actors)).filter(([id])=>id.startsWith('troll-')));
    window.trollMindQA={
     init(){pageSuspended=true;state.daytime=434*180+26;state.autonomy=false;state.weather.rain=0;
      const ids=caveTrolls.map(trollMindId),kinds=caveTrolls.map(t=>trollMind(t).kind);
      const decisions=Object.fromEntries(caveTrolls.map(t=>[trollMindId(t),residentAI.decide(residentBook,trollMindId(t),{now:state.residentClock,enabled:true,available:['scout','patrol']})]));
      return {ids,kinds,decisions};},
     tick(t,n){for(let i=0;i<n;i++){time+=50;state.residentClock+=50;trollLocalKnowledge(t,50);stepWoodlandResident(t,50);}},
     setup(t,at,food=18){
      Object.assign(t,at,{room:'woods',goal:null,leg:null,farmRoute:[],wait:0,headingHome:false,frogMeal:false,caughtFrog:null,stops:0,outgoing:true,outingUntil:time+120000,clueRetry:time+120000,soundRetry:time+120000,urgentRetry:0});
      Object.assign(trollMind(t).needs,{food,energy:90,health:95});
     },
     forage(){
      const t=caveTrolls[0],home=trollStumpHome,stock=state.berries,fc=frogs.length;
      const bush=objects.find(o=>o.type==='bush'&&dist(home,o)<900&&berryReady(o)&&!state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&canPlaceScenery(o)&&!campDanger(o.x,o.y)&&[[100,0],[-100,0],[0,100],[0,-100]].some(([dx,dy])=>autoStand(o.x+dx,o.y+dy)&&!campDanger(o.x+dx,o.y+dy)));
      if(!bush)return {found:false};
      const at=[[100,0],[-100,0],[0,100],[0,-100]].map(([dx,dy])=>({x:bush.x+dx,y:bush.y+dy})).find(q=>autoStand(q.x,q.y)&&!campDanger(q.x,q.y));
      this.setup(t,at);
      let chosen=null,travel=0,dry=true;
      for(let i=0;i<800;i++){const before={x:t.x,y:t.y};this.tick(t,1);travel+=dist(before,t);dry&&=walkingLakeLevel(t.x,t.y)>=1&&!blockedBySolid(t.x,t.y);if(t.goal?.food)chosen=t.goal.foodId;if(trollMind(t).needs.food>40)break;}
      return {found:true,chosen,travel,dry,food:trollMind(t).needs.food,spent:chosen!==null&&!berryReady(objects.find(o=>o.id===chosen)),stock,after:state.berries,frogs:fc===frogs.length,memory:trollMind(t).memory};
     },
     social(){
      const q=caveTrolls.find(t=>t.sprite===2),t=caveTrolls.find(t=>t.sprite===3),m=trollMind(t);
      const at=[[140,0],[-140,0],[0,140],[0,-140],[110,110],[-110,-110]].map(([dx,dy])=>({x:q.x+dx,y:q.y+dy})).find(p=>autoStand(p.x,p.y)&&!campDanger(p.x,p.y)&&[.25,.5,.75].every(f=>!blockedBySolid(p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f)));
      if(!at)return {found:false};
      this.setup(t,at,80);m.needs.company=8;m.needs.knowledge=30;m.decisionAt=null;t.socialRetry=0;t.nextMindShare=0;
      const before=m.relationships['troll-bram']??50,remote=m.memory.some(e=>e.author==='troll-bram');
      t.goal=outdoorGoal(t);t.goalStarted=time;t.farmRoute=trollFarmRoute(t,t.goal);
      const chosen=t.goal.social;
      let walk=0,dry=true;
      for(let i=0;i<600;i++){
       const old={x:t.x,y:t.y};this.tick(t,1);walk+=dist(old,t);dry&&=walkingLakeLevel(t.x,t.y)>=1&&!blockedBySolid(t.x,t.y);
       if(m.memory.some(e=>e.author==='troll-bram'&&e.via==='conversation'))break;
      }
      return {found:true,chosen,before,remote,walk,dry,trust:m.relationships['troll-bram'],learned:m.memory.some(e=>e.author==='troll-bram'&&e.via==='conversation'&&e.source==='troll-bram'),company:m.needs.company};
     },
     fungi(){
      const t=caveTrolls[0],peer=caveTrolls[2],patch=woodlandDetails.find(o=>o.seed===9&&trollFungiReady(o));
      if(!patch)return {found:false};
      const p=kevGroundApproach(trollStumpHome,patch,autoStand),origin={x:p.x+90,y:p.y},neighbour={x:p.x+65,y:p.y};
      if(!autoStand(origin.x,origin.y)||!autoStand(neighbour.x,neighbour.y)||!grandMindClear(origin,p))return {found:false};
      const beforeHarvest={...state.harvestedAt},stock=[state.berries,state.mushrooms,state.medicinalMushrooms],out={found:true,seed:patch.seed};
      const restoreBerries=()=>{for(const row of objects)if(row.type==='bush'){if(Object.hasOwn(beforeHarvest,row.id))state.harvestedAt[row.id]=beforeHarvest[row.id];else delete state.harvestedAt[row.id];}};
      try{
       for(const row of objects)if(row.type==='bush')state.harvestedAt[row.id]=Date.now();
       this.setup(t,origin,32);this.setup(peer,neighbour,25);peer.wait=10000;
       // A selected team patch is not stolen by the new autonomous forager.
       const oldOrders=state.teamOrders;state.teamOrders=[{ref:{kind:'fungi',id:patch.seed},issued:state.daytime}];
       out.reserved=!trollFoodSites(t).some(g=>g.fungi===patch.seed);state.teamOrders=oldOrders;
       const g=outdoorGoal(t);
       out.planned=g.fungi===patch.seed;
       if(!out.planned)return out;
       t.goal=g;t.goalStarted=time;t.farmRoute=trollFarmRoute(t,g);
       const peerBefore=trollMind(peer).needs.food;let walk=0,dry=true;
       for(let i=0;i<600&&dist(t,g)>9;i++){const old={x:t.x,y:t.y};this.tick(t,1);walk+=dist(old,t);dry&&=walkingLakeLevel(t.x,t.y)>=1&&!blockedBySolid(t.x,t.y);}
       out.walk=walk;out.dry=dry;out.arrived=dist(t,g)<=12;
       const donorBefore=trollMind(t).needs.food,oldM=JSON.stringify([trollMind(t),trollMind(peer)]),oldStamp=state.harvestedAt['fungi:'+patch.seed],set=Storage.prototype.setItem;
       Storage.prototype.setItem=function(){throw Error('disposable interrupted fungi save');};
       try{out.failed=trollEatFungi(t,g)===false;}finally{Storage.prototype.setItem=set;}
       out.rollback=oldM===JSON.stringify([trollMind(t),trollMind(peer)])&&state.harvestedAt['fungi:'+patch.seed]===oldStamp&&woodlandFungiReady(patch);
       // Continue actual 1.8s gathering animation and transaction after retry.
       for(let i=0;i<100&&woodlandFungiReady(patch);i++)this.tick(t,1);
       out.spent=!woodlandFungiReady(patch);out.donorGain=trollMind(t).needs.food-donorBefore;out.peerGain=trollMind(peer).needs.food-peerBefore;
       out.shared=trollMind(t).memory.some(m=>m.tag==='fungiShared'&&m.via==='firsthand')&&trollMind(peer).memory.some(m=>m.tag==='fungiReceived'&&m.via==='firsthand');
       out.trust=trollMind(peer).relationships[trollMindId(t)]??50;
       const exact=JSON.stringify([trollMind(t),trollMind(peer)]);out.duplicate=trollEatFungi(t,g)===false&&exact===JSON.stringify([trollMind(t),trollMind(peer)]);
       out.playerStock=JSON.stringify(stock)===JSON.stringify([state.berries,state.mushrooms,state.medicinalMushrooms]);out.stamp=state.harvestedAt['fungi:'+patch.seed];
       return out;
      }finally{restoreBerries();}
     },
     fungiSolo(){
      const t=caveTrolls[3],safe=woodlandDetails.filter(o=>trollFungiReady(o)&&o.seed!==9);
      const candidate=safe.map(o=>{const g=kevGroundApproach(t,o,autoStand);if(!g)return null;
       const at=[[90,0],[-90,0],[0,90],[0,-90]].map(([dx,dy])=>({x:g.x+dx,y:g.y+dy})).find(p=>elfVisitStand(p.x,p.y)&&grandMindClear(p,g));
       return at&&{o,g,at};
      }).find(v=>v&&caveTrolls.every(q=>q===t||q.room!=='woods'||dist(q,v.g)>150));
      if(!candidate)return {found:false};
      const {o,at}=candidate,before={...state.harvestedAt},stock=[state.berries,state.mushrooms,state.medicinalMushrooms];
      try{
       for(const row of objects)if(row.type==='bush')state.harvestedAt[row.id]=Date.now();
       this.setup(t,at,18);
       const medicinal=woodlandDetails.find(x=>x.kind==='fungi'&&medicinalMushroom(x));
       const options=trollFoodSites(t),g=outdoorGoal(t),actual=woodlandDetails.find(x=>x.kind==='fungi'&&x.seed===g.fungi);
       if(!actual)return {found:true,planned:false,options:options.length};
       t.goal=g;t.goalStarted=time;t.farmRoute=trollFarmRoute(t,g);
       let walk=0,dry=true;const peerNeeds=caveTrolls.filter(q=>q!==t).map(q=>trollMind(q).needs.food);
       for(let i=0;i<650&&woodlandFungiReady(actual);i++){const from={x:t.x,y:t.y};this.tick(t,1);walk+=dist(from,t);dry&&=elfVisitStand(t.x,t.y);}
       return {found:true,planned:true,seed:actual.seed,walk,dry,spent:!woodlandFungiReady(actual),food:trollMind(t).needs.food,
        noPeer:peerNeeds.every((v,i)=>v===trollMind(caveTrolls.filter(q=>q!==t)[i]).needs.food),
        medicinalExcluded:!!medicinal&&!trollFungiReady(medicinal),stock:JSON.stringify(stock)===JSON.stringify([state.berries,state.mushrooms,state.medicinalMushrooms]),stamp:state.harvestedAt['fungi:'+actual.seed]};
      }finally{for(const row of objects)if(row.type==='bush'){if(Object.hasOwn(before,row.id))state.harvestedAt[row.id]=before[row.id];else delete state.harvestedAt[row.id];}}
     },
     scarcity(){
      const t=caveTrolls[1],crop=gardenCrops[0],stamp={...state.harvestedAt},gate={x:gardenPlot.x,y:gardenPlot.y+farmDimensions().h*.60};
      state.gardenTier=1;state.gardenSlots={};for(const c of gardenCrops)state.gardenSlots[c]=[];
      state.gardenSlots[crop][0]={ready:Date.now()-1000,picked:0};state.teamOrders=[];farmRouteAttempt=null;incaActor.farmApproach=null;
      state.nextTrollFrogHuntAt=Date.now()+600000;state.nextTrollVegRaidAt=0;
      for(const row of objects)if(row.type==='bush')state.harvestedAt[row.id]=Date.now();
      for(const row of woodlandDetails)if(row.kind==='fungi'&&!medicinalMushroom(row))state.harvestedAt['fungi:'+row.seed]=Date.now();
      const at=[gate,{x:gate.x+60,y:gate.y},{x:gate.x-60,y:gate.y}].find(q=>autoStand(q.x,q.y));
      if(!at)return {found:false};
      try{
       this.setup(t,at,75);let healthy=outdoorGoal(t);
       this.setup(t,at,35);let moderate=outdoorGoal(t);
       this.setup(t,at,15);let severe=outdoorGoal(t);
       if(!severe.raid)return {found:true,healthy:!!healthy.raid,moderate:!!moderate.raid,severe:!!severe.raid,at,food:trollMind(t).needs.food};
       // Install the actual selected task on the same actor, use original garden gate routing.
       t.goal=severe;t.goalStarted=time;t.farmRoute=trollFarmRoute(t,severe);const stock=state.vegetables;
       let travel=0,dry=true;
       for(let i=0;i<1400&&gardenCropRipe(crop,0);i++){const old={x:t.x,y:t.y};this.tick(t,1);travel+=dist(old,t);dry&&=walkingLakeLevel(t.x,t.y)>=1&&!blockedBySolid(t.x,t.y);}
       return {found:true,healthy:!!healthy.raid,moderate:!!moderate.raid,severe:!!severe.raid,travel,dry,consumed:!gardenCropRipe(crop,0),food:trollMind(t).needs.food,stock,after:state.vegetables};
      }finally{state.harvestedAt=stamp;}
     },
     bunk(){
      const t=caveTrolls[2],m=trollMind(t);
      const point=mountainRoutes[0].find(p=>mountainDutyPath(p[0],p[1],mountainChambers.bunks.mouth));
      if(!point)return {found:false};
      const entry=mountainRoutes[0][0];Object.assign(t,{x:entry[0],y:entry[1],room:'mountain',frogMeal:false,wait:0,node:0,routeIndex:0,direction:1,nextOutingAt:time-10});caveDuty.delete(t);m.needs.energy=15;m.needs.food=80;
      for(let i=0;i<6;i++){time+=50;state.residentClock+=50;updateCaveResidents(50);}
      const stayedHome=t.room==='mountain';
      Object.assign(t,{x:point[0],y:point[1],room:'mountain',frogMeal:false,wait:0,node:2});caveDuty.delete(t);m.needs.energy=15;m.needs.food=80;
      const before=m.needs.energy;let busy=false,distance=0,dry=true;
      for(let i=0;i<1800;i++){const old={x:t.x,y:t.y};time+=50;state.residentClock+=50;trollLocalKnowledge(t,50);advanceMountainDuty(t,50);const d=caveDuty.get(t);busy||=d?.key==='bunks'&&d.phase==='busy';distance+=dist(old,t);dry&&=mountainWalkable(t.x,t.y);if(m.needs.energy>40)break;}
      return {found:true,stayedHome,busy,distance,dry,before,energy:m.needs.energy,last:m.lastAction};
     },
     frog(){
      const t=caveTrolls[3],m=trollMind(t),pt=mountainRoutes[0].find(p=>mountainWalkable(...p));
      if(!pt||frogs.filter(f=>f.id!==state.carriedFrogId).length<2)return {found:false,count:frogs.length};
      // Isolate actual already-captured custody from the separate hunt population gate.
      // The fixture may have fewer than 26 frogs; no hunt is initiated here.
      const before=frogs.length;
      Object.assign(t,{room:'mountain',x:pt[0],y:pt[1],node:2});m.needs.food=20;
      const capture=()=>{const f=frogs.find(f=>f.id!==state.carriedFrogId);if(!f)throw Error('fixture frog missing');frogs.splice(frogs.indexOf(f),1);t.caughtFrog={id:f.id,sex:f.sex,colour:f.colour};t.frogMeal=true;return f.id;};
      const first=capture(),a=finishTrollFrogMeal(t,()=>0),afterEscape=m.needs.food,escaped=caveFoodinis().some(f=>f.id===first);
      const second=capture(),b=finishTrollFrogMeal(t,()=>.99),afterEat=m.needs.food;
      return {found:true,a,b,afterEscape,afterEat,escaped,notDuplicated:!caveFoodinis().some(f=>f.id===second),remaining:frogs.length,before};
     },
     snapshot(){return Object.fromEntries(caveTrolls.map(t=>[trollMindId(t),structuredClone(trollMind(t))]));},
     saved(){return loadedTrolls;},fungiStamp(seed){return state.harvestedAt['fungi:'+seed];},persist(){return writeGameSave(true);}
    };
   `+k)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.trollMindQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const init=await p.evaluate(()=>trollMindQA.init());assert.equal(new Set(init.ids).size,4);assert.equal(new Set(init.kinds).size,4);assert.ok(new Set(Object.values(init.decisions)).size>=2,JSON.stringify(init));
  const forage=await p.evaluate(()=>trollMindQA.forage());assert.ok(forage.found&&forage.chosen!=null&&forage.travel>5&&forage.dry&&forage.food>40&&forage.spent&&forage.stock===forage.after&&forage.frogs,JSON.stringify(forage));
  const social=await p.evaluate(()=>trollMindQA.social());assert.ok(social.found&&social.chosen===2&&!social.remote&&social.walk>5&&social.dry&&social.trust>social.before&&social.learned&&social.company>8,JSON.stringify(social));
  const fungi=await p.evaluate(()=>trollMindQA.fungi());
  console.log('FUNGI',width,JSON.stringify(fungi));assert.ok(fungi.found&&fungi.reserved&&fungi.planned&&fungi.walk>60&&fungi.dry&&fungi.arrived&&fungi.failed&&fungi.rollback&&fungi.spent&&fungi.donorGain>22&&fungi.donorGain<=24&&fungi.peerGain===24&&fungi.shared&&fungi.trust>50&&fungi.duplicate&&fungi.playerStock&&fungi.stamp,JSON.stringify(fungi));
  const solo=await p.evaluate(()=>trollMindQA.fungiSolo());
  console.log('FUNGI SOLO',width,JSON.stringify(solo));assert.ok(solo.found&&solo.planned&&solo.walk>5&&solo.dry&&solo.spent&&solo.food>62&&solo.noPeer&&solo.medicinalExcluded&&solo.stock&&solo.stamp,JSON.stringify(solo));
  const scarcity=await p.evaluate(()=>trollMindQA.scarcity());assert.ok(scarcity.found&&!scarcity.healthy&&!scarcity.moderate&&scarcity.severe&&scarcity.travel>5&&scarcity.dry&&scarcity.consumed&&scarcity.food>40&&scarcity.stock===scarcity.after,JSON.stringify(scarcity));
  const bunk=await p.evaluate(()=>trollMindQA.bunk());assert.ok(bunk.found&&bunk.stayedHome&&bunk.busy&&bunk.distance>5&&bunk.dry&&bunk.energy>40,JSON.stringify(bunk));
  const frog=await p.evaluate(()=>trollMindQA.frog());assert.ok(frog.found&&frog.a==='escaped'&&frog.b==='eaten'&&frog.afterEscape===20&&frog.afterEat>40&&frog.escaped&&frog.notDuplicated&&frog.remaining===frog.before-2,JSON.stringify(frog));
  const original=await p.evaluate(()=>{const ok=trollMindQA.persist();return {ok,actors:trollMindQA.snapshot()};});assert.ok(original.ok);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const saved=await p.evaluate(()=>trollMindQA.saved());
  assert.equal(await p.evaluate(seed=>trollMindQA.fungiStamp(seed),fungi.seed),fungi.stamp,'actual spent fungi patch persisted');
  assert.equal(await p.evaluate(seed=>trollMindQA.fungiStamp(seed),solo.seed),solo.stamp,'actual solo fungi patch persisted');
  for(const [id,a] of Object.entries(original.actors)){assert.deepEqual(saved[id].needs,a.needs);assert.deepEqual(saved[id].memory,a.memory);}
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height,'troll minds, real foraging, desperation-only crop theft, physical bunk rest, real frog escape and meal, saved memories',JSON.stringify({init,forage,social,scarcity,bunk,frog}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
