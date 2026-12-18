'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');

const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','test instrumentation is local only');
assert.equal(url.pathname+url.search,'/haigen.html','open the unflagged canonical game');
const key='wandererV127PreviewSave';

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(45000);
  const errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   route=>route.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v[0-9]+\.js\?/,async route=>{
   const response=await route.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark),'engine hook moved');
   await route.fulfill({response,body:body.replace(mark,`
    // Position and supply setup only. All construction and opening use real touch controls.
    window.firstCampQA={
     read:()=>({garden:state.gardenTier,coop:state.coopTier,flock:state.henCount,visibleHens:chickens.length,
      stock:[state.wood,state.stone,state.twigs],vegetables:state.vegetables,berries:state.berries,store:foodStore.ready}),
     supply(wood,stone,twigs){Object.assign(state,{wood,stone,twigs})},
     near(which){
      const p={garden:gardenPlot,coop:coopPlot,store:foodStore}[which];
      state.autonomy=false;
      state.x=p.x;state.y=p.y+50;cam.x=p.x;cam.y=p.y+50;
     },
     incaAtCoop(){
      controlledSibling='inca';state.autonomy=false;
      Object.assign(incaActor,{x:coopPlot.x,y:coopPlot.y+45,ready:true,room:null,napping:false});
      Object.assign(cam,incaActor);cameraReleaseAt=Infinity;
     },
     point(which='garden'){
      const bounds=gameCanvas.getBoundingClientRect(),z=worldZoom();
      const p=which==='coop'?{x:coopPlot.x,y:coopPlot.y-34}:gardenPlot;
      return {x:bounds.left+(W/2+(p.x-cam.x)*z)*bounds.width/W,
       y:bounds.top+(H/2+(p.y-cam.y)*z)*bounds.height/H};
     },
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.firstCampQA?.read().store,
   null,{timeout:45000});
  const read=()=>page.evaluate(()=>firstCampQA.read());
  const near=which=>page.evaluate(which=>firstCampQA.near(which),which);
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const collect=page.locator('#interactBtn');
  const close=()=>page.locator('#closeBtn').tap();
  const heading=text=>page.locator('#overlay').getByRole('heading',{name:text,exact:true});
  const gardenTap=async()=>{
   const {x,y}=await page.evaluate(()=>firstCampQA.point());
   await page.touchscreen.tap(x,y);
   await heading('Kitchen Garden').waitFor({timeout:2200});
  };

  assert.deepEqual((await page.context().storageState()).origins,[]);
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await ready();
  let init=await read();
  assert.equal(init.garden||0,0);
  assert.equal(init.coop||0,0);
  assert.equal(init.visibleHens,0);

  const gear=page.getByRole('button',{name:'Adventure menu'});
  await gear.tap();
  await page.getByText('Extra settings',{exact:false}).tap();
  await page.getByRole('button',{name:'Controls & Help'}).tap();
  await heading("🌲 Welcome to Haigen's World").waitFor({timeout:3500});
  const help=await page.locator('#modalBody').innerText();
  for(const clue of ['Xbox X','press Space','Use tool','Xbox RT','fallen timber','Let Haigen play','Take control','Inca'])
   assert.ok(help.includes(clue),'starter help missing: '+clue);
  assert.doesNotMatch(help,/Version 0\.4|tap Interact|then chop trees/);
  await close();
  await gear.tap();
  await page.locator('#v127Settings [data-action="storyBtn"]').tap();
  const guide=await page.locator('#modalBody').innerText();
  for(const clue of ['Kitchen Garden','woodland elves','Camp Food Store','no separate deposit'])
   assert.ok(guide.includes(clue),'quest guide missing: '+clue);
  assert.doesNotMatch(guide,/Three build patches/);
  await close();
  await near('store');await collect.tap();
  await heading('Camp food store').waitFor({timeout:2200});
  assert.equal(await heading('Camp food store').count(),1);
  assert.equal(await page.locator('#overlay .item').filter({hasText:'Vegetables'}).locator('strong').textContent(),String(init.vegetables));
  await close();

  await near('garden');await collect.tap();
  await heading('Kitchen Garden').waitFor({timeout:2200});
  await page.evaluate(()=>firstCampQA.supply(5,2,3));
  await page.getByRole('button',{name:/^Build kitchen garden/}).tap();
  assert.equal((await read()).garden||0,0,'insufficient materials must not build a garden');
  assert.deepEqual((await read()).stock,[5,2,3],'failed build must not spend materials');
  await close();
  await gardenTap();
  await page.evaluate(()=>firstCampQA.supply(12,5,5));
  await page.getByRole('button',{name:/^Build kitchen garden/}).tap();
  assert.deepEqual((await read()).stock,[6,3,2]);
  assert.equal((await read()).garden,1);
  assert.match(await page.locator('#modalBody').innerText(),/Trade for seeds to plant a bed/);
  assert.equal(await page.getByRole('button',{name:/^Build kitchen garden/}).count(),0);
  await close();

  await near('coop');await collect.tap();
  await heading('Chicken Coop').waitFor({timeout:2200});
  await page.getByRole('button',{name:/^Build coop/}).tap();
  const first=await read();
  assert.equal(first.coop,1);
  assert.equal(first.flock,2);
  assert.equal(first.visibleHens,2);
  assert.deepEqual(first.stock,[0,0,0]);
  assert.equal(await page.getByRole('button',{name:/^Build coop/}).count(),0);
  const disk=await saved();
  assert.equal(disk.coopTier,1);
  assert.equal(disk.gardenTier,1);
  await close();

  await page.reload({waitUntil:'domcontentloaded'});
  await ready();
  assert.deepEqual(await read(),first,'progress and stocked supplies survive a real reload');
  await near('garden');await collect.tap();
  await heading('Viking farm · Level 1').waitFor({timeout:2200});await close();
  await near('store');await collect.tap();
  await heading('Camp food store').waitFor({timeout:2200});
  assert.equal(await page.locator('#overlay .item').filter({hasText:'Berries'}).locator('strong').textContent(),String(first.berries));
  assert.equal((await read()).berries,first.berries,'viewing food stock must not deposit or duplicate it');
  await close();
  await page.evaluate(()=>{firstCampQA.supply(9,4,2);firstCampQA.incaAtCoop();});
  const coop=await page.evaluate(()=>firstCampQA.point('coop'));
  await page.touchscreen.tap(coop.x,coop.y);
  await heading('Chicken Coop').waitFor({timeout:2200});
  assert.deepEqual((await read()).stock,[9,4,2],'opening an upgrade menu spends nothing');
  await page.getByRole('button',{name:/^Upgrade coop · 9 wood, 4 stone/}).tap();
  assert.equal((await read()).coop,2);
  assert.deepEqual((await read()).stock,[0,0,2],'Inca can select the real upgrade once from shared stock');
  assert.equal((await saved()).coopTier,2);
  assert.deepEqual(errors,[]);
  console.log('PASS first camp: garden by plot tap and Collect, exact costs, two hens, one shared food store, reload.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
