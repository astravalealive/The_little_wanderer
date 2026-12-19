'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[],art=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/grove-keeper-(?:base|vertical|hearth|tending|listening)-solo\.webp/.test(r.url()))art.push(r.url());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),src=await res.text(),at=' window.__v127Bridge={';
   assert.equal(src.split(at).length,2);
   await r.fulfill({response:res,body:src.replace(at,`
    const restoredGrove=structuredClone(state.seerGrove),restoredBird=structuredClone(state.groveRavenVisit);
    window.seerQA={
     reads(){return structuredClone(state.seerGrove);},
     loaded:()=>restoredGrove,
     art:()=>seerAtlas?.naturalWidth||0,
     frame(phase=65){
      pageSuspended=true;state.daytime=Math.floor(state.daytime/180)*180+phase;state.autonomy=false;state.resting=false;
      Object.assign(state,{x:1540,y:1406});Object.assign(cam,seerGroveAPI.home);cameraDetached=true;
      cameraZoom=.83;cameraLastPanAt=performance.now();draw();drawMoonlight();
      return {
       stand:autoStand(seerGroveAPI.home.x,seerGroveAPI.home.y),
       entrance:Array.from({length:23},(_,i)=>autoStand(-1123,4494+i*10)).every(Boolean),
       near:seerNearby(),after:structuredClone(state.seerGrove)
      };
     },
     run(day,n,wet=0,phase=55){
      state.daytime=day*180+phase;state.weather.rain=wet;
      let total=0,max=0,dry=true;
      for(let i=0;i<n;i++){
       const a=seerGrove.actor,x=a.x,y=a.y;time+=50;seerGrove.tick(50,state.daytime);
       const d=Math.hypot(x-a.x,y-a.y);total+=d;max=Math.max(max,d);dry&&=autoStand(a.x,a.y);
      }
      const a=seerGrove.actor;
      return {total,max,dry,acting:a.acting,seated:a.seated,x:a.x,y:a.y,plants:structuredClone(state.seerGrove.plants)};
     },
     standNear(){
      const a=seerGrove.actor;const at=[[0,45],[36,0],[-36,0],[0,-45]].map(([x,y])=>({x:a.x+x,y:a.y+y})).find(p=>autoStand(p.x,p.y));
      if(!at)return false;
      Object.assign(state,at);controlledSibling='haigen';state.weather.rain=0;
      focusGameSiblingCamera(state);draw();drawMoonlight();return seerNearby();
     },
     birdsReady:()=>!!ravenArt.atlas,
     loadedBird:()=>restoredBird,
     visitRead:()=>structuredClone(state.groveRavenVisit),
     visitBegin(day,wet=0,here=true){
      state.daytime=day*180+75;state.weather.rain=wet;state.autonomy=false;
      cameraDetached=false;Object.assign(state,here?seerGroveAPI.home:ravenPerch);
      focusGameSiblingCamera(state);tickGroveRaven();
      return this.visitRead();
     },
     birdSample(age,{rain=0,check=false,store=false}={}){
      state.weather.rain=rain;state.residentClock=state.groveRavenVisit.start+age;
      if(check)tickGroveRaven();
      if(store)save();
      return groveRavenVisual();
     },
     birdPaint(){
      const v=groveRavenVisual(),loc=v?{x:v.x,y:v.y-v.lift}:seerGroveAPI.home;
      const old=ctx.drawImage,saveCam={...cam},samples=[];
      ctx.drawImage=function(im,...a){
       if(im===ravenArt.huginn||im===ravenArt.muninn)samples.push([im===ravenArt.huginn?'prayer':'field',a[0],a[1]]);
       return old.call(this,im,...a);
      };
      try{
       Object.assign(cam,ravenPerch);drawRavenPerch();
       const camp=samples.splice(0);
       Object.assign(cam,loc);
       const d=[];queueGroveRaven(d,()=>true);for(const o of d)o.draw();
       return {v,camp,away:samples};
      } finally{ctx.drawImage=old;Object.assign(cam,saveCam);}
     },
     birdScreenshot(){
      Object.assign(state,{x:seerGroveAPI.home.x+44,y:seerGroveAPI.home.y+80});
      Object.assign(cam,{x:seerGroveAPI.home.x-25,y:seerGroveAPI.home.y+25});
      cameraDetached=true;cameraZoom=1.04;cameraLastPanAt=performance.now();
      const old=ctx.drawImage;let count=0;
      ctx.drawImage=function(im,...args){if(im===ravenArt.huginn)count++;return old.call(this,im,...args);};
      try{draw();drawMoonlight();return count;}finally{ctx.drawImage=old;}
     },
     queuePrayerDuringVisit(){
      const before=groveRavenVisual(),from=beginRavenPrayer(ravenData(),'haigen','Test prayer, not a field note.','guidance',Date.now());
      ravenTick();tickGroveRaven();
      return {before,after:groveRavenVisual(ravenFlight.start),handoff:ravenFlight.groveReturn,
       state:from.status,visit:this.visitRead(),mail:!!fieldRaven};
     },
     finishPrayer(){
      ravenFlight.start=Date.now()-12050;ravenTick();tickGroveRaven();
      return {active:!!ravenFlight,prayer:ravenData().outbox.at(-1)?.status};
     },
     supplies(){return [state.wood,state.seeds,state.twigs,state.berries,atelier.purse];},
     verticalArt:()=>seerVerticalAtlas?.naturalWidth||0,
     hearthArt:()=>seerHearthArt?.naturalWidth||0,
     tendArt:()=>seerTendingArt?.naturalWidth||0,
     listenArt:()=>seerListeningArt?.naturalWidth||0,
     approachStone(start=false){
      const a=seerGrove.actor;if(start)this.gaitClear();
      let travelled=0;
      for(let i=0;i<(start?2:420)&&!a.listening;i++)travelled+=this.run(437,1,0,92).total;
      return {travelled,walking:a.walking,listening:a.listening,dir:a.dir,work:a.work,
       key:a.task?.key,distance:Math.hypot(a.x+1142,a.y-4522),dry:autoStand(a.x,a.y)};
     },
     towardBed(){
      const a=seerGrove.actor;let total=0;
      for(let i=0;i<340&&!a.tending;i++)total+=this.run(437,1).total;
      const q=a.task;
      return {total,tending:a.tending,slot:q?.slot,work:a.work,
       distance:q?Math.hypot(a.x-q.at.x,a.y-q.at.y):999,dry:autoStand(a.x,a.y),dir:a.dir};
     },
     gaitStart(dir){
      const a=seerGrove.actor,Y=dir==='up'?4624:4494,goal=dir==='up'?4494:4624;
      state.weather.rain=0;
      Object.assign(a,{x:-1123,y:Y,task:{key:'patrol',at:{x:-1123,y:goal},hold:4000,label:'checking the approach'},
       path:null,wait:0,work:0,stalled:0,clock:0,cycle:0,walking:false,seated:false,tending:false,listening:false});
      return this.gaitStep(1);
     },
     gaitStep(n){
      const a=seerGrove.actor,probes=[];
      for(let i=0;i<n;i++){
       const before={x:a.x,y:a.y};seerGrove.tick(50,state.daytime);
       probes.push({dir:a.dir,y:a.y,walking:a.walking,step:Math.hypot(a.x-before.x,a.y-before.y),
        dry:autoStand(a.x,a.y),cells:this.rendered(true)});
      }
      return probes;
     },
     gaitClear(){
      Object.assign(seerGrove.actor,seerGroveAPI.home,{dir:'down',task:null,path:null,wait:0,work:0,stalled:0,cycle:0,walking:false,seated:false,tending:false,listening:false});
     },
     rendered(actorOnly=false){
      const cells=[],old=ctx.drawImage;
      ctx.drawImage=function(im,...a){
       if(im===seerAtlas||im===seerVerticalAtlas||im===seerHearthArt||im===seerTendingArt||im===seerListeningArt){
        const tr=this.getTransform();
        cells.push({asset:im===seerAtlas?'approved':im===seerHearthArt?'hearth':im===seerTendingArt?'tending':im===seerListeningArt?'listening':'vertical',
         args:a,flip:tr.a*tr.d-tr.b*tr.c<0});
       }
       return old.call(this,im,...a);
      };
      try{if(actorOnly)drawSeerActor();else draw();}finally{ctx.drawImage=old;}
      return cells;
     }
    };
   `+at)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.seerQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(art,[],'seer artwork is not loaded at the ordinary spawn');
  const supplies=await p.evaluate(()=>seerQA.supplies());
  const first=await p.evaluate(()=>{seerQA.gaitClear();return seerQA.frame();});assert.equal(first.near,false);assert.equal(first.stand,true);assert.equal(first.entrance,true);
  assert.equal(first.after.plants.filter(Boolean).length,0);
  await p.waitForFunction(()=>seerQA.art()===2048);const frame=await p.evaluate(()=>seerQA.rendered());assert.equal(frame.length,1);assert.equal(art.length,1);
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/day-'+width+'.png'});
  await p.emulateMedia({reducedMotion:'reduce'});
  const quiet=await p.evaluate(()=>seerQA.gaitStart('up').concat(seerQA.gaitStep(7)));
  assert.ok(quiet.every(f=>f.walking&&f.cells.length===1&&f.cells[0].asset==='approved'&&f.cells[0].args[0]===512),JSON.stringify(quiet));
  assert.equal(art.filter(u=>u.includes('-vertical')).length,0,'reduced motion never downloads the walking-only atlas: '+art.join(', '));
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>seerQA.gaitStart('up'));
  await p.waitForFunction(()=>seerQA.verticalArt()===1024);
  for(const dir of ['up','down']){
   await p.evaluate(d=>seerQA.gaitStart(d),dir);
   const gait=await p.evaluate(()=>seerQA.gaitStep(16));
   assert.ok(gait.every(f=>f.dir===dir&&f.dry&&f.step>0&&f.step<4&&f.cells.length===1&&f.cells[0].asset==='vertical'),JSON.stringify(gait));
   assert.ok(dir==='up'?gait[0].y>gait.at(-1).y:gait[0].y<gait.at(-1).y);
   assert.deepEqual([...new Set(gait.map(f=>f.cells[0].args[0]))],[0,256,512,768]);
   for(const f of gait)assert.deepEqual(f.cells[0].args.slice(1),[dir==='up'?320:0,256,320,-128*.51,-304*.51,256*.51,320*.51]);
   if(process.env.SEER_OUT){await p.evaluate(()=>seerQA.rendered());await p.screenshot({path:process.env.SEER_OUT+'/gait-'+dir+'-'+width+'.png'});}
  }
  assert.equal(art.filter(u=>u.includes('-vertical')).length,1);
  await p.evaluate(()=>seerQA.gaitClear());
  const walkingToHearth=await p.evaluate(()=>seerQA.run(437,3,0,126));
  assert.ok(walkingToHearth.dry&&walkingToHearth.total>3&&!walkingToHearth.seated);
  await p.evaluate(()=>seerQA.rendered());
  assert.equal(art.filter(u=>u.includes('-hearth')).length,0,'rest pose is not downloaded while walking there');
  const sitting=await p.evaluate(()=>seerQA.run(437,115,0,126));
  assert.ok(sitting.seated&&sitting.total>10&&sitting.dry&&sitting.max<4,JSON.stringify(sitting));
  assert.ok(Math.hypot(sitting.x+1158,sitting.y-4478)<9);
  await p.evaluate(()=>seerQA.frame(126));
  await p.waitForFunction(()=>seerQA.hearthArt()===256);
  assert.deepEqual((await p.evaluate(()=>seerQA.rendered())).map(o=>o.asset),['hearth']);
  const stayed=await p.evaluate(()=>seerQA.run(437,380,0,126));
  assert.ok(stayed.seated&&stayed.total===0&&stayed.x===sitting.x&&stayed.y===sitting.y,JSON.stringify(stayed));
  if(process.env.SEER_OUT){await p.evaluate(()=>seerQA.frame(126));await p.screenshot({path:process.env.SEER_OUT+'/rest-'+width+'.png'});}
  assert.equal(await p.evaluate(()=>seerQA.standNear()),true);
  await p.locator('#interactBtn').tap();
  await p.locator('#modalBody').getByRole('heading',{name:'The Völva'}).waitFor({timeout:3500});
  await p.locator('#overlay .close').tap();
  const wet=await p.evaluate(()=>seerQA.run(437,520,.93));assert.equal(wet.plants.filter(Boolean).length,0);assert.equal(wet.seated,true);
  assert.equal(art.filter(u=>u.includes('-hearth')).length,1);
  const leaving=await p.evaluate(()=>seerQA.run(437,5,0));assert.ok(!leaving.seated&&leaving.total>0&&leaving.dry);
  assert.equal(art.filter(u=>u.includes('-tending')).length,0);
  const tending=await p.evaluate(()=>seerQA.towardBed());
  assert.ok(tending.tending&&tending.slot===0&&tending.dry&&tending.total>40&&tending.distance<9&&tending.dir==='left',JSON.stringify(tending));
  await p.evaluate(()=>seerQA.rendered());await p.waitForFunction(()=>seerQA.tendArt()===960);
  const active=async()=>{const cells=await p.evaluate(()=>seerQA.rendered());assert.equal(cells.length,1);return cells[0];};
  const raised=await active();assert.equal(raised.asset,'tending');assert.equal(raised.args[0],0);assert.ok(raised.flip);
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal((await active()).args[0],320,'reduced motion keeps one tending pose');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const press=await p.evaluate(()=>seerQA.run(437,24));assert.deepEqual(press.plants.filter(Boolean),[]);
  assert.equal((await active()).args[0],320);
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/tending-'+width+'.png'});
  const raisedAgain=await p.evaluate(()=>seerQA.run(437,37));assert.deepEqual(raisedAgain.plants.filter(Boolean),[]);
  assert.equal((await active()).args[0],640);
  const work=await p.evaluate(()=>seerQA.run(437,1100));assert.equal(work.plants.filter(Boolean).length,1,JSON.stringify(work));assert.ok(work.max<4&&work.dry);
  assert.equal(art.filter(u=>u.includes('-tending')).length,1);
  const sameDay=await p.evaluate(()=>seerQA.run(437,900));assert.deepEqual(sameDay.plants,work.plants);
  assert.equal(art.filter(u=>u.includes('-listening')).length,0);
  const walkingToStone=await p.evaluate(()=>seerQA.approachStone(true));
  assert.ok(walkingToStone.walking&&!walkingToStone.listening&&walkingToStone.key==='listen'&&walkingToStone.distance>8,JSON.stringify(walkingToStone));
  await p.evaluate(()=>seerQA.rendered());
  assert.equal(art.filter(u=>u.includes('-listening')).length,0);
  const atStone=await p.evaluate(()=>seerQA.approachStone());
  assert.ok(atStone.listening&&!atStone.walking&&atStone.travelled>12&&atStone.distance<=8&&atStone.dry&&atStone.dir==='left',JSON.stringify(atStone));
  await p.evaluate(()=>seerQA.rendered());
  await p.waitForFunction(()=>seerQA.listenArt()===320);
  const listen=await active();assert.equal(listen.asset,'listening');assert.equal(listen.flip,false);
  await p.evaluate(()=>{seerQA.run(437,26,0,92);seerQA.rendered();});
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/listening-'+width+'.png'});
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await active(),listen,'a steady stone pose in reduced motion');
  await p.emulateMedia({reducedMotion:'no-preference'});
  assert.deepEqual((await p.evaluate(()=>seerQA.run(437,1,.92,92))).plants,sameDay.plants);
  assert.notEqual((await active()).asset,'listening','weather immediately ends stone listening');
  assert.equal(art.filter(u=>u.includes('-listening')).length,1);
  const grown=await p.evaluate(()=>{let v;for(let day=438;day<=444;day++)v=seerQA.run(day,1100);return v;});
  assert.equal(grown.plants.filter(Boolean).length,6);assert.ok(grown.plants.some(p=>p.stage===2));assert.ok(grown.dry&&grown.max<4);
  const night=await p.evaluate(()=>seerQA.frame(104));assert.equal(night.entrance,true);
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/night-'+width+'.png'});
  assert.equal(await p.evaluate(()=>seerQA.standNear()),true);
  await p.locator('#interactBtn').tap();
  const modal=p.locator('#modalBody');await modal.getByRole('heading',{name:'The Völva'}).waitFor();
  await modal.getByRole('button',{name:'Tell me about your past'}).tap();assert.match(await modal.innerText(),/learning how to listen/);
  await modal.getByRole('button',{name:'Other god stories'}).tap();
  await modal.getByRole('button',{name:'Thor',exact:true}).tap();
  assert.match(await modal.innerText(),/hammer.*wedding/s);
  await modal.getByRole('button',{name:'Other god stories'}).tap();
  await modal.getByRole('button',{name:'Freyja',exact:true}).tap();
  assert.match(await modal.innerText(),/Fólkvangr/);
  const saved=await p.evaluate(()=>seerQA.reads());assert.deepEqual(saved.heard.haigen,['thor','freyja']);assert.deepEqual(saved.heard.inca,[]);
  assert.doesNotMatch(await modal.innerText(),/I am Odin|my true identity/i);
  assert.deepEqual(await p.evaluate(()=>seerQA.supplies()),supplies);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>seerQA.loaded()),saved);
  await p.waitForFunction(()=>seerQA.birdsReady());
  await p.evaluate(()=>seerQA.frame(75));
  assert.equal((await p.evaluate(()=>seerQA.visitBegin(446,.1,false))).start,null,'looking from camp does not summon a visit');
  assert.equal((await p.evaluate(()=>seerQA.visitBegin(446,.91))).start,null,'no visit in heavy rain');
  const firstVisit=await p.evaluate(()=>seerQA.visitBegin(446,0));assert.ok(firstVisit.start>=0&&firstVisit.day===446,JSON.stringify(firstVisit));
  const depart=await p.evaluate(()=>{seerQA.birdSample(220);return seerQA.birdPaint();});
  assert.equal(depart.v.pose,'takeoff');assert.deepEqual(depart.camp.map(x=>x[0]),['field']);assert.equal(depart.away.length,1);
  const flying=await p.evaluate(()=>{seerQA.birdSample(5300,{store:true});return seerQA.birdPaint();});
  assert.equal(flying.v.pose,'fly');assert.ok(flying.v.x<depart.v.x-1500&&flying.v.lift>85);
  assert.equal(flying.away.length,1);
  await p.reload({waitUntil:'domcontentloaded'});await ready();await p.waitForFunction(()=>seerQA.birdsReady());
  assert.deepEqual(await p.evaluate(()=>seerQA.loadedBird()),firstVisit,'saved journey restores without a new starting point');
  await p.evaluate(()=>seerQA.frame(75));
  const landing=await p.evaluate(()=>{seerQA.birdSample(8200);return seerQA.birdPaint();});
  assert.equal(landing.v.pose,'land');assert.equal(landing.away.length,1);
  const roost=await p.evaluate(()=>{seerQA.birdSample(10800);return seerQA.birdPaint();});
  assert.deepEqual([roost.v.x,roost.v.y,roost.v.lift],[-1230,4506,23]);
  assert.deepEqual(roost.camp.map(x=>x[0]),['field']);
  assert.equal(roost.away.length,1);assert.equal(roost.v.pose,'preen');
  assert.equal(await p.evaluate(()=>seerQA.birdScreenshot()),1,'the actual grove render draws one raven');
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/isolated-raven-'+width+'.png'});
  await p.emulateMedia({reducedMotion:'reduce'});
  const calm=await p.evaluate(()=>seerQA.birdPaint());assert.equal(calm.away[0][1],0);
  await p.emulateMedia({reducedMotion:'no-preference'});
  const returning=await p.evaluate(()=>{seerQA.birdSample(13500);return seerQA.birdPaint();});
  assert.ok(returning.v.returning&&returning.away.length===1);
  const home=await p.evaluate(()=>{seerQA.birdSample(21400,{check:true});return seerQA.birdPaint();});
  assert.equal(home.v,null);assert.deepEqual(home.camp.map(x=>x[0]),['prayer','field']);
  assert.equal((await p.evaluate(()=>seerQA.visitBegin(446,0))).start,null,'no second round trip the same day');
  const nextVisit=await p.evaluate(()=>seerQA.visitBegin(447,0));assert.ok(nextVisit.start>=0);
  const weather=await p.evaluate(()=>seerQA.birdSample(5600,{rain:.94,check:true}));assert.equal(weather.returning,true);
  await p.evaluate(()=>seerQA.birdSample(21300,{check:true}));
  const priority=await p.evaluate(()=>seerQA.visitBegin(448,0));assert.ok(priority.start>=0);
  const prayer=await p.evaluate(()=>{seerQA.birdSample(10200);return seerQA.queuePrayerDuringVisit();});
  assert.deepEqual([prayer.before.x,prayer.before.y,prayer.before.lift],[prayer.after.x,prayer.after.y,prayer.after.lift]);
  assert.equal(prayer.visit.start,null);assert.equal(prayer.state,'in-flight');assert.equal(prayer.mail,false);
  const prayerVisual=await p.evaluate(()=>seerQA.birdPaint());
  assert.deepEqual(prayerVisual.camp.map(x=>x[0]),['field']);
  assert.equal(prayerVisual.away.length,1);
  assert.deepEqual(await p.evaluate(()=>seerQA.finishPrayer()),{active:false,prayer:'pending'});
  assert.deepEqual(errors,[]);
  console.log('Verified one bird travelling, landing, resuming, yielding to prayer and rain; all seer poses/growth/dialogue',width,height);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
