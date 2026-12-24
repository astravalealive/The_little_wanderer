'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8967/haigen.html'),base=process.env.BASE_PROFILE_URL?new URL(process.env.BASE_PROFILE_URL):null;assert.equal(url.hostname,'127.0.0.1');if(base)assert.equal(base.hostname,'127.0.0.1');
const files=['assets/troll-cavern-base.png','assets/workshop_interior.png'],size=files.map(f=>fs.statSync(f).size),resource=u=>files.findIndex(f=>new URL(u).pathname.endsWith('/'+f));
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const make=async()=>{const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));return p;};
 let baseline=null;
 if(base){const p=await make(),req=[0,0],loaded=[0,0];p.on('request',r=>{const i=resource(r.url());if(i>=0)req[i]++;});p.on('response',r=>{const i=resource(r.url());if(i>=0&&r.ok())loaded[i]++;});
  await p.goto(base.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady,null,{timeout:65000});
  await p.waitForTimeout(1800);baseline={req,loaded};assert.deepEqual(req,[1,1]);await p.close();}
 const p=await make(),errors=[],requests=[0,0],failed=[0,0],holds=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{const i=resource(r.url());if(i>=0)requests[i]++;});
 // An actual pending image transfer exercises entry while its art isn't ready.
 for(const f of files)await p.route('**/'+f,async r=>{const i=files.indexOf(f);if(i===0&&requests[i]===1){failed[i]++;return r.abort('failed');}
  if((i===0&&requests[i]===2)||(i===1&&requests[i]===1))await new Promise(resolve=>holds[i]=resolve);
  await r.continue();});
 const installQA=async page=>page.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 await r.fulfill({response:a,body:s.replace(k,`
 window.interiorArtQA={
  snapshot(){
   return {m:mountainInside,w:workshopInside,survey:workshopSurvey,visit:incaVisit?.kind||null,
    haigen:[state.x,state.y],inca:[incaActor.x,incaActor.y],built:workshopPlan().built,repair:workshopPlan().repairStage,
    loaded:[mountainArt.complete&&!!mountainArt.naturalWidth,workshopArt.complete&&!!workshopArt.naturalWidth],
    src:[!!mountainArt.getAttribute('src'),!!workshopArt.getAttribute('src')],clock:state.residentClock,
    dims:[[mountainArt.naturalWidth,mountainArt.naturalHeight],[workshopArt.naturalWidth,workshopArt.naturalHeight]]};
  },
  place(kind,who,far=false){
   pageSuspended=true;close();state.autonomy=false;state.resting=false;state.daytime=35;
   mountainInside=false;mountainChamber=null;mountainTransition=0;workshopInside=false;workshopSurvey=false;visitorRoom=null;incaVisit=null;
   trollDoorCooldown=0;workshopDoorCooldown=0;cameraDetached=far;chartSurvey=far;controlledSibling=who;
   const a=who==='inca'?incaActor:state;
   if(who==='inca')Object.assign(incaActor,{ready:true,room:null,doorWait:0,moving:false});
   let p,foot,door;
   if(kind==='cave'){
    p=trollStumpHome;foot={x:p.x,y:p.y+12};door={x:p.x,y:p.y-65};
   }else{
    Object.assign(workshopPlan(),{built:true,repairStage:3,metEinar:true,pouch:true,hammer:true,blueprint:true,departed:true});
    p=workshopPlan();foot={x:p.x,y:p.y+12};const h=572*workshopExterior.naturalHeight/workshopExterior.naturalWidth;
    if(!Number.isFinite(h))throw Error('workshop outside art not ready');
    door={x:p.x+572*.055,y:p.y+12-h*.31};if(!workshopDoorHit(door.x,door.y))throw Error('workshop door fixture');
   }
   if(!far){
    const options=[[0,26],[0,38],[-16,31],[16,31],[0,45],[-29,35],[29,35],[0,12]];
    const start=options.map(([x,y])=>({x:foot.x+x,y:foot.y+y})).find(q=>incaLand(q.x,q.y)&&autoStand(q.x,q.y)&&
      (kind==='cave'?Math.hypot(q.x-p.x,q.y-p.y+12)<72:campDoorDryLine(q,foot)&&dist(q,foot)<92));
    if(!start)throw Error('No dry '+kind+' entry fixture');Object.assign(a,start);
   }else{
    const camp={x:cottage.x+90,y:cottage.y+150};
    if(!autoStand(camp.x,camp.y)||!incaLand(camp.x,camp.y)||dist(camp,p)<900)throw Error('remote camp fixture');
    Object.assign(a,camp);
   }
   Object.assign(cam,door);
   const rect=gameCanvas.getBoundingClientRect(),z=worldZoom();
   return {screen:[rect.left+(W/2+(door.x-cam.x)*z)*rect.width/W,rect.top+(H/2+(door.y-cam.y)*z)*rect.height/H],state:this.snapshot(),door};
  },
  retry(){preloadNearbyInteriorArt(performance.now());return this.snapshot();},
  attemptForcedInca(kind){return beginIncaVisit({kind});},
  paint(){
   let blits=0;const prev=ctx.drawImage;
   ctx.drawImage=function(im,...a){if(im===mountainArt||im===workshopArt)blits++;return prev.call(this,im,...a);};
   try{if(mountainInside)drawMountain();if(workshopInside)drawWorkshop();}finally{ctx.drawImage=prev;}
   return {blits,state:this.snapshot()};
  },
  exitTarget(){
   const r=gameCanvas.getBoundingClientRect(),bw=gameCanvas.width,bh=gameCanvas.height;
   if(mountainInside){
    Object.assign(mountainPlayer,{x:790,y:975});mountainTransition=0;
    const v=mountainView();return [r.left+(v.x+790*v.sc)*r.width/bw,r.top+(v.y+995*v.sc)*r.height/bh];
   }
   if(workshopInside){Object.assign(workshopPlayer,{x:760,y:840});const v=sillRoomView(1536,1024);return [r.left+(v.ox+760*v.sc)*r.width/bw,r.top+(v.oy+935*v.sc)*r.height/bh];}
   throw Error('not inside');
  },
  dry(){return autoStand(state.x,state.y)&&incaLand(state.x,state.y);},
  saveNear(){if(!writeGameSave(true))throw Error('disposable save failed');return Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]));},
  previewArt:()=>!!workshopExterior.naturalWidth&&!!trollStumpImage.naturalWidth,
  restore(){pageSuspended=false;}
 };
 `+k)});});
 await installQA(p);
 const leave=async()=>{const before=await p.evaluate(()=>interiorArtQA.snapshot()),at=await p.evaluate(()=>interiorArtQA.exitTarget());
  if(before.m)await p.locator('#interactBtn').tap();else await p.touchscreen.tap(...at);
  return p.evaluate(()=>interiorArtQA.snapshot());};
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.interiorArtQA?.previewArt(),null,{timeout:65000});
 await p.waitForTimeout(1800);const cold=await p.evaluate(()=>interiorArtQA.snapshot());assert.deepEqual(requests,[0,0]);assert.deepEqual(cold.src,[false,false]);assert.deepEqual(cold.loaded,[false,false]);
 // A harmless far-off pane cannot enter while loading. Physical actor starts at a validated dry threshold.
 const cave=await p.evaluate(()=>interiorArtQA.place('cave','haigen'));await p.touchscreen.tap(...cave.screen);
 await p.waitForFunction(()=>interiorArtQA.snapshot().src[0],null,{timeout:10000});
 assert.equal(requests[0],1);assert.equal(failed[0],1);
 const pending1=await p.evaluate(()=>interiorArtQA.snapshot());assert.equal(pending1.m,false);assert.deepEqual(pending1.haigen,cave.state.haigen);
 await p.waitForTimeout(3800);await p.evaluate(()=>interiorArtQA.retry());
 for(let i=0;i<80&&!holds[0];i++)await p.waitForTimeout(100);
 assert.ok(holds[0]);const pending2=await p.evaluate(()=>interiorArtQA.snapshot());assert.equal(pending2.m,false);assert.equal(pending2.loaded[0],false);assert.equal(requests[0],2);
 holds[0]();await p.waitForFunction(()=>interiorArtQA.snapshot().loaded[0],null,{timeout:15000});
 await p.touchscreen.tap(...cave.screen);const painted=await p.evaluate(()=>interiorArtQA.paint());assert.equal(painted.state.m,true);assert.ok(painted.blits>0);
 const caveExit=await leave();assert.equal(caveExit.m,false);assert.equal(caveExit.visit,null);assert.ok(await p.evaluate(()=>interiorArtQA.dry()));
 const incaCave=await p.evaluate(()=>interiorArtQA.place('cave','inca'));await p.touchscreen.tap(...incaCave.screen);const iPaint=await p.evaluate(()=>interiorArtQA.paint());assert.equal(iPaint.state.m,true);assert.equal(iPaint.state.visit,'mountain');assert.ok(iPaint.blits>0);const iExit=await leave();assert.equal(iExit.visit,null);assert.equal(iExit.m,false);
 const workshop=await p.evaluate(()=>interiorArtQA.place('workshop','inca'));await p.touchscreen.tap(...workshop.screen);
 for(let i=0;i<80&&!holds[1];i++)await p.waitForTimeout(100);assert.ok(holds[1]);const shopPending=await p.evaluate(()=>({state:interiorArtQA.snapshot(),forced:interiorArtQA.attemptForcedInca('workshop')}));assert.equal(shopPending.state.w,false);assert.equal(shopPending.state.visit,null);assert.equal(shopPending.forced,false);assert.deepEqual(shopPending.state.inca,workshop.state.inca);
 holds[1]();await p.waitForFunction(()=>interiorArtQA.snapshot().loaded[1],null,{timeout:15000});await p.touchscreen.tap(...workshop.screen);
 const shopPaint=await p.evaluate(()=>interiorArtQA.paint());assert.equal(shopPaint.state.w,true);assert.equal(shopPaint.state.visit,'workshop');assert.ok(shopPaint.blits>0);
 const shopExit=await leave();assert.equal(shopExit.visit,null);assert.deepEqual(shopExit.inca,workshop.state.inca);assert.equal(shopExit.repair,3);
 const shopHaigen=await p.evaluate(()=>interiorArtQA.place('workshop','haigen'));await p.touchscreen.tap(...shopHaigen.screen);
 const shopH=await p.evaluate(()=>interiorArtQA.paint());assert.equal(shopH.state.w,true);assert.ok(shopH.blits>0);await leave();
 const remote=await p.evaluate(()=>interiorArtQA.place('workshop','haigen',true));await p.touchscreen.tap(...remote.screen);const survey=await p.evaluate(()=>interiorArtQA.paint());assert.equal(survey.state.w,true);assert.equal(survey.state.survey,true);assert.deepEqual(survey.state.haigen,remote.state.haigen);assert.ok(survey.blits>0);const end=await leave();assert.equal(end.w,false);assert.deepEqual(end.haigen,remote.state.haigen);assert.ok(Math.hypot(remote.state.haigen[0]-remote.door.x,remote.state.haigen[1]-remote.door.y)>900);
 assert.deepEqual(requests,[2,1]);assert.deepEqual(errors,[]);
 // Use an actual saved, valid built-workshop position from this disposable profile.
 const savedPlace=await p.evaluate(()=>interiorArtQA.place('workshop','haigen'));const saved=await p.evaluate(()=>interiorArtQA.saveNear());
 const restored=await make(),restReq=[0,0];restored.on('request',r=>{const i=resource(r.url());if(i>=0)restReq[i]++;});restored.on('pageerror',e=>errors.push(e.message));await installQA(restored);
 await restored.addInitScript(data=>{if(location.hostname==='127.0.0.1')for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);},saved);
 await restored.goto(url.href,{waitUntil:'domcontentloaded'});await restored.waitForFunction(()=>window.__haigenWorldReady&&window.interiorArtQA?.snapshot().loaded[1],null,{timeout:65000});const restoreState=await restored.evaluate(()=>interiorArtQA.snapshot());
 assert.equal(restoreState.built,true);assert.equal(restoreState.repair,3);assert.equal(restReq[1],1);assert.equal(restReq[0],0);assert.ok(Math.hypot(restoreState.haigen[0]-savedPlace.state.haigen[0],restoreState.haigen[1]-savedPlace.state.haigen[1])<90);await restored.close();
 const preview=await make(),prevReq=[0,0],previewURL=new URL(url.href);previewURL.searchParams.set('workshopPreview','1');preview.on('request',r=>{const i=resource(r.url());if(i>=0)prevReq[i]++;});preview.on('pageerror',e=>errors.push(e.message));await installQA(preview);
 await preview.goto(previewURL.href,{waitUntil:'domcontentloaded'});await preview.waitForFunction(()=>window.__haigenWorldReady&&window.interiorArtQA?.snapshot().w&&window.interiorArtQA?.snapshot().loaded[1],null,{timeout:65000});
 const previewPaint=await preview.evaluate(()=>interiorArtQA.paint());assert.ok(previewPaint.blits>0);assert.deepEqual(prevReq,[0,1]);await preview.close();assert.deepEqual(errors,[]);
 console.log('PASS',width,height,JSON.stringify({baseline,coldRequests:[0,0],bytesDeferred:size.reduce((a,b)=>a+b,0),sizes:size,requests,failed,cave:painted.state.dims[0],cavePaint:[painted.blits,iPaint.blits],workshop:shopPaint.state.dims[1],shopPaint:[shopPaint.blits,shopH.blits,survey.blits],initial:cold,final:end,bootNear:restoreState,restReq,preview:prevReq}));await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
