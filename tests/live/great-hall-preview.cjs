'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];let hits=0;
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/assets/hall-of-visions-base.png*',async r=>{hits++;if(hits===1)return r.abort('failed');await r.continue()});
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:res,body:s.replace(k,`
 const hallScreen=(x,y)=>{const root=gameCanvas.getBoundingClientRect(),z=worldZoom();return[root.left+(W/2+(x-cam.x)*z)*root.width/W,root.top+(H/2+(y-cam.y)*z)*root.height/H]};
 const hallGeometry=(g)=>({w:g.w,h:g.h,x:g.x,top:g.top,baseY:g.baseY,doorX:g.doorX,stepY:g.stepY});
 window.hallQA={
  geometry(){state.campClearingDone=true;state.campTier=5;state.coopTier=3;requestHomeInterior(5);
   const g=homeExteriorGeometry(),old=homeExteriorGeometry(5,true),bounds={l:g.x-g.w*.42,r:g.x+g.w*.42,t:g.baseY-g.h*.50,b:g.stepY+8};
   let wet=0,count=0,min=Infinity,overlap=0,solid=0;
   const sz=coopSize(3);
   for(let x=bounds.l;x<=bounds.r;x+=8)for(let y=bounds.t;y<=bounds.b;y+=8){count++;if(!drySceneryGround(x,y,10)||walkingLakeLevel(x,y)<=1.045)wet++;min=Math.min(min,walkingLakeLevel(x,y));if(Math.abs(x-coopPlot.x)<sz.w*.40&&y>coopPlot.y-sz.h*.44&&y<coopPlot.y+11)overlap++;if(homeExteriorBlocked(x,y))solid++;}
   const earlier=[1,2,3,4].map(t=>[hallGeometry(homeExteriorGeometry(t)),hallGeometry(homeExteriorGeometry(t,true))]);
   const door=campDoorAdapters().find(d=>d.id==='home');const foot=campDoorFoot(door);
   let newly=null,repair=null;for(let x=bounds.r-10;x>old.x+old.w*.42&&!repair;x-=8){let y=(bounds.t+bounds.b)/2;if(homeExteriorBlocked(x,y)&&!homeGroundBlocked(x,y,old,5)){newly={x,y};repair=civicDryFoot(newly,autoStand);}}
   return {g:hallGeometry(g),old:hallGeometry(old),earlier,count,wet,min,overlap,solid,foot,repair,newly,coopReach:incaLand(coopEntrance().x,coopEntrance().y),doorDry:!!foot&&incaLand(foot.x,foot.y)};
  },
  place(who){state.campTier=5;state.campClearingDone=true;state.devKitEnabled=true;state.daytime=55;state.autonomy=false;state.resting=false;idleTime=0;controlledSibling=who;close();campDoorReadyAt=0;
   const g=homeExteriorGeometry(),a=who==='inca'?incaActor:state,pt={x:g.doorX,y:g.stepY+49};if(who==='inca'){Object.assign(a,{ready:true,room:null,target:null,route:null,moving:false,doorWait:0});incaMind().position={...pt,room:null};}Object.assign(a,pt);setCameraZoom(.70);focusGameSiblingCamera(a);return pt;
  },
  read(){const g=homeExteriorGeometry(),a=controlledSibling==='inca'?incaActor:state,e=visitorDoor,root=gameCanvas.getBoundingClientRect();const point=campDoorRoom&&e?[root.left+(e.x+e.w/2)*root.width/gameCanvas.width,root.top+(e.y+e.h/2)*root.height/gameCanvas.height]:hallScreen(g.doorX,g.stepY-g.h*.12);return {room:campDoorRoom?.kind,who:controlledSibling,inside:campDoorRoom&&[campDoorRoom.x,campDoorRoom.y],pos:[a.x,a.y],dry:incaLand(a.x,a.y),point,hit:document.elementFromPoint(...point)===gameCanvas,tier:state.campTier,art:approvedHomes.interior[5]?.naturalWidth||0,wood:state.wood,stone:state.stone}},
  exterior(tier){state.campTier=tier;state.campClearingDone=true;const g=homeExteriorGeometry();cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=g.x;cam.y=g.top+g.h*.6;setCameraZoom(.43);return hallGeometry(g)},
  oldRoom(who){state.campTier=5;state.campClearingDone=true;const g=homeExteriorGeometry(5,true),entry={x:g.doorX,y:g.stepY+41};controlledSibling=who;state.autonomy=false;state.resting=false;const a=who==='inca'?incaActor:state;Object.assign(a,entry);if(who==='inca'){Object.assign(a,{ready:true,room:null,napping:false});incaMind().position={...entry,room:null};}state.campDoorVisit={kind:'home',who,entry,x:.5,y:.83};return restoreCampDoor()},
  ship(){state.devKitEnabled=true;state.autonomy=false;state.resting=false;const q=landingSite();q.restored=false;q.repairStage=0;close();cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=q.x;cam.y=q.y-50;setCameraZoom(.70);return {x:q.x,y:q.y}},
  shipRead(){const q=landingSite(),a=landingFacade(q),point=hallScreen(q.x,q.y-145);return {choice:landingFacadePreview,restored:q.restored,stage:longshipStage(q),art:a===landingHall?'hall':'wreck',point,hit:document.elementFromPoint(...point)===gameCanvas,wood:state.wood,stone:state.stone,hall:landingHall.naturalWidth}}
 };`+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.hallQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 const g=await p.evaluate(()=>hallQA.geometry());console.log('GEOMETRY',width,JSON.stringify(g));
 assert.equal(g.g.w,1080);assert.equal(g.old.w,910);assert.ok(Math.abs(g.g.stepY-g.old.stepY)<1e-8);assert.equal(g.wet,0);assert.equal(g.overlap,0);assert.ok(g.doorDry&&g.coopReach&&g.repair&&g.solid>0);for(const [x,y] of g.earlier)assert.deepEqual(x,y);
 if(process.env.PROOF_DIR){for(const tier of [4,5]){await p.evaluate(t=>hallQA.exterior(t),tier);await p.waitForTimeout(1200);await p.screenshot({path:path.join(process.env.PROOF_DIR,'home-'+width+'-tier'+tier+'.png')});}}
 for(const who of ['haigen','inca']){
  await p.evaluate(w=>hallQA.place(w),who);await p.waitForTimeout(1000);const before=await p.evaluate(()=>hallQA.read());assert.ok(before.dry&&before.hit,JSON.stringify(before));await p.touchscreen.tap(...before.point);
  await p.waitForFunction(()=>hallQA.read().room==='home',undefined,{timeout:7000});await p.waitForFunction(()=>hallQA.read().art>0,undefined,{timeout:120000});await p.waitForTimeout(500);const inside=await p.evaluate(()=>hallQA.read());assert.equal(inside.who,who);assert.equal(inside.tier,5);assert.ok(inside.hit,JSON.stringify(inside));
  if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'home-'+width+'-'+who+'-inside.png')});
  await p.touchscreen.tap(...inside.point);await p.waitForFunction(()=>!hallQA.read().room,undefined,{timeout:7000});const after=await p.evaluate(()=>hallQA.read());assert.ok(after.dry);console.log('DOOR',width,who,JSON.stringify({before,inside,after}));
 }
 for(const who of ['haigen','inca']){assert.equal(await p.evaluate(w=>hallQA.oldRoom(w),who),true);await p.waitForTimeout(500);const v=await p.evaluate(()=>hallQA.read());assert.equal(v.room,'home');assert.ok(v.hit);await p.touchscreen.tap(...v.point);await p.waitForFunction(()=>!hallQA.read().room,undefined,{timeout:7000});console.log('OLD ROOM',width,who,await p.evaluate(()=>hallQA.read()));}
 await p.evaluate(()=>hallQA.ship());await p.waitForTimeout(800);const first=await p.evaluate(()=>hallQA.shipRead());assert.ok(first.hit&&first.art==='wreck');await p.touchscreen.tap(...first.point);
 let btn=p.locator('[data-landing-facade=hall]'),status=p.locator('#landingPreviewStatus');await btn.waitFor({state:'visible'});await btn.tap();await p.waitForFunction(()=>document.querySelector('#landingPreviewStatus')?.textContent.includes('Tap it again'),undefined,{timeout:25000});assert.equal((await p.evaluate(()=>hallQA.shipRead())).art,'wreck');await btn.tap();await p.waitForFunction(()=>hallQA.shipRead().art==='hall'&&!document.getElementById('overlay').classList.contains('open'),undefined,{timeout:25000});const repaired=await p.evaluate(()=>hallQA.shipRead());assert.equal(repaired.stage,0);assert.equal(repaired.restored,false);assert.ok(hits>=2);console.log('RETRY',width,JSON.stringify({first,repaired,hits}));
 if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'inca-hall-'+width+'.png')});
 await p.touchscreen.tap(...repaired.point);const wreck=p.locator('[data-landing-facade=wreck]');await wreck.waitFor({state:'visible'});await wreck.tap();await p.waitForFunction(()=>hallQA.shipRead().art==='wreck',undefined,{timeout:7000});const back=await p.evaluate(()=>hallQA.shipRead());await p.touchscreen.tap(...back.point);const earned=p.locator('[data-landing-facade=earned]');await earned.waitFor({state:'visible'});await earned.tap();await p.waitForFunction(()=>hallQA.shipRead().choice===null,undefined,{timeout:7000});assert.equal((await p.evaluate(()=>hallQA.shipRead())).stage,0);assert.deepEqual(errors,[]);console.log('PASS',width,height);await p.close();
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
