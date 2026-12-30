'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8794/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FAMILY_ADVICE_WIDTH||w===+process.env.FAMILY_ADVICE_WIDTH))for(const outcome of ['trusted','own'].filter(x=>!process.env.FAMILY_ADVICE_OUTCOME||x===process.env.FAMILY_ADVICE_OUTCOME)){
 const who=width===390?'haigen':'inca',peer=who==='haigen'?'inca':'haigen';
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];p.setDefaultTimeout(90000);p.setDefaultNavigationTimeout(180000);p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))console.error('WORLD ERROR',m.text())});
 const legacy=process.env.FAMILY_ADVICE_LEGACY?fs.readFileSync(process.env.FAMILY_ADVICE_LEGACY,'utf8'):null;
 if(legacy){const q=JSON.parse(legacy);assert.ok(q.quietFamilyBeat&&!q.familyAdviceChoices);await p.addInitScript(raw=>{if(!localStorage.getItem('wandererV127PreviewSave'))localStorage.setItem('wandererV127PreviewSave',raw)},legacy);}
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));await r.fulfill({response,body:raw.replace(" const actor=chartViewActor(),px=(actor.x-WORLD_MIN)*sc,py=(actor.y-WORLD_MIN)*sc;", " const actor=chartViewActor(),px=(actor.x-WORLD_MIN)*sc,py=(actor.y-WORLD_MIN)*sc;window.__familyMapDraw={who:controlledSibling,x:actor.x,y:actor.y,px,py,target:advice?.target||null,t:performance.now()};").replace(" fieldRouteAssist=null;if(message)notify(message);return true;", " const a=fieldRouteActor(fieldRouteAssist.who);window.__familyRouteStop={who:fieldRouteAssist.who,x:a.x,y:a.y,target:fieldRouteAssist.target,gap:dist(a,fieldRouteAssist.target),leg:fieldRouteAssist.leg,legs:fieldRouteAssist.path.length,message,t:performance.now()};fieldRouteAssist=null;if(message)notify(message);return true;").replace(mark,`
 window.familyAdviceQA={
  actor(w){return w==='haigen'?state:incaActor;},
  setup(w){
   pageSuspended=true;close();idleTime=0;controlledSibling=w;cameraDetached=false;chartSurvey=false;cameraReleaseAt=-Infinity;incaVisit=null;
   Object.assign(state,{campClearingDone:true,daytime:180*20+60,autonomy:false,resting:false,health:100,energy:95,hunger:95,playerInstruction:null});
   Object.assign(incaActor,{ready:true,room:null,napping:false,resting:false,foodPause:0,wait:0,activity:null,target:null,moving:false,route:null,routeKey:null});
   const m=incaMind();Object.assign(m.needs,{health:100,hunger:95,energy:95});const a=this.actor(w),source=this.actor(familyAdvicePeer(w));
   const h={x:1617.7555553898724,y:1913.3484512108173},peer={x:1647,y:1833},start={x:1595.8662662170295,y:1973.4887789411155};
   Object.assign(a,h);Object.assign(source,peer);const noProof=!familyAdviceHint(w);
   const bushes=sceneryInView(h.x,h.y,750,750).filter(o=>o.type==='bush'&&incaBerryUsable(o,m)&&dist(h,o)>=180&&dist(h,o)<=650).sort((x,y)=>dist(h,x)-dist(h,y));
   let f=null;
   outer:for(const o of bushes)for(let i=0;i<24;i++){
    const angle=i*Math.PI/12,dir={x:Math.cos(angle),y:Math.sin(angle)},from={x:o.x+dir.x*105,y:o.y+dir.y*105},target={x:o.x+dir.x*55,y:o.y+dir.y*55};
    if(![h,peer,from,target,start].every(q=>fieldRouteStand(q.x,q.y))||!fieldRouteLine(from,target)||!fieldRouteLine(h,target)||!fieldRouteLine(peer,target)||!fieldRouteLine(start,h)||!grandMindClear(h,peer))continue;
    if(!familyAdvicePath(a,target))continue;f={o,h,peer,start,from,target};break outer;
   }
   if(!f)throw Error('No actual dry berry advice fixture');window.adviceFixture=f;
   Object.assign(source,f.from);const before={x:source.x,y:source.y,private:m.inventory.berries||0,shared:state.berries,at:state.harvestedAt[f.o.id]||0};
   let steps=0;for(;steps<160&&dist(source,f.o)>64;steps++){if(familyAdvicePeer(w)==='inca')incaWalkTo(f.target,50,5,true,.12);else autoTravel(f.target,50,5,.14);}
   if(dist(source,f.o)>65)throw Error('Actual harvest route did not reach bush');const moved={x:source.x,y:source.y};
   const ok=familyAdvicePeer(w)==='inca'?takeIncaBerryHarvest(f.o,source,m,'I picked ripe berries here.'):pickBerries(f.o,false);
   const key='berries:'+Math.round(f.o.x/120)+':'+Math.round(f.o.y/120),note=fieldBook(familyAdvicePeer(w)).find(e=>e.key===key);
   const after={private:m.inventory.berries||0,shared:state.berries,at:state.harvestedAt[f.o.id]};
   let returnSteps=0;for(;returnSteps<300&&dist(source,peer)>7;returnSteps++){if(familyAdvicePeer(w)==='inca')incaWalkTo(peer,50,5,true,.12);else autoTravel(peer,50,5,.14);}
   if(dist(source,peer)>8)throw Error('Actual source return failed '+JSON.stringify({peer,source:{x:source.x,y:source.y},returnSteps}));
   const returned={x:source.x,y:source.y};Object.assign(incaActor,{foodPause:120000,wait:120000,moving:false,route:null,target:null});incaMind().position={x:incaActor.x,y:incaActor.y,room:null};
   Object.assign(a,start);focusGameSiblingCamera(a);pageSuspended=false;idleTime=0;save();
   return {noProof,resource:{id:f.o.id,x:f.o.x,y:f.o.y},before,moved,steps,ok,after,note,returnSteps,returned,start,h,peer};
  },
  read(w){const a=this.actor(w),o=this.actor(familyAdvicePeer(w)),q=familyAdviceRecord(w);return {selected:controlledSibling,available:familyAdviceHint(w),record:q||null,other:familyAdviceRecord(familyAdvicePeer(w))||null,journal:familyAdviceJournal(w),verb:actionButtonState().verb,x:a.x,y:a.y,gap:dist(a,o),dry:fieldRouteStand(a.x,a.y),route:fieldRouteAssist?{who:fieldRouteAssist.who,target:fieldRouteAssist.target}:null,stage:state.story.stage,retired:state.story.oldStreamQuestRetired,truth:siblingMemoryAnswer(w,'Where is Dad?'),stock:[state.wood,state.stone,state.food,state.fish,state.berries,incaMind().inventory.berries||0],quiet:quietFamilyBeatRecord()||null,waymarks:state.frostholdWaymarkNotes||null};},
  candidate(w){return familyAdviceCandidate(w);},
  remote(w){const old={cameraDetached,chartSurvey};cameraDetached=true;chartSurvey=true;const v=familyAdviceHint(w);cameraDetached=old.cameraDetached;chartSurvey=old.chartSurvey;return v;},
  hearsay(w,q){const e=familyAdviceProofs(w).find(v=>v.key===q.key&&v.at===q.sourceAt),old=e.source;try{e.source=w;return familyAdviceStillValid(w,q);}finally{e.source=old;}},
  peerAway(w,away){const a=this.actor(familyAdvicePeer(w));if(away){this.oldPeer={x:a.x,y:a.y};Object.assign(a,{x:500,y:740});}else Object.assign(a,this.oldPeer);return this.read(w);},
  mapPixel(q){const cv=$('worldMap'),g=cv.getContext('2d'),x=(q.x-WORLD_MIN)*cv.width/WORLD_SPAN,y=(q.y-WORLD_MIN)*cv.height/WORLD_SPAN,r=cv.getBoundingClientRect();const ring=[];for(let yy=-12;yy<=12;yy++)for(let xx=-12;xx<=12;xx++)if(Math.abs(Math.hypot(xx,yy)-10)<1.25)ring.push([...g.getImageData(Math.round(x)+xx,Math.round(y)+yy,1,1).data]);const a=chartViewActor(),px=(a.x-WORLD_MIN)*cv.width/WORLD_SPAN,py=(a.y-WORLD_MIN)*cv.height/WORLD_SPAN;return {actor:{x:a.x,y:a.y,px,py},actualPinDistance:Math.hypot(x-px,y-py),ready:window.__haigenTrailsReady,tidied:sceneryTidied,selected:controlledSibling,pixel:[...g.getImageData(Math.round(x),Math.round(y),1,1).data],ringGold:ring.filter(c=>c[0]===229&&c[1]===184&&c[2]===94&&c[3]===255).length,point:[r.left+x/cv.width*r.width,r.top+y/cv.height*r.height],source:{x,y}};}
 };`+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});try{await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.familyAdviceQA&&window.__haigenTrailsReady!==undefined,null,{timeout:180000});}catch(e){console.error('HALO READINESS',JSON.stringify(await p.evaluate(()=>({world:window.__haigenWorldReady,ui:window.__v127UIReady,qa:typeof window.familyAdviceQA,trail:window.__haigenTrailsReady,error:document.getElementById('worldError')?.textContent}))));throw e;}
 const read=()=>p.evaluate(w=>familyAdviceQA.read(w),who);
 if(legacy){const old=await read();assert.equal(old.record,null);assert.deepEqual(old.quiet,JSON.parse(legacy).quietFamilyBeat);assert.deepEqual(old.waymarks,JSON.parse(legacy).frostholdWaymarkNotes||null);}
 const fixture=await p.evaluate(w=>familyAdviceQA.setup(w),who),before=await read();
 if(!legacy)assert.ok(fixture.noProof);assert.ok(fixture.ok&&fixture.steps>0&&Math.hypot(fixture.moved.x-fixture.before.x,fixture.moved.y-fixture.before.y)>25);
 assert.ok(fixture.returnSteps>10&&Math.hypot(fixture.returned.x-fixture.moved.x,fixture.returned.y-fixture.moved.y)>150);
 assert.equal(fixture.note.source,'experience');assert.equal(fixture.note.x,fixture.resource.x);assert.equal(fixture.note.y,fixture.resource.y);assert.ok(fixture.after.at>fixture.before.at);
 assert.equal(fixture.after.private,fixture.before.private+(peer==='inca'?2:0));assert.equal(fixture.after.shared,fixture.before.shared+(peer==='haigen'?3:0));
 assert.ok(before.gap>105&&!before.available&&!before.record&&before.dry);
 const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox(),center={x:box.x+box.width/2,y:box.y+box.height/2},dx=fixture.h.x-fixture.start.x,dy=fixture.h.y-fixture.start.y,d=Math.hypot(dx,dy);
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+38*dx/d,y:center.y+38*dy/d}]});await p.waitForFunction(w=>familyAdviceQA.read(w).available,who,{timeout:30000});}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 const approached=await read();assert.ok(approached.available&&approached.gap<=105&&Math.hypot(approached.x-before.x,approached.y-before.y)>30);
 assert.equal(await p.evaluate(w=>familyAdviceQA.remote(w),who),false);
 const candidate=await p.evaluate(w=>familyAdviceQA.candidate(w),who);assert.ok(candidate&&candidate.resource.id===fixture.resource.id);assert.equal(await p.evaluate(([w,q])=>familyAdviceQA.hearsay(w,q),[who,candidate]),false);
 async function openAdvice(){assert.equal((await read()).verb,who==='haigen'?'Ask Inca':'Ask Haigen');await p.locator('#interactBtn').tap();if(who==='haigen'){await p.locator('#familyAdviceOffer').waitFor({state:'visible',timeout:12000});await p.locator('#familyAdviceOffer').tap();}await p.locator('#familyAdviceTrust').waitFor({state:'visible',timeout:12000});}
 await openAdvice();await p.locator('#closeBtn').tap();assert.equal((await read()).record,null);
 if(outcome==='trusted'){await openAdvice();assert.equal((await p.evaluate(w=>familyAdviceQA.peerAway(w,true),who)).available,false);await p.locator('#familyAdviceTrust').tap();await p.locator('#familyAdviceTrust').waitFor({state:'hidden'});assert.equal((await read()).record,null);assert.equal((await p.evaluate(w=>familyAdviceQA.peerAway(w,false),who)).available,true);}
 // Baseline visible chart pixel at actual suggested standing point.
 await p.getByRole('button',{name:'Map',exact:true}).tap();await p.locator('#worldMap').waitFor({state:'visible'});const pixelBefore=await p.evaluate(q=>familyAdviceQA.mapPixel(q),candidate.target);assert.equal(await p.locator('#mapFamilyAdvice').count(),0);await p.locator('#closeBtn').tap();
 await openAdvice();
 let blockedSaveRollback=false;
 if(outcome==='trusted'){
  await p.evaluate(()=>{window.__haigenSaveWriteBlocked=true;});
  const savedBefore=await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave'));
  try{await p.locator('#familyAdviceTrust').tap();assert.equal((await read()).record,null);assert.ok(await p.locator('#familyAdviceTrust').isVisible());assert.equal(await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave')),savedBefore);blockedSaveRollback=true;}
  finally{await p.evaluate(()=>{window.__haigenSaveWriteBlocked=false;});}
 }
 const commitBefore=await read();await p.locator(outcome==='trusted'?'#familyAdviceTrust':'#familyAdviceOwn').tap();
 await p.waitForFunction(w=>familyAdviceQA.read(w).record!==null,who);const chosen=await read();assert.equal(chosen.record.outcome,outcome);assert.equal(chosen.record.peer,peer);assert.equal(chosen.other,null);assert.equal(chosen.available,false);assert.equal(chosen.stage,before.stage);assert.equal(chosen.retired,before.retired);assert.equal(chosen.truth,before.truth);assert.deepEqual(chosen.stock,commitBefore.stock);assert.deepEqual(chosen.quiet,before.quiet);assert.deepEqual(chosen.waymarks,before.waymarks);assert.equal(chosen.route,null);
 if(outcome==='trusted'){await p.locator('#viewFamilyAdvice').tap();}else{await p.locator('#closeBtn').tap();await p.getByRole('button',{name:'Map',exact:true}).tap();}
 await p.locator('#worldMap').waitFor({state:'visible'});const pixelAfter=await p.evaluate(q=>familyAdviceQA.mapPixel(q),chosen.record.target);
 assert.equal(await p.locator('#mapFamilyAdvice').count(),outcome==='trusted'?1:0);
 if(outcome==='trusted'){assert.deepEqual(pixelAfter.pixel,[229,184,94,255]);await p.locator('#mapFamilyAdvice').tap();}else{assert.notDeepEqual(pixelAfter.pixel,[229,184,94,255]);await p.locator('#mapAssistRoute').tap();const manual=await p.evaluate(q=>familyAdviceQA.mapPixel(q),chosen.record.target);await p.touchscreen.tap(...manual.point);}
 await p.waitForFunction(w=>familyAdviceQA.read(w).route?.who===w,who,{timeout:15000});
 const start=await read(),target=start.route.target;assert.ok(Math.hypot(start.x-target.x,start.y-target.y)>100);
 assert.ok(Math.hypot(target.x-chosen.record.target.x,target.y-chosen.record.target.y)<(outcome==='trusted'?.001:28),'Actual map-selected route differs from touched point '+JSON.stringify({target,chosen:chosen.record.target}));
 try{await p.waitForFunction(({w,target})=>{const q=familyAdviceQA.read(w);return !q.route&&Math.hypot(q.x-target.x,q.y-target.y)<=14;},{w:who,target},{timeout:90000});}catch(e){console.error('Actual route diagnostic '+JSON.stringify({width,outcome,start,target,after:await read(),stop:await p.evaluate(()=>window.__familyRouteStop)}));throw e;}
 const arrived=await read();console.log('ROUTE STOP ' + JSON.stringify({width,outcome,arrived,stop:await p.evaluate(()=>window.__familyRouteStop)}));assert.ok(arrived.dry&&Math.hypot(arrived.x-start.x,arrived.y-start.y)>100);assert.deepEqual(arrived.record,chosen.record);
 const rawBeforeReload=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('wandererV127PreviewSave'));return {x:s.x,y:s.y,inca:s.incaMind?.position,lastSavedAt:s.lastSavedAt};}); await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.familyAdviceQA&&window.__haigenTrailsReady!==undefined,null,{timeout:180000});const rawAfterReload=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('wandererV127PreviewSave'));return {x:s.x,y:s.y,inca:s.incaMind?.position,lastSavedAt:s.lastSavedAt};});
 const after=await read();assert.deepEqual(after.record,chosen.record);assert.equal(after.other,null);assert.equal(after.route,null);assert.equal(after.journal,chosen.journal);assert.deepEqual(after.quiet,before.quiet);assert.deepEqual(after.waymarks,before.waymarks);
 if(who==='inca'&&process.env.DELAY_AFTER_RELOAD)await p.waitForTimeout(+process.env.DELAY_AFTER_RELOAD);
 if(who==='inca')await p.getByRole('button',{name:'Control Inca',exact:true}).tap();
 await p.getByRole('button',{name:'Map',exact:true}).tap();await p.locator('#worldMap').waitFor({state:'visible'});assert.equal(await p.locator('#mapFamilyAdvice').count(),outcome==='trusted'?1:0);let savedPixel=await p.evaluate(q=>familyAdviceQA.mapPixel(q),chosen.record.target);if(outcome==='trusted'){
 const draw=await p.evaluate(()=>window.__familyMapDraw),drawGap=Math.hypot(savedPixel.source.x-draw.px,savedPixel.source.y-draw.py);
 assert.equal(draw.who,who);assert.deepEqual(draw.target,chosen.record.target);console.log('HALO DIAGNOSTIC '+JSON.stringify({width,who,fixture:fixture.resource,chosen:chosen.record,arrived,after,rawBeforeReload,rawAfterReload,savedPixel,draw,drawGap,actualSelected:await read()}));
 if(drawGap>=12){
  // The uncontrolled sibling can legitimately leave the mark after a normal reload. Prove the separated mark is still gold, then physically walk back and apply the unchanged overlap assertion.
  assert.deepEqual(savedPixel.pixel,[229,184,94,255]);assert.equal(savedPixel.ringGold,0);const remote=await read();assert.equal(remote.route,null);assert.ok(remote.dry);await p.locator('#mapFamilyAdvice').tap();await p.waitForFunction(w=>familyAdviceQA.read(w).route?.who===w,who,{timeout:15000});const revisit=await read();assert.ok(Math.hypot(revisit.route.target.x-chosen.record.target.x,revisit.route.target.y-chosen.record.target.y)<.001);assert.ok(Math.hypot(revisit.x-chosen.record.target.x,revisit.y-chosen.record.target.y)>100);await p.waitForFunction(({w,target})=>{const q=familyAdviceQA.read(w);return !q.route&&Math.hypot(q.x-target.x,q.y-target.y)<=14;},{w:who,target:chosen.record.target},{timeout:90000});const returned=await read();assert.ok(returned.dry&&Math.hypot(returned.x-remote.x,returned.y-remote.y)>100);assert.deepEqual(returned.record,chosen.record);await p.getByRole('button',{name:'Map',exact:true}).tap();await p.locator('#worldMap').waitFor({state:'visible'});savedPixel=await p.evaluate(q=>familyAdviceQA.mapPixel(q),chosen.record.target);const secondDraw=await p.evaluate(()=>window.__familyMapDraw);assert.equal(secondDraw.who,who);assert.ok(Math.hypot(savedPixel.source.x-secondDraw.px,savedPixel.source.y-secondDraw.py)<12);console.log('ACTUAL SEPARATED THEN REVISITED '+JSON.stringify({drawGap,remote,revisit,returned,savedPixel,secondDraw}));
 }
 assert.ok(savedPixel.ringGold>=12,'Family mark halo must remain visible under player pin');
}await p.locator('#closeBtn').tap();
 await p.locator('[data-action=journalBtn]').tap();await p.locator('#familyAdviceJournal').waitFor({state:'visible'});assert.match(await p.locator('#familyAdviceJournal').innerText(),outcome==='trusted'?/trusted/:/my own route/);await p.locator('#closeBtn').tap();
 assert.deepEqual(errors,[]);console.log('PASS actual family trust route '+width+'x'+height+' '+who+' '+outcome+' '+JSON.stringify({fixture,before,approached,chosen,pixelBefore,pixelAfter,start,arrived,after,savedPixel,blockedSaveRollback}));await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
