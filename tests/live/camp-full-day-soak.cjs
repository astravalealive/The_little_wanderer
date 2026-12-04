'use strict';
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','disposable local game only');
const smoke=process.env.CAMP_SOAK_SMOKE==='1';
const minimum=smoke?25000:20*60_000,deadline=smoke?40000:34*60_000,interval=smoke?1000:4000;
const key='wandererV127PreviewSave';
const fixture={...base,autonomy:true,daytime:10,campTier:1,campClearingDone:true,
 food:12,wood:27,woodStorageTier:1,woodStored:60,coopTier:1,nestEggs:5,eggs:0,
 individualNeedsV1:true,energy:92,health:100,hunger:88,lastSavedAt:0,
 incaMind:{...base.incaMind,needs:{...base.incaMind.needs,hunger:88,energy:94}},
 campChoreNext:{store:'haigen',eggs:'inca'},campChoreJournal:[],campChoreSerial:0};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try {
  const page=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,fixture,origin})=>{
   if(location.origin!==origin)return;
   if(!sessionStorage.getItem('campSoakSeeded')){
    localStorage.setItem(key,JSON.stringify(fixture));
    sessionStorage.setItem('campSoakSeeded','1');
   }
  },{key,fixture,origin:url.origin});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>
   r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),engine=await response.text(),mark=' window.__v127Bridge={';
   const decision='function autonomousTick(dt){';
   assert.ok(engine.includes(decision));
   const source=engine.replace(decision,decision+`
    if(time<window.campSoakMorningUntil&&!window.campSoakRouteProof){
     const carried=state.wood,stored=state.woodStored;
     autoCampChores(dt);
     const e=(state.campChoreJournal||[]).find(e=>e.owner==='haigen'&&e.job==='store');
     if(e)window.campSoakRouteProof={carried:carried-state.wood,stored:state.woodStored-stored,
      atStore:dist(state,woodPlot),fromCottage:dist(state,cottage),entry:e};
     return;
    }`);
   assert.ok(source.includes(mark));
   await r.fulfill({response,body:source.replace(mark,`
    window.campSoakStageMorning=()=>{
     const a=Math.atan2(woodPlot.y-cottage.y,woodPlot.x-cottage.x);
     const p=[430,410,455,390].flatMap(r=>[0,.19,-.19,.35,-.35].map(delta=>({
      x:cottage.x+Math.cos(a+delta)*r,y:cottage.y+Math.sin(a+delta)*r
     }))).find(p=>incaLand(p.x,p.y)&&!campDanger(p.x,p.y));
     if(!p)throw new Error('No clear trail from camp towards timber storage');
     // A ready morning job, not a grant or a hand-placed journal entry.
     // Leave travel, lock ownership, inventory and sleep to the game.
     Object.assign(state,p,{autonomy:true,daytime:10,resting:false,
      wood:27,woodStored:60,woodStorageTier:1,hunger:88,energy:92,food:12,playerInstruction:null});
     state.campChoreNext.store='haigen';
     autoPause=0;autoRouteRetryAt=0;autoRecoveryUntil=0;
     window.campSoakMorningUntil=time+40000;
     autoDestination=null;autoWaypoint=null;autoResetNav();
     return {home:dist(state,cottage),store:dist(state,woodPlot),claim:campChoreEligible('store','haigen',performance.now()),
      siteHome:dist(woodPlot,cottage)};
    };
    window.campSoakReport=()=>{
     const n=state.incaMind?.needs, claims=[...campChoreClaims].map(([job,c])=>[job,c.owner]);
     return {routeProof:window.campSoakRouteProof??null,day:state.daytime,phase:(state.daytime%180+180)%180,
      nearCamp:Math.round(dist(state,cottage)),nearStore:Math.round(dist(state,woodPlot)),actor:[state.x,state.y,incaActor.x,incaActor.y],time,
      haigenSleep:!!state.resting,incaSleep:!!(incaActor.napping||incaActor.nightRest||incaActor.room==='ship'),
      energy:state.energy,incaEnergy:n?.energy,alive:state.health>0&&n?.health>0,
      autoJob:autoJobId,incaActivity:incaActor.activity?.kind||null,claims,
      stock:Object.fromEntries(['wood','woodStored','food','eggs','vegetables','berries','stone'].map(k=>[k,state[k]])),
      woodCapacity:woodStoreLimit(),journal:state.campChoreJournal||[],
      saveError:window.__haigenLastSaveError||null,saveBlocked:!!window.__haigenSaveWriteBlocked,
      dirty:document.visibilityState!=='visible'||$('overlay').classList.contains('open'),
      error:$('worldError').style.display==='none'?null:$('worldError').textContent};
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.campSoakReport,null,{timeout:45000});
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});await ready();
  const stage=await page.evaluate(()=>campSoakStageMorning());
  assert.ok(stage.claim&&stage.home<510&&stage.store>112&&stage.siteHome-112>510,JSON.stringify(stage));
  console.log('Morning timber approach '+JSON.stringify(stage));
  const read=()=>page.evaluate(key=>({now:campSoakReport(),saved:JSON.parse(localStorage.getItem(key)||'null')}),key);
  const first=(await read()).now,start=performance.now(),jobs=new Set(),seen=new Map();
  let stationaryChore=null;
  let sampled=0,haigenBed=null,incaBed=null,haigenWake=false,incaWake=false,lastWrite=0,saves=0,elapsed=0,latest;
  const campJobs=new Set(['store','eggs','fire']),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  do{
   await page.waitForTimeout(interval);
   elapsed=performance.now()-start;
   const {now,saved}=await read();latest=now;sampled++;
   assert.deepEqual(errors,[]);
   assert.ok(!now.saveError&&!now.saveBlocked&&!now.error&&!now.dirty,JSON.stringify(now));
   assert.ok(now.actor.every(Number.isFinite)&&Number.isFinite(now.incaEnergy)&&now.alive,'both siblings have valid live state');
   assert.ok(Object.values(now.stock).every(v=>Number.isFinite(v)&&v>=0),'no invalid inventory values');
   assert.ok(now.stock.woodStored<=now.woodCapacity&&now.stock.eggs<=10,'stock stays inside storage bounds');
   assert.equal(now.claims.length,new Set(now.claims.map(x=>x[0])).size,'the siblings never hold the same work lock');
   assert.deepEqual(now.journal.map(e=>e.id),[...new Set(now.journal.map(e=>e.id))].sort((a,b)=>a-b),'duplicate or reordered camp transactions');
   for(const e of now.journal){
    assert.ok(campJobs.has(e.job)&&['inca','haigen'].includes(e.owner));
    if(seen.has(e.id))assert.ok(eq(e,seen.get(e.id)),'recorded transaction changed');
    else seen.set(e.id,e);
   }
   if(now.autoJob)jobs.add(now.autoJob);
   const stuckTask=/(?:store|deposit|eggs|fire)/.test(now.autoJob)&&!now.haigenSleep;
   if(stuckTask){
    const [x,y]=now.actor,k=now.autoJob;
    if(!stationaryChore||k!==stationaryChore.k||Math.hypot(x-stationaryChore.x,y-stationaryChore.y)>15||
      stationaryChore.done!==seen.size)stationaryChore={k,x,y,at:elapsed,done:seen.size};
    assert.ok(elapsed-stationaryChore.at<100000,'stalled in the same camp chore for 100 seconds: '+k);
   }else stationaryChore=null;
   const night=now.phase>=90&&now.phase<162;
   if(night&&now.haigenSleep)haigenBed??=now.day;
   if(night&&now.incaSleep)incaBed??=now.day;
   if(haigenBed&&now.day>180*Math.ceil(haigenBed/180)&&!now.haigenSleep)haigenWake=true;
   if(incaBed&&now.day>180*Math.ceil(incaBed/180)&&!now.incaSleep)incaWake=true;
   if(saved?.lastSavedAt>lastWrite){saves++;lastWrite=saved.lastSavedAt;}
   if(elapsed>15000)assert.ok(Date.now()-lastWrite<20000,'autosave must keep progressing');
   if(sampled===1||sampled%15===0)console.log('Camp sample '+JSON.stringify({elapsed:Math.round(elapsed/1000),
    phase:Math.round(now.phase),campDistance:now.nearCamp,storeDistance:now.nearStore,task:now.autoJob,transactions:seen.size,
    sleep:[now.haigenSleep,now.incaSleep],stock:now.stock,saves}));
  }while(elapsed<deadline&&(elapsed<minimum||(!smoke&&latest.day<first.day+180)));
  const summary={routeProof:latest.routeProof,wallSeconds:Math.floor(elapsed/1000),gameClock:Math.round(latest.day-first.day),saves,
   jobs:[...jobs],transactions:[...seen.values()],haigenBed,incaBed,haigenWake,incaWake,final:latest.stock};
  console.log('Camp soak summary '+JSON.stringify(summary));
  assert.ok(elapsed>=minimum&&saves>1,'active page ran and kept saving');
  const timber=[...seen.values()].filter(e=>e.job==='store');
  assert.ok(timber.some(e=>e.owner==='haigen'&&e.day%180<72&&e.detail===20),
   'Haigen reaches the timber store beyond the former camp radius and deposits 20 wood exactly once');
  const proof=latest.routeProof;
  assert.ok(proof&&proof.atStore<=112&&proof.fromCottage>510,'deposit happens at the actual distant store');
  assert.deepEqual([proof.carried,proof.stored,proof.entry.detail],[20,20,20],'conserved carried and stored wood');
  if(!smoke){
   assert.ok(latest.day>=first.day+180,'one full simulated day while real browser was running');
   assert.ok(seen.size&&[...seen.values()].some(e=>e.day%180<72),'at least one completed daylight camp chore');
   assert.ok(haigenBed&&incaBed&&haigenWake&&incaWake,'both siblings rested overnight and woke the next morning');
  }
  console.log(smoke?'Fixture smoke passed; not a 20-minute soak.':'Uninterrupted camp soak passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
