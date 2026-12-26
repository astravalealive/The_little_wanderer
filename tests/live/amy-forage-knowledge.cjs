'use strict';
const assert=require('node:assert/strict'),pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const baseline=process.env.AMY_BASELINE==='1';
const hook=`
 const restored=structuredClone(residentBook.actors.amy.memory);
 window.amyForageQA={
  setup(){
   pageSuspended=true;state.daytime=25;state.autonomy=false;state.campClearingDone=true;state.campTier=5;
   for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast)){
    Object.assign(beast,{x:6800,y:4100,homeX:6800,homeY:4100,residentRepelledUntil:time+600000});
   }
   const a=amyActor,h=amyHome(),m=residentBook.actors.amy;
   Object.assign(state,{x:h.x,y:h.y+140,food:0,berries:0,teamOrders:[],amyLodging:{...state.amyLodging,berries:0,supplyPlan:null,tended:objects.filter(o=>o.type==='tree').map(o=>o.id)}});
   Object.assign(a,{ready:true,room:null,wait:0,moving:false});m.memory=[];m.diary=[];
   Object.assign(m.needs,{food:44,energy:95,health:100,knowledge:100,company:100});
   Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,holdUntil:0,completes:0,greetAfter:Infinity,observeAt:Infinity,scoutAfter:Infinity});amyTrip.failedWork.clear();
   amySupplyRun.retry=Infinity;delete residentLoreRuns.amy;residentLoreBackoff.amy=Infinity;
   // This fixture isolates Amy's own gathering tick from supper, chores and
   // unrelated resident requests without replacing its planner or mover.
   grandparents.meal.m.phase='served';grandparents.meal.m.served=['amy'];
   let chosen=null;
   const baseline=${baseline};
   const visible=o=>teamSceneryOK(o)&&!landingClear(o);
   const sources=objects.filter(o=>o.type==='bush'&&(baseline?campsiteProtected(o)&&canPlaceScenery(o):visible(o))&&berryReady(o)&&dist(cottage,o)<(baseline?650:895)&&!campDanger(o.x,o.y));
   const cluster=o=>Math.min(...sources.filter(r=>r!==o).map(r=>dist(r,o)));
   if(!baseline)sources.sort((a,b)=>cluster(a)-cluster(b));
   for(const o of sources){
    for(let d=0;d<16;d++){
     const q={x:o.x+130*Math.cos(d*Math.PI/8),y:o.y+130*Math.sin(d*Math.PI/8)};
     if(!amyCanStand(q.x,q.y)||campDanger(q.x,q.y))continue;
     Object.assign(a,q);const goal=amyWorkTarget(a,'gather');
     if(goal?.resource!==o||!amyDryLine(a,goal)||dist(q,goal)<35)continue;
     chosen={o,goal,q};break;
    }if(chosen)break;
   }
   if(!chosen)throw Error('No actual ripe bush and physical approach '+JSON.stringify({n:sources.length,cottage,h,bush:objects.filter(o=>o.type==='bush'&&dist(cottage,o)<650).slice(0,10).map(o=>[o.id,o.x,o.y,teamSceneryOK(o),landingClear(o),berryReady(o),campDanger(o.x,o.y)])}));
   state.amyLodging.position={x:a.x,y:a.y};return {id:chosen.o.id,x:chosen.o.x,y:chosen.o.y,start:chosen.q,visible:visible(chosen.o),protected:campsiteProtected(chosen.o)};
  },
  step(n,stop){let walk=0,dry=true;for(let i=0;i<n;i++){
    const a=amyActor,prev={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickAmy(50);walk+=dist(prev,a);dry&&=amyCanStand(a.x,a.y);if(stop())break;
   }return {walk,dry};},
  read(id){const a=amyActor;return {bag:state.amyLodging.berries,player:state.berries,target:amyTrip.goal?.resource?.id??null,action:amyTrip.action,at:state.harvestedAt[id]||0,memory:structuredClone(residentBook.actors.amy.memory),pos:{x:a.x,y:a.y}};},
  start(){const source=this.setup();const travelled=this.step(50,()=>amyTrip.action==='gather'&&!!amyTrip.goal?.resource);const actual=this.read(source.id);return {source,travelled,actual};},
  hide(id){worldEditorHidden.add(id);const walked=this.step(400,()=>!!state.harvestedAt[id]||state.amyLodging.berries>0);const after=this.read(id);worldEditorHidden.delete(id);return {walked,after};},
  harvest(){const start=this.start();const id=start.actual.target;if(id===null)throw Error('No natural gather '+JSON.stringify(start));const source=objects.find(o=>o.id===id);const walked=this.step(400,()=>state.amyLodging.berries>0);const done=this.read(id);if(!writeGameSave(true))throw Error('save');
   return {start,source:{id,x:source.x,y:source.y},walked,done};},
  choice(x,y){
   pageSuspended=true;const a=amyActor,m=residentBook.actors.amy,f=m.memory.find(e=>e.tag==='goodGathering'&&e.author==='amy'&&e.via==='firsthand'&&e.location.x===Math.round(x)&&e.location.y===Math.round(y));
   if(!f)throw Error('No actual learned supply');const known=objects.find(o=>o.type==='bush'&&o.x===x&&o.y===y);if(!known)return {missing:true};
   state.harvestedAt[known.id]=Date.now()-46000;amyTrip.failedWork.clear();
   const keep=m.memory.slice();let result=null;const probes=[];
   for(const rival of objects.filter(o=>o!==known&&o.type==='bush'&&teamSceneryOK(o)&&berryReady(o)&&!landingClear(o)&&dist(o,cottage)<895&&dist(o,known)<350)){
    for(let t=.05;t<.5;t+=.025){const q={x:rival.x+(known.x-rival.x)*t,y:rival.y+(known.y-rival.y)*t};
     if(!amyCanStand(q.x,q.y)||campDanger(q.x,q.y))continue;Object.assign(a,q);m.memory=keep.filter(e=>e!==f);
     const unknown=amyWorkTarget(a,'gather')?.resource;
     m.memory=keep;const familiar=amyWorkTarget(a,'gather')?.resource;
     if(unknown!==rival||familiar!==known){if(unknown===rival)probes.push([rival.id,Math.round(dist(q,rival)),Math.round(dist(q,known)),familiar?.id]);continue;}
     state.harvestedAt[known.id]=Date.now();const depleted=amyWorkTarget(a,'gather')?.resource?.id;state.harvestedAt[known.id]=Date.now()-46000;
     worldEditorHidden.add(known.id);const concealed=amyWorkTarget(a,'gather')?.resource?.id;worldEditorHidden.delete(known.id);
     const beast=[...beasts,...regionalWildlife].find(o=>hostileWildlife(o)&&animalAlive(o)),old={x:beast.x,y:beast.y};Object.assign(beast,{x:known.x,y:known.y});
     const danger=campDanger(known.x,known.y),threatened=amyWorkTarget(a,'gather')?.resource?.id;Object.assign(beast,old);
     result={known:known.id,rival:rival.id,unknown:unknown.id,familiar:familiar.id,depleted,concealed,danger,threatened};break;
    }if(result)break;
   }m.memory=keep;return result||{probes:probes.slice(-12),known:known.id,near:objects.filter(o=>o!==known&&o.type==='bush'&&teamSceneryOK(o)&&berryReady(o)&&dist(o,cottage)<895&&dist(o,known)<350).map(o=>[o.id,dist(o,known)])};
  },
  restored(){return restored;}
 };
`;
(async()=>{const kind=process.env.WEBKIT==='1'?'webkit':'chromium';const b=await pw[kind].launch({headless:true,...(kind==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})}:{})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 if(process.env.WIDTH&&+process.env.WIDTH!==width)continue;
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 await p.addInitScript(seed=>{let n=seed>>>0;Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}},width===390?1:2);
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,hook+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.amyForageQA,null,{timeout:65000});
 const manifest=p.waitForResponse(r=>r.url().includes('haigen-version.json'));await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();await (await manifest).finished();
 const start=await p.evaluate(()=>amyForageQA.start());console.log('START',width,JSON.stringify(start));assert.equal(start.actual.target,start.source.id);
 const hide=await p.evaluate(id=>amyForageQA.hide(id),start.actual.target);console.log('HIDDEN',width,JSON.stringify(hide));
 if(baseline){assert.ok(hide.after.at>0,'expected prior hidden harvest');await p.close();continue;}
 assert.equal(hide.after.at,0);assert.ok(hide.walked.dry);assert.ok(!hide.after.memory.some(e=>e.tag==='goodGathering'&&e.location.x===Math.round(start.source.x)&&e.location.y===Math.round(start.source.y)));
 const harvest=await p.evaluate(()=>amyForageQA.harvest());console.log('HARVEST',width,JSON.stringify(harvest));assert.ok(harvest.start.travelled.walk+harvest.walked.walk>20&&harvest.walked.dry&&harvest.done.bag===3&&harvest.done.player===0);
 const {x,y}=harvest.source;const fact=harvest.done.memory.find(e=>e.tag==='goodGathering'&&e.author==='amy'&&e.via==='firsthand'&&e.location.x===Math.round(x)&&e.location.y===Math.round(y));assert.ok(fact);
 const choice=await p.evaluate(({x,y})=>amyForageQA.choice(x,y),{x,y});console.log('CHOICE',width,JSON.stringify(choice));assert.ok(choice&&choice.familiar===choice.known&&choice.unknown===choice.rival&&choice.depleted!==choice.known&&choice.concealed!==choice.known&&choice.danger&&choice.threatened!==choice.known);
 const loaded=p.waitForResponse(r=>r.url().includes('haigen-version.json'));await p.reload({waitUntil:'domcontentloaded'});await ready();await (await loaded).finished();
 const saved=await p.evaluate(()=>amyForageQA.restored());console.log('RESTORE',width,JSON.stringify(saved));assert.deepEqual(saved.find(e=>e.tag===fact.tag&&e.author===fact.author&&e.at===fact.at),fact);assert.deepEqual(errors,[]);console.log('PASS',width,'physical gather, hidden abort, earned preference, depletion, save reload');await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
