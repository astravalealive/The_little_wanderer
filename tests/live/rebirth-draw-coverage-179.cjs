'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8985/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const expected='acf98e4f90b21aa2034557bd7d4106255f61f2c60f7545038717d5b8abca8391';
const hash=data=>createHash('sha256').update(data).digest('hex');
const out=process.env.OUT_DIR;assert.ok(out);fs.mkdirSync(out,{recursive:true});
const probe=`
let drawLayerQA='other',drawCoverageStats=null,skipOutsideQA=false;
const ordinaryImageQA=ctx.drawImage;
ctx.drawImage=function(source,...a){
 if(!drawCoverageStats)return ordinaryImageQA.call(this,source,...a);
 const n=a.length,base=n===8?4:0,x=a[base],y=a[base+1];
 const w=n===2?(source.naturalWidth||source.videoWidth||source.width):a[base+2];
 const h=n===2?(source.naturalHeight||source.videoHeight||source.height):a[base+3];
 const st=drawCoverageStats[drawLayerQA]??={calls:0,outside:0,eligible:0,skipped:0,area:0};
 st.calls++;
 if((n===2||n===4||n===8)&&[x,y,w,h].every(Number.isFinite)){
  const t=this.getTransform(),x0=x*t.a+y*t.c+t.e,y0=x*t.b+y*t.d+t.f;
  const ax=w*t.a,ay=w*t.b,bx=h*t.c,by=h*t.d;
  const l=x0+Math.min(0,ax,bx,ax+bx),r=x0+Math.max(0,ax,bx,ax+bx);
  const u=y0+Math.min(0,ay,by,ay+by),b=y0+Math.max(0,ay,by,ay+by);
  if(r<-4||l>cv.width+4||b<-4||u>cv.height+4){
   st.outside++;
   if(this.globalCompositeOperation==='source-over'&&!this.shadowBlur&&!this.shadowOffsetX&&!this.shadowOffsetY&&(!this.filter||this.filter==='none')){
    st.eligible++;
    if(skipOutsideQA){st.skipped++;return;}
   }
  }
  st.area+=Math.max(0,Math.min(cv.width,r)-Math.max(0,l))*Math.max(0,Math.min(cv.height,b)-Math.max(0,u))/(cv.width*cv.height);
 }
 return ordinaryImageQA.call(this,source,...a);
};
function tagCoverageQA(name,fn){return function(...args){const was=drawLayerQA;drawLayerQA=name;try{return fn.apply(this,args)}finally{drawLayerQA=was}};}
drawExpandedTerrain=tagCoverageQA('base terrain',drawExpandedTerrain);
drawWoodlandArtChunk=tagCoverageQA('woodland ground overlay',drawWoodlandArtChunk);
path=tagCoverageQA('painted trails',path);
drawLandingPath=tagCoverageQA('wreck path',drawLandingPath);
drawLakeBank=tagCoverageQA('lake bank',drawLakeBank);
drawLakeDepthWash=tagCoverageQA('lake depth wash',drawLakeDepthWash);
drawRebirthLakeGlaze=tagCoverageQA('lake pigment',drawRebirthLakeGlaze);
drawRebirthRushReflections=tagCoverageQA('rush reflections',drawRebirthRushReflections);
drawLilyBeds=tagCoverageQA('lily beds',drawLilyBeds);
drawLakeHabitat=tagCoverageQA('lake habitat',drawLakeHabitat);
drawRebirthInletReflections=tagCoverageQA('inlet reflections',drawRebirthInletReflections);
rebirthCanopyShade=tagCoverageQA('canopy shade',rebirthCanopyShade);
drawSceneryNearHaigen=tagCoverageQA('scenery sprites',drawSceneryNearHaigen);
drawWoodlandDetail=tagCoverageQA('woodland detail',drawWoodlandDetail);
drawLanding=tagCoverageQA('wreck facade and props',drawLanding);
drawTrollStump=tagCoverageQA('troll stump',drawTrollStump);
drawHaigenLookout=tagCoverageQA('lookout',drawHaigenLookout);
drawRiverwatchLighthouse=tagCoverageQA('lighthouse',drawRiverwatchLighthouse);
drawVikingFarm=tagCoverageQA('camp garden',drawVikingFarm);
window.coverageQA={
 park(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 mode(use,ms){return new Promise(resolve=>{
  skipOutsideQA=use;drawCoverageStats={};
  const intervals=[],start=performance.now();let prev=null;
  const frame=now=>{
   if(prev!==null)intervals.push(now-prev);prev=now;
   if(performance.now()-start<ms||intervals.length<12&&performance.now()-start<6500)requestAnimationFrame(frame);
   else{
    const data={intervals,stats:drawCoverageStats,x:cam.x,y:cam.y,backing:[cv.width,cv.height]};
    drawCoverageStats=null;skipOutsideQA=false;resolve(data);
   }
  };requestAnimationFrame(frame);
 });}
};
`;
const pctl=(v,q)=>{const a=[...v].sort((a,b)=>a-b);return a[Math.min(a.length-1,Math.ceil(a.length*q)-1)];};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const all={};
  for(const [width,height,dpr] of [[844,390,1],[1024,768,2]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={';assert.equal(hash(source),expected);assert.equal(source.split(m).length,2);await r.fulfill({response,body:source.replace(m,()=>probe+m)});});
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.coverageQA,undefined,{timeout:65000});
   const views=all[width]={};
   for(const [label,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
    await page.evaluate(v=>window.coverageQA.park(...v),[x,y]);await page.waitForTimeout(850);
    const rows=views[label]=[];
    for(const skip of [false,true,true,false]){
     await page.waitForTimeout(150);
     const r=await page.evaluate(skip=>window.coverageQA.mode(skip,2250),skip);
     assert.ok(r.intervals.length>=11);
     assert.deepEqual(r.backing,[width*dpr,height*dpr]);assert.ok(Math.abs(r.x-x)<2&&Math.abs(r.y-y)<2);
     assert.equal(Object.values(r.stats).reduce((n,x)=>n+(skip?x.eligible-x.skipped:x.skipped),0),0);
     rows.push({skip,p50:pctl(r.intervals,.5),p95:pctl(r.intervals,.95),n:r.intervals.length,stats:r.stats});
    }
    const totals=Object.entries(rows[0].stats).sort((a,b)=>b[1].area-a[1].area).slice(0,6).map(([k,v])=>[k,Number((v.area/rows[0].n).toFixed(2)),v.outside]);
    console.log(JSON.stringify({width,label,p50:rows.map(x=>Number(x.p50.toFixed(1))),top:totals}));
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  fs.writeFileSync(path.join(out,'coverage.json'),JSON.stringify(all,null,1)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
