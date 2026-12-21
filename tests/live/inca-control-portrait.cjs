'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use a disposable test origin only');
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   let art;
   for(const blocked of ['standing','thumb']){
    const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
    let blockedFetch=false;
    await page.route(blocked==='standing'?'**/inca_standing.png':'**/inca-control-portrait.webp?*',async r=>{blockedFetch=true;await r.abort();});
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    const badge=page.getByRole('button',{name:'Control Inca',exact:true});
    await badge.waitFor({state:'visible',timeout:65000});
    await page.waitForFunction(()=>document.getElementById('incaPortrait')?.dataset.ready==='1',undefined,{timeout:65000});
    const image=await badge.locator('canvas').evaluate(c=>{
     const pixels=c.getContext('2d').getImageData(0,0,68,68).data;
     let count=0;for(let i=3;i<pixels.length;i+=4)count+=pixels[i]>24?1:0;
     return {pixels:Array.from(pixels),count};
    });
    assert.ok(blockedFetch&&image.count>1000,JSON.stringify({blockedFetch,count:image.count,blocked}));
    const box=await badge.boundingBox();assert.ok(box.width>=44&&box.height>=44);
    if(blocked==='standing')art=image;
    else{
     assert.equal(image.count,art.count);
     let peak=0,total=0,alphaChanges=0;
     for(let i=0;i<image.pixels.length;i+=4){
      const a=image.pixels[i+3],b=art.pixels[i+3];
      alphaChanges+=a!==b?1:0;
      for(let k=0;k<3;k++){
       const delta=Math.abs(image.pixels[i+k]*a-art.pixels[i+k]*b)/255;
       peak=Math.max(peak,delta);total+=delta;
      }
     }
     const mean=total/(68*68*3);
     // One extra image-decode/compositing pass can round a translucent fringe.
     assert.ok(alphaChanges===0&&peak<=2&&mean<=.02,JSON.stringify({peak,mean,alphaChanges}));
     console.log('PASS standing crop parity',width,height,JSON.stringify({peak,mean,alphaChanges}));
    }
    if(blocked==='thumb'){
     await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady,undefined,{timeout:30000});
     await badge.tap();
     assert.equal(await badge.getAttribute('aria-pressed'),'true');
     const haigen=page.getByRole('button',{name:'Control Haigen',exact:true});
     await haigen.tap();assert.equal(await haigen.getAttribute('aria-pressed'),'true');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS Inca portrait',width,height,'blocked '+blocked,image.count+' painted pixels');
    await page.close();
   }
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
