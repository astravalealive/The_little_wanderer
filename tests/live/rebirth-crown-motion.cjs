'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const address=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8934/haigen.html');assert.equal(address.hostname,'127.0.0.1');address.searchParams.set('rebirth','woodland');
(async()=>{
const browser=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});
try{
 for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(mark,`
    window.crownQA={
     start(){
      state.autonomy=false;state.resting=false;state.daytime=55;
      const p=objects.find(o=>o.type==='tree'&&rbWoodland(o.x,o.y)&&rebirthWoodlandWeight(o.x,o.y)>.8&&
       incaLand(o.x,o.y+120)&&!campsiteProtected(o)&&!state.removed.includes(o.id));
      if(!p)throw Error('No safe canopy test position');
      state.x=p.x;state.y=p.y+120;focusGameSiblingCamera(state);
      return [p.x,p.y];
     },
     brush(){
      const x=state.x,y=state.y;return {value:rebirthCrownSway(x,y,136),alt:rebirthCrownSway(x+180,y+70,136)};
     },
     visible(){
      let transforms=0;const transform=ctx.transform;
      ctx.transform=function(a,b,c,d,e,f){if(a===1&&b===0&&c!==0&&d===1&&f===0)transforms++;return transform.apply(this,arguments);};
      try{draw();}finally{ctx.transform=transform;}
      return transforms;
     },
     exact(){
      // Real Canvas compares synthetic transparent silhouette's stationary lower slice.
      const cv=document.createElement('canvas');cv.width=cv.height=140;
      const g=cv.getContext('2d');g.fillStyle='#597249';g.beginPath();g.ellipse(68,44,42,32,0,0,Math.PI*2);g.fill();
      g.fillStyle='#624d30';g.fillRect(61,60,12,69);
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;
      const get=()=>Array.from(ctx.getImageData(0,0,156,144).data);
      ctx.clearRect(0,0,156,144);ctx.drawImage(cv,7,2,140,140);
      const steady=get();
      ctx.clearRect(0,0,156,144);
      drawRebirthBentCrown(cv,0,0,140,140,7,2,140,140,4,.5);
      const moved=get();
      ctx.restore();
      let upper=0,lower=0;
      for(let i=0;i<moved.length;i++)if(moved[i]!==steady[i]){
       if(i<156*4*72)upper++;
       else lower++;
      }
      return {upper,lower};
     },
     classic(){const before=rebirthWoodlandMode;try{rebirthWoodlandMode=false;return this.visible();}finally{rebirthWoodlandMode=before;}}
    };
   `+mark)});});
  await page.goto(address.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.crownQA,undefined,{timeout:65000});
  await page.evaluate(()=>crownQA.start());
  await page.waitForFunction(()=>crownQA.visible()>0,undefined,{timeout:15000});
  const wind=await page.evaluate(()=>crownQA.brush());
  assert.ok(Number.isFinite(wind.value)&&Math.abs(wind.value)<=4.2);
  assert.notEqual(wind.value,wind.alt);
  const exact=await page.evaluate(()=>crownQA.exact());assert.ok(exact.upper>250);assert.equal(exact.lower,0);
  assert.equal(await page.evaluate(()=>crownQA.classic()),0);
  await page.waitForTimeout(350);
  if(process.env.REBIRTH_QA_OUT){fs.mkdirSync(process.env.REBIRTH_QA_OUT,{recursive:true});await page.screenshot({path:process.env.REBIRTH_QA_OUT+'/crown-'+viewport.width+'x'+viewport.height+'.png'});}
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>crownQA.brush().value===0&&crownQA.visible()===0);
  assert.deepEqual(errors,[]);
  console.log('PASS native Canvas fixed lower pixels, visible elastic crowns and reduced motion',viewport,JSON.stringify(exact));
  await page.close();
 }
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
