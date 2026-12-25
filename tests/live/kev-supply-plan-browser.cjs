'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8944/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 // Stable distinct woodland layouts for the two viewport fixtures. This
 // seeds only the disposable browser, not the production world.
 await p.addInitScript(seed=>{let n=seed>>>0;Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}},width===390?1:2);
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedPlan=structuredClone(state.kevForagePlan),loadedBag=state.kevForageCarry.mushrooms;
 let bootTravel=0,bootDry=true,bootDone=null;
 const stock=()=>({bag:state.kevForageCarry.mushrooms,stash:grandparents.meal.m.stash.mushrooms,player:state.mushrooms,medical:state.medicinalMushrooms,wood:state.wood});
 const result=()=>({stock:stock(),contributions:structuredClone(grandparents.meal.m.contributions.filter(c=>c.id==='kev'&&c.key==='mushrooms')),canCook:grandparents.meal.canCook()||grandparents.meal.m.phase==='cooking',plan:state.kevForagePlan,memories:residentBook.actors.kev.memory.filter(e=>e.tag==='goodGathering'||e.tag==='campSuppliesDelivered')});
 // Isolate the real grounds routine from unrelated shore outings and Nanny's
 // own ingredient gathering. Native movement, meals, priority and ledger are intact.
 // Repelling the beasts alone does not remove their real danger radius.
 // Keep unrelated moving wildlife distant for the supply-only fixtures,
 // then exercise a genuine danger interruption below with an existing beast.
 function isolateSupplyThreats(){let i=0;for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast)){
  const x=6800+(i%10)*90,y=4100+Math.floor(i/10)*90;i++;
  Object.assign(beast,{x,y,homeX:x,homeY:y,residentRepelledUntil:time+600000});
 }}
 if(loadedPlan){isolateSupplyThreats();grandHost.shoreOuting=()=>false;grandHost.potIngredientJob=()=>null;tickAmy=()=>{};}
 const originalTick=grandparents.tick;
 grandparents.tick=function(dt,now){const a=grandBook.actors.kev,b={x:a.x,y:a.y};originalTick(dt,now);
  if(loadedPlan&&!bootDone&&Number.isFinite(b.x)&&Number.isFinite(b.y)){const d=dist(a,b);bootTravel+=d;if(d>.05)bootDry&&=grandStand(a.x,a.y);
   if(!state.kevForagePlan&&grandparents.meal.m.contributions.some(c=>c.id==='kev'&&c.key==='mushrooms'))bootDone={...result(),distance:bootTravel,dry:bootDry};}
 };
 window.kevPlanQA={
  setup(){
   pageSuspended=true;state.daytime=25;state.autonomy=false;state.campClearingDone=true;state.campTier=5;
   // Use a genuine saved installed-cookset ledger, not an orphan flag that
   // the game's restore guard correctly removes on reload.
   delete state.emberCookset;state.emberTrade=emberTrade.clean({version:1,active:true,gold:0});
   atelier.purse=Math.max(4,atelier.purse);
   if(!emberTrade.buyCookset(state.emberTrade,state,atelier)||!emberTrade.installCookset(state,true,state.emberTrade))throw Error('cookset fixture');

   let f=campsiteFire();if(!f){f={kind:'campfire',...firstFire};state.structures.push(f);}Object.assign(f,{lit:true,loaded:true,fuel:900});
   isolateSupplyThreats();
   grandHost.shoreOuting=()=>false;grandHost.potIngredientJob=()=>null;
   grandparents.tick(0,state.residentClock);
   const m=grandparents.meal.m,a=grandBook.actors.kev,n=grandBook.actors.nanny,box=nannyBoxPoint(),base=grandparents.sites.kev;
   Object.assign(state,{food:0,berries:0,vegetables:0,eggs:0,rawMeat:0,fish:0,mushrooms:11,medicinalMushrooms:7,wood:0,twigs:0,stone:0,kevGroundDay:0});
   Object.assign(m,{phase:'waiting',slot:0,portions:0,contributions:[],served:[],requested:false});for(const k of Object.keys(m.stash))m.stash[k]=0;
   state.teamOrders=[];state.kevForageCarry={mushrooms:0};state.kevForagePlan=null;kevGroundScanAt=0;kevGroundRetry.clear();
   Object.assign(n,{food:36,energy:35});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   for(const o of woodlandDetails)if(o.kind==='fungi')delete state.harvestedAt['fungi:'+o.seed];
   const starts=[base,...Array.from({length:48},(_,i)=>({x:box.x+(i<24?130:260)*Math.cos(i*Math.PI/12),y:box.y+(i<24?130:260)*Math.sin(i*Math.PI/12)}))];
   for(const q of starts){
    if(!grandStand(q.x,q.y)||campDanger(q.x,q.y)||dist(q,box)>550)continue;
    Object.assign(a,q,{food:95,energy:95});Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});
    // This fixture repositions Kev between scenarios. A previous route is
    // not applicable to the synthetic new start; actual game walking is unchanged.
    grandNavigation.delete(a);familyRouteCursor.delete(a);
    const plan=kevBuildForagePlan(a,box,3,state.residentClock);
    if(plan?.steps.length!==3)continue;
    const id=plan.steps[0].id,patch=woodlandDetails.find(o=>o.seed===id-1);
    state.harvestedAt['fungi:'+patch.seed]=Date.now();
    const alternative=kevBuildForagePlan(a,box,3,state.residentClock);
    delete state.harvestedAt['fungi:'+patch.seed];
    if(alternative&&alternative.steps[0].id!==id)return {plan,at:{x:a.x,y:a.y},box};
   }throw Error('No actual two-patch plan with replacement');
  },
  run(n,stop){let distance=0,dry=true;
   for(let i=0;i<n;i++){
    const a=grandBook.actors.kev,old={x:a.x,y:a.y};time+=100;state.residentClock+=100;grandparents.tick(100,state.residentClock);
    const d=dist(old,a);distance+=d;if(d>.001)dry&&=grandStand(a.x,a.y);if(stop())break;
   }return {distance,dry};
  },
  start(){
   const setup=this.setup(),before=stock();
   this.run(12,()=>!!state.kevForagePlan);
   const plan=structuredClone(state.kevForagePlan);if(!plan)return {setup,before,missing:'plan'};
   const first=this.run(700,()=>state.kevForageCarry.mushrooms===2);
   const mid=structuredClone(state.kevForagePlan),midStock=stock();
   if(!writeGameSave(true))throw Error('save failed');
   return {setup,before,plan,first,mid,midStock};
  },
  contention(){
   this.setup();this.run(12,()=>!!state.kevForagePlan);
   const before=stock(),plan=structuredClone(state.kevForagePlan),oldId=plan.steps[0].id;
   state.harvestedAt['fungi:'+(oldId-1)]=Date.now();
   this.run(250,()=>!!state.kevForagePlan&&!state.kevForagePlan.steps.some(x=>x.id===oldId));
   const changed=structuredClone(state.kevForagePlan),unchanged=stock();
   const walked=this.run(1500,()=>grandparents.meal.m.contributions.some(c=>c.id==='kev'&&c.key==='mushrooms'));
   return {before,plan,oldId,changed,unchanged,walked,done:result()};
  },
  loaded(){return {plan:loadedPlan,bag:loadedBag};},
  resume(){pageSuspended=true;const before=stock();if(state.emberCookset!=='installed')throw Error('saved iron pot absent');
   if(bootDone)return {before,walked:{distance:bootDone.distance,dry:bootDone.dry},...bootDone};
   const walked=this.run(2000,()=>grandparents.meal.m.contributions.some(c=>c.id==='kev'&&c.key==='mushrooms'));
   walked.distance+=bootTravel;walked.dry&&=bootDry;
   return {before,walked,...result()};
  },
  hazard(){
   this.setup();this.run(12,()=>!!state.kevForagePlan);this.run(700,()=>state.kevForageCarry.mushrooms===2);
   const a=grandBook.actors.kev,beast=[...beasts,...regionalWildlife].find(b=>hostileWildlife(b)&&animalAlive(b));
   if(!beast)throw Error('No actual hostile animal fixture');
   const before=stock(),old={x:beast.x,y:beast.y};Object.assign(beast,{x:a.x+35,y:a.y});
   const danger=campDanger(a.x,a.y);this.run(30,()=>false);const during=stock(),handoffs=grandparents.meal.m.contributions.filter(c=>c.id==='kev'&&c.key==='mushrooms').length;
   Object.assign(beast,old);
   const walked=this.run(2000,()=>grandparents.meal.m.contributions.some(c=>c.id==='kev'&&c.key==='mushrooms'));
   return {danger,before,during,handoffs,walked,done:result()};
  },
  priority(){
   this.setup();this.run(12,()=>!!state.kevForagePlan);
   this.run(700,()=>state.kevForageCarry.mushrooms===2);
   const pre=stock(),planned=!!state.kevForagePlan;state.daytime=72;
   this.run(10,()=>!state.kevForagePlan);
   const dusk={planned,cleared:!state.kevForagePlan,before:pre,after:stock(),current:grandparents.runtime.kev.task?.ground?.kind};
   this.setup();this.run(12,()=>!!state.kevForagePlan);
   const pre2=stock();grandparents.meal.m.stash.berries=6;
   this.run(10,()=>!state.kevForagePlan);
   return {dusk,full:{before:pre2,after:stock(),cleared:!state.kevForagePlan}};
  }
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.kevPlanQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>kevPlanQA.start());console.log('START',width,height,JSON.stringify(r));
 assert.equal(r.plan?.steps.length,3);assert.ok(r.plan.steps[0].id!==r.plan.steps[1].id);assert.equal(r.plan.steps[2].amount,3);
 assert.ok(r.first.distance>20&&r.first.dry&&r.midStock.bag===2&&r.midStock.stash===0&&r.mid?.steps.length===2,JSON.stringify(r));
 await p.reload({waitUntil:'domcontentloaded'});await ready();assert.deepEqual(await p.evaluate(()=>kevPlanQA.loaded()),{plan:r.mid,bag:2});
 const done=await p.evaluate(()=>kevPlanQA.resume());console.log('DONE',width,height,JSON.stringify(done));
 assert.ok(done.walked.distance>30&&done.walked.dry&&done.stock.bag===0&&done.canCook&&!done.plan);
 assert.deepEqual(done.contributions,[{id:'kev',key:'mushrooms',count:4}]);
 assert.ok(new Set(done.memories.filter(e=>e.tag==='goodGathering'&&e.author==='kev'&&e.via==='firsthand').map(e=>e.location.x+','+e.location.y)).size>=2);
 for(const k of ['player','medical','wood'])assert.equal(done.stock[k],r.before[k]);
 const contention=await p.evaluate(()=>kevPlanQA.contention());console.log('CONTENTION',width,height,JSON.stringify(contention));
 assert.ok(contention.changed?.steps.length===2&&!contention.changed.steps.some(x=>x.id===contention.oldId));assert.equal(contention.changed.steps.at(-1).amount,2);
 assert.deepEqual(contention.before,contention.unchanged);assert.ok(contention.walked.distance>30&&contention.walked.dry);
 assert.deepEqual(contention.done.contributions,[{id:'kev',key:'mushrooms',count:2}]);assert.equal(contention.done.stock.bag,0);assert.equal(contention.done.stock.stash,2);
 const hazard=await p.evaluate(()=>kevPlanQA.hazard());console.log('HAZARD',width,height,JSON.stringify(hazard));
 assert.equal(hazard.danger,true);assert.equal(hazard.before.bag,2);assert.deepEqual(hazard.during,hazard.before);assert.equal(hazard.handoffs,0);
 assert.ok(hazard.walked.distance>30&&hazard.walked.dry&&hazard.done.stock.bag===0&&hazard.done.stock.stash>=2);
 assert.equal(hazard.done.contributions.reduce((sum,c)=>sum+c.count,0),hazard.done.stock.stash);
 const pri=await p.evaluate(()=>kevPlanQA.priority());console.log('PRIORITY',width,height,JSON.stringify(pri));
 assert.ok(pri.dusk.planned&&pri.dusk.cleared&&pri.dusk.before.bag===2);assert.deepEqual(pri.dusk.before,pri.dusk.after);assert.notEqual(pri.dusk.current,'mushroomPick');
 assert.ok(pri.full.cleared);assert.deepEqual(pri.full.before,pri.full.after);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'actual Kev plan, depletion, save, physical delivery and priority');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});

