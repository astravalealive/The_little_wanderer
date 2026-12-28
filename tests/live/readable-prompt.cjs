'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','local test instrumentation only');
assert.equal(url.pathname+url.search,'/haigen.html');
const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text())});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v[0-9]+\.js\?/,async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));
   await r.fulfill({response,body:source.replace(mark,`
    let drawn=null;
    if(typeof drawWorldActionPrompt==='function'){
     const actionDraw=drawWorldActionPrompt;
     drawWorldActionPrompt=(now)=>{drawn=null;actionDraw(now);};
     const stroke=ctx.strokeText.bind(ctx);
     ctx.strokeText=(t,x,y,max)=>{
      if(/^(Collect .*?(?:raft|eggs?)|Walk onto the raft|Paddle ashore|Chicken Coop · Build|Kitchen Garden · Build)/.test(t)){
       const half=(max+7)/2;
       drawn={text:t,font:ctx.font,ratio:ctx.getTransform().a/(gameCanvas.width/W),box:{left:x-half,right:x+half,top:y-20,bottom:y+6}};
      }
      return stroke(t,x,y,max);
     };
    }
    window.promptQA={
     placement(kind,zoom,edge){
      state.autonomy=false;state.resting=false;state.raftAfloat=false;
      state.daytime=38;setCameraZoom(zoom);
      const r=raftEnds(),p=kind==='nest'?chickenNest:kind==='coop'?coopPlot:kind==='garden'?gardenPlot:raftMooring(r);
      if(kind==='nest'){state.coopTier=1;state.henCount=2;state.nestEggs=2;state.lastEggAt=Date.now();syncChickens();}
      else if(kind==='coop'){state.coopTier=0;state.henCount=0;syncChickens();}
      else if(kind==='garden'){state.gardenTier=0;}
      else if(kind==='build'){state.raftBuilt=false;state.raftBerth='shore';state.wood=14;}
      state.x=p.x+(kind==='nest'?24:(edge?96:64));state.y=p.y+(kind==='nest'?32:26);
      cameraDetached=true;look.x=look.y=0;
      cam.x=p.x+(edge?(W*.5-72)/worldZoom():0);
      cam.y=p.y+(edge?(H*.5-211)/worldZoom():0);
     },
     status(){
      const elems=[...document.querySelectorAll('#joy,#interactBtn,#useBtn,.hotbar,.v127-head,.v127-period,.v127-mini,.v127-quest,.v127-vitals,.v127-gear,.v127-utilities')];
      const hud=elems.filter(el=>{const c=getComputedStyle(el);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.1&&el.getBoundingClientRect().width;}).map(el=>({id:el.id||el.className,...el.getBoundingClientRect().toJSON()}));
      const toast=$('toast');
      return {drawn,debug:{x:state.x,y:state.y,cam,zoom:worldZoom(),action:typeof worldActionPrompt==='undefined'?null:worldActionPrompt,hud:getWorldNameHud(performance.now()),raft:raftEnds(),interior:[!!homeInside,!!visitorRoom,!!emberRoom,menuOpen(),controlledSibling]},toast:{...toast.getBoundingClientRect().toJSON(),shown:toast.classList.contains('show'),
       pointer:getComputedStyle(toast).pointerEvents,word:toast.textContent},hud,w:W,h:H,built:state.raftBuilt,eggs:state.eggs,nest:state.nestEggs};
     },
     openingLine(text){
      // Quiet test world only. Use the same dialogue drawer and timers,
      // but don't let unrelated residents produce a new line mid-test.
      pageSuspended=true;
      state.autonomy=true;state.resting=false;state.daytime=36;
      incaActor.ready=true;incaActor.room=null;
      cam.x=state.x;cam.y=state.y;cameraDetached=false;
      Object.assign(incaActor,{x:state.x+155,y:state.y+130});
      incaMind().thought=text;
      incaSpeechLast='';incaSpeechRepeat=0;
      updateIncaSpeech();
     },
     readLine(){
      updateIncaSpeech();
      const bubble=$('incaSpeech');
      return {visible:getComputedStyle(bubble).visibility==='visible',text:bubble.textContent};
     },
     notify,silence:silenceWorldToast,
     // Isolate the real notice timer from unrelated autonomous world notices.
     // The actual renderer and movement resume for the rest of the test.
     holdWorld(on){pageSuspended=on;},
     realFire(manual=false){
      // A campfire and the nearby actor in a disposable test world. Exercise
      // actual load and light, not a fake toast or an injected lit state.
      const existing=campsiteFire(),f=existing||{kind:'campfire',...firstFire},actor=manual?state:grandBook.actors.nanny;
      const old={...f},oldAt={x:actor.x,y:actor.y},stock={wood:state.wood,woodStored:state.woodStored};if(!existing)state.structures.push(f);
      Object.assign(f,{loaded:false,lit:false,fuel:0});Object.assign(state,{wood:6,woodStored:0});
      Object.assign(actor,{x:f.x+60,y:f.y+32});
      const readToast=()=>({word:$('toast').textContent,shown:$('toast').classList.contains('show')});
      const loaded=loadCampfire(f,actor),wood=state.wood,afterLoad=readToast(),lit=lightCampfire(f,actor),fuel=f.fuel,toast=readToast();
      Object.assign(actor,oldAt);Object.assign(state,stock);if(existing)Object.assign(f,old);else state.structures=state.structures.filter(v=>v!==f);save();
      return {loaded,wood,afterLoad,lit,fuel,toast};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.promptQA,null,{timeout:45000});
  // Let the actual queued welcome notice arrive before timing another notice.
  // The new-game hint gets enqueued after the engine readiness flag by design.
  await page.evaluate(()=>new Promise(resolve=>setTimeout(resolve,900)));
  const status=()=>page.evaluate(()=>promptQA.status());
  const notice='Row back to the original mooring before you leave the lake, then step ashore on the clear bank beside the jetty.';
  await page.evaluate(text=>{promptQA.holdWorld(true);promptQA.silence();promptQA.notify(text);},notice);
  const start=Date.now();
  await pause(1100);
  const residentFire=await page.evaluate(()=>promptQA.realFire());
  assert.ok(residentFire.loaded&&residentFire.wood===3&&residentFire.lit&&residentFire.fuel===1200,JSON.stringify(residentFire));
  assert.deepEqual(residentFire.afterLoad,{word:notice,shown:true});
  assert.deepEqual(residentFire.toast,{word:notice,shown:true},'real passive fire work must not replace the active long notice');
  await pause(Math.max(0,3650-(Date.now()-start)));
  assert.equal((await status()).toast.word,notice);
  assert.equal((await status()).toast.shown,true,'long notice outlives the old fixed three seconds');
  // The long notice keeps its own readable duration; the two genuine
  // resident events then receive their own non-interrupting display slots.
  await page.waitForFunction(()=>/Campfire loaded/.test(promptQA.status().toast.word)&&promptQA.status().toast.shown,null,{timeout:8500});
  assert.ok(Date.now()-start<12500,'long notice eventually advances without being interrupted');
  await page.waitForFunction(()=>/Campfire lit/.test(promptQA.status().toast.word)&&promptQA.status().toast.shown,null,{timeout:5500});
  await page.waitForFunction(()=>!promptQA.status().toast.shown,null,{timeout:5500});
  assert.match((await status()).toast.word,/Campfire lit/,'both actual queued resident events were displayed before clearing');
  const manualFire=await page.evaluate(()=>{promptQA.notify('A short note.');return promptQA.realFire(true);});
  assert.ok(manualFire.loaded&&manualFire.wood===3&&manualFire.lit&&manualFire.fuel===1200);
  assert.match(manualFire.afterLoad.word,/Campfire loaded/);assert.match(manualFire.toast.word,/Campfire lit/);assert.ok(manualFire.toast.shown);
  console.log('Actual resident fire preserves notice, direct player fire supersedes:',JSON.stringify({residentFire,manualFire}));
  await page.evaluate(()=>{promptQA.silence();promptQA.holdWorld(false);});
  const place=(kind,z,edge=false)=>page.evaluate(a=>promptQA.placement(...a),[kind,z,edge]);
  const cue=async t=>{try{await page.waitForFunction(t=>promptQA.status().drawn?.text===t,t,{timeout:7500});}catch(e){console.error(t,JSON.stringify((await status()).debug),errors);throw e;}};
  const clearOfHud=(s,r)=>assert.ok(!s.hud.some(h=>overlaps(r,h)),JSON.stringify({r,collisions:s.hud.filter(h=>overlaps(r,h)).map(h=>h.id),w:s.w,h:s.h}));
  for(const [width,height] of [[1024,768],[768,1024],[393,668],[844,390],[667,375],[568,320]]){
   await page.setViewportSize({width,height});
   await page.waitForFunction(([w,h])=>{const s=promptQA.status();return s.w===w&&s.h===h;},[width,height],{timeout:7000});
   await page.evaluate(t=>promptQA.notify(t),notice);
   const s=await status();
   assert.equal(s.toast.pointer,'none');
   assert.ok(s.toast.left>=0&&s.toast.right<=width&&s.toast.top>=0&&s.toast.bottom<=height);
   clearOfHud(s,s.toast);
   await page.evaluate(()=>promptQA.silence());
   if(width<601||height<550)continue; // small-screen toast layout only
   for(const z of [.75,1,2.4]){
    await place('build',z,z===2.4);
    await cue('Collect to build raft · 8 wood');
    const s=await status();
    assert.match(s.drawn.font,/15px/);
    assert.equal(s.drawn.ratio,1,'draw actual interaction text in screen pixels rather than scaling with world zoom');
    assert.ok(s.drawn.box.left>=0&&s.drawn.box.right<=width&&s.drawn.box.top>=0);
    clearOfHud(s,s.drawn.box);
    if(process.env.PROMPT_QA_IMAGE&&z===1){
     await page.evaluate(t=>promptQA.notify(t),notice);
     await page.screenshot({path:process.env.PROMPT_QA_IMAGE+'-'+width+'.png',timeout:45000});
     await page.evaluate(()=>promptQA.silence());
    }
   }
  }
  await page.setViewportSize({width:1024,height:768});
  await place('build',1);
  await cue('Collect to build raft · 8 wood');
  const collect=page.locator('#interactBtn');
  await collect.tap();
  await page.getByRole('button',{name:'Build raft',exact:true}).tap();
  assert.equal((await status()).built,true);
  await cue('Walk onto the raft');
  await collect.tap();
  await page.getByRole('heading',{name:'Share a raft',exact:true}).waitFor();
  await page.getByRole('button',{name:'Steer freely as Haigen',exact:true}).tap();
  await cue('Paddle ashore to step off');
  await collect.tap();
  await place('coop',1);
  await cue('Chicken Coop · Build');
  await collect.tap();
  await page.getByRole('heading',{name:'Chicken Coop',exact:true}).waitFor();
  await page.locator('#closeBtn').tap();
  await place('garden',1);
  await cue('Kitchen Garden · Build');
  await collect.tap();
  await page.getByRole('heading',{name:'Kitchen Garden',exact:true}).waitFor();
  await page.locator('#closeBtn').tap();
  await place('nest',1);
  await cue('Collect 2 eggs');
  const n=(await status()).eggs;
  await collect.tap();
  assert.equal((await status()).nest,0);
  assert.equal((await status()).eggs,n+2);
  await page.waitForFunction(()=>!promptQA.status().drawn);
  await page.evaluate(t=>promptQA.notify(t),notice);
  await page.getByRole('button',{name:'Adventure menu'}).tap();
  assert.equal(await page.locator('#toast').evaluate(e=>getComputedStyle(e).visibility),'hidden');
  await page.getByRole('button',{name:'Adventure menu'}).tap();
  await page.evaluate(()=>promptQA.silence());
  const line='The deer crossed the lower path this morning. Follow the bank until you see the stones and then look for the tracks in the mud.';
  await page.evaluate(line=>promptQA.openingLine(line),line);
  const read=()=>page.evaluate(()=>promptQA.readLine());
  assert.deepEqual(await read(),{visible:true,text:line});
  await pause(5300);
  assert.deepEqual(await read(),{visible:true,text:line},'long character speech survives the old four-and-a-half-second timeout');
  if(process.env.PROMPT_QA_IMAGE)await page.screenshot({path:process.env.PROMPT_QA_IMAGE+'-speaking.png'});
  await page.waitForFunction(()=>!promptQA.readLine().visible,null,{timeout:8000});
  assert.deepEqual(errors,[]);
  console.log('PASS readable prompts: dock and coop touch, tablet zooms, four HUD layouts, longer notices and menu clearance.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

