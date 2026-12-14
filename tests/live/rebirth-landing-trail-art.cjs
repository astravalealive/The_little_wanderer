'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8974/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const before=fs.readFileSync(process.env.LANDING_BASELINE,'utf8'),out=process.env.OUT_DIR;
assert.ok(out);
const injected=`
window.landingTrailQA=(capture)=>{
 const anchor=landingSite(),lookout=state.haigenLookout||anchor;
 const samples=Array.from({length:17},(_,i)=>landingPath(anchor,i/16));
 const terrain=samples.flatMap(v=>[-50,0,50].map(a=>[walkingLakeLevel(v.x+a,v.y),islandDepth(v.x+a,v.y),landingBlocked(v.x+a,v.y)]));
 const x=Math.round((Math.min(...samples.map(p=>p.x))+Math.max(...samples.map(p=>p.x)))/2),y=Math.round((samples[0].y+samples.at(-1).y)/2);
 Object.assign(cam,{x,y});cameraZoom=1.1;
 Object.assign(state,{autonomy:false,resting:false,daytime:46});
 Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 draw();
 if(!capture)return null;
 const real=cv.toDataURL('image/png');
 const g=document.createElement('canvas').getContext('2d');g.canvas.width=690;g.canvas.height=620;
 const calls={rect:0,image:0},ox=x-345,oy=y-310;
 for(const [name,key] of [['fillRect','rect'],['drawImage','image']]){
  const original=g[name].bind(g);g[name]=(...a)=>{calls[key]++;return original(...a);};
 }
 g.translate(-ox,-oy);
 const pristine=[g.fillStyle,g.imageSmoothingEnabled,...['a','d','e','f'].map(k=>g.getTransform()[k])];
 const t=performance.now();
 assertTrail(drawRebirthLandingPath(g,anchor,lookout));
 const drawMs=performance.now()-t;
 const same=[g.fillStyle,g.imageSmoothingEnabled,...['a','d','e','f'].map(k=>g.getTransform()[k])];
 if(JSON.stringify(pristine)!==JSON.stringify(same))throw Error('path renderer leaked Canvas state');
 const art=g.canvas.toDataURL('image/png');
 g.setTransform(1,0,0,1,5000,5000);const off={...calls};
 assertTrail(drawRebirthLandingPath(g,anchor,lookout));
 if(JSON.stringify(off)!==JSON.stringify(calls))throw Error('offscreen work submitted');
 return {samples,terrain,calls,drawMs,real,art};
 function assertTrail(value){if(value!==true)throw Error('unexpected trail fallback');}
};
`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const r=[];
  for(const base of [true,false]){
   const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',route=>route.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async route=>{const response=await route.fetch(),js=base?before:await response.text(),m=' window.__v127Bridge={';assert.equal(js.split(m).length,2);await route.fulfill({response,body:js.replace(m,injected+m)});});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.landingTrailQA,undefined,{timeout:65000});
   const capture=await p.evaluate(async()=>{for(let i=0;i<36;i++){await new Promise(requestAnimationFrame);window.landingTrailQA(false);}return window.landingTrailQA(true);});
   assert.deepEqual(errors,[]);
   fs.mkdirSync(out,{recursive:true});
   for(const key of ['real','art']){
    fs.writeFileSync(path.join(out,(base?'before-':'after-')+key+'.png'),Buffer.from(capture[key].split(',')[1],'base64'));
    delete capture[key];
   }
   r.push(capture);
   await p.close();
  }
  assert.deepEqual(r[0].samples,r[1].samples);assert.deepEqual(r[0].terrain,r[1].terrain);
  assert.ok(r[0].calls.rect>100);assert.deepEqual(r[1].calls,{image:1,rect:0});
  console.log(JSON.stringify(r.map(({calls,drawMs,terrain})=>({calls,drawMs,terrainSamples:terrain.length}))));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
