'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:res,body:s.replace(k,`
 window.sentryQA={
  setup(){
   close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;idleTime=0;state.daytime=20;state.campClearingDone=true;state.residentClock=Math.max(state.residentClock,20000);
   endBrianSentry();delete state.uncleBrian.sentryDay;
   brianSentryRun.retry=0;brianMindTrip=null;brianMindRuntime.retry=0;brianJourney=null;brianTrail=null;endHeadSeat('brian');releaseBrianEveningGuest();
   const a=brianActor,m=residentBook.actors.brian;
   Object.assign(a,brianSpot(2),{ready:true,inside:false,moving:false,path:[],wait:0,index:2});
   Object.assign(m.needs,{food:92,energy:95,health:96,knowledge:88,company:90});m.decision=null;m.decisionAt=null;
   state.brianLakeVoyage={port:'camp',phase:'moored',progress:0,deck:0};
   // Keep the known story and family duties eligible. The early daylight
   // phase precedes Brian's real Knowledge Stone outing.
   state.x=cottage.x;state.y=cottage.y+180;
   saveBrian();return {start:this.read(),survey:brianSentryPath(a,sentryStand()).length,phase:kevGroundPhase(),danger:campDanger(a.x,a.y),goalDanger:campDanger(sentryStand().x,sentryStand().y)};
  },
  read(){const a=brianActor,q=brianSentryDuty(),p=sentryStand(),m=residentBook.actors.brian;
   return {actor:{x:a.x,y:a.y,moving:a.moving},goal:p,phase:q?.phase||null,until:q?.until??null,home:q?.home??null,day:state.uncleBrian?.sentryDay??null,clock:state.residentClock,gameDay:state.daytime,dry:brianDry(a.x,a.y),distance:dist(a,p),campDist:campDistance(a.x,a.y),status:brianSentryStatus(),food:m.needs.food,energy:m.needs.energy,ledger:[state.wood,state.stone,state.gold,state.food],facts:m.memory.filter(e=>e.target==='woodland-sentry'||e.tag==='dryPath').map(e=>({target:e.target,tag:e.tag,location:e.location,at:e.at})),last:[m.lastAction,m.lastOutcome,m.lastTarget],inca:incaActor.room,ready:a.ready};},
  step(want,max=1500){
   let n=0,travel=0,maxStep=0,dry=true,last={...brianActor},current;
   // Invoke the real NPC tick at its actual 50ms cap, advancing only the
   // simulation clock for a bounded deterministic disposable test.
   while(n++<max){state.residentClock+=50;time+=50;state.daytime+=.0075;tickBrian(50);current=this.read();
    const d=dist(last,brianActor);travel+=d;maxStep=Math.max(d,maxStep);dry&&=current.dry;last={...brianActor};
    if(want==='return-done'?!current.phase&&current.campDist<500:current.phase===want)break;}
   save();return {n,travel,maxStep,dry,current};
  },
  camera(){const p=sentryStand();cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=p.x;cam.y=p.y-40;setCameraZoom(.95);return this.read()},
  needs(food){residentBook.actors.brian.needs.food=food;save();return this.read()},
  // Put a real existing hostile at the surveyed goal, then restore it.
  threat(){const goal=sentryStand(),b=[...beasts,...regionalWildlife].find(b=>animalAlive(b)&&hostileWildlife(b));if(!b)return null;const old={x:b.x,y:b.y};Object.assign(b,goal);try{return {danger:campDanger(goal.x,goal.y),...this.step('return-done',700)}}finally{Object.assign(b,old)}},
  late(){/* Reproduce an existing save after Brian has already met Jager. */state.jager={version:1,phase:'bonded',x:brianActor.x+50,y:brianActor.y+35};jager.appearance=-Infinity;state.daytime=Math.floor(state.daytime/180)*180+85;return this.step('return-done',1000)},
  oldSite(){state.woodlandSentrySite=5;save();return {actor:{x:state.x,y:state.y},ledger:this.read().ledger}},

  menu(){sentryPanel();return this.read()},
  ready(){return woodlandSentryReviewed&&woodlandSentry&&brianActor.ready}
 };
 `+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.sentryQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});await p.waitForFunction(()=>sentryQA.ready(),undefined,{timeout:120000});
 const setup=await p.evaluate(()=>sentryQA.setup());console.log('SETUP',width,JSON.stringify(setup));assert.ok(setup.survey>0&&!setup.danger&&!setup.goalDanger);
 const approach=await p.evaluate(()=>sentryQA.step('approach',100));console.log('APPROACH',width,JSON.stringify(approach));assert.equal(approach.current.phase,'approach');assert.ok(approach.current.distance>700);
 const arrival=await p.evaluate(()=>sentryQA.step('watch',800));console.log('ARRIVAL',width,JSON.stringify(arrival));assert.equal(arrival.current.phase,'watch');assert.ok(arrival.dry&&arrival.travel>700&&arrival.maxStep<=5.3&&arrival.current.distance<8);
 assert.equal(arrival.current.status,'Brian is keeping watch here.');assert.deepEqual(arrival.current.ledger,setup.start.ledger);
 await p.evaluate(()=>sentryQA.camera());await p.waitForTimeout(700);if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'watch-'+width+'.png')});
 const watched=await p.evaluate(()=>sentryQA.menu());await p.getByText('Brian is keeping watch here.',{exact:true}).waitFor();await p.locator('#closeBtn').tap();assert.equal(watched.phase,'watch');
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.sentryQA&&sentryQA.ready(),undefined,{timeout:120000});
 const restored=await p.evaluate(()=>sentryQA.read());console.log('RESTORED',width,JSON.stringify(restored));assert.equal(restored.phase,'watch');assert.ok(restored.distance<8);assert.equal(restored.day,arrival.current.day);
 if(width===390){const food=await p.evaluate(()=>sentryQA.needs(46));assert.ok(food.food<48);}
 const home=await p.evaluate(()=>sentryQA.step('return-done',1300));console.log('RETURN',width,JSON.stringify(home));assert.equal(home.current.phase,null);assert.ok(home.dry&&home.travel>700&&home.maxStep<=5.3&&home.current.campDist<500);
 assert.equal(home.current.day,arrival.current.day);assert.ok(home.current.status.includes('unstaffed'));assert.deepEqual(home.current.ledger,arrival.current.ledger);if(width===1024)assert.deepEqual(home.current.last,['patrol','done','woodland-sentry']);
 const after=await p.evaluate(()=>sentryQA.step('approach',150));assert.notEqual(after.current.phase,'approach');
 // Late daylight and actual danger must interrupt the duty, with no instant move.
 const next=await p.evaluate(()=>{sentryQA.setup();return sentryQA.step('approach',100)});assert.equal(next.current.phase,'approach');
 const interrupted=await p.evaluate(()=>sentryQA.threat());console.log('THREAT',width,JSON.stringify(interrupted));assert.ok(interrupted?.danger&&interrupted.dry&&interrupted.maxStep<=5.3&&interrupted.current.phase===null&&interrupted.current.distance>700);
 const next2=await p.evaluate(()=>{sentryQA.setup();return sentryQA.step('watch',800)});assert.equal(next2.current.phase,'watch');
 const late=await p.evaluate(()=>sentryQA.late());console.log('LATE',width,JSON.stringify(late));assert.ok(late.current.phase===null&&late.dry&&late.travel>700&&late.current.campDist<500);
 const old=await p.evaluate(()=>sentryQA.oldSite());await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.sentryQA&&sentryQA.ready(),undefined,{timeout:120000});const relocated=await p.evaluate(()=>sentryQA.read());assert.deepEqual(relocated.goal,arrival.current.goal);assert.deepEqual(relocated.ledger,old.ledger);console.log('OLD SITE',width,relocated.goal);assert.deepEqual(errors,[]);console.log('PASS',width);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
