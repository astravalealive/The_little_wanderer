'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedAux=structuredClone(state.pantryAuxiliary||null);
 window.nannyShelfQA={
  read(){const m=grandparents.meal.m,b=auxPantry('nannyStash'),c=auxPantry('nannyCarry'),basket=auxPantry('haigenBasket'),main=syncPantryStock();return {vegetables:state.vegetables,stash:structuredClone(m.stash),carry:structuredClone(m.carry),basket:vegetableBasket(false),phase:m.phase,batch:structuredClone(m.batch),portions:m.portions,main:pantryEcology.status(main,'vegetables'),chest:pantryEcology.status(b.book,'vegetables'),carried:pantryEcology.status(c.book,'vegetables'),basketAge:pantryEcology.status(basket.book,'vegetables'),incaBasket:vegetableBasket(true),incaAge:pantryEcology.status(auxPantry('incaBasket').book,'vegetables'),aux:structuredClone(state.pantryAuxiliary),clock:main.clock};},
  setup(){pageSuspended=true;state.campClearingDone=true;state.autonomy=false;state.daytime=660*180+20;state.weather.rain=0;state.emberCookset='installed';
   Object.assign(state,{vegetables:20,food:20,berries:0,fish:0,eggs:0,rawMeat:0,mushrooms:0});state.gardenBaskets={haigen:0,inca:0};state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const k of auxPantryKeys)delete auxPantryRuntime[k];
   state.structures=state.structures.filter(f=>f.kind!=='campfire');state.structures.push({...firstFire,kind:'campfire',loaded:true,lit:true,fuel:12000});initFoodStore();
   const n=grandBook.actors.nanny,kev=grandBook.actors.kev,sites=grandSites();grandBook.house=null;
   Object.assign(n,sites.nannySeat||sites.nanny,{food:95,energy:95});Object.assign(kev,sites.kevSeat,{food:20,energy:20});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});
   grandparents.tick(1,state.residentClock);
   const m=grandparents.meal.m;for(const key of Object.keys(m.stash))m.stash[key]=0;m.stash.fish=2;
   m.carry.vegetables=m.carry.berries=0;Object.assign(m,{slot:1320,phase:'waiting',portions:0,batch:null,left:0,requested:false});
   state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const k of auxPantryKeys)delete auxPantryRuntime[k];syncPantryStock();syncAuxPantries();return this.read();
  },
  advance(days){for(let i=0;i<days*pantryEcology.DAY/100;i++)tickPantryEcology(100);return this.read()},
  carryToBox(){
   const m=grandparents.meal,a=grandBook.actors.nanny,p={x:foodStore.x,y:foodStore.y+65};
   if(!grandStand(p.x,p.y))return {blocked:true};Object.assign(a,p,{food:95,energy:95});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   const job=nannyPotIngredientJob(a,m);if(job?.site!=='pantry')return {missing:true,job,read:this.read()};
   const picked=nannyTakePotIngredients(a,job,m),before=this.read();let walked=0,max=0,maxWalking=0,dry=true;
   for(let i=0;i<2000&&m.m.carry.vegetables>0;i++){const q={x:a.x,y:a.y},goal=grandparents.runtime.nanny.task?.goal,routeStep=goal&&dist(a,goal)>10;time+=50;state.residentClock+=50;state.daytime+=.0075;grandparents.tick(50,state.residentClock);const d=dist(q,a);walked+=d;max=Math.max(max,d);if(routeStep)maxWalking=Math.max(maxWalking,d);if(d>.01)dry&&=grandStand(a.x,a.y);}
   return {picked,before,walked,max,maxWalking,dry,after:this.read(),distance:dist(a,nannyBoxPoint())};
  },
  openStore(inca=false){const actor=inca?incaActor:state;Object.assign(actor,{x:foodStore.x,y:foodStore.y+80,...(inca?{ready:true,room:null}:{})});controlledSibling=inca?'inca':'haigen';cameraDetached=false;focusGameSiblingCamera(actor);return openFoodStore();},
  openBox(){const p=nannyBoxPoint();Object.assign(state,{x:p.x,y:p.y+30});controlledSibling='haigen';return openNannyBox(true);},
  cook(){const m=grandparents.meal,before=this.read();m.cook(1);return {before,after:this.read()};},
  saveProof(){save();return this.read();},loaded:()=>loadedAux,freeze(){pageSuspended=true;state.autonomy=false;return this.read()}
 };
 `+k)});});const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.nannyShelfQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const initial=await p.evaluate(()=>nannyShelfQA.setup());assert.equal(initial.stash.fish,2);assert.equal(initial.clock,0);
 const day3=await p.evaluate(()=>nannyShelfQA.advance(3));assert.equal(day3.stash.fish,1);assert.equal(day3.vegetables,20);
 const day6=await p.evaluate(()=>nannyShelfQA.advance(3));assert.equal(day6.stash.fish,0);assert.equal(day6.main.oldest,6);
 const carry=await p.evaluate(()=>nannyShelfQA.carryToBox());console.log('CARRY',width,JSON.stringify({walked:carry.walked,max:carry.max,maxWalking:carry.maxWalking,dry:carry.dry,oldest:carry.after.chest.oldest}));assert.ok(carry.picked&&carry.before.carried.oldest===6&&carry.before.carry.vegetables===3&&carry.walked>600&&carry.dry&&carry.max<=10&&carry.maxWalking<=3.01&&carry.after.carry.vegetables===0&&carry.after.stash.vegetables===3&&carry.after.chest.oldest===6&&carry.distance<30);
 assert.ok(await p.evaluate(()=>nannyShelfQA.openStore()));
 await p.locator('#takeVegetables').tap();
 const taken=await p.evaluate(()=>nannyShelfQA.read());assert.equal(taken.basket,4);assert.equal(taken.basketAge.oldest,6);
 const day7=await p.evaluate(()=>nannyShelfQA.advance(1));assert.equal(day7.basket,4);assert.equal(day7.basketAge.oldest,7);assert.equal(day7.stash.vegetables,2);
 assert.ok(await p.evaluate(()=>nannyShelfQA.openStore()));await p.locator('#storeVegetables').tap();
 const returned=await p.evaluate(()=>nannyShelfQA.read());assert.equal(returned.basket,0);assert.ok(returned.main.oldest>=7&&returned.main.atRisk===returned.vegetables);
 await p.locator('#closeBtn').tap();assert.ok(await p.evaluate(()=>nannyShelfQA.openStore(true)));await p.locator('#takeVegetables').tap();
 const incaTaken=await p.evaluate(()=>nannyShelfQA.read());assert.equal(incaTaken.incaBasket,4);assert.equal(incaTaken.incaAge.oldest,7);assert.equal(incaTaken.basket,0);
 await p.locator('#storeVegetables').tap();const incaReturned=await p.evaluate(()=>nannyShelfQA.read());assert.equal(incaReturned.incaBasket,0);assert.equal(incaReturned.vegetables,returned.vegetables);assert.equal(incaReturned.main.atRisk,returned.main.atRisk);
 await p.locator('#closeBtn').tap();assert.ok(await p.evaluate(()=>nannyShelfQA.openBox()));
 await p.locator('[data-nanny-ingredient="vegetables"]').tap();
 const delivered=await p.evaluate(()=>nannyShelfQA.read());console.log('DIRECT',width,JSON.stringify({stash:delivered.stash.vegetables,atRisk:delivered.chest.atRisk,oldest:delivered.chest.oldest}));assert.equal(delivered.stash.vegetables,returned.stash.vegetables+6);assert.equal(delivered.chest.atRisk,delivered.stash.vegetables);
 assert.match(await p.locator('#modalBody').innerText(),/Ingredient freshness/);
 await p.locator('#closeBtn').tap();const cooking=await p.evaluate(()=>nannyShelfQA.cook());assert.equal(cooking.after.phase,'cooking');
 const later=await p.evaluate(()=>nannyShelfQA.advance(1));assert.deepEqual(later.batch,cooking.after.batch);assert.equal(later.portions,cooking.after.portions);assert.ok(later.stash.vegetables<=cooking.after.stash.vegetables);
 const saved=await p.evaluate(()=>nannyShelfQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();
 const reloaded=await p.evaluate(()=>({aux:nannyShelfQA.loaded(),read:nannyShelfQA.freeze()}));assert.deepEqual(reloaded.aux,saved.aux);assert.equal(reloaded.read.basket,0);
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',width,'chest spoilage, physical carry, basket round trip, direct age transfer, cooking custody and reload');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
