'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{let b=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});try{
 let p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{let a=await r.fetch(),s=await a.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
  await r.fulfill({response:a,body:s.replace(mark,`
  const followOffice=()=>worldEditorBuiltinBuildings.find(o=>o.id===280007);
  window.followDoorQA={
   place(who){
    controlledSibling=who;state.daytime=75;state.autonomy=false;state.resting=false;idleTime=0;close();
    const o=followOffice(),a=who==='inca'?incaActor:state,pt={x:o.x,y:o.y+63};
    if(who==='inca'){Object.assign(a,{ready:true,room:null,target:null,route:null,moving:false,doorWait:0});incaMind().position={...pt,room:null};}
    Object.assign(a,pt);if(!autoStand(a.x,a.y)||!incaLand(a.x,a.y))throw Error('non-dry threshold');setCameraZoom(1.18);focusGameSiblingCamera(a);return pt;
   },
   read(){
    const o=followOffice(),a=controlledSibling==='inca'?incaActor:state,root=gameCanvas.getBoundingClientRect(),z=worldZoom();
    const e=visitorDoor,point=visitorRoom&&e?[root.left+(e.x+e.w/2)*root.width/gameCanvas.width,root.top+(e.y+e.h/2)*root.height/gameCanvas.height]:
      [root.left+(W/2+(o.x-cam.x)*z)*root.width/W,root.top+(H/2+(o.y-48-cam.y)*z)*root.height/H];
    return {who:controlledSibling,room:visitorRoom,building:visitorBuilding?.id,visit:!!(stockhouseVisit||incaVisit),pos:[a.x,a.y],dry:incaLand(a.x,a.y),point,hit:document.elementFromPoint(...point)===gameCanvas,detached:cameraDetached};
   }
  };
  `+mark)});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.followDoorQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
 await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 for(const who of ['haigen','inca']){
  await p.evaluate(w=>followDoorQA.place(w),who);await p.waitForTimeout(1300);
  let a=await p.evaluate(()=>followDoorQA.read());assert.ok(a.hit&&!a.detached&&a.dry,JSON.stringify(a));
  await p.touchscreen.tap(...a.point);await p.waitForFunction(()=>followDoorQA.read().room==='saltwick'&&followDoorQA.read().visit,undefined,{timeout:5000});
  let inside=await p.evaluate(()=>followDoorQA.read());assert.equal(inside.building,280007);assert.ok(inside.hit,JSON.stringify(inside));
  await p.touchscreen.tap(...inside.point);await p.waitForFunction(()=>!followDoorQA.read().room,undefined,{timeout:5000});
  let after=await p.evaluate(()=>followDoorQA.read());assert.ok(after.dry);console.log('actual regional follow doorway',who,JSON.stringify({before:a,inside,after}));
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
