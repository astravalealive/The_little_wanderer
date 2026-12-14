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
let queueModeQA=0,statsQA=null,queueRowsQA=null;
function queueFilterQA(group,list,view,valid){
 const t=performance.now();let checks=0;
 const kept=list.filter(queueModeQA?o=>view(o)&&(checks++,valid(o)):o=>(checks++,valid(o))&&view(o));
 if(statsQA){
  const g=statsQA[group]??={calls:0,checked:0,kept:0,ms:0};
  g.calls++;g.checked+=checks;g.kept+=kept.length;g.ms+=performance.now()-t;
 }
 if(queueRowsQA)queueRowsQA[group]=kept.map(o=>[o.id??o.seed??null,o.kind??null,o.x,o.y]);
 return kept;
}
window.sceneryQA={
 park(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 read(){return {x:cam.x,y:cam.y,z:worldZoom()};},
 check(x,y,rain,jetty,night){
  const saved={cam:{...cam},jetty:state.jettyBuilt,weather:state.weather?.mode,daytime:state.daytime,mode:queueModeQA};
  Object.assign(cam,{x,y});state.jettyBuilt=jetty;if(state.weather)state.weather.mode=rain?'rain':'clear';state.daytime=night?136:47;
  try{
   const results=[];
   for(const mode of [0,1]){queueModeQA=mode;queueRowsQA={};draw();results.push(queueRowsQA);}
   const count=Object.values(results[0]).reduce((n,a)=>n+a.length,0);
   return {same:JSON.stringify(results[0])===JSON.stringify(results[1]),count};
  }finally{queueRowsQA=null;Object.assign(cam,saved.cam);state.jettyBuilt=saved.jetty;if(state.weather)state.weather.mode=saved.weather;state.daytime=saved.daytime;queueModeQA=saved.mode;}
 },
 mode(m){queueModeQA=m;},
 measure(ms){return new Promise(resolve=>{
  const intervals=[],start=performance.now();let prev=null;statsQA={};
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
 const test=(array,valid,view)=>rep(array+'.filter(o=>'+valid+'&&'+view+')',
  "queueFilterQA('"+array+"',"+array+",o=>"+view+",o=>"+valid+")");
 test('woodlandDetails',"!landingClear(o)&&!trollDoorwayTree(o)&&(o.kind!=='fungi'||woodlandFungiReady(o))&&canPlaceScenery(o)&&!campsiteProtected(o)&&!homesteadPlots.some(p=>Math.hypot(o.x-p.x,o.y-p.y)<120)","Math.abs(o.x-cam.x)<1150&&Math.abs(o.y-cam.y)<900");
 test('woodlandCritters','islandDepth(o.x,o.y)>80','Math.abs(o.x-cam.x)<1150&&Math.abs(o.y-cam.y)<900');
 rep('birds.filter(b=>islandDepth(b.x,b.y)>50&&Math.abs(b.x-cam.x)<1100&&Math.abs(b.y-cam.y)<900)',"queueFilterQA('birds',birds,b=>Math.abs(b.x-cam.x)<1100&&Math.abs(b.y-cam.y)<900,b=>islandDepth(b.x,b.y)>50)");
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
   for(const [x,y] of [[1380,1720],[1026,1312],[788,1006],[960,821],[1720,1900],[1550,3870],[6680,6200]])for(const rain of [false,true])for(const jetty of [false,true])for(const night of [false,true]){
    const r=await p.evaluate(v=>window.sceneryQA.check(...v),[x,y,rain,jetty,night]);assert.equal(r.same,true,JSON.stringify([x,y,rain,jetty,night]));checks++;stamps+=r.count;
   }
   assert.ok(stamps>100);console.log(JSON.stringify({width,height,matched:checks,kept:stamps}));
   for(const [name,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
    await p.evaluate(v=>window.sceneryQA.park(...v),[x,y]);await p.waitForTimeout(750);
    const patterns=[0,1,1,0];
    const runs=[];
    for(const mode of patterns){
     await p.evaluate(m=>window.sceneryQA.mode(m),mode);await p.waitForTimeout(160);
     const r=await p.evaluate(()=>window.sceneryQA.measure(1550));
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
