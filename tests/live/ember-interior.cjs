/* Local canonical game check: gates, chamber walking, furniture collision and save recovery. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const scene=require('../../ember-interior.js');
assert.equal(scene.walkable(640,190),false,'the lava itself is not walkable');
assert.equal(scene.walkable(635,282),false,'anvil footprint is solid');
assert.equal(scene.walkable(418,709),false,'basalt wall is solid');
for(const g of Object.values(scene.gates)){
 assert.ok(scene.walkable(g.start.x,g.start.y));assert.ok(scene.walkable(g.inside.x,g.inside.y));
 assert.equal(scene.target(g.inside.x,g.inside.y).id,g.id);
}
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.EMBER_QA_OUT||'/tmp/ember-qa';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[],bad=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    window.emberQA={
     snapshot(){return {room:emberRoom?{...emberRoom}:null,world:[state.x,state.y],visit:state.emberVisit||null,oldCave:mountainInside,area:emberRoom?emberInteriorAPI.area(emberRoom.x,emberRoom.y):null,toast:$('toast').textContent};},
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
      const g=emberInteriorAPI.gates[id],p=emberInteriorAPI.artPoint(...g.art);
      state.x=p.x;state.y=p.y+21;cam.x=state.x;cam.y=state.y;state.daytime=48;state.autonomy=false;state.resting=false;emberGateCooldown=0;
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
     persist(){save();},
     stageFixture(){
      state.emberForgeWork=emberForge.clean({version:1,ore:1,bars:0,completed:0,phase:'idle'});
      state.minerals.iron=2;return this.work();
     },
     stageAdvance(ms){
      for(let left=ms;left>0;left-=Math.min(50,left))update(Math.min(50,left));
      return this.work();
     },
     work(){return {state:{...emberForgeWork()},iron:state.minerals.iron,people:emberForge.poses(emberForgeWork())};}
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.emberQA&&window.__v127UIReady,undefined,{timeout:45000});
  await ready();await page.waitForTimeout(900);
  const approaches=await page.evaluate(()=>emberQA.approach());
  assert.deepEqual(approaches.great.bad,[],'Great Gate path intersects an obstacle: '+JSON.stringify(approaches.great.bad));
  assert.deepEqual(approaches.service.bad,[],'Ore Gate path intersects an obstacle: '+JSON.stringify(approaches.service.bad));
  await page.evaluate(()=>emberQA.outside('great'));await page.waitForTimeout(400);
  await page.screenshot({path:path.join(out,'outside-great-gate.png'),timeout:45000});
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>emberQA.snapshot().area==='Gatehall');
  assert.equal(await page.evaluate(()=>emberQA.snapshot().oldCave),false);
  await page.screenshot({path:path.join(out,'gatehall.png'),timeout:45000});
  const walk=async(points)=>{
   const result=await page.evaluate(q=>emberQA.walk(q),points);
   assert.ok(result?.ok,JSON.stringify(result));
  };
  await walk([[638,599],[638,475],[638,420],[638,327]]);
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
  const savedForge=await page.evaluate(()=>{emberQA.persist();return emberQA.work()});
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const resumedForge=await page.evaluate(()=>emberQA.work());
  assert.equal(resumedForge.state.phase,'hammer');assert.equal(resumedForge.iron,savedForge.iron);
  const done=await page.evaluate(()=>emberQA.stageAdvance(110000));
  assert.equal(done.state.bars,2);assert.equal(done.state.completed,2);assert.equal(done.state.ore,0);
  await walk([[638,555],[960,555],[1120,555]]);
  await page.screenshot({path:path.join(out,'bars-on-the-rack.png'),timeout:45000});
  await walk([[1203,555]]);
  await page.locator('#interactBtn').tap();
  const outOre=await page.evaluate(()=>emberQA.snapshot());
  assert.equal(outOre.room,null);assert.ok(Math.hypot(outOre.world[0]-approaches.service.foot.x,outOre.world[1]-approaches.service.foot.y)<10);
  await page.evaluate(()=>emberQA.outside('service'));
  await page.locator('#interactBtn').tap();
  assert.equal(await page.evaluate(()=>emberQA.snapshot().area),'Ore Stores');
  await walk([[641,560],[638,778]]);
  await page.keyboard.press('Space');
  const outGreat=await page.evaluate(()=>emberQA.snapshot());
  assert.equal(outGreat.room,null);assert.ok(Math.hypot(outGreat.world[0]-approaches.great.foot.x,outGreat.world[1]-approaches.great.foot.y)<10);
  assert.equal(outGreat.visit,null);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  console.log('PASS: both exterior approaches, independent troll cave state, all three chambers, ore shipment, moving smiths, exactly two bars after resuming, and both exits by touch and keyboard.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
