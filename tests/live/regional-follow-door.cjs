'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{let b=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});try{
 const contextHandoff=process.argv.includes('--context-handoff');for(const [width,height] of contextHandoff?[[390,844],[844,390],[1024,768]]:[[844,390]]){let p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{let a=await r.fetch(),s=await a.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
  await r.fulfill({response:a,body:s.replace(mark,`
  const followOffice=()=>worldEditorBuiltinBuildings.find(o=>o.id===280007);
  window.followDoorQA={
   place(who){
    controlledSibling=who;state.daytime=75;state.autonomy=false;state.resting=false;idleTime=0;close();if(${contextHandoff}){incaActor.ready=true;incaActor.room=null;}
    const o=followOffice(),a=who==='inca'?incaActor:state,pt={x:o.x,y:o.y+63};
    if(who==='inca'){Object.assign(a,{ready:true,room:null,target:null,route:null,moving:false,doorWait:0});incaMind().position={...pt,room:null};}
    Object.assign(a,pt);if(!autoStand(a.x,a.y)||!incaLand(a.x,a.y))throw Error('non-dry threshold');setCameraZoom(1.18);focusGameSiblingCamera(a);return pt;
   },
   read(){
    const o=followOffice(),a=controlledSibling==='inca'?incaActor:state,root=gameCanvas.getBoundingClientRect(),z=worldZoom();
    const e=visitorDoor,point=visitorRoom&&e?[root.left+(e.x+e.w/2)*root.width/gameCanvas.width,root.top+(e.y+e.h/2)*root.height/gameCanvas.height]:
      [root.left+(W/2+(o.x-cam.x)*z)*root.width/W,root.top+(H/2+(o.y-48-cam.y)*z)*root.height/H];
    return {who:controlledSibling,room:visitorRoom,building:visitorBuilding?.id,visit:!!(stockhouseVisit||incaVisit),pos:[a.x,a.y],dry:incaLand(a.x,a.y),point,hit:document.elementFromPoint(...point)===gameCanvas,detached:cameraDetached,cam:[cam.x,cam.y],zoom:z,haigen:[state.x,state.y],inca:[incaActor.x,incaActor.y],entry:incaVisit?[incaVisit.entryX,incaVisit.entryY]:null,held:Object.keys(keys).filter(k=>keys[k])};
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
  await p.touchscreen.tap(...a.point);if(contextHandoff){try{await p.waitForFunction(()=>followDoorQA.read().room==='saltwick'&&followDoorQA.read().visit,undefined,{timeout:7000});}catch(e){const retry=await p.evaluate(()=>followDoorQA.read());console.log('ACTUAL context setup doorway retry',width,height,who,JSON.stringify(retry));assert.ok(!retry.room&&retry.hit&&retry.dry);await p.touchscreen.tap(...retry.point);await p.waitForFunction(()=>followDoorQA.read().room==='saltwick'&&followDoorQA.read().visit,undefined,{timeout:20000});}}else await p.waitForFunction(()=>followDoorQA.read().room==='saltwick'&&followDoorQA.read().visit,undefined,{timeout:5000});
  let inside=await p.evaluate(()=>followDoorQA.read());assert.equal(inside.building,280007);assert.ok(inside.hit,JSON.stringify(inside));
  if(contextHandoff){const pick=other=>p.getByRole('button',{name:'Control '+(other==='inca'?'Inca':'Haigen'),exact:true}).tap({timeout:30000});
  await pick(who==='haigen'?'inca':'haigen');let switched=await p.evaluate(()=>followDoorQA.read());
  console.log('ACTUAL interior portrait',width,height,who,JSON.stringify({inside,switched}));
  if(who==='haigen'){
   assert.equal(switched.who,'haigen');assert.equal(switched.room,'saltwick');assert.equal(switched.building,280007);assert.equal(switched.visit,true);assert.equal(switched.detached,false);assert.equal(switched.zoom,inside.zoom);assert.ok(Math.hypot(switched.cam[0]-inside.cam[0],switched.cam[1]-inside.cam[1])<8,'refused swap must not jump camera');
  }else{
   assert.equal(switched.who,'haigen');assert.equal(switched.room,null);assert.equal(switched.visit,false);assert.ok(Math.hypot(switched.cam[0]-switched.haigen[0],switched.cam[1]-switched.haigen[1])<180);assert.ok(inside.entry&&Math.hypot(switched.inca[0]-inside.entry[0],switched.inca[1]-inside.entry[1])<100,'existing explicit Inca visit teardown must return to exact door');
   continue;
  }
  }

  await p.touchscreen.tap(...inside.point);await p.waitForFunction(()=>!followDoorQA.read().room,undefined,{timeout:contextHandoff?20000:5000});
  let after=await p.evaluate(()=>followDoorQA.read());assert.ok(after.dry);if(contextHandoff){const pick=other=>p.getByRole('button',{name:'Control '+(other==='inca'?'Inca':'Haigen'),exact:true}).tap({timeout:30000});await pick('inca');let outside=await p.evaluate(()=>followDoorQA.read());assert.equal(outside.who,'inca');assert.equal(outside.room,null);console.log('ACTUAL outdoor follow',JSON.stringify(outside));assert.ok(Math.hypot(outside.cam[0]-outside.inca[0],outside.cam[1]-outside.inca[1])<Math.min(180,Math.hypot(outside.cam[0]-outside.haigen[0],outside.cam[1]-outside.haigen[1])/3),'selected actor remains under camera with normal framing offset');assert.equal(outside.detached,false);assert.deepEqual(outside.held,[]);console.log('PASS actual doorway refusal, exit and outdoor handoff',width,height,who,JSON.stringify({before:a,inside,after,outside}));}else console.log('actual regional follow doorway',who,JSON.stringify({before:a,inside,after}));
 }
 assert.deepEqual(errors,[]);await p.close();}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
