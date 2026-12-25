'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
 const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 let code=s.replace('const n=nightStrength();if(n<.015||visitorRoom||homeInside||mountainInside||workshopInside||frostholdRoom||trollStumpInside)return;',
 "const n=nightStrength();window.lastMoonTest={n,suppressed:!!(n<.015||visitorRoom||homeInside||mountainInside||workshopInside||frostholdRoom||trollStumpInside)};if(n<.015||visitorRoom||homeInside||mountainInside||workshopInside||frostholdRoom||trollStumpInside)return;");
 code=code.replace('doorExposureAt=now;\n doorWasPhysical=inside;', '{doorExposureAt=now;window.doorLightTrace=[];}\n doorWasPhysical=inside;');
 code=code.replace("ctx.globalAlpha=doorExteriorNight(darkness,doorExposureClock)*.17;ctx.fillStyle='#0a1740';","ctx.globalAlpha=doorExteriorNight(darkness,doorExposureClock)*.17;window.primaryNightAlpha=ctx.globalAlpha;ctx.fillStyle='#0a1740';");
 code=code.replace("g.fillRect(0,0,mw,mh);\n const lights=[];", "g.fillRect(0,0,mw,mh);if(window.doorLightTrace&&window.doorLightTrace.length<160)window.doorLightTrace.push({age:doorExposureClock-doorExposureAt,n,moon:doorMoonOpacity(n,doorExposureClock),wash:window.primaryNightAlpha});\n const lights=[];");
 code=code.replace('function finishCampDoor(){\n const v=campDoorRoom;if(!v)return false;', 'function finishCampDoor(){\n const v=campDoorRoom;if(!v)return false;window.doorExitProbe={before:{daytime:state.daytime,wood:state.wood,stone:state.stone}};');code=code.replace("idleTime=0;save();soundEffect('door');return true;\n}\nfunction lodgeShoreLine","idleTime=0;save();soundEffect('door');window.doorExitProbe.after={daytime:state.daytime,wood:state.wood,stone:state.stone};return true;\n}\nfunction lodgeShoreLine");
 code=code.replace(k,`
 const testDoorScreen=(x,y)=>{const root=gameCanvas.getBoundingClientRect(),z=worldZoom();return[root.left+(W/2+(x-cam.x)*z)*root.width/W,root.top+(H/2+(y-cam.y)*z)*root.height/H]};
 window.lightQA={
  place(phase){state.campTier=5;state.campClearingDone=true;state.daytime=180*604+phase;state.autonomy=false;state.resting=false;idleTime=0;controlledSibling='haigen';close();campDoorReadyAt=0;const g=homeExteriorGeometry(),pt={x:g.doorX,y:g.stepY+49};Object.assign(state,pt);setCameraZoom(.70);focusGameSiblingCamera(state);return pt;},
  read(){const g=homeExteriorGeometry(),point=testDoorScreen(g.doorX,g.stepY-g.h*.12);return {daytime:state.daytime,night:nightStrength(),hud:$('day')?.textContent,visibleHud:$('v127Day')?.textContent,phase:window.__v127Bridge.snapshot().phase,legacy:homeInside,room:campDoorRoom?.kind,inside:campDoorRoom&&[campDoorRoom.x,campDoorRoom.y],pos:[state.x,state.y],dry:incaLand(state.x,state.y),point,hit:document.elementFromPoint(...point)===gameCanvas,art:approvedHomes.interior[5]?.naturalWidth||0,moon:window.lastMoonTest,wood:state.wood,stone:state.stone,exposure:Number.isFinite(doorExposureAt),start:doorMoonOpacity(1,doorExposureAt),mid:doorMoonOpacity(1,doorExposureAt+675),end:doorMoonOpacity(1,doorExposureAt+1350),trace:window.doorLightTrace||[]}},
  sample(){const w=gameCanvas.width,h=gameCanvas.height,data=ctx.getImageData(Math.floor(w*.3),Math.floor(h*.40),Math.ceil(w*.14),Math.ceil(h*.12)).data;let sum=0;for(let i=0;i<data.length;i+=4)sum+=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];return sum/(data.length/4)}
 };`+k);
 await r.fulfill({response:res,body:code});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.lightQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 let dayLuma=null;
 for(const [phase,label] of [[55,'Afternoon'],[84,'Sunset'],[110,'Night'],[170,'Sunrise']]){
  await p.evaluate(phase=>lightQA.place(phase),phase);await p.waitForTimeout(1000);
  let before=await p.evaluate(()=>lightQA.read());assert.ok(before.dry&&before.hit,JSON.stringify(before));
  await p.touchscreen.tap(...before.point);await p.waitForFunction(()=>lightQA.read().room==='home',undefined,{timeout:7000});await p.waitForFunction(()=>lightQA.read().art>0,undefined,{timeout:120000});await p.waitForTimeout(250);
  let inside=await p.evaluate(()=>({...lightQA.read(),luma:lightQA.sample()}));
  if(process.env.DOOR_CAPTURE_DIR&&phase===110)await p.screenshot({path:process.env.DOOR_CAPTURE_DIR+'/'+width+'-night-inside.png',scale:'css'});
  // Actual walk out of the doorway, not a synthetic room-state switch.
  await p.keyboard.down('s');await p.waitForFunction(()=>!lightQA.read().room,undefined,{timeout:15000});await p.keyboard.up('s');await p.waitForTimeout(250);
  let after=await p.evaluate(()=>({...lightQA.read(),luma:lightQA.sample(),doorExitProbe:window.doorExitProbe}));
  if(process.env.DOOR_CAPTURE_DIR&&phase===110)await p.screenshot({path:process.env.DOOR_CAPTURE_DIR+'/'+width+'-night-exit.png',scale:'css'});
  assert.equal(Math.floor(before.daytime/180),Math.floor(after.daytime/180));assert.ok(after.daytime>=before.daytime&&after.daytime-before.daytime<2);assert.ok(Math.abs(before.night-after.night)<.15);
  assert.deepEqual(after.doorExitProbe.before,after.doorExitProbe.after);assert.ok(after.dry);assert.ok(after.exposure);
  for(const sample of [before,inside,after]){
   assert.equal(sample.phase,label);assert.ok(sample.visibleHud.endsWith(label),JSON.stringify(sample));assert.ok(sample.hud.includes('• '+label+' •'));
  }
  assert.ok(Math.abs(after.start-.30)<.00001&&Math.abs(after.mid-.45)<.00001&&Math.abs(after.end-.60)<.00001);
  if(phase===55){dayLuma=inside.luma;assert.equal(after.night,0);assert.ok(after.moon.suppressed);}
  if(phase===110){assert.ok(inside.luma<dayLuma-10,JSON.stringify({dayLuma,night:inside.luma}));assert.equal(after.night,1);assert.ok(inside.moon.suppressed&&!after.moon.suppressed);}
  await p.waitForTimeout(1450);
  const settled=await p.evaluate(()=>lightQA.read());
  if(phase!==55){
   const first=settled.trace[0],last=settled.trace.at(-1);
   assert.ok(first&&last,JSON.stringify(settled));
   assert.ok(first.age<=20&&Math.abs(first.moon/first.n-.30)<.01&&Math.abs(first.wash/first.n-.085)<.01,JSON.stringify(first));
   assert.ok(last.age>=1350&&Math.abs(last.moon/last.n-.60)<.01&&Math.abs(last.wash/last.n-.17)<.01,JSON.stringify(last));
   assert.ok(last.moon/last.n>first.moon/first.n&&last.wash/last.n>first.wash/first.n);
  }
  assert.deepEqual(errs,[]);
  const {trace:unusedTrace,...summary}=settled;
  console.log(JSON.stringify({width,phase,label,before:{daytime:before.daytime,night:before.night,hud:before.visibleHud},inside:{daytime:inside.daytime,night:inside.night,hud:inside.visibleHud,luma:inside.luma},after:{daytime:after.daytime,night:after.night,hud:after.visibleHud,luma:after.luma,dry:after.dry,doorExitProbe:after.doorExitProbe},first:settled.trace[0],last:settled.trace.at(-1),summary,errs}));
 }
 // Also take the older walk-through entrance/exit, not just tapped doors.
 for(const [phase,label] of [[55,'Afternoon'],[110,'Night']]){
  await p.evaluate(phase=>lightQA.place(phase),phase);await p.waitForTimeout(650);const before=await p.evaluate(()=>lightQA.read());
  await p.keyboard.down('w');await p.waitForFunction(()=>lightQA.read().legacy,undefined,{timeout:7000});await p.keyboard.up('w');await p.waitForTimeout(800);
  const inside=await p.evaluate(()=>lightQA.read());assert.ok(inside.legacy);
  await p.keyboard.down('s');await p.waitForFunction(()=>!lightQA.read().legacy&&!lightQA.read().room,undefined,{timeout:12000});await p.keyboard.up('s');await p.waitForTimeout(250);
  const after=await p.evaluate(()=>lightQA.read());assert.ok(after.dry&&after.exposure&&after.daytime>=before.daytime&&after.daytime-before.daytime<3);
  for(const q of [before,inside,after]){assert.equal(q.phase,label);assert.ok(q.visibleHud.endsWith(label));}
  if(phase===55)assert.equal(after.night,0);
  else{assert.equal(after.night,1);assert.ok(after.trace.length&&Math.abs(after.trace[0].moon-.30)<.01&&Math.abs(after.trace[0].wash-.085)<.01);}
  console.log('Walk-through home:',width,phase,label,after.daytime-before.daytime,'dry:',after.dry);
  await p.waitForTimeout(1450);
 }
 await p.emulateMedia({reducedMotion:'reduce'});assert.ok(Math.abs(await p.evaluate(()=>lightQA.read().start)-.6)<.00001);await p.close();
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
