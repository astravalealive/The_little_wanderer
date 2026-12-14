'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8986/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const expected='acf98e4f90b21aa2034557bd7d4106255f61f2c60f7545038717d5b8abca8391';
const hash=data=>createHash('sha256').update(data).digest('hex');
const out=process.env.OUT_DIR;assert.ok(out);fs.mkdirSync(out,{recursive:true});
const probe=`
let trimLakeModeQA=0;
const trimmedLakeQA=new WeakMap();
function trimInfoQA(c){
 if(trimmedLakeQA.has(c))return trimmedLakeQA.get(c);
 const w=c.width,h=c.height,rgba=c.getContext('2d').getImageData(0,0,w,h).data;
 let x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rgba[(y*w+x)*4+3]){
  x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
 }
 const b=[Math.max(0,x0-3),Math.max(0,y0-3),Math.min(w,x1+3),Math.min(h,y1+3)];
 const info={b,w,h,nonempty:x1>x0&&y1>y0};
 trimmedLakeQA.set(c,info);return info;
}
function paintLakeExtentQA(mode,source,x,y,w,h){
 if(!(trimLakeModeQA&mode))return ctx.drawImage(source,x,y,w,h);
 const {b,w:sw,h:sh,nonempty}=trimInfoQA(source);
 if(!nonempty)return;
 const [l,t,r,d]=b,W=w/sw,H=h/sh;
 return ctx.drawImage(source,l,t,r-l,d-t,x+l*W,y+t*H,(r-l)*W,(d-t)*H);
}
window.lakeExtentQA={
 ready(){return !!(rebirthLakeGlazeCanvas&&lakeBankArt?.depthWash&&time>rebirthLakeGlazeBorn+550);},
 park(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 extent(){return [trimInfoQA(rebirthLakeGlazeCanvas),trimInfoQA(lakeBankArt.depthWash)];},
 parity(x,y,rain){
  const prior={cam:{...cam},weather:{...state.weather},mode:trimLakeModeQA};
  Object.assign(cam,{x,y});if(state.weather)Object.assign(state.weather,{mode:rain?'rain':'clear',rain:rain?.8:0});
  try{
   const z=worldZoom(),d=cv.width/W,h=cv.height/H,canvas=[];
   for(const mode of [0,3]){
    trimLakeModeQA=mode;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#867855';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.setTransform(d*z,0,0,h*z,d*(W/2-x*z),h*(H/2-y*z));
    drawLakeDepthWash(z);drawRebirthLakeGlaze(z);ctx.restore();
    canvas.push(ctx.getImageData(0,0,cv.width,cv.height).data);
   }
   let changed=0,max=0,visible=0,gt2=0;
   const [a,b]=canvas;
   for(let i=0;i<a.length;i+=4){
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));
    if(a[i]!==134||a[i+1]!==120||a[i+2]!==85)visible++;
    if(d){changed++;max=Math.max(max,d);if(d>2)gt2++;}
   }
   return {changed,max,visible,pixels:a.length/4,gt2};
  }finally{Object.assign(cam,prior.cam);Object.assign(state.weather,prior.weather);trimLakeModeQA=prior.mode;}
 },
 run(mode,ms){return new Promise(resolve=>{
  trimLakeModeQA=mode;const intervals=[],start=performance.now();let prev=null;
  function frame(now){
   if(prev!==null)intervals.push(now-prev);prev=now;
   if(performance.now()-start<ms||intervals.length<12&&performance.now()-start<6500)requestAnimationFrame(frame);
   else resolve({intervals,x:cam.x,y:cam.y});
  }requestAnimationFrame(frame);
 });}
};
`;
const pctl=(v,q)=>{const a=[...v].sort((a,b)=>a-b);return a[Math.min(a.length-1,Math.ceil(a.length*q)-1)];};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const result={};
  for(const [width,height,dpr] of [[844,390,1],[1024,768,2]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={',a='ctx.drawImage(rebirthLakeGlazeCanvas,b.left,b.top,b.right-b.left,b.bottom-b.top);',b='ctx.drawImage(a.depthWash,left,top,right-left,bottom-top);';
    assert.equal(hash(source),expected);for(const s of [m,a,b])assert.equal(source.split(s).length,2);
    await r.fulfill({response,body:source.replace(m,()=>probe+m).replace(a,'paintLakeExtentQA(1,rebirthLakeGlazeCanvas,b.left,b.top,b.right-b.left,b.bottom-b.top);').replace(b,'paintLakeExtentQA(2,a.depthWash,left,top,right-left,bottom-top);')});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.lakeExtentQA?.ready(),undefined,{timeout:85000});
   const r=result[width]={extent:await page.evaluate(()=>window.lakeExtentQA.extent()),parity:[],timings:{}};
   for(const [x,y] of [[1316,1712],[1026,1312],[888,951],[525,1570],[-398,-608]])for(const rain of [false,true]){
    const p=await page.evaluate(a=>window.lakeExtentQA.parity(...a),[x,y,rain]);
    r.parity.push({x,y,rain,...p});
   }
   assert.ok(r.parity.filter(x=>x.visible>0).length>=5);
   console.log(JSON.stringify({width,extent:r.extent,maxChanged:Math.max(...r.parity.map(x=>x.changed)),maxDeviation:Math.max(...r.parity.map(x=>x.max))}));
   for(const [label,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
    await page.evaluate(a=>window.lakeExtentQA.park(...a),[x,y]);await page.waitForTimeout(850);
    const rows=r.timings[label]=[];
    for(const m of [0,3,3,0]){
     await page.waitForTimeout(140);const a=await page.evaluate(m=>window.lakeExtentQA.run(m,2000),m);
     assert.ok(a.intervals.length>=9);
     assert.ok(Math.abs(a.x-x)<2&&Math.abs(a.y-y)<2);
     rows.push({m,p50:pctl(a.intervals,.5),p95:pctl(a.intervals,.95),frames:a.intervals.length});
    }
    console.log(JSON.stringify({width,label,p50:rows.map(x=>Number(x.p50.toFixed(1)))}));
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  fs.writeFileSync(path.join(out,'alpha-extent.json'),JSON.stringify(result,null,1)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
