'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||"http://127.0.0.1:8766/haigen.html");assert.equal(url.hostname,'127.0.0.1');
async function runSiblingExpedition(){const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:"chrome"})});try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),raw=await res.text(),k=' window.__v127Bridge={';assert.equal(raw.split(k).length,2);const s=raw.replace('tickInca(dt);siblingSenseSync(dt);','tickInca(dt);if(window.orderTrace)window.orderTrace.push({x:incaActor.x,y:incaActor.y,dry:incaLand(incaActor.x,incaActor.y),clock:state.residentClock,job:state.teamOrders.some(j=>j.actor===\'inca\'),berries:state.berries});if(window.fieldTrace){const active=siblingTalk?.active;const row={clock:state.residentClock,speaker:active?.[0],line:active?.[1],learned:fieldBook(\'haigen\').some(e=>e.kind===\'berries\'&&e.source===\'inca\'),haigen:{x:state.x,y:state.y},inca:{x:incaActor.x,y:incaActor.y},safe:siblingFactReach()};const last=window.fieldTrace.at(-1);if(!last||last.line!==row.line||last.learned!==row.learned)window.fieldTrace.push(row);}if(window.expeditionTrace){const ep=siblingExpedition;if(ep&&ep.arrived&&dist(state,ep.goal)<=32&&!window.expeditionWatchProbe){window.expeditionWatchProbe={at:time,route:autoNav.key};autoRecoveryOrigin={x:state.x,y:state.y};autoRecoveryElapsed=4490;}if(ep){window.expeditionDry=window.expeditionDry&&autoStand(state.x,state.y)&&incaLand(incaActor.x,incaActor.y);if(ep.arrived&&!window.expeditionCompetition&&wanderer.ready){window.expeditionCompetition={distance:dist(state,wanderer),at:time};livingSocialTarget=\'trader\';livingSocialAge=0;livingSocialRetry=0;}}const last=window.expeditionTrace.at(-1);const row={clock:state.residentClock,stage:ep?.arrived?2:ep?1:0,resource:ep?.resource?.id,h:[state.x,state.y],i:[incaActor.x,incaActor.y],dryH:autoStand(state.x,state.y),dryI:incaLand(incaActor.x,incaActor.y),berries:state.berries,iBerries:incaMind().inventory.berries,job:autoJobId,navKey:autoNav.key,recovery:time<autoRecoveryUntil,thought:incaMind().thought};if(!last||row.stage!==last.stage||row.clock-last.clock>500)window.expeditionTrace.push(row);}siblingSenseSync(dt);');assert.notEqual(s,raw);await r.fulfill({response:res,body:s.replace(k,`
 let mark=null;
 // Capture the actual rehydrated save before normal autonomous frames add
 // new fieldwork. A reload is not a promise that the world remains frozen.
 const openedExpedition={stock:state.berries,incaBerries:incaMind().inventory.berries,field:structuredClone(state.fieldKnowledge),bond:structuredClone(state.sharedSiblingBond),harvestedAt:structuredClone(state.harvestedAt),at:Date.now(),delay:state.siblingInviteDelayMs,remaining:nextSiblingInvite-time};
 let berryFixture=null;
 window.berryMemoryQA={
  setup(){
   pageSuspended=true;close();releaseMovement();controlledSibling='haigen';
   state.autonomy=false;state.daytime=31;state.resting=false;state.playerInstruction=null;state.campClearingDone=true;state.campTier=2;state.gardenTier=0;state.coopTier=0;state.woodStorageTier=0;state.food=15;state.berries=7;state.divineGoals={};state.teamOrders=[];
   siblingTalk=null;siblingExpedition=null;incaStudy=null;incaLeisure=null;haigenLeisure=null;incaStudyNext=time+180000;nextSiblingInvite=time+180000;incaArtRetry=performance.now()+180000;
   const a=incaActor,m=incaMind();
   m.harvested={};
   const safe=o=>o.type==='bush'&&teamSceneryOK(o)&&!landingClear(o)&&berryReady(o)&&!campDanger(o.x,o.y);
   const near=objects.filter(o=>safe(o)&&dist(o,cottage)>450&&dist(o,cottage)<1000);
   let pick=null;
   for(const o of near){for(let k=0;k<16;k++){
    const q={x:o.x+95*Math.cos(k*Math.PI/8),y:o.y+95*Math.sin(k*Math.PI/8)};
    if(!incaLand(q.x,q.y)||campDanger(q.x,q.y)||!siblingSenseLine(q,o))continue;
    const nearest=objects.filter(x=>x.type==='bush'&&berryReady(x)&&!state.removed.includes(x.id)&&dist(q,x)<700).sort((u,v)=>dist(q,u)-dist(q,v));
    if(nearest[0]!==o)continue;
    const real=nearest.slice(1).find(v=>safe(v)&&dist(q,v)>100&&dist(q,v)<165&&siblingSenseLine(q,v));
    if(!real||nearest.find(v=>v!==o&&safe(v))!==real)continue;
    pick={q,hidden:o,real};break;
   }if(pick)break;}
   if(!pick)throw Error('No real dry nearby berry pair');
   berryFixture=pick;worldEditorHidden.add(pick.hidden.id);
   // A legacy approximate note in the same bounded field cell is not
   // corrected until an actual walk reaches and collects the real bush.
   const o=pick.real,cellX=Math.round(o.x/120),cellY=Math.round(o.y/120),key='berries:'+cellX+':'+cellY;
   const legacy={key,kind:'berries',x:o.x+(o.x>cellX*120?-2:2),y:o.y,detail:'An old approximate note',source:'experience',at:Date.now()-10000};
   state.fieldKnowledge={haigen:[],inca:[legacy]};m.inventory.berries=0;m.memories=[];
   Object.assign(m.needs,{hunger:95,energy:97,health:100});Object.assign(a,pick.q,{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,route:null,routeKey:null,foodPause:0,petSearchAge:0,berryGoal:null,berryTime:0,nextBerrySearch:0,helpNanny:null,moving:false});
   Object.assign(state,{x:1540,y:1406,hunger:95,health:100,energy:95});
   siblingSenseRun.inca.goal=null;siblingSenseRun.inca.retry=state.residentClock+180000;
   for(const [key,claim] of campChoreClaims)if(claim.owner==='inca')campChoreClaims.delete(key);
   window.orderTrace=null;window.fieldTrace=null;window.expeditionTrace=null;
   const initial={hidden:state.harvestedAt[pick.hidden.id]||0,real:state.harvestedAt[pick.real.id]||0};
   pageSuspended=false;return {hidden:{id:pick.hidden.id,x:pick.hidden.x,y:pick.hidden.y},real:{id:o.id,x:o.x,y:o.y},start:pick.q,initial,legacy};
  },
  read(){const f=berryFixture,a=incaActor,m=incaMind();return {bag:m.inventory.berries,shared:state.berries,goal:a.berryGoal?.id,actor:{x:a.x,y:a.y},field:structuredClone(fieldBook('inca')),haigen:structuredClone(fieldBook('haigen')),hidden:state.harvestedAt[f.hidden.id]||0,real:state.harvestedAt[f.real.id]||0,dry:incaLand(a.x,a.y)};},
  finish(){
   pageSuspended=true;const f=berryFixture,m=incaMind(),a=incaActor,actual=this.read(),book=structuredClone(fieldBook('inca'));
   const double=takeIncaBerryHarvest(f.real,a,m,'Duplicate harvest');
   const afterDuplicate=this.read();
   // Present the same real bushes at the start after regrowth; with no
   // memory the nearest wins, with genuine knowledge the small detour wins.
   const at=state.harvestedAt[f.real.id],person=m.harvested;state.harvestedAt[f.real.id]=Date.now()-regrowMs.bush-1;m.harvested={};
   worldEditorHidden.delete(f.hidden.id);
   const without=(state.fieldKnowledge.inca=[],chooseIncaBerryGoal(f.q,m)?.id);
   const withMemory=(state.fieldKnowledge.inca=book,chooseIncaBerryGoal(f.q,m)?.id);
   const staleAt=state.harvestedAt[f.hidden.id]||0;
   worldEditorHidden.add(f.real.id);
   const hiddenRejected=!takeIncaBerryHarvest(f.real,a,m,'Hidden harvest');
   const hiddenChoice=chooseIncaBerryGoal(f.q,m)?.id;
   worldEditorHidden.delete(f.real.id);worldEditorHidden.add(f.hidden.id);
   state.harvestedAt[f.real.id]=at;m.harvested=person;
   save();return {actual,double,afterDuplicate,without,withMemory,hiddenRejected,hiddenChoice,staleAt,restored:this.read()};
  }
 };
 window.provenanceQA={
  setup(){
   close();releaseMovement();pageSuspended=true;state.daytime=31;state.autonomy=false;state.resting=false;state.campClearingDone=true;state.berries=4;state.food=15;state.teamOrders=[];idleTime=0;incaStudyNext=time+180000;state.divineGoals={};teamSelection=null;
   controlledSibling='haigen';Object.assign(state,{x:1540,y:1406});state.fieldKnowledge={haigen:[],inca:[]};
   const a=incaActor,m=incaMind();m.memories=[];Object.assign(m.needs,{energy:94,hunger:92,health:100});residentBook.actors.amy.needs.energy=20;
   const opts=o=>Array.from({length:12},(_,i)=>({x:o.x+130*Math.cos(i*Math.PI/6),y:o.y+130*Math.sin(i*Math.PI/6)}));
   const start=o=>opts(o).find(q=>incaLand(q.x,q.y)&&autoStand(q.x,q.y)&&!campDanger(q.x,q.y)&&incaWatchLine(q,o));
   mark=objects.filter(o=>o.type==='bush'&&teamSceneryOK(o)&&berryReady(o)&&dist(o,state)>450&&dist(o,state)<900&&dist(o,cottage)>300&&!campDanger(o.x,o.y)&&start(o)).sort((q,r)=>dist(q,state)-dist(r,state))[0];
   if(!mark)return null;
   Object.assign(a,start(mark),{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,route:null,foodPause:0});
   Object.assign(cam,{x:mark.x,y:mark.y-38});cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cameraZoom=.92;cameraLastPanAt=performance.now();draw();
   const g=gameCanvas.getBoundingClientRect(),z=worldZoom();
   return {id:mark.id,point:{x:mark.x,y:mark.y},tap:{x:g.left+(W/2+(mark.x-cam.x)*z)*g.width/W,y:g.top+(H/2+(mark.y-7-cam.y)*z)*g.height/H},before:this.read()};
  },
  read(){return {actions:haigenMind.actions,field:structuredClone(state.fieldKnowledge),memories:structuredClone(incaMind().memories),berries:state.berries,orders:state.teamOrders.map(j=>[j.ref.kind,j.ref.id,j.actor]),player:{x:state.x,y:state.y},inca:{x:incaActor.x,y:incaActor.y},ready:mark&&berryReady(mark)}},
  begin(){
   window.orderTrace=[];pageSuspended=false;
  },
  meet(){
   pageSuspended=true;const a=incaActor,m=incaMind(),book=fieldBook('inca');if(!book.some(e=>e.kind==='berries'&&e.x===mark.x&&e.y===mark.y&&e.source==='experience'))throw Error('Missing earned lesson');
   const near=Array.from({length:16},(_,i)=>({x:a.x+63*Math.cos(i*Math.PI/8),y:a.y+63*Math.sin(i*Math.PI/8)})).find(q=>autoStand(q.x,q.y)&&grandMindClear(a,q)&&!campDanger(q.x,q.y));
   if(!near)throw Error('No local meeting point');Object.assign(state,near,{hunger:92,energy:92,health:100,autonomy:true,resting:false,playerInstruction:null,food:15,gardenTier:0,coopTier:0,woodStorageTier:0});
   Object.assign(a,{room:null,napping:false,nightRest:false,activity:null,target:null,foodPause:0,moving:false,petSearchAge:0,berryGoal:null});
   Object.assign(m.needs,{hunger:92,energy:92,health:100});m.inventory.berries=5;
   residentBook.actors.haigen.memory=[];residentBook.actors.inca.memory=[];
   siblingTalk=null;siblingExpedition=null;incaStudy=null;haigenLeisure=null;incaLeisure=null;nextSiblingInvite=time+60000;incaStudyNext=time+60000;haigenLeisureNext=time+60000;incaLeisureNext=time+60000;incaArtRetry=performance.now()+60000;autoPause=22000;sharedEncounterCheck=1000;
   for(const [key,claim] of campChoreClaims)if(claim.owner==='inca')campChoreClaims.delete(key);
   cameraDetached=false;chartSurvey=false;focusGameSiblingCamera(state);
   const pending=pendingSiblingFieldLesson();if(!pending)throw Error('No pending lesson at real near meeting');window.fieldTrace=[];window.orderTrace=null;pageSuspended=false;return {pending,near};
  },
  heard(){pageSuspended=true;return {trace:window.fieldTrace,read:this.read(),source:fieldBook('inca').find(e=>e.kind==='berries'&&e.x===mark.x),received:fieldBook('haigen').find(e=>e.kind==='berries'&&e.x===mark.x)}},
  planChoice(checkCooldown=false){
   pageSuspended=true;const m=incaMind(),a=incaActor,book=structuredClone(fieldBook('haigen'));
   if(!book.some(e=>e.kind==='berries'&&e.x===mark.x&&e.y===mark.y&&e.source==='inca'))throw Error('Missing spoken berry lesson');
   // Scenario fixture: the actual bush has regrown after its normal cooldown.
   // Use the existing eligible site and expedition planner, not a substitute.
   state.harvestedAt[mark.id]=Date.now()-regrowMs.bush-1;state.autonomy=true;state.resting=false;state.playerInstruction=null;
   Object.assign(state,{hunger:90,energy:90,health:100});Object.assign(m.needs,{hunger:90,energy:90,health:100});
   Object.assign(a,{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,petSearchAge:0});
   siblingTalk=null;incaStudy=null;incaLeisure=null;haigenLeisure=null;state.divineGoals={};
   for(const [key,claim] of campChoreClaims)if(claim.owner==='inca')campChoreClaims.delete(key);
   const valid=o=>autoStand(o.x,o.y+55)&&incaLand(o.x+55,o.y+45);
   const options=Array.from({length:24},(_,i)=>({x:mark.x+280*Math.cos(i*Math.PI/12),y:mark.y+280*Math.sin(i*Math.PI/12)}));
   const available=p=>objects.filter(o=>o.type==='bush'&&berryReady(o)&&!state.removed.includes(o.id)&&!(m.harvested[o.id]>state.daytime)&&dist(p,o)>180&&dist(p,o)<650&&!campDanger(o.x,o.y)).slice(0,12).filter(valid);
   const anchor=options.find(p=>incaLand(p.x,p.y)&&autoStand(p.x+40,p.y)&&!campDanger(p.x,p.y)&&!campDanger(p.x+40,p.y)&&valid(mark)&&dist({x:p.x+40,y:p.y},mark)>180&&dist({x:p.x+40,y:p.y},mark)<650&&available({x:p.x+40,y:p.y})[0]&&available({x:p.x+40,y:p.y})[0]!==mark);
   if(!anchor)throw Error('No equivalent dry comparison footprint');
   Object.assign(a,anchor);Object.assign(state,{x:anchor.x+40,y:anchor.y});
   let cooldown=null;
   if(checkCooldown){
    // Actual restored browser is eligible for a new outing. Do not reset
    // the timer prior to the check: the same planner must decline the invite.
    siblingExpedition=null;
    const eligible=partyEligible(a,m)&&dist(a,state)<130&&!incaOutingBusy()&&!siblingExpeditionMarkedOrder();
    const remaining=nextSiblingInvite-time,allowed=siblingExpeditionTick(0,a,m,m.needs);
    cooldown={eligible,remaining,allowed,started:!!siblingExpedition};
   }
   const rng=Math.random;const choose=lessons=>{
    state.fieldKnowledge.haigen=structuredClone(lessons);siblingExpedition=null;nextSiblingInvite=0;
    let calls=0;Math.random=()=>[.1,.6,.1,.1,.1][calls++]??.1;
    try{const ok=siblingExpeditionTick(0,a,m,m.needs),p=siblingExpedition;
     return {ok,leader:p?.leader,id:p?.resource?.id,goal:p?.goal,incaGoal:p?.incaGoal};}
    finally{Math.random=rng;}
   };
   const without=choose([]),withMemory=choose(book);
   state.fieldKnowledge.haigen=book;
   autoPause=0; autoRouteRetryAt=0; autoRecoveryUntil=0; autoDestination=null; autoWaypoint=null; autoResetNav();
   state.campTier=0; state.food=15; state.berries=7; m.inventory.berries=5;
   window.expeditionTrace=[];window.expeditionDry=true;window.expeditionCompetition=null;window.expeditionWatchProbe=null; window.expeditionStart={haigen:{x:state.x,y:state.y},inca:{x:a.x,y:a.y},haigenBerries:state.berries,incaBerries:m.inventory.berries,clock:state.residentClock};
   save();const activeDelay=JSON.parse(localStorage.getItem('wandererV127PreviewSave')).siblingInviteDelayMs;
   pageSuspended=false;
   return {anchor,known:mark.id,without,withMemory,book,cooldown,activeDelay};
  },
  freeze(){pageSuspended=true;},
  restored(id){pageSuspended=true;mark=objects.find(o=>o.id===id&&o.type==='bush');const e=openedExpedition;
   return {stock:e.stock,incaBerries:e.incaBerries,harvested:e.at-(Number(e.harvestedAt[id])||0)<regrowMs.bush,field:e.field,bond:e.bond,delay:e.delay,remaining:e.remaining,invalid:[null,undefined,-1,NaN,Infinity,{},'90000',999999].map(siblingInviteDelay)}},

  interrupt(){
   // Separate disposable interruption fixture starts from the saved outing,
   // not extra activities performed while the reloaded browser was booting.
   state.fieldKnowledge=structuredClone(openedExpedition.field);state.sharedSiblingBond=structuredClone(openedExpedition.bond);state.harvestedAt=structuredClone(openedExpedition.harvestedAt);
   state.teamOrders=[];state.daytime=31;
   const plan=this.planChoice(true);pageSuspended=true;residentBook.actors.amy.needs.energy=20;
   teamSelection={kind:'bush',id:mark.id};if(!issueTeamOrder())throw Error('Could not issue the real marked berry collection');
   const orders=state.teamOrders.map(j=>[j.ref.kind,j.ref.id,j.actor]);pageSuspended=false;return {plan,orders};
  },
  expedition(){return {start:window.expeditionStart,trace:window.expeditionTrace,active:!!siblingExpedition,dry:window.expeditionDry,competition:window.expeditionCompetition,watchProbe:window.expeditionWatchProbe,stock:state.berries,incaBerries:incaMind().inventory.berries,harvested:!berryReady(mark),field:structuredClone(state.fieldKnowledge),bond:state.sharedSiblingBond,clock:state.residentClock}},
 };
 `+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.provenanceQA,null,{timeout:65000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:65000});
 const a=await p.evaluate(()=>provenanceQA.setup());assert.ok(a);
 await p.touchscreen.tap(a.tap.x,a.tap.y);await p.locator('#interactBtn').tap();
 const q=await p.evaluate(()=>provenanceQA.read());assert.deepEqual(q.orders,[['bush',a.id,'inca']]);assert.equal(q.berries,4);
 await p.evaluate(()=>provenanceQA.begin());
 await p.waitForFunction(()=>provenanceQA.read().memories.some(m=>m.kind==='marked-work')&&provenanceQA.read().orders.length===0,undefined,{timeout:28000,polling:100});
 const beforeMeet=await p.evaluate(()=>provenanceQA.read());assert.equal(beforeMeet.berries,7);assert.deepEqual(beforeMeet.field.haigen,[]);
 const meeting=await p.evaluate(()=>provenanceQA.meet());
 await p.waitForFunction(()=>provenanceQA.read().field.haigen.some(e=>e.kind==='berries'&&e.source==='inca'),undefined,{timeout:35000,polling:100});
 const p0=await p.evaluate(()=>provenanceQA.heard());console.log('NORMAL FIELD CONVERSATION',width,JSON.stringify({meeting,trace:p0.trace,received:p0.received,source:p0.source}));
 assert.deepEqual(p0.received,{...p0.source,source:'inca',detail:'Inca told me where she found berries.'});assert.ok(p0.trace.some(r=>r.speaker==='haigen'&&!r.learned)&&p0.trace.some(r=>r.speaker==='inca'&&r.learned&&r.safe));assert.equal(p0.read.berries,7);
 const plan=await p.evaluate(()=>provenanceQA.planChoice());console.log('REPORT PLANNER',width,JSON.stringify(plan));
 assert.ok(plan.without.ok&&plan.withMemory.ok&&plan.without.leader==='haigen'&&plan.withMemory.leader==='haigen');assert.notEqual(plan.without.id,plan.known);assert.equal(plan.withMemory.id,plan.known);assert.ok(plan.activeDelay>=45000&&plan.activeDelay<=105000);
 try{await p.waitForFunction(()=>!provenanceQA.expedition().active,undefined,{timeout:65000,polling:200});}catch(e){console.log('EXPEDITION WAIT',e.message);}
 const exp=await p.evaluate(()=>{provenanceQA.freeze();return provenanceQA.expedition()});console.log('EXPEDITION TRAVEL',width,JSON.stringify(exp));
 assert.ok(exp.trace.some(e=>e.stage===2),'No actual arrival');assert.ok(exp.harvested);assert.equal(exp.stock,9);assert.equal(exp.incaBerries,7); assert.ok(exp.bond?.memories.some(m=>m.kind==='expedition'));
 assert.ok(exp.dry,'Both siblings must physically traverse dry land');
 assert.ok(exp.competition,'A real merchant must be available for the competing optional visit');
 assert.ok(exp.watchProbe,'Watchdog boundary exercised during actual arrival');assert.equal(exp.watchProbe.route,'','An arrived sibling must clear completed route');assert.ok(!exp.trace.some(v=>v.stage===2&&v.recovery),'Intentional hold is not a stuck route');
 const arrived=exp.trace.filter(e=>e.stage===2);assert.ok(arrived.length>=8,'Hold together after gathering');
 assert.ok(arrived.every(e=>Math.hypot(e.h[0]-plan.withMemory.goal.x,e.h[1]-plan.withMemory.goal.y)<49&&Math.hypot(e.i[0]-plan.withMemory.incaGoal.x,e.i[1]-plan.withMemory.incaGoal.y)<49));
 assert.equal(exp.bond.trust,52);assert.equal(exp.bond.memories.filter(m=>m.kind==='expedition').length,1);
 assert.ok(Math.hypot(exp.start.haigen.x-arrived[0].h[0],exp.start.haigen.y-arrived[0].h[1])>200);
 assert.ok(Math.hypot(exp.start.inca.x-arrived[0].i[0],exp.start.inca.y-arrived[0].i[1])>150);
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.provenanceQA,null,{timeout:65000});
 const restored=await p.evaluate(id=>provenanceQA.restored(id),a.id);
 assert.deepEqual(restored.field,exp.field);assert.deepEqual(restored.bond,exp.bond);assert.equal(restored.stock,9);assert.equal(restored.incaBerries,7);assert.ok(restored.harvested);assert.ok(restored.delay>=80000&&restored.delay<=150000);assert.equal(restored.remaining,restored.delay);assert.deepEqual(restored.invalid,[0,0,0,0,0,0,0,150000]);
 const interrupt=await p.evaluate(()=>provenanceQA.interrupt());assert.ok(interrupt.plan.cooldown.eligible,JSON.stringify(interrupt.plan.cooldown));assert.ok(interrupt.plan.cooldown.remaining>0&&!interrupt.plan.cooldown.allowed&&!interrupt.plan.cooldown.started,JSON.stringify(interrupt.plan.cooldown));assert.ok(interrupt.plan.withMemory.ok);assert.ok(interrupt.orders.some(o=>o[0]==='bush'&&o[1]===a.id&&['haigen','inca'].includes(o[2])));
 await p.waitForFunction(()=>!provenanceQA.expedition().active,undefined,{timeout:5000,polling:100});
 const aborted=await p.evaluate(()=>provenanceQA.expedition());assert.ok(!aborted.harvested&&!aborted.trace.some(v=>v.stage===2));assert.equal(aborted.stock,7);assert.equal(aborted.incaBerries,5);assert.equal(aborted.bond.memories.filter(m=>m.kind==='expedition').length,1);
 console.log('EXPEDITION SAVE AND REAL MARKED-ORDER INTERRUPTION',width,JSON.stringify({restored,interrupt,aborted:{stock:aborted.stock,incaBerries:aborted.incaBerries,harvested:aborted.harvested,bond:aborted.bond}}));
 const berry=await p.evaluate(()=>berryMemoryQA.setup());
 await p.waitForFunction(()=>berryMemoryQA.read().bag>=2,undefined,{timeout:17000,polling:100});
 const f=await p.evaluate(()=>berryMemoryQA.finish());console.log('REAL AUTONOMOUS BERRY SOURCE AND MEMORY',width,JSON.stringify({berry,result:f}));
 assert.equal(f.actual.bag,2);assert.equal(f.actual.shared,7);assert.ok(f.actual.dry);
 assert.equal(f.actual.hidden,berry.initial.hidden);assert.ok(f.actual.real>berry.initial.real);
 assert.ok(Math.hypot(f.actual.actor.x-berry.start.x,f.actual.actor.y-berry.start.y)>30);
 assert.ok(Math.hypot(f.actual.actor.x-berry.real.x,f.actual.actor.y-berry.real.y)<=65);
 assert.equal(f.actual.field.length,1);assert.equal(f.actual.field[0].x,berry.real.x);assert.equal(f.actual.field[0].y,berry.real.y);
 assert.equal(f.actual.field[0].source,'experience');assert.ok(f.actual.field[0].at>berry.legacy.at);assert.deepEqual(f.actual.haigen,[]);
 assert.equal(f.double,false);assert.deepEqual(f.afterDuplicate,f.actual);assert.equal(f.without,berry.hidden.id);assert.equal(f.withMemory,berry.real.id);assert.ok(f.hiddenRejected);assert.equal(f.hiddenChoice,berry.hidden.id);
 assert.deepEqual(f.restored,f.actual);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.provenanceQA,null,{timeout:65000});
 const berryRestored=await p.evaluate(id=>provenanceQA.restored(id),berry.real.id);
 assert.deepEqual(berryRestored.field,{inca:f.actual.field,haigen:[]});assert.equal(berryRestored.incaBerries,2);assert.equal(berryRestored.stock,7);assert.ok(berryRestored.harvested);
 console.log('AUTONOMOUS BERRY MEMORY RELOAD',width,JSON.stringify(berryRestored));
 assert.deepEqual(errors,[]);await p.close();
}}finally{await b.close();}}
module.exports=runSiblingExpedition;
if(require.main===module)runSiblingExpedition().catch(e=>{console.error(e);process.exitCode=1;});
