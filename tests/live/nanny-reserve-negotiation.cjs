'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8877/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const probe=`
const witnessTrace=[];const witnessNative=familyWitnessReserve;
familyWitnessReserve=function(a,d,now){
 const k=grandBook.actors.kev;witnessTrace.push({now,nanny:{x:a.x,y:a.y},d:{x:d.x,y:d.y},kev:{x:k.x,y:k.y},pose:grandparents.runtime.kev.pose,task:grandparents.runtime.kev.task?.kind,outside:grandMindOutside('kev',k),distanceNanny:dist(k,a),distanceGuest:dist(k,d),clearNanny:grandMindClear(k,a),clearGuest:grandMindClear(k,d),safe:!campDanger(k.x,k.y)});
 return witnessNative(a,d,now);
};
window.reserveQA={
 setup(profile){
   close();releaseMovement();idleTime=0;state.resting=false;Object.assign(state,{daytime:660*180+45,autonomy:false,campClearingDone:true,emberCookset:'installed',food:10,vegetables:12,rawMeat:0,fish:0});Object.assign(state.weather,{mode:'clear',rain:0,wetness:0,elapsed:0,until:95000});
   state.emberTrade={...emberTrade.clean(null),active:true,gold:8};state.emberForgeWork=emberForge.clean(null);Object.assign(state.emberForgeWork,{ore:0,bars:0});atelier.purse=4;emberCrew.provisions=0;Object.assign(emberKitchen,emberKitchenAPI.clean(null));
   state.emberSupply.kind='idle';for(const d of emberCrew.people)Object.assign(d,{mode:'work',elapsed:d.id===3?12000:0,leg:-1,hunger:20,fatigue:3,campNav:null});
   const id=profile==='mixed'?0:2,c=state.emberCampVisit;Object.assign(c,emberCampAPI.restore(null,emberCampRoute),{kind:'visiting',id,distance:emberCampRoute.total,wait:0,nextDay:662});alignEmberCampActor();
   state.structures=state.structures.filter(f=>f.kind!=='campfire');state.structures.push({...firstFire,kind:'campfire',loaded:true,lit:true,fuel:12000});
   const a=grandBook.actors.nanny,kev=grandBook.actors.kev,sites=grandSites();grandBook.house=null;
   Object.assign(a,{x:1587,y:1888,food:95,energy:95});Object.assign(kev,sites.kevSeat,{food:20,energy:20});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});
   const m=grandparents.meal.m;for(const key of Object.keys(m.stash))m.stash[key]=0;m.stash.vegetables=profile==='mixed'?3:5;m.stash.fish=profile==='mixed'?3:5;m.stash.rawMeat=profile==='mixed'?3:0;
   m.carry.vegetables=m.carry.berries=0;Object.assign(m,{slot:1320,phase:'ready',portions:0,batch:null,left:0,requested:false});delete state.nannyTradeLastDay;
   state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const key of auxPantryKeys)delete auxPantryRuntime[key];
   const main=syncPantryStock();main.clock=8*pantryEcology.DAY/4;syncAuxPantries();
   for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;
   // Place a real awake witness on a dry flank of the guest, not in Nanny’s path.
   const guest=emberCrew.people[id],goal=nannyTradeJob(a,true)?.goal;
   const offsets=[[-65,12],[65,12],[-42,50],[42,50],[0,-60]];
   const w=offsets.map(([x,y])=>({x:guest.x+x,y:guest.y+y})).find(p=>grandStand(p.x,p.y)&&grandMindClear(p,guest)&&goal&&dist(p,goal)<100&&grandMindClear(p,goal)&&!campDanger(p.x,p.y));
   if(!w)throw Error('No actual witness flank');
   Object.assign(kev,w,{food:46,energy:95});
   Object.assign(grandparents.runtime.kev,{task:{kind:'sit',goal:w,elapsed:-60000},pose:'sit',retry:0});
   const far=[[350,0],[-350,0],[0,350],[0,-350]].map(([x,y])=>({x:guest.x+x,y:guest.y+y})).find(p=>amyCanStand(p.x,p.y)&&!campDanger(p.x,p.y)&&dist(p,w)>250);
   if(!far)throw Error('No distant listener fixture');
   Object.assign(amyActor,far,{ready:true,room:null,resting:false,moving:false});
   Object.assign(amyTrip,{action:null,path:null,holdUntil:state.residentClock+60000,retry:state.residentClock+60000});
   const witness=residentBook.actors.kev,listener=residentBook.actors.amy,subject=dwarfMindId(guest);
   for(const m of [witness,listener]){m.memory=m.memory.filter(e=>e.tag!=='reserveRespectWitness');delete m.relationships[subject];}
   delete listener.relationships.kev;
   cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;Object.assign(cam,a);setCameraZoom(1);
   return this.read();
 },
 read(){idleTime=0;const c=state.emberCampVisit,d=emberCrew.people[c.id],a=grandBook.actors.nanny,s=auxPantry('nannyStash'),t=auxPantry('emberPaidCargo'),m=residentBook.actors.nanny,dm=d?dwarfMind(d):null;return {time:state.residentClock,day:state.daytime,kind:c.kind,id:c.id,wait:c.wait,cargo:c.cargo,packed:c.packed.slice(),bought:c.bought,paid:c.paid,gold:state.emberTrade?.gold,purse:atelier.purse,bag:[state.vegetables,state.rawMeat,state.fish],stash:{...s.container},ages:structuredClone(s.book.bins),cargoAges:structuredClone(t.book.bins),x:a.x,y:a.y,dry:grandStand(a.x,a.y),guest:d?{x:d.x,y:d.y}:null,distance:d?dist(a,d):null,clear:d?grandMindClear(a,d):false,job:grandparents.runtime.nanny.task?.kind||null,resource:grandparents.runtime.nanny.task?.resource||null,saleEligible:!!nannyTradeJob(a),selection:nannyTradeJob(a,true)?.resource||null,nannyMemory:structuredClone(m.memory),dwarfMemory:structuredClone(dm?.memory||[]),relations:{nanny:structuredClone(m.relationships),dwarf:structuredClone(dm?.relationships||{})}};},
 reputation(){const d=emberCrew.people[state.emberCampVisit.id],subject=dwarfMindId(d),k=residentBook.actors.kev,m=residentBook.actors.amy;return {subject,kev:structuredClone(k.memory.filter(e=>e.tag==='reserveRespectWitness')),amy:structuredClone(m.memory.filter(e=>e.tag==='reserveRespectWitness')),kevTrust:k.relationships[subject]??50,amyTrust:m.relationships[subject]??50,sourceTrust:m.relationships.kev??50,dist:dist(amyActor,grandBook.actors.kev),witnessOutside:grandMindOutside('kev',grandBook.actors.kev),witnessDistance:dist(grandBook.actors.kev,d),trace:structuredClone(witnessTrace)};},
 reputationExchange(near,credible){
  const kev=grandBook.actors.kev,m=residentBook.actors.amy;
  if(near){const p=[[0,50],[50,0],[-50,0],[0,-50]].map(([x,y])=>({x:kev.x+x,y:kev.y+y})).find(p=>amyCanStand(p.x,p.y)&&grandMindClear(p,kev)&&!campDanger(p.x,p.y));if(!p)throw Error('No dry conversation position');Object.assign(amyActor,p,{ready:true,room:null,resting:false});}
  // Synthetic prior relationship only; the observed fact, score and local sharing are native.
  if(credible)m.relationships.kev=53;else delete m.relationships.kev;
  const before=this.reputation(),ok=amyMindExchange(amyActor,{id:'kev',a:kev});return {before,ok,after:this.reputation()};
 },
 save(){save();}
};
`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,profile] of [[390,844,'dave'],[1024,768,'mixed']]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response:res,body:s.replace(mark,probe+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.reserveQA,{}, {timeout:120000});
  const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
  const seed=await p.evaluate(m=>reserveQA.setup(m),profile);assert.equal(seed.kind,'visiting');assert.equal(seed.saleEligible,false);assert.equal(seed.selection,'reserve');assert.ok(seed.dry&&seed.distance>70&&seed.distance<420);console.log('FIXTURE',width,profile,JSON.stringify(seed));
  let trace=[],last=seed,walk=0,start=Date.now(),done=null,seen=false;
  while(Date.now()-start<30000){let q=await p.evaluate(()=>reserveQA.read());trace.push(q);const stride=Math.hypot(q.x-last.x,q.y-last.y);walk+=stride;assert.ok(stride<50,'no teleport');last=q;seen||=q.job==='trade'&&q.resource==='reserve';if(q.nannyMemory.some(m=>m.tag==='campReserveProtected')&&q.dwarfMemory.some(m=>m.tag==='campReserveRespected')){done=q;break;}await p.waitForTimeout(100);}
  if(process.env.PROOF_DIR)fs.writeFileSync(process.env.PROOF_DIR+'/'+width+'-positive.json',JSON.stringify({seed,trace,walk,done}));
  assert.ok(done&&seen&&walk>60,'physical autonomous reserve meeting');
  const a=done.nannyMemory.find(m=>m.tag==='campReserveProtected'),d=done.dwarfMemory.find(m=>m.tag==='campReserveRespected'),share=done.dwarfMemory.find(m=>m.tag==='campReserveProtected');
  assert.equal(a.via,'firsthand');assert.equal(a.author,'nanny');assert.equal(d.via,'firsthand');assert.ok(Math.hypot(a.location.x-d.location.x,a.location.y-d.location.y)<=66);
  assert.equal(share?.via,'conversation');assert.equal(share?.author,'nanny');assert.equal(share?.source,'nanny');
  assert.equal(done.relations.nanny[d.author],51);assert.equal(done.relations.dwarf.nanny,53);
  for(const key of ['cargo','paid','bought','gold','purse','bag','stash','ages','cargoAges'])assert.deepEqual(done[key],seed[key],key+' unchanged');
  assert.equal(done.selection,null,'same visitor cooldown');assert.equal(done.kind,'visiting');
  const witness=await p.evaluate(()=>reserveQA.reputation());console.log('WITNESS DEBUG',JSON.stringify(witness));assert.equal(witness.kev.length,1);assert.equal(witness.kev[0].subject,witness.subject);assert.equal(witness.kev[0].via,'firsthand');assert.equal(witness.kev[0].author,'kev');assert.equal(witness.kevTrust,54);assert.equal(witness.amy.length,0);assert.equal(witness.amyTrust,50);assert.ok(witness.witnessOutside&&witness.witnessDistance<=105&&witness.dist>95);
  const remote=await p.evaluate(()=>reserveQA.reputationExchange(false,true));assert.equal(remote.ok,false);assert.equal(remote.after.amy.length,0);
  const neutral=await p.evaluate(()=>reserveQA.reputationExchange(true,false));assert.equal(neutral.after.amy.length,0);assert.equal(neutral.after.amyTrust,50);
  const credible=await p.evaluate(()=>reserveQA.reputationExchange(true,true));assert.ok(credible.ok);assert.equal(credible.after.amy.length,1);assert.equal(credible.after.amyTrust,52);assert.equal(credible.after.amy[0].via,'conversation');assert.equal(credible.after.amy[0].source,'kev');assert.equal(credible.after.amy[0].subject,witness.subject);
  const again=await p.evaluate(()=>reserveQA.reputationExchange(true,true));assert.equal(again.after.amy.length,1);assert.equal(again.after.amyTrust,52);
  console.log('LOCAL REPUTATION',width,JSON.stringify({witness,remote,neutral,credible,again}));

  if(process.env.PROOF_DIR)await p.screenshot({path:process.env.PROOF_DIR+'/'+width+'-reserve.png'});await p.evaluate(()=>reserveQA.save());await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.reserveQA,{}, {timeout:120000});
  const restored=await p.evaluate(()=>reserveQA.read());assert.ok(restored.nannyMemory.some(m=>m.tag==='campReserveProtected')&&restored.dwarfMemory.some(m=>m.tag==='campReserveRespected'));
  for(const key of ['cargo','paid','bought','gold','purse','bag','stash'])assert.deepEqual(restored[key],done[key],key+' restored');
  assert.equal(restored.selection,null);const rep=await p.evaluate(()=>reserveQA.reputation());assert.equal(rep.kevTrust,54);assert.equal(rep.amyTrust,52);assert.equal(rep.amy[0].source,'kev');assert.equal(rep.amy[0].subject,rep.subject);assert.deepEqual(errors,[]);console.log('PASS',width,'actual reserve negotiation',walk,'reach',Math.hypot(a.location.x-d.location.x,a.location.y-d.location.y),'neutral stock/coin, memory and trust',done.relations);await p.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
