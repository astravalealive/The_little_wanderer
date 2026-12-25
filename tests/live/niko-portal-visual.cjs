'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),fs=require('node:fs'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr,who] of [[390,844,3,'haigen'],[1024,768,2,'inca']]){
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
const source=s.replace("const f=clamp(actor.elapsed/800,0,1),elf=p.realm==='alfheim'", "window.portalFrames??=[];if(target&&window.portalFrames.length<200)window.portalFrames.push({elapsed:actor.elapsed,realm:p.realm,open:!!nikoExteriorGate(),x:p.x,y:p.y});const f=clamp(actor.elapsed/800,0,1),elf=p.realm==='alfheim'").replace("const tick=haigenReducedMotion?.matches?0:time*.001, cy=-39, rx=30, ry=38;", "const tick=haigenReducedMotion?.matches?0:time*.001, cy=-39, rx=30, ry=38;if(window.portalTicks&&window.portalTicks.length<100)window.portalTicks.push(tick);").replace('renderKevTorchChoice();\n  }finally{cam=physicalCam;}','renderKevTorchChoice();if(window.capturePortalProof&&window.portalFrames?.at(-1)?.elapsed>530&&window.portalFrames.at(-1).elapsed<735&&!window.portalProof&&!nikoExteriorGate())window.portalProof=gameCanvas.toDataURL();\n  }finally{cam=physicalCam;}');
await r.fulfill({response:res,body:source.replace(k,`
window.portalQA={
 setup(who,realm,proof=false){
  close();releaseMovement();controlledSibling=who;state.autonomy=false;state.resting=false;state.daytime=50;idleTime=0;state.metNico=true;
  stopNikoOrder();nikoHideTravel=null;nikoHideArch=null;nikoHideProbe=time+1000000;window.portalFrames=[];window.portalTicks=[];window.portalProof=null;window.capturePortalProof=proof;
  const actor=nikoActor(who);let gate,stand,visitor;
  if(realm==='alfheim'){
   gate={...ELF_BRANCH_GATE};stand={...ELF_CAST_POINT};if(!elfBranchPassable())throw Error('Existing elf branch blocked');
   for(const [dx,dy] of [[0,-24],[16,0],[-16,0],[0,12]]){const q={x:stand.x+dx,y:stand.y+dy};if(nikoLand(q)&&dist(q,gate)<70&&dist(q,gate)>35&&nikoDryLine(q,stand)){visitor=q;break;}}
  }else{
   outer:for(let y=2070;y<=2630;y+=40)for(let x=2380;x<=2920;x+=40){const q={x,y};if(!nikoClearPad(q))continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const t={x:x+dx*36,y:y+dy*36},v={x:x+dx*47-dy*29,y:y+dy*47+dx*29};if(nikoLand(t)&&nikoLand(v)&&nikoDryLine(v,t)&&nikoDryLine(t,q)){gate=q;stand=t;visitor=v;break outer;}}}
  }
  if(!gate||!stand||!visitor)throw Error('No real dry portal cast fixture '+realm);
  Object.assign(actor,{...visitor,ready:true,room:null,napping:false,nightRest:false,target:null,route:null,moving:false,doorWait:0});if(who==='inca')incaMind().position={...visitor,room:null};
  Object.assign(nico,{...stand,ready:true,wait:5000,goal:null,search:null,route:[],thinkWait:5000,followTime:0,hoodTime:0});nicoAction('idle');
  cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=gate.x;cam.y=gate.y;setCameraZoom(.8);
  nikoOrder={realm,who,phase:'wait',gate,age:0,risk:0,assist:false};
  return {gate,stand,visitor,valid:nikoOrderPad(nikoOrder),dry:nikoLand(actor),before:this.read()};
 },
 begin(){tickNikoOrder(0);return this.read();},
 read(){return {phase:nikoOrder?.phase,age:nikoOrder?.age,magic:nico.magic&&{...nico.magic},open:nikoExteriorGate(),expires:nikoOrder?.expiresAt,when:Date.now(),frames:window.portalFrames||[],ticks:window.portalTicks||[],ledger:[state.wood,state.stone,state.berries,state.food,nikoSandbox.hideaway.cargo?.id],saveFX:Object.keys(state).some(k=>/portalCharge|portalFrames/i.test(k)),visit:!!nikoVisit||!!alfheimVisit};},
 cancel(){const a=nikoActor(),q=nikoOrder,old={x:a.x,y:a.y};Object.assign(a,{x:q.gate.x+120,y:q.gate.y});tickNikoOrder(0);Object.assign(a,old);return this.read();},
 expiry(){const q=nikoOrder,now=Date.now;try{Date.now=()=>q.expiresAt-1;const before=!!nikoExteriorGate();Date.now=()=>q.expiresAt;const closed=!nikoExteriorGate();tickNikoOrder(0);return {before,closed,cleared:!nikoOrder};}finally{Date.now=now;}},
 solo(){stopNikoOrder();nikoHideProbe=0;nikoSandbox.hideaway.nextDay=0;residentBook.actors.niko.needs.energy=30;nicoAction('idle');window.portalFrames=[];window.portalProof=null;window.capturePortalProof=false;return nikoHideOutside(0);},
 soloRead(){return {phase:nikoHideTravel?.phase,magic:nico.magic,gate:nikoHideGate(),trip:!!nikoAtHideaway(),frames:window.portalFrames||[]};}
};
`+k)});});
await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.portalQA,undefined,{timeout:120000});const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
const realm=who==='haigen'?'vale':'alfheim';
let r=await p.evaluate(([who,realm])=>{const a=portalQA.setup(who,realm),start=portalQA.begin(),cancel=portalQA.cancel();return{a,start,cancel}},[who,realm]);assert.ok(r.a.valid&&r.a.dry);assert.equal(r.start.phase,'cast');assert.equal(r.start.magic.realm,realm);assert.equal(r.start.magic.element,'portal');assert.equal(r.start.open,null);assert.equal(r.cancel.phase,undefined);assert.equal(r.cancel.open,null);assert.equal(r.cancel.magic,null);assert.deepEqual(r.cancel.ledger,r.a.before.ledger);
r=await p.evaluate(([who,realm,proof])=>{const a=portalQA.setup(who,realm,proof),start=portalQA.begin();return {a,start}},[who,realm,!!process.env.PROOF_DIR]);assert.equal(r.start.phase,'cast');assert.equal(r.start.open,null);
await p.waitForFunction(()=>portalQA.read().phase==='open',undefined,{timeout:12000});const opened=await p.evaluate(()=>portalQA.read());assert.ok(opened.open&&opened.frames.length>0&&opened.frames.every(f=>!f.open&&f.realm===realm&&f.x===r.a.gate.x&&f.y===r.a.gate.y),JSON.stringify(opened));assert.ok(opened.frames.some(f=>f.elapsed>320&&f.elapsed<800));assert.ok(opened.expires-opened.when>57000&&opened.expires-opened.when<=60000);assert.deepEqual(opened.ledger,r.start.ledger);assert.equal(opened.magic,null);assert.equal(opened.saveFX,false);console.log('REAL PORTAL CHARGE',width,realm,JSON.stringify({frames:opened.frames,gate:opened.open}));
if(process.env.PROOF_DIR){const frame=await p.evaluate(()=>window.portalProof);if(frame)fs.writeFileSync(path.join(process.env.PROOF_DIR,'portal-'+width+'.png'),Buffer.from(frame.split(',')[1],'base64'));}
assert.deepEqual(await p.evaluate(()=>portalQA.expiry()),{before:true,closed:true,cleared:true});
await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(([who,realm])=>{portalQA.setup(who,realm);portalQA.begin()},[who,realm]);await p.waitForFunction(()=>portalQA.read().phase==='open',undefined,{timeout:12000});const reduced=await p.evaluate(()=>portalQA.read());assert.ok(reduced.open);assert.equal(reduced.frames.length,0);await p.waitForTimeout(250);if(realm==='vale'){const ticks=await p.evaluate(()=>portalQA.read().ticks);assert.ok(ticks.length>0&&ticks.every(t=>t===0),JSON.stringify(ticks));}assert.deepEqual(await p.evaluate(()=>portalQA.expiry()),{before:true,closed:true,cleared:true});await p.emulateMedia({reducedMotion:'no-preference'});
if(who==='haigen'){await p.evaluate(()=>portalQA.setup('haigen','vale'));const start=await p.evaluate(()=>portalQA.solo());assert.equal(start,true);await p.waitForFunction(()=>portalQA.soloRead().trip,undefined,{timeout:16000});const solo=await p.evaluate(()=>portalQA.soloRead());assert.ok(solo.trip&&solo.gate&&solo.frames.some(f=>f.realm==='vale'&&!f.open),JSON.stringify(solo));console.log('SOLO CAST',width,JSON.stringify(solo.frames));}
assert.deepEqual(errs,[]);console.log('PORTAL VISUAL PASS',width,realm);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
