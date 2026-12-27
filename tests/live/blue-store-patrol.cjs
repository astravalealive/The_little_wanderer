'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8769/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),raw=await a.text(),k=' window.__v127Bridge={',mark=' return true;\n}\nfunction bluePatrolTick';assert.equal(raw.split(mark).length,2);const s=raw.replace(mark,' window.blueHydrated={x:b.x,y:b.y,stage:b.storePatrol.stage};'+mark);assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedBlueWatch=structuredClone(state.blueStorePatrol||null);
 window.bluePatrolQA={
  read(){const b=bluePet;return {x:b.x,y:b.y,hunger:b.hunger,ready:b.ready,walk:b.walk,prey:!!b.prey,stage:b.storePatrol?.stage||null,save:structuredClone(state.blueStorePatrol),dry:bluePatrolGround(b.x,b.y),home:dist(b,cottage),store:dist(b,foodStore),sheltered:b.sheltered,vegetables:state.vegetables};},
  hidePests(){for(const p of campRodents)p.hiddenUntil=time+1e9;},
  setup(day){pageSuspended=true;state.autonomy=false;state.daytime=day*180+32;state.weather.rain=0;initFoodStore();
   const q=bluePatrolSites(true)[0];if(!q)return {missing:true};
   const b=bluePet;
   Object.assign(b,q,{ready:true,storePatrol:null,hunger:45,wait:0,goal:null,prey:null,action:null,comfort:null,comfortTarget:false,sheltered:false,petUntil:0,nextPet:time+100000,recoverUntil:0,fireRestUntil:0,progress:null,stuck:0});
   state.blueStorePatrol=null;state.vegetables=20;Object.assign(state,{x:1900,y:1280});this.hidePests();
   for(const f of state.structures)if(f.kind==='campfire')f.lit=false;
   return this.read();},
  walk(max,stop){let travel=0,maxStep=0,maxPatrolStep=0,dry=true;const b=bluePet;for(let i=0;i<max;i++){
   if(stop())break;const old={x:b.x,y:b.y},beforePrey=!!b.prey||!!b.action;state.residentClock+=50;time+=50;state.daytime+=50*.00015;tickBlue(50);
   const d=dist(old,b);travel+=d;maxStep=Math.max(maxStep,d);if(!beforePrey&&!b.prey&&!b.action)maxPatrolStep=Math.max(maxPatrolStep,d);dry&&=bluePatrolGround(b.x,b.y);
  }return {travel,maxStep,maxPatrolStep,dry,read:this.read()};},
  depart(){const start={x:bluePet.x,y:bluePet.y};return this.walk(2000,()=>bluePet.storePatrol?.stage==='out'&&dist(bluePet,start)>500);},
  reach(){return this.walk(2500,()=>bluePet.storePatrol?.stage==='watch');},
  finish(){return this.walk(2500,()=>['done','aborted'].includes(state.blueStorePatrol?.stage));},
  pest(){const p=campRodents.find(p=>p.storeId===0);if(!p)return {missing:true};Object.assign(p,{homeAngle:0,storeApproach:null,hiddenUntil:0,nextTheft:time-1,fleeUntil:0,routeSample:null});const goal=rodentPantryApproach(p);Object.assign(p,goal);
   const prior=state.vegetables,at={x:p.x,y:p.y};for(let i=0;i<20;i++){time+=50;tickCampRodents(50);}
   const fled=p.fleeUntil>time&&dist(at,p)>1;this.hidePests();return {prior,after:state.vegetables,fled,catReach:dist(bluePet,goal),moved:dist(at,p)};},
  loaded:()=>loadedBlueWatch,freeze(){pageSuspended=true;state.autonomy=false;this.hidePests();return this.read();},
  saveProof(){save();return this.read();},rain(){state.weather.rain=1;}
 };
 `+k)});});const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.bluePatrolQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 assert.ok(!(await p.evaluate(()=>bluePatrolQA.setup(650))).missing);
 const depart=await p.evaluate(()=>{const q=bluePatrolQA.depart();bluePatrolQA.saveProof();return q;});console.log('DEPART',width,JSON.stringify(depart));assert.ok(depart.travel>500&&depart.dry&&depart.maxStep<5&&depart.read.stage==='out');
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const restored=await p.evaluate(()=>({loaded:bluePatrolQA.loaded(),hydrated:window.blueHydrated,read:bluePatrolQA.freeze()}));console.log('RESTORED',width,JSON.stringify(restored));assert.ok(restored.loaded?.stage==='out'&&restored.hydrated.stage==='out'&&Math.hypot(restored.hydrated.x-restored.loaded.x,restored.hydrated.y-restored.loaded.y)<.01&&restored.read.dry);
 const reach=await p.evaluate(()=>bluePatrolQA.reach());console.log('REACH',width,JSON.stringify(reach));assert.ok(reach.travel+Math.hypot(restored.read.x-restored.loaded.x,restored.read.y-restored.loaded.y)>250&&reach.dry&&reach.maxStep<=12.51&&reach.maxPatrolStep<5&&reach.read.stage==='watch'&&reach.read.store<150);
 const pest=await p.evaluate(()=>bluePatrolQA.pest());console.log('PEST',width,JSON.stringify(pest));assert.ok(pest.catReach<145&&pest.fled&&pest.after===pest.prior);
 const finish=await p.evaluate(()=>bluePatrolQA.finish());console.log('FINISH',width,JSON.stringify(finish));assert.ok(finish.travel>750&&finish.dry&&finish.maxStep<5&&finish.read.home<170&&finish.read.save.stage==='done');
 const rain=await p.evaluate(()=>{bluePatrolQA.setup(651);const d=bluePatrolQA.depart();bluePatrolQA.rain();const f=bluePatrolQA.finish();return {d,f};});console.log('RAIN',width,JSON.stringify(rain));assert.ok(rain.d.travel>500&&rain.f.travel>350&&rain.f.dry&&rain.f.read.home<170&&rain.f.read.save.stage==='aborted');
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',width,'actual cat patrol, saved travel, local pest deterrence and rain return');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
