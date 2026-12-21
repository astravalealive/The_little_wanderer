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
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,height,JSON.stringify({tier,actuallyPlaced:staged.foot,approached:Math.round(entered.a.from),retreat:Math.round(entered.a.from-turned.a.from),dry:entered.dry,lookAwayHidden:true,sleeperUnchanged:true,reloadNight:2}));
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
