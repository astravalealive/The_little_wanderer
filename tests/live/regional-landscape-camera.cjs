'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8974/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const baseline=process.env.BASELINE_ONLY==='1';
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,dpr] of [[844,390,2],[667,375,3],[390,844,3],[1024,768,2]]){
  if(baseline&&width!==844)continue;
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text())});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),source=await res.text(),k=' window.__v127Bridge={';assert.equal(source.split(k).length,2);
   let edited=source.replace('const rebirthWoodlandMode=', 'let rebirthWoodlandMode=');
   await r.fulfill({response:res,body:edited.replace(k,`
   window.regionalFrameQA={
    setup(who,id,mode=true){
     rebirthWoodlandMode=mode;controlledSibling=who;state.autonomy=false;state.resting=false;state.daytime=55;idleTime=0;close();
     const o=worldEditorBuiltinBuildings.find(i=>i.id===id);if(!o)throw Error('no building '+id);
     const pt=[[0,112],[0,95],[0,80],[50,125],[-50,125],[0,145]].map(([dx,dy])=>({x:o.x+dx,y:o.y+dy})).find(q=>autoStand(q.x,q.y)&&incaLand(q.x,q.y));
     if(!pt)throw Error('no dry town approach '+id);
     const a=who==='inca'?incaActor:state;
     if(who==='inca'){Object.assign(a,{ready:true,room:null,target:null,route:null,moving:false,doorWait:0});incaMind().position={...pt,room:null};}
     Object.assign(a,pt);focusGameSiblingCamera(a);setCameraZoom(1);
     return this.read();
    },
    read(){
     const a=controlledSibling==='inca'?incaActor:state,z=worldZoom(),root=gameCanvas.getBoundingClientRect(),stick=$('joy').getBoundingClientRect();
     const x=root.left+(W/2+(a.x-cam.x)*z)*root.width/W,y=root.top+(H/2+(a.y-cam.y)*z)*root.height/H;
     const spriteW=20*z*root.width/W,overlap=x+spriteW>=stick.left&&x-spriteW<=stick.right&&y>=stick.top&&y-70*z*root.height/H<=stick.bottom;
     const lift=rebirthLandscapeLift(a,z,Math.min(48,H*.07)/z);
     return {simTime:time,who:controlledSibling,pos:[a.x,a.y],cam:[cam.x,cam.y],worldWeight:rebirthWoodlandWeight(a.x,a.y),dry:autoStand(a.x,a.y)&&incaLand(a.x,a.y),feet:[x,y],gap:stick.top-y,overlap,stick:[stick.x,stick.y,stick.width,stick.height],lift,detached:cameraDetached,centre:document.body.classList.contains('v127-steer-centre'),right:document.body.classList.contains('v127-steer-right'),mode:rebirthWoodlandMode};
    },
    detach(){cam.x+=240;cam.y-=130;cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;return [cam.x,cam.y]},
    clear(){cameraReleaseAt=-Infinity;chartSurvey=false;cameraDetached=false;},
    padLift(){const old=rightStickFollowing;rightStickFollowing=true;try{return rebirthLandscapeLift(state,worldZoom(),Math.min(48,H*.07)/worldZoom())}finally{rightStickFollowing=old}},
    direction(){return [[0,-1],[1,0],[0,1],[-1,0]].find(([dx,dy])=>[12,24,36,48,60,72].every(n=>autoStand(state.x+dx*n,state.y+dy*n)&&incaLand(state.x+dx*n,state.y+dy*n)))||null;},

   };
   `+k)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.regionalFrameQA,undefined,{timeout:120000});
  const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
  await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
  const landscape=width>height&&width<=960&&height<=480;
  // Follow interpolates using capped simulation delta, not wall-clock
  // delay. Under parallel CI load 900–1000ms wall time can mean fewer
  // rendered updates. Wait for the same 2s of actual simulation in
  // each mode; keep the existing physical clearance and parity limits.
  const settled=async start=>{
   await p.waitForFunction(t=>regionalFrameQA.read().simTime>=t+2000,start.simTime,{timeout:20000});
   const pose=await p.evaluate(()=>regionalFrameQA.read());
   assert.deepEqual(pose.pos,start.pos,'actor moved during stationary camera sample');
   assert.equal(pose.mode,start.mode);
   return pose;
  };
  for(const who of ['haigen','inca'])for(const id of [280007,24006]){
   const classic=await p.evaluate(([who,id])=>regionalFrameQA.setup(who,id,false),[who,id]);
   const old=await settled(classic);
   const seeded=await p.evaluate(([who,id])=>regionalFrameQA.setup(who,id,true),[who,id]);
   const next=await settled(seeded);
   assert.ok(old.dry&&next.dry&&old.worldWeight<.1&&next.worldWeight<.1,JSON.stringify([old,next]));
   assert.deepEqual(next.stick,old.stick);assert.deepEqual(next.pos,seeded.pos);
   if(!baseline&&landscape){assert.ok(next.gap>=8&&!next.overlap&&next.lift>0,JSON.stringify([old,next]));assert.ok(next.feet[1]<old.feet[1]-10,JSON.stringify([old,next]));}
   else if(!baseline){assert.ok(Math.abs(next.feet[1]-old.feet[1])<2&&next.lift===0,JSON.stringify([old,next]));}
   console.log('REGION',width,height,who,id,JSON.stringify({oldGap:old.gap,newGap:next.gap,oldOverlap:old.overlap,newOverlap:next.overlap,lift:next.lift,pos:next.pos}));
   if(process.env.FRAME_OUT&&landscape)await p.screenshot({path:path.join(process.env.FRAME_OUT,`${baseline?'base':'next'}-${width}-${who}-${id}.png`)});
  }
  if(landscape&&!baseline){
   // Detached survey remains exactly detached. No auto recenter while the user pans.
   const detached=await p.evaluate(()=>regionalFrameQA.detach());await p.waitForTimeout(650);
   const stayed=await p.evaluate(()=>regionalFrameQA.read());assert.deepEqual(stayed.cam,detached);assert.equal(stayed.detached,true);
   await p.evaluate(()=>regionalFrameQA.clear());assert.equal(await p.evaluate(()=>regionalFrameQA.padLift()),0);
   // Use the existing actual settings controls; cycle centre → right → left → centre.
   const gear=p.locator('.v127-gear'),steer=p.locator('#v127SteeringHand');
   await gear.tap();await steer.waitFor({state:'visible'});
   for(const expected of ['right','left','centre']){
    await steer.tap();const label=await steer.textContent();assert.equal(label,'Stick: '+expected);
    await p.locator('#v127CloseSettings').tap();
    await p.evaluate(()=>regionalFrameQA.setup('haigen',280007,true));await p.waitForTimeout(850);
    const row=await p.evaluate(()=>regionalFrameQA.read());
    assert.equal(row.centre,expected==='centre');assert.equal(row.right,expected==='right');assert.ok(row.dry);
    if(expected==='centre')assert.ok(row.gap>=8);else assert.equal(row.lift,0);
    console.log('STEERING',width,expected,JSON.stringify(row));
    const box=await p.locator('#joy').boundingBox();const x=box.x+box.width/2,y=box.y+box.height/2;
    assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('#joy')?.id,{x,y}),'joy');
    if(width===844){
     const dir=await p.evaluate(()=>regionalFrameQA.direction());assert.ok(dir,'dry joystick path');
     const cdp=await p.context().newCDPSession(p),send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points}),id=1;
     await send('touchStart',[{x,y,id}]);await send('touchMove',[{x:x+dir[0]*box.width*.40,y:y+dir[1]*box.height*.40,id}]);
     try{await p.waitForFunction(start=>Math.hypot(regionalFrameQA.read().pos[0]-start[0],regionalFrameQA.read().pos[1]-start[1])>24,row.pos,{timeout:5000});}finally{await send('touchEnd',[]);}
     await p.waitForTimeout(850);const walked=await p.evaluate(()=>regionalFrameQA.read());assert.ok(walked.dry);
     console.log('ACTUAL TOUCH',expected,Math.hypot(walked.pos[0]-row.pos[0],walked.pos[1]-row.pos[1]).toFixed(2),JSON.stringify(walked.pos));
    }
    if(expected!=='centre')await gear.tap();
   }
  }
  assert.deepEqual(errors,[]);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
