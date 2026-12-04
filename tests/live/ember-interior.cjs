/* Local canonical game check: gates, chamber walking, furniture collision and save recovery. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const scene=require('../../ember-interior.js'),forge=require('../../ember-forge.js');
assert.equal(scene.walkable(640,190),false,'the lava itself is not walkable');
assert.equal(scene.walkable(635,282),false,'anvil footprint is solid');
assert.equal(scene.walkable(418,709),false,'basalt wall is solid');
assert.equal(scene.screenGate(6400,2450,86,108),null,'tapping a trail is not an entry');
for(const g of Object.values(scene.gates)){
 assert.ok(scene.walkable(g.start.x,g.start.y));assert.ok(scene.walkable(g.inside.x,g.inside.y));
 assert.equal(scene.target(g.inside.x,g.inside.y).id,g.id);
 const step=scene.artPoint(g.threshold[0],g.threshold[1]+11);
 const above=scene.artPoint(g.threshold[0],g.threshold[1]-4);
 assert.equal(scene.atApron(step.x,step.y,g),true);
 assert.equal(scene.atApron(above.x,above.y,g),false);
 assert.equal(scene.canTapExit(g.start.x,g.start.y,g),true);
 assert.equal(scene.canTapExit(638,492,g),false);
}
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.EMBER_QA_OUT||'/tmp/ember-qa';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:3}),errors=[],bad=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))errors.push(m.text());});
  let revisedExteriorLoaded=false;
  page.on('response',r=>{if(r.status()>=400)bad.push(r.url());if(r.status()===200&&r.url().includes('/ember_mountain_review.webp'))revisedExteriorLoaded=true;});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    const loadedForgeAudit={work:state.emberForgeWork?{...state.emberForgeWork}:null,
     crew:emberForge.snapshotCrew(emberCrew),iron:state.minerals.iron};
    window.emberQA={
     loadedForge(){return loadedForgeAudit;},
     snapshot(){return {room:emberRoom?{...emberRoom}:null,world:[state.x,state.y],visit:state.emberVisit||null,oldCave:mountainInside,area:emberRoom?emberInteriorAPI.area(emberRoom.x,emberRoom.y):null,toast:$('toast').textContent};},
     gateScreen(id,interior=false){
      const g=emberInteriorAPI.gates[id],r=gameCanvas.getBoundingClientRect();
      if(interior){
       const v=emberView();return [r.left+(v.x+g.inside.x*v.z)*r.width/W,r.top+(v.y+g.inside.y*v.z)*r.height/H];
      }
      const p=emberInteriorAPI.artPoint(...g.art),z=worldZoom();
      return [r.left+(W/2+(p.x-cam.x)*z)*r.width/W,r.top+(H/2+(p.y-60-cam.y)*z)*r.height/H];
     },
     holdWorld(){state.autonomy=false;return this.snapshot();},
     center(x,y){cameraDetached=true;cam.x=x;cam.y=y;state.daytime=48;},
     approach(){
      const reports={};
      for(const g of Object.values(emberInteriorAPI.gates)){
       const p=g.approach.map(a=>emberInteriorAPI.artPoint(...a)),bad=[];
       for(let i=1;i<p.length;i++){
        const a=p[i-1],b=p[i],n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/10);
        for(let q=0;q<=n;q++){const u=q/n,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;
         if(blockedBySolid(x,y)||islandDepth(x,y)<30)bad.push({x:Math.round(x),y:Math.round(y),solid:blockedBySolid(x,y),lava:emberLavaAt(x,y)});
        }
       }
       reports[g.id]={bad,foot:emberDoorReturn(g)};
      }
      return reports;
     },
     outside(id){
      const p=emberDoorReturn(emberInteriorAPI.gates[id]);
      state.x=p.x;state.y=p.y;cam.x=state.x;cam.y=state.y;state.daytime=48;state.autonomy=false;state.resting=false;emberGateCooldown=0;cameraDetached=false;
     },
     arch(){
      const p=emberInteriorAPI.artPoint(338,345);
      state.x=cam.x=p.x;state.y=cam.y=p.y;state.daytime=48;state.autonomy=false;state.resting=false;cameraDetached=false;
      const layers=[];queueEmberArch(layers);
      return {top:emberInteriorAPI.artPoint(338,313).y,layers:layers.map(v=>v.y),x:p.x,
       clear:!blockedBySolid(p.x,p.y),pier:blockedBySolid(...Object.values(emberInteriorAPI.artPoint(321,341)))};
     },
     walk(points){
      if(!emberRoom)return false;
      for(const [x,y] of points){
       for(let n=0;n<260;n++){
        const dx=x-emberRoom.x,dy=y-emberRoom.y,d=Math.hypot(dx,dy);if(d<4)break;
        joy={x:dx/d,y:dy/d};updateEmberInterior(Math.min(34,d*3.2));
       }
       if(Math.hypot(x-emberRoom.x,y-emberRoom.y)>=6){joy={x:0,y:0};return {ok:false,at:[emberRoom.x,emberRoom.y],wanted:[x,y]};}
      }
      joy={x:0,y:0};return {ok:true,at:[emberRoom.x,emberRoom.y]};
     },
     persist(suspend=false){if(suspend)pageSuspended=true;save();},
     stageFixture(){
      state.emberForgeWork=emberForge.clean({version:1,ore:1,bars:0,completed:0,phase:'idle'});
      state.minerals.iron=2;
      // This fixture isolates an already gathered shift for exact production timing.
      // The separate crew regression tests the real commute and needs.
      for(const d of emberCrew.people.slice(0,3)){d.mode='work';d.elapsed=0;d.hunger=0;d.fatigue=0;}
      return this.work();
     },
     stageAdvance(ms){
      for(let left=ms;left>0;left-=Math.min(50,left))update(Math.min(50,left));
      return this.work();
     },
     work(){return {state:{...emberForgeWork()},iron:state.minerals.iron,crew:emberForge.snapshotCrew(emberCrew),people:emberForge.poses(emberForgeWork())};}
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.emberQA&&window.__v127UIReady,undefined,{timeout:45000});
  await ready();await page.waitForTimeout(900);
  assert.ok(revisedExteriorLoaded,'the reviewed mountain artwork loads in the canonical game');
  const approaches=await page.evaluate(()=>emberQA.approach());
  assert.deepEqual(approaches.great.bad,[],'Great Gate path intersects an obstacle: '+JSON.stringify(approaches.great.bad));
  assert.deepEqual(approaches.service.bad,[],'Ore Gate path intersects an obstacle: '+JSON.stringify(approaches.service.bad));
  await page.setViewportSize({width:402,height:760});
  await page.locator('.v127-utility[data-action=mapBtn]').tap();
  await page.locator('#mapEmberView').tap();
  await page.waitForTimeout(250);
  const gate=await page.evaluate(()=>emberQA.gateScreen('great'));
  assert.ok(gate[0]>15&&gate[0]<387,'Great Gate visible in portrait: '+gate);
  await page.screenshot({path:path.join(out,'mountain-portrait.png'),timeout:45000});
  // A drag beginning on the same doorway must not open it.
  await page.mouse.move(...gate);await page.mouse.down();await page.mouse.move(gate[0]+18,gate[1]+22,{steps:4});await page.mouse.up();
  assert.equal(await page.evaluate(()=>emberQA.snapshot().room),null);
  const beforeVisit=await page.evaluate(()=>emberQA.holdWorld());
  const freshGate=await page.evaluate(()=>emberQA.gateScreen('great'));
  await page.touchscreen.tap(...freshGate);
  const visit=await page.evaluate(()=>emberQA.snapshot());
  assert.equal(visit.area,'Gatehall');assert.equal(visit.room.guest,true);
  assert.deepEqual(visit.world,beforeVisit.world);assert.equal(visit.visit,null);
  await page.touchscreen.tap(...await page.evaluate(()=>emberQA.gateScreen('great',true)));
  assert.equal(await page.evaluate(()=>emberQA.snapshot().room),null);
  await page.waitForTimeout(750);
  await page.setViewportSize({width:1024,height:768});
  await page.locator('.v127-utility[data-action=mapBtn]').tap();
  await page.locator('#mapEmberView').tap();
  const oreGate=await page.evaluate(()=>emberQA.gateScreen('service'));
  await page.touchscreen.tap(...oreGate);
  assert.equal(await page.evaluate(()=>emberQA.snapshot().area),'Ore Stores');
  assert.equal(await page.evaluate(()=>emberQA.snapshot().room.guest),true);
  await page.locator('#emberVisitExit').tap();
  assert.equal(await page.evaluate(()=>emberQA.snapshot().room),null);
  // Tap each tap target on the physical apron and inside at phone DPI.
  // Choosing a doorway from the map above must still be only a remote visit.
  for(const [id,viewport,area] of [
   ['great',{width:390,height:844},'Gatehall'],
   ['service',{width:844,height:390},'Ore Stores']
  ]){
   await page.setViewportSize(viewport);
   await page.evaluate(id=>emberQA.outside(id),id);
   await page.waitForTimeout(450);
   await page.touchscreen.tap(...await page.evaluate(id=>emberQA.gateScreen(id),id));
   const entered=await page.evaluate(()=>emberQA.snapshot());
   assert.equal(entered.area,area,id+' tap at the apron enters');
   assert.equal(entered.room.guest,false,id+' tap at the apron moves the player');
   assert.equal(entered.visit.gate,id);
   assert.equal(await page.locator('#emberVisitExit').isVisible(),false);
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   const resumed=await page.evaluate(()=>emberQA.snapshot());
   assert.deepEqual(resumed.visit,entered.visit,id+' tap entry survives reload');
   const inside=await page.evaluate(id=>emberQA.gateScreen(id,true),id);
   assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,inside),'game',
    id+' visual doorway must not sit under a touch button');
   await page.touchscreen.tap(...inside);
   const left=await page.evaluate(()=>emberQA.snapshot());
   assert.equal(left.room,null,id+' exit works from walking distance without Collect');
   assert.equal(left.visit,null);
   assert.ok(Math.hypot(left.world[0]-approaches[id].foot.x,left.world[1]-approaches[id].foot.y)<10);
  }
  await page.setViewportSize({width:1024,height:768});
  await page.evaluate(()=>emberQA.center(6800,2400));await page.waitForTimeout(400);
  await page.screenshot({path:path.join(out,'mountain-ascent.png'),timeout:45000});
  const arch=await page.evaluate(()=>emberQA.arch());
  assert.equal(arch.clear,true);assert.equal(arch.pier,true);assert.equal(arch.layers.length,3);
  assert.ok(arch.layers[0]<arch.layers[1]);
  await page.waitForTimeout(350);
  await page.screenshot({path:path.join(out,'under-stone-arch.png'),timeout:45000});
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(y=>emberQA.snapshot().world[1]<=y,arch.top);
  await page.keyboard.up('ArrowUp');
  assert.equal(await page.evaluate(()=>emberQA.snapshot().room),null);
  await page.evaluate(()=>emberQA.outside('great'));await page.waitForTimeout(400);
  await page.screenshot({path:path.join(out,'outside-great-gate.png'),timeout:45000});
  assert.equal(await page.evaluate(()=>emberQA.snapshot().room),null,'Standing on the apron is not entry');
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(()=>emberQA.snapshot().area==='Gatehall');
  await page.keyboard.up('ArrowUp');
  assert.equal(await page.evaluate(()=>emberQA.snapshot().oldCave),false);
  await page.screenshot({path:path.join(out,'gatehall.png'),timeout:45000});
  const walk=async(points)=>{
   const result=await page.evaluate(q=>emberQA.walk(q),points);
   assert.ok(result?.ok,JSON.stringify(result));
  };
  await walk([[638,622],[445,621],[317,620],[240,613],[171,568]]);
  assert.equal(await page.evaluate(()=>emberQA.snapshot().area),'Stonecutters’ Hall');
  await page.keyboard.press('Space');
  assert.match(await page.evaluate(()=>emberQA.snapshot().toast),/unfinished knotwork/);
  await page.screenshot({path:path.join(out,'stonecutters-hall.png'),timeout:45000});
  await walk([[171,618],[426,618],[524,618],[526,811],[527,878],[427,903]]);
  assert.equal(await page.evaluate(()=>emberQA.snapshot().area),'Pilgrims’ Rest');
  await page.keyboard.press('Space');
  assert.match(await page.evaluate(()=>emberQA.snapshot().toast),/Smooth stones/);
  await page.screenshot({path:path.join(out,'pilgrims-rest.png'),timeout:45000});
  await walk([[527,881],[529,749],[638,599],[638,475],[638,420],[638,327]]);
  await page.keyboard.press('Space');
  assert.match(await page.evaluate(()=>emberQA.snapshot().toast),/Brokkr: The sluice/);
  await page.screenshot({path:path.join(out,'great-forge.png'),timeout:45000});
  await walk([[638,559],[870,558],[1097,555]]);
  const before=await page.evaluate(()=>{emberQA.persist();return emberQA.snapshot()});
  assert.equal(before.area,'Ore Stores');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const after=await page.evaluate(()=>emberQA.snapshot());
  assert.equal(after.area,'Ore Stores');assert.deepEqual(after.visit,before.visit);
  await page.setViewportSize({width:402,height:760});
  await page.screenshot({path:path.join(out,'ore-stores-portrait.png'),timeout:45000});
  await walk([[954,552],[954,512]]);
  await page.evaluate(()=>emberQA.stageFixture());
  await page.locator('#interactBtn').tap();
  await page.waitForSelector('#emberDonate');
  await page.locator('#emberTradeLedger summary').tap();
  assert.match(await page.locator('#emberTradeLedger').innerText(),/Dwarf purse: \d+ gold/);
  assert.match(await page.locator('#emberTradeLedger').innerText(),/hinge sets sold and \d+ prepared meals bought/);
  await page.locator('#emberDonate').tap();
  assert.match(await page.locator('#modalBody').textContent(),/Dave added one iron/);
  assert.equal(await page.locator('#emberDonate').count(),0,'same tally has no second charge button');
  assert.equal(await page.evaluate(()=>emberQA.work().iron),1);
  await page.locator('#closeBtn').tap();
  const moving=await page.evaluate(()=>emberQA.stageAdvance(5400));
  assert.equal(moving.state.phase,'carry');assert.equal(moving.people[2].cargo,'ore');
  await walk([[954,555],[638,555],[638,410],[638,342]]);
  const active=await page.evaluate(()=>emberQA.stageAdvance(11200));
  assert.equal(active.state.phase,'hammer');assert.equal(active.state.bars,0);
  await page.screenshot({path:path.join(out,'smith-at-work.png'),timeout:45000});
  const savedForge=await page.evaluate(()=>{emberQA.persist(true);return emberQA.work()});
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const resumedForge=await page.evaluate(()=>emberQA.loadedForge());
  assert.deepEqual(resumedForge.work,forge.clean(savedForge.state),'saved forge restores before the next live frame');
  assert.deepEqual(resumedForge.crew,forge.snapshotCrew(forge.cleanCrew(savedForge.crew,savedForge.state)),
   'one saved roster resumes alongside its in-flight charge');
  assert.equal(resumedForge.iron,savedForge.iron);
  const done=await page.evaluate(()=>emberQA.stageAdvance(150000));
  assert.equal(done.state.bars,2);assert.equal(done.state.completed,2);assert.equal(done.state.ore,0);
  await walk([[638,555],[960,555],[1120,555]]);
  await page.screenshot({path:path.join(out,'bars-on-the-rack.png'),timeout:45000});
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>emberQA.snapshot().room===null);
  await page.keyboard.up('ArrowRight');
  const outOre=await page.evaluate(()=>emberQA.snapshot());
  assert.equal(outOre.room,null);assert.ok(Math.hypot(outOre.world[0]-approaches.service.foot.x,outOre.world[1]-approaches.service.foot.y)<10);
  await page.evaluate(()=>emberQA.outside('service'));
  await page.waitForTimeout(300);
  const joy=await page.locator('#joy').boundingBox();
  assert.ok(joy);
  const session=await page.context().newCDPSession(page);
  const x=joy.x+joy.width/2,y=joy.y+joy.height/2;
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-joy.height*.39,id:1}]});
  await page.waitForFunction(()=>emberQA.snapshot().area==='Ore Stores');
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await walk([[641,560],[638,750]]);
  await page.keyboard.down('ArrowDown');
  await page.waitForFunction(()=>emberQA.snapshot().room===null);
  await page.keyboard.up('ArrowDown');
  const outGreat=await page.evaluate(()=>emberQA.snapshot());
  assert.equal(outGreat.room,null);assert.ok(Math.hypot(outGreat.world[0]-approaches.great.foot.x,outGreat.world[1]-approaches.great.foot.y)<10);
  assert.equal(outGreat.visit,null);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  console.log('PASS: reviewed exterior, stone arch traversal, physical keyboard/touch entry and exit, both approaches clear, portrait/landscape real and guest taps, drag rejection, no teleport, five chambers, forge stock and saves, and both normal exits.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
