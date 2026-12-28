'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8877/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const probe=`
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
   cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;Object.assign(cam,a);setCameraZoom(1);
   return this.read();
 },
 read(){idleTime=0;const c=state.emberCampVisit,d=emberCrew.people[c.id],a=grandBook.actors.nanny,s=auxPantry('nannyStash'),t=auxPantry('emberPaidCargo'),m=residentBook.actors.nanny,dm=d?dwarfMind(d):null;return {time:state.residentClock,day:state.daytime,kind:c.kind,id:c.id,wait:c.wait,cargo:c.cargo,packed:c.packed.slice(),bought:c.bought,paid:c.paid,gold:state.emberTrade?.gold,purse:atelier.purse,bag:[state.vegetables,state.rawMeat,state.fish],stash:{...s.container},ages:structuredClone(s.book.bins),cargoAges:structuredClone(t.book.bins),x:a.x,y:a.y,dry:grandStand(a.x,a.y),guest:d?{x:d.x,y:d.y}:null,distance:d?dist(a,d):null,clear:d?grandMindClear(a,d):false,job:grandparents.runtime.nanny.task?.kind||null,resource:grandparents.runtime.nanny.task?.resource||null,saleEligible:!!nannyTradeJob(a),selection:nannyTradeJob(a,true)?.resource||null,nannyMemory:structuredClone(m.memory),dwarfMemory:structuredClone(dm?.memory||[]),relations:{nanny:structuredClone(m.relationships),dwarf:structuredClone(dm?.relationships||{})}};},
 save(){save();}
};
`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,profile] of [[390,844,'dave'],[1024,768,'mixed']]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response:res,body:s.replace(mark,probe+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.reserveQA,{}, {timeout:65000});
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
  if(process.env.PROOF_DIR)await p.screenshot({path:process.env.PROOF_DIR+'/'+width+'-reserve.png'});await p.evaluate(()=>reserveQA.save());await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.reserveQA,{}, {timeout:65000});
  const restored=await p.evaluate(()=>reserveQA.read());assert.ok(restored.nannyMemory.some(m=>m.tag==='campReserveProtected')&&restored.dwarfMemory.some(m=>m.tag==='campReserveRespected'));
  for(const key of ['cargo','paid','bought','gold','purse','bag','stash'])assert.deepEqual(restored[key],done[key],key+' restored');
  assert.equal(restored.selection,null);assert.deepEqual(errors,[]);console.log('PASS',width,'actual reserve negotiation',walk,'reach',Math.hypot(a.location.x-d.location.x,a.location.y-d.location.y),'neutral stock/coin, memory and trust',done.relations);await p.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
