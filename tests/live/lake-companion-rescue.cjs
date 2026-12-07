'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.ok(s.includes(m));
   await r.fulfill({response,body:s.replace(m,`
    window.rescueQA={
     spawn(mode){
      const r=raftEnds();if(!r.ready)throw Error('Raft mooring missing');
      const island=mode==='manual',dock=island?r.b:r.a,pet=rescuePet('rabbit');
      Object.assign(state,{x:dock.x+12,y:dock.y,raftBuilt:true,raftBerth:island?'island':'shore',raftDock:null,raftAfloat:false,autonomy:false,resting:false,daytime:66,health:98,energy:95,hunger:90});
      delete state.lakeRescuePassenger;delete state.lakeRescueLanding;delete state.playerInstruction;
      Object.assign(lakeRescue,{nextCheck:0,target:null,restored:true,retryAt:0,guide:null});
      lakeRescuePlace(pet,{x:r.b.x-18,y:r.b.y});
      pet.t=120000;
      if(mode==='auto')setAutonomy(true);
      cam.x=state.x;cam.y=state.y;focusGameSiblingCamera(state);save();return this.read();
     },
     read(){
      const p=rescuePet('rabbit'),save=JSON.parse(localStorage.getItem('wandererV127PreviewSave')||'{}');
      return {x:state.x,y:state.y,berth:state.raftBerth,afloat:state.raftAfloat,passenger:state.lakeRescuePassenger||null,
       petIsland:onLakeIsland(p.x,p.y),petSafe:lakeRescueDry(p.x,p.y),petNear:dist(p,state),arrived:state.lakeRescueLanding||null,
       seen:lakeRescue.seenAt,guide:!!lakeRescue.guide,pendingSave:save.lakeRescuePassenger||null,skiff:!!state.skiffAtSea};
     },
     persist(){save();}
    };
   `+m)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rescueQA,null,{timeout:60000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const label=v=>page.waitForFunction(v=>document.querySelector('#interactBtn').getAttribute('aria-label')===v,v);
  const read=()=>page.evaluate(()=>rescueQA.read());
  const start=await page.evaluate(()=>rescueQA.spawn('manual'));assert.equal(start.petIsland,true);
  await label('Rescue Dylan');await page.locator('#interactBtn').tap();
  assert.equal((await read()).passenger,'rabbit');
  // Native touch steering takes a passenger across the original raft route.
  const j=await page.locator('#joy').boundingBox(),x=j.x+j.width/2,y=j.y+j.height/2,client=await page.context().newCDPSession(page);
  const startEast=async()=>{
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+j.width*.44,y,id:1}]});
  };
  const stop=()=>client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await startEast();await page.waitForFunction(s=>{const p=rescueQA.read();return p.afloat&&p.x>s+150&&p.petNear<20;},start.x,{timeout:16000});
  await stop();await page.evaluate(()=>rescueQA.persist());
  assert.equal((await read()).pendingSave,'rabbit','interrupted save records passenger');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const back=await read();assert.equal(back.berth,'island');assert.equal(back.afloat,false);assert.equal(back.passenger,'rabbit');
  await startEast();
  await page.waitForFunction(()=>{const r=rescueQA.read();return !r.afloat&&r.berth==='shore'&&r.arrived?.kind==='rabbit';},null,{timeout:23000});
  await stop();const landed=await read();
  assert.ok(landed.petSafe&&!landed.petIsland&&!landed.skiff);assert.equal(landed.passenger,null);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  await page.waitForFunction(()=>rescueQA.read().petSafe&&rescueQA.read().petNear<150);
  const auto=await page.evaluate(()=>rescueQA.spawn('auto'));
  assert.ok(auto.petIsland);await page.waitForFunction(()=>rescueQA.read().seen===-1,null,{timeout:10000});
  await page.waitForFunction(()=>{const p=rescueQA.read();return p.afloat&&p.guide;},null,{timeout:15000});
  await page.waitForFunction(()=>rescueQA.read().passenger==='rabbit',null,{timeout:23000});
  await page.waitForFunction(()=>{const p=rescueQA.read();return !!p.arrived&&p.berth==='shore'&&!p.afloat;},null,{timeout:23000});
  const done=await read();assert.ok(!done.guide&&done.petSafe&&!done.petIsland&&!done.skiff);assert.deepEqual(errors,[]);
  console.log('PASS actual rescue tap and two auto-raft legs, interrupted/complete reload',width,height);await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
