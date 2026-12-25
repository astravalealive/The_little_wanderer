'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try {
 for(const [width,height,dpr,who] of [[390,844,3,'haigen'],[1024,768,2,'inca']]){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 await r.fulfill({response:res,body:s.replace(k,`
 function spotScreen(x,y){const root=gameCanvas.getBoundingClientRect(),z=worldZoom();return[root.left+(W/2+(x-cam.x)*z)*root.width/W,root.top+(H/2+(y-cam.y)*z)*root.height/H]}
 window.guardAccessQA={
  ready(){return woodlandGuardReviewed&&woodlandSentryReviewed&&!!woodlandGuardPost&&!!woodlandSentry;},
  position(who,kind){
   close();releaseMovement();controlledSibling=who;state.autonomy=false;state.resting=false;state.daytime=55;idleTime=0;campDoorReadyAt=0;
   const a=who==='inca'?incaActor:state,foot=kind==='guard'?guardDoorFeet():sentryStand();
   let start=null;
   for(const [dx,dy] of [[0,76],[-22,74],[22,74],[-40,65],[40,65],[0,58]]){const q={x:foot.x+dx,y:foot.y+dy};if(incaLand(q.x,q.y)&&campDoorDryLine(q,foot)){start=q;break;}}
   if(!start)throw Error('No dry entrance approach '+kind);
   if(who==='inca'){Object.assign(a,{ready:true,room:null,target:null,route:null,moving:false,napping:false,doorWait:0});incaMind().position={...start,room:null};}
   Object.assign(a,start);focusGameSiblingCamera(a);setCameraZoom(.9);
   if(kind==='guard')requestGuardInterior();
   return this.read();
  },
  read(){const p=woodlandGuardPost,q=woodlandSentry,a=controlledSibling==='inca'?incaActor:state;
   return {guard:p,sentry:q,guardArt:guardPostArt.naturalWidth,sentryArt:sentryArt.naturalWidth,roomArt:guardInteriorArt.naturalWidth,
   door:spotScreen(p.x-26,p.y+38),sentryTap:spotScreen(q.x,q.y-30),guardFeet:guardDoorFeet(),sentryFeet:sentryStand(),actor:{x:a.x,y:a.y},who:controlledSibling,
   room:campDoorRoom?.kind,inside:campDoorRoom&&[campDoorRoom.x,campDoorRoom.y],entry:campDoorRoom?.entry,stored:state.campDoorVisit?.kind,walk:campDoorWalk?.door,
   action:actionButtonState().verb,dry:incaLand(a.x,a.y),sentryOpen:incaLand(q.x,q.y+sentryY(44)),sentryWall:sentryPostBlocked(q.x,q.y+sentryY(13)),sentryPost:sentryPostBlocked(q.x+48*SENTRY_SCALE,q.y+sentryY(42))};
  },
  survey(){const p=woodlandSentry;let n=0,wet=0,min=Infinity;for(let x=p.x-61*SENTRY_SCALE;x<=p.x+61*SENTRY_SCALE;x+=5)for(let y=p.y+sentryY(6);y<=p.y+sentryY(51);y+=5){n++;if(!drySceneryGround(x,y,10)||walkingLakeLevel(x,y)<=1.045)wet++;min=Math.min(min,roadDistance(x,y));}return {n,wet,min,repair:!!civicDryFoot({x:p.x,y:p.y+sentryY(13)},autoStand)};},
  save(){save();return this.read();}
 };`+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.guardAccessQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 await p.waitForFunction(()=>guardAccessQA.ready(),undefined,{timeout:15000});const start=await p.evaluate(w=>guardAccessQA.position(w,'guard'),who);await p.waitForFunction(()=>guardAccessQA.read().roomArt>0&&guardAccessQA.read().guardArt>0,undefined,{timeout:120000});await p.waitForTimeout(400);
 const ready=await p.evaluate(()=>guardAccessQA.read());assert.equal(ready.who,who);assert.ok(ready.dry);assert.equal(ready.action,'Enter guardhouse');assert.ok(ready.sentryOpen&&ready.sentryWall&&ready.sentryPost);assert.ok(Math.hypot(ready.guard.x-ready.sentry.x,ready.guard.y-ready.sentry.y)>205);const survey=await p.evaluate(()=>guardAccessQA.survey());assert.equal(survey.wet,0);assert.ok(survey.min>=34&&survey.repair);console.log('SENTRY SURVEY',width,survey);
 await p.touchscreen.tap(...ready.door);await p.waitForFunction(()=>guardAccessQA.read().room==='guardhouse',undefined,{timeout:12000});
 if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'guard-room-'+width+'.png')});const entered=await p.evaluate(()=>guardAccessQA.read());assert.equal(entered.who,who);assert.equal(entered.stored,'guardhouse');assert.equal(entered.action,'Leave guardhouse');assert.ok(Math.hypot(entered.entry.x-ready.actor.x,entered.entry.y-ready.actor.y)>40);assert.ok(Math.hypot(entered.entry.x-entered.guardFeet.x,entered.entry.y-entered.guardFeet.y)<10);
 await p.keyboard.down('w');await p.waitForFunction(()=>guardAccessQA.read().inside[1]<.73,undefined,{timeout:10000});await p.keyboard.up('w');const saved=await p.evaluate(()=>guardAccessQA.save());assert.equal(saved.stored,'guardhouse');
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.guardAccessQA&&guardAccessQA.read().room==='guardhouse',undefined,{timeout:120000});
 const restored=await p.evaluate(()=>guardAccessQA.read());assert.equal(restored.who,who);assert.deepEqual(restored.guard,entered.guard);assert.deepEqual(restored.sentry,entered.sentry);assert.deepEqual(restored.inside,saved.inside);
 await p.keyboard.down('s');await p.waitForFunction(()=>!guardAccessQA.read().room,undefined,{timeout:15000});await p.keyboard.up('s');const exited=await p.evaluate(()=>guardAccessQA.read());assert.ok(exited.dry&&!exited.stored);assert.ok(Math.abs(exited.actor.x-exited.guardFeet.x)<8&&exited.actor.y>exited.guardFeet.y);console.log('GUARD ENTRY EXIT',width,who,JSON.stringify({ready,entered,restored,exited}));
 const sentryStart=await p.evaluate(w=>guardAccessQA.position(w,'sentry'),who);await p.waitForFunction(()=>guardAccessQA.read().sentryArt>0,undefined,{timeout:120000});await p.waitForTimeout(350);const s=await p.evaluate(()=>guardAccessQA.read());assert.equal(s.action,'Visit sentry post');if(width===390)await p.touchscreen.tap(...s.sentryTap);else await p.locator('#interactBtn').tap();
 await p.getByRole('heading',{name:'Woodland sentry post',exact:true}).waitFor({state:'visible',timeout:12000});const end=await p.evaluate(()=>guardAccessQA.read());assert.ok(Math.hypot(end.actor.x-s.actor.x,end.actor.y-s.actor.y)>40);assert.ok(Math.hypot(end.actor.x-end.sentryFeet.x,end.actor.y-end.sentryFeet.y)<9);assert.ok(!end.room&&!end.stored&&end.dry);console.log('SENTRY WALK',width,who,JSON.stringify({start:sentryStart,end}));await p.locator('#closeBtn').tap();if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'sentry-standing-'+width+'.png')});assert.deepEqual(errs,[]);await p.close();
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
