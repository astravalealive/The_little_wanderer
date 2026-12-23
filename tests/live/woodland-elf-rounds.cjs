'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async route=>{
   const r=await route.fetch(),s=await r.text(),k=' window.__v127Bridge={';
   assert.equal(s.split(k).length,2);
   await route.fulfill({response:r,body:s.replace(k,`
    const reloadedElfLedger=structuredClone(state.elfStumpLedger??null);
    window.elfRoundQA={
     ready:()=>elfResidents.every(e=>e.frames.length===4),
     init(){
      pageSuspended=true;state.daytime=434*180+25;state.autonomy=false;state.resting=false;state.weather.rain=0;
      Object.assign(state,{x:1540,y:1406});Object.assign(cam,{x:3601,y:2365});
      cameraDetached=true;cameraZoom=.83;cameraLastPanAt=performance.now();
      for(const e of elfResidents)e.wait=e.i*750;
      return this.read();
     },
     run(n,phase){
      if(phase!==undefined)state.daytime=434*180+phase;
      const moved=[0,0,0,0];let max=0,bad=0;
      const footprint=[];
      for(let j=0;j<n;j++){
       const before=elfResidents.map(e=>[e.room,e.x,e.y]);
       time+=50;state.residentClock+=50; /* mirror the real unpaused resident clock */ updatePeacefulElves(50);
       for(const e of elfResidents)if(e.room==='woods'){
        if(!autoStand(e.x,e.y))bad++;
        if(before[e.i][0]==='woods'){
         const d=Math.hypot(e.x-before[e.i][1],e.y-before[e.i][2]);moved[e.i]+=d;max=Math.max(max,d);
        }
       }
       const host=elfResidents[3];
       if(host.chatFor>0&&footprint.length===0)footprint.push([host.name,host.partner.name,Math.hypot(host.x-host.partner.x,host.y-host.partner.y),!!host.shared]);
      }
      return {...this.read(),moved,max,bad,footprint};
     },
     read(){
      return {elves:elfResidents.map(e=>({name:e.name,x:e.x,y:e.y,room:e.room,role:e.profile?.role,
       worked:e.worked,satchel:e.satchel,activity:e.activity,shared:e.shared,checked:e.checked,chat:e.chatFor})),
       ledger:structuredClone(state.elfStumpLedger??null),berries:state.berries};
     },
     pose(){draw();},
     nearTrade(){
      const target=elfResidents.find(e=>e.activity==='collecting seeds'&&e.room==='woods');
      if(!target)return null;
      const q=[[0,50],[0,-50],[50,0],[-50,0]].map(([x,y])=>({x:target.x+x,y:target.y+y})).find(p=>autoStand(p.x,p.y));
      if(!q)return null;
      Object.assign(state,q);state.berries=9;controlledSibling='haigen';state.autonomy=false;state.resting=false;
      focusGameSiblingCamera(state);return target.name;
     },
     tradeSeed(crop){return state.gardenSeeds[crop];},
     saved(){return reloadedElfLedger;}
    };
   `+k)});});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.elfRoundQA?.ready(),null,{timeout:65000,polling:160});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await page.evaluate(()=>elfRoundQA.init());
  const morning=await page.evaluate(()=>elfRoundQA.run(1900));
  assert.equal(morning.bad,0);assert.ok(morning.max<8);assert.ok(morning.moved.every(x=>x>75),JSON.stringify(morning));
  assert.ok(morning.elves.every(e=>e.worked>=2&&e.checked.length>=2),JSON.stringify(morning));
  assert.equal(new Set(morning.elves.map(e=>e.role)).size,4);
  assert.ok(morning.footprint.some(q=>q[2]<=116&&q[3]),JSON.stringify(morning));
  assert.equal(morning.ledger,null,'seeds are not deposited remotely');
  await page.evaluate(()=>elfRoundQA.pose());
  if(process.env.ELF_QA_OUT)await page.screenshot({path:process.env.ELF_QA_OUT+'/morning-'+width+'.png'});
  let name;
  for(let j=0;j<40&&!name;j++){
   name=await page.evaluate(()=>elfRoundQA.nearTrade());
   if(!name)await page.evaluate(()=>elfRoundQA.run(25));
  }
  assert.ok(name,'an actual nearby patch worker is available');
  await page.evaluate(()=>elfRoundQA.pose());
  await page.locator('#interactBtn').tap();
  const modal=page.locator('#modalBody');await modal.getByRole('heading',{name:'Woodland elf · Seed exchange'}).waitFor();
  assert.match(await modal.innerText(),/Trail scout|Seed gatherer|Grove keeper|Patch finder/);
  const button=modal.locator('[data-elfseed]').first(),crop=await button.getAttribute('data-elfseed');
  const seedsBefore=await page.evaluate(c=>elfRoundQA.tradeSeed(c),crop);
  await page.evaluate(()=>elfRoundQA.run(220)); // keep an actual nearby shop open longer than a work pause
  assert.equal(await button.isEnabled(),true);
  await button.tap();
  assert.equal(await page.evaluate(c=>elfRoundQA.tradeSeed(c),crop),seedsBefore+1);
  assert.equal((await page.evaluate(()=>elfRoundQA.read())).berries,6);
  await page.locator('#closeBtn').tap();
  const dusk=await page.evaluate(()=>elfRoundQA.run(2000,90));
  assert.ok(dusk.elves.every(e=>e.room==='stump'),JSON.stringify(dusk));
  assert.ok(Object.keys(dusk.ledger?.bundles??{}).length===4,JSON.stringify(dusk));
  assert.ok(Object.values(dusk.ledger.bundles).every(x=>x>0&&x<=6));
  assert.equal(dusk.berries,6);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await page.evaluate(()=>elfRoundQA.saved()),dusk.ledger);
  assert.deepEqual(errors,[]);
  console.log('Real forest round, distinct jobs, local report, nearby trade (one debit), dry return and saved deliveries',width,height,JSON.stringify({morning,dusk}));
  await page.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
