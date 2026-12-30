'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const contextHandoff=process.argv.includes('--context-handoff');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8794/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(body.split(mark).length,2);
   await r.fulfill({response,body:body.replace(mark,`
    const persistedRide=state.familyRaftRides?JSON.parse(JSON.stringify(state.familyRaftRides)):null;
    window.shareQA={
     fixture(kind,actor,select,dir,tip=false){
      pageSuspended=true;state.campClearingDone=true;state.raftBuilt=true;state.autonomy=false;
      if(kind==='main'){state.raftBerth=dir||'shore';state.raftDock=null;}
      else{brianVoyageState().port=dir||'camp';brianVoyageState().phase='moored';}
      const p=sharedRaftPorts(kind),who=sharedRaftActor(actor),other=sharedRaftActor(select);
      if(!p)return {ports:null,raftEnds:raftEnds()};
      if(actor==='brian')who.inside=false;
      const position=tip?p.waterA:p.a;
      Object.assign(who,{x:position.x,y:position.y,ready:true,napping:false,room:null});
      Object.assign(other,{x:position.x,y:position.y,ready:true,napping:false,room:null});
      if(actor==='inca')incaMindRestored=true;
      controlledSibling=select;cameraDetached=true;cam.x=p.a.x;cam.y=p.a.y-32;draw();
      return {ports:p,available:sharedRaftEligible(actor,p,other),prompt:sharedRaftAction()};
     },
     legacy(walk=false){
      pageSuspended=true;
      const a=raftEnds().a;
      if(walk)raftWalkBoard(-1,0);
      const before=state.raftAfloat;
      if(before)raftMove(50,-1,0);
      return {before,able:!!state.raftAfloat,x:state.x,at:a.x,reserved:!!sharedRaftRide('main')};
     },
     clearLegacy(){state.raftAfloat=false;},
     malformed(){
      const a=raftEnds().a,types=['brian','inca'],dock=brianVoyageState().port;
      incaMind().position={x:a.x-160,y:a.y,room:null};
      state.familyRaftRides={main:{who:'inca',from:'shore',progress:'impossible'},brian:null,other:{who:'niko'}};
      const savedAt={...state.nicoPosition};
      sharedRaftsHydrated=false;tickSharedRafts(0);
      return {keys:Object.keys(state.familyRaftRides),dockNoChange:dock===brianVoyageState().port,
       incaDry:autoStand(incaActor.x,incaActor.y),nikoUnmoved:JSON.stringify(savedAt)===JSON.stringify({...state.nicoPosition})};
     },
     guest(){
      pageSuspended=true;const v=sharedRaftVisit('amy');
      if(!v)return null;
      tickSharedRaftVisit('amy',0);const visitor={x:amyActor.x,y:amyActor.y};
      state.residentClock=v.until+1;tickSharedRaftVisit('amy',0);
      return {visitor,valid:dist(visitor,v)<96,phase:sharedRaftRide('brian')?.phase,who:sharedRaftRide('brian')?.who};
     },
     get(kind){const q=sharedRaftRide(kind),p=sharedRaftPorts(kind);return {q:q?{...q}:null,from:p?.from,persistedRide};},
     handoff(kind){const q=sharedRaftRide(kind);return {who:controlledSibling,raftAfloat:state.raftAfloat,ride:q?structuredClone(q):null,berth:state.raftBerth,haigen:{x:state.x,y:state.y},inca:{x:incaActor.x,y:incaActor.y},cam:{x:cam.x,y:cam.y},detached:cameraDetached,held:Object.keys(keys).filter(k=>keys[k]),readyInca:incaActor.ready};},
     ticks(kind,actor,to){
      pageSuspended=true;const a=sharedRaftActor(actor);
      let dx=a.x,dy=a.y,max=0,water=0,arrived=false,phases=[];
      const other=kind==='main'?'brian':'main',original=other==='brian'?brianVoyageState().port:state.raftBerth;
      for(let i=0;i<1500;i++){
       const q=sharedRaftRide(kind);
       if(!q){arrived=true;break;}
       if(q.phase==='afloat'&&q.progress>.4&&to==='midway')break;
       const before=q.phase;tickSharedRafts(50);
       if(q.phase!==before)phases.push(q.phase);
       const step=Math.hypot(a.x-dx,a.y-dy);
       max=Math.max(max,step);if(before==='afloat')water+=step;
       dx=a.x;dy=a.y;
      }
      const p=sharedRaftPorts(kind);
      return {arrived,phases,max,water,pos:{x:a.x,y:a.y},dry:autoStand(a.x,a.y),from:p?.from,
       player:{x:state.x,y:state.y},q:sharedRaftRide(kind),otherSame:original===(other==='brian'?brianVoyageState().port:state.raftBerth),save:save()};
     },
     dogAtMid(){
      const b=sharedRaftRide('brian');if(b?.who!=='brian'||b.phase!=='afloat')return null;
      tickJager(50);let paints=0,paint=drawJagerRaft;
      try{drawJagerRaft=function(){paints++;return paint();};cam.x=b.x;cam.y=b.y;draw();}
      finally{drawJagerRaft=paint;}
      return {companion:jagerAfloat(),water:jager.water,paints,bond:state.jager?.phase};
     },
     dogOnLand(){tickJager(50);return {dry:jagerLand(jager.x,jager.y),range:dist(jager,brianActor),phase:state.jager?.phase,water:jager.water};},
     startDog(){const a=sharedRaftActor('brian');state.jager={version:1,phase:'bonded',x:a.x+30,y:a.y+15};Object.assign(jager,{x:a.x+30,y:a.y+15,ready:true,indoors:false,water:false});},
     steal(kind){
      const old=sharedRaftRide(kind);
      const was=old?.who,manual=kind==='main'?raftWalkBoard(0,1):startBrianVoyage('camp');
      return {was,normalBlocked:!manual,guestBlocked:!sharedRaftBegin(kind,'haigen'),rider:sharedRaftRide(kind)?.who,originalStill:was===sharedRaftRide(kind)?.who};
     }
    };
   `+mark)});
  });
  const ready=async()=>{await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.shareQA,null,{timeout:65000});
   // Real pointer input needs the loading veil to have faded before the fixture pauses simulation.
   await page.waitForFunction(()=>{const opening=document.getElementById('woodlandOpening');return !opening||opening.hidden||getComputedStyle(opening).pointerEvents==='none';},undefined,{timeout:60000});};
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const f=await page.evaluate(()=>shareQA.fixture('main','inca','inca'));assert.equal(f.available,true,JSON.stringify(f));assert.equal(f.prompt,'Rafts');
  await page.locator('#interactBtn').tap();
  await page.locator('[data-raft-boat="main"][data-raft-who="inca"]').tap();
  const mid=await page.evaluate(()=>shareQA.ticks('main','inca','midway'));
  assert.equal(mid.q.phase,'afloat',JSON.stringify(mid));assert.ok(mid.water>300&&mid.max<=8.51);
  assert.equal(mid.save,true);assert.equal(mid.otherSame,true);
  if(contextHandoff){const read=()=>page.evaluate(()=>shareQA.handoff('main')),pick=who=>page.getByRole('button',{name:'Control '+(who==='inca'?'Inca':'Haigen'),exact:true}).tap({timeout:30000});const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),before=await read();assert.equal(before.who,'inca');assert.equal(before.ride.who,'inca');assert.equal(before.ride.phase,'afloat');await pick('haigen');const other=await read();assert.equal(other.who,'haigen');assert.deepEqual(other.ride,before.ride);assert.equal(other.detached,false);assert.ok(distance(other.cam,other.haigen)<180);assert.deepEqual(other.held,[]);await pick('inca');const back=await read();assert.equal(back.who,'inca');assert.deepEqual(back.ride,before.ride);assert.ok(distance(back.cam,back.inca)<180);assert.equal(back.detached,false);assert.deepEqual(back.held,[]);
   const arrived=await page.evaluate(()=>shareQA.ticks('main','inca','end'));assert.ok(arrived.arrived&&arrived.dry&&arrived.water>300&&arrived.max<=8.51);assert.equal(arrived.from,'island');
   await page.evaluate(()=>shareQA.fixture('main','haigen','haigen'));await page.locator('#interactBtn').tap();await page.locator('#sharedRaftManual').tap();const steer=await page.evaluate(()=>shareQA.legacy());assert.ok(steer.before&&steer.able&&!steer.reserved);const manual=await read();assert.ok(manual.raftAfloat&&manual.readyInca);await pick('inca');const refused=await read();assert.equal(refused.who,'haigen');assert.equal(refused.raftAfloat,true);assert.deepEqual(refused.ride,manual.ride);assert.equal(refused.berth,manual.berth);assert.equal(refused.detached,manual.detached);assert.ok(distance(refused.cam,manual.cam)<8);assert.ok(distance(refused.haigen,manual.haigen)<8);assert.deepEqual(errors,[]);console.log('PASS actual shared raft custody and manual afloat refusal',width,height,JSON.stringify({before,other,back,arrived,manual,refused}));await page.close();continue;
  }
  const stole=await page.evaluate(()=>shareQA.steal('main'));
  assert.deepEqual(stole,{was:'inca',normalBlocked:true,guestBlocked:true,rider:'inca',originalStill:true});
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const reload=await page.evaluate(()=>shareQA.get('main'));assert.deepEqual(reload.persistedRide.main,mid.q);
  const island=await page.evaluate(()=>shareQA.ticks('main','inca','end'));
  assert.equal(island.from,'island',JSON.stringify(island));assert.equal(island.arrived,true);assert.equal(island.dry,true);
  const other=await page.evaluate(()=>shareQA.fixture('brian','amy','haigen','camp'));
  assert.equal(other.available,true,JSON.stringify(other));assert.equal(other.prompt,'Rafts');
  await page.locator('#interactBtn').tap();
  await page.locator('[data-raft-boat="brian"][data-raft-who="amy"]').tap();
  const prior=await page.evaluate(()=>shareQA.steal('brian'));assert.deepEqual(prior,{was:'amy',normalBlocked:true,guestBlocked:true,rider:'amy',originalStill:true});
  const home=await page.evaluate(()=>shareQA.ticks('brian','amy','end'));
  assert.equal(home.from,'home',JSON.stringify(home));assert.ok(home.arrived&&home.water>2990&&home.max<=8.51);
  assert.equal(home.dry,true);assert.equal(home.otherSame,true);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const guest=await page.evaluate(()=>shareQA.guest());
  assert.ok(guest?.valid,JSON.stringify(guest));assert.equal(guest?.phase,'approach');assert.equal(guest?.who,'amy');
  const camp=await page.evaluate(()=>shareQA.ticks('brian','amy','end'));
  assert.equal(camp.from,'camp');assert.equal(camp.arrived,true);assert.ok(camp.water>2990&&camp.dry);
  await page.evaluate(()=>shareQA.fixture('main','haigen','haigen'));
  await page.locator('#interactBtn').tap();
  await page.locator('#sharedRaftManual').tap();
  const steer=await page.evaluate(()=>shareQA.legacy());
  assert.ok(steer.before&&steer.able&&steer.x<steer.at&&!steer.reserved);
  await page.evaluate(()=>{shareQA.clearLegacy();return shareQA.fixture('main','haigen','haigen');});
  const walk=await page.evaluate(()=>shareQA.legacy(true));
  assert.ok(walk.before&&walk.able&&walk.x<walk.at&&!walk.reserved);
  await page.evaluate(()=>shareQA.clearLegacy());
  assert.deepEqual(await page.evaluate(()=>shareQA.malformed()),{keys:[],dockNoChange:true,incaDry:true,nikoUnmoved:true});
  const tip=await page.evaluate(()=>{const x=shareQA.fixture('brian','brian','haigen','home',true);shareQA.startDog();return x;});
  assert.ok(tip.available);assert.equal(tip.prompt,'Rafts');
  await page.locator('#interactBtn').tap();
  await page.locator('[data-raft-boat="brian"][data-raft-who="brian"]').tap();
  const dogTrip=await page.evaluate(()=>shareQA.ticks('brian','brian','midway'));assert.equal(dogTrip.q.phase,'afloat');assert.ok(dogTrip.water>1000&&dogTrip.max<=8.51&&dogTrip.otherSame);assert.equal(dogTrip.q.deck,1);
  assert.deepEqual(await page.evaluate(()=>shareQA.dogAtMid()),{companion:true,water:true,paints:1,bond:'bonded'});
  assert.equal((await page.evaluate(()=>shareQA.ticks('brian','brian','end'))).arrived,true);
  const dogLand=await page.evaluate(()=>shareQA.dogOnLand());assert.ok(dogLand.dry&&!dogLand.water&&dogLand.range<95&&dogLand.phase==='bonded',JSON.stringify(dogLand));
  assert.deepEqual(errors,[]);console.log(JSON.stringify({width,height,incaIsland:island.pos,amyLodge:home.pos,amyWater:Math.round(home.water)}));
  await page.close();
 }}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
