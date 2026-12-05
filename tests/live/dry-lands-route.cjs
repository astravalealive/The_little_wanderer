// Keep the legacy Dry Lands trail out of the sea and connected on dry ground.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
   path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),js=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(js.includes(mark));
   await r.fulfill({response,body:js.replace(mark,`
    window.dryQA={
     stage(x,y,name='haigen'){
      controlledSibling=name;state.autonomy=false;state.resting=false;state.daytime=48;state.weather.rain=0;
      if(name==='inca')Object.assign(incaActor,{x,y,ready:true,autonomy:false,room:null,napping:false});
      else Object.assign(state,{x,y});
      cam.x=x;cam.y=y;cameraLastPanAt=performance.now();cameraDetached=true;
     },
     audit(){
      const c=document.createElement('canvas');c.width=c.height=2600;
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(paintedTrails,0,0);
      const src=g.getImageData(0,0,2600,2600).data;
      const raw=(x,y)=>src[(Math.round(y/3)*2600+Math.round(x/3))*4+3];
      function alpha(x,y){
       const pose={x:cam.x,y:cam.y};
       ctx.save();try{cam.x=x;cam.y=y;ctx.setTransform(1,0,0,1,-x,-y);ctx.clearRect(x,y,1,1);path();
        return ctx.getImageData(0,0,1,1).data[3];
       }finally{Object.assign(cam,pose);ctx.restore();}
      }
      const ocean=[];
      for(let y=4401;y<=7200;y+=18){
       // Find strong original trail pixels, even where the coastline now curves away.
       let x=0;for(let u=6762;u<7056;u+=3)if(raw(u,y)>140&&islandDepth(u,y)<-105){x=u;break;}
       if(x)ocean.push({x,y,raw:raw(x,y),alpha:alpha(x,y),blocked:blockedBySolid(x,y)});
      }
      let samples=0;const errors=[];
      for(let i=1;i<dryLandsLoop.length;i++){
       const a=dryLandsLoop[i-1],b=dryLandsLoop[i],n=Math.ceil(dist(a,b)/7);
       for(let j=0;j<=n;j++){
        const x=a.x+(b.x-a.x)*j/n,y=a.y+(b.y-a.y)*j/n;
        const seg=ashenTrailSegments.get(Math.floor(x/saltwickTileSize)+','+Math.floor(y/saltwickTileSize));
        samples++;
        if(!autoStand(x,y)||islandDepth(x,y)<95||easternRiverDepth(x,y)<0||emberLavaAt(x,y)||!ashenTrailPixel(x,y,seg))errors.push([x,y]);
       }
      }
      return {ocean,samples,errors,widths:roadRoutes.length===roadWidths.length,
       tie:[[6818,3860],[6828,3900],[6710,3900],[5790,4020],[5200,3720],[5175,3760]].map(([x,y])=>alpha(x,y))};
     },
     walk(name){
      const route=[[6645,2441],[6620,2540],[6640,2660],[6710,2880],[6728,3000],[6760,3200],[6785,3400],[6810,3600],[6818,3800],
       ...dryLandsLoop.map(p=>[p.x,p.y]),[5175,3760],[5078,3900],[4800,4200]];
      if(name==='inca')route.reverse();
      this.stage(...route[0],name);
      const actor=name==='inca'?incaActor:state;let passed=0;
      try{
       for(const [x,y] of route.slice(1)){
        for(let i=0;i<450&&Math.hypot(x-actor.x,y-actor.y)>4;i++){
         const dx=x-actor.x,dy=y-actor.y,d=Math.hypot(dx,dy),s=Math.min(1,d/9);joy.x=dx/d*s;joy.y=dy/d*s;
         if(name==='inca')tickInca(32);else update(32);
        }
        if(Math.hypot(x-actor.x,y-actor.y)>4)return {passed,dest:[x,y],at:[actor.x,actor.y]};
        passed++;
       }
       return {passed};
      }finally{joy.x=joy.y=0;controlledSibling='haigen';}
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady&&window.dryQA,null,{timeout:65000});
  const q=await page.evaluate(()=>dryQA.audit());assert.ok(q.ocean.length>100);assert.ok(q.ocean.every(p=>!p.alpha&&p.blocked));
  assert.ok(q.samples>250);assert.deepEqual(q.errors,[]);assert.ok(q.widths);assert.ok(q.tie.every(x=>x>85),JSON.stringify(q.tie));
  for(const name of ['haigen','inca'])assert.deepEqual(await page.evaluate(n=>dryQA.walk(n),name),{passed:24});
  if(process.env.DRY_LANDS_OUT){
   fs.mkdirSync(process.env.DRY_LANDS_OUT,{recursive:true});
   await page.evaluate(()=>dryQA.stage(6777,3900));
   await page.waitForTimeout(220);
   await page.screenshot({path:path.join(process.env.DRY_LANDS_OUT,profile+'-dry-lands.png')});
  }
  assert.deepEqual(errors,[]);
  console.log(profile,JSON.stringify({trimmed:q.ocean.length,dry:q.samples,paint:q.tie,walkedInEachDirection:24}));
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
