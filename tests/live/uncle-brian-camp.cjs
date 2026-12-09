'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(body.split(mark).length,2);
   await r.fulfill({response,body:body.replace(mark,`
    let restoredBrianAtBoot=state.uncleBrian?{...state.uncleBrian}:null;
    window.brianQA={
     get(){const a=brianActor;
      return {x:a.x,y:a.y,dir:a.dir,moving:a.moving,steps:a.steps,ready:a.ready,clear:brianStand(a.x,a.y),
       atlas:brianAtlas?.naturalHeight||0,held:restoredBrianAtBoot,saved:state.uncleBrian};
     },
     run(){let walk=0,stops=0,prior={...brianActor};const dirs=new Set();
      for(let i=0;i<1000;i++){
       tickBrian(50);const a=brianActor,move=dist(a,prior);
       if(move>4.26||!brianStand(a.x,a.y))throw Error('Brian left the dry route or jumped');
       if(move>.1){walk+=move;dirs.add(a.dir);}else if(prior.moving&&!a.moving)stops++;
       prior={...a};
      }
      pageSuspended=true;save();return {walk,stops,dirs:[...dirs],saved:{...state.uncleBrian}};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.brianQA?.get().atlas===624,null,{timeout:65000});
  await ready();
  await page.waitForFunction(()=>brianQA.get().steps>6&&brianQA.get().moving,null,{timeout:26000});
  const view=await page.evaluate(()=>brianQA.get());assert.ok(view.clear&&view.ready);
  if(process.env.BRIAN_QA_OUT)await page.screenshot({path:process.env.BRIAN_QA_OUT+'/'+width+'.png'});
  const driven=await page.evaluate(()=>brianQA.run());
  assert.ok(driven.walk>310&&driven.dirs.length>=3,JSON.stringify(driven));
  const disk=await page.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')).uncleBrian);
  assert.deepEqual(disk,driven.saved);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await page.evaluate(()=>brianQA.get().held),disk);
  assert.deepEqual(errors,[]);
  console.log('PASS Brian actually walks through camp, alternates directions, stays on safe ground, and reloads one identity',width,height,driven);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
