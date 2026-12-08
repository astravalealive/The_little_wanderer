'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.ok(s.includes(mark));
   await r.fulfill({response,body:s.replace(mark,`
    window.campRescueQA={
     rest(){
      Object.assign(state,{x:cottage.x+35,y:cottage.y+27,autonomy:true,daytime:115,energy:92,health:100,hunger:17,food:2,resting:true,campTier:1,playerInstruction:null,poisonMs:0});
      controlledSibling='haigen';homeInside=false;autoPause=autoRouteRetryAt=autoRecoveryUntil=haigenRestRetry=0;
      state.divineGoals={};haigenNightCampUntil=haigenNightVentureUntil=0;
      let prev=state.resting,flips=0;
      for(let i=0;i<140;i++){time+=50;autonomousTick(50);if(prev!==state.resting){flips++;prev=state.resting;}}
      const ate=state.food<2&&state.hunger>45,asleep=state.resting;
      const a=incaActor,n=incaMind().needs;
      Object.assign(a,{x:cottage.x+120,y:cottage.y+93,ready:true,room:'home',napping:true,nightRest:true,wait:0,bedTravel:0,activity:null});
      Object.assign(n,{energy:90,health:100,hunger:90});incaMindRestored=true;incaStudy=null;
      state.daytime=40;tickInca(50);
      const exits=!a.room&&!a.napping&&!a.nightRest;
      Object.assign(a,{napping:true,nightRest:false,room:null});n.energy=80;tickInca(50);
      return {ate,asleep,flips,exits,napFinished:!a.napping};
     },
     start(){
      const r=raftEnds();if(!r.ready)throw Error('Lake mooring not ready');
      Object.assign(state,{x:cottage.x+38,y:cottage.y+102,daytime:30,autonomy:true,resting:false,health:100,energy:95,hunger:95,raftBuilt:true,raftBerth:'shore',raftDock:null,raftAfloat:false,playerInstruction:null,steps:0,food:3});
      homeInside=false;controlledSibling='haigen';autoPause=autoRouteRetryAt=autoRecoveryUntil=0;autoResetNav();
      delete state.lakeRescuePassenger;delete state.lakeRescueLanding;delete state.lakeRescueStranded;
      Object.assign(lakeRescue,{nextCheck:0,target:null,seenAt:0,missingAt:0,guide:null,restored:true,retryAt:0});
      const dylan=rescuePet('rabbit');lakeRescuePlace(dylan,{x:r.b.x-22,y:r.b.y});
      Object.assign(incaActor,{x:state.x+55,y:state.y+25,room:null,ready:true,napping:false,nightRest:false,activity:null,petSearchAge:0,petSearchRetry:0});
      Object.assign(incaMind().needs,{energy:94,health:100,hunger:92});
      return this.read();
     },
     scout(){
      // Hold Haigen at camp and isolate Inca's actual optional search decision.
      // In the full scenario either sibling can notice first; both need not start.
      this.start();
      siblingExpedition=null;incaStudy=null;
      incaActor.route=null;incaActor.target=null;
      lakeRescue.target=rescuePet('rabbit');lakeRescue.missingAt=time-1800;
      const at={x:incaActor.x,y:incaActor.y};
      const mind=incaMind();
      let acted=false;
      for(let i=0;i<20;i++)acted=incaCheckMissingPet(50,incaActor,mind,mind.needs)||acted;
      return {acted,age:incaActor.petSearchAge,moved:dist(at,incaActor),thought:mind.thought};
     },
     read(){const p=rescuePet('rabbit'),r=raftEnds();return {h:[state.x,state.y],i:[incaActor.x,incaActor.y],d:[p.x,p.y],seen:lakeRescue.seenAt,
      guide:!!lakeRescue.guide,afloat:state.raftAfloat,berth:state.raftBerth,dock:r.a,landed:state.lakeRescueLanding?.kind==='rabbit',
      savedStranded:state.lakeRescueStranded?.kind||null,search:incaActor.petSearchAge||0,autonomy:state.autonomy};},
     run(n){
      const trace=[];let sawSearch=false,heard=false,saved=false,boarded=false;
      for(let k=0;k<n;k++){
       update(50);tickInca(50);
       const p=this.read();sawSearch||=p.search>0;heard||=p.seen===-1;saved||=p.savedStranded==='rabbit';boarded||=p.afloat;
       if(k%100===0)trace.push(p);
       if(p.landed)return {sawSearch,heard,saved,boarded,trace,last:p};
      }
      return {sawSearch,heard,saved,boarded,trace,last:this.read()};
     }
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.campRescueQA,null,{timeout:60000});
  const r=await p.evaluate(()=>campRescueQA.rest());
  assert.deepEqual(r,{ate:true,asleep:true,flips:2,exits:true,napFinished:true});
  const scout=await p.evaluate(()=>campRescueQA.scout());
  assert.ok(scout.acted&&scout.age>0&&scout.moved>0&&scout.thought.includes('missing'),JSON.stringify(scout));
  const before=await p.evaluate(()=>campRescueQA.start());
  assert.ok(Math.hypot(before.h[0]-before.dock.x,before.h[1]-before.dock.y)>700);
  const rescue=await p.evaluate(()=>campRescueQA.run(2200));
  assert.ok(rescue.heard&&rescue.saved&&rescue.boarded&&rescue.last.landed,JSON.stringify(rescue));
  assert.deepEqual(errors,[]);
  console.log('PASS camp-start rescue and real sleep transitions',width,height,JSON.stringify({r,scout,sawSearch:rescue.sawSearch,before,after:rescue.last}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
