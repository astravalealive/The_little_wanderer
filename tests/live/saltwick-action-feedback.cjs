'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const game=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8770/haigen.html');
assert.equal(game.hostname,'127.0.0.1','Use an isolated game origin');
(async()=>{
 const b=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
 try{
 for(const [width,height] of [[390,844],[1024,768],[844,390]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
 await p.route('**/camp-action-audio.js?*',async r=>{
  const rs=await r.fetch(),s=await rs.text();
  await r.fulfill({response:rs,body:s+`
  window.soundDraft=[];
  {const f=window.HaigenCampActionAudio;window.HaigenCampActionAudio={...f,create(){const snd=f.create();return {...snd,play(c,m,k){const ok=snd.play(c,m,k);if(ok)window.soundDraft.push(k);return ok;}};}};}
  `});
 });
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const rs=await r.fetch(),src=await rs.text(),mark=' window.__v127Bridge={';
  assert.ok(src.includes(mark));
  await r.fulfill({response:rs,body:src.replace(mark,`
   window.feedbackDraft={
    stage(dx=0,dy=58){const o=saltwickArt.office;state.x=o.x+dx;state.y=o.y+dy;cam.x=state.x;cam.y=state.y;
     state.daytime=75;state.autonomy=false;state.resting=false;idleTime=0;controlledSibling='haigen';
     cameraDetached=true;cameraLastPanAt=performance.now();campActionAudio.reset();silenceWorldToast();
    },
    shore(){state.x=cam.x=3430;state.y=cam.y=8390;state.skiffBerth='saltwick';},
    oven(){state.x=cam.x=1775;state.y=cam.y=7394;},
    read(){return {boat:state.skiffAtSea,mode:soundMode,playing:soundCtx?.state,room:visitorRoom,inside:stockhouseVisit,y:state.y,
     sample:[[2466,7793],[2466,7826],[2626,7832],[3450,8500]].map(([x,y])=>harbourFootfall(x,y))};}
   };
  `+mark)});
 });
 await p.goto(game.href,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.feedbackDraft,null,{timeout:60000});
 await p.evaluate(()=>feedbackDraft.stage());
 assert.deepEqual((await p.evaluate(()=>feedbackDraft.read())).sample,['plank','sand','trail',null]);
 const act=p.locator('#interactBtn'),label=v=>p.waitForFunction(v=>document.querySelector('#interactBtn').getAttribute('aria-label')===v,v);
 await label('Enter office');await act.tap();await label('Step outside');assert.equal((await p.evaluate(()=>feedbackDraft.read())).room,'saltwick');
 await act.tap();await p.waitForFunction(()=>!feedbackDraft.read().room);
 if(width===844){
  // Standard gamepad events without assuming a physical controller is attached.
  await p.evaluate(()=>{window.qaPressed=false;Object.defineProperty(navigator,'getGamepads',{configurable:true,
   value:()=>[{connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===2&&qaPressed,value:i===2&&qaPressed?1:0}))}]});});
  await label('Enter office');
  await p.waitForFunction(()=>!document.querySelector('#interactBtn kbd').hidden);
  await p.evaluate(()=>{qaPressed=true;});
  await p.waitForFunction(()=>feedbackDraft.read().room==='saltwick');
  await p.waitForTimeout(180);assert.equal((await p.evaluate(()=>feedbackDraft.read())).room,'saltwick','held X must not bounce across the doorway');
  await p.evaluate(()=>{qaPressed=false;});await p.waitForTimeout(120);
  await p.evaluate(()=>{qaPressed=true;});await p.waitForFunction(()=>!feedbackDraft.read().room);
  await p.evaluate(()=>{qaPressed=false;delete navigator.getGamepads;});
 }
 await p.locator('#v127Gear').tap();const sound=p.locator('#v127Sound');
 await sound.tap();await p.waitForFunction(()=>feedbackDraft.read().playing==='running');
 await p.locator('#v127CloseSettings').tap();
 await p.evaluate(()=>feedbackDraft.stage(0,89));await p.keyboard.down('ArrowUp');
 await p.waitForFunction(()=>feedbackDraft.read().room==='saltwick');await p.keyboard.up('ArrowUp');
 assert.ok((await p.evaluate(()=>soundDraft)).includes('sand'));
 // The short apron may fall between strides. Prove plank steps inside instead.
 await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>feedbackDraft.read().inside.y<.68);await p.keyboard.up('ArrowUp');
 await p.waitForFunction(()=>soundDraft.filter(x=>x==='plank').length>=2);
 const before=await p.evaluate(()=>soundDraft.length);await p.waitForTimeout(550);
 assert.equal(await p.evaluate(()=>soundDraft.length),before);
 await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>!feedbackDraft.read().room);await p.keyboard.up('ArrowDown');
 await p.evaluate(()=>feedbackDraft.shore());await label('Board skiff');await act.tap();
 await p.waitForFunction(()=>feedbackDraft.read().boat);await label('Step ashore');await act.tap();
 await p.waitForFunction(()=>!feedbackDraft.read().boat);
 await p.waitForFunction(()=>soundDraft.includes('harbourWash'),null,{timeout:6000});
 const washCount=await p.evaluate(()=>soundDraft.filter(s=>s==='harbourWash').length);
 await p.waitForTimeout(800);
 assert.equal(await p.evaluate(()=>soundDraft.filter(s=>s==='harbourWash').length),washCount,'wash should not repeat on consecutive pulses');
 await p.evaluate(()=>feedbackDraft.oven());await label('Check bakehouse');await act.tap();
 const modal=await p.locator('#modalBody').textContent();assert.match(modal,/Saltwick Bakehouse/);
 await p.locator('#closeBtn').tap();await p.locator('#v127Gear').tap();await sound.tap();await sound.tap();
 await p.waitForFunction(()=>feedbackDraft.read().mode===0&&feedbackDraft.read().playing!=='running');
 await p.locator('#v127CloseSettings').tap();
 const muted=await p.evaluate(()=>soundDraft.length);
 await p.evaluate(()=>feedbackDraft.stage(0,89));await p.keyboard.down('ArrowUp');
 await p.waitForFunction(()=>feedbackDraft.read().room==='saltwick');await p.keyboard.up('ArrowUp');
 assert.equal(await p.evaluate(()=>soundDraft.length),muted,'muted footsteps must not reach audio');
 assert.deepEqual(errs,[]);
 console.log(width+'×'+height+': door, boarding, landing, bakehouse, local wash, footsteps, quiet/mute'+(width===844?' and standard-gamepad X':''));
 await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
