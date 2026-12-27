'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8770/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedProtection=structuredClone(state.pantryEcology?.protection||null);
 window.kevPantryQA={
  read(){const a=grandBook.actors.kev,m=residentBook.actors.kev,r=grandparents.runtime.kev;return {x:a.x,y:a.y,wood:state.wood,twigs:state.twigs,stored:state.woodStored,tier:state.woodStorageTier,vegetables:state.vegetables,shed:dist(a,woodPlot),protection:structuredClone(state.pantryEcology?.protection),task:r.task?.ground?.kind,food:a.food,energy:a.energy,store:dist(a,foodStore),dry:grandStand(a.x,a.y),memory:structuredClone(m.memory)};},
  pest(id){const p=campRodents.find(q=>q.storeId===id);if(!p)return {missing:true};for(const q of campRodents)q.hiddenUntil=time+1e9;Object.assign(p,{homeAngle:0,hiddenUntil:0,nextTheft:time-1,storeApproach:null,fleeUntil:0,routeSample:null});const goal=rodentPantryApproach(p);if(!goal)return {missing:true};Object.assign(p,goal);
   bluePet.ready=true;bluePet.sheltered=true;const before=state.vegetables,shield=state.pantryEcology?.protection.strength;time+=50;tickCampRodents(50);p.hiddenUntil=time+1e9;
   return {before,after:state.vegetables,shield,afterShield:state.pantryEcology.protection.strength,stopped:state.pantryEcology.protection.stopped,dry:autoStand(p.x,p.y),near:foodStoreReach(p)};},
  setup(wear=false){
   pageSuspended=true;state.daytime=660*180+20;state.campClearingDone=true;state.autonomy=false;state.weather.rain=0;state.food=12;state.wood=wear?24:20;state.twigs=wear?10:6;state.woodStored=0;state.woodStorageTier=0;state.stone=30;state.vegetables=20;state.emberCookset='';state.teamOrders=[];state.kevGroundDay=660;
   state.pantryEcology=null;pantryLedger=null;initFoodStore();syncPantryStock();
   const a=grandBook.actors.kev,n=grandBook.actors.nanny;grandBook.house=null;
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   state.structures=state.structures.filter(q=>q.kind!=='trailLantern').concat([[1586,1656],[1318,1695],[1400,1920]].map(([x,y],i)=>({id:'qa-existing-'+i,x,y,kind:'trailLantern',lit:false})));
   residentBook.actors.kev.memory=[];residentBook.actors.nanny.memory=[];state.residentClock+=20000;
   Object.assign(a,grandSites().kevSeat,{food:95,energy:95});Object.assign(n,grandSites().nanny,{food:95,energy:95});kevGroundScanAt=0;kevGroundRetry.clear();amyTorchDuty=null;
   let theft,wearRaids=[];
   if(wear){
    const fitted=pantryEcology.serviceProtection(state,state.pantryEcology,659);
    if(!fitted?.repaired)throw Error('Fixture could not install initial real shutter');
    wearRaids=[this.pest(0),this.pest(1)];
    const earlyPoint=rodentPantryApproach(campRodents[0]);if(!earlyPoint)throw Error('No pantry approach');
    const original={x:n.x,y:n.y};Object.assign(n,earlyPoint);
    const early=inspectPantryWear(n);Object.assign(n,original);
    if(early)throw Error('Healthy shutter reported as worn');
    wearRaids.push(this.pest(2));theft=wearRaids[2];
   }else theft=this.pest(0);
   const unknown=kevPantryNotice(a,state.residentClock),remote=wear&&inspectPantryWear(n);
   const points=[[0,65],[-50,75],[50,75],[-65,90],[65,90]].map(([x,y])=>({x:foodStore.x+x,y:foodStore.y+y})).filter(q=>grandStand(q.x,q.y)&&foodStoreReach(q));
   const pair=points.flatMap(p=>points.filter(q=>dist(p,q)>25&&dist(p,q)<105&&grandMindClear(p,q)).map(q=>[p,q]))[0];
   if(!pair)return {missing:true,theft,points};
   Object.assign(n,pair[0]);Object.assign(a,pair[1]);const observed=wear?inspectPantryWear(n):inspectPantryLoss(n),again=wear&&inspectPantryWear(n),conversation=grandMindShare('nanny',n,'kev',a);
   const learned=residentBook.actors.kev.memory.find(e=>e.tag===(wear?'pantryWear':'pantryLoss')&&e.via==='conversation'&&e.source==='nanny');
   // Start the ordinary next job from Kev's camp seat after the witnessed report.
   const start=grandSites().kevSeat;Object.assign(a,start,{food:95,energy:95});Object.assign(n,grandSites().nanny,{food:25,energy:25});
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});kevGroundScanAt=0;kevGroundRetry.clear();
   return {theft,wearRaids,unknown:!!unknown,remote,observed,again,conversation,learned,losses:state.pantryEcology.lossSeq,read:this.read()};
  },
  run(){
   const a=grandBook.actors.kev;let travelled=0,max=0,dry=true,chosen=false,atRepair=null;
   for(let i=0;i<2400&&(state.pantryEcology.protection.strength<4);i++){
    const old={x:a.x,y:a.y},before=[state.wood,state.twigs,state.pantryEcology.protection.strength];time+=50;state.residentClock+=50;state.daytime+=.0075;
    grandparents.tick(50,state.residentClock);
    const delta=dist(a,old);travelled+=delta;max=Math.max(max,delta);if(delta>.01)dry&&=grandStand(a.x,a.y)&&!campDanger(a.x,a.y);
    chosen||=grandparents.runtime.kev.task?.ground?.kind==='pantryCheck';
    if(state.pantryEcology.protection.strength===4)atRepair={before,after:[state.wood,state.twigs,state.pantryEcology.protection.strength]};
   }
   return {travelled,max,dry,chosen,atRepair,read:this.read()};
  },
  dusk(){state.daytime=661*180+80;kevGroundScanAt=0;kevGroundRetry.clear();const a=grandBook.actors.kev;Object.assign(a,grandSites().kevSeat,{food:95,energy:95});const job=kevGroundJob(a,state.residentClock,'kev');return {kind:job?.kind,pantry:!!kevPantryNotice(a,state.residentClock)};},
  setShed(stored=30,tier=1){
   state.wood=3;state.woodStored=stored;state.twigs=6;state.woodStorageTier=tier;return this.read();
  },
  runSupply(leg){
   const a=grandBook.actors.kev,done=()=>leg==='inspect'?state.pantryEcology.protection.woodRequestDay===660:
    leg==='pickup'?state.pantryEcology.protection.woodFetchDay===660:state.pantryEcology.protection.strength===4;
   let travelled=0,max=0,dry=true,chosen=[],change=null;
   for(let i=0;i<2600&&!done();i++){
    const old={x:a.x,y:a.y},before=[state.wood,state.woodStored,state.twigs,state.pantryEcology.protection.strength,state.pantryEcology.protection.repairCargo];
    time+=50;state.residentClock+=50;state.daytime+=.0075;grandparents.tick(50,state.residentClock);
    const delta=dist(a,old);travelled+=delta;max=Math.max(max,delta);if(delta>.01)dry&&=grandStand(a.x,a.y)&&!campDanger(a.x,a.y);
    const kind=grandparents.runtime.kev.task?.ground?.kind;if(kind&&!chosen.includes(kind))chosen.push(kind);
    if(done())change={before,after:[state.wood,state.woodStored,state.twigs,state.pantryEcology.protection.strength,state.pantryEcology.protection.repairCargo]};
   }
   return {done:done(),travelled,max,dry,chosen,change,read:this.read()};
  },
  seedConflict(){
   const a=grandBook.actors.kev,r=grandparents.runtime.kev,g=grandBook.garden;
   // Purposefully reproduce a slow-load moment: the pantry is not ready,
   // so the genuine optional trader job can be selected after reload.
   const old={x:a.x,y:a.y},ready=foodStore.ready;
   if(grandBook.house?.stage!==3)return {missing:'house',stage:grandBook.house?.stage};
   Object.assign(g,{paid:0,purse:4,seeds:0,stage:0,bundle:0});
   Object.assign(wanderer,wandererMarket.stops.stall,{ready:true,target:null,waypoints:[],marketStop:'stall'});
   Object.assign(a,{food:95,energy:95});Object.assign(r,{task:null,pose:'idle',retry:0});
   delete residentLoreRuns.kev;residentLoreBackoff.kev=state.residentClock+120000;
   foodStore.ready=false;kevGroundScanAt=0;kevGroundRetry.clear();
   let selected=false,walked=0;
   for(let i=0;i<18;i++){const before={x:a.x,y:a.y};time+=50;state.residentClock+=50;state.daytime+=.0075;grandparents.tick(50,state.residentClock);walked+=dist(a,before);selected||=r.task?.kind==='seed';}
   const hidden=grandHost.groundKitReturn(a,state.residentClock),seed=r.task?.kind,now=state.residentClock;
   foodStore.ready=ready;kevGroundScanAt=0;
   const visible=grandHost.groundKitReturn(a,now);
   return {selected,seed,walked,hidden,visible,paid:g.paid,purse:g.purse,seeds:g.seeds,cargo:state.pantryEcology.protection.repairCargo,old,now:{x:a.x,y:a.y}};
  },
  resumeSeed(){
   const a=grandBook.actors.kev,r=grandparents.runtime.kev,g=grandBook.garden;let walked=0,max=0,dry=true,chosen=false;
   for(let i=0;i<2600&&!g.paid;i++){const before={x:a.x,y:a.y};time+=50;state.residentClock+=50;state.daytime+=.0075;grandparents.tick(50,state.residentClock);const n=dist(a,before);walked+=n;max=Math.max(max,n);if(n>.01)dry&&=grandStand(a.x,a.y)&&!campDanger(a.x,a.y);chosen||=r.task?.kind==='seed';}
   return {walked,max,dry,chosen,paid:g.paid,purse:g.purse,seeds:g.seeds,range:dist(a,wanderer),kit:state.pantryEcology.protection.repairCargo,pending:grandHost.groundKitReturn(a,state.residentClock)};
  },
  remoteShed(){
   const a=grandBook.actors.kev,now=state.residentClock,job=kevPantryShedJob(a,now),before=this.read();
   if(!job)return {missing:true,before};
   const remote=kevDoGroundJob(a,job,now),after=this.read();
   kevGroundRetry.delete('pantryFetch:wood-shed');
   const clock=state.daytime;state.daytime=660*180+80;kevGroundScanAt=0;kevGroundRetry.clear();
   const dusk={kind:kevGroundJob(a,now,'kev')?.kind,fetch:!!kevPantryShedJob(a,now)};
   state.daytime=clock;kevGroundScanAt=0;kevGroundRetry.clear();
   return {remote,before,after,dusk,goal:job.goal};
  },
  nextWear(){
   const a=grandBook.actors.kev,n=grandBook.actors.nanny,book=state.pantryEcology;
   state.daytime=662*180+20;state.residentClock+=20000;book.clock+=pantryEcology.DAY;book.lastSweep=Math.floor(book.clock/pantryEcology.DAY);
   Object.assign(a,grandSites().kevSeat,{food:95,energy:95});
   Object.assign(n,grandSites().nanny,{food:95,energy:95});Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   kevGroundScanAt=0;kevGroundRetry.clear();
   const stale=!!kevPantryNotice(a,state.residentClock),raids=[this.pest(0),this.pest(1),this.pest(2)];
   const unknown=!!kevPantryNotice(a,state.residentClock);
   const points=[[0,65],[-50,75],[50,75],[-65,90],[65,90]].map(([x,y])=>({x:foodStore.x+x,y:foodStore.y+y})).filter(q=>grandStand(q.x,q.y)&&foodStoreReach(q));
   const pair=points.flatMap(p=>points.filter(q=>dist(p,q)>25&&dist(p,q)<105&&grandMindClear(p,q)).map(q=>[p,q]))[0];
   Object.assign(n,pair[0]);Object.assign(a,pair[1]);const observed=inspectPantryWear(n),conversation=grandMindShare('nanny',n,'kev',a);
   const reports=residentBook.actors.kev.memory.filter(e=>e.tag==='pantryWear');
   Object.assign(a,grandSites().kevSeat,{food:95,energy:95});Object.assign(n,grandSites().nanny,{food:25,energy:25});
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});kevGroundScanAt=0;kevGroundRetry.clear();
   return {stale,unknown,raids,observed,conversation,reports,job:!!kevPantryNotice(a,state.residentClock),losses:book.lossSeq};
  },
  saveProof(){save();return this.read()},loaded:()=>loadedProtection,freeze(){pageSuspended=true;state.autonomy=false;return this.read()}
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.kevPantryQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const start=await p.evaluate(()=>kevPantryQA.setup());console.log('START',width,JSON.stringify(start));assert.ok(!start.missing&&start.theft.after===start.theft.before-1&&!start.unknown&&start.observed&&start.conversation&&start.learned);
 const job=await p.evaluate(()=>kevPantryQA.run());console.log('REPAIR',width,JSON.stringify(job));assert.ok(job.chosen&&job.dry&&job.travelled>600&&job.max<7&&job.read.store<112&&job.read.protection.strength===4);
 assert.deepEqual(job.atRepair.after,[job.atRepair.before[0]-2,job.atRepair.before[1]-2,4]);
 assert.ok(job.read.memory.some(e=>e.tag==='repairDone'&&e.via==='firsthand'&&e.author==='kev'));
 const pest=await p.evaluate(()=>kevPantryQA.pest(1));console.log('STOPPED',width,JSON.stringify(pest));assert.ok(pest.near&&pest.dry&&pest.before===pest.after&&pest.shield===4&&pest.afterShield===3&&pest.stopped===1);
 const saved=await p.evaluate(()=>kevPantryQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();
 const loaded=await p.evaluate(()=>({p:kevPantryQA.loaded(),read:kevPantryQA.freeze()}));assert.equal(loaded.p.strength,3);assert.equal(loaded.p.stopped,1);assert.equal(loaded.read.vegetables,saved.vegetables);
 const dusk=await p.evaluate(()=>kevPantryQA.dusk());console.log('DUSK',width,JSON.stringify(dusk));assert.equal(dusk.kind,'light');assert.equal(dusk.pantry,false);
 const wear=await p.evaluate(()=>kevPantryQA.setup(true));console.log('WEAR',width,JSON.stringify(wear));
 assert.ok(!wear.missing&&!wear.unknown&&!wear.remote&&wear.observed&&!wear.again&&wear.conversation&&wear.learned&&wear.losses===0);
 assert.deepEqual(wear.wearRaids.map(r=>[r.shield,r.afterShield,r.before===r.after]),[[4,3,true],[3,2,true],[2,1,true]]);
 const preventative=await p.evaluate(()=>kevPantryQA.run());console.log('PREVENTATIVE',width,JSON.stringify(preventative));
 assert.ok(preventative.chosen&&preventative.travelled>600&&preventative.dry&&preventative.max<7&&preventative.read.store<112);
 assert.deepEqual(preventative.atRepair.after,[preventative.atRepair.before[0]-2,preventative.atRepair.before[1]-2,4]);
 assert.ok(preventative.read.protection.lastRepairAt>=wear.learned.at&&preventative.read.protection.wearSeenNanny===3);
 await p.evaluate(()=>kevPantryQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();
 const afterWear=await p.evaluate(()=>({p:kevPantryQA.loaded(),read:kevPantryQA.freeze()}));assert.equal(afterWear.p.wearSeenNanny,3);assert.equal(afterWear.p.strength,4);assert.ok(afterWear.p.lastRepairAt>=wear.learned.at);
 const newWear=await p.evaluate(()=>kevPantryQA.nextWear());console.log('RENEWED WEAR',width,JSON.stringify(newWear));
 assert.ok(!newWear.stale&&!newWear.unknown&&newWear.observed&&newWear.conversation&&newWear.job&&newWear.losses===0);
 const nannyReports=newWear.reports.filter(r=>r.author==='nanny');assert.equal(nannyReports.length,1);assert.ok(nannyReports[0].at>wear.learned.at);assert.ok(newWear.reports.some(r=>r.author==='kev'&&r.via==='firsthand'));
 const repairedAgain=await p.evaluate(()=>kevPantryQA.run());assert.ok(repairedAgain.chosen&&repairedAgain.dry&&repairedAgain.travelled>600&&repairedAgain.read.protection.strength===4);assert.deepEqual(repairedAgain.atRepair.after,[repairedAgain.atRepair.before[0]-2,repairedAgain.atRepair.before[1]-2,4]);
 const shortage=await p.evaluate(tier=>{const a=kevPantryQA.setup(true);return {start:a,shed:kevPantryQA.setShed(30,tier)}},width===390?1:3);
 assert.ok(shortage.start.learned&&shortage.start.losses===0);assert.deepEqual([shortage.shed.wood,shortage.shed.stored,shortage.shed.twigs],[3,30,6]);
 const inspection=await p.evaluate(()=>kevPantryQA.runSupply('inspect'));console.log('SHED INSPECTION',width,JSON.stringify(inspection));
 assert.ok(inspection.done&&inspection.dry&&inspection.travelled>600&&inspection.chosen.includes('pantryCheck'));
 assert.deepEqual(inspection.change.before,inspection.change.after);assert.equal(inspection.read.protection.strength,1);
 const remote=await p.evaluate(()=>kevPantryQA.remoteShed());console.log('SHED REMOTE',width,JSON.stringify(remote));
 assert.ok(!remote.missing&&!remote.remote&&remote.before.shed>112&&remote.dusk.kind==='light'&&!remote.dusk.fetch);
 assert.deepEqual([remote.after.wood,remote.after.stored,remote.after.twigs],[3,30,6]);
 const pickup=await p.evaluate(()=>kevPantryQA.runSupply('pickup'));console.log('SHED PICKUP',width,JSON.stringify(pickup));
 assert.ok(pickup.done&&pickup.dry&&pickup.travelled>200&&pickup.max<7&&pickup.read.shed<=112&&pickup.chosen.includes('pantryFetch'));
 assert.deepEqual(pickup.change.before,[3,30,6,1,0]);assert.deepEqual(pickup.change.after,[3,28,4,1,1]);
 assert.ok(pickup.read.memory.some(e=>e.tag==='pantryWoodFetched'&&e.via==='firsthand'));assert.equal(pickup.read.protection.lastCheckDay,-1);
 await p.evaluate(()=>kevPantryQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();
 const picked=await p.evaluate(()=>({p:kevPantryQA.loaded(),read:kevPantryQA.freeze()}));assert.equal(picked.p.woodFetchDay,660);assert.deepEqual([picked.read.wood,picked.read.stored,picked.read.twigs,picked.p.repairCargo],[3,28,4,1]);
 const conflict=await p.evaluate(()=>kevPantryQA.seedConflict());console.log('SEED CONFLICT',width,JSON.stringify(conflict));
 assert.ok(!conflict.missing&&conflict.selected&&conflict.seed==='seed'&&conflict.walked>12&&!conflict.hidden&&conflict.visible&&conflict.cargo===1);
 assert.deepEqual([conflict.paid,conflict.purse,conflict.seeds],[0,4,0]);
 const repaired=await p.evaluate(()=>kevPantryQA.runSupply('repair'));console.log('SHED RETURN',width,JSON.stringify(repaired));
 assert.ok(repaired.done&&repaired.dry&&repaired.travelled>200&&repaired.travelled<1150&&repaired.max<7&&repaired.read.store<=112&&repaired.chosen.includes('pantryCheck'));
 assert.deepEqual(repaired.change.before.slice(0,3),repaired.change.after.slice(0,3));assert.deepEqual(repaired.change.before.slice(3),[1,1]);assert.deepEqual(repaired.change.after.slice(3),[4,0]);assert.equal(repaired.read.vegetables,20);
 const later=await p.evaluate(()=>kevPantryQA.resumeSeed());console.log('RESUMED SEED',width,JSON.stringify(later));
 assert.ok(later.chosen&&later.dry&&later.walked>400&&later.max<7&&later.range<=75&&later.kit===0&&!later.pending);
 assert.deepEqual([later.paid,later.purse,later.seeds],[2,2,3]);
 const short=await p.evaluate(()=>{const a=kevPantryQA.setup(true);return {start:a,shed:kevPantryQA.setShed(5,2)}});
 assert.ok(short.start.learned);const noStockCheck=await p.evaluate(()=>kevPantryQA.runSupply('inspect'));assert.ok(noStockCheck.done);
 const visit=await p.evaluate(()=>kevPantryQA.runSupply('pickup'));console.log('SHED RESERVE',width,JSON.stringify(visit));
 assert.ok(visit.done&&visit.dry&&visit.travelled>200&&visit.read.shed<=112&&visit.read.protection.lastCheckDay===660);
 assert.deepEqual(visit.change.before,[3,5,6,1,0]);assert.deepEqual(visit.change.after,[3,5,6,1,0]);
 const noRepeat=await p.evaluate(()=>kevPantryQA.remoteShed());assert.ok(noRepeat.missing,'cannot repeatedly withdraw or retry an empty shed');
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',width,'wear and repeat repairs, genuine shortage → physical shed withdrawal → reload → real pantry return, reserve, dusk override, no remote/duplicate transfer');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
