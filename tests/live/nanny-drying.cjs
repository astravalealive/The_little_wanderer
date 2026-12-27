'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8773/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height,kind] of [[390,844,'mushrooms'],[1024,768,'mushrooms'],[390,844,'fish'],[1024,768,'fish'],[390,844,'rawMeat'],[1024,768,'rawMeat']]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const kind=${JSON.stringify(kind)};
 const loadedDry=state.pantryEcology?.bins?.[kind]?structuredClone(state.pantryEcology.bins[kind]):null;
 window.dryingQA={
  read(){const b=syncPantryStock(),a=grandBook.actors.nanny;return {mushrooms:state.mushrooms,fish:state.fish,rawMeat:state.rawMeat,wood:state.wood,twigs:state.twigs,dried:pantryEcology.dried(b,kind),age:pantryEcology.status(b,kind),dryDay:b.dryDay,visitDay:state.nannyDryingLastDay,rows:structuredClone(b.bins[kind]),memory:structuredClone(residentBook.actors.nanny.memory),actorMemories:structuredClone(a.memories),task:grandparents.runtime.nanny.task?.kind,range:dist(a,foodStore)};},
  age(days){for(let i=0;i<days*pantryEcology.DAY/100;i++)tickPantryEcology(100);return this.read();},
  setup(){pageSuspended=true;state.autonomy=false;state.daytime=660*180+42;state.campClearingDone=true;state.weather.rain=0;
   Object.assign(state,{wood:20,twigs:5,stone:30,food:12,fish:kind==='fish'?8:2,mushrooms:8,vegetables:0,eggs:0,rawMeat:kind==='fish'?2:0,berries:0,emberCookset:'installed'});
   state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const k of auxPantryKeys)delete auxPantryRuntime[k];delete state.nannyDryingLastDay;
   state.structures=state.structures.filter(f=>f.kind!=='campfire');state.structures.push({...firstFire,kind:'campfire',loaded:true,lit:true,fuel:12000});initFoodStore();syncPantryStock();
   const a=grandBook.actors.nanny,kev=grandBook.actors.kev,sites=grandSites();grandBook.house=null;
   Object.assign(a,sites.nannySeat||sites.nanny,{food:95,energy:95});Object.assign(kev,sites.kevSeat,{food:25,energy:25});
   Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});
   residentBook.actors.nanny.memory=[];residentBook.actors.kev.memory=[];state.residentClock+=20000;
   let loss;if(kind==='rawMeat'){this.age(2);state.rawMeat=8;syncPantryStock();loss=this.age(1);}else loss=this.age(kind==='fish'?2:3);const unknown=!!nannyDryingJob(a);
   const approach={x:foodStore.x,y:foodStore.y+65};if(!grandStand(approach.x,approach.y))return {blocked:true};
   Object.assign(a,approach);const witnessed=inspectPantryLoss(a);
   Object.assign(a,sites.nannySeat||sites.nanny,{food:95,energy:95});
   const chosen=!!nannyDryingJob(a);state.weather.rain=1;const wet=!!nannyDryingJob(a);state.weather.rain=0;
   const before=state.daytime;state.daytime=660*180+80;const dusk=!!nannyDryingJob(a);state.daytime=before;
   return {loss,unknown,witnessed,chosen,wet,dusk,read:this.read()};
  },
  walk(){const a=grandBook.actors.nanny;let length=0,max=0,maxWalk=0,dry=true,chosen=false,deltaAt=null;
   for(let i=0;i<2400&&pantryEcology.dried(pantryLedger,kind)===0;i++){
    const q={x:a.x,y:a.y},goal=grandparents.runtime.nanny.task?.goal,walking=goal&&dist(q,goal)>10,prior=[state.wood,state.twigs,state[kind]];time+=50;state.residentClock+=50;state.daytime+=.0075;
    grandparents.tick(50,state.residentClock);const delta=dist(q,a);length+=delta;max=Math.max(max,delta);if(walking)maxWalk=Math.max(maxWalk,delta);if(delta>.01)dry&&=grandStand(a.x,a.y)&&!campDanger(a.x,a.y);
    chosen||=grandparents.runtime.nanny.task?.kind==='dryMushrooms';if(pantryEcology.dried(pantryLedger,kind))deltaAt={prior,after:[state.wood,state.twigs,state[kind]]};
   }
   return {length,max,maxWalk,dry,chosen,deltaAt,read:this.read(),again:!!nannyDryingJob(a)};
  },
  openStore(){Object.assign(state,{x:foodStore.x,y:foodStore.y+80});controlledSibling='haigen';return openFoodStore();},
  deliver(){const p=nannyBoxPoint();Object.assign(state,{x:p.x,y:p.y+30});controlledSibling='haigen';return openNannyBox(true);},
  saveProof(){save();return this.read()},loaded:()=>loadedDry,freeze(){pageSuspended=true;state.autonomy=false;return this.read()}
 };
 `+k)});});const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.dryingQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const start=await p.evaluate(()=>dryingQA.setup());console.log('START',width,kind,JSON.stringify({loss:start.loss?.[kind==='fish'?'rawMeat':'fish'],unknown:start.unknown,witnessed:start.witnessed,chosen:start.chosen,wet:start.wet,dusk:start.dusk}));
 assert.ok(!start.blocked&&!start.unknown&&start.witnessed&&start.chosen&&!start.wet&&!start.dusk);assert.equal(start.loss[kind==='fish'?'rawMeat':'fish'],1);assert.equal(start.read[kind],8);
 const result=await p.evaluate(()=>dryingQA.walk());console.log('DRY',width,kind,JSON.stringify(result));assert.ok(result.chosen&&result.dry&&result.length>600&&result.max<=10&&result.maxWalk<=3.01&&result.read.range<112&&!result.again);
 assert.deepEqual(result.deltaAt.after,[result.deltaAt.prior[0]-1,result.deltaAt.prior[1]-1,result.deltaAt.prior[2]]);assert.equal(result.read.dried,2);assert.equal(result.read[kind],8);
 assert.ok(result.read.memory.some(e=>e.tag===(kind==='rawMeat'?'meatPreserved':kind==='fish'?'fishPreserved':'foodPreserved')&&e.via==='firsthand'&&e.author==='nanny'));assert.ok(result.read.actorMemories.some(m=>m.includes('older '+(kind==='rawMeat'?'meat':kind)+' to dry')));
 assert.ok(await p.evaluate(()=>dryingQA.openStore()));assert.match(await p.locator('[data-pantry="'+kind+'"]').innerText(),kind==='rawMeat'?/2 dried \(5d shelf\)/:kind==='fish'?/2 dried \(6d shelf\)/:/2 dried \(8d shelf\)/);
 await p.locator('#closeBtn').tap();const next=await p.evaluate(()=>dryingQA.age(1));assert.equal(next[kind],6);assert.equal(next.dried,2);assert.equal(next.age.atRisk,4);
 const saved=await p.evaluate(()=>dryingQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();
 const restored=await p.evaluate(()=>({rows:dryingQA.loaded(),read:dryingQA.freeze()}));assert.deepEqual(restored.rows,saved.rows);assert.equal(restored.read.dried,2);assert.equal(restored.read.visitDay,saved.visitDay);
 const later=await p.evaluate(n=>dryingQA.age(n),kind==='rawMeat'?3:4);assert.equal(later.dried,2);assert.equal(later.age.atRisk,kind==='rawMeat'?3:2); // both dried items now expired; meat has one residual untreated unit
 let final=await p.evaluate(()=>dryingQA.age(1));
 if(kind==='rawMeat'){assert.equal(final.dried,2);assert.equal(final.rawMeat,2,'oldest same-date untreated unit is lost before dried stock');final=await p.evaluate(()=>dryingQA.age(1));}
 assert.equal(final.dried,1);
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',width,kind,'actual spoilage memory, dry route, finite preparation cost, local UI and persistent eventual decay');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
