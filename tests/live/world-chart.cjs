'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8769/haigen.html';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:393,height:740},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  page.setDefaultNavigationTimeout(90000);
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/(haigen-engine-v588|ember-playtest-engine)\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.chartQA={
     read:()=>({cam:{...cam},actor:{x:chartActor().x,y:chartActor().y},name:controlledSibling,other:{x:incaActor.x,y:incaActor.y},detached:cameraDetached,survey:chartSurvey,zoom:cameraZoom,min:WORLD_MIN,span:WORLD_SPAN}),
     stage:()=>{state.autonomy=false;state.resting=false;state.x=cam.x=1500;state.y=cam.y=1500;incaActor.ready=true;incaActor.x=1730;incaActor.y=1540;idleTime=0;}
    };
   `+mark)});
  });
  await page.addInitScript(()=>{
   const pad={index:0,id:'Hybrid fixture',connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   navigator.getGamepads=()=>pad.connected?[pad]:[];window.hybridPad=pad;
  });
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text())});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.chartQA,undefined,{timeout:90000});
  const read=()=>page.evaluate(()=>chartQA.read());
  await page.evaluate(()=>chartQA.stage());
  const initial=await read();
  const mini=page.getByRole('button',{name:'Open world map'});
  const map=page.locator('#worldMap');
  await page.getByRole('button',{name:'Zoom minimap in'}).tap();
  assert.equal(await map.isVisible(),false);
  await mini.tap();
  assert.equal(await map.isVisible(),true);
  assert.equal(await page.locator('#mapBringHaigen').count(),0);
  for(const viewport of [{width:393,height:740},{width:844,height:390},{width:1024,height:768}]){
   await page.setViewportSize(viewport);
   const r=await map.boundingBox(),close=await page.locator('#closeBtn').boundingBox();
   assert.ok(r.width>=Math.min(viewport.width,viewport.height)*.70,JSON.stringify({viewport,r}));
   assert.ok(r.y>=0&&r.y+r.height<=viewport.height&&close.y>=0&&close.y+close.height<=viewport.height);
   if(process.env.CHART_CAPTURE)await page.screenshot({path:`${process.env.CHART_CAPTURE}-${viewport.width}.png`});
  }
  const r=await map.boundingBox();
  await page.mouse.move(r.x+r.width*.25,r.y+r.height*.3);
  await page.mouse.down();await page.mouse.move(r.x+r.width*.4,r.y+r.height*.3,{steps:5});await page.mouse.up();
  assert.equal(await map.isVisible(),true,'Dragging must not choose a destination.');
  const fraction={x:.69,y:.39};
  await page.touchscreen.tap(r.x+r.width*fraction.x,r.y+r.height*fraction.y);
  assert.equal(await map.isVisible(),false);
  const selected=await read();
  assert.deepEqual(selected.actor,initial.actor);
  assert.equal(selected.detached,true);assert.equal(selected.survey,true);assert.ok(selected.zoom>=1.20);
  assert.ok(Math.abs(selected.cam.x-(selected.min+selected.span*fraction.x))<45,JSON.stringify(selected));
  assert.ok(Math.abs(selected.cam.y-(selected.min+selected.span*fraction.y))<45,JSON.stringify(selected));
  if(process.env.CHART_CAPTURE)await page.screenshot({path:process.env.CHART_CAPTURE+'-destination.png'});
  await mini.tap();await page.getByRole('button',{name:'Back to Haigen'}).tap();
  assert.equal((await read()).detached,false);assert.deepEqual((await read()).actor,initial.actor);
  await page.getByRole('button',{name:'Control Inca'}).tap();
  await page.waitForFunction(()=>chartQA.read().name==='inca');
  const inca=await read();
  await mini.tap();await page.locator('#mapEmberView').tap();
  assert.equal((await read()).cam.x,7285);
  assert.deepEqual((await read()).actor,inca.actor);
  await mini.tap();await page.getByRole('button',{name:'Back to Inca'}).tap();
  assert.equal((await read()).detached,false);
  await page.keyboard.press('m');assert.equal(await map.isVisible(),true);
  assert.equal(await page.locator('#chartPadHelp').isVisible(),false);
  await page.keyboard.press('m');assert.equal(await map.isVisible(),false);
  // Pair a pad on a touch device. Zoom, then touch a known chart coordinate;
  // the scaled Canvas must project to the same world point as on overview.
  await page.evaluate(()=>{hybridPad.connected=true;window.dispatchEvent(new Event('gamepadconnected'));});
  await mini.tap();
  await page.locator('#chartPadHelp').waitFor({state:'visible'});
  await page.waitForTimeout(230);
  await page.evaluate(()=>{hybridPad.axes[3]=-1;});
  await page.waitForFunction(()=>{const t=getComputedStyle(document.getElementById('worldMap')).transform;return t!=='none'&&new DOMMatrix(t).a===2.5;});
  await page.evaluate(()=>{hybridPad.axes[3]=0;});
  const clip=await page.locator('.chart-map-frame').boundingBox(),zoomBox=await map.boundingBox();
  const target={x:clip.x+clip.width*.64,y:clip.y+clip.height*.37};
  const projected={x:inca.min+(target.x-zoomBox.x)/zoomBox.width*inca.span,
   y:inca.min+(target.y-zoomBox.y)/zoomBox.height*inca.span};
  await page.touchscreen.tap(target.x,target.y);
  assert.equal(await map.isVisible(),false);
  const hybrid=await read();
  assert.deepEqual(hybrid.actor,inca.actor);
  assert.equal(hybrid.survey,true);
  assert.ok(Math.hypot(hybrid.cam.x-projected.x,hybrid.cam.y-projected.y)<45,JSON.stringify({hybrid,projected}));
  assert.deepEqual(errors,[]);
  console.log('PASS: minimap tap, readable map at three viewports, drag ignored, location touch zoom/focus without teleporting, Haigen/Inca return, Ember shortcut and keyboard.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
