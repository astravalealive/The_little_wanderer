'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8770/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const marker=' window.__v127Bridge={';
const hook=`
 window.homeLoadQA={
   tier:()=>state.campTier,
   loaded:levels=>levels.every(t=>approvedHomes.interior[t]?.naturalWidth),
   upgrade(){
    const target=campStages[state.campTier];
    const index=recipes.findIndex(recipe=>recipe.kind===target.kind);
    Object.assign(state,{x:cottage.x,y:cottage.y+75,campClearingDone:true,wood:999,stone:999,twigs:999,leaves:999,autonomy:false});
    const before=state.campTier;
    build(index);
    return [before,state.campTier];
   },
   room(){
    const door=campDoorAdapters().find(d=>d.id==='home'),p=campDoorFoot(door);
    const g=homeExteriorGeometry();
    Object.assign(state,{x:p.x,y:p.y,autonomy:false,resting:false});
    controlledSibling='haigen';focusGameSiblingCamera(state);
    const rect=gameCanvas.getBoundingClientRect(),z=worldZoom();
    const x=g.doorX,y=g.stepY-18;
    return [rect.left+(W/2+(x-cam.x)*z)*rect.width/W,rect.top+(H/2+(y-cam.y)*z)*rect.height/H];
   },
   status(){
    const art=approvedHomes.interior[state.campTier];
    return [state.campTier,campDoorRoom?.kind,campDoorRoom?.who,!!art?.naturalWidth,state.wood];
   },
   exit(){
    if(!visitorDoor)return null;
    const r=gameCanvas.getBoundingClientRect(),d=visitorDoor;
    return [r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];
   }
 };`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const {w,h,tier,next} of [{w:390,h:844,tier:1,next:[2]},{w:390,h:844,tier:2,next:[2,3]},{w:1024,h:768,tier:5,next:[5]}]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
  const requests=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/assets/house-tier-*-interior.png?*',r=>{requests.push(Number(new URL(r.request().url()).pathname.match(/tier-(\d+)-/)[1]));return r.continue()});
  await p.route('**/jszip@*/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text();assert.equal(source.split(marker).length,2);
   await r.fulfill({response,body:source.replace(marker,hook+marker)});
  });
  if(tier>1)await p.addInitScript(t=>{const key='wandererV127PreviewSave';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({x:1510,y:1640,campTier:t,campClearingDone:true,wood:420,autonomy:false}));},tier);
  const ready=()=>p.waitForFunction(()=>window.__v127UIReady&&window.__haigenWorldReady&&window.homeLoadQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(()=>homeLoadQA.tier()),tier);
  await p.waitForFunction(q=>homeLoadQA.loaded(q),next,{timeout:45000});
  assert.deepEqual(requests.slice().sort(),next,'Only the current and upcoming interior may load');
  if(tier===2){
   assert.deepEqual(await p.evaluate(()=>homeLoadQA.upgrade()),[2,3]);
   await p.waitForFunction(()=>homeLoadQA.loaded([4]),null,{timeout:45000});
   assert.deepEqual(requests.slice().sort(),[2,3,4]);
  }
  if(tier>1){
   const expected=tier===2?3:tier,xy=await p.evaluate(()=>homeLoadQA.room());
   assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,xy),'game');
   await p.touchscreen.tap(...xy);
   await p.waitForFunction(()=>homeLoadQA.status()[1]==='home'&&homeLoadQA.status()[3]&&homeLoadQA.exit(),null,{timeout:18000});
   const status=await p.evaluate(()=>homeLoadQA.status());
   assert.deepEqual(status.slice(0,4),[expected,'home','haigen',true]);
   requests.length=0;await p.reload({waitUntil:'domcontentloaded'});await ready();
   await p.waitForFunction(()=>homeLoadQA.exit()&&homeLoadQA.status()[3],null,{timeout:45000});
   assert.deepEqual(await p.evaluate(()=>homeLoadQA.status()),status,'An indoor reload keeps the earned tier, room and stock');
   assert.deepEqual(requests.slice().sort(),expected===3?[3,4]:[5]);
   if(process.env.INTERIOR_QA_OUT)await p.screenshot({path:process.env.INTERIOR_QA_OUT+'/room-'+expected+'-'+w+'.png'});
   await p.touchscreen.tap(...await p.evaluate(()=>homeLoadQA.exit()));
   await p.waitForFunction(()=>!homeLoadQA.status()[1],null,{timeout:18000});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',w,h,'earned tier',tier,'initial rooms',next,'upgrade/reload rooms',requests.slice().sort());
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
