'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8936/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
url.searchParams.set('rebirth','woodland');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=process.env.CANDIDATE_JS?fs.readFileSync(process.env.CANDIDATE_JS,'utf8'):await response.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response,body:s.replace(marker,`
    window.landingFootpathQA=()=>{
     const p=landingSite(),lookout=state.haigenLookout||p,art=bakeRebirthLandingTrail(p,lookout),g=art.c.getContext('2d');
     const alpha=(x,y)=>{
      const u=Math.round((x-art.x0)*2),v=Math.round((y-art.y0)*2);
      return u<0||v<0||u>=art.c.width||v>=art.c.height?0:g.getImageData(u,v,1,1).data[3];
     };
     const checks=[.20,.29,.38,.47,.56,.65,.74].map(t=>{
      const q=rebirthLandingFootpathPoint(p,t);
      return {t,centre:alpha(q.x,q.y),left:alpha(q.x-33,q.y),right:alpha(q.x+33,q.y),dry:lakeLevel(q.x,q.y)>1.025,walk:incaLand(q.x,q.y)};
     });
     const entrance=shipEntrance(p),end=rebirthLandingFootpathPoint(p,1),drawImage=ctx.drawImage;
     const oldCamera={x:cam.x,y:cam.y};let count=0;
     ctx.save();ctx.drawImage=()=>{count++;};
     let visible,offscreen,reused;
     try{
      ctx.setTransform(1,0,0,1,ctx.canvas.width/2-p.x,ctx.canvas.height/2-(p.y+360));
      drawRebirthLandingPath(ctx,p,lookout);visible=count;
      const held=rebirthLandingTrail.art;
      drawRebirthLandingPath(ctx,p,lookout);reused=held===rebirthLandingTrail.art&&count===visible+1;
      ctx.setTransform(1,0,0,1,-7000,-7000);
      drawRebirthLandingPath(ctx,p,lookout);offscreen=count-(visible+1);
     }finally{ctx.drawImage=drawImage;ctx.restore();Object.assign(cam,oldCamera);}
     return {checks,sameSill:dist(entrance,end)<.01,relocated:rebirthLandingFootpath({...p,x:p.x+80}),visible,offscreen,reused};
    };
   `+marker)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.landingFootpathQA,null,{timeout:45000});
  const v=await page.evaluate(()=>landingFootpathQA());
  assert.ok(v.checks.every(p=>p.dry&&p.walk&&p.centre>p.left+18&&p.centre>p.right+18),JSON.stringify(v));
  assert.ok(v.sameSill&&!v.relocated&&v.visible===1&&v.offscreen===0&&v.reused,JSON.stringify(v));
  assert.deepEqual(errors,[]);
  console.log('PASS: dry readable clay trail reaches unchanged stair sill, handles the standard landing only, and reuses one cached visible blit.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
