'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8984/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const expected='acf98e4f90b21aa2034557bd7d4106255f61f2c60f7545038717d5b8abca8391';
const hash=data=>createHash('sha256').update(data).digest('hex');
const out=process.env.OUT_DIR;assert.ok(out);fs.mkdirSync(out,{recursive:true});
const probe=`
window.densityQA={
 world(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 set(k){testDensityCap=k;resize();},
 read(){return {zoom:worldZoom(),world:[state.x,state.y],cam:[cam.x,cam.y],w:cv.width,h:cv.height,css:[W,H],dpr,devicePixelRatio};},
 measure(ms){return new Promise(resolve=>{
  const intervals=[],start=performance.now();let prev=null;
  const frame=now=>{
   if(prev!==null)intervals.push(now-prev);prev=now;
   if(performance.now()-start<ms)requestAnimationFrame(frame);
   else resolve({intervals,...this.read()});
  };requestAnimationFrame(frame);
 });},
 play(){cameraDetached=false;chartSurvey=false;focusGameSiblingCamera(state);},
};
`;
const which=(v,q)=>{const sorted=[...v].sort((a,b)=>a-b);return sorted[Math.min(v.length-1,Math.ceil(q*v.length)-1)];};
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const p=await b.newPage({viewport:{width:1024,height:768},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),a='function resize(){',z='dpr=Math.min(devicePixelRatio||1,2);',m=' window.__v127Bridge={';
   assert.equal(hash(source),expected);for(const key of [a,z,m])assert.equal(source.split(key).length,2);
   await r.fulfill({response,body:source.replace(a,'let testDensityCap=2;'+a).replace(z,'dpr=Math.min(devicePixelRatio||1,testDensityCap);').replace(m,probe+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.densityQA&&window.__v127UIReady,undefined,{timeout:65000});
  const read=()=>p.evaluate(()=>window.densityQA.read()),metrics={};
  const joystick=await p.locator('#joy').boundingBox();
  for(const [label,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
   const row=metrics[label]=[];
   await p.evaluate(v=>window.densityQA.world(...v),[x,y]);await p.waitForTimeout(900);
   for(const [i,k] of [2,1.5,1,1,1.5,2].entries()){
    await p.evaluate(k=>window.densityQA.set(k),k);await p.waitForTimeout(480);
    const r=await p.evaluate(()=>window.densityQA.measure(1900));
    assert.equal(r.devicePixelRatio,2);assert.deepEqual(r.css,[1024,768]);assert.equal(r.w,1024*k);assert.equal(r.h,768*k);
    assert.ok(Math.abs(r.cam[0]-x)<2&&Math.abs(r.cam[1]-y)<2);
    assert.ok(r.intervals.length>=12);assert.equal(r.dpr,k);
    const data={k,frames:r.intervals.length,p50:which(r.intervals,.5),p95:which(r.intervals,.95),zoom:r.zoom,w:r.w,h:r.h};
    if(i<3)await p.screenshot({path:path.join(out,label+'-'+k+'.png'),scale:'css'});
    row.push(data);
   }
   assert.equal(new Set(row.map(x=>x.zoom)).size,1);
   console.log(JSON.stringify({label,row}));
  }
  const cdp=await p.context().newCDPSession(p),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
  for(const k of [2,1.5,1]){
   await p.evaluate(k=>{window.densityQA.set(k);window.densityQA.play();},k);
   const j=await p.locator('#joy').boundingBox();assert.deepEqual(j,joystick);
   const start=(await read()).world,cx=j.x+j.width/2,cy=j.y+j.height/2;
   await touch('touchStart',cx,cy);await touch('touchMove',cx+j.width*.28,cy);
   try{await p.waitForFunction(([x,y])=>{const [a,b]=window.densityQA.read().world;return Math.hypot(a-x,b-y)>16;},start,{timeout:10000});}finally{await touch('touchEnd');}
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(metrics,null,2));
  console.log('Touch movement and CSS joystick geometry passed at all three densities.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
