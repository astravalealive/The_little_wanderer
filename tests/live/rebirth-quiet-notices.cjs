'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.QUIET_UI_URL||process.env.REBIRTH_QA_URL||'http://127.0.0.1:8978/haigen.html');
assert.equal(base.hostname,'127.0.0.1');
const key='Proof: I wonder which real fish live past the reeds.';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route(/\/haigen-engine-v[0-9]+\.js\?/,async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace(mark,`
    window.quietQA={notify, silence:silenceWorldToast, controller:refreshControllerIndicator,
      record(s){haigenLifeRecord(s,'idea');},
      records(s){return [state.haigenLetters.some(e=>e.text===s&&!e.read),state.diaryEntries.some(e=>e.text===s)]},
      prepare(){state.autonomy=false;state.resting=false;},
      burst(){
       pageSuspended=true;silenceWorldToast();
       notify('First direct notice.');
       const firstTimer=toastTimer;
       notify('Unique background notice.',{passive:true});
       for(let i=0;i<500;i++)notify('Unique background notice.',{passive:true});
       const same=toastTimer===firstTimer;
       notify('Latest direct notice.');
       const currentTimer=toastTimer;
       for(let i=0;i<500;i++)notify('Latest direct notice.');
       return {same,duplicate:toastTimer===currentTimer,pending:pendingWorldNotices.length,current:currentWorldNotice.text};
      },
      queueState(){return {pending:pendingWorldNotices.length,active:currentWorldNotice?.text??null,shown:document.getElementById('toast').classList.contains('show')};},
      proveDuplicate(){
       // Earlier checks exercised the live inbox and HUD. Freeze simulation
       // for this one contract so a resident cannot replace the owned toast.
       // Schedule and inspect its duplicate in the same document, not across
       // two host-to-browser calls separated by a wall-clock sleep.
       pageSuspended=true;
       const message='Movement blocked.',toast=document.getElementById('toast');
       silenceWorldToast();notify(message);
       const original=toastTimer,shown=()=>toast.classList.contains('show')&&toast.textContent===message;
       const initial=shown();
       return new Promise(resolve=>setTimeout(()=>{
        const before=shown();notify(message);
        resolve({initial,before,after:shown(),sameTimer:toastTimer===original});
       },1000));
      },
      ambient(){
       const old=[state.weather,state.daytime,state.coopTier,state.rooster,{...roosterMotion}];
       state.weather={mode:'clear',elapsed:1,until:1,wetness:0,rain:0};
       updateWeather(10);
       const started=state.weather.mode;
       state.weather.elapsed=state.weather.until;
       updateWeather(10);
       const stopped=state.weather.mode;
       state.daytime=28;state.coopTier=2;state.rooster=true;roosterMotion.lastCrowDay=-1;
       updateRooster(10);const crowed=roosterMotion.lastCrowDay===0&&roosterMotion.crowUntil>time;
       [state.weather,state.daytime,state.coopTier,state.rooster]=old;Object.assign(roosterMotion,old[4]);
       return {started,stopped,crowed,toast:document.getElementById('toast').classList.contains('show')};
      },
      debug(){window.__haigenSetCoordsVisible(true);refreshControllerIndicator();}
    };
   `+mark)});
  });
  await p.goto(base.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.quietQA,null,{timeout:65000});
  await p.waitForTimeout(900);
  await p.evaluate(s=>{quietQA.prepare();quietQA.silence();quietQA.record(s);quietQA.debug();},key);
  const start=await p.evaluate(s=>({visible:document.getElementById('toast').classList.contains('show'),records:quietQA.records(s),badge:document.querySelector('#v127Settings [data-action="ravenPostBtn"]').textContent,hidden:document.getElementById('controllerIndicator').hidden}),key);
  assert.equal(start.visible,false);assert.deepEqual(start.records,[true,true]);assert.match(start.badge,/Raven Post \([1-9][0-9]*\)/);assert.equal(start.hidden,true);
  assert.deepEqual(await p.evaluate(()=>quietQA.ambient()),{started:'rain',stopped:'clear',crowed:true,toast:false});
  await p.locator('#v127Gear').click();
  await p.locator('#v127Settings [data-action="ravenPostBtn"]').click();
  await p.getByText(key,{exact:true}).waitFor();
  await p.locator('#closeBtn').click();
  for(const [width,height] of [[390,844],[393,668],[844,390],[667,375],[568,320],[1024,768],[768,1024]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(150);
   await p.evaluate(()=>{quietQA.silence();quietQA.notify('⚠️ Enemies nearby! Find somewhere safe before sleeping.');});
   const a=await p.evaluate(()=>{
    const nodes=[...document.querySelectorAll('#joy,#interactBtn,#useBtn,.hotbar,.v127-sibling-hud,.v127-period,.v127-mini,.v127-quest,.v127-vitals,.v127-gear,.v127-utilities')];
    const bounds=n=>n.getBoundingClientRect().toJSON(),toast=document.getElementById('toast'),v=bounds(toast);
    const collisions=nodes.filter(n=>{const s=getComputedStyle(n),r=bounds(n);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.1&&r.width&&v.left<r.right&&v.right>r.left&&v.top<r.bottom&&v.bottom>r.top;}).map(n=>n.id||n.className);
    return {v,collisions,shown:toast.classList.contains('show'),pointer:getComputedStyle(toast).pointerEvents};
   });
   assert.ok(a.shown&&(width===568?a.v.top<20:a.v.left<22&&a.v.right<width*.51)&&a.v.bottom<=height,JSON.stringify({width,height,a}));assert.equal(a.pointer,'none');assert.deepEqual(a.collisions,[],JSON.stringify({width,height,a}));
   console.log('PASS quiet edge toast '+width+'x'+height+' '+JSON.stringify(a.v));
  }
  assert.deepEqual(await p.evaluate(()=>quietQA.proveDuplicate()),{initial:true,before:true,after:true,sameTimer:true});
  await p.waitForFunction(()=>!document.querySelector('#toast.show'),null,{timeout:4200});
  assert.equal(await p.locator('#toast').textContent(),'Movement blocked.');
  // Exact engine notifications, actual browser timers and trusted mobile
  // menu input; the old quiet-view contracts above remain unchanged.
  for(const [width,height] of [[390,844],[1024,768]]){
   await p.setViewportSize({width,height});
   assert.deepEqual(await p.evaluate(()=>quietQA.burst()),{same:true,duplicate:true,pending:2,current:'Latest direct notice.'});
   await p.waitForFunction(()=>quietQA.queueState().active==='First direct notice.',null,{timeout:5500});
   await p.waitForFunction(()=>quietQA.queueState().active==='Unique background notice.',null,{timeout:5500});
   assert.equal(await p.locator('#toast').textContent(),'Unique background notice.');
   assert.equal(await p.locator('#toast').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
   await p.locator('#v127Gear').tap();
   assert.equal(await p.locator('#v127Settings').evaluate(el=>el.classList.contains('open')),true);
   assert.deepEqual(await p.evaluate(()=>quietQA.queueState()),{pending:0,active:null,shown:false});
   await p.evaluate(()=>quietQA.notify('Quiet while menu open.'));
   assert.deepEqual(await p.evaluate(()=>quietQA.queueState()),{pending:0,active:null,shown:false});
   await p.locator('#v127CloseSettings').tap();
   assert.equal(await p.locator('#v127Settings').evaluate(el=>el.classList.contains('open')),false);
   console.log('PASS '+width+'x'+height+' unique bursts, unchanged duplicate timer, real FIFO display and trusted menu input.');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS raven is still in the actual Adventure Menu inbox and diary, disconnected status hidden with coordinates, repeated toast does not extend time');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
