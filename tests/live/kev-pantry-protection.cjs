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
  read(){const a=grandBook.actors.kev,m=residentBook.actors.kev,r=grandparents.runtime.kev;return {x:a.x,y:a.y,wood:state.wood,twigs:state.twigs,vegetables:state.vegetables,protection:structuredClone(state.pantryEcology?.protection),task:r.task?.ground?.kind,food:a.food,energy:a.energy,store:dist(a,foodStore),dry:grandStand(a.x,a.y),memory:structuredClone(m.memory)};},
  pest(id){const p=campRodents.find(q=>q.storeId===id);if(!p)return {missing:true};for(const q of campRodents)q.hiddenUntil=time+1e9;Object.assign(p,{homeAngle:0,hiddenUntil:0,nextTheft:time-1,storeApproach:null,fleeUntil:0,routeSample:null});const goal=rodentPantryApproach(p);if(!goal)return {missing:true};Object.assign(p,goal);
   bluePet.ready=true;bluePet.sheltered=true;const before=state.vegetables,shield=state.pantryEcology?.protection.strength;time+=50;tickCampRodents(50);p.hiddenUntil=time+1e9;
   return {before,after:state.vegetables,shield,afterShield:state.pantryEcology.protection.strength,stopped:state.pantryEcology.protection.stopped,dry:autoStand(p.x,p.y),near:foodStoreReach(p)};},
  setup(){
   pageSuspended=true;state.daytime=660*180+20;state.campClearingDone=true;state.autonomy=false;state.weather.rain=0;state.food=12;state.wood=20;state.twigs=6;state.stone=30;state.vegetables=20;state.emberCookset='';state.teamOrders=[];state.kevGroundDay=660;
   state.pantryEcology=null;pantryLedger=null;initFoodStore();syncPantryStock();
   const a=grandBook.actors.kev,n=grandBook.actors.nanny;grandBook.house=null;
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   state.structures=state.structures.filter(q=>q.kind!=='trailLantern').concat([[1586,1656],[1318,1695],[1400,1920]].map(([x,y],i)=>({id:'qa-existing-'+i,x,y,kind:'trailLantern',lit:false})));
   residentBook.actors.kev.memory=[];residentBook.actors.nanny.memory=[];state.residentClock+=20000;
   Object.assign(a,grandSites().kevSeat,{food:95,energy:95});Object.assign(n,grandSites().nanny,{food:95,energy:95});kevGroundScanAt=0;kevGroundRetry.clear();amyTorchDuty=null;
   const theft=this.pest(0),unknown=kevPantryNotice(a,state.residentClock);
   const points=[[0,65],[-50,75],[50,75],[-65,90],[65,90]].map(([x,y])=>({x:foodStore.x+x,y:foodStore.y+y})).filter(q=>grandStand(q.x,q.y)&&foodStoreReach(q));
   const pair=points.flatMap(p=>points.filter(q=>dist(p,q)>25&&dist(p,q)<105&&grandMindClear(p,q)).map(q=>[p,q]))[0];
   if(!pair)return {missing:true,theft,points};
   Object.assign(n,pair[0]);Object.assign(a,pair[1]);const observed=inspectPantryLoss(n),conversation=grandMindShare('nanny',n,'kev',a);
   const learned=residentBook.actors.kev.memory.find(e=>e.tag==='pantryLoss'&&e.via==='conversation'&&e.source==='nanny');
   // Start the ordinary next job from Kev's camp seat after the witnessed report.
   const start=grandSites().kevSeat;Object.assign(a,start,{food:95,energy:95});Object.assign(n,grandSites().nanny,{food:25,energy:25});
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});kevGroundScanAt=0;kevGroundRetry.clear();
   return {theft,unknown:!!unknown,observed,conversation,learned,read:this.read()};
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
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',width,'local report, actual physical Kev job, fitting debit, real pest deterrence, reload and dusk precedence');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
