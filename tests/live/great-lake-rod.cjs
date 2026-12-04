'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const result=await r.fetch(),body=await result.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response:result,body:body.replace(mark,`
    window.rodQA={
     move(where){
      const whereAt=where==='lake'?lakeEdgePoint(.55,1.045):lakeWildlifeAPI.riverPoint(mountainRiverPoints,5,-1.23);
      Object.assign(state,whereAt,{autonomy:false,resting:false,fishingRod:true,equipped:'rod'});state.tools.rod=true;
      cameraDetached=true;cam.x=state.x;cam.y=state.y;look.x=look.y=0;
      return fishingSpot(state.x,state.y);
     },
     read(){
      return draw.lakeFishSchools?{live:lakeWildlifeAPI.totalFish(draw.lakeFishSchools),fish:state.fish,rod:state.fishLifecycle.rodFish,
       water:state.rodCast?.water??null,toast:$('toast').textContent,floor:lakeWildlifeAPI.fishLimits.rodReserve}:null;
     },
     ready(){state.biteAt=Date.now()-1;},
     closeLake(){
      let n=lakeWildlifeAPI.fishLimits.rodReserve;
      for(const school of draw.lakeFishSchools){school.fish.length=Math.min(n,school.fish.length);n-=school.fish.length;}
     },
     survival(){
      state.fish=0;state.food=0;state.fishRoast=null;state.hunger=60;state.playerInstruction=null;
      fishingShore=null;fishingSearchAt=Date.now()+9000;
      const chosen=survivalFishing(40);
      return {chosen,water:state.rodCast?.water??null};
     },
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rodQA?.read(),null,{timeout:45000});
  await ready();
  const tap=()=>page.locator('#useBtn').tap();
  const read=()=>page.evaluate(()=>rodQA.read());
  assert.equal((await page.evaluate(()=>rodQA.move('lake'))).water,'lake');
  const start=await read();await tap();
  assert.equal((await read()).water,'lake');
  await page.evaluate(()=>rodQA.ready());await tap();const take=await read();
  assert.ok(take.fish-start.fish>=1&&take.fish-start.fish<=2,JSON.stringify(take));
  assert.equal(start.live-take.live,take.fish-start.fish,'exactly the landed number leaves the lake');
  assert.equal(take.rod-start.rod,take.fish-start.fish,'census counts real fish, not casts');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const loaded=await read();assert.deepEqual([loaded.live,loaded.fish,loaded.rod],[take.live,take.fish,take.rod]);
  // A baited line does not travel with Haigen to another water body.
  assert.equal((await page.evaluate(()=>rodQA.move('lake'))).water,'lake');await tap();
  await page.evaluate(()=>rodQA.ready());
  assert.equal((await page.evaluate(()=>rodQA.move('river'))).water,'mountain-river');await tap();
  let river=await read();assert.equal(river.water,'mountain-river');
  assert.equal(river.fish,loaded.fish,'no teleporting a bite across bodies of water');
  await page.evaluate(()=>rodQA.ready());await tap();river=await read();
  assert.ok(river.fish>loaded.fish);
  assert.equal(river.rod,loaded.rod,'river catch does not change lake census');
  assert.equal(river.live,loaded.live,'river catch does not change lake population');
  await page.evaluate(()=>{rodQA.move('lake');rodQA.closeLake()});
  await tap();
  const low=await read();assert.equal(low.live,low.floor);assert.equal(low.water,null);
  assert.match(low.toast,/time to breed/);
  assert.deepEqual(await page.evaluate(()=>rodQA.survival()),{chosen:false,water:null},'survival may seek other food instead of casting depleted stock');
  assert.deepEqual(errors,[]);
  console.log('PASS: actual lake rod debit, saved count, moving cast isolation, separate mountain river and nursery floor.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
