'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8796/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const sampling=`
 const points=(x,y,w,h)=>Array.from({length:37*37},(_,i)=>[x+(i%37-18)*w/36,y+(Math.floor(i/37)-18)*h/36]);
 const toScreen=(x,y)=>{const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
  return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];};
 const observed={};
 const drawImg=ctx.drawImage.bind(ctx);
 ctx.drawImage=(a,...b)=>{
  if(a===woodlandCoopArt)observed.coop=b[2];
  if(a===woodShedArt){observed.shedFrames=(observed.shedFrames||0)+1;observed.shedScale=ctx.getTransform().a;}
  if(vikingFarmImages.includes(a))observed.garden=[vikingFarmImages.indexOf(a)+1,b[2]];
  drawImg(a,...b);
 };
 window.campFacadeQA={
  assets(){return [...cleanHouseArt.slice(1),woodlandCoopArt].every(img=>img.complete&&img.naturalWidth);},
  seed(earned=true){
   Object.assign(state,{campTier:earned?2:0,coopTier:earned?1:0,woodStorageTier:earned?1:0,gardenTier:earned?2:0,
    campClearingDone:earned,wood:14,woodStored:earned?9:0,stone:12,twigs:15,autonomy:false,resting:false,daytime:70,devKitEnabled:true});
   // Pause unrelated camp workers that otherwise spend or collect these materials.
   state.weather={mode:'clear'};state.henCount=0;syncChickens();tickInca=()=>{};tickBrian=()=>{};tickAmy=()=>{};grandparents.tick=()=>{};tickWoodlandCompanions=()=>{};
   incaActor.ready=false;
  },
  status(){
   const g=homeExteriorGeometry(),door=campDoorAdapters().find(d=>d.id==='home');
   const geometry=[g.doorX,g.stepY,g.w,g.h,homeDoorHit(g.doorX,g.stepY),door?.feet||null];
   const physics=points(g.x,g.baseY-240,850,580).concat(points(coopPlot.x,coopPlot.y,370,410),
    points(woodPlot.x,woodPlot.y,420,560),points(gardenPlot.x,gardenPlot.y,750,650)).map(([x,y])=>Number(blockedByHomestead(x,y))).join('');
   const actual=[state.campTier,state.coopTier,state.woodStorageTier,state.gardenTier,state.wood,state.woodStored,state.stone,state.twigs,
    farmDimensions(),coopEntrance(),woodStoreLimit(),gardenCapacity(),gardenCrops.map(c=>farmCropPoint(c,0))];
   return {actual,geometry,physics,room:campDoorRoom?.kind||null,previews:['home','coop','woodstore','garden'].map(campFacadePreview),
    facade:cleanHouseArt.indexOf(homeFacadeGeometry().sprite),observed:{...observed}};
  },
  testLegacy(t){housePreviewTier=t;},
  paint(kind){
   let x,y;
   if(kind==='home'){const g=homeFacadeGeometry();x=g.x;y=g.top+g.h*.41;}
   else if(kind==='coop'){x=coopPlot.x;y=coopPlot.y+15-coopSize(campFacadePreview('coop')||state.coopTier).h*.66;}
   else if(kind==='woodstore'){x=woodPlot.x;y=woodPlot.y+11-[0,236,300,360][campFacadePreview('woodstore')||state.woodStorageTier]*.51;}
   else {x=gardenPlot.x;y=gardenPlot.y;}
   Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;
   return toScreen(x,y);
  },
  actualDoor(){
   const g=homeExteriorGeometry(),foot=campDoorFoot(campDoorAdapters().find(d=>d.id==='home'));
   Object.assign(state,{x:foot.x,y:foot.y+11,autonomy:false,resting:false});
   controlledSibling='haigen';campDoorReadyAt=0;cameraDetached=false;chartSurvey=false;focusGameSiblingCamera(state);
   return toScreen(g.doorX,g.stepY-23);
  },
  write(){return writeGameSave(true);}
 };
`;
(async()=>{
 const browserType=process.env.GAME_QA_WEBKIT?webkit:chromium;
 const b=await browserType.launch(browserType===webkit?{headless:true,...(process.env.GAME_QA_WEBKIT_EXE?{executablePath:process.env.GAME_QA_WEBKIT_EXE}:{})}:{headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response,body:s.replace(mark,sampling+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.campFacadeQA?.assets(),null,{timeout:60000});
  const tap=async ([x,y])=>{assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'game',JSON.stringify({width,x,y}));await p.touchscreen.tap(x,y);};
  const start=async()=>{
   await p.locator('#v127Gear').tap();const more=p.locator('.v127-advanced');
   if(!await more.evaluate(e=>e.open))await more.locator('summary').tap();
   await p.getByRole('button',{name:'Developer testing'}).tap();
   await p.getByRole('button',{name:'Building previews',exact:true}).tap();
  };
  const status=()=>p.evaluate(()=>campFacadeQA.status());
  const noSideEffects=async baseline=>{
   const now=await status();
   for(const k of ['actual','geometry','physics'])assert.deepEqual(now[k],baseline[k],k);
  };
  const photo=async name=>{if(process.env.BUILDING_QA_OUT)await p.screenshot({path:process.env.BUILDING_QA_OUT+'/'+width+'-'+name+'.png'});};
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await p.evaluate(()=>campFacadeQA.seed());
  const baseline=await status();
  // The older artwork selector also used to move the real door and foundation.
  await p.evaluate(()=>campFacadeQA.testLegacy(5));
  await noSideEffects(baseline);
  await p.evaluate(()=>campFacadeQA.testLegacy(0));
  for(const [kind,name,label,tier] of [
   ['home','First Clearing home','Stronghold',5],
   ['coop','Chicken coop','Level 3',3],
   ['woodstore','Wood storage','Level 3',3],
   ['garden','Kitchen garden','Level 5',5]
  ]){
   const point=await p.evaluate(kind=>campFacadeQA.paint(kind),kind);
   if(kind==='garden')await p.waitForFunction(()=>campFacadeQA.status().observed.garden?.[0]===2,null,{timeout:25000});
   if(kind==='woodstore')await p.waitForFunction(()=>campFacadeQA.status().observed.shedScale>0,null,{timeout:25000});
   await p.waitForTimeout(300); const renderedBefore=(await status()).observed;
   await photo(kind+'-actual');
   await start();await p.getByRole('button',{name,exact:true}).tap();await p.getByRole('button',{name:label,exact:true}).tap();
   const renderedPoint=await p.evaluate(kind=>campFacadeQA.paint(kind),kind);
   if(kind==='home')assert.equal((await status()).facade,5);
   if(kind==='coop')await p.waitForFunction(()=>campFacadeQA.status().observed.coop===250);
   if(kind==='woodstore'){
    assert.ok(renderedBefore.shedScale>0,'ordinary woodshed was painted');
    await p.waitForFunction(before=>campFacadeQA.status().observed.shedScale>before*1.4,renderedBefore.shedScale);
   }
   if(kind==='garden')await p.waitForFunction(()=>campFacadeQA.status().observed.garden?.[0]===5);
   await photo(kind+'-preview');
   await noSideEffects(baseline);
   await tap(renderedPoint);await p.getByRole('heading',{name:'Building preview · '+name,exact:true}).waitFor();
   assert.equal(await p.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'true');
   await p.getByRole('button',{name:'Use actual building',exact:true}).tap();
   assert.deepEqual((await status()).previews,[0,0,0,0]);
  }
  await start();await p.getByRole('button',{name:'First Clearing home',exact:true}).tap();await p.getByRole('button',{name:'Stronghold'}).tap();
  await tap(await p.evaluate(()=>campFacadeQA.actualDoor()));
  await p.waitForFunction(()=>campFacadeQA.status().room==='home');
  await photo('earned-interior');
  assert.equal(await p.evaluate(()=>campFacadeQA.write()),true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await status()).previews,[0,0,0,0]);
  assert.equal((await status()).room,'home');
  await p.evaluate(()=>{campFacadeQA.seed(false);});
  const empty=await status();
  // No ghost walls can exist on an unbuilt plot.
  await p.evaluate(()=>campFacadeQA.testLegacy(5));await noSideEffects(empty);
  assert.deepEqual(errors,[]);
  console.log('PASS rendered home, coop, woodshed and farm previews; world taps, 5476 blocked-footing samples, real door, save reload',width,height);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
