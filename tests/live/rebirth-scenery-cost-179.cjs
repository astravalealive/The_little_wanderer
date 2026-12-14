'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8982/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const sha=fs.readFileSync(path.resolve(__dirname,'../../haigen-engine-v588.js')).toString();
const expectHash='acf98e4f90b21aa2034557bd7d4106255f61f2c60f7545038717d5b8abca8391';
const hash=data=>createHash('sha256').update(data).digest('hex');assert.equal(hash(sha),expectHash);
const injection=`
const shadeGeometryQA=new WeakMap();
let sceneryModeQA=0,statsQA=null,lastVisibleQA=null;
function geometryQA(o){
 const x=o.x,y=o.y;
 let g=shadeGeometryQA.get(o);
 if(!g||g.x!==x||g.y!==y){
  const fade=rebirthWoodlandWeight(x,y),wood=fade>=.04&&rbWoodland(x,y);
  g={x,y,fade,wood,edge:wood?lakeLevel(x+36,y+18):null};
  shadeGeometryQA.set(o,g);if(statsQA)statsQA.misses++;
 }
 return g;
}
function countedQueryQA(...args){
 const start=performance.now(),value=sceneryInView(...args);
 if(statsQA){statsQA.queryCalls++;statsQA.queryMs+=performance.now()-start;}
 return value;
}
function countedShadeQA(...args){
 const start=performance.now();rebirthCanopyShade(...args);
 if(statsQA){statsQA.shadeCalls++;statsQA.shadeMs+=performance.now()-start;}
}
window.sceneryQA={
 park(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 read(){return {x:cam.x,y:cam.y,z:worldZoom()};},
 check(x,y,rain,jetty,night){
  const saved={cam:{...cam},jetty:state.jettyBuilt,weather:state.weather?.mode,daytime:state.daytime,mode:sceneryModeQA};
  Object.assign(cam,{x,y});state.jettyBuilt=jetty;if(state.weather)state.weather.mode=rain?'rain':'clear';state.daytime=night?136:47;
  try{
   sceneryModeQA=0;draw();const list=lastVisibleQA,draws=[];
   const scale=worldZoom(),original=ctx.drawImage;
   const t=performance.now();
   for(const mode of [0,2]){
    sceneryModeQA=mode;const stamps=[];ctx.drawImage=function(src,...args){stamps.push([src===rebirthShadeStamp?'shade':'dapple',this.globalAlpha,...args]);return original.call(this,src,...args);};
    ctx.save();ctx.setTransform(scale,0,0,scale,W/2-x*scale,H/2-y*scale);
    rebirthCanopyShade(list);ctx.restore();
    draws.push(stamps);ctx.drawImage=original;
   }
   const orderA=sceneryInView(x,y,W/scale/2+150,H/scale/2+150).map(o=>o.id);
   const orderB=sceneryInView(x,y,W/scale/2+150,H/scale/2+150).map(o=>o.id);
   return {same:JSON.stringify(draws[0])===JSON.stringify(draws[1])&&JSON.stringify(orderA)===JSON.stringify(orderB),shadowCount:draws[0].length,count:orderA.length,ms:performance.now()-t};
  }finally{Object.assign(cam,saved.cam);state.jettyBuilt=saved.jetty;if(state.weather)state.weather.mode=saved.weather;state.daytime=saved.daytime;sceneryModeQA=saved.mode;}
 },
 mode(m){sceneryModeQA=m;},
 measure(ms){return new Promise(resolve=>{
  const intervals=[],start=performance.now();let prev=null;
  statsQA={queryCalls:0,queryMs:0,shadeCalls:0,shadeMs:0,dryBase:0,dryCache:0,misses:0};
  const frame=now=>{
   if(prev!==null)intervals.push(now-prev);prev=now;
   if(performance.now()-start<ms)requestAnimationFrame(frame);
   else{const stats=statsQA;statsQA=null;resolve({intervals,stats,view:this.read()});}
  };requestAnimationFrame(frame);
 });}
};
`;
const patch=code=>{
 const rep=(needle,value)=>{assert.equal(code.split(needle).length,2,needle.slice(0,85));code=code.replace(needle,()=>value)};
 rep(' window.__v127Bridge={',injection+' window.__v127Bridge={');
 rep("  const fade=rebirthWoodlandWeight(o.x,o.y);\n  if(fade<.04||!rbWoodland(o.x,o.y)||walkingLakeLevel(o.x+36,o.y+18)<1.045)continue;",
 `  const geometry=(sceneryModeQA&2)?geometryQA(o):null;
  const fade=geometry?geometry.fade:rebirthWoodlandWeight(o.x,o.y);
  if(fade<.04||!(geometry?geometry.wood:rbWoodland(o.x,o.y)))continue;
  let edge;
  if(geometry){if(statsQA)statsQA.dryCache++;edge=onJetty(o.x+36,o.y+18)||onLakeIsland(o.x+36,o.y+18)?1.1:geometry.edge;}
  else{if(statsQA)statsQA.dryBase++;edge=walkingLakeLevel(o.x+36,o.y+18);}
  if(edge<1.045)continue;`);
 const query='sceneryInView(cam.x,cam.y,W/zoom/2+150,H/zoom/2+150)';
 rep(`const visible=${query}.filter(o=>Math.abs(o.x-cam.x)`,
     'const nearSceneryQA=countedQueryQA(cam.x,cam.y,W/zoom/2+150,H/zoom/2+150), visible=nearSceneryQA.filter(o=>Math.abs(o.x-cam.x)');
 rep(`const drawables=[...${query}.filter(o=>o.type==='tree'`,
     "const drawables=[...((sceneryModeQA&1)?nearSceneryQA:countedQueryQA(cam.x,cam.y,W/zoom/2+150,H/zoom/2+150)).filter(o=>o.type==='tree'");
 rep('rebirthCanopyShade(visible);drawVikingFarm();','lastVisibleQA=visible;countedShadeQA(visible);drawVikingFarm();');
 return code;
};
const quantile=(values,q)=>{const ordered=[...values].sort((a,b)=>a-b);return ordered[Math.min(ordered.length-1,Math.ceil(ordered.length*q)-1)];};
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[844,390],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),source=await response.text();assert.equal(hash(source),expectHash);await r.fulfill({response,body:patch(source)});});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.sceneryQA,undefined,{timeout:65000});
   let stamps=0,checks=0;
   for(const [x,y] of [[1380,1720],[1026,1312],[788,1006],[960,821],[1720,1900]])for(const rain of [false,true])for(const jetty of [false,true])for(const night of [false,true]){
    const r=await p.evaluate(v=>window.sceneryQA.check(...v),[x,y,rain,jetty,night]);assert.equal(r.same,true);checks++;stamps+=r.shadowCount;
   }
   assert.ok(stamps>100);console.log(JSON.stringify({width,height,matched:checks,stamps}));
   for(const [name,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
    await p.evaluate(v=>window.sceneryQA.park(...v),[x,y]);await p.waitForTimeout(750);
    const patterns=name==='trail'?[0,1,2,3,3,2,1,0]:[0,3,3,0];
    const runs=[];
    for(const mode of patterns){
     await p.evaluate(m=>window.sceneryQA.mode(m),mode);await p.waitForTimeout(160);
     const r=await p.evaluate(()=>window.sceneryQA.measure(1900));
     assert.ok(r.intervals.length>12);
     assert.ok(Math.abs(r.view.x-x)<2&&Math.abs(r.view.y-y)<2,JSON.stringify(r.view));
     runs.push({mode,p50:quantile(r.intervals,.50),p95:quantile(r.intervals,.95),n:r.intervals.length,...r.stats});
    }
    console.log(JSON.stringify({width,height,name,runs}));
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
