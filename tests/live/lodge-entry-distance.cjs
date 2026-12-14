'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8786/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errs=[],requests=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(r.url().includes('brian-timber-lodge.webp'))requests.push(r.url());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const original=await r.fetch(),s=process.env.LODGE_BASELINE?require('node:fs').readFileSync(process.env.LODGE_BASELINE,'utf8'):await original.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response:original,body:s.replace(mark,`
    let mark=null,after=null,leg=null;
    gameCanvas.addEventListener('pointerup',()=>{mark={x:state.x,y:state.y};},true);
    gameCanvas.addEventListener('pointerup',()=>{after={x:state.x,y:state.y,q:campDoorWalk?.door||null};});
    window.lodgeQA={
     place(who='haigen',far=false){
      if(campDoorRoom)finishCampDoor();campDoorReadyAt=0;
      controlledSibling=who;state.autonomy=false;state.resting=false;state.campClearingDone=true;state.daytime=40754;
      // The actual report: character (-964,-440), camera (-1015,-592).
      const a=who==='inca'?incaActor:state;Object.assign(a,{x:far?1536:-964,y:far?1920:-440});
      if(who==='inca'){Object.assign(a,{ready:true,room:null,napping:false,moving:false});incaMindRestored=true;incaMind().position={x:a.x,y:a.y,room:null};}
      cameraDetached=far;chartSurvey=far;cameraReleaseAt=Infinity;cameraLastPanAt=performance.now();look.x=0;look.y=0;
      Object.assign(cam,{x:W/H>1.4?-1135:-1015,y:-595});idleTime=0;
      leg={start:{x:a.x,y:a.y},last:{x:a.x,y:a.y},distance:0,max:0,dry:true,wetDistance:0,floor:1.1};
      return this.snap();
     },
     snap(){const a=controlledSibling==='inca'?incaActor:state;return {x:a.x,y:a.y,who:controlledSibling,walking:campDoorWalk?.door||null,physical:campDoorRoom?.kind||null,view:visitorRoom,mark,after,verb:actionButtonState().verb,dry:incaLand(a.x,a.y),cam:{...cam},line:campDoorDryLine(a,{x:-1043,y:-747}),level:walkingLakeLevel(a.x,a.y),survey:chartSurvey,detach:cameraDetached,toast:$('toast').textContent};},
     point(exit=false){
      const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      if(exit){const d=visitorDoor;return d&&[r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];}
      return [r.left+(W/2+(brianLodge.x-cam.x)*z)*r.width/W,r.top+(H/2+(brianLodge.y-55-cam.y)*z)*r.height/H];
     }
    };
    const origTickCampDoorWalk=tickCampDoorWalk;
    tickCampDoorWalk=function(dt){const q=campDoorWalk,a=q?.who==='inca'?incaActor:state,r=origTickCampDoorWalk(dt);
     if(q&&leg){const d=dist(leg.last,a);leg.max=Math.max(leg.max,d);leg.distance+=d;leg.last={x:a.x,y:a.y};if(!incaLand(a.x,a.y))leg.wetDistance+=d;leg.floor=Math.min(leg.floor,walkingLakeLevel(a.x,a.y));leg.dry&&=incaLand(a.x,a.y)||!!q.shoreMin&&incaWadeStand(a.x,a.y);}
     return r;
    };window.lodgeQA.leg=()=>leg;
   `+mark)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.lodgeQA,null,{timeout:65000});
  const tap=async(exit=false)=>{const pos=await p.evaluate(x=>lodgeQA.point(x),exit);assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game',JSON.stringify({width,pos}));await p.touchscreen.tap(...pos);};
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  if(!process.env.LODGE_BASELINE&&!requests.length)await p.waitForRequest(r=>r.url().includes('brian-timber-lodge.webp'),{timeout:6000});
  const start=await p.evaluate(()=>lodgeQA.place('haigen'));
  await tap();
  const tapped=await p.evaluate(()=>lodgeQA.snap());
  if(process.env.LODGE_BASELINE){assert.equal(tapped.walking,null);assert.equal(tapped.physical,null);console.log('P182 reproduced: door tap from report did not start walking.',width,JSON.stringify(tapped));await p.close();continue;}
  assert.equal(start.verb,'Enter Brian’s lodge');assert.equal(tapped.after.q,'brian-lodge',JSON.stringify({start,tapped}));
  assert.deepEqual(tapped.mark,{x:tapped.after.x,y:tapped.after.y},'Tap must not teleport Haigen.');
  await p.waitForFunction(()=>lodgeQA.snap().physical==='brian-lodge',null,{timeout:18000});
  const walk=await p.evaluate(()=>lodgeQA.leg());assert.ok(walk.distance>300&&walk.max<11&&walk.dry&&walk.wetDistance<=102&&walk.floor>=.88,JSON.stringify(walk));
  await p.reload({waitUntil:'domcontentloaded'});await ready();assert.equal((await p.evaluate(()=>lodgeQA.snap())).physical,'brian-lodge');
  await tap(true);const outside=await p.evaluate(()=>lodgeQA.snap());assert.equal(outside.physical,null);assert.ok(outside.dry);
  await p.evaluate(()=>lodgeQA.place('inca'));
  await p.getByRole('button',{name:'Enter Brian’s lodge',exact:false}).tap();
  await p.waitForFunction(()=>lodgeQA.snap().physical==='brian-lodge',null,{timeout:18000});
  assert.equal((await p.evaluate(()=>lodgeQA.snap())).who,'inca');await tap(true);
  const far=await p.evaluate(()=>lodgeQA.place('haigen',true));await tap();
  const surveyed=await p.evaluate(()=>lodgeQA.snap());assert.deepEqual([surveyed.x,surveyed.y],[far.x,far.y]);assert.equal(surveyed.physical,null);
  assert.deepEqual(errs,[]);console.log('PASS warmed before visit, reported Haigen tap, actual dry walk, reload, Inca button and survey',width,walk.distance);await p.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
