'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async route=>{
   const r=await route.fetch(),s=await r.text(),marker=' window.__v127Bridge={';assert.equal(s.split(marker).length,2);
   await route.fulfill({response:r,body:s.replace(marker,`
function fullResidentWildFoodSites(e,home=null){
 const out=[];
 for(const row of objects){
  if(row.type!=='bush'||dist(row,e)>260||(home&&dist(row,home)>870)||!berryReady(row)||state.removed.includes(row.id)||worldEditorHidden.has(row.id)||!canPlaceScenery(row)||campDanger(row.x,row.y))continue;
  for(const [dx,dy] of [[0,32],[32,0],[-32,0],[0,-32]]){
   const p={x:row.x+dx,y:row.y+dy};
   if(autoStand(p.x,p.y)&&walkingLakeLevel(p.x,p.y)>=1&&!campDanger(p.x,p.y)){out.push({...p,food:true,foodId:row.id,plantAt:{x:row.x,y:row.y}});break;}
  }
 }
 return out.sort((p,q)=>dist(e,p)-dist(e,q)).slice(0,12);
}

   // Full-list oracle: compare object identity AND order, including cell
   // boundaries and different radii used by all five migrated callers.
   function localSceneryProof(){
    const radii=[115,205,220,260,310,650],centers=[{x:1540,y:1406},{x:3993,y:2012},{x:3856,y:646},{x:-1123,y:4494},{x:512,y:512},{x:1024,y:-512},{x:2350,y:1800},{x:6900,y:2570},{x:500,y:7650}];
    for(let i=0;i<60;i++)centers.push({x:-1800+seeded(i*13+91)*9000,y:-1200+seeded(i*13+92)*9800});
    const queries=centers.flatMap(p=>radii.map(r=>({p,r})));
    let candidates=0,exact=0,parity=true;
    const inside=(o,p,r)=>dist(o,p)<=r;
    for(const {p,r} of queries){
     const wide=localNaturalScenery(p.x,p.y,r);candidates+=wide.length;
     const before=objects.filter(o=>inside(o,p,r)),after=wide.filter(o=>inside(o,p,r));exact+=before.length;
     if(before.length!==after.length||before.some((o,i)=>o!==after[i]))parity=false;
    }
    const oldRun=()=>{let tally=0;for(const {p,r} of queries)tally+=objects.filter(o=>inside(o,p,r)).length;return tally;};
    const newRun=()=>{let tally=0;for(const {p,r} of queries)tally+=localNaturalScenery(p.x,p.y,r).filter(o=>inside(o,p,r)).length;return tally;};
    oldRun();newRun();const measured=[[],[]];
    for(let i=0;i<5;i++)for(const k of i%2?[1,0]:[0,1]){
     const at=performance.now(),tally=(k?newRun:oldRun)();measured[k].push(performance.now()-at);if(tally!==exact)parity=false;
    }
    const median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)];
    const foodPoints=centers.slice(0,9),home=abandonedTrollStump;
    for(const p of foodPoints)for(const h of [null,home]){
     const before=fullResidentWildFoodSites(p,h),after=residentWildFoodSites(p,h);
     if(JSON.stringify(before)!==JSON.stringify(after))parity=false;
    }
    // Relocated natural object crosses several bins, both during editor drag
    // and after the ordinary refresh. Restore the disposable world afterwards.
    const moving=objects.find(o=>o.type==='bush'),prior={x:moving.x,y:moving.y},editor=worldEditorActive;
    let drag=false,refreshed=false,restored=false;
    try{
     const target={x:prior.x+1536,y:prior.y+1024};Object.assign(moving,target);worldEditorActive=true;
     drag=localNaturalScenery(target.x,target.y,115).includes(moving);
     worldEditorActive=false;rebuildWorldEditorSolids();
     refreshed=localNaturalScenery(target.x,target.y,115).includes(moving)&&!localNaturalScenery(prior.x,prior.y,115).includes(moving);
    }finally{Object.assign(moving,prior);worldEditorActive=editor;rebuildWorldEditorSolids();restored=localNaturalScenery(prior.x,prior.y,115).includes(moving);}
    return {parity,queries:queries.length,world:objects.length,fullCandidates:queries.length*objects.length,indexedCandidates:candidates,exact,oldMedianMs:median(measured[0]),newMedianMs:median(measured[1]),drag,refreshed,restored};
   }
   function viewportProof(){
    const queries=[];
    // Actual camera dimensions, small pans, zoom changes, remote survey.
    const regions=[[1540,1406,.91],[2100,1550,.73],[3800,2350,.93],[-1123,4494,.55],[6900,2570,.36]];
    for(const [x,y,z] of regions)for(let i=0;i<120;i++)queries.push([x+i*1.4,y+Math.sin(i*.035)*45,W/(2*z)+150,H/(2*z)+150]);
    let parity=true,hits=0,maxRows=0,count=0;
    const same=(a,b)=>a.length===b.length&&a.every((o,i)=>o===b[i]);
    sceneryViewportCache=null;
    for(const q of queries){
     const [x,y,hw,hh]=q,ref=objects.filter(o=>Math.floor(o.x/512)>=Math.floor((x-hw)/512)&&Math.floor(o.x/512)<=Math.floor((x+hw)/512)&&Math.floor(o.y/512)>=Math.floor((y-hh)/512)&&Math.floor(o.y/512)<=Math.floor((y+hh)/512));
     for(let pass=0;pass<2;pass++){
      const previous=sceneryViewportCache,actual=sceneryInView(...q,true);if(previous&&previous===sceneryViewportCache)hits++;
      count++;maxRows=Math.max(maxRows,sceneryViewportCache?.rows.length||0);
      if(!same(ref,actual))parity=false;
      // The returned array is not the cache: independent second pass and callers.
      if(actual.length){actual.pop();if(!same(ref,sceneryInView(...q,true)))parity=false;}
     }
    }
    const first=queries[0],before=sceneryInView(...first,true),sent={id:-123456,x:first[0],y:first[1],type:'test'};
    let changed=false,restored=false,invalidation=false;
    try{objects.push(sent);changed=sceneryInView(...first,true).includes(sent);}
    finally{objects.pop();restored=same(before,sceneryInView(...first,true));rebuildWorldEditorSolids();invalidation=sceneryViewportCache===null&&same(before,sceneryInView(...first,true));}
    const run=cache=>{let total=0;for(const q of queries)for(let pass=0;pass<2;pass++)total+=sceneryInView(...q,cache).length;return total;};
    const totals=[run(false),run(true)],timings=[[],[]];
    for(let i=0;i<5;i++)for(const k of i%2?[1,0]:[0,1]){
     sceneryViewportCache=null;const start=performance.now(),n=run(!!k);timings[k].push(performance.now()-start);if(n!==totals[k])parity=false;
    }
    const median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)];
    return {parity:parity&&totals[0]===totals[1],count,hits,maxRows,changed,restored,invalidation,oldMedianMs:median(timings[0]),newMedianMs:median(timings[1])};
   }
   const loadedElfBook=structuredClone(residentBook.actors);
   window.elfMindQA={
    init(){pageSuspended=true;state.daytime=434*180+25;state.autonomy=false;state.weather.rain=0;
     for(const e of elfResidents)e.wait=e.i*750;
     return {roster:elfResidents.map(e=>residentBook.actors['elf-'+e.name].kind)};},
    localProof:localSceneryProof,
    viewportProof,
    tick(n){for(let i=0;i<n;i++){time+=50;state.residentClock+=50;updatePeacefulElves(50);}},
    read(){return elfResidents.map(e=>({name:e.name,room:e.room,work:e.worked,reason:e.reason,position:{x:e.x,y:e.y},memory:residentBook.actors['elf-'+e.name].memory,needs:residentBook.actors['elf-'+e.name].needs,relationships:residentBook.actors['elf-'+e.name].relationships}));},
    hungry(){
     const e=elfResidents[0],m=residentBook.actors['elf-'+e.name],home=abandonedTrollStump;
     // Select real ripe bushes and an independently dry starting point.
     const old=objects.find(o=>o.type==='bush'&&dist(o,home)<800&&berryReady(o)&&!worldEditorHidden.has(o.id)&&canPlaceScenery(o)&&!campDanger(o.x,o.y)&&
      [[90,0],[-90,0],[0,90],[0,-90]].some(([dx,dy])=>autoStand(o.x+dx,o.y+dy)&&!campDanger(o.x+dx,o.y+dy)));
     if(!old)return {found:false};
     const origin=[[90,0],[-90,0],[0,90],[0,-90]].map(([dx,dy])=>({x:old.x+dx,y:old.y+dy})).find(q=>autoStand(q.x,q.y)&&!campDanger(q.x,q.y));
     Object.assign(e,origin,{room:'woods',activity:'heading out',goal:null,route:null,wait:0,chatFor:0,foodRetry:0,clueMiss:2,worked:0});
     Object.assign(m.needs,{food:18,energy:90,health:90});
     const candidates=elfFoodSites(e),before=state.berries;
     let chosen=null,steps=0,allDry=true;
     for(let i=0;i<700;i++){
      const prev={x:e.x,y:e.y};this.tick(1);steps+=dist(prev,e);allDry&&=e.room==='woods'&&autoStand(e.x,e.y);
      if(e.goal?.food)chosen=e.goal.foodId;
      if(m.needs.food>40)break;
     }
     return {found:true,candidates:candidates.length,chosen,steps,allDry,food:m.needs.food,spent:chosen!=null&&!berryReady(objects.find(o=>o.id===chosen)),playerBerries:state.berries,before};
    },
    shortage(){
     const e=elfResidents[0],m=residentBook.actors['elf-'+e.name];
     const stock={...state.harvestedAt};
     for(const o of objects)if(o.type==='bush')state.harvestedAt[o.id]=Date.now();
     Object.assign(e,{room:'woods',activity:'heading out',goal:null,route:null,wait:0,chatFor:0,foodRetry:0,clueMiss:2});
     m.needs.food=18;const before=state.berries;
     try{this.tick(30);return {food:m.needs.food,stock:state.berries,before,hasFoodGoal:!!e.goal?.food};}
     finally{state.harvestedAt=stock;}
    },
    threat(){
     const e=elfResidents[0],m=residentBook.actors['elf-'+e.name];
     const opening=[[65,0],[-65,0],[0,65],[0,-65]].map(([dx,dy])=>({x:e.x+dx,y:e.y+dy})).find(q=>autoStand(q.x,q.y)&&[.2,.4,.6,.8].every(f=>!blockedBySolid(e.x+(q.x-e.x)*f,e.y+(q.y-e.y)*f)));
     if(!opening)return {found:false};
     const animal={...opening,kind:'wolf',name:'Test forest wolf',mode:'patrol',cooldown:0};beasts.push(animal);
     try{const d=dist(e,animal);this.tick(10);return {found:true,escaped:dist(e,animal)>d,dry:autoStand(e.x,e.y),reason:e.reason,seen:m.memory.some(x=>x.tag==='danger'&&dist(x.location,animal)<3)};}
     finally{beasts.pop();}
    },
    persist(){return writeGameSave(true);},
    saved(){return Object.fromEntries(Object.entries(loadedElfBook).filter(([id])=>id.startsWith('elf-')).map(([id,a])=>[id,{memory:a.memory,relationships:a.relationships,needs:a.needs}]));}
   };
   `+marker)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.elfMindQA,null,{timeout:65000,polling:160});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const r=await p.evaluate(()=>elfMindQA.init());assert.equal(new Set(r.roster).size,4);
  const perf=await p.evaluate(()=>elfMindQA.localProof());console.log('LOCAL SCENERY PERF',width,height,JSON.stringify(perf));assert.ok(perf.parity&&perf.drag&&perf.refreshed&&perf.restored&&perf.indexedCandidates<perf.fullCandidates*.25&&perf.exact>0,JSON.stringify(perf));
  const viewport=await p.evaluate(()=>elfMindQA.viewportProof());console.log('VIEWPORT CACHE PERF',width,height,JSON.stringify(viewport));assert.ok(viewport.parity&&viewport.changed&&viewport.restored&&viewport.invalidation&&viewport.hits>viewport.count*.8&&viewport.maxRows<=2048,JSON.stringify(viewport));
  const morning=await p.evaluate(()=>{elfMindQA.tick(1900);return elfMindQA.read();});
  assert.ok(morning.every(e=>e.memory.some(m=>m.via==='firsthand'&&m.tag==='goodGathering')),JSON.stringify(morning));
  assert.ok(morning.some(e=>e.memory.some(m=>m.via==='conversation')&&Object.values(e.relationships).some(n=>n>50)),JSON.stringify(morning));
  const hungry=await p.evaluate(()=>elfMindQA.hungry());assert.ok(hungry.found&&hungry.candidates>0&&hungry.steps>5&&hungry.allDry&&hungry.food>40&&hungry.spent&&hungry.playerBerries===hungry.before,JSON.stringify(hungry));
  const shortage=await p.evaluate(()=>elfMindQA.shortage());assert.ok(shortage.food<=18&&!shortage.hasFoodGoal&&shortage.stock===shortage.before,JSON.stringify(shortage));
  const threat=await p.evaluate(()=>elfMindQA.threat());assert.ok(threat.found&&threat.escaped&&threat.dry&&threat.seen,JSON.stringify(threat));
  const captured=await p.evaluate(()=>{const saved=elfMindQA.persist();return {saved,actors:Object.fromEntries(elfMindQA.read().map(e=>['elf-'+e.name,{memory:e.memory,relationships:e.relationships,needs:e.needs}]))};});
  assert.ok(captured.saved);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>elfMindQA.saved()),captured.actors);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height,'distinct minds, firsthand reports, local trust, real berries, visible danger, safe retreat, reload',JSON.stringify({hungry,threat}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
