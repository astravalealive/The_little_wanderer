'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8833/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Only use a disposable local game origin');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,tier] of [[390,844,1],[1024,768,5]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),src=await response.text(),m=' window.__v127Bridge={';assert.equal(src.split(m).length,2);
    await r.fulfill({response,body:src.replace(m,`
    window.moundWalkerQA={
     houseReady(tier){return !!cleanHouseArt[tier]?.naturalWidth;},
     staging(tier){
      pageSuspended=true;state.campTier=tier;state.campClearingDone=true;prepareHomeInteriors();
      state.autonomy=false;state.resting=false;chartSurvey=false;cameraDetached=false;controlledSibling='haigen';
      state.weather.mode='clear';state.weather.rain=0;
      state.daytime=2*180+42;state.wood=30;state.stone=30;state.twigs=30;
      state.structures=state.structures.filter(p=>p.kind!=='trailLantern'&&p.kind!=='campfire');
      delete state.moundWalkerLastNight;
      const route=campMoundRoutes[0],kev=grandBook.actors.kev;
      const authored=kevRouteBuild(kev,(kind,p,detail)=>{
       if(p.id!==route.lampId||!campMoundFitting(route,{...p,kind:'trailLantern'}))return null;
       const goal=kevGroundApproach(route.post,p);
       return goal?{kind,p,goal,detail,key:'qa:'+p.id}:null;
      });
      if(!authored)throw Error('No real authored fitting crosses the north route');
      Object.assign(kev,authored.goal);
      const fitted=kevDoGroundJob(kev,authored,state.residentClock);
      this.lamp=state.structures.find(p=>p.id===route.lampId);
      if(!this.lamp)throw Error('Kev could not actually fit the path torch: '+fitted);
      this.route=campMoundSelectRoute(route,this.lamp);this.fitted=fitted;
      if(!this.route)throw Error('The real installed fitting needs a dry route around it: '+JSON.stringify(this.lamp));
      const first=this.route.points[0],viewer=[140,175,215].flatMap(rad=>
       Array.from({length:12},(_,i)=>({x:first.x+rad*Math.cos(i*Math.PI/6),y:first.y+rad*Math.sin(i*Math.PI/6)}))).find(q=>{
        if(!campMoundDry(q)||campDistance(q.x,q.y)>740)return false;
        playerMotion.dir=trollFacing(first.x-q.x,first.y-q.y);
        Object.assign(state,q);
        return woodlandSightFrom(state,{day:390,night:350}).sees(first);
       });
      if(!viewer)throw Error('No real First Clearing approach point with line of sight');
      Object.assign(state,viewer);this.viewer={...viewer};cam.x=first.x;cam.y=first.y-70;
      state.daytime=2*180+142;
      const mam=grandBook.actors.nanny,runtime=grandparents.runtime.nanny;
      Object.assign(mam,{x:1450,y:1675,food:85,energy:81});runtime.pose='rest';
      this.sleeping={x:mam.x,y:mam.y,food:mam.food,energy:mam.energy,pose:runtime.pose};
      this.health=state.health;
      return {fitted,foot:[this.lamp.x,this.lamp.y],width:tier,route:this.route.points,valid:this.route.points.every((b,i)=>i>0?campMoundLine(this.route.points[i-1],b,campMoundDry):campMoundDry(b))};
     },
     watchObserver(){
      const old={x:incaActor.x,y:incaActor.y,ready:incaActor.ready,room:incaActor.room,napping:incaActor.napping,nightRest:incaActor.nightRest};
      const resting=state.resting,c=controlledSibling,watch=incaNightWatch;
      try{
       Object.assign(incaActor,this.viewer,{ready:true,room:null,napping:false,nightRest:false});
       state.resting=true;controlledSibling='inca';
       const manual=campMoundViewer()===incaActor;
       controlledSibling='haigen';incaNightWatch={from:null};
       const autonomic=campMoundViewer()===incaActor;
       incaNightWatch=null;
       return {manual,autonomic,withoutWatch:campMoundViewer()===null};
      }finally{
       Object.assign(incaActor,old);state.resting=resting;controlledSibling=c;incaNightWatch=watch;
      }
     },
     unfitted(){
      const original=state.structures;
      try{
       state.structures=original.filter(p=>p!==this.lamp);
       const route=campMoundRoute();
       this.unfittedRoute=route;
       return {name:route?.id,lamp:route?.lamp??null,barrier:!!route&&campMoundBarrier(route)};
      }finally{state.structures=original;}
     },
     light(){
      const kev=grandBook.actors.kev;
      const aim=kevGroundApproach(kev,this.lamp);
      if(!aim)throw Error('No actual dry footing to relight the north post');
      Object.assign(kev,aim);
      const wax=kevDoGroundJob(kev,{kind:'light',p:this.lamp,key:'qa:north-relight'},state.residentClock);
      return {wax,burning:torchPostBurning(this.lamp),touches:campMoundBarrier(this.route),closesFormerGap:!!this.unfittedRoute&&campMoundBarrier(this.unfittedRoute),age:state.daytime,burns:this.lamp.kevBurns};
     },
     dark(){
      this.lamp.lit=false;delete this.lamp.kevLitUntil;
      return {burning:torchPostBurning(this.lamp),name:campMoundRoute()?.id};
     },
     step(n){
      const trace=[];let maxStep=0,dry=true,last=null;
      for(let i=0;i<n;i++){
       time+=50;state.residentClock+=50;tickCampMoundWalker(50);
       const a=campMoundWalker.encounter;
       if(a){
        if(last)maxStep=Math.max(maxStep,dist(last,a));
        dry&&=campMoundDry(a);last={x:a.x,y:a.y};
        if(i%5===0)trace.push([i,a.phase,Math.round(dist(a,this.route.points[0]))]);
       }
      }
      const a=campMoundWalker.encounter,m=grandBook.actors.nanny,r=grandparents.runtime.nanny;
      return {a:a&&{x:a.x,y:a.y,phase:a.phase,cause:a.cause,from:dist(a,this.route.points[0])},
       last:state.moundWalkerLastNight??null,trace,maxStep,dry,viewerProtected:this.health===state.health,
       sleeperUnchanged:JSON.stringify({x:m.x,y:m.y,food:m.food,energy:m.energy,pose:r.pose})===JSON.stringify(this.sleeping),
       notice:$('toast').textContent};
     },
     frame(){
      const a=campMoundWalker.encounter;
      if(!a)throw Error('No encounter to see');
      cam.x=a.x;cam.y=a.y-64;playerMotion.dir=trollFacing(a.x-state.x,a.y-state.y);
      campMoundSightAt=0;tickCampMoundWalker(0);
      let shown=[];queueCampMoundWalker(shown,()=>true);draw();drawMoonlight();
      return {visible:shown.length,worldSight:campMoundSightVisible,fullNight:nightStrength()===1};
     },
     automatic(tier){
      const staged=this.staging(tier),lamp=this.lamp;
      // These are surveyed dry legal night-watch sites (not an encounter
      // injection). Each layout uses the actual north route and existing AI.
      const start={x:1643.4109709831462,y:1145.9688712531652,dir:'up'},sleep={x:1667.9987802678856,y:1237.7318247506266};
      if(!incaLand(start.x,start.y)||!incaWatchPoint(start)||!autoStand(sleep.x,sleep.y)||campDanger(start.x,start.y)||campDanger(sleep.x,sleep.y))return {found:false,why:'dry watch sites'};
      Object.assign(state,sleep,{resting:true,autonomy:false,playerInstruction:null,divineGoals:{}});
      controlledSibling='haigen';homeInside=false;incaStudy=null;incaNightForageUntil=0;incaMindRestored=true;
      const a=incaActor,m=incaMind(),n=m.needs,book=residentBook.actors.inca;
      Object.assign(a,start,{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,wait:0,foodPause:0,bedTravel:0});
      Object.assign(n,{energy:96,health:100,hunger:94});incaNightWatch=null;incaNightWatchDay=-1;delete m.nightWatchDuty;delete m.lastNightWatchDay;
      book.memory=book.memory.filter(e=>!['moundWitness','moundRepelled','torchLit'].includes(e.tag));
      for(const id of ['nanny','kev']){grandparents.runtime[id].pose='idle';grandparents.runtime[id].task=null;}
      amyTorchDuty=null;state.daytime=8*180+142;
      const health=state.health,stock=[state.wood,state.twigs,state.stone],first={x:a.x,y:a.y};
      time+=50;state.residentClock+=50;const watch=incaNightWatchTick(50,a,m,n),started=!!incaNightWatch;
      a.dir='up';let actual=null,visibleAt=null;
      for(let i=0;i<340;i++){
       time+=50;state.residentClock+=50;tickCampMoundWalker(50);
       const v=campMoundWalker.encounter;
       if(v&&v.phase==='advance'&&dist(a,v)>100&&dist(a,v)<177&&dist(state,v)<270&&incaMoundSeen(a,v)){
        actual=v;visibleAt={x:v.x,y:v.y};break;
       }
      }
      if(!watch||!started||!actual)return {found:false,why:'real watch/encounter',started,watch,viewer:campMoundViewer()===a,at:{x:a.x,y:a.y},scene:campMoundWalker.encounter&&{x:campMoundWalker.encounter.x,y:campMoundWalker.encounter.y,phase:campMoundWalker.encounter.phase}};
      // Another actual post claim (or a damaged fitting) is not a free
      // second job for Inca, even when she can see the existing route.
      const priorClaim=amyTorchDuty;amyTorchDuty={job:{p:lamp}};const claimedDenied=!incaMoundLamp(a,actual,incaWatchSleepers(a));amyTorchDuty=priorClaim;
      lamp.damaged=true;const damagedDenied=!incaMoundLamp(a,actual,incaWatchSleepers(a));lamp.damaged=false;
      // Facing away from this actual figure cannot yield firsthand knowledge.
      const prevDirection=a.dir;a.dir=trollFacing(a.x-actual.x,a.y-actual.y);
      time+=50;state.residentClock+=50;incaMoundWatch(incaNightWatch,a,m,incaWatchSleepers(a),50);
      const hiddenDenied=!book.memory.some(e=>e.tag==='moundWitness')&&!incaNightWatch?.moundWork;
      // The hidden-sight probe owns no movement. Let its real bounded
      // perception cooldown pass while the actual encounter advances.
      for(let i=0;i<14;i++){time+=50;state.residentClock+=50;tickCampMoundWalker(50);}
      a.dir=prevDirection;
      let walk=0,dry=true,minSeparation=Infinity,sought=false,litAt=null,repelled=false,retreat=0,oldScene=null;
      for(let i=0;i<400;i++){
       const old={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickCampMoundWalker(50);
       const scene=campMoundWalker.encounter;
       if(scene?.phase==='retreat'&&scene.cause==='light'){repelled=true;if(oldScene)retreat+=dist(scene,oldScene);oldScene={x:scene.x,y:scene.y};}
       incaNightWatchTick(50,a,m,n);const step=dist(a,old);walk+=step;dry&&=incaLand(a.x,a.y)&&!campDanger(a.x,a.y);
       if(scene&&step>.01)minSeparation=Math.min(minSeparation,dist(a,scene));
       sought||=!!incaNightWatch?.moundWork;
       if(torchPostBurning(lamp)&&!litAt)litAt=dist(a,lamp);
       if(repelled&&retreat>20&&book.memory.some(e=>e.tag==='moundRepelled'))break;
      }
      const witnessed=book.memory.filter(e=>e.tag==='moundWitness'&&e.via==='firsthand');
      const retreatMemory=book.memory.filter(e=>e.tag==='moundRepelled'&&e.via==='firsthand');
      const torchMemory=book.memory.filter(e=>e.tag==='torchLit'&&e.via==='firsthand'&&dist(e.location,lamp)<2);
      const result={found:true,staged:staged.valid,watch,hiddenDenied,claimedDenied,damagedDenied,visibleAt,first,walk,dry,minSeparation,sought,litAt,repelled,retreat,lit:torchPostBurning(lamp),barrier:campMoundBarrier(this.route),burns:lamp.kevBurns,sleeping:state.resting,health:state.health===health,stock:[state.wood,state.twigs,state.stone],before:stock,witnessed,retreatMemory,torchMemory,thought:m.thought};
      // A real lamp transaction at the reached spot must not leave a
      // phantom new flame, burn or knowledge when the save write fails.
      const savedLamp={...lamp};lamp.lit=false;delete lamp.kevLitUntil;
      const rawBefore=JSON.stringify({lamp,stock:[state.wood,state.twigs,state.stone],mind:book,memory:m.memories,thought:m.thought});
      const set=Storage.prototype.setItem;let denied=false;
      Storage.prototype.setItem=function(k,v){if(k==='wandererV127PreviewSave'&&!denied){denied=true;throw Error('QA interrupted local torch write');}return set.call(this,k,v);};
      let write=false;
      try{write=incaMoundLight(a,m,lamp,state.residentClock);}finally{Storage.prototype.setItem=set;}
      result.rollback=denied&&!write&&rawBefore===JSON.stringify({lamp,stock:[state.wood,state.twigs,state.stone],mind:book,memory:m.memories,thought:m.thought});
      // Retain the previous genuine lit state for the reload proof.
      Object.assign(lamp,savedLamp);
      if(!writeGameSave(true))throw Error('night watch save failure');return result;
     },
     persistedAuto(){return {last:state.moundWalkerLastNight,memory:residentBook.actors.inca.memory.filter(e=>['moundWitness','moundRepelled','torchLit'].includes(e.tag)).map(e=>e.tag)};},
     lookAway(){
      const a=campMoundWalker.encounter,first=this.route.points[0];
      if(!a)throw Error('No encounter to test visibility');
      const away=[190,225,255].flatMap(rad=>Array.from({length:12},(_,i)=>({x:a.x+rad*Math.cos(i*Math.PI/6),y:a.y+rad*Math.sin(i*Math.PI/6)})))
       .find(q=>campMoundDry(q)&&campDistance(q.x,q.y)<735);
      if(!away)throw Error('No second legal observation point');
      Object.assign(state,away);playerMotion.dir=trollFacing(away.x-a.x,away.y-a.y);
      campMoundSightAt=0;tickCampMoundWalker(0);
      const out=[];queueCampMoundWalker(out,()=>true);
      Object.assign(state,this.viewer);playerMotion.dir=trollFacing(first.x-state.x,first.y-state.y);
      return {visible:out.length};
     }
    };
    `+m)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.moundWalkerQA,null,{timeout:90000});
   await ready();
   // The route uses the earned house collision footprint, which changes from
   // its temporary fallback as the exterior image loads (notably at tier 5).
   await p.waitForFunction(t=>window.moundWalkerQA.houseReady(t),tier,{timeout:30000});
   const staged=await p.evaluate(t=>moundWalkerQA.staging(t),tier);
   assert.ok(staged.valid&&/put up a torch/.test(staged.fitted),JSON.stringify(staged));
   assert.deepEqual(await p.evaluate(()=>moundWalkerQA.watchObserver()),{manual:true,autonomic:true,withoutWatch:true});
   assert.deepEqual(await p.evaluate(()=>moundWalkerQA.unfitted()),{name:'north',lamp:null,barrier:false});
   const bright=await p.evaluate(()=>moundWalkerQA.light());
   assert.ok(bright.burning&&bright.touches&&bright.closesFormerGap&&bright.burns===1&&/lit .*lamp/.test(bright.wax),JSON.stringify(bright));
   const blocked=await p.evaluate(()=>moundWalkerQA.step(125));
   assert.equal(blocked.a,null,JSON.stringify(blocked));assert.equal(blocked.last,null);
   const dark=await p.evaluate(()=>moundWalkerQA.dark());
   assert.deepEqual(dark,{burning:false,name:'north'});
   const warned=await p.evaluate(()=>moundWalkerQA.step(55));
   assert.ok(warned.trace.some(([,s,d])=>s==='warn'&&d===0)&&warned.last===2&&/torch/.test(warned.notice),JSON.stringify(warned));
   const entered=await p.evaluate(()=>moundWalkerQA.step(100));
   assert.ok(entered.a?.phase==='advance'&&entered.a.from>85&&entered.maxStep<2.31&&entered.dry&&entered.sleeperUnchanged&&entered.viewerProtected,JSON.stringify(entered));
   const frame=await p.evaluate(()=>moundWalkerQA.frame());assert.deepEqual(frame,{visible:1,worldSight:true,fullNight:true});
   if(process.env.MOUND_QA_CAPTURE)await p.screenshot({path:process.env.MOUND_QA_CAPTURE+'/'+width+'-dark-lane.png'});
   assert.deepEqual(await p.evaluate(()=>moundWalkerQA.lookAway()),{visible:0});
   const relight=await p.evaluate(()=>moundWalkerQA.light());
   assert.ok(relight.burning&&relight.touches&&relight.burns===2&&/lit .*lamp/.test(relight.wax),JSON.stringify(relight));
   const turned=await p.evaluate(()=>moundWalkerQA.step(22));
   assert.ok(turned.a?.phase==='retreat'&&turned.a.cause==='light'&&turned.a.from<entered.a.from&&turned.dry,JSON.stringify(turned));
   const gone=await p.evaluate(()=>moundWalkerQA.step(250));
   assert.ok(!gone.a&&gone.viewerProtected&&gone.sleeperUnchanged,JSON.stringify(gone));
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   assert.equal(await p.evaluate(()=>moundWalkerQA.step(1).last),2,'The same night cannot reroll from reload');
   const automatic=await p.evaluate(t=>moundWalkerQA.automatic(t),tier);console.log('INCA MOUND',width,JSON.stringify(automatic));
   assert.ok(automatic.found&&automatic.staged&&automatic.watch&&automatic.hiddenDenied&&automatic.claimedDenied&&automatic.damagedDenied&&automatic.sought&&automatic.walk>18&&automatic.dry&&automatic.minSeparation>=89.9&&automatic.litAt<=62&&automatic.repelled&&automatic.retreat>20&&automatic.lit&&automatic.barrier&&automatic.burns===1&&automatic.sleeping&&automatic.health&&automatic.rollback,JSON.stringify(automatic));
   assert.equal(automatic.witnessed.length,1);assert.equal(automatic.retreatMemory.length,1);assert.equal(automatic.torchMemory.length,1);assert.deepEqual(automatic.stock,automatic.before);
   await p.reload({waitUntil:'domcontentloaded'});await ready();const remembered=await p.evaluate(()=>moundWalkerQA.persistedAuto());assert.equal(remembered.last,8);assert.ok(['moundWitness','moundRepelled','torchLit'].every(k=>remembered.memory.includes(k)));
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,height,JSON.stringify({tier,actuallyPlaced:staged.foot,approached:Math.round(entered.a.from),retreat:Math.round(entered.a.from-turned.a.from),dry:entered.dry,lookAwayHidden:true,sleeperUnchanged:true,reloadNight:2}));
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
