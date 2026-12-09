'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const size=process.env.EINAR_TABLET?{width:1024,height:768}:{width:390,height:844};
  const p=await b.newPage({viewport:size,hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'text/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    const savedEinar={...einarState};
    const blocker={id:986503,type:'hamlet-well',x:einarOffset.x+740,y:einarOffset.y+2260,size:1};
    const slot=()=>worldEditorData.placed.findIndex(o=>o.id===blocker.id);
    window.einarQA={
     saved:()=>savedEinar,
     block(on){const i=slot();if(on&&i<0)worldEditorData.placed.push(blocker);if(!on&&i>=0)worldEditorData.placed.splice(i,1);},
     seed(day,blocked=false){
      Object.assign(einarState,einarBrain.restore());
      state.autonomy=false;state.resting=false;state.daytime=day;
      workshopPlan();state.workshopPlan.metEinar=false;
      this.block(blocked);
      cameraDetached=true;cam.x=2400;cam.y=1100;
      return {west:!autoStand(einarOffset.x+780,einarOffset.y+2258),east:autoStand(einarOffset.x+915,einarOffset.y+2245)};
     },
     run(t,n){state.daytime=t;for(let i=0;i<n;i++)tickEinar(50);return this.read();},
     read(){const list=[];workshopDrawables(list);return {routine:{...einarState},visible:list.some(q=>q.draw===drawEinar),
      plan:{...workshopPlan()},haigen:[state.x,state.y]};},
     freeze(){pageSuspended=true;save();return {...einarState};},
     near(x=einar.x,y=einar.y){cameraDetached=false;state.autonomy=false;state.resting=false;
      autoDestination=null;joy={x:0,y:0};cam.x=state.x=x;cam.y=state.y=y;controlledSibling='haigen';},
     dig(){this.near(EINAR_POUCH_SITE.x,EINAR_POUCH_SITE.y);if(!findEinarPouch())throw Error('Existing pouch was not recoverable');}
    };
   `+mark)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.einarQA,null,{timeout:50000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>einarQA.seed(42)),{west:false,east:true});
  const clean=await p.evaluate(()=>einarQA.run(42,160));
  assert.equal(clean.routine.lastSide,'west',JSON.stringify(clean));assert.equal(clean.visible,false);
  assert.deepEqual(await p.evaluate(()=>einarQA.seed(42,true)),{west:true,east:true});
  const blocked=await p.evaluate(()=>einarQA.run(42,180));
  assert.equal(blocked.routine.blockedSide,'west');assert.equal(blocked.routine.lastSide,'east');assert.equal(blocked.routine.inspections,1);
  assert.equal(blocked.visible,false);assert.ok(!blocked.plan.metEinar&&!blocked.plan.pouch);
  await p.evaluate(()=>{einarQA.block(false);einarQA.near()});
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').innerText(),/Astrid[\s\S]+blockage on the west approach/);
  await p.locator('#closeBtn').tap();
  const stored=await p.evaluate(()=>einarQA.freeze());
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>einarQA.saved()),stored);
  const follow=await p.evaluate(()=>einarQA.run(222,160));
  assert.equal(follow.routine.lastSide,'east');assert.equal(follow.routine.lastDay,1);
  assert.equal(follow.routine.inspections,2);assert.equal(follow.routine.blockedDay,0);
  const night=await p.evaluate(()=>einarQA.run(332,160));
  assert.deepEqual([night.routine.x,night.routine.y],[864,2332]);
  // The night fixture leaves world threats active. Return during his normal daylight round.
  await p.evaluate(()=>{einarQA.run(402,180);einarQA.dig();einarQA.near()});
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').innerText(),/Take my hammer and plans/);
  const gifted=await p.evaluate(()=>einarQA.read());
  assert.ok(gifted.plan.hammer&&gifted.plan.blueprint&&gifted.plan.departed&&gifted.plan.pouch);
  await p.locator('#closeBtn').tap();
  const gone=await p.evaluate(()=>einarQA.run(582,200));
  assert.deepEqual(gone.routine,gifted.routine);assert.equal(gone.visible,false);
  assert.deepEqual(errors,[]);
  console.log('PASS: Einar moved offscreen, genuine obstruction changed route after reload, touch story and workshop handover intact',size);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
