'use strict';
const assert=require('node:assert/strict'),pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const hook=`
window.groveViewportQA=()=>{
 const camBefore={...cam},zoomBefore=cameraZoom,prior=groveTrailTile,saved=JSON.stringify(state);
 const read=CanvasRenderingContext2D.prototype.getImageData;
 let bigReads=0;
 CanvasRenderingContext2D.prototype.getImageData=function(x,y,w,h,...args){if(w===2600&&h===2600)bigReads++;return read.call(this,x,y,w,h,...args);};
 const cases=[];
 const paint=(fn,x,y,z,mode='normal')=>{
  Object.assign(cam,{x,y});cameraZoom=z;const zoom=worldZoom();
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-x,-y);
  if(mode==='shadow'){ctx.shadowBlur=25;ctx.shadowColor='rgba(30,30,30,.3)';}
  const bounds=rebirthRenderBounds(ctx,16),smooth=ctx.imageSmoothingEnabled,t=String(ctx.getTransform());
  bigReads=0;fn();const reads=bigReads,baked=!!groveTrailTile,restored=smooth===ctx.imageSmoothingEnabled&&String(ctx.getTransform())===t;
  path();ctx.restore();
  return {pixels:new Uint32Array(read.call(ctx,0,0,cv.width,cv.height).data.buffer),reads,baked,bounds,restored};
 };
 const compare=(a,b)=>{let changes=0;for(let i=0;i<a.pixels.length;i++)if(a.pixels[i]!==b.pixels[i])changes++;return changes;};
 try{
  // Establish the old engine's exact tile in this browser. Test both cold
  // and warm paths, then re-enter the real cut after an offscreen cold frame.
  groveTrailTile=null;const first=paint(sacredGrovePathReference,2160,460,.7);
  const original=groveTrailTile;if(!original||first.reads!==1)throw Error('Reference tile did not perform original full readback.');
  for(const [name,x,y,z,mode] of [
   ['camp',1540,1406,.7],['wreck',960,500,.7],['north-home',396,-480,.7],['marsh',2100,2420,.7],['coast',2300,7360,.7],
   ['grove',2160,460,.7],['zoom-grove',2160,460,1.2],['west-edge',1620,850,1.2],['east-edge',2860,850,1.2],
   ['south-cut',2160,1510,1.2],['north-edge',2160,150,1.2],['wide-camp',1540,1406,.24],['shadow-offscreen',960,500,.7,'shadow']
  ]){
   groveTrailTile=original;const old=paint(sacredGrovePathReference,x,y,z,mode);
   groveTrailTile=null;const cold=paint(sacredGrovePath,x,y,z,mode);
   const warm=paint(sacredGrovePath,x,y,z,mode);
   const v=cold.bounds,offscreen=mode!=='shadow'&&(v.x1<1835||v.x0>2635||v.y1<475||v.y0>1325);
   cases.push({name,offscreen,coldReads:cold.reads,warmReads:warm.reads,coldBaked:cold.baked,warmBaked:warm.baked,
    coldDiff:compare(old,cold),warmDiff:compare(old,warm),restore:old.restored&&cold.restored&&warm.restored});
  }
  groveTrailTile=null;const away=paint(sacredGrovePath,960,500,.7),arrival=paint(sacredGrovePath,2160,460,.7);
  return {cases,arrival:{awayRead:away.reads,awayBaked:away.baked,arrivalRead:arrival.reads,arrivalBaked:arrival.baked,diff:compare(first,arrival)},saved:JSON.stringify(state)===saved};
 }finally{CanvasRenderingContext2D.prototype.getImageData=read;groveTrailTile=prior;Object.assign(cam,camBefore);cameraZoom=zoomBefore;}
};
`;
(async()=>{const wk=process.env.GROVE_WEBKIT==='1';const browser=await (wk?pw.webkit:pw.chromium).launch(wk?{headless:true}:{headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.GROVE_WIDTH||w===+process.env.GROVE_WIDTH)){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route(/\/haigen-engine-v588\.js\?/,async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
  const a=s.indexOf('function sacredGrovePath(){'),b=s.indexOf('function sacredGroveGround()',a);assert.ok(a>=0&&b>a);
  const src=s.slice(a,b),guard=/ \/\/ The 800×850 painted grove tile[\s\S]*?view\.y0>1325\)\)return;\n/;assert.ok(guard.test(src));
  const reference=src.replace(guard,'').replace('function sacredGrovePath()','function sacredGrovePathReference()');
  await r.fulfill({response,body:s.replace(mark,reference+hook+mark)});
 });
 const version=p.waitForResponse(r=>r.url().includes('/haigen-version.json?t=')&&r.ok(),{timeout:30000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.groveViewportQA,null,{timeout:120000});assert.equal(await (await version).finished(),null);
 const r=await p.evaluate(()=>groveViewportQA());console.log(width,JSON.stringify(r));
 assert.equal(r.saved,true);assert.ok(r.cases.some(q=>q.offscreen));assert.ok(r.cases.some(q=>!q.offscreen));
 for(const q of r.cases){assert.equal(q.coldDiff,0,JSON.stringify(q));assert.equal(q.warmDiff,0,JSON.stringify(q));assert.equal(q.restore,true);
  assert.equal(q.coldReads,q.offscreen?0:1);assert.equal(q.warmReads,0);assert.equal(q.coldBaked,!q.offscreen);assert.equal(q.warmBaked,!q.offscreen);}
 assert.deepEqual(r.arrival,{awayRead:0,awayBaked:false,arrivalRead:1,arrivalBaked:true,diff:0});assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
