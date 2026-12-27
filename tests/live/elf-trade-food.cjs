'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8774/haigen.html');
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
    const reloadedElfLedger=structuredClone(state.elfStumpLedger??null),loadedFood=structuredClone(state.elfTradeFood||{});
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
     ageStock(){state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const k of auxPantryKeys)delete auxPantryRuntime[k];state.elfTradeFood={};syncPantryStock();return this.advance(3);},
     advance(days){pageSuspended=true;for(let i=0;i<days*pantryEcology.DAY/100;i++)tickPantryEcology(100);return {berries:state.berries,age:pantryEcology.status(syncPantryStock(),'berries')};},
     seller(){return activeElfExchange?.name;},
     bag(name){const a=auxPantry('elfFood-'+name);return {player:state.berries,stock:structuredClone(state.elfTradeFood),age:a?pantryEcology.status(a.book,'berries'):null,rows:a?structuredClone(a.book.bins.berries):null,needs:structuredClone(residentBook.actors['elf-'+name].needs),memory:structuredClone(residentBook.actors['elf-'+name].memory)};},
     snack(name){const e=elfResidents.find(a=>a.name===name),m=residentBook.actors['elf-'+name];m.needs.food=28;const before=this.bag(name);for(let i=0;i<25&&state.elfTradeFood[name].berries===3;i++){time+=50;state.residentClock+=50;updatePeacefulElves(50);}return {before,after:this.bag(name),outside:e.room==='woods',dry:autoStand(e.x,e.y),reason:e.reason};},
     savedFood(){pageSuspended=true;return loadedFood;},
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
  const aged=await page.evaluate(()=>elfRoundQA.ageStock());assert.equal(aged.berries,9);assert.equal(aged.age.oldest,3);
  await page.evaluate(()=>elfRoundQA.pose());
  await page.locator('#interactBtn').tap();
  const modal=page.locator('#modalBody');await modal.getByRole('heading',{name:'Woodland elf · Seed exchange'}).waitFor();
  const seller=await page.evaluate(()=>elfRoundQA.seller());assert.ok(seller);
  assert.match(await modal.innerText(),/Elf’s carried berries: 0 \/ 12/);
  const button=modal.locator('[data-elfseed]').first(),crop=await button.getAttribute('data-elfseed'),before=await page.evaluate(c=>elfRoundQA.tradeSeed(c),crop);
  assert.equal(await button.isEnabled(),true);await button.tap();
  assert.equal(await page.evaluate(c=>elfRoundQA.tradeSeed(c),crop),before+1);
  const paid=await page.evaluate(n=>elfRoundQA.bag(n),seller);assert.equal(paid.player,6);assert.equal(paid.stock[seller].berries,3);assert.equal(paid.age.oldest,3);assert.equal(Object.values(paid.stock).reduce((a,b)=>a+b.berries,0),3);
  await page.locator('#closeBtn').tap();
  const ate=await page.evaluate(n=>elfRoundQA.snack(n),seller);console.log('TRADE FOOD',width,JSON.stringify({seller,ate}));assert.ok(ate.outside&&ate.dry&&ate.after.needs.food>58&&ate.after.stock[seller].berries===1&&ate.after.player===6&&ate.after.memory.some(m=>m.tag==='tradeFoodEaten'&&m.author==='elf-'+seller&&m.via==='firsthand'));
  assert.equal(ate.after.age.oldest,3);const saved=ate.after.stock;
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await page.evaluate(()=>elfRoundQA.savedFood()),saved);
  const restored=await page.evaluate(n=>elfRoundQA.bag(n),seller);assert.equal(restored.stock[seller].berries,1);assert.equal(restored.age.oldest,3);
  await page.evaluate(()=>elfRoundQA.advance(1));const lost=await page.evaluate(n=>elfRoundQA.bag(n),seller);assert.equal(lost.stock[seller].berries,0);assert.equal(lost.player,4);
  assert.deepEqual(errors,[]);
  console.log('PASS actual elf seed trade credits dated berries, physical actor eats finite stock, remaining old berry spoils after reload',width,height);
  await page.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
