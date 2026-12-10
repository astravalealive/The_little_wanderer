'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8970/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use an isolated game origin');
url.searchParams.set('rebirth','woodland');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
   const p=await b.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';
    assert.equal(s.split(m).length,2);
    await r.fulfill({response,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(m,`
    window.reflectionQA={
     ready:()=>{return !!eastReedSamples.length},
     run:()=>{
      const oldTime=time,oldMode=rebirthWoodlandMode;
      const prevX=cam.x,prevY=cam.y;drawRebirthRushReflections(.9,0);
      const o=rebirthReflectionRushes?.[Math.floor(rebirthReflectionRushes.length/2)];if(!o)throw Error("No surveyed rushes");
      const X=o.x,Y=o.y;cam.x=X;cam.y=Y;
      const cx=Math.round(W/2),cy=Math.round(H/2),z=.90;
      const frame=(t,night)=>{
       time=t;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
       ctx.translate(cx,cy);ctx.scale(z,z);ctx.translate(-X,-Y);
       lakeShape();ctx.fillStyle="#fff";ctx.fill();
       const water=ctx.getImageData(0,0,W,H).data;
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.restore();
       ctx.globalAlpha=.95;ctx.imageSmoothingEnabled=false;
       drawRebirthRushReflections(z,night);
       const restored=ctx.globalAlpha===.95&&!ctx.imageSmoothingEnabled;
       const pixels=ctx.getImageData(0,0,W,H).data;ctx.restore();
       let painted=0,dry=0,above=0,max=0;const debug=[];
       for(let j=0;j<pixels.length;j+=4){
        if(!pixels[j+3])continue;
        const k=j/4,x=X+((k%W)+.5-cx)/z,y=Y+(Math.floor(k/W)+.5-cy)/z;
        if(!water[j+3]){dry++;if(debug.length<8)debug.push([x,y,pixels[j+3]]);}
        if(onLakeIsland(x,y))above++;
        painted++;max=Math.max(max,pixels[j+3]);
       }
       return {pixels,restored,painted,dry,above,max,debug};
      };
      const info=f=>{const {pixels,...rest}=f;return rest;};
      try{
       const a=frame(3000,0),b=frame(3850,0),night=frame(3000,1);
       const real=rebirthReflectionRushes.every(p=>{const q=eastReedSamples[p.n];return q.x===p.x&&q.y===p.y&&safeLakeShallows(p.x,p.y);});
       rebirthWoodlandMode=false;const classic=frame(3000,0).painted;
       return {a:info(a),b:info(b),night:info(night),real,classic,
        changed:a.pixels.some((v,i)=>v!==b.pixels[i]),anchor:[X,Y],count:rebirthReflectionRushes.length};
      }finally{
       time=oldTime;cam.x=prevX;cam.y=prevY;rebirthWoodlandMode=oldMode;
      }
     }
    };
    `+m)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.reflectionQA?.ready(),null,{timeout:65000});
   let a=await p.evaluate(()=>reflectionQA.run());
   console.log(viewport,JSON.stringify(a));
   assert.ok(a.a.painted>300&&a.b.painted>300,'visible reflection from the existing rushes');
   assert.ok(a.a.restored&&a.b.restored);
   assert.equal(a.a.dry+a.b.dry+a.a.above+a.b.above,0,'no reflection spilled onto land');
   assert.ok(a.changed,'water breaks up the reflection in motion');
   assert.ok(a.night.max<a.a.max,'dimmer at night');
   assert.ok(a.real);assert.equal(a.classic,0,'not drawn in Classic');
   await p.emulateMedia({reducedMotion:'reduce'});
   a=await p.evaluate(()=>reflectionQA.run());
   assert.ok(a.a.painted>300&&!a.changed,'reflection respects reduced motion');
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
