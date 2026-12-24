'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [name,width,height] of [['phone',390,844],['tablet',1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const source=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8'),mark=' window.__v127Bridge={';assert.ok(source.includes(mark));
   await r.fulfill({contentType:'application/javascript',body:source.replace(mark,`
    { let growerDraws=0,houseDraws=0,drawnSack=false;const person=saltwickArt.person,house=saltwickArt.building;
    saltwickArt.person=(g,a,t)=>{const result=person(g,a,t);if(a.id==='sigrid'&&!a.inside){growerDraws++;drawnSack=!!result?.barleySack;}return result;};
    saltwickArt.building=(g,o)=>{const ok=house(g,o);if(ok&&o.id===24000)houseDraws++;return ok;};
    window.hamletQA={
     stage(t,x,y){state.daytime=t;state.autonomy=false;state.resting=false;state.hunger=state.energy=state.health=100;controlledSibling='haigen';
      state.x=cam.x=x;state.y=cam.y=y;cameraDetached=true;cameraLastPanAt=performance.now();
      // Apply each synthetic clock checkpoint even if no frame runs between CDP commands.
      // The shipping simulation intentionally limits catch-up to one game day.
      advanceSaltwickNetwork();},
     pauseRendering(paused){pageSuspended=paused;},
     geometry(id){return saltwickArt.homeSpec({id});},
     read(){return {v:saltwickHamletView(),growerDraws,houseDraws,drawnSack,room:visitorBuilding?.id,x:state.x,y:state.y,haigen:stockhouseVisit,coast:saltwickResidents.stock.grain,coastalFish:saltwickResidents.stock.fish,bread:saltwickResidents.stock.bread,mealPot:{...hamletFarm.mealPot}};},
     screen(dx,dy,id=24000){const o=saltwickArt.homeSpec({id}),b=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {x:b.left+(W/2+(o.x+dx-cam.x)*z)*b.width/W,y:b.top+(H/2+(o.y+dy-cam.y)*z)*b.height/H};},
     probe(){const bad=[];let n=0;
      for(const route of [...inlandFarm.paths,inlandFarm.barleyPath])for(let i=1;i<route.length;i++){
       const [x,y]=route[i-1],[X,Y]=route[i],d=Math.ceil(Math.hypot(X-x,Y-y)/4);
       for(let j=0;j<=d;j++){const u=x+(X-x)*j/d,v=y+(Y-y)*j/d;n++;if(blockedBySolid(u,v)||islandDepth(u,v)<55)bad.push([i,u,v]);}
      }
      const g=saltwickArt.farmerhouse;
      return {bad,n,gate:!blockedBySolid(696,6129),rail:blockedBySolid(696,6104),solid:blockedBySolid(g.x+70,g.y-15),sill:!blockedBySolid(g.x,g.y+8),adult:g.doorHeight>=110&&g.w>g.h*1.8};
     },
     store(){pageSuspended=true;save();return JSON.parse(localStorage.getItem('wandererV127PreviewSave')).saltwickHamlet;}
    };
   } `+mark)});
  });
  const ready=async()=>{await p.waitForFunction(()=>window.__v127UIReady&&window.__haigenWorldReady&&window.hamletQA,null,{timeout:75000});
   await p.waitForFunction(()=>{const o=document.getElementById('woodlandOpening');return !o||o.hidden||getComputedStyle(o).pointerEvents==='none';});};
  const stage=(...v)=>p.evaluate(v=>hamletQA.stage(...v),v);
  const read=()=>p.evaluate(()=>hamletQA.read());
  const snap=async label=>{if(process.env.HAMLET_QA_OUT){fs.mkdirSync(process.env.HAMLET_QA_OUT,{recursive:true});await p.screenshot({path:process.env.HAMLET_QA_OUT+'/'+name+'-'+label+'.png'});}};
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const q=await p.evaluate(()=>hamletQA.probe());assert.deepEqual(q.bad,[]);assert.ok(q.solid&&q.sill&&q.adult&&q.gate&&q.rail);
  await stage(45,830,6010);await p.waitForFunction(()=>hamletQA.read().growerDraws>0);
  assert.equal((await read()).v.person.action,'sow');await snap('sowing');
  await stage(49,830,6010);assert.equal((await read()).v.stock.seed,3);
  await stage(57,715,6153);assert.deepEqual((await read()).v.flock.sheep.map(a=>a.fleece),[1,1]);
  await stage(265,830,6010);assert.equal((await read()).v.field,'growing');
  await stage(443,830,6010);assert.equal((await read()).v.person.action,'sickle');await snap('harvest');
  await stage(455,830,6010);assert.equal((await read()).v.stock.cut,8);assert.equal((await read()).v.stock.grain,0);assert.equal((await read()).v.flock.rawWool,2);
  const before=await p.evaluate(()=>hamletQA.store());assert.equal(before.cut,8);assert.equal(before.rawWool,2);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).v.stock.cut,8);
  await stage(466,938,6421);assert.equal((await read()).v.stock.grain,8);assert.equal((await read()).v.stock.cut,0);assert.equal((await read()).v.flock.wool,2);
  await p.locator('#interactBtn').tap();assert.match(await p.locator('#modalBody').textContent(),/Barn barley: 8.*Barn wool: 2/s);
  await p.locator('#closeBtn').tap();await snap('barn');
  await stage(530,655,5570);
  await p.waitForFunction(()=>hamletQA.read().houseDraws>0);
  const art=await p.evaluate(()=>performance.getEntriesByType('resource').find(x=>x.name.includes('saltwick-wide-farm.webp'))?.responseStatus);
  assert.ok(art===200||art===304,'farmhouse image loaded');await snap('farmhouse');
  const door=await p.evaluate(()=>hamletQA.screen(0,-32));await p.touchscreen.tap(door.x,door.y);
  await p.waitForFunction(()=>hamletQA.read().room===24000);
  assert.equal((await read()).v.person.homeAction,'sleep');await snap('at-home');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>!hamletQA.read().room);
  await p.keyboard.up('ArrowDown');await p.waitForTimeout(720);
  await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>hamletQA.read().room===24000);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>!hamletQA.read().room);
  await p.keyboard.up('ArrowDown');
  for(const [id,asset] of [[24006,'saltwick-wide-barn.webp'],[24003,'saltwick-wide-shepherd.webp']]){
   const {x,y}=await p.evaluate(id=>hamletQA.geometry(id),id);
   await stage(530,x,y+54);
   await p.waitForFunction(asset=>performance.getEntriesByType('resource').some(e=>e.name.includes(asset)&&(e.responseStatus===200||e.responseStatus===304)),asset);
   const sill=await p.evaluate(id=>hamletQA.screen(0,-27,id),id);await p.touchscreen.tap(sill.x,sill.y);
   await p.waitForFunction(id=>hamletQA.read().room===id,id);
   if(id===24003)assert.equal((await read()).v.flock.shepherd.homeAction,'sleep');
   await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>hamletQA.read().haigen?.y<.73);
   await p.keyboard.up('ArrowUp');await snap(id===24006?'shared-barn':'shepherd-cottage');
   await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>!hamletQA.read().room);
   await p.keyboard.up('ArrowDown');
  }
  await stage(530,730,6129);await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(()=>hamletQA.read().x<676);await p.keyboard.up('ArrowLeft');
  await snap('east-gate');
  await stage(598,1120,6116);
  assert.equal((await read()).v.loom.parcel,2);assert.equal((await read()).v.loom.cloth,0);
  assert.equal((await read()).v.flock.wool,0);
  const bundle=await p.evaluate(()=>hamletQA.store());assert.equal(bundle.parcel,2);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).v.loom.parcel,2);assert.equal((await read()).v.loom.fibre,0);
  await stage(616,1205,5994);
  assert.equal((await read()).v.loom.weaver.action,'spindle');assert.equal((await read()).v.loom.fibre,2);
  await snap('spinning');
  await p.locator('#interactBtn').tap();assert.match(await p.locator('#modalBody').textContent(),/Raw fibre: 2.*Finished cloth: 0/s);await p.locator('#closeBtn').tap();
  await stage(650,1160,5914);
  assert.equal((await read()).v.loom.weaver.homeAction,'weaving');
  await p.waitForFunction(()=>performance.getEntriesByType('resource').some(x=>x.name.includes('saltwick-wide-loom.webp')&&[200,304].includes(x.responseStatus)));
  const loomDoor=await p.evaluate(()=>hamletQA.screen(0,-29,24005));await p.touchscreen.tap(loomDoor.x,loomDoor.y);
  await p.waitForFunction(()=>hamletQA.read().room===24005);await snap('working-loom');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>!hamletQA.read().room);await p.keyboard.up('ArrowDown');
  await p.waitForTimeout(720);
  await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>hamletQA.read().room===24005);await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>!hamletQA.read().room);await p.keyboard.up('ArrowDown');
  await stage(660,1205,5994);
  assert.equal((await read()).v.loom.yarn,0);assert.equal((await read()).v.loom.cloth,1);
  await p.locator('#interactBtn').tap();assert.match(await p.locator('#modalBody').textContent(),/Finished cloth: 1/);await p.locator('#closeBtn').tap();
  // Use a naturally harvested crop with no stock injection. Hold the frame
  // loop during clock jumps so this also exercises slow or skipped browser frames.
  await p.evaluate(()=>hamletQA.pauseRendering(true));
  try{
   for(const t of [835,1010,1185])await stage(t,900,6400);
   assert.equal((await read()).v.stock.seed,0,'The next sowing used the last three seeds');
   await stage(1277,900,6400);
   assert.equal((await read()).v.stock.seed,3,'Reserve three seeds from the second harvest');
  }finally{await p.evaluate(()=>hamletQA.pauseRendering(false));}
  // The two actual harvests still yield the old total minus real porridge grain.
  const available=await read(),grain=available.v.stock.grain,used=available.mealPot.grainUsed;
  assert.equal(grain+used,10,'both harvests conserved, including household meals');
  assert.ok(used>0&&available.mealPot.served<=3*used);
  const expectedCargo=Math.min(2,Math.max(0,grain-6));assert.ok(expectedCargo>0,'real surplus remains for trade');
  assert.equal(available.v.supply.cargo,0);
  await p.locator('#interactBtn').tap();assert.match(await p.locator('#modalBody').textContent(),new RegExp('Barley used for porridge: '+used));await p.locator('#closeBtn').tap();
  await stage(1300,1490,6540);
  const cargo=await read(),carrier=cargo.v.person;
  assert.equal(cargo.v.stock.grain,grain-expectedCargo);assert.equal(cargo.v.supply.cargo,expectedCargo);assert.equal(cargo.coast,0);
  assert.ok(carrier.moving&&carrier.barleySack&&carrier.supplyTrip&&!carrier.inside);
  await stage(1300,carrier.x+95,carrier.y+80);
  await p.waitForFunction(()=>hamletQA.read().drawnSack);
  await snap('carrying-barley');
  await stage(1300,carrier.x+29,carrier.y+16);
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),new RegExp('Sigrid.*Barley in transit: '+expectedCargo,'s'));
  await p.locator('#closeBtn').tap();
  const loaded=await p.evaluate(()=>hamletQA.store());assert.equal(loaded.supply.cargo,expectedCargo);assert.equal(loaded.supply.total,0);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).v.supply.cargo,expectedCargo);
  await stage(1314.1,1770,7418);const fishBefore=(await read()).coastalFish;
  await stage(1315.1,1770,7418);const delivered=await read();
  assert.equal(delivered.v.supply.total,expectedCargo);assert.equal(delivered.coast,expectedCargo);assert.equal(delivered.v.supply.cargo,0);
  // This exact scarcity fixture now earns a real reciprocal fish parcel.
  assert.match(delivered.v.person.activity,/Giving barley and receiving a fish parcel/);
  assert.equal(delivered.coastalFish,fishBefore-1);assert.equal(delivered.v.supply.fishCargo,1);assert.equal(delivered.v.fish,0);
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),new RegExp('Village grain: '+expectedCargo+'.*Delivered to Runa: '+expectedCargo,'s'));
  await p.locator('#closeBtn').tap();await snap('barley-at-bakery');
  await stage(1316.2,1770,7418);assert.equal((await read()).coast,expectedCargo-1);assert.equal((await read()).bread,1);
  await stage(1340,1580,6750);const back=await read();assert.ok(back.v.person.moving&&back.v.person.barleySack);assert.equal(back.v.supply.fishCargo,1);assert.equal(back.v.fish,0);
  await stage(1364.2,952,6441);const returned=await read();assert.equal(returned.v.supply.messageBarley,expectedCargo);
  assert.equal(returned.v.supply.fishCargo,0);assert.equal(returned.v.supply.fishDelivered,1);assert.equal(returned.v.fish,1);
  await p.locator('#interactBtn').tap();assert.match(await p.locator('#modalBody').textContent(),new RegExp('Shared barn tally.*Last accepted: '+expectedCargo,'s'));await p.locator('#closeBtn').tap();
  await stage(1390,655,5570);assert.ok((await read()).v.person.inside,'Sigrid only returns to one home');
  assert.deepEqual(errors,[]);
  console.log(name+': '+q.n+' route probes, authentic touch and walk entry, working barley, wool and cloth, real delivery, baked bread, in-transit reload and tallies passed.');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
