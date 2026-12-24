'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8966/haigen.html');assert.equal(base.hostname,'127.0.0.1');base.searchParams.set('rebirth','woodland');
const baseline=require('../fixtures/woodland-paint-p333.cjs').trail;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768],[844,390]]){
 const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 const code=s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(k,baseline+`
 window.trailClipQA={
  compare(){
   const w=ctx.canvas.width,h=ctx.canvas.height,saved={x:cam.x,y:cam.y},prior=rebirthWoodlandMode,results=[];
   const views=[
    ['camp',1590,1650,.70],['landing',960,850,.687232],['fractional',1450,1330,.723],
    ['grove',2018,935,.837],['grove-edge',1790,1320,.91],['atlas-edge',100,400,.9],
    ['outside',-680,-550,.673],['ashen-cut',4330,1430,.8],['drowned-cut',6830,5100,.9],
    ['shadow',1450,1600,.7],['blend',1450,1600,.7],['existing-clip',1450,1600,.7],
    ['skew',1450,1600,.7],['classic',1450,1600,.7],['wide',1500,1500,.22]
   ];
   const picture=(v,optimized)=>{
    const [name,x,y,z]=v;Object.assign(cam,{x,y});rebirthWoodlandMode=name!=='classic';
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#486c48';ctx.fillRect(0,0,w,h);
    ctx.setTransform(z,name==='skew'?.012:0,0,z,w/2-x*z+.125,h/2-y*z-.24);
    ctx.imageSmoothingEnabled=true;ctx.globalAlpha=.79;
    if(name==='shadow'){ctx.shadowColor='#24221f88';ctx.shadowBlur=4;ctx.shadowOffsetX=3;}
    if(name==='blend')ctx.globalCompositeOperation='multiply';
    if(name==='existing-clip'){ctx.beginPath();ctx.rect(x-80,y-105,160,210);ctx.clip();}
    let clips=0,saves=0,blits=0;
    const c=ctx.clip,a=ctx.save,d=ctx.drawImage;
    ctx.clip=function(...args){clips++;return c.apply(this,args);};ctx.save=function(...args){saves++;return a.apply(this,args);};
    ctx.drawImage=function(im,...args){if(im===paintedTrails)blits++;return d.call(this,im,...args);};
    try{(optimized?path:qaTrailOld)();}finally{ctx.clip=c;ctx.save=a;ctx.drawImage=d;}
    const state=[ctx.imageSmoothingEnabled,ctx.globalAlpha,ctx.globalCompositeOperation,ctx.shadowBlur,ctx.shadowOffsetX,ctx.getTransform().a,ctx.getTransform().b,ctx.isPointInPath(x,y)];
    ctx.restore();return {data:ctx.getImageData(0,0,w,h).data,clips,saves,blits,state};
   };
   try{
    for(const v of views){const before=picture(v,false),after=picture(v,true);let diff=0;for(let i=0;i<before.data.length;i+=4)if(before.data[i]!==after.data[i]||before.data[i+1]!==after.data[i+1]||before.data[i+2]!==after.data[i+2]||before.data[i+3]!==after.data[i+3])diff++;
    results.push({name:v[0],pixels:before.data.length/4,diff,clip:[before.clips,after.clips],saves:[before.saves,after.saves],blits:[before.blits,after.blits],prior:before.state,after:after.state});}
   }finally{Object.assign(cam,saved);rebirthWoodlandMode=prior;}
   return results;
  },
  micro(){
   const w=ctx.canvas.width,h=ctx.canvas.height,saved={x:cam.x,y:cam.y},prior=rebirthWoodlandMode,results=[];
   try{rebirthWoodlandMode=true;for(const [where,x,y] of [['camp',1590,1650],['landing',960,850]])for(const fast of [false,true,true,false]){
    Object.assign(cam,{x,y});const z=.7,start=performance.now();
    for(let i=0;i<40;i++){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.setTransform(z,0,0,z,w/2-x*z+i*.1,h/2-y*z+i*.13);
     (fast?path:qaTrailOld)();ctx.restore();ctx.getImageData(w>>1,h>>1,1,1);}
    results.push({where,fast,ms:(performance.now()-start)/40});
   }}finally{Object.assign(cam,saved);rebirthWoodlandMode=prior;}return results;
  }
 };
 `+k);
 await r.fulfill({response:res,body:code});});
 await page.goto(base.href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady&&window.trailClipQA,null,{timeout:65000});
 const pixels=await page.evaluate(()=>trailClipQA.compare());console.log('PIXELS',JSON.stringify({width,height,pixels}));assert.ok(pixels.every(v=>v.diff===0&&JSON.stringify(v.prior)===JSON.stringify(v.after)&&v.blits[0]===v.blits[1]));
 assert.ok(pixels.filter(v=>['camp','landing','fractional','existing-clip'].includes(v.name)).some(v=>v.clip[0]>v.clip[1]&&v.saves[0]>v.saves[1]));
 for(const name of ['grove','atlas-edge','outside','ashen-cut','drowned-cut','shadow','blend','skew','classic','wide']){const v=pixels.find(x=>x.name===name);assert.equal(v.clip[0],v.clip[1],name);}
 const micro=await page.evaluate(()=>trailClipQA.micro());console.log('MICRO',JSON.stringify({width,height,micro}));assert.deepEqual(errors,[]);console.log('PASS',width,height);await page.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
