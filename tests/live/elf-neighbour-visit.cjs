'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8767/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedElfVisit=structuredClone(state.elfIntercampVisit||null);
 window.elfVisitQA={
  scout:elfResidents[0],
  read(){const e=this.scout,v=state.elfIntercampVisit||null;return {x:e.x,y:e.y,room:e.room,activity:e.activity,reason:e.reason,worked:e.worked,satchel:e.satchel,visit:v,ledger:state.elfStumpLedger,needs:residentBook.actors['elf-male'].needs,memory:residentBook.actors['elf-male'].memory,bram:residentBook.actors['troll-bram'].memory,stock:state.elfTradeFood?.male?.berries??0,playerBerries:state.berries,bramFood:residentBook.actors['troll-bram'].needs.food,age:auxPantry('elfFood-male')?pantryEcology.status(auxPantry('elfFood-male').book,'berries'):null,trust:[residentBook.actors['elf-male'].relationships['troll-bram'],residentBook.actors['troll-bram'].relationships['elf-male']],safe:e.room!=='woods'||elfVisitStand(e.x,e.y)};},
  plantLesson(){
   pageSuspended=true;state.autonomy=false;state.daytime=524*180+20;state.weather.rain=0;const e=this.scout,t=caveTrolls.find(q=>q.sprite===2),teacher=residentBook.actors['elf-male'],learner=residentBook.actors['troll-bram'];
   for(const q of caveTrolls)q.room=q.homeVault?'vault':'home';teacher.memory=[];teacher.relationships={};learner.memory=[];learner.relationships={};Object.assign(teacher.needs,{food:95,energy:90});Object.assign(learner.needs,{food:50,energy:90});
   const options=objects.filter(o=>o.type==='bush'&&berryReady(o)&&dist(o,abandonedTrollStump)<720&&!campsiteProtected(o)&&!campDanger(o.x,o.y)).slice(0,100);let chosen=null;
   for(const bush of options){for(let k=0;k<16&&!chosen;k++){const a=k*Math.PI/8,p={x:bush.x+90*Math.cos(a),y:bush.y+90*Math.sin(a)};if(!elfVisitStand(p.x,p.y)||dist(p,bush)<45)continue;
    const fake={...p,room:'woods'},sites=residentWildFoodSites(fake);if(sites.length<2)continue;
    const base=residentAI.chooseSite(residentBook,'troll-bram',sites,{now:state.residentClock,location:p,goal:'eat'});if(!base)continue;
    const known=sites.find(g=>g.foodId!==base.site.foodId&&dist(g,p)>=50&&dist(g,p)<=108&&dist(g,abandonedTrollStump)<840&&grandMindClear(p,g)&&[.15,.3,.45,.6,.75,.9].every(f=>elfVisitStand(p.x+(g.x-p.x)*f,p.y+(g.y-p.y)*f)));
    if(known)chosen={p,known,base:base.site.foodId};
   }if(chosen)break;}
   if(!chosen)return {blocked:true};const {p,known,base}=chosen;const resource=objects.find(o=>o.id===known.foodId),stock=state.berries;
   Object.assign(e,known,{room:'woods',activity:'finding food',goal:null,route:null,wait:0});Object.assign(t,p,{room:'woods',goal:null,leg:null,farmRoute:[],frogMeal:false,headingHome:false,walking:false,wait:0});
   const before=berryReady(resource),harvest=elfEatFood(e,known),source=teacher.memory.find(m=>m.tag==='berryPatch');
   Object.assign(t,{x:p.x+800,y:p.y});const remote=!elfVisitShare(e);Object.assign(t,p);const share=elfVisitShare(e),heard=learner.memory.find(m=>m.tag==='berryPatch');
   const depleted=!trollFoodSites(t).some(g=>g.foodId===known.foodId);state.harvestedAt[known.foodId]=Date.now()-regrowMs.bush-1;
   const ready=berryReady(resource),old=learner.memory;learner.memory=[];const unknownChoice=outdoorGoal(t);learner.memory=old;const learnedChoice=outdoorGoal(t),reason=t.reason;
   t.goal=null;t.leg=null;t.farmRoute=[];t.wait=0;const initialFood=learner.needs.food;let dry=true,walk=0,max=0,steps=0;
   while(berryReady(resource)&&steps++<500){const prior={x:t.x,y:t.y};time+=50;state.residentClock+=50;stepWoodlandResident(t,50);const d=dist(t,prior);walk+=d;max=Math.max(max,d);if(d>.01)dry&&=autoStand(t.x,t.y);}
   const ate=!berryReady(resource),afterFood=learner.needs.food;save();return {before,harvest,source,remote,share,heard,depleted,ready,base,known:known.foodId,without:unknownChoice?.foodId,with:learnedChoice?.foodId,reason,ate,walk,max,dry,steps,initialFood,afterFood,stockUnchanged:stock===state.berries,learnerFacts:structuredClone(learner.memory)};
  },
  setup(day=520,reset=true){
   pageSuspended=true;state.autonomy=false;state.daytime=day*180+10;state.weather.rain=0;controlledSibling='haigen';
   if(reset)state.elfIntercampVisit=null;state.elfStumpLedger={day,bundles:{female:1,elder:1,blonde:1}};
   const e=this.scout;const q={x:3993,y:2012};if(!elfVisitStand(q.x,q.y))return {blocked:true};
   Object.assign(e,q,{room:'woods',activity:'heading out',outingDay:day,wait:0,goal:null,route:null,routeAge:0,workIndex:0,returnIndex:0,blockedUntil:{},worked:0,checked:[],satchel:0,clueMaterials:0,chatFor:0,clueMiss:0,failed:0,lastHeard:null});
   const m=residentBook.actors['elf-male'];Object.assign(m.needs,{food:98,energy:98,health:98,knowledge:20,company:48});m.memory=[];m.relationships={};
   return this.read();
  },
  fund(){
   state.berries=9;state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const k of auxPantryKeys)delete auxPantryRuntime[k];state.elfTradeFood={};syncPantryStock();
   for(let i=0;i<pantryEcology.DAY/100;i++)tickPantryEcology(100);
   const e=this.scout,trade=window.HaigenElfSeedExchange;
   for(let i=0;i<2;i++){const quote=trade.offer(state,gardenCrops,e);
    if(!trade.commit(state,gardenCrops,e,quote,quote.crops[0],()=>transferElfFoodAge(e.name,trade.price)))return false;}
   save();return this.read();
  },
  peer(present){
   const t=caveTrolls.find(q=>q.sprite===2);const site=elfVisitSite();
   if(!present){for(const q of caveTrolls)q.room=q.homeVault?'vault':'home';return true;}
   const q=[{x:site.x+62,y:site.y},{x:site.x-62,y:site.y},{x:site.x,y:site.y+62}].find(q=>elfVisitStand(q.x,q.y)&&[.2,.4,.6,.8].every(f=>elfVisitStand(site.x+(q.x-site.x)*f,site.y+(q.y-site.y)*f)));
   if(!q)return false;
   Object.assign(t,q,{room:'woods',walking:false,goal:null,frogMeal:false,wait:0});
   const b=residentBook.actors['troll-bram'];b.memory=[];b.relationships={};b.needs.food=24;
   trollOutcome(t,'scout','observed','troll-trail',q,'dryPath');return true;
  },
  walk(max,until){
   let total=0,maxStep=0,dry=true;const e=this.scout;
   for(let i=0;i<max;i++){
    if(until())break;
    const prev={x:e.x,y:e.y,room:e.room};state.residentClock+=50;time+=50;state.daytime+=50*.00015;
    updateElves(50);
    if(prev.room==='woods'&&e.room==='woods'){const d=dist(prev,e);total+=d;maxStep=Math.max(maxStep,d);dry&&=elfVisitStand(e.x,e.y);}
   }return {total,maxStep,dry,read:this.read()};
  },
  advanceToStart(){return this.walk(1800,()=>this.scout.visit?.stage==='out');},
  goHalf(){const e=this.scout,start={x:e.x,y:e.y};return this.walk(1400,()=>dist(e,start)>600);},
  goMeet(){return this.walk(2200,()=>this.scout.visit?.stage==='meet');},
  limits(){
   const e=this.scout,t=caveTrolls.find(q=>q.sprite===2),a=residentBook.actors['elf-male'],b=residentBook.actors['troll-bram'];
   const start=elfVisitGiftCount(e,t),food=a.needs.food,hunger=b.needs.food,bag=state.elfTradeFood.male;
   b.needs.food=80;const full=elfVisitGiftCount(e,t);b.needs.food=hunger;
   a.needs.food=58;const hungry=elfVisitGiftCount(e,t);a.needs.food=food;
   const n=bag.berries;bag.berries=3;const reserve=elfVisitGiftCount(e,t);bag.berries=n;
   t.headingHome=true;const busy=elfVisitGiftCount(e,t);t.headingHome=false;
   return {start,full,hungry,reserve,busy,stock:bag.berries,food:b.needs.food};
  },
  complete(){return this.walk(4000,()=>state.elfIntercampVisit?.stage==='done');},
  loaded:()=>loadedElfVisit,saveProof(){save();return this.read()},
  freeze(){pageSuspended=true;state.autonomy=false;return this.read();}
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.elfVisitQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const start=await p.evaluate(()=>elfVisitQA.setup());assert.ok(!start.blocked);
 assert.equal(start.satchel,0);
 const funded=await p.evaluate(()=>elfVisitQA.fund());assert.equal(funded.stock,6);assert.equal(funded.playerBerries,3);assert.equal(funded.age.oldest,1);
 const depart=await p.evaluate(()=>elfVisitQA.advanceToStart());console.log('DEPART',width,JSON.stringify(depart));assert.ok(depart.read.visit?.stage==='out'&&depart.read.worked>=2&&depart.read.satchel>0&&depart.dry&&depart.total>10);
 const midway=await p.evaluate(()=>{const a=elfVisitQA.goHalf();elfVisitQA.saveProof();return a});console.log('MIDWAY',width,JSON.stringify(midway));assert.ok(midway.total>600&&midway.dry&&midway.maxStep<=4&&midway.read.visit.stage==='out');
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const after=await p.evaluate(()=>({loaded:elfVisitQA.loaded(),read:elfVisitQA.freeze(),peer:elfVisitQA.peer(true)}));console.log('RELOAD',width,JSON.stringify(after));
 assert.ok(after.loaded?.stage==='out'&&after.peer);assert.equal(after.read.stock,6);
 const approach=await p.evaluate(()=>elfVisitQA.goMeet());assert.ok(approach.dry&&approach.read.visit.stage==='meet');
 const limits=await p.evaluate(()=>elfVisitQA.limits());assert.deepEqual(limits,{start:2,full:0,hungry:0,reserve:0,busy:0,stock:6,food:24});
 const done=await p.evaluate(()=>elfVisitQA.complete());console.log('COMPLETE',width,JSON.stringify(done));assert.ok(done.dry&&done.maxStep<=4&&done.total>1200);
 assert.equal(done.read.visit.stage,'done');assert.equal(done.read.room,'stump');assert.equal(done.read.ledger.bundles.male,depart.read.satchel);
 assert.ok(done.read.bram.some(v=>v.author==='elf-male'&&v.source==='elf-male'&&v.via==='conversation'));
 assert.ok(done.read.memory.some(v=>v.author==='troll-bram'&&v.via==='conversation'));
 assert.ok(done.read.trust.every(v=>v>50));assert.equal(done.read.stock,4);assert.equal(done.read.playerBerries,3);assert.equal(done.read.age.oldest,1);assert.equal(done.read.bramFood,56);assert.ok(done.read.memory.some(v=>v.tag==='neighbourFoodGiven'&&v.via==='firsthand'));assert.ok(done.read.bram.some(v=>v.tag==='neighbourFoodEaten'&&v.via==='firsthand'));assert.deepEqual(errors,[]);
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const recovered=await p.evaluate(()=>elfVisitQA.freeze());
 assert.equal(recovered.visit?.stage,'done');assert.equal(recovered.stock,4);assert.equal(recovered.age.oldest,1);assert.ok(recovered.bramFood>54&&recovered.bram.some(m=>m.tag==='neighbourFoodEaten'));
 const absent=await p.evaluate(()=>{elfVisitQA.setup(522,false);elfVisitQA.peer(false);const start=elfVisitQA.advanceToStart();const end=elfVisitQA.complete();return {start,end};});
 console.log('ABSENT',width,JSON.stringify(absent));
 assert.ok(absent.start.read.visit.stage==='out'&&absent.end.read.visit.stage==='done'&&absent.end.dry&&absent.end.total>2200);
 assert.equal(absent.end.read.room,'stump');assert.equal(absent.end.read.stock,4,'no absent troll gift');assert.equal(absent.end.read.ledger.bundles.male,absent.start.read.satchel);
 assert.ok(absent.end.read.memory.every(v=>v.via!=='conversation'));assert.equal(absent.end.read.trust[0]??null,null);assert.equal(absent.end.read.trust[1],absent.start.read.trust[1]);
 const plant=await p.evaluate(()=>elfVisitQA.plantLesson());console.log('ELF PLANT LESSON',width,JSON.stringify(plant));
 assert.ok(!plant.blocked&&plant.before&&plant.harvest&&plant.remote&&plant.share&&plant.depleted&&plant.ready&&plant.stockUnchanged,JSON.stringify(plant));assert.equal(plant.source.tag,'berryPatch');assert.equal(plant.source.via,'firsthand');assert.equal(plant.source.author,'elf-male');assert.deepEqual(plant.heard,{...plant.source,source:'elf-male',via:'conversation'});
 assert.equal(plant.without,plant.base);assert.notEqual(plant.without,plant.known);assert.equal(plant.with,plant.known);assert.match(plant.reason,/elf taught me/);assert.ok(plant.ate&&plant.dry&&plant.walk>=40&&plant.max<9&&plant.afterFood>plant.initialFood,JSON.stringify(plant));
 await p.reload({waitUntil:'domcontentloaded'});await ready();const retained=await p.evaluate(()=>elfVisitQA.freeze());assert.ok(retained.bram.some(m=>m.tag==='berryPatch'&&m.via==='conversation'&&m.author==='elf-male'&&m.location.x===plant.heard.location.x&&m.location.y===plant.heard.location.y&&m.at===plant.heard.at));
 assert.deepEqual(errors,[]);
 await p.close();
 console.log('PASS',width,'actual gather, depart, save/reload, local knowledge/real meal/return');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
