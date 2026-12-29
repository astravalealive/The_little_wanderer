/* Original southern river; disposable localhost browser, never a player save. */
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const gameURL=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(gameURL.hostname,'127.0.0.1');gameURL.searchParams.set('coords','1');
const src=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8'),marker='requestAnimationFrame(frame);/* Clean Slate';
const hooks=`window.__riverMigration=southernRiverStatus;
// Snapshot the real deserialized route books synchronously at the end of
// engine initialization, immediately before its first animation frame. This
// observes the actual reload without pausing the world or suppressing normal
// startup. Independent characters may legitimately learn new cells afterward.
const captureRiverRouteReload=sessionStorage.getItem('riverRouteMemoryReload')==='1';
window.__riverWalk={
 stage(who,i,off=false){
  releaseMovement();state.autonomy=false;state.resting=false;state.health=100;state.energy=100;state.hunger=100;state.daytime=42;close();
  const b=southernRiver.bridges[i],q=off?southernRiver.centreAt(b.y+160):b;
  const a=who==='inca'?incaActor:state;
  const p={x:q.x-q.ux*((off?q.w+30:b.half)+13),y:q.y-q.uy*((off?q.w+30:b.half)+13)};
  Object.assign(a,p,{ready:true,room:null,resting:false,nightRest:false,napping:false,route:null});controlledSibling=who;autoResetNav();
  if(who==='inca'){incaMindRestored=true;incaMind().position={...p,room:null};Object.assign(incaMind().needs,{energy:100,hunger:100,health:100});}
  focusGameSiblingCamera(a);pageSuspended=false;return {b:q,p};
 },
 read(who,q){const a=who==='inca'?incaActor:state;return {x:a.x,y:a.y,along:(a.x-q.x)*q.ux+(a.y-q.y)*q.uy,across:-(a.x-q.x)*q.uy+(a.y-q.y)*q.ux,wet:southernRiver.depth(a.x,a.y),deck:southernRiver.onBridge(a.x,a.y)};},
 view(y){const q=southernRiver.centreAt(y);pageSuspended=true;setCameraZoom(.65);cam.x=q.x;cam.y=q.y;cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();draw();},
 autoRoutes(){
  pageSuspended=true;state.autonomy=false;state.daytime=42;
  const rows=[];
  for(const [i,b] of southernRiver.bridges.entries())for(const side of [-1,1])for(const bend of [-45,-20,0,20,45])for(const d of [45,85,130,200]){
   const point=(sign,extra,offset)=>({x:b.x+sign*b.ux*(b.half+extra)-b.uy*offset,y:b.y+sign*b.uy*(b.half+extra)+b.ux*offset});
   const a=point(side,d,bend),z=point(-side,d,-bend),entry=point(side,18,0),exit=point(-side,18,0);
   const line=(p,q)=>{const n=Math.max(1,Math.ceil(dist(p,q)/8));return Array.from({length:n},(_,k)=>({x:p.x+(q.x-p.x)*(k+1)/n,y:p.y+(q.y-p.y)*(k+1)/n})).every(v=>autoStand(v.x,v.y));};
   if(!autoStand(a.x,a.y)||!autoStand(z.x,z.y)||!line(a,entry)||!line(entry,exit)||!line(exit,z))continue;
   awakeningRoutes.clear();const path=awakeningRoute(z,8,{...a,residentRouteKey:'river-audit-'+i}),end=path.at(-1)||a;
   const valid=path.every((p,k)=>line(k?path[k-1]:a,p));
   const hazard=southernBridgeRoute(a,z,8,autoStand,{weight:()=>1});
   const obstruction=southernBridgeRoute(a,z,8,(x,y)=>autoStand(x,y)&&Math.hypot(x-b.x,y-b.y)>14,null);
   rows.push({i,side,bend,d,a,z,pathCount:path.length,reaches:dist(end,z)<=8.01,valid,hazard:!!hazard,obstruction:!!obstruction});
  }
  const edges=[];
  for(const i of [0,1]){
   const q=rows.find(v=>v.i===i),b=southernRiver.bridges[i];
   const center={x:b.x,y:b.y},exit=southernBridgeRoute(center,q.z,8,autoStand,null),
    enter=southernBridgeRoute(q.a,center,8,autoStand,null),
    same=southernBridgeRoute(q.a,{x:q.a.x+b.ux*3,y:q.a.y+b.uy*3},1,autoStand,null),
    far=southernBridgeRoute(q.a,{x:1540,y:1406},8,autoStand,null);
   edges.push({i,exit:!!exit&&dist(exit.at(-1),q.z)<=8.01,enter:!!enter&&dist(enter.at(-1),center)<=8.01,same:!!same,far:!!far});
  }
  return {rows,edges};
 },
 resourceSightings(who){
  pageSuspended=true;releaseMovement();close();state.autonomy=false;state.resting=false;state.daytime=42;
  const a=who==='inca'?incaActor:state,peer=who==='inca'?'haigen':'inca';
  const old={x:a.x,y:a.y,dir:a.dir},oldFacing=playerMotion.dir,oldBook=structuredClone(state.resourceSightings||{}),harvestBefore=JSON.stringify(state.fieldKnowledge||{}),oldClock=state.residentClock;
  Object.assign(a,{ready:true,room:null,napping:false});controlledSibling=who;
  let bush=null;
  for(const o of objects){
   if(o.type!=='bush'||!teamSceneryOK(o)||!berryReady(o))continue;
   for(const [dx,dy,dir] of [[0,36,'up'],[36,0,'left'],[0,-36,'down'],[-36,0,'right']]){
    const x=o.x+dx,y=o.y+dy;if(!autoStand(x,y))continue;
    Object.assign(a,{x,y,dir});if(who==='haigen')playerMotion.dir=dir;
    if(!siblingSenseOutside(who))continue;
    const sight=woodlandSightFrom(a);
    if(!sight.scenery.includes(o)||!sight.sees(o))continue;
    const near=sight.scenery.filter(v=>haigenForageKinds[v.type]&&teamSceneryOK(v)&&flowerHasHabitat(v)&&sight.sees(v)).sort((u,v)=>dist(a,u)-dist(a,v)).slice(0,3);
    if(near.includes(o)){bush=o;break;}
   }
   if(bush)break;
  }
  if(!bush)throw Error('No genuine visible berry source found');
  const spot={x:a.x,y:a.y},peerBefore=JSON.stringify(resourceSightingBook(peer)),id=bush.id,oldAt=state.harvestedAt[id],hadAt=Object.hasOwn(state.harvestedAt,id);
  const own=()=>resourceSightingBook(who).find(e=>e?.key===resourceSightingKey(bush));
  let savedObservation=null;
  const tick=()=>{state.residentClock+=2100;return observeSiblingResources(who);};
  try{
   tick();const first=structuredClone(own());if(first?.status!=='productive')throw Error('Actual visible ripe bush not remembered');
   state.harvestedAt[id]=Date.now();
   if(berryReady(bush))throw Error('Fixture did not deplete real bush');
   // Departure: the resource must be outside real sight, not mocked invisible.
   Object.assign(a,{x:spot.x+1200,y:spot.y+1200});tick();
   const unseen=own()?.status;
   Object.assign(a,spot);tick();const depleted=own()?.status,deadBias=resourceSightingBias(who,bush);
   delete state.harvestedAt[id];tick();const regrown=own()?.status,readyBias=resourceSightingBias(who,bush);
   savedObservation=structuredClone(state.resourceSightings);
   return {id,spot,first,unseen,depleted,regrown,deadBias,readyBias,peerUnchanged:JSON.stringify(resourceSightingBook(peer))===peerBefore,harvestUnchanged:JSON.stringify(state.fieldKnowledge||{})===harvestBefore};
  }finally{
   if(hadAt)state.harvestedAt[id]=oldAt;else delete state.harvestedAt[id];
   state.resourceSightings=savedObservation||oldBook;state.residentClock=oldClock;resourceSightingScanAt[who]=-Infinity;
   Object.assign(a,old);playerMotion.dir=oldFacing;
  }
 },
 sightingsSnapshot(){return structuredClone(state.resourceSightings||{});},
 routeMemory(who){const mine=who==='inca'?incaMind():haigenMind,other=who==='inca'?haigenMind:incaMind();return {mine:structuredClone(mine.routeMemory||{}),other:structuredClone(other.routeMemory||{})};},
 clearRouteMemory(){haigenMind.routeMemory={};incaMind().routeMemory={};learnedJourney=null;incaActor.journeyCells=null;incaActor.routeJourney=null;},
 freezeMemory(who){pageSuspended=true;state.autonomy=false;sessionStorage.setItem('riverRouteMemoryReload','1');if(!save())throw Error('Could not persist fixture route memory');return this.routeMemory(who);},
 autoCross(who,i,rows,interrupt=false){
  const b=southernRiver.bridges[i],q=rows.find(q=>q.i===i&&q.side===(i===0?-1:1)&&q.d===45&&q.bend===0)||rows.find(q=>q.i===i);
  if(!q)throw Error('No genuine collision-checked river route');
  pageSuspended=true;releaseMovement();close();state.autonomy=who==='haigen';state.resting=false;state.health=state.energy=state.hunger=100;state.daytime=42;
  const a=who==='inca'?incaActor:state;Object.assign(a,q.a,{ready:true,room:null,resting:false,nightRest:false,napping:false,route:null,routeKey:null,retry:0});controlledSibling=who;
  if(who==='inca'){incaMindRestored=true;incaMind().position={...q.a,room:null};Object.assign(incaMind().needs,{energy:100,hunger:100,health:100});incaBlockedGoals.clear();incaRouteAvoid.clear();}
  else{blockedAutoGoals.clear();autoRouteRetryAt=0;loopAvoid.clear();}
  awakeningRoutes.clear();autoResetNav();learnedJourney=null;incaActor.journeyCells=null;incaActor.routeJourney=null;const trace=[],before={...q.a},cells=new Set();let done=false;
  for(let k=0;k<500;k++){
   time+=40;const old={x:a.x,y:a.y};
   done=who==='inca'?incaWalkTo(q.z,40,8,true):autoTravel(q.z,40,8,.14);
   const row={x:a.x,y:a.y,step:dist(old,a),wet:southernRiver.depth(a.x,a.y),deck:southernRiver.onBridge(a.x,a.y),stand:who==='inca'?incaLand(a.x,a.y):autoStand(a.x,a.y)};trace.push(row);
   if(row.step>.001)for(const v of [old,a])cells.add(Math.round(v.x/56)+','+Math.round(v.y/56));
   if(interrupt&&trace.length>=5){
    if(!trace.some(v=>v.step>.001))throw Error('Interrupted route never walked');
    // Disposable test relocation must never turn the unfinished physical
    // segment into successful route knowledge, even if the destination matches.
    Object.assign(a,q.z);done=who==='inca'?incaWalkTo(q.z,0,8,true):autoTravel(q.z,0,8,.14);
    break;
   }
   if(done)break;
  }
  focusGameSiblingCamera(a);cam.x=b.x;cam.y=b.y-40;setCameraZoom(.75);cameraDetached=true;cameraLastPanAt=performance.now();draw();
  return {done,before,target:q.z,last:trace.at(-1),trace,arrival:dist(a,q.z),cells:[...cells].sort(),memory:this.routeMemory(who)};
 },
 temporaryBlock(who,i,rows){
  const q=rows.find(q=>q.i===i&&q.side===(i===0?-1:1)&&q.d===45&&q.bend===0)||rows.find(q=>q.i===i);if(!q)throw Error('Missing genuine route');
  pageSuspended=true;releaseMovement();close();state.autonomy=who==='haigen';state.resting=false;state.health=state.energy=state.hunger=100;state.daytime=42;
  const a=who==='inca'?incaActor:state,other=who==='inca'?state:incaActor,stand=who==='inca'?incaLand:autoStand;
  Object.assign(a,q.a,{ready:true,room:null,resting:false,nightRest:false,napping:false,route:null,routeKey:null,retry:0,navSamples:[],navFailures:0,routePlanFailures:0,navSampleAt:0});controlledSibling=who;
  if(who==='inca'){incaMindRestored=true;incaMind().position={...q.a,room:null};Object.assign(incaMind().needs,{energy:100,hunger:100,health:100});incaBlockedGoals.clear();incaRouteAvoid.clear();}
  else{blockedAutoGoals.clear();autoRouteRetryAt=0;loopAvoid.clear();}
  awakeningRoutes.clear();autoResetNav();learnedJourney=null;incaActor.journeyCells=null;incaActor.routeJourney=null;
  const R=window.HaigenRouteRecovery,otherBefore=R.inspect(other),ownBefore=this.routeMemory(who),step=()=>{time+=40;const old={x:a.x,y:a.y};const done=who==='inca'?incaWalkTo(q.z,40,8,true):autoTravel(q.z,40,8,.14);return {done,step:dist(old,a),stand:stand(a.x,a.y),x:a.x,y:a.y};};
  let first=null,waypoint=null;
  // Wait only until a genuine persistent route and enough dry forward space.
  for(let k=0;k<20;k++){first=step();waypoint=who==='inca'?a.route?.[0]:awakeningPath[0];if(waypoint&&dist(a,waypoint)>25)break;}
  if(!waypoint||dist(a,waypoint)<=20||!first.stand)throw Error('No viable forward segment for real obstacle');
  const d=dist(a,waypoint),ux=(waypoint.x-a.x)/d,uy=(waypoint.y-a.y)/d,rock={id:900001+i,x:0,y:0,type:'rock',size:.20};
  // Put the production rock footprint just beyond the current sole, yet
  // inside the very next intended step. This guarantees a real blocked
  // component (including an axis-separated slide), not a path it can bypass.
  const ahead=(solidRadius(rock)+10+1.15)/Math.hypot(ux,uy*.92);
  Object.assign(rock,{x:a.x+ux*ahead,y:a.y+uy*ahead});
  const bucket=Math.floor(rock.x/solidCellSize)+','+Math.floor(rock.y/solidCellSize),previous=solidCells.get(bucket);
  // Insert a disposable row directly into the actual production collision
  // index, with the same rock footprint used by real scenery. Never save it.
  if(!stand(rock.x,rock.y))throw Error('Blocker location already impassable');
  solidCells.set(bucket,[...(previous||[]),rock]);
  const blockedTrace=[];let observed=null,activeBlocked=false;const nearRock=p=>Math.hypot(p.x-rock.x,(p.y-rock.y)*.92)<solidRadius(rock)+10;
  try{
   if(stand(rock.x,rock.y)||!stand(a.x,a.y))throw Error('Temporary solid does not block the future step safely');
   for(let k=0;k<60;k++){const row=step();blockedTrace.push(row);if(!row.stand)throw Error('Crossed actual temporary solid');const cells=R.inspect(a).cells.filter(([key,p])=>nearRock(p)&&!stand(p.x,p.y));if(cells.length){observed=cells;break;}if(row.done)break;}
   if(!observed)throw Error('Actual blocked step did not record firsthand evidence '+JSON.stringify({who,rock,trace:blockedTrace.slice(0,15),last:blockedTrace.at(-1),route:who==='inca'?a.route:awakeningPath,cells:R.inspect(a).cells}));
   activeBlocked=observed.some(([k,p])=>!stand(p.x,p.y));if(!activeBlocked)throw Error('False blocker report');
   if(JSON.stringify(this.routeMemory(who))!==JSON.stringify(ownBefore))throw Error('Blocked journey learned before completion');
  }finally{if(previous)solidCells.set(bucket,previous);else solidCells.delete(bucket);}
  if(!stand(rock.x,rock.y))throw Error('Temporary rock removal did not restore real collision');
  let done=false,walked=0,allSafe=true,clearedAt=null;
  for(let k=0;k<750;k++){const r=step();done=r.done;walked+=r.step;allSafe=allSafe&&r.stand;if(clearedAt===null&&!R.inspect(a).cells.some(([key,p])=>nearRock(p)))clearedAt=k;if(done)break;}
  return {blockedTrace,activeBlocked,observed:observed.length,clearedAt,done,walked,allSafe,arrival:dist(a,q.z),otherUnchanged:JSON.stringify(R.inspect(other))===JSON.stringify(otherBefore)};
 },
 map(){pageSuspended=true;showMap();}
};
if(captureRiverRouteReload){
 window.__riverReloadMemory={haigen:window.__riverWalk.routeMemory('haigen'),inca:window.__riverWalk.routeMemory('inca')};
 window.__riverReloadSightings=window.__riverWalk.sightingsSnapshot();
 sessionStorage.removeItem('riverRouteMemoryReload');
}`;
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [i,who,width,height] of [[0,'haigen',390,844],[1,'inca',1024,768]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',r=>r.fulfill({body:src.replace(marker,hooks+'\n'+marker),contentType:'application/javascript'}));
 await p.goto(gameURL.href,{waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__riverWalk,undefined,{timeout:85000});await p.locator('#woodlandOpening').waitFor({state:'hidden',timeout:60000});
 assert(await p.evaluate(()=>window.__riverMigration.ok));
 const sightings=await p.evaluate(who=>window.__riverWalk.resourceSightings(who),who);
 assert.equal(sightings.first.status,'productive');assert.equal(sightings.unseen,'productive');
 assert.equal(sightings.depleted,'depleted');assert.equal(sightings.regrown,'productive');
 assert.equal(sightings.deadBias,0);assert.equal(sightings.readyBias,45);assert(sightings.peerUnchanged&&sightings.harvestUnchanged);
 console.log('Real local resource observation',who,JSON.stringify(sightings));
 const joy=await p.locator('#joy').boundingBox(),cx=joy.x+joy.width/2,cy=joy.y+joy.height/2,cdp=await p.context().newCDPSession(p);
 const input=async (type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 for(const off of [false,true]){
 const s=await p.evaluate(([who,i,off])=>window.__riverWalk.stage(who,i,off),[who,i,off]);
 const d=s.b;await input('touchStart',[{x:cx,y:cy}]);await input('touchMove',[{x:cx+44*d.ux,y:cy+44*d.uy}]);
 let last=null,trace=[],start=Date.now();
 while(Date.now()-start<12000){
  await p.waitForTimeout(110);
  last=await p.evaluate(([who,d])=>window.__riverWalk.read(who,d),[who,d]);trace.push(last);
  if(!off&&last.along>d.half+4)break;
  if(off&&trace.length>24&&Math.abs(last.along-trace.at(-20).along)<.1)break;
 }
 await input('touchEnd',[]);console.log(who,off?'off-deck':'crossing',JSON.stringify({initial:s.p,last,samples:trace.length,minWet:Math.min(...trace.map(p=>p.wet)),onDeck:trace.filter(p=>p.deck).length}));
 if(off){assert(last.along<0);assert(trace.every(p=>p.wet>=-5.1||p.deck));}
 else {assert(last.along>d.half+4);assert(trace.some(p=>p.deck&&p.wet<0));assert(trace.every(p=>p.wet>=-5.1||p.deck));}
 }
 const audits=await p.evaluate(()=>window.__riverWalk.autoRoutes()),rows=audits.rows;
 assert.ok(audits.edges.every(e=>e.enter&&e.exit&&!e.same&&!e.far),JSON.stringify(audits.edges));
 assert.ok(rows.length>=35&&rows.some(q=>q.i===0)&&rows.some(q=>q.i===1),JSON.stringify(rows));
 assert.ok(rows.every(q=>q.reaches&&q.valid&&!q.hazard&&!q.obstruction),JSON.stringify(rows.filter(q=>!q.reaches||!q.valid||q.hazard||q.obstruction)));
 await p.evaluate(()=>window.__riverWalk.clearRouteMemory());
 const auto=await p.evaluate(([who,i,rows])=>window.__riverWalk.autoCross(who,i,rows),[who,i,rows]);
 assert.ok(auto.done&&auto.arrival<=8.01&&auto.trace.length>20,JSON.stringify({done:auto.done,arrival:auto.arrival,last:auto.last}));
 assert.ok(auto.trace.every(q=>q.stand&&q.step<=5.61&&(q.wet>=-5.1||q.deck))&&auto.trace.some(q=>q.deck&&q.wet<0));
 console.log(who,'autonomous exact bridge',JSON.stringify({routes:rows.length,distance:auto.trace.reduce((n,q)=>n+q.step,0),steps:auto.trace.length,deck:auto.trace.filter(q=>q.deck&&q.wet<0).length,arrival:auto.arrival}));
 assert.deepEqual(Object.keys(auto.memory.mine).sort(),auto.cells);assert.ok(auto.cells.length>=3);
 assert.ok(Object.values(auto.memory.mine).every(v=>v.success===1));assert.deepEqual(auto.memory.other,{});
 const repeat=await p.evaluate(([who,i,rows])=>window.__riverWalk.autoCross(who,i,rows),[who,i,rows]);
 assert.ok(repeat.done&&repeat.arrival<=8.01&&repeat.trace.every(q=>q.stand&&q.step<=5.61&&(q.wet>=-5.1||q.deck)));
 assert.deepEqual(repeat.cells,auto.cells);assert.ok(Object.values(repeat.memory.mine).every(v=>v.success===2));assert.deepEqual(repeat.memory.other,{});
 const interrupted=await p.evaluate(([who,i,rows])=>window.__riverWalk.autoCross(who,i,rows,true),[who,i,rows]);
 assert.ok(interrupted.done&&interrupted.trace.some(q=>q.step>.001));assert.deepEqual(interrupted.memory,repeat.memory);
 const saved=await p.evaluate(who=>window.__riverWalk.freezeMemory(who),who);assert.deepEqual(saved,repeat.memory);
 const savedSightings=await p.evaluate(()=>window.__riverWalk.sightingsSnapshot());assert.ok(savedSightings[who]?.length>0&&savedSightings[who].length<=18);
 console.log(who,'earned route cells',JSON.stringify({actualCells:auto.cells.length,repeatCounts:Object.values(repeat.memory.mine).map(v=>v.success),interruptedDidNotCredit:true}));

 if(process.env.RIVER_QA_OUT){fs.writeFileSync(require('node:path').join(process.env.RIVER_QA_OUT,'river-autonomous-'+who+'.json'),JSON.stringify(auto));await p.screenshot({path:require('node:path').join(process.env.RIVER_QA_OUT,'river-autonomous-'+who+'.png')});}
 if(process.env.RIVER_QA_OUT)for(const y of (i===0?[2024,3550]:[6010,8223])){await p.evaluate(y=>window.__riverWalk.view(y),y);await p.waitForTimeout(700);await p.evaluate(y=>window.__riverWalk.view(y),y);await p.screenshot({path:require('node:path').join(process.env.RIVER_QA_OUT,'river-revised-'+y+'.png')});}
 await p.evaluate(()=>window.__riverWalk.map());if(process.env.RIVER_QA_OUT)await p.screenshot({path:require('node:path').join(process.env.RIVER_QA_OUT,'river-chart-'+width+'.png')});
 await p.reload({waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__riverWalk,undefined,{timeout:85000});
 const restored=await p.evaluate(who=>window.__riverReloadMemory?.[who],who);assert.ok(restored,'startup did not capture real reloaded route books');assert.deepEqual(restored,saved,'actual route counts changed across reload before simulation resumed');console.log(who,'startup route memory restored',JSON.stringify({mine:Object.keys(restored.mine).length,other:Object.keys(restored.other).length}));
 const restoredSightings=await p.evaluate(()=>window.__riverReloadSightings);assert.deepEqual(restoredSightings,savedSightings,'actual personal observations changed across save and reload');console.log(who,'startup resource sightings restored',JSON.stringify({mine:restoredSightings[who].length,peer:restoredSightings[who==='haigen'?'inca':'haigen']?.length||0}));
 const recovery=await p.evaluate(([who,i,rows])=>window.__riverWalk.temporaryBlock(who,i,rows),[who,i,rows]);assert.ok(recovery.activeBlocked&&recovery.observed>0&&recovery.clearedAt!==null&&recovery.clearedAt<=6&&recovery.done&&recovery.walked>40&&recovery.allSafe&&recovery.arrival<=8.01&&recovery.otherUnchanged,JSON.stringify(recovery));console.log(who,'actual temporary solid recovery',JSON.stringify({blockedTrace:recovery.blockedTrace.length,observed:recovery.observed,clearedAt:recovery.clearedAt,walked:recovery.walked,arrival:recovery.arrival,otherUnchanged:recovery.otherUnchanged}));assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
