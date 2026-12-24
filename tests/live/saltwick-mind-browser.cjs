'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8799/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
 const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 await r.fulfill({response:a,body:s.replace(k,`
 const loadedSaltwickRoster=structuredClone(residentBook.actors),loadedSaltwickLedger=saltwickLife.snapshot(saltwickResidents);
 window.saltwickMindQA={
  day:437,
  setup(phase,stock={}){
   pageSuspended=true;state.autonomy=false;
   state.daytime=this.day*180+phase;
   const q=saltwickResidents;
   Object.assign(q,saltwickLife.create(null,state.daytime));Object.assign(q.stock,stock);hamletFarm.cursor=q.cursor;
   q.aid.day=-1;return q;
  },
  mind(id){return residentBook.actors[saltwickMindId(id)];},
  step(phase){state.daytime=this.day*180+phase;state.residentClock+=4200;advanceSaltwickNetwork();},
  pose(id){return saltwickLife.view(saltwickResidents,state.daytime,saltwickResolvedLayout()).people.find(a=>a.id===id);},
  work(){
   const q=this.setup(49,{fish:2,shoal:10}),m=this.mind('asa');
   this.step(50);const stock=[q.stock.fish,q.stock.shoal],done=q.totals.catch;
   const memory=m.memory.some(e=>e.tag==='saltwickCatch'&&e.via==='firsthand'),food=m.needs.food;
   advanceSaltwickNetwork();
   return {stock,done,memory,noReplay:q.stock.fish===4&&m.needs.food===food,pose:this.pose('asa').action};
  },
  grainAndTalk(){
   const q=this.setup(55,{grain:0,bread:0,fish:6,milk:0,shoal:0});
   const m=this.mind('runa');Object.assign(m.needs,{food:75,energy:80,company:30});
   this.step(56);
   const low=m.memory.some(e=>e.tag==='saltwickGrainLow');
   this.step(102);this.step(104);
   const a=this.pose('asa'),b=this.pose('runa');
   return {low,topic:q.talk?.topic,dist:dist(a,b),stationary:!a.moving&&!b.moving,
    message:m.memory.some(e=>e.tag==='saltwickCatch'&&e.via==='conversation'&&e.source==='saltwick-asa'),
    fromRuna:this.mind('asa').memory.some(e=>e.tag==='saltwickGrainLow'&&e.via==='conversation'&&e.source==='saltwick-runa'),
    trust:m.relationships['saltwick-asa']||50};
  },
  others(){
   const q=this.setup(60,{timber:8,fittings:2,grass:18,hay:0,milk:0}),tor=this.mind('torsten'),rag=this.mind('liv');
   this.step(61);const fitting=[q.stock.timber,q.stock.fittings],craft=tor.memory.some(e=>e.tag==='saltwickFitting');
   this.step(62);this.step(96);
   const hay=q.stock.hay;this.step(101);const milk=q.stock.milk;
   q.fold.wear=2;q.aid.going=false;
   this.step(113);this.step(116);
   const ask=tor.memory.some(e=>e.tag==='repairNeeded'&&e.source==='ragnhild'&&e.via==='conversation');
   this.step(120);const done=tor.memory.some(e=>e.tag==='repairDone'&&e.via==='firsthand');
   return {fitting,craft,hay,milk,hayMemory:rag.memory.some(e=>e.tag==='saltwickHay'),milkMemory:rag.memory.some(e=>e.tag==='saltwickMilk'),
     fold:q.fold.outcome,spent:q.stock.fittings,ask,done,help:rag.memory.some(e=>e.tag==='repairDone'&&e.source==='saltwick-torsten')};
  },
  hungry(){
   const q=this.setup(128,{bread:1,fish:0,milk:0}),m=this.mind('asa');m.needs.food=15;q.habits.asa.missed=0;
   this.step(129);const before=q.stock.bread,food=m.needs.food,meal=q.meals.asa.food;
   this.step(149);return {before,food,meal,noSecond:q.totals.breadEaten===1&&q.stock.bread===0};
  },
  missing(){
   const q=this.setup(148,{bread:0,fish:0,milk:0}),m=this.mind('asa');m.needs.food=17;
   this.step(149);return {food:m.needs.food,meal:q.meals.asa.food,missed:q.totals.missedSupper,memory:m.memory.some(e=>e.tag==='mealScarce')};
  },
  rest(){
   const q=this.setup(92),m=this.mind('asa');m.needs.energy=20;q.habits.asa.work=0;q.habits.asa.missed=0;
   this.step(93);const started=q.habits.asa.started===this.day*180+93;
   const walk=this.pose('asa');this.step(96);const rest=this.pose('asa'),energy=m.needs.energy;
   this.step(97);return {started,walk:dist(walk,rest),rest:rest.action,energy,after:m.needs.energy};
  },
  saveProof(){save();return {roster:structuredClone(residentBook.actors),ledger:saltwickLife.snapshot(saltwickResidents)};},
  loaded:()=>({roster:loadedSaltwickRoster,ledger:loadedSaltwickLedger})
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.saltwickMindQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>{const a=saltwickMindQA;return {work:a.work(),talk:a.grainAndTalk(),others:a.others(),meal:a.hungry(),missing:a.missing(),rest:a.rest(),saved:a.saveProof()};});
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 assert.deepEqual(r.work.stock,[4,8]);assert.equal(r.work.done,2);assert.ok(r.work.memory&&r.work.noReplay);
 assert.ok(r.talk.low&&r.talk.topic==='fishSupper'&&r.talk.dist<=48&&r.talk.stationary&&r.talk.message&&r.talk.fromRuna&&r.talk.trust>50);
 assert.deepEqual(r.others.fitting,[7,3]);assert.ok(r.others.craft&&r.others.hay>0&&r.others.milk>0&&r.others.hayMemory&&r.others.milkMemory);assert.equal(r.others.fold,'done');assert.equal(r.others.spent,3);assert.ok(r.others.ask&&r.others.done&&r.others.help);
 assert.equal(r.meal.before,0);assert.equal(r.meal.meal,'bread');assert.ok(r.meal.food>50&&r.meal.noSecond);
 assert.equal(r.missing.meal,null);assert.equal(r.missing.missed,1);assert.ok(r.missing.food<17&&r.missing.memory);
 assert.ok(r.rest.started&&r.rest.walk>10&&r.rest.rest==='tide'&&r.rest.after>r.rest.energy);
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const loaded=await p.evaluate(()=>saltwickMindQA.loaded());const stable=book=>Object.fromEntries(Object.entries(book).map(([id,{decision,decisionAt,...a}])=>[id,a]));assert.deepEqual(stable(loaded.roster),stable(r.saved.roster));assert.deepEqual(loaded.ledger,r.saved.ledger);
 assert.deepEqual(errors,[]);console.log('PASS',width,height,'full roster and native ledger round-trip');await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
