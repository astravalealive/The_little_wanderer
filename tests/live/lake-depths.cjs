'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.origin,'http://127.0.0.1:'+url.port);
assert.equal(url.pathname+url.search,'/haigen.html');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const key='wandererV127PreviewSave';
  await page.addInitScript(({origin,key,base})=>{
   if(location.origin!==origin||sessionStorage.getItem('depthFixture'))return;
   localStorage.setItem(key,JSON.stringify({...base,daytime:28,raftBuilt:true,raftBerth:'shore'}));
   sessionStorage.setItem('depthFixture','1');
  },{origin:url.origin,key,base});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.depthQA={
     dock(){const p=raftMooring(raftEnds());Object.assign(state,{x:p.x,y:p.y,autonomy:false});cameraDetached=false;cam.x=p.x;cam.y=p.y;},
     view(){cam.x=lakeDepthPoint.x;cam.y=lakeDepthPoint.y;cameraDetached=true;},
     sail(offset=0){
      const x=lakeDepthPoint.x+offset,y=lakeDepthPoint.y;
      for(let i=0;i<550;i++){
       if(!state.raftAfloat)return false;
       const dx=x-state.x,dy=y-state.y,d=Math.hypot(dx,dy);if(d<4)return true;
       raftMove(Math.min(50,d/.24),dx/d,dy/d);
      }
      return false;
     },
     wrap(ms){for(let t=0;t<ms;t+=25)lakeDepths.advance(Math.min(25,ms-t));},
     pack:()=>backpack(),
     capture(){draw();return cv.toDataURL('image/png').split(',')[1];},
     snapshot(){return {...lakeDepths.snapshot(),x:state.x,y:state.y,wood:state.wood,berth:state.raftBerth,afloat:state.raftAfloat,
      target:{...lakeDepthPoint},depth:lakeLevel(lakeDepthPoint.x,lakeDepthPoint.y),land:onLakeIsland(lakeDepthPoint.x,lakeDepthPoint.y),
      departure:raftMooring(raftEnds())};}
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.depthQA,null,{timeout:45000});
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});await ready();};
  const snap=()=>page.evaluate(()=>depthQA.snapshot());
  const tick=ms=>page.evaluate(ms=>depthQA.wrap(ms),ms);
  const tap=()=>page.locator('#interactBtn').tap();
  async function reach(){
   await page.evaluate(()=>depthQA.dock());await tap();
   assert.equal((await snap()).afloat,true);
   assert.equal(await page.evaluate(()=>depthQA.sail()),true,JSON.stringify(await snap()));
   await page.evaluate(()=>depthQA.view());
  }
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  if(process.env.DEPTH_TOUCH){
   // Only stage the already-built raft at the original dock. The rest uses normal input and wall time.
   const cdp=await page.context().newCDPSession(page),joystick=page.locator('#joy');
   async function steer(signX,signY,goal){
    const j=await joystick.boundingBox();assert.ok(j);
    const x=j.x+j.width/2,y=j.y+j.height/2,d=Math.hypot(signX,signY);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{
     x:x+signX/d*j.width*.39,y:y+signY/d*j.height*.39,id:1
    }]});
    try{await goal();}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   }
   const wait=(f,v,timeout=35000)=>page.waitForFunction(f,v,{timeout});
   await page.evaluate(()=>depthQA.dock());await tap();
   const shore=await snap();assert.equal(shore.afloat,true);
   await steer(shore.target.x-shore.x,shore.target.y-shore.y,()=>wait(()=>{
    const s=depthQA.snapshot();return s.afloat&&Math.hypot(s.x-s.target.x,s.y-s.target.y)<28;
   },null));
   assert.match(await page.locator('#toast').textContent(),/shadow circles below/);
   await tap();
   for(let round=0;round<3;round++){
    await wait(r=>{const a=depthQA.snapshot();return a.phase==='windup'&&a.round===r;},round);
    await steer(round%2===0?1:-1,0,()=>wait(()=>{
     const a=depthQA.snapshot();return a.spot&&Math.hypot(a.x-a.spot.x,a.y-a.spot.y)>76;
    },null,8000));
    await wait(r=>{const a=depthQA.snapshot();return a.won||a.round>=r+1;},round);
   }
   await wait(()=>depthQA.snapshot().won,null);await tap();
   assert.equal((await snap()).claimed,true);
   if(process.env.DEPTH_CAPTURE)await page.screenshot({path:process.env.DEPTH_CAPTURE+'-touch-win.png'});
   assert.deepEqual(errors,[]);
   console.log('PASS: touch joystick from the actual dock to the hidden cue, three timed dodges at normal speed, and Collect at the wreck.');
   return;
  }
  await reach();
  let st=await snap();assert.equal(st.phase,'quiet');assert.equal(st.land,false);assert.ok(st.depth<.70);
  await tap();assert.equal((await snap()).phase,'windup');
  if(process.env.DEPTH_CAPTURE)await page.screenshot({path:process.env.DEPTH_CAPTURE+'-warning.png'});
  await reload();
  st=await snap();assert.equal(st.phase,'quiet');assert.equal(st.afloat,false);assert.equal(st.won,false);
  assert.ok(Math.hypot(st.x-st.departure.x,st.y-st.departure.y)<12,JSON.stringify(st));
  await reach();await tap();
  for(let i=0;i<3;i++){
   assert.equal(await page.evaluate(offset=>depthQA.sail(offset),i%2===0?78:0),true);
   const info=await snap();await tick(1750-info.elapsed);
   const crest=await snap();assert.equal(crest.phase,'crest');assert.equal(crest.round,i+1);
   if(i===0&&process.env.DEPTH_CAPTURE){
    const frame=await page.evaluate(()=>{depthQA.wrap(235);return depthQA.capture();});
    fs.writeFileSync(process.env.DEPTH_CAPTURE+'-guardian.png',Buffer.from(frame,'base64'));
   }
   await tick(640);
   if(i<2)await tick(1050);
  }
  await reload();assert.equal((await snap()).won,true);assert.equal((await snap()).claimed,false);
  await reach();await tap();assert.equal((await snap()).claimed,true);
  await page.evaluate(()=>depthQA.pack());
  const pack=page.getByText('Bronze sounding line',{exact:true});
  assert.equal(await pack.count(),1);
  await page.getByRole('button',{name:'Sound the lake depth'}).tap();
  assert.match(await page.locator('#toast').textContent(),/deep basin/);
  await reload();assert.equal((await snap()).claimed,true);assert.equal((await snap()).wood,base.wood);
  assert.deepEqual(errors,[]);
  console.log('Lake depths: touch investigation, actual navigable route, safe reload during windup, three raft dodges and persisted sounding line.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
