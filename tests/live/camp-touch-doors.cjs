/* Touch only the cottage doorway or the wreck's real steps, with the right owner. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8801/haigen.html');
assert.equal(url.hostname,'127.0.0.1');const out=process.env.CAMP_DOOR_QA_OUT;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=process.env.WEBKIT_EXE?await webkit.launch({executablePath:process.env.WEBKIT_EXE}):await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height,tiers] of (process.env.FIRST_ONLY?[[390,844,[2]]]:[[390,844,[2,5]],[844,390,[3,4]],[1024,768,[5]]]).filter(([w])=>!process.env.CAMP_TOUCH_WIDTH||w===Number(process.env.CAMP_TOUCH_WIDTH))){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:3}),errors=[];
  let hallRequests=0;
  await p.route('**/assets/hall-of-visions-base.png',r=>{hallRequests++;return r.continue();});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=process.env.CAMP_DOOR_ENGINE?fs.readFileSync(process.env.CAMP_DOOR_ENGINE,'utf8'):await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    let campTapBefore=null,campTapReport=null,campTouchPoint=null;
    gameCanvas.addEventListener('pointerdown',e=>{
     const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
     const x=cam.x+((e.clientX-r.left)*W/r.width-W/2)/z;
     const y=cam.y+((e.clientY-r.top)*H/r.height-H/2)/z;
     const door=campDoorAdapters().find(d=>d.hit(x,y));
     campTouchPoint={x,y,door:door?.id||null};
    },true);
    const doorPair=()=>({h:[state.x,state.y],i:[incaActor.x,incaActor.y]});
    gameCanvas.addEventListener('pointerup',()=>{campTapBefore=doorPair();},true);
    gameCanvas.addEventListener('pointerup',()=>{campTapReport={before:campTapBefore,after:doorPair()};});
    window.campDoorQA={
     loseTap(kind){
      const id=90567,event=new PointerEvent(kind,{pointerId:id,pointerType:'touch',bubbles:true});
      // An OS or UI interruption can end capture without a canvas pointer-up.
      // Model the already-registered gesture, then emit the native event.
      homesteadTap.set(id,{valid:true,x:92,y:150});
      cameraTouches.set(id,{x:92,y:150});
      if(kind==='pointerup')document.body.dispatchEvent(event);else gameCanvas.dispatchEvent(event);
      return {queued:homesteadTap.has(id),camera:cameraTouches.has(id)};
     },
     stalePrimary(){
      homesteadTap.set(90568,{valid:true,x:92,y:150,pointerType:'touch'});
     },
     pointerPair(){return campTapReport;},
     touchPoint(){return campTouchPoint;},
     expected(kind,part){
      if(kind==='home'){
       const g=homeExteriorGeometry();
       return part==='roof'?{x:g.doorX+10,y:g.doorTop-23}:{x:g.doorX,y:(g.doorTop+g.stepY)/2};
      }
      const s=landingSite();
      return part==='roof'?{x:s.x-110,y:s.y+107}:{x:s.x-11,y:s.y+173};
     },
     shot(x,y){
      const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];
     },
     point(kind,part){
      if(part==='exit'||part==='repair'){
       const r=gameCanvas.getBoundingClientRect(),d=part==='exit'?visitorDoor:shipRepairHit&&{x:shipRepairHit.x,y:shipRepairHit.y,w:0,h:0};
       if(!d)return null;
       return [r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];
      }
      const {x,y}=this.expected(kind,part);
      return this.shot(x,y);
     },
     snapshot(){
      return {tier:state.campTier,who:controlledSibling,room:visitorRoom,physical:campDoorRoom?{...campDoorRoom}:null,
       queued:campDoorWalk?.who||null,save:state.campDoorVisit||null,h:[state.x,state.y],i:[incaActor.x,incaActor.y],
       haigenOnDry:incaLand(state.x,state.y),incaOnDry:incaLand(incaActor.x,incaActor.y),
       overlay:$('overlay').classList.contains('open'),toast:$('toast').textContent};
     },
     setup(kind,who,tier,mode='near'){
      if(campDoorRoom)finishCampDoor();
      if(incaVisit)finishIncaVisit();homeInside=false;visitorRoom=null;campDoorWalk=null;campDoorReadyAt=0;
      if($('overlay').classList.contains('open'))close();
      state.campTier=tier;housePreviewTier=0;state.daytime=48;state.autonomy=false;state.resting=false;controlledSibling=who;
      if(kind==='ship')landingSite().restored=false;
      const door=campDoorAdapters().find(d=>d.id===kind);if(!door)throw Error('Missing camp door '+kind);
      const foot=campDoorFoot(door);if(!foot)throw Error('No safe apron '+kind);
      const est={x:foot.x,y:foot.y+96},off=[[400,410],[434,360],[350,495],[360,320],[590,390],[-480,400]]
       .map(([x,y])=>({x:cottage.x+x,y:cottage.y+y})).find(p=>incaLand(p.x,p.y)&&dist(p,foot)>430);
      if(!off)throw Error('No dry other-sibling fixture');
      const a=mode==='far'?off:(mode==='walk'||mode==='walkSurvey')?est:foot;
      if(!incaLand(a.x,a.y)||(mode==='walk'||mode==='walkSurvey')&&!campDoorDryLine(a,foot))throw Error('Unexpected fixture terrain '+JSON.stringify({mode,a,foot}));
      Object.assign(state,who==='haigen'?a:off);
      Object.assign(incaActor,who==='inca'?a:off,{ready:true,room:null,napping:false,moving:false});
      incaMind().position={x:incaActor.x,y:incaActor.y,room:null};incaMindRestored=true;
      state.forgottenLanding.restored=false;
      // Pan the survey to open art, not to a position coincident with the landscape stick.
      Object.assign(cam,mode==='far'?{x:door.feet.x+(W/H>1.45?155:-70),y:door.feet.y-91}:a);
      // Hold recentering after fixture placement until the next real pointerdown.
      // That handler releases the hold normally and owns the camera during touch.
      cameraDetached=mode==='far'||mode.endsWith('Survey');chartSurvey=cameraDetached;
      cameraReleaseAt=Infinity;cameraLastPanAt=performance.now();
      return this.snapshot();
     },
     persist(){save();},
     stock(wood,stone){
      // A separate campfire is already stocked so grandparents cannot legitimately
      // debit its five wood and two stone while this fixture asserts wreck-only costs.
      let fire=campsiteFire();
      if(!fire){fire={...firstFire,kind:'campfire'};state.structures.push(fire);}
      Object.assign(fire,{loaded:true,lit:true,fuel:1200});
      // The ship-only fixture is not also buying or replacing camp lamps or clearing a path.
      state.kevGroundDay=Math.floor(state.daytime/180);
      // The fixture starts with his chair already made. Otherwise Kev can
      // spend four real logs while loading art between repair assertions.
      grandBook.chair=true;grandBook.chairAt??={...grandparents.sites.chair};
      if(['grounds','build'].includes(grandparents.runtime.kev.task?.kind))grandparents.runtime.kev.task=null;
      Object.assign(state,{wood,stone,twigs:0});
     },
     repair(){const ship=landingSite();return {stage:longshipStage(ship),restored:ship.restored,fire:ship.hearth?.loaded,wood:state.wood,stone:state.stone,tier:state.campTier,r:campDoorRoom?.who||null,out:!campDoorRoom&&incaLand(nikoActor().x,nikoActor().y)};},
     hallView(walk=false){
      const p=landingSite();Object.assign(cam,{x:p.x,y:p.y+230});
      cameraLastPanAt=performance.now();cameraDetached=!walk;chartSurvey=false;cameraReleaseAt=Infinity;
      if(walk){
       const door=campDoorAdapters().find(d=>d.id==='hall'),f=door&&campDoorFoot(door);
       if(!f)throw Error('Restored Hall has no dry doorstep');
       const a=controlledSibling==='inca'?incaActor:state;Object.assign(a,f,{ready:true,room:null});
       if(controlledSibling==='inca'){incaMind().position={...f,room:null};incaMindRestored=true;}
      }
     },
     testAuto(){
      const ship=landingSite(),pos=campDoorFoot(campDoorAdapters().find(d=>d.id==='ship'));
      Object.assign(state,pos,{wood:60,stone:15,health:100,energy:100,hunger:100,daytime:53});
      delete ship.repairStage;delete ship.lastRepairTime;
      const steps=[];
      for(let i=0;i<3;i++){
       const old=longshipStage(ship);landingWork(32);
       steps.push({before:old,after:longshipStage(ship),wood:state.wood,stone:state.stone});
       if(i<2){
        if(landingWork(32)||longshipStage(ship)!==old+1)throw Error('Autonomy skipped a repair stage');
        state.daytime+=1.6;
       }
      }
      return {steps,snapshot:this.repair()};
     },
     hallArtReady(){return !!(landingHall.complete&&landingHall.naturalWidth);},
     artReady(){return !!(cleanHouseArt[2]?.naturalWidth&&cleanHouseArt[3]?.naturalWidth&&cleanHouseArt[4]?.naturalWidth&&cleanHouseArt[5]?.naturalWidth&&landingWreck.naturalWidth);}
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.campDoorQA?.artReady()&&window.__v127UIReady,undefined,{timeout:60000});
  await ready();
  assert.equal(hallRequests,0,'Fresh camp must not download the finished facade');
  const snap=()=>p.evaluate(()=>campDoorQA.snapshot()),still=(a,b,who)=>{
   if(who==='inca')assert.deepEqual(a.h,b.h,'Haigen stays outside and is not teleported');
  },checkPointerPair=async who=>{
   const {before,after}=await p.evaluate(()=>campDoorQA.pointerPair()),other=who==='inca'?'h':'i';
   assert.deepEqual(before[other],after[other],'Door touch must not move the other sibling');
  };
  const tap=async(kind,part)=>{
   if(part==='exit'||part==='repair')await p.waitForFunction(([kind,part])=>campDoorQA.point(kind,part),[kind,part]);
   const pos=await p.evaluate(([kind,part])=>campDoorQA.point(kind,part),[kind,part]);
   const hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos);
   assert.equal(hit,'game',JSON.stringify({width,kind,part,pos,hit}));
   const exterior=kind==='home'&&(part==='roof'||part==='door');
   const intended=exterior&&await p.evaluate(([kind,part])=>campDoorQA.expected(kind,part),[kind,part]);
   if(exterior&&process.env.CAMP_DOOR_TAP_DELAY)await p.waitForTimeout(+process.env.CAMP_DOOR_TAP_DELAY);
   await p.touchscreen.tap(...pos);
   if(exterior){
    const reached=await p.evaluate(()=>campDoorQA.touchPoint());
    const evidence=JSON.stringify({width,kind,part,intended,reached});
    if(process.env.CAMP_DOOR_TAP_DELAY)console.log('Camp physical hit',evidence);
    assert.ok(reached&&Math.hypot(reached.x-intended.x,reached.y-intended.y)<4,'Touch missed its framed pixel: '+evidence);
    assert.equal(reached.door,part==='door'?'home':null,'Doorway classification at actual event: '+evidence);
   }
  };
  for(const tier of tiers)for(const who of ['haigen','inca']){
   const before=await p.evaluate(([who,tier])=>campDoorQA.setup('home',who,tier),[who,tier]);
   await tap('home','roof');assert.equal((await snap()).physical,null,'Roof is not a doorway');
   const actual=await p.evaluate(([who,tier])=>campDoorQA.setup('home',who,tier),[who,tier]);
   if(tier===tiers[0]){
    // First hydrate a genuinely missed capture termination. The next event
    // is a real touchscreen tap, not a direct invocation of the door.
    const kind=who==='inca'?'pointerup':'lostpointercapture';
    const lost=await p.evaluate(ev=>campDoorQA.loseTap(ev),kind);
    if(process.env.CAMP_DOOR_EXPECT_RECOVERY!=='0')assert.deepEqual(lost,{queued:false,camera:false},kind);
    // A missing event altogether must not poison the next new primary touch.
    if(process.env.CAMP_DOOR_EXPECT_RECOVERY!=='0')await p.evaluate(()=>campDoorQA.stalePrimary());
   }
   await tap('home','door');
   const entered=await snap();assert.equal(entered.physical?.who,who,JSON.stringify({width,tier,who,entered}));
   assert.equal(entered.physical?.kind,'home');await checkPointerPair(who);still(actual,entered,who);
   if(out&&tier===tiers[0])await p.screenshot({path:path.join(out,who+'-home-'+width+'.png')});
   if(tier===tiers[0]){
    await p.reload({waitUntil:'domcontentloaded'});await ready();const reload=await snap();
    assert.equal(reload.physical?.who,who);assert.equal(reload.physical?.kind,'home');still(entered,reload,who,'reload');
   }
   await tap('home','exit');const exit=await snap();assert.equal(exit.physical,null);assert.equal(exit.save,null);await checkPointerPair(who);
   assert.equal(exit[who==='inca'?'incaOnDry':'haigenOnDry'],true);still(entered,exit,who,'exit');
  }
  for(const who of ['haigen','inca']){
   const initial=await p.evaluate(who=>campDoorQA.setup('ship',who,2),who);
   await tap('ship','roof');assert.equal((await snap()).physical,null,'Hull is not a doorway');
   await tap('ship','door');const entered=await snap();
   assert.equal(entered.physical?.who,who,JSON.stringify({width,who,entered}));assert.equal(entered.physical?.kind,'ship');await checkPointerPair(who);still(initial,entered,who);
   if(out)await p.screenshot({path:path.join(out,who+'-ship-'+width+'.png')});
   if(who==='inca'){
    await p.keyboard.down('ArrowUp');
    await p.waitForFunction(()=>campDoorQA.snapshot().physical?.y<.76,undefined,{timeout:5000});
    await p.keyboard.up('ArrowUp');
    await tap('ship','exit');assert.ok((await snap()).physical,'A distant inside step is not a warp exit');
    await p.evaluate(()=>campDoorQA.persist());
   }
   await p.reload({waitUntil:'domcontentloaded'});await ready();const reload=await snap();
   assert.equal(reload.who,who);assert.equal(reload.physical?.kind,'ship');still(entered,reload,who,'reload');
   if(who==='inca'){
    assert.ok(reload.physical?.y<.76,'The walked interior position is saved');
    await p.keyboard.down('ArrowDown');
    await p.waitForFunction(()=>campDoorQA.snapshot().physical?.y>=.80,undefined,{timeout:5000});
    await p.keyboard.up('ArrowDown');
   }
   await tap('ship','exit');const exited=await snap();assert.equal(exited.physical,null);assert.equal(exited.save,null);await checkPointerPair(who);still(entered,exited,who,'exit');
  }
  // A detached camera may still be viewing the selected sibling's physical
  // doorstep (e.g. after resume or map survey). This is not a guest visit.
  for(const who of ['haigen','inca']){
   const actual=await p.evaluate(who=>campDoorQA.setup('home',who,2,'nearSurvey'),who);
   await tap('home','door');const entered=await snap();
   assert.equal(entered.physical?.who,who,JSON.stringify({width,who,entered}));
   assert.equal(entered.physical?.kind,'home');assert.equal(entered.save?.who,who);
   await checkPointerPair(who);still(actual,entered,who);
   await p.reload({waitUntil:'domcontentloaded'});await ready();const reload=await snap();
   assert.equal(reload.physical?.who,who);still(entered,reload,who);
   await tap('home','exit');const exited=await snap();
   assert.equal(exited.physical,null);assert.equal(exited.save,null);
   assert.equal(exited[who==='inca'?'incaOnDry':'haigenOnDry'],true);
   await checkPointerPair(who);
  }
  for(const mode of ['walk','walkSurvey']){
   const walk=await p.evaluate(mode=>campDoorQA.setup('ship','inca',2,mode),mode);
   await tap('ship','door');const queued=await snap();assert.equal(queued.queued,'inca',JSON.stringify(queued));assert.equal(queued.physical,null);
   await p.waitForFunction(()=>campDoorQA.snapshot().physical?.who==='inca',undefined,{timeout:7000});
   const walked=await snap();assert.ok(walk.i[1]-walked.i[1]>70);still(walk,walked,'inca');
  }
  const far=await p.evaluate(()=>campDoorQA.setup('home','haigen',2,'far'));
  await tap('home','door');const view=await snap();assert.equal(view.room,'home');assert.equal(view.physical,null);assert.deepEqual(view.h,far.h);
  await tap('home','exit');assert.equal((await snap()).room,null);
  if(!process.env.CAMP_DOOR_NO_REPAIR){
   const who=width===390?'haigen':'inca';
   await p.evaluate(w=>{campDoorQA.setup('ship',w,1);campDoorQA.stock(19,15);},who);
   await tap('ship','door');
   const stats=()=>p.evaluate(()=>campDoorQA.repair());
   assert.equal((await stats()).r,who);
   await tap('ship','repair');
   assert.equal((await snap()).overlay,false,'Cannot repair from the stairs');
   await p.keyboard.down('ArrowLeft');
   await p.waitForFunction(()=>campDoorQA.snapshot().physical?.x<.39);
   await p.keyboard.up('ArrowLeft');
   await p.keyboard.down('ArrowUp');
   await p.waitForFunction(()=>campDoorQA.snapshot().physical?.y<.79);
   await p.keyboard.up('ArrowUp');
   await tap('ship','repair');
   await p.getByRole('heading',{name:'Longboat restoration'}).waitFor();
   assert.equal(await p.getByRole('button',{name:'Brace the ribs',exact:true}).count(),0);
   assert.equal((await stats()).wood,19);assert.equal((await stats()).stage,0);
   await p.evaluate(()=>{document.getElementById('overlay').classList.remove('open');campDoorQA.stock(60,15);});
   const otherBefore=await snap();
   assert.equal(hallRequests,0,'Wreck visits and unaffordable repairs must not request the facade');
   const names=['Brace the ribs','Patch the hull','Finish the hall'];
   const materials=[[40,10],[15,5],[0,0]];
   for(let i=0;i<names.length;i++){
    await tap('ship','repair');
    await p.getByRole('button',{name:names[i],exact:true}).tap();
    const q=await stats();assert.equal(q.stage,i+1);assert.deepEqual([q.wood,q.stone],materials[i]);
    if(i<2){assert.equal(q.r,who);assert.equal(q.fire,true);assert.equal(q.tier,1);}
    else{assert.equal(q.r,null);assert.equal(q.tier,2);assert.equal(q.restored,true);assert.equal(q.out,true);}
    if(i===0){
     await p.waitForFunction(()=>campDoorQA.hallArtReady());
     assert.equal(hallRequests,1,'The first paid repair preloads the facade exactly once');
     if(out)await p.screenshot({path:path.join(out,'wreck-braced-'+width+'.png')});
     await p.reload({waitUntil:'domcontentloaded'});await ready();
     const reload=await stats();assert.equal(reload.stage,1);assert.equal(reload.r,who);
     assert.deepEqual([reload.wood,reload.stone],materials[i]);
    }
   }
   if(who==='inca')assert.deepEqual((await snap()).h,otherBefore.h);
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   const end=await stats();assert.equal(end.stage,3);assert.equal(end.restored,true);
   assert.deepEqual([end.wood,end.stone],materials[2]);
   await p.waitForFunction(()=>campDoorQA.hallArtReady());
   await p.evaluate(()=>campDoorQA.hallView(true));
   await tap('ship','door');
   await p.waitForFunction(()=>campDoorQA.snapshot().physical?.kind==='hall');
   assert.equal((await stats()).stage,3);
   await tap('ship','exit');
   assert.equal((await snap()).physical,null,'the restored studio still has a reachable exit');
   await p.evaluate(()=>campDoorQA.hallView());
   await tap('ship','roof');
   await p.getByRole('heading',{name:'Inca’s Hall of Visions',exact:true}).waitFor();
   await p.locator('#closeBtn').tap();
   if(width===390){
    const auto=await p.evaluate(()=>{campDoorQA.setup('ship','haigen',1);return campDoorQA.testAuto();});
    assert.deepEqual(auto.steps,[{before:0,after:1,wood:40,stone:10},{before:1,after:2,wood:15,stone:5},{before:2,after:3,wood:0,stone:0}]);
    assert.equal(auto.snapshot.restored,true);
   }
   console.log('PASS all three longboat repairs, short stock, hearth, exact material cost, reload and dry completed exit',width,height,who);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS exact touch, own occupant/return, safe walk, camera-only survey and reload',width,height,tiers);
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
