'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8796/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=process.env.CANDIDATE_JS?fs.readFileSync(process.env.CANDIDATE_JS,'utf8'):await response.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response,body:s.replace(marker,`
    window.wreckPreviewQA={
     frame(){const p=landingSite();cam.x=p.x;cam.y=p.y+40;cameraDetached=true;chartSurvey=true;state.autonomy=false;},
     roof(){const p=landingSite(),e=gameCanvas.getBoundingClientRect(),z=worldZoom();return [e.left+(W/2+(p.x-cam.x)*z)*e.width/W,e.top+(H/2+(p.y-cam.y)*z)*e.height/H];},
     read(){const p=landingSite();return {art:landingFacade(p)===landingHall?'hall':'wreck',preview:landingFacadePreview,repair:longshipStage(p),restored:p.restored,wood:state.wood,stone:state.stone,save:JSON.stringify(p)};},
     stairs(who='haigen'){
      const p=landingSite();controlledSibling=who;campDoorReadyAt=0;
      Object.assign(state,{x:p.x,y:p.y+253,autonomy:false});
      // Keep an overlapping Inca invitation in Haigen's fixture.
      Object.assign(incaActor,{x:p.x-11,y:p.y+253,ready:true,room:null,doorWait:0});tickInca=()=>{};
      if(who==='haigen'&&!incaNearbyInvite())throw Error('Fixture does not overlap the Inca invitation');
      focusGameSiblingCamera(who==='inca'?incaActor:state);
      const e=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return [e.left+(W/2+(p.x-11-cam.x)*z)*e.width/W,e.top+(H/2+(p.y+173-cam.y)*z)*e.height/H];
     },
     room(){const v=campDoorRoom;return {kind:v?.kind||null,preview:v?.preview===true,who:v?.who||null,
      y:v?.y??null,painted:!!incaStudioFrame?.w,saved:state.campDoorVisit??null,atelier:JSON.stringify(atelier)};},
     normalRoom(){return campDoorRoom?.kind==='ship'&&!!shipHearth(landingSite())&&!landingSite().restored;},
     persist(){return writeGameSave(true);}
    };
   `+marker)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.wreckPreviewQA,null,{timeout:45000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();await page.evaluate(()=>wreckPreviewQA.frame());
  const control=async()=>{await page.locator('#v127Gear').tap();const more=page.locator('.v127-advanced');if(!await more.evaluate(e=>e.open))await more.locator('summary').tap();await page.getByRole('button',{name:'Developer testing'}).tap();};await control();await page.getByRole('button',{name:'Building previews'}).tap();
  const prev=await page.evaluate(()=>wreckPreviewQA.read());
  await page.getByRole('button',{name:'Repaired Hall'}).tap();
  await page.waitForFunction(()=>wreckPreviewQA.read().art==='hall');
  const after=await page.evaluate(()=>wreckPreviewQA.read());
  assert.deepEqual({...after,art:'wreck',preview:null},prev);
  const roof=()=>page.evaluate(()=>wreckPreviewQA.roof());
  const [x,y]=await roof();assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'game');
  await page.touchscreen.tap(x,y);
  await page.getByRole('button',{name:'Wreck exterior'}).tap();
  assert.equal(await page.evaluate(()=>wreckPreviewQA.read().art),'wreck');
  await page.touchscreen.tap(x,y);
  await page.getByRole('button',{name:'Exit preview mode'}).tap();
  assert.equal(await page.evaluate(()=>wreckPreviewQA.read().preview),null);
  await control();await page.getByRole('button',{name:'Building previews'}).tap();await page.getByRole('button',{name:'Repaired Hall'}).tap();
  assert.equal(await page.evaluate(()=>wreckPreviewQA.persist()),true);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await page.evaluate(()=>wreckPreviewQA.read()),prev);
  await control();await page.getByRole('button',{name:'Building previews'}).tap();await page.getByRole('button',{name:'Repaired Hall'}).tap();
  await page.waitForFunction(()=>wreckPreviewQA.read().art==='hall');
  const enter=async who=>{
   const step=await page.evaluate(w=>wreckPreviewQA.stairs(w),who);
   assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,step),'game');
   await page.touchscreen.tap(...step);
  };
  const previous=await page.evaluate(()=>wreckPreviewQA.room());
  await enter('haigen');
  await page.waitForFunction(()=>{const q=wreckPreviewQA.room();return q.kind==='hall'&&q.preview&&q.painted;},null,{timeout:10000});
  assert.equal((await page.evaluate(()=>wreckPreviewQA.room())).who,'haigen');
  if(process.env.WRECK_PREVIEW_EVIDENCE)await page.screenshot({path:process.env.WRECK_PREVIEW_EVIDENCE+'/hall-preview-'+width+'.png'});
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(()=>wreckPreviewQA.room().y<.76,null,{timeout:5000});
  await page.keyboard.up('ArrowUp');
  await page.locator('#interactBtn').tap();
  await page.waitForFunction(()=>document.getElementById('toast').textContent.includes('Appearance preview only'));
  assert.deepEqual(await page.evaluate(()=>wreckPreviewQA.read()),after);
  const checked=await page.evaluate(()=>wreckPreviewQA.room());
  assert.equal(checked.saved,null);assert.equal(checked.atelier,previous.atelier);
  await page.keyboard.down('ArrowDown');
  await page.waitForFunction(()=>{const q=wreckPreviewQA.room();return !q.kind||q.y>.80;},null,{timeout:5000});
  await page.keyboard.up('ArrowDown');
  if((await page.evaluate(()=>wreckPreviewQA.room())).kind)await page.locator('#interactBtn').tap();
  await page.waitForFunction(()=>!wreckPreviewQA.room().kind);
  await enter('inca');
  await page.waitForFunction(()=>{const q=wreckPreviewQA.room();return q.kind==='hall'&&q.preview&&q.who==='inca';},null,{timeout:10000});
  assert.equal(await page.evaluate(()=>wreckPreviewQA.persist()),true);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await page.evaluate(()=>wreckPreviewQA.room())).kind,null);
  assert.deepEqual(await page.evaluate(()=>wreckPreviewQA.read()),prev);
  await enter('haigen');
  await page.waitForFunction(()=>wreckPreviewQA.normalRoom(),null,{timeout:10000});
  assert.deepEqual(errors,[]);
  console.log('PASS real roof taps and both siblings’ walk-in Hall preview; earned wreck, artwork, repairs and supplies unchanged',width,height);
  await page.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
