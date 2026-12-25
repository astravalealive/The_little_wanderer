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
 code=code.replace('function finishCampDoor(){\n const v=campDoorRoom;if(!v)return false;', 'function finishCampDoor(){\n const v=campDoorRoom;if(!v)return false;window.doorExitProbe={before:{daytime:state.daytime,wood:state.wood,stone:state.stone}};');code=code.replace("idleTime=0;save();soundEffect('door');return true;\n}\nfunction lodgeShoreLine","idleTime=0;save();soundEffect('door');window.doorExitProbe.after={daytime:state.daytime,wood:state.wood,stone:state.stone};return true;\n}\nfunction lodgeShoreLine");
 code=code.replace(k,`
 const testDoorScreen=(x,y)=>{const root=gameCanvas.getBoundingClientRect(),z=worldZoom();return[root.left+(W/2+(x-cam.x)*z)*root.width/W,root.top+(H/2+(y-cam.y)*z)*root.height/H]};
 window.lightQA={
  place(phase){state.campTier=5;state.campClearingDone=true;state.daytime=180*604+phase;state.autonomy=false;state.resting=false;idleTime=0;controlledSibling='haigen';close();campDoorReadyAt=0;const g=homeExteriorGeometry(),pt={x:g.doorX,y:g.stepY+49};Object.assign(state,pt);setCameraZoom(.70);focusGameSiblingCamera(state);return pt;},
  read(){const g=homeExteriorGeometry(),point=testDoorScreen(g.doorX,g.stepY-g.h*.12);return {daytime:state.daytime,night:nightStrength(),hud:$('day')?.textContent,room:campDoorRoom?.kind,inside:campDoorRoom&&[campDoorRoom.x,campDoorRoom.y],pos:[state.x,state.y],dry:incaLand(state.x,state.y),point,hit:document.elementFromPoint(...point)===gameCanvas,art:approvedHomes.interior[5]?.naturalWidth||0,moon:window.lastMoonTest,wood:state.wood,stone:state.stone,exposure:Number.isFinite(doorExposureAt),start:doorMoonOpacity(1,doorExposureAt),end:doorMoonOpacity(1,doorExposureAt+280)}},
  sample(){const w=gameCanvas.width,h=gameCanvas.height,data=ctx.getImageData(Math.floor(w*.3),Math.floor(h*.40),Math.ceil(w*.14),Math.ceil(h*.12)).data;let sum=0;for(let i=0;i<data.length;i+=4)sum+=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];return sum/(data.length/4)}
 };`+k);
 await r.fulfill({response:res,body:code});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.lightQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 let dayLuma=null;for(const phase of [55,110]){
  await p.evaluate(phase=>lightQA.place(phase),phase);await p.waitForTimeout(1000);
  let before=await p.evaluate(()=>lightQA.read());assert.ok(before.dry&&before.hit,JSON.stringify(before));
  await p.touchscreen.tap(...before.point);await p.waitForFunction(()=>lightQA.read().room==='home',undefined,{timeout:7000});await p.waitForFunction(()=>lightQA.read().art>0,undefined,{timeout:120000});await p.waitForTimeout(250);
  let inside=await p.evaluate(()=>({...lightQA.read(),luma:lightQA.sample()}));
  await p.keyboard.down('s');await p.waitForFunction(()=>!lightQA.read().room,undefined,{timeout:15000});await p.keyboard.up('s');await p.waitForTimeout(250);
  let after=await p.evaluate(()=>({...lightQA.read(),luma:lightQA.sample(),doorExitProbe:window.doorExitProbe}));
  assert.equal(Math.floor(before.daytime/180),Math.floor(after.daytime/180));assert.ok(after.daytime-before.daytime<2);assert.equal(before.night,inside.night);assert.equal(inside.night,after.night);assert.deepEqual(after.doorExitProbe.before,after.doorExitProbe.after);assert.ok(after.dry);assert.ok(after.exposure);assert.ok(Math.abs(after.start-.48)<.00001&&Math.abs(after.end-.6)<.00001);if(phase===55)dayLuma=inside.luma;else assert.ok(inside.luma<dayLuma-5,JSON.stringify({dayLuma,night:inside.luma}));assert.deepEqual(errs,[]);
  console.log(JSON.stringify({width,phase,before,inside,after,errs}));
  await p.waitForTimeout(700)
 }
 await p.emulateMedia({reducedMotion:'reduce'});assert.ok(Math.abs(await p.evaluate(()=>lightQA.read().start)-.6)<.00001);await p.close();
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
