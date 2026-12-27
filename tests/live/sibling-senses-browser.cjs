'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const siblingLoaded=structuredClone({haigen:residentBook.actors.haigen,inca:residentBook.actors.inca});
 window.siblingSenseQA={
  setup(who,reset=true){
   pageSuspended=true;state.campClearingDone=true;state.campTier=5;state.daytime=448*180+58;
   controlledSibling=who==='haigen'?'inca':'haigen';state.autonomy=true;state.resting=false;
   state.playerInstruction=null;state.autoFreeJob=null;autoDestination=null;autoWaypoint=null;learnedJourney=null;autoPause=0;
   state.divineGoals={};incaStudy=null;haigenLeisure=null;incaLeisure=null;
   Object.assign(state,{hunger:94,energy:96,health:95});Object.assign(incaMind().needs,{hunger:92,energy:93,health:94});
   Object.assign(incaActor,{ready:true,room:null,activity:null,target:null,napping:false,nightRest:false,foodPause:0,petSearchAge:0,berryGoal:null,cookTravel:0});
   const a=siblingSenseActor(who),other=siblingSenseActor(who==='haigen'?'inca':'haigen');
   const m=residentBook.actors[who],r=siblingSenseRun[who];Object.assign(r,{after:0,goal:null,retry:0,probe:0});
   if(reset){m.memory=[];m.needs.knowledge=20;m.needs.company=20;}soundMode=0;
   for(const center of [{x:1610,y:1970},{x:1570,y:1990},{x:1390,y:1800},{x:2200,y:1540}]){
    for(const [dx,dy] of [[80,0],[-80,0],[0,80],[0,-80],[55,55],[-55,-55]]){
     const target={x:center.x+dx,y:center.y+dy};Object.assign(a,center);Object.assign(other,target);
     if(!siblingSenseEligible(who)||campDanger(a.x,a.y)||!autoStand(target.x,target.y)||!grandMindClear(a,target))continue;
     const theta=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4;
     const probe=elfInvestigate({x:Math.round((a.x+Math.cos(theta)*115)/32)*32,y:Math.round((a.y+Math.sin(theta)*115)/32)*32});
     if(probe&&dist(a,probe)>45&&siblingSenseLine(a,probe))return {a,other,m,r,target};
    }
   }
   throw Error('No eligible dry hearing fixture '+who+' '+JSON.stringify({outside:siblingSenseOutside(who),commit:haigenNightCommitment(),incaBusy:incaOutingBusy(),seated:isHeadSeated(who),rescue:!!lakeRescue.target}));
  },
  exercise(who){
   const {a,other,m,r,target}=this.setup(who),otherId=who==='haigen'?'inca':'haigen';
   state.residentClock+=20000;
   const tick=()=>{time+=50;state.residentClock+=50;siblingSenseSync(50);return siblingSenseCuriosity(who,50);};
   residentSenses.emit({kind:'calling',actor:otherId,space:'frosthold-cells',x:target.x,y:target.y,now:state.residentClock});
   const remote=!tick()&&!r.goal;state.residentClock+=1500;
   // Self events must also be ignored.
   residentSound('calling',who,target);const self=!tick()&&!r.goal;state.residentClock+=1500;
   const event=residentSound('calling',otherId,target);let old={x:a.x,y:a.y},traveled=0,dry=true,walks=0;
   for(let i=0;i<200;i++){const moving=tick();traveled+=dist(old,a);dry&&=autoStand(a.x,a.y);old={x:a.x,y:a.y};if(moving)walks++;if(m.memory.some(e=>e.tag==='heardNoise'))break;}
   const memory=structuredClone(m.memory),knowledge=m.needs.knowledge,at={x:a.x,y:a.y};
   const needs={...m.needs},native=who==='haigen'?state:incaMind().needs;
   // A manual switch overrides a pending investigation without moving or learning.
   const start=this.setup(who,false);state.residentClock+=25000;
   residentSound('calling',otherId,start.target);tick();const pending=!!r.goal;
   if(who==='haigen')state.autonomy=false;else controlledSibling='inca';
   const before={x:a.x,y:a.y},count=m.memory.length;
   const manual=pending&&!tick()&&dist(a,before)===0&&!r.goal&&m.memory.length===count;
   // Near versus absent contact with canonical vitals preserved.
   m.needs.company=20;Object.assign(other,before);for(let i=0;i<40;i++)siblingSenseSync(50);
   const near=m.needs.company;other.x+=700;for(let i=0;i<40;i++)siblingSenseSync(50);
   return {remote,self,event,traveled,dry,walks,memory,knowledge,at,needs,native:[native.hunger,native.energy,native.health],manual,near,far:m.needs.company,muted:soundMode===0};
  },
  corner(){
   // Find a genuine tangent to an existing solid boulder. The old 12u
   // samples miss its narrow corner; the denser swept corridor must not.
   for(const o of objects){
    if(o.type!=='rock'||state.removed.includes(o.id)||dist(o,{x:1610,y:1970})>1000)continue;
    const rad=solidRadius(o)+10;
    for(const sign of [-1,1]){
     const y=o.y+sign*(rad-.06)/.92,at={x:o.x-65,y},goal={x:o.x+55,y};
     if(!autoStand(at.x,y)||!autoStand(goal.x,y)||autoStand(o.x,y))continue;
     const steps=Math.ceil(dist(at,goal)/12);let old=true;
     for(let i=1;i<=steps;i++){const x=at.x+(goal.x-at.x)*i/steps;old&&=autoStand(x,y)&&!campDanger(x,y);}
     if(old)return {id:o.id,old,centerBlocked:true,accepted:siblingSenseLine(at,goal)};
    }
   }
   return {missing:'no real dry tangent fixture'};
  },
  reportProbe(location){
   // The report A/B requires an independently walkable approach to the
   // approximate sound area. Survey actual terrain before selecting a rock.
   const points=[];
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,z={x:location.x+100*Math.cos(angle),y:location.y+100*Math.sin(angle)};
    if(!autoStand(z.x,z.y)||campDanger(z.x,z.y)||!grandMindClear(z,location))continue;
    const theta=Math.round(Math.atan2(location.y-z.y,location.x-z.x)/(Math.PI/4))*Math.PI/4;
    const target=elfInvestigate({x:Math.round((z.x+Math.cos(theta)*115)/32)*32,y:Math.round((z.y+Math.sin(theta)*115)/32)*32});
    if(!target||dist(target,z)<30||dist(target,location)>=55||!siblingSenseLine(z,target))continue;
    points.push(z);
   }
   return points;
  },
  mining(){
   this.setup('inca',false);
   const r=siblingSenseRun.inca,a=incaActor,m=residentBook.actors.inca;
   let rejectedReports=0;const rocks=objects.filter(o=>o.type==='rock'&&!state.removed.includes(o.id)&&dist(o,{x:1610,y:1970})<900);
   for(const o of rocks){
    for(let i=0;i<16;i++){
     const ang=i*Math.PI/8,at={x:o.x+100*Math.cos(ang),y:o.y+100*Math.sin(ang)};
     if(!autoStand(at.x,at.y)||campDanger(at.x,at.y))continue;
     Object.assign(a,at);Object.assign(state,at);
     const theta=Math.round(Math.atan2(o.y-a.y,o.x-a.x)/(Math.PI/4))*Math.PI/4;
     const goal=elfInvestigate({x:Math.round((a.x+Math.cos(theta)*115)/32)*32,y:Math.round((a.y+Math.sin(theta)*115)/32)*32});
     if(!goal||dist(goal,a)<30||m.memory.some(e=>e.location&&dist(goal,e.location)<90)||!siblingSenseLine(a,goal))continue;
     // The real observation is recorded within 9u of the approximate target.
     // Select a candidate with a second dry approach to that predicted stop,
     // not simply the first mineable rock (which can straddle blocked ground).
     const d=dist(at,goal),fraction=Math.min(1,Math.ceil(Math.max(0,d-9)/4.5)*4.5/d);
     const report={x:Math.round(at.x+(goal.x-at.x)*fraction),y:Math.round(at.y+(goal.y-at.y)*fraction)};
     if(!this.reportProbe(report).length){rejectedReports++;continue;}

     state.autonomy=false;controlledSibling='haigen';state.tools.pickaxe=true;
     const initial=Number(state.boulderHits[o.id])||0;if(initial>0)continue;
     m.needs.knowledge=20;r.retry=0;r.probe=0;r.goal=null;state.residentClock+=25000;
     const hit=breakBoulder(o,'haigen');let distance=0,old={x:a.x,y:a.y},dry=true,started=false;
     for(let j=0;j<180;j++){time+=50;state.residentClock+=50;siblingSenseSync(50);const active=siblingSenseCuriosity('inca',50);started||=active;distance+=dist(old,a);old={x:a.x,y:a.y};dry&&=autoStand(a.x,a.y);if(started&&!r.goal)break;}
     return {hit,hits:state.boulderHits[o.id],distance,dry,started,knowledge:m.needs.knowledge,memory:structuredClone(m.memory),rejectedReports,report};
    }
   }
   return {missing:'no dry mining fixture'};
  },
  sharing(){
   const a=incaActor,m=incaMind(),book=residentBook.actors,now=state.residentClock;
   const fact=book.inca.memory.slice().reverse().find(e=>e.tag==='heardNoise'&&e.via==='firsthand');
   const at={x:a.x,y:a.y};controlledSibling='haigen';state.autonomy=true;siblingTalk=null;
   for(let i=0;i<16;i++){
    const q={x:a.x+65*Math.cos(i*Math.PI/8),y:a.y+65*Math.sin(i*Math.PI/8)};
    if(autoStand(q.x,q.y)&&grandMindClear(a,q)&&!campDanger(q.x,q.y)){Object.assign(state,q);break;}
   }
   const count=()=>book.haigen.memory.filter(e=>e.via==='conversation'&&e.tag==='heardNoise').length;
   const start=count(),trust=book.haigen.relationships.inca??50,company=book.haigen.needs.company;
   sharedEncounterCheck=1000;const proposed=sharedEncounter(1,a,m)&&!!siblingTalk;
   sharedEncounter(1,a,m);const opening=count()===start&&siblingTalk?.active?.[0]==='haigen';
   state.autonomy=false;sharedEncounter(10000,a,m);const interrupted=count()===start&&!siblingTalk;
   state.autonomy=true;sharedEncounterCheck=1000;sharedEncounter(1,a,m);sharedEncounter(1,a,m);
   sharedEncounter(10000,a,m);const learned=count()===start+1;
   const received=book.haigen.memory.slice().reverse().find(e=>e.via==='conversation'&&e.tag==='heardNoise');
   const proof={proposed,opening,interrupted,learned,received,fact,trust,trustAfter:book.haigen.relationships.inca,company,companyAfter:book.haigen.needs.company};
   siblingTalk=null;const repeat=learnSiblingFact({from:'inca',to:'haigen',tag:fact.tag,at:fact.at,location:fact.location});
   proof.repeat=repeat;
   // A real report changes the next optional investigation without masquerading as firsthand.
   const r=siblingSenseRun.haigen;
   for(const z of this.reportProbe(fact.location)){
    Object.assign(state,z);
    Object.assign(r,{after:0,probe:0,retry:0,goal:null});book.haigen.needs.knowledge=20;
    const event=residentSound('calling','amy',fact.location);
    const skip=!siblingSenseCuriosity('haigen',50)&&!r.goal&&dist(z,state)===0;
    const memory=book.haigen.memory;book.haigen.memory=memory.filter(e=>e!==received);
    Object.assign(r,{after:0,probe:0,retry:0,goal:null});
    const without=siblingSenseCuriosity('haigen',50)&&!!r.goal&&dist(z,state)>0;
    book.haigen.memory=memory;r.goal=null;
    proof.route={skip,without,event};break;
   }
   // An out-of-reach report cannot start or transfer.
   Object.assign(state,{x:at.x+800,y:at.y});proof.remote=!pendingSiblingFact();
   return proof;
  },
  saveProof(){pageSuspended=true;if(!writeGameSave(true))throw Error('save');return structuredClone({haigen:residentBook.actors.haigen,inca:residentBook.actors.inca});},loaded:()=>siblingLoaded
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.siblingSenseQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>{const q=siblingSenseQA;return {haigen:q.exercise('haigen'),inca:q.exercise('inca'),corner:q.corner(),mining:q.mining(),sharing:q.sharing(),saved:q.saveProof()};});
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 for(const who of ['haigen','inca']){
  const v=r[who];
  assert.ok(v.remote&&v.self&&v.event&&v.traveled>30&&v.dry&&v.walks>3&&v.muted&&v.manual);
  assert.ok(v.memory.some(e=>e.tag==='heardNoise'&&e.author===who&&e.source===who&&e.via==='firsthand')&&v.knowledge>20);
  assert.deepEqual([v.needs.food,v.needs.energy,v.needs.health],v.native);
  assert.ok(v.near>20&&v.far<v.near);
 }
 assert.ok(r.corner.old&&r.corner.centerBlocked&&!r.corner.accepted,'real corner route must not be accepted');
 assert.ok(r.mining.hit&&r.mining.hits===1&&r.mining.distance>25&&r.mining.dry&&r.mining.started&&r.mining.knowledge>20);
 assert.ok(r.sharing.proposed&&r.sharing.opening&&r.sharing.interrupted&&r.sharing.learned&&r.sharing.remote&&!r.sharing.repeat);
 assert.equal(r.sharing.received.author,'inca');assert.equal(r.sharing.received.source,'inca');assert.equal(r.sharing.received.at,r.sharing.fact.at);
 assert.equal(r.sharing.trustAfter,r.sharing.trust+3);assert.ok(r.sharing.companyAfter>r.sharing.company);
 assert.ok(r.sharing.route?.skip&&r.sharing.route.without&&r.sharing.route.event);
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const saved=await p.evaluate(()=>siblingSenseQA.loaded());
 for(const who of ['haigen','inca']){assert.deepEqual(saved[who].memory,r.saved[who].memory);assert.equal(saved[who].needs.knowledge,r.saved[who].needs.knowledge);assert.equal(saved[who].needs.company,r.saved[who].needs.company);}
 assert.deepEqual(errors,[]);console.log('PASS',width,height,'sibling local simulated perception, dry physical investigation; manual input precedence, company and native needs, verified save reload');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});

