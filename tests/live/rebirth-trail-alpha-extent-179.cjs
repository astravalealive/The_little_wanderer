'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8987/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const expected='acf98e4f90b21aa2034557bd7d4106255f61f2c60f7545038717d5b8abca8391';
const hash=data=>createHash('sha256').update(data).digest('hex');
const mask=JSON.parse(fs.readFileSync(process.env.TRAIL_MASK,'utf8'));
assert.equal(hash(fs.readFileSync('assets/haigen-trails.webp')),mask.sha);
const out=process.env.OUT_DIR;assert.ok(out);fs.mkdirSync(out,{recursive:true});
const probe=`
let trimTrailModeQA=0,lastTrimQA=null,trailTrimQA=0,trailBaseQA=0;
const atlasAlphaQA=${JSON.stringify(mask)};
function paintTrailExtentQA(g,img,x,y,w,h){
 const full=w*h;trailBaseQA+=full;
 if(!trimTrailModeQA){trailTrimQA+=full;return g.drawImage(img,x,y,w,h,x*3,y*3,w*3,h*3);}
 const k=[x,y,w,h].join(',');let rect=lastTrimQA?.k===k?lastTrimQA.rect:null;
 if(!lastTrimQA||lastTrimQA.k!==k){
  const strip=atlasAlphaQA.step,right=x+w,bottom=y+h,rows=atlasAlphaQA.rows;
  let l=right,t=bottom,r=x,b=y;
  for(let j=Math.floor(y/strip);j<=Math.floor((bottom-1)/strip);j++)for(const area of rows[j]||[]){
   if(area[2]<=x-2||area[0]>=right+2||area[3]<=y-2||area[1]>=bottom+2)continue;
   l=Math.min(l,area[0]-2);t=Math.min(t,area[1]-2);r=Math.max(r,area[2]+2);b=Math.max(b,area[3]+2);
  }
  rect=r>l&&b>t?[Math.max(x,l),Math.max(y,t),Math.min(right,r),Math.min(bottom,b)]:null;
  lastTrimQA={k,rect};
 }
 if(!rect)return;
 const [l,t,r,b]=rect,W=r-l,H=b-t;if(W<=0||H<=0)return;
 trailTrimQA+=W*H;
 return g.drawImage(img,l,t,W,H,l*3,t*3,W*3,H*3);
}
window.trailExtentQA={
 ready(){return paintedTrailsReady;},
 park(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 parity(x,y){
  const prior={cam:{...cam},mode:trimTrailModeQA};Object.assign(cam,{x,y});
  try{
   const z=worldZoom(),d=cv.width/W,h=cv.height/H,canvas=[],areas=[];
   for(const mode of [0,1]){
    trimTrailModeQA=mode;trailTrimQA=0;trailBaseQA=0;
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#867855';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.setTransform(d*z,0,0,h*z,d*(W/2-x*z),h*(H/2-y*z));ctx.imageSmoothingEnabled=false;
    ctx.beginPath();ctx.rect(0,0,7800,7800);if(groveTrailTile)ctx.rect(1835,475,800,760);
    for(const cut of ashenTrailCuts)ctx.rect(...cut);
    ctx.clip('evenodd');rebirthTrailImage(ctx,paintedTrails,rebirthRenderBounds(ctx,12));ctx.restore();
    canvas.push(ctx.getImageData(0,0,cv.width,cv.height).data);areas.push(trailTrimQA);
   }
   let changed=0,max=0,gt2=0;
   const [a,b]=canvas;
   for(let i=0;i<a.length;i+=4){
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));
    if(d){changed++;max=Math.max(max,d);if(d>2)gt2++;}
   }
   return {changed,max,pixels:a.length/4,gt2,areas};
  }finally{Object.assign(cam,prior.cam);trimTrailModeQA=prior.mode;}
 },
 run(mode,ms){return new Promise(resolve=>{
   trimTrailModeQA=mode;trailBaseQA=0;trailTrimQA=0;let prev=null;
   const start=performance.now(),intervals=[];
   function frame(now){
    if(prev!==null)intervals.push(now-prev);prev=now;
    if(performance.now()-start<ms||intervals.length<12&&performance.now()-start<6500)requestAnimationFrame(frame);
    else resolve({intervals,x:cam.x,y:cam.y,base:trailBaseQA,trim:trailTrimQA});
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
    const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={',a='if(w>0&&h>0)g.drawImage(image,x,y,w,h,x*3,y*3,w*3,h*3);';
    assert.equal(hash(source),expected);for(const s of [m,a])assert.equal(source.split(s).length,2);
    await r.fulfill({response,body:source.replace(m,()=>probe+m).replace(a,'if(w>0&&h>0)paintTrailExtentQA(g,image,x,y,w,h);')});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.trailExtentQA?.ready(),undefined,{timeout:85000});
   const r=result[width]={parity:[],timings:{}};
   for(const [x,y] of [[1316,1712],[1316.43,1712.67],[1026,1312],[1026.43,1312.67],[888,951],[888.43,951.67],[1535,2222],[1830.32,715.23],[2990.13,1370.62]]){
    const p=await page.evaluate(a=>window.trailExtentQA.parity(...a),[x,y]);
    r.parity.push({x,y,...p});
   }
   console.log(JSON.stringify({width,areas:r.parity.map(x=>x.areas),maxChanged:Math.max(...r.parity.map(x=>x.changed)),maxDeviation:Math.max(...r.parity.map(x=>x.max))}));
   for(const [label,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
    await page.evaluate(a=>window.trailExtentQA.park(...a),[x,y]);await page.waitForTimeout(850);
    const rows=r.timings[label]=[];
    for(const m of [0,1,1,0]){
     await page.waitForTimeout(140);const a=await page.evaluate(m=>window.trailExtentQA.run(m,2000),m);
     assert.ok(a.intervals.length>=9);
     assert.ok(Math.abs(a.x-x)<2&&Math.abs(a.y-y)<2);
     rows.push({m,p50:pctl(a.intervals,.5),p95:pctl(a.intervals,.95),frames:a.intervals.length,base:a.base,trim:a.trim});
    }
    console.log(JSON.stringify({width,label,p50:rows.map(x=>Number(x.p50.toFixed(1)))}));
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  fs.writeFileSync(path.join(out,'trail-extent.json'),JSON.stringify(result,null,1)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
