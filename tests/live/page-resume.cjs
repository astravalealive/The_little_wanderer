/* Local-only browser regression for page visibility and cached-page restoration. */
'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const page=await context.newPage(),errors=[],bad=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&message.text().includes('Haigen world rendering error'))errors.push(message.text());});
  page.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>window.holdGameFrame&&fn.name==='frame'?0:raf(fn);
   window.testPad={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
   navigator.getGamepads=()=>[window.testPad];
  });
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),js=await response.text(),marker=' window.__v127Bridge={';
   assert.ok(js.includes(marker));
   await r.fulfill({response,body:js.replace(marker,`
    let resumeCollects=0,resumeSwings=0,t=0;
    interact=()=>{resumeCollects++;};
    useTool=()=>{resumeSwings++;};
    window.resumeQA={
      reset(){window.holdGameFrame=true;state.autonomy=false;state.resting=false;idleTime=0;t=performance.now();last=t;},
      snap(){return {time,day:state.daytime,axis:joy.x,keys:Object.keys(keys),held:joyPointer!==null,drag:cameraTouches.size,
       blocked:padNeedsNeutral,menu:menuOpen(),collects:resumeCollects,swings:resumeSwings,worldError:lastWorldError};},
      visibility(hidden){Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});document.dispatchEvent(new Event('visibilitychange'));},
      transition(hide){window.dispatchEvent(new PageTransitionEvent(hide?'pagehide':'pageshow',{persisted:true}));},
      frame(elapsed){t+=elapsed;frame(t);return this.snap();},
    };
   `+marker)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.resumeQA&&window.__v127UIReady);
  await page.evaluate(()=>resumeQA.reset());
  const CDP=await context.newCDPSession(page);
  const stick=await page.locator('#joy').boundingBox();
  assert.ok(stick);
  await CDP.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width*.8,y:stick.y+stick.height*.5,id:1}]});
  await page.keyboard.down('ArrowLeft');
  const before=await page.evaluate(()=>resumeQA.snap());
  assert.equal(before.held,true);assert.ok(before.axis>.1);assert.deepEqual(before.keys,['ArrowLeft']);
  const hiding=await page.evaluate(()=>{
   resumeQA.visibility(true);
   Object.assign(testPad.buttons[7],{value:.85});testPad.buttons[2].pressed=true;testPad.buttons[9].pressed=true;testPad.axes[0]=.75;
   return resumeQA.frame(30000);
  });
  assert.equal(hiding.time,before.time);assert.equal(hiding.day,before.day);
  assert.equal(hiding.held,false);assert.equal(hiding.axis,0);assert.deepEqual(hiding.keys,[]);
  await CDP.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  await page.keyboard.up('ArrowLeft');
  const resumed=await page.evaluate(()=>{resumeQA.visibility(false);return resumeQA.frame(30000)});
  assert.equal(resumed.time,before.time);assert.equal(resumed.day,before.day);assert.equal(resumed.blocked,true);assert.equal(resumed.menu,false);
  assert.equal(resumed.collects,0);assert.equal(resumed.swings,0);
  const later=await page.evaluate(()=>resumeQA.frame(16));
  assert.equal(later.time,resumed.time+16);assert.equal(later.blocked,true);
  const fresh=await page.evaluate(()=>{
   testPad.buttons[7].value=0;testPad.buttons[2].pressed=false;testPad.buttons[9].pressed=false;testPad.axes[0]=0;
   resumeQA.frame(16);testPad.buttons[2].pressed=true;testPad.buttons[7].value=.85;
   return resumeQA.frame(16);
  });
  assert.equal(fresh.blocked,false);assert.equal(fresh.collects,1);assert.equal(fresh.swings,1);
  const cached=await page.evaluate(()=>{
   resumeQA.transition(true);
   const asleep=resumeQA.frame(30000);
   resumeQA.transition(false);
   return {asleep,wake:resumeQA.frame(30000)};
  });
  assert.equal(cached.asleep.time,fresh.time);assert.equal(cached.wake.time,fresh.time);
  assert.equal(cached.wake.blocked,true);assert.equal(cached.wake.collects,1);assert.equal(cached.wake.swings,1);
  const newTouch=await page.locator('#joy').boundingBox();
  await CDP.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:newTouch.x+newTouch.width*.8,y:newTouch.y+newTouch.height*.5,id:2}]});
  assert.equal(await page.evaluate(()=>resumeQA.snap().held),true);
  await CDP.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.equal(await page.evaluate(()=>resumeQA.snap().held),false);
  assert.equal(await page.evaluate(()=>resumeQA.snap().worldError),'');
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  if(process.env.RESUME_SCREENSHOT)await page.screenshot({path:process.env.RESUME_SCREENSHOT});
  console.log('PASS: hidden/cached page pauses elapsed time, clears touch and keyboard, blocks held pad until neutral, and accepts fresh input.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
