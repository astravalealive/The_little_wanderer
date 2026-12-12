'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`
 window.reedWindQA=()=>{
  const before={...cam},prevZoom=cameraZoom,prevTime=time,weather=state.weather.rain,oldMode=rebirthWoodlandMode;
  const views=[[1455,1555,.91],[1320,1605,1.17],[863,1105,1.16],[5000,4000,1.1]];
  const renderer=(x,y,z,t,mood,rebirth=true)=>{
   Object.assign(cam,{x,y});cameraZoom=z;time=t;state.weather.rain=mood;rebirthWoodlandMode=rebirth;
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
   ctx.setTransform(cv.width/W,0,0,cv.height/H,cv.width/2+.2,cv.height/2+.3);
   const zoom=worldZoom();ctx.scale(zoom,zoom);ctx.translate(-x,-y);
   const roots=[],tips=[],raw=ctx.moveTo,curve=ctx.quadraticCurveTo,stroke=ctx.stroke,fill=ctx.fill;
   let n=0,f=0;
   ctx.moveTo=function(a,b){roots.push([a,b]);return raw.call(this,a,b);};
   ctx.quadraticCurveTo=function(...coords){tips.push(coords);return curve.apply(this,coords);};
   ctx.stroke=function(...args){n++;return stroke.apply(this,args);};
   ctx.fill=function(...args){f++;return fill.apply(this,args);};
   try{drawLakeHabitat();}finally{ctx.moveTo=raw;ctx.quadraticCurveTo=curve;ctx.stroke=stroke;ctx.fill=fill;ctx.restore();}
   return {roots,tips,pixels:ctx.getImageData(0,0,cv.width,cv.height).data,counts:[n,f]};
  };
  const diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n;};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  try{
   const out=[];
   for(const view of views){
    const a=renderer(...view,1000,0),b=renderer(...view,3140,0),r=renderer(...view,1000,.95);
    const c=renderer(...view,1000,0,false),d=renderer(...view,3140,.95,false);
    out.push({view,roots:same(a.roots,b.roots)&&same(a.roots,r.roots),counts:same(a.counts,b.counts)&&same(a.counts,r.counts),windPixels:diff(a.pixels,b.pixels),rainPixels:diff(a.pixels,r.pixels),classic:diff(c.pixels,d.pixels),strokeCount:a.counts[0],tips:same(a.tips,b.tips)});
   }
   return out;
  }finally{Object.assign(cam,before);cameraZoom=prevZoom;time=prevTime;state.weather.rain=weather;rebirthWoodlandMode=oldMode;}
 };
`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'no-preference'});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errs.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);assert.ok(s.includes('const rebirthWoodlandMode='));await r.fulfill({response:res,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(m,probe+m)});});
  const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.reedWindQA,null,{timeout:65000});
  const animated=await p.evaluate(()=>reedWindQA());
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const reduced=await p.evaluate(()=>reedWindQA());
  console.log(JSON.stringify({width,height,animated,reduced}));
  assert.ok(animated.every(v=>v.roots&&v.counts&&v.classic===0));
  assert.ok(animated.some(v=>v.strokeCount>40&&v.windPixels>320&&v.rainPixels>160&&!v.tips),'visible reeds and rain flex not exercised');
  assert.ok(reduced.every(v=>v.windPixels===0&&v.rainPixels===0&&v.classic===0&&v.tips),'reduced motion still animated');
  assert.deepEqual(animated[3],reduced[3],'off-camera locality changed');
  assert.deepEqual(errs,[]);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
