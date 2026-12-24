'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8803/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadHamletRoster=structuredClone(residentBook.actors),loadHamletLedger=inlandFarm.snapshot(hamletFarm);
 window.hamletMindQA={
  day:437,
  setup(phase,farm={},port={}){
   pageSuspended=true;state.autonomy=false;state.daytime=this.day*180+phase;
   Object.assign(hamletFarm,inlandFarm.create({version:1,cursor:state.daytime,...farm},state.daytime));
   Object.assign(saltwickResidents,saltwickLife.create({version:1,cursor:state.daytime,stock:port},state.daytime));
   return hamletFarm;
  },
  mind(id){return residentBook.actors[id];},
  pose(){return inlandFarm.view(hamletFarm,state.daytime,inlandFarm.layout);},
  step(phase){state.daytime=this.day*180+phase;state.residentClock+=4200;advanceSaltwickNetwork();},
  work(){
   const q=this.setup(47,{seed:6,grain:0,sown:-1});this.step(48);const planted=q.seed;
   const sow=this.mind('sigrid').memory.some(e=>e.tag==='hamletSown'&&e.via==='firsthand');
   this.day+=2;this.step(86);const cut=q.cut,harvest=this.mind('sigrid').memory.some(e=>e.tag==='hamletHarvest');
   this.step(105);return {planted,sow,cut,harvest,grain:q.grain,stored:q.stored};
  },
  wool(){
   const q=this.setup(83,{grass:12,fleece:[3,0],wool:0,rawWool:0});this.step(84);
   const raw=q.rawWool,first=this.mind('hallvard').memory.some(e=>e.tag==='hamletWool');
   this.step(101);const stored=q.wool,storedFact=this.mind('hallvard').memory.some(e=>e.tag==='hamletWoolStored');
   this.day++;this.step(47);const parcel=q.parcel;this.step(63);const fibre=q.fibre;this.step(81);const yarn=q.yarn;
   this.step(115);return {raw,first,stored,storedFact,parcel,fibre,yarn,cloth:q.cloth,spun:this.mind('tove').memory.some(e=>e.tag==='hamletSpun'),woven:this.mind('tove').memory.some(e=>e.tag==='hamletCloth')};
  },
  exchangeSpeech(at,remote=false){
   this.step(at);const me=this.pose().person,r=saltwickLife.view(saltwickResidents,state.daytime,saltwickResolvedLayout()).people.find(p=>p.id==='runa');
   const lines=[],original=drawResidentBubble;
   drawResidentBubble=function(...args){const painted=original(...args);lines.push({text:args[0],painted,anchor:args[1],head:args[2]});return painted;};
   cam.x=remote?300:(me.x+r.x)/2;cam.y=remote?300:Math.min(me.y,r.y)-80;setCameraZoom(1);
   cameraDetached=true;chartSurvey=true;
   try{drawSaltwickConversation();}finally{drawResidentBubble=original;}
   return lines;
  },
  trade(){
   const q=this.setup(15,{seed:2,grain:10,sown:-1,cut:0,wool:4,fleece:[0,0]}, {grain:0});
   // Seed reserve is protected; Sigrid has no planting/harvest scheduled.
   this.mind('sigrid').needs.food=90;this.mind('hallvard').needs.food=90;this.mind('tove').needs.food=90;
   this.step(29);const cargo=q.supply.cargo,origin=this.pose().person;
   this.step(55);const target=this.pose().person,n=q.supply.accepted,grain=q.grain;
   const delivered=this.mind('sigrid').memory.some(e=>e.tag==='hamletBarleyDelivered');
   const noGift=this.exchangeSpeech(56.2);
   this.step(104);const a=this.pose();const sameBarn=dist(a.person,a.flock.shepherd);
   const shared=this.mind('hallvard').memory.some(e=>e.tag==='hamletBarleyDelivered'&&e.via==='conversation'&&e.source==='sigrid');
   this.day++;this.step(47);const read=this.mind('tove').memory.some(e=>e.tag==='hamletReceipt');
   return {cargo,n,grain,travel:dist(origin,target),delivered,noGift,sameBarn,shared,read,seen:q.supply.seenAt,heard:q.supply.heardAt};
  },
  food(){
   const q=this.setup(149,{grain:7});const s=this.mind('sigrid'),h=this.mind('hallvard'),w=this.mind('tove');
   [s,h,w].forEach(m=>m.needs.food=18);
   this.step(150);const one=q.grain,fed=s.needs.food,portion=q.meals.sigrid;
   advanceSaltwickNetwork();const noReplay=s.needs.food===fed&&q.grain===one;
   this.step(154);this.step(156);
   const served={pot:{...q.mealPot},hunger:h.needs.food,tove:w.needs.food,grain:q.grain};
   this.day++;[s,h,w].forEach(m=>m.needs.food=18);this.step(150);this.step(154);this.step(156);
   return {one,fed,portion,noReplay,served,grain:q.grain,missed:q.mealPot.missed,hunger:h.needs.food,tove:w.needs.food};
  },
  rest(){
   const q=this.setup(170,{grain:6}),m=this.mind('hallvard');m.needs.energy=20;
   this.step(174);return {energy:m.needs.energy,inside:this.pose().flock.shepherd.inside,action:this.pose().flock.shepherd.homeAction,grain:q.grain};
  },
  balance(){
   this.day=500;const q=this.setup(0,{seed:6,grain:0,sown:-1});
   for(const id of ['sigrid','hallvard','tove'])Object.assign(this.mind(id).needs,{food:90,energy:90,health:96,knowledge:50,company:60});
   let seedsReserved=0,last=q.seed,minHealth=96,emptyDays=0;
   for(let i=1;i<=20*180;i++){
    state.daytime=this.day*180+i;state.residentClock+=4200;advanceSaltwickNetwork();
    if(q.seed>last)seedsReserved+=q.seed-last;last=q.seed;
    if(i%180===0){const n=['sigrid','hallvard','tove'].map(id=>this.mind(id).needs);minHealth=Math.min(minHealth,...n.map(a=>a.health));if(n.every(a=>a.food===0))emptyDays++;}
   }
   return {grain:q.grain,stored:q.stored,seed:q.seed,seedsReserved,delivered:q.supply.total,cargo:q.supply.cargo,pot:q.mealPot,minHealth,emptyDays,food:['sigrid','hallvard','tove'].map(id=>this.mind(id).needs.food),balanced:q.stored-seedsReserved-q.supply.total-q.supply.cargo-q.mealPot.grainUsed===q.grain};
  },
  fishGift(){
   this.day=700;const q=this.setup(15,{seed:2,grain:8,sown:-1},{grain:0,fish:6,shoal:10});
   for(const id of ['sigrid','saltwick-runa','saltwick-asa','hallvard','tove'])Object.assign(this.mind(id).needs,{food:90,energy:90,health:96});
   // A fresh synthetic relationship pair, separate from the preceding long replay.
   for(const id of ['sigrid','saltwick-runa']){
    const m=this.mind(id);m.memory=m.memory.filter(e=>!['hamletFishGift','hamletFishStored','hamletBarleyDelivered'].includes(e.tag));
   }
   const trustBefore=this.mind('sigrid').relationships['saltwick-runa']??50;
   this.step(29);const carry=this.pose().person;this.step(54);const fishBefore=saltwickResidents.stock.fish;
   this.step(55);const meet=this.pose().person,runa=saltwickLife.view(saltwickResidents,state.daytime,saltwickResolvedLayout()).people.find(a=>a.id==='runa');
   const gift={before:fishBefore,after:saltwickResidents.stock.fish,cargo:q.supply.fishCargo,barley:q.supply.accepted,fish:q.fish,meet:dist(meet,runa),separation:Math.abs(meet.x-runa.x),moving:runa.moving,
    sigrid:this.mind('sigrid').memory.find(e=>e.tag==='hamletFishGift'&&e.via==='conversation'),firsthand:this.mind('sigrid').memory.find(e=>e.tag==='hamletFishGift'&&e.via==='firsthand'),trustBefore,trustAfter:this.mind('sigrid').relationships['saltwick-runa'],runa:this.mind('saltwick-runa').memory.find(e=>e.tag==='hamletFishGift'),
    barleyReport:this.mind('saltwick-runa').memory.find(e=>e.tag==='hamletBarleyDelivered'&&e.via==='conversation'),walk:dist(carry,meet),ledger:saltwickBarleyLedger(q.supply,true)};
   const talk={first:this.exchangeSpeech(55.2),second:this.exchangeSpeech(56.2),remote:this.exchangeSpeech(56.4,true),after:this.exchangeSpeech(57.1)};
   this.step(78);const back=this.pose().person;
   return {gift,talk,back:{carrying:back.barleySack,distance:dist(meet,back),fish:q.fish,cargo:q.supply.fishCargo},saved:this.saveProof()};
  },
  finishFish(){
   const q=hamletFarm;this.day=Math.floor(q.cursor/180);const before=q.fish;
   this.step(102);const stored={fish:q.fish,cargo:q.supply.fishCargo,delivered:q.supply.fishDelivered,remembered:this.mind('sigrid').memory.some(e=>e.tag==='hamletFishStored')};
   this.step(149);this.mind('sigrid').needs.food=10;this.step(150);const eaten={fish:q.fish,used:q.fishEaten,food:q.meals.sigrid.food,needs:this.mind('sigrid').needs.food,grain:q.grain,pot:{...q.mealPot}};
   advanceSaltwickNetwork();return {before,stored,eaten,replay:q.fishEaten,ledger:saltwickBarleyLedger(q.supply,true)};
  },
  interruptedFish(){
   this.day=701;const q=this.setup(15,{seed:2,grain:8,sown:-1},{grain:0,fish:6,shoal:10});
   for(const id of ['sigrid','saltwick-runa','saltwick-asa'])Object.assign(this.mind(id).needs,{food:90,energy:90,health:96});
   this.step(55);const gift=q.supply.fishCargo;
   worldEditorHidden.add(24006);
   try{this.step(102);}finally{worldEditorHidden.delete(24006);}
   const held={fish:q.fish,cargo:q.supply.fishCargo};
   this.day++;this.step(16);const start=this.pose().person;this.step(23);const mid=this.pose().person;
   const leg={moving:mid.moving,carrying:mid.barleySack,distance:dist(start,mid),fish:q.fish};
   this.step(29);const at=this.pose().person;
   return {gift,held,leg,fish:q.fish,cargo:q.supply.fishCargo,delivered:q.supply.fishDelivered,dry:drySceneryGround(at.x,at.y,5),atBarn:dist(at,inlandFarm.barn)};
  },
  saveProof(){save();return {roster:structuredClone(residentBook.actors),ledger:inlandFarm.snapshot(hamletFarm)};},
  loaded:()=>({roster:loadHamletRoster,ledger:loadHamletLedger})
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.hamletMindQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>{const a=hamletMindQA;return {work:a.work(),wool:a.wool(),trade:a.trade(),food:a.food(),rest:a.rest(),saved:a.saveProof()};});
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 assert.equal(r.work.planted,3);assert.ok(r.work.sow&&r.work.harvest);assert.equal(r.work.cut,8);assert.equal(r.work.grain,8);assert.equal(r.work.stored,8);
 assert.ok(r.wool.first&&r.wool.storedFact&&r.wool.spun&&r.wool.woven);assert.deepEqual([r.wool.raw,r.wool.stored,r.wool.parcel,r.wool.fibre,r.wool.yarn,r.wool.cloth],[2,2,2,2,2,1]);
 assert.ok(r.trade.delivered&&r.trade.shared&&r.trade.read);assert.equal(r.trade.n,2);assert.equal(r.trade.cargo,2);assert.equal(r.trade.grain,8);assert.ok(r.trade.travel>1000&&r.trade.sameBarn<=75);assert.ok(r.trade.noGift.some(s=>s.painted&&/Thanks/.test(s.text)&&!s.text.includes('fish')));
 assert.equal(r.food.one,6);assert.equal(r.food.grain,6);assert.equal(r.food.portion.food,'barley');assert.ok(r.food.fed>50&&r.food.noReplay&&r.food.served.hunger>50&&r.food.served.tove>50&&r.food.hunger<18&&r.food.tove<18);assert.deepEqual(r.food.served.pot,{remaining:0,grainUsed:1,served:3,missed:0});assert.equal(r.food.missed,3);
 assert.ok(r.rest.energy>25&&r.rest.inside&&r.rest.action==='sleep'&&r.rest.grain===6);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>hamletMindQA.loaded());const stable=book=>Object.fromEntries(Object.entries(book).map(([id,{decision,decisionAt,...a}])=>[id,a]));assert.deepEqual(stable(loaded.roster),stable(r.saved.roster));assert.deepEqual(loaded.ledger,r.saved.ledger);assert.deepEqual(errors,[]);
 if(width===390){const z=await p.evaluate(()=>hamletMindQA.balance());console.log('BALANCE',JSON.stringify(z));assert.ok(z.balanced&&z.pot.served<=z.pot.grainUsed*3&&z.minHealth>70&&z.emptyDays<=2&&z.food.every(n=>n>40));}
 const f=await p.evaluate(()=>hamletMindQA.fishGift());console.log('FISH',width,height,JSON.stringify({...f,saved:undefined}));
 assert.equal(f.gift.barley,2);assert.equal(f.gift.after,f.gift.before-1);assert.equal(f.gift.cargo,1);assert.equal(f.gift.fish,0);
 assert.ok(f.gift.walk>1000&&f.gift.meet<=96&&f.gift.separation>=86&&!f.gift.moving,JSON.stringify(f.gift));
 assert.equal(f.gift.runa?.via,'firsthand');assert.equal(f.gift.sigrid?.via,'conversation');assert.equal(f.gift.sigrid?.source,'saltwick-runa');assert.equal(f.gift.sigrid.at,f.gift.runa.at);assert.equal(f.gift.firsthand?.author,'sigrid');assert.ok(f.gift.trustAfter>f.gift.trustBefore&&f.gift.barleyReport);
 assert.ok(f.talk.first.length===1&&f.talk.first[0].painted&&/Sigrid.*barley/.test(f.talk.first[0].text),JSON.stringify(f.talk));
 assert.ok(f.talk.second.length===1&&f.talk.second[0].painted&&/Runa.*fish/.test(f.talk.second[0].text),JSON.stringify(f.talk));
 assert.ok(f.talk.first[0].anchor<f.talk.second[0].anchor);assert.deepEqual(f.talk.remote,[]);assert.deepEqual(f.talk.after,[]);
 assert.ok(f.back.carrying&&f.back.distance>400);assert.equal(f.back.fish,0);assert.equal(f.back.cargo,1);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const cargoLoad=await p.evaluate(()=>hamletMindQA.loaded());
 assert.deepEqual(cargoLoad.ledger,f.saved.ledger);assert.deepEqual(stable(cargoLoad.roster),stable(f.saved.roster));
 const done=await p.evaluate(()=>hamletMindQA.finishFish());console.log('FISH RETURN',width,height,JSON.stringify(done));
 assert.equal(done.before,0);assert.deepEqual(done.stored,{fish:1,cargo:0,delivered:1,remembered:true});
 assert.equal(done.eaten.fish,0);assert.equal(done.eaten.used,1);assert.equal(done.eaten.food,'fish');assert.ok(done.eaten.needs>40);assert.equal(done.eaten.pot.grainUsed,0);assert.equal(done.replay,1);assert.match(done.ledger,/Eaten: 1/);
 const interrupted=await p.evaluate(()=>hamletMindQA.interruptedFish());console.log('INTERRUPTED',width,height,JSON.stringify(interrupted));
 assert.equal(interrupted.gift,1);assert.deepEqual(interrupted.held,{fish:0,cargo:1});assert.ok(interrupted.leg.moving&&interrupted.leg.carrying&&interrupted.leg.distance>200&&interrupted.leg.fish===0);
 assert.equal(interrupted.fish,1);assert.equal(interrupted.cargo,0);assert.equal(interrupted.delivered,1);assert.ok(interrupted.dry&&interrupted.atBarn<10);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'all rural minds, reciprocal exchange and ledger saved');await p.close();
 }}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
