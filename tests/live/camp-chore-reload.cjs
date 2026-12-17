/* Exercise interrupted transactions without modifying the live game or a player's save. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.origin,'http://127.0.0.1:'+url.port);
assert.equal(url.pathname+url.search,'/haigen.html');
const key='wandererV127PreviewSave';
const fixture={...base,daytime:0,gardenTier:1,vegetables:4,gardenSeeds:{},
  farmSharedGrid:true,gardenSlots:{turnips:[{ready:1,picked:0}]},
  wood:27,woodStorageTier:1,woodStored:73,campChoreNext:{store:'inca'}};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
   ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,fixture,origin})=>{
   if(location.origin===origin&&!sessionStorage.getItem('campChoresSeeded')){
    localStorage.setItem(key,JSON.stringify(fixture));
    sessionStorage.setItem('campChoresSeeded','1');
   }
  },{key,fixture,origin:url.origin});
  if(process.env.JSZIP_FILE){
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
    r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  }
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark),'instrument the actual canonical engine');
   await r.fulfill({response,body:body.replace(mark,`
    window.choreQA={
     garden(){state.autonomy=false;state.x=gardenPlot.x;state.y=gardenPlot.y+90;focusGameSiblingCamera(state);},
     check(){return {basket:vegetableBasket(),vegetables:state.vegetables,seed:state.gardenSeeds.turnips,crop:gardenSlot('turnips',0),
       carried:state.wood,stored:state.woodStored,claim:campChoreClaims.get('store')?.owner??null,
       turn:state.campChoreNext.store,entries:(state.campChoreJournal||[]).filter(e=>e.job==='store')};},
     runInca(distance){
      const a=incaActor,m=incaMind();state.autonomy=false;state.daytime=15;
      const options=Array.from({length:16},(_,i)=>({
       x:woodPlot.x+Math.sin(i*Math.PI/8)*distance,y:woodPlot.y+Math.cos(i*Math.PI/8)*distance
      }));
      const stand=options.find(p=>incaLand(p.x,p.y)&&!campDanger(p.x,p.y))||options[0];
      Object.assign(a,{...stand,ready:true,room:null,
       target:null,route:null,foodPause:0,choreRestUntil:0,storeTravel:0,storeRetry:0});
      Object.assign(m.needs,{health:100,energy:90,hunger:80});
      const checks={dist:dist(a,woodPlot),danger:campDanger(a.x,a.y),camp:campDanger(cottage.x,cottage.y),
       night:nightStrength(),eligible:campChoreEligible('store','inca',performance.now()),phase:chosenCampCompanion.phase};
      incaThink(16,a);
      m.needs.hunger=64; // don't let an extra frame complete an in-flight test chore
      return {...checks,thought:m.thought,claim:campChoreClaims.get('store')?.owner??null};
     }
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.choreQA,null,{timeout:45000});
  const state=()=>page.evaluate(()=>choreQA.check());
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});await ready();};
  const stageGarden=async()=>{
   await page.evaluate(()=>choreQA.garden());
   await page.locator('#interactBtn').tap();
   await page.getByRole('heading',{name:'Viking farm · Level 1'}).waitFor();
  };
  const pick=page.locator('[data-pick="turnips:0"]');
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await stageGarden();assert.equal(await pick.isEnabled(),true);
  await reload(); // close the game with a ripe crop still uncollected
  assert.equal((await state()).vegetables,4);
  await stageGarden();await pick.tap();
  const justPicked=await saved();
  assert.equal(justPicked.vegetables,4);
  assert.equal(justPicked.gardenBaskets.haigen,1);
  assert.equal(justPicked.gardenSeeds.turnips,1);
  assert.equal(justPicked.gardenSlots.turnips[0].ready,0);
  assert.ok(justPicked.gardenSlots.turnips[0].picked>0);
  if(process.env.CHORE_CAPTURE)await page.screenshot({path:process.env.CHORE_CAPTURE+'-harvest.png'});
  await reload();await stageGarden();
  assert.equal(await pick.isDisabled(),true,'the same ripe slot must remain spent');
  assert.equal((await state()).vegetables,4);
  assert.equal((await state()).basket,1);
  assert.equal((await state()).seed,1);
  await page.getByRole('button',{name:'Close panel'}).tap();
  const approach=await page.evaluate(()=>choreQA.runInca(230));
  let before=await state();
  assert.equal(approach.claim,'inca','an Inca timber job is in progress: '+JSON.stringify(approach));
  assert.deepEqual([before.carried,before.stored,before.entries.length],[27,73,0]);
  await reload();
  before=await state();
  assert.deepEqual([before.carried,before.stored,before.entries.length,before.claim],[27,73,0,null]);
  const drop=await page.evaluate(()=>choreQA.runInca(72));
  const after=await state();
  assert.deepEqual([after.carried,after.stored,after.entries.length,after.turn],[20,80,1,'haigen'],JSON.stringify(drop));
  assert.equal(after.entries[0].owner,'inca');
  assert.equal(after.entries[0].detail,7);
  const first=await saved();
  assert.deepEqual([first.wood,first.woodStored,first.campChoreNext.store],[20,80,'haigen']);
  await reload();
  await page.evaluate(()=>choreQA.runInca(72));
  const restored=await state();
  assert.deepEqual([restored.carried,restored.stored,restored.entries,restored.vegetables,restored.basket],[20,80,after.entries,4,1]);
  assert.deepEqual(errors,[]);
  console.log('PASS: ripe crop before and after touch harvest reload; one seed and one carried vegetable; Inca timber claim before reload and one conserved deposit afterward.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
