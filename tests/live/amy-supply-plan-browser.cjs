'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const planner=require('../../family-resident-ai.js');
const inputs={origin:{x:0,y:0},destination:{x:10,y:0},carried:2,reserve:2,amount:6,capacity:8,sources:[{id:1,x:2,y:0,yield:3},{id:2,x:8,y:0,yield:3},{id:3,x:0,y:100,yield:3}]};
const plan=planner.planSupply(inputs);assert.deepEqual(plan.steps,[{kind:'gather',id:1},{kind:'gather',id:2},{kind:'deliver',amount:6}]);assert.ok(plan.nodes<=128);
assert.equal(planner.planSupply({...inputs,sources:[inputs.sources[0],inputs.sources[0]]}),null);
assert.equal(planner.planSupply({...inputs,capacity:7}),null);
assert.deepEqual(planner.planSupply({...inputs,carried:8,sources:[]}).steps,[{kind:'deliver',amount:6}]);
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const planLoaded=structuredClone(state.amyLodging.supplyPlan),bagLoaded=state.amyLodging.berries;
 // Let the real world initialize. Hold only this fixture's Amy tick
 // until the test resumes the saved plan, not the first rendering frame
 // (the latter is required for real readiness).
 let holdReloadAmy=!!planLoaded;
 if(planLoaded)for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;
 let bootTravel=0,bootDry=true,bootDelivery=null;
 const originalAmyTick=tickAmy;
 tickAmy=function(dt){
  if(holdReloadAmy)return;
  const ready=amyActor.ready,p={x:amyActor.x,y:amyActor.y};originalAmyTick(dt);
  if(planLoaded&&ready&&amyActor.ready&&!bootDelivery){
   const moved=dist(p,amyActor);bootTravel+=moved;if(moved>.05)bootDry&&=amyCanStand(amyActor.x,amyActor.y);
   if(grandparents.meal?.m.stash.berries===6&&!state.amyLodging.supplyPlan){
    bootDelivery={distance:bootTravel,dry:bootDry,stock:{bag:state.amyLodging.berries,stash:grandparents.meal.m.stash.berries,food:state.food,berries:state.berries,rawMeat:state.rawMeat,fish:state.fish},contributions:structuredClone(grandparents.meal.m.contributions),canCook:grandparents.meal.canCook(),picked:structuredClone(residentBook.actors.amy.memory.filter(e=>e.tag==='goodGathering'))};
   }
  }
 };
 window.amyPlanQA={
  setup(){
   pageSuspended=true;state.daytime=25;state.autonomy=false;state.campClearingDone=true;state.campTier=5;
   let f=campsiteFire();if(!f){f={kind:'campfire',...firstFire};state.structures.push(f);}
   Object.assign(f,{lit:true,loaded:true,fuel:900});
   for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;
   grandparents.tick(0,state.residentClock);
   const meal=grandparents.meal.m,h=amyHome(),box=nannyBoxPoint(),a=amyActor;
   Object.assign(state,{x:h.x,y:h.y+140,food:20,berries:0,vegetables:0,eggs:0,rawMeat:0,fish:0,mushrooms:0});
   Object.assign(meal,{phase:'waiting',slot:0,portions:0,contributions:[]});for(const k of Object.keys(meal.stash))meal.stash[k]=0;
   state.teamOrders=[];delete residentLoreRuns.amy;amyTrip.greetAfter=state.residentClock+100000;amyTrip.observeAt=state.residentClock+100000;
   const starts=[h,...Array.from({length:32},(_,i)=>({x:box.x+180*Math.cos(i*Math.PI/16),y:box.y+180*Math.sin(i*Math.PI/16)}))];
   const n=residentBook.actors.amy.needs;Object.assign(n,{food:96,energy:96,health:97,knowledge:80,company:80});
   for(const q of starts){
    if(!amyCanStand(q.x,q.y)||campDanger(q.x,q.y))continue;
    Object.assign(a,q,{ready:true,wait:0,room:null,moving:false});state.amyLodging.position={x:a.x,y:a.y};state.amyLodging.berries=2;state.amyLodging.supplyPlan=null;
    Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,holdUntil:0,completes:0});Object.assign(amySupplyRun,{retry:0,key:null,goal:null,workAt:0,checkAt:0});
    const proposal=amySupplyPlan(a,state.residentClock);
    if(proposal&&proposal.steps.length===3)return {proposal,at:{x:a.x,y:a.y},box};
   }throw Error('No real two-gather route for the meal fixture: '+amySupplyDemand());
  },
  stock(){
   return {bag:state.amyLodging.berries,stash:grandparents.meal.m.stash.berries,food:state.food,berries:state.berries,rawMeat:state.rawMeat,fish:state.fish};
  },
  run(n,stop){
   let distance=0,dry=true;for(let i=0;i<n;i++){
    const a=amyActor,old={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickAmy(50);distance+=dist(old,a);dry&&=amyCanStand(a.x,a.y);
    if(stop())break;
   }return {distance,dry};
  },
  start(){
   const setup=this.setup(),before=this.stock();
   this.run(10,()=>!!state.amyLodging.supplyPlan);
   const plan=structuredClone(state.amyLodging.supplyPlan);if(!plan)return {before,setup,missing:'no plan'};
   const first=plan.steps[0].id;state.harvestedAt[first]=Date.now();
   // The initial route may already have one bounded replan while it is created.
   // Wait for THIS competing depletion to remove the actual selected source,
   // not merely any nonzero counter from an earlier route attempt.
   this.run(60,()=>{const next=state.amyLodging.supplyPlan;return !!next&&next.replans>plan.replans&&!next.steps.some(s=>s.id===first);});
   const replan=structuredClone(state.amyLodging.supplyPlan),afterContention=this.stock();
   const firstWalk=this.run(1400,()=>state.amyLodging.supplyPlan?.picked>=3);
   const mid=structuredClone(state.amyLodging.supplyPlan),midStock=this.stock();
   if(!writeGameSave(true))throw Error('write');return {before,setup,plan,first,replan,afterContention,firstWalk,mid,midStock};
  },
  resume(){
   pageSuspended=true;for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;amyTrip.greetAfter=state.residentClock+100000;amyTrip.observeAt=state.residentClock+100000;
   const loaded=structuredClone(state.amyLodging.supplyPlan),before=this.stock(),pre=bootTravel;
   const savedPosition=structuredClone(state.amyLodging.position);holdReloadAmy=false;
   if(!amyActor.ready)originalAmyTick(0);
   if(!amyActor.ready||dist(savedPosition,amyActor)>.1)throw Error('Restored Amy did not hydrate at her exact saved dry position');
   if(bootDelivery)return {loaded,before,walked:{distance:bootDelivery.distance,dry:bootDelivery.dry},after:bootDelivery.stock,contributions:bootDelivery.contributions.filter(c=>c.id==='amy'&&c.key==='berries'),canCook:bootDelivery.canCook,remaining:null,picked:bootDelivery.picked};
   const walked=this.run(2000,()=>grandparents.meal.m.stash.berries===6);
   walked.distance+=pre;walked.dry&&=bootDry;
   const after=this.stock(),contributions=grandparents.meal.m.contributions.filter(c=>c.id==='amy'&&c.key==='berries');
   const canCook=grandparents.meal.canCook();
   return {loaded,before,walked,after,contributions,canCook,remaining:state.amyLodging.supplyPlan,picked:residentBook.actors.amy.memory.filter(e=>e.tag==='goodGathering')};
  },
  cancelled(){
   this.setup();this.run(10,()=>!!state.amyLodging.supplyPlan);
   const prior=this.stock(),has=!!state.amyLodging.supplyPlan,priorPlayer=state.berries;
   grandparents.meal.m.stash.berries=6;
   const ran=this.run(1,()=>true);
   return {has,prior,after:this.stock(),cleared:!state.amyLodging.supplyPlan,priorPlayer,ran};
  },
  loaded:()=>({plan:planLoaded,bag:bagLoaded})
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.amyPlanQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>amyPlanQA.start());console.log('START',width,height,JSON.stringify(r));
 assert.ok(r.plan?.steps.length===3&&r.plan.steps[0].kind==='gather'&&r.plan.steps[1].kind==='gather'&&r.plan.steps[0].id!==r.plan.steps[1].id&&r.plan.steps[2].kind==='deliver'&&r.plan.steps[2].amount===6);
 assert.ok(r.replan?.replans>r.plan.replans&&!r.replan.steps.some(s=>s.id===r.first));assert.deepEqual(r.before,r.afterContention);
 assert.ok(r.firstWalk.distance>20&&r.firstWalk.dry&&r.mid?.picked===3&&r.midStock.bag===5&&r.midStock.stash===0);
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const loaded=await p.evaluate(()=>amyPlanQA.loaded());assert.deepEqual(loaded,{plan:r.mid,bag:r.midStock.bag});
 const result=await p.evaluate(()=>amyPlanQA.resume());console.log('RESUME',width,height,JSON.stringify(result));
 assert.deepEqual(result.loaded,r.mid,'resume the actual saved plan before independent startup work');assert.deepEqual(result.before,r.midStock,'same restored stock at the start of the real walk');
 assert.ok(result.walked.distance>30&&result.walked.dry&&result.after.bag===2&&result.after.stash===6&&result.canCook&&!result.remaining);
 assert.deepEqual(result.contributions,[{id:'amy',key:'berries',count:6}]);
 for(const key of ['food','berries','rawMeat','fish'])assert.equal(result.after[key],r.before[key]);
 const cancelled=await p.evaluate(()=>amyPlanQA.cancelled());console.log('CANCEL',width,height,JSON.stringify(cancelled));
 assert.ok(cancelled.has&&cancelled.cleared&&cancelled.after.bag===cancelled.prior.bag&&cancelled.after.stash===6&&cancelled.after.berries===cancelled.priorPlayer);
 assert.deepEqual(errors,[]);console.log('PASS',width,height,'real shortage, multi-step plan, depletion replan, reload, conserved delivery, fulfilled need cancels');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
