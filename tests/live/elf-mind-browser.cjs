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
   const loadedElfBook=structuredClone(residentBook.actors);
   window.elfMindQA={
    init(){pageSuspended=true;state.daytime=434*180+25;state.autonomy=false;state.weather.rain=0;
     for(const e of elfResidents)e.wait=e.i*750;
     return {roster:elfResidents.map(e=>residentBook.actors['elf-'+e.name].kind)};},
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
