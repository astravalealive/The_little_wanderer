'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 let source=s.replace('const physicalCam=cam;cam=impactCameraFrame(now);','const physicalCam=cam;cam=impactCameraFrame(now);if(impactCameraViewX||impactCameraViewY){window.feelCameraFrames??=[];window.feelCameraFrames.push({x:impactCameraViewX*worldZoom(),y:impactCameraViewY*worldZoom()});}').replace('const age=gameFeelDrawNow-p.born,life=p.end-p.born;','window.feelRendered=(window.feelRendered||0)+1;const age=gameFeelDrawNow-p.born,life=p.end-p.born;').replace('if(!slot.draw)slot.draw=()=>drawGameFeelImpact(slot);','if(!slot.draw)slot.draw=()=>drawGameFeelImpact(slot);window.feelLastImpact={serial:n,material,heavy,pose:gameFeelHeldAction===haigenVisualAction&&haigenVisualAction?[.49,.5,.55,.8,1].map(t=>gameFeelActionProgress(haigenVisualAction,t)):null};');
 await r.fulfill({response:res,body:source.replace(k,`
 let feelTarget=null;
 function feelLedger(){return JSON.stringify({wood:state.wood,twigs:state.twigs,removed:state.removed,treeHits:state.treeHits,boulderHits:state.boulderHits,stoneDrops:state.stoneDrops,fallen:state.fallen});}
 window.feelQA={
  setup(kind){
   close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;idleTime=0;state.daytime=60;state.health=100;
   const choices=objects.filter(o=>o.type===kind&&!state.removed.includes(o.id)&&!campsiteProtected(o)&&dist(o,{x:1910,y:1450})<1200).sort((a,b)=>dist(a,{x:1910,y:1450})-dist(b,{x:1910,y:1450}));
   for(const o of choices){
    for(let i=0;i<8;i++){const a=i*Math.PI/4,pt={x:o.x+Math.cos(a)*88,y:o.y+Math.sin(a)*88};
     if(!autoStand(pt.x,pt.y)||campDanger(pt.x,pt.y)||[...beasts,...regionalWildlife].some(a=>animalAlive(a)&&!campAnimalAlly(a)&&dist(a,pt)<150))continue;
     if(objects.some(other=>other!==o&&other.type===kind&&!state.removed.includes(other.id)&&!campsiteProtected(other)&&dist(pt,other)<dist(pt,o)))continue;
     state.x=cam.x=pt.x;state.y=cam.y=pt.y;cameraDetached=false;chartSurvey=false;setCameraZoom(1);
     state.equipped=kind==='tree'?'axe':'pickaxe';state.tools[state.equipped]=1;playerMotion.dir=trollFacing(o.x-pt.x,o.y-pt.y);feelTarget=o;
     window.feelRendered=0;window.feelLastImpact=null;window.feelCameraFrames=[];impactCameraPulse=null;return this.read();
    }
   }throw Error('No safe fixture '+kind);
  },
  read(){const o=feelTarget;return {serial:gameFeelSerial,rendered:window.feelRendered||0,slots:gameFeelPool.filter(q=>q.end>performance.now()).map(q=>({material:q.material,heavy:q.heavy,ux:q.ux,uy:q.uy})),id:o?.id,tree:state.treeHits[o?.id]||0,rock:state.boulderHits[o?.id]||0,removed:state.removed.includes(o?.id),fallen:state.fallen.length,stones:state.stoneDrops.filter(d=>d.source===o?.id).length,lastImpact:window.feelLastImpact||null,savedFX:Object.keys(state).some(k=>k.toLowerCase().includes('gamefeel')),needs:state.health};},
  camera(){return {frames:window.feelCameraFrames||[],pulse:!!impactCameraPulse,x:impactCameraViewX,y:impactCameraViewY};},
  stress(){const before=feelLedger(),serial=gameFeelSerial;for(let i=0;i<50;i++)gameFeelImpact(i%2?'wood':'stone',state,feelTarget,i%3===0);
    const active=gameFeelPool.filter(q=>q.end>performance.now()).length;return {count:gameFeelPool.length,active,serial:gameFeelSerial-serial,ledger:before===feelLedger()};},
  durable(tree,rock){return {tree:state.removed.includes(tree),rock:state.removed.includes(rock),fallen:state.fallen.length,stones:state.stoneDrops.filter(d=>d.source===rock).length,slots:gameFeelPool.filter(q=>q.end>performance.now()).length,savedFX:Object.keys(state).some(k=>k.toLowerCase().includes('gamefeel'))};},
  invalid(){const before=gameFeelSerial;return {valid:breakBoulder(null),serial:gameFeelSerial-before};}
 };`+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.feelQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 const tree=await p.evaluate(()=>feelQA.setup('tree'));await p.waitForTimeout(250);
 for(let i=1;i<=3;i++){
  await p.locator('#useBtn').tap();
  await p.waitForFunction(n=>feelQA.read().serial===n,tree.serial+i,{timeout:5000});
  await p.waitForFunction(()=>feelQA.read().rendered>0,undefined,{timeout:5000});
  const d=await p.evaluate(()=>feelQA.read());assert.equal(d.tree,i<3?i:0);assert.equal(d.removed,i===3);assert.equal(d.lastImpact.serial,tree.serial+i);assert.equal(d.lastImpact.material,'wood');assert.equal(d.lastImpact.heavy,i===3);assert.equal(d.savedFX,false);const pose=d.lastImpact.pose;assert.ok(pose&&pose[0]===.49&&pose[1]===.5&&pose[2]===.5&&pose[3]>.5&&Math.abs(pose[4]-1)<1e-9);
  if(process.env.PROOF_DIR&&i===1)await p.screenshot({path:path.join(process.env.PROOF_DIR,'wood-'+width+'.png')});
  await p.waitForTimeout(520);
 }
 const woodCamera=await p.evaluate(()=>feelQA.camera());assert.ok(woodCamera.frames.length>0&&woodCamera.frames.every(f=>Math.hypot(f.x,f.y)<=2.251));assert.equal(woodCamera.pulse,false);console.log('WOOD CAMERA',width,woodCamera);const felled=await p.evaluate(()=>feelQA.read());assert.equal(felled.fallen-tree.fallen,4);console.log('WOOD',width,JSON.stringify({initial:tree,final:felled}));
 const rock=await p.evaluate(()=>feelQA.setup('rock'));await p.waitForTimeout(220);const required=3+Math.abs(rock.id)%3;
 for(let i=1;i<=required;i++){
  await p.locator('#useBtn').tap();await p.waitForFunction(n=>feelQA.read().serial===n,rock.serial+i,{timeout:5000});
  await p.waitForFunction(()=>feelQA.read().rendered>0,undefined,{timeout:5000});
  const d=await p.evaluate(()=>feelQA.read());assert.equal(d.rock,i<required?i:0);assert.equal(d.removed,i===required);assert.equal(d.lastImpact.serial,rock.serial+i);assert.equal(d.lastImpact.material,'stone');assert.equal(d.lastImpact.heavy,i===required);const pose=d.lastImpact.pose;assert.ok(pose&&pose[2]===.5&&Math.abs(pose[4]-1)<1e-9);
  if(process.env.PROOF_DIR&&i===1)await p.screenshot({path:path.join(process.env.PROOF_DIR,'stone-'+width+'.png')});
  await p.waitForTimeout(520);
 }
 const stoneCamera=await p.evaluate(()=>feelQA.camera());assert.ok(stoneCamera.frames.length>0&&stoneCamera.frames.every(f=>Math.hypot(f.x,f.y)<=2.251));assert.equal(stoneCamera.pulse,false);console.log('STONE CAMERA',width,stoneCamera);const mined=await p.evaluate(()=>feelQA.read());assert.equal(mined.stones,3+Math.abs(rock.id)%4);console.log('STONE',width,JSON.stringify({initial:rock,final:mined}));
 const stress=await p.evaluate(()=>feelQA.stress());assert.deepEqual(stress,{count:8,active:8,serial:50,ledger:true});await p.waitForFunction(()=>feelQA.read().slots.length===0,undefined,{timeout:5000});assert.deepEqual(await p.evaluate(()=>feelQA.invalid()),{valid:false,serial:0});console.log('POOL',stress);
 await p.emulateMedia({reducedMotion:'reduce'});const reduced=await p.evaluate(()=>feelQA.setup('tree'));await p.locator('#useBtn').tap();await p.waitForFunction(()=>feelQA.read().tree===1,undefined,{timeout:5000});
 const after=await p.evaluate(()=>feelQA.read());assert.equal(after.serial,reduced.serial);assert.equal(after.slots.length,0);assert.equal(after.savedFX,false);assert.equal((await p.evaluate(()=>feelQA.camera())).frames.length,0);assert.deepEqual(errors,[]);console.log('REDUCED',width,JSON.stringify(after));await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.feelQA,undefined,{timeout:120000});const durable=await p.evaluate(([t,r])=>feelQA.durable(t,r),[tree.id,rock.id]);assert.deepEqual(durable,{tree:true,rock:true,fallen:4,stones:mined.stones,slots:0,savedFX:false});assert.deepEqual(errors,[]);console.log('RELOAD',width,durable);await p.close();
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
