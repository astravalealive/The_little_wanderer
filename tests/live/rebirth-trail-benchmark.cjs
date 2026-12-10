'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8895/haigen.html');assert.equal(url.hostname,'127.0.0.1');
url.searchParams.set('rebirth','woodland');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(source.split(mark).length,2);
   assert.ok(source.includes('rebirthWoodlandMode&&drawRebirthLandingPath'));
   const patched=source.replace('rebirthWoodlandMode&&drawRebirthLandingPath','rebirthBenchFast&&drawRebirthLandingPath')
    .replace('rebirthWoodlandMode?rebirthRenderBounds(ctx,12):null','rebirthBenchFast?rebirthRenderBounds(ctx,12):null');
   await r.fulfill({response,body:patched.replace(mark,`
    let rebirthBenchFast=true;
    window.rebirthTrailQA={
     ready:()=>paintedTrailsReady,
     compare(){
      const target=ctx.canvas,results=[],view=[[1590,1650,.70],[960,732,.687232],[2018,935,.837],[410,430,.554],[1430,1160,.723],[1700,1810,.563],[-680,-550,.673],[2690,2410,.483],[6125,2477,.531]];
      for(const [x,y,z] of view){
       const picture=mode=>{
        rebirthBenchFast=mode;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,target.width,target.height);
        ctx.setTransform(z,0,0,z,target.width/2-x*z+.125,target.height/2-y*z-.24);
        let sourcePixels=0,stamps=0;
        const drawImage=ctx.drawImage,fillRect=ctx.fillRect;
        try{
         ctx.drawImage=function(image,...v){
          if(image===paintedTrails)sourcePixels=v.length===8?v[2]*v[3]:image.naturalWidth*image.naturalHeight;
          return drawImage.call(this,image,...v);
         };
         path();ctx.fillRect=function(...v){stamps++;return fillRect.apply(this,v);};drawLandingPath();
        }finally{ctx.drawImage=drawImage;ctx.fillRect=fillRect;ctx.restore();}
        return {data:ctx.getImageData(0,0,target.width,target.height).data,sourcePixels,stamps};
       };
       const baseline=picture(false),optimized=picture(true),old=baseline.data,next=optimized.data;let mismatch=0,visible=0;
       for(let i=0;i<old.length;i+=4){
        if(old[i+3])visible++;
        if(old[i]!==next[i]||old[i+1]!==next[i+1]||old[i+2]!==next[i+2]||old[i+3]!==next[i+3])mismatch++;
       }
       results.push({x,y,z,pixels:old.length/4,visible,mismatch,source:[baseline.sourcePixels,optimized.sourcePixels],stamps:[baseline.stamps,optimized.stamps]});
      }
      rebirthBenchFast=true;
      return results;
     },
     micro(){
      const out=[];
      for(const [where,x,y] of [['camp',1590,1650],['landing',960,732]]){
       for(const fast of [false,true,true,false]){
        rebirthBenchFast=fast;const start=performance.now(),z=.69,w=ctx.canvas.width,h=ctx.canvas.height;
        for(let i=0;i<30;i++){
         ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
         ctx.setTransform(z,0,0,z,w/2-x*z+i*.1,h/2-y*z+i*.13);
         path();drawLandingPath();ctx.restore();ctx.getImageData(w>>1,h>>1,1,1);
        }
        out.push({where,fast,ms:+((performance.now()-start)/30).toFixed(3)});
       }
      }
      rebirthBenchFast=true;return out;
     }

     bench(mode,where){
      rebirthBenchFast=mode;
      const p=where==='landing'?shipEntrance(landingSite()):{x:cottage.x+90,y:cottage.y+150};
      Object.assign(state,p,{autonomy:false,resting:false,daytime:55});focusGameSiblingCamera(state);
      window.__haigenPerfDiag={enabled:true,frames:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],lastFrame:0,lastPanel:0,renderPanel(){}};
     },
     reset(){
      Object.assign(window.__haigenPerfDiag,{frames:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],lastFrame:0,lastPanel:0});
     },
     finish(){
      const d=window.__haigenPerfDiag;d.enabled=false;const a=d.frameGapMs.filter(v=>v>0).sort((x,y)=>x-y),p=n=>a[Math.ceil(a.length*n)-1]||0;
      return {frames:d.frames,p50:+p(.5).toFixed(2),p95:+p(.95).toFixed(2),render:+(d.renderMs/Math.max(1,d.frames)).toFixed(2)};
     }
    };
   `+mark)});});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rebirthTrailQA?.ready(),undefined,{timeout:65000});
  const pixels=await page.evaluate(()=>rebirthTrailQA.compare());
  assert.ok(pixels.filter(p=>p.visible>300).length>=4,JSON.stringify(pixels));
  assert.ok(pixels.filter(p=>p.source[1]<p.source[0]).length>=5);
  assert.ok(pixels.every(p=>p.stamps[1]<=p.stamps[0])&&pixels.some(p=>p.stamps[1]===0));
  const mismatches=pixels.reduce((n,p)=>n+p.mismatch,0);
  console.log('PIXELS',JSON.stringify({width,height,pixels,mismatches}));
  const records=[];
  if(process.env.REBIRTH_QA_MICRO){records.push(...await page.evaluate(()=>rebirthTrailQA.micro()));}else
  for(const where of ['camp','landing']){
   for(const fast of [false,true,true,false]){
    await page.evaluate(([m,w])=>rebirthTrailQA.bench(m,w),[fast,where]);
    await page.waitForTimeout(850);
    await page.evaluate(()=>rebirthTrailQA.reset());
    await page.waitForTimeout(2200);
    const values=await page.evaluate(()=>rebirthTrailQA.finish());assert.ok(values.frames>=10);records.push({fast,where,...values});
   }
  }
  assert.deepEqual(errors,[]);
  console.log(process.env.REBIRTH_QA_MICRO?'MICRO':'PACE',JSON.stringify({width,height,records}));
  assert.equal(mismatches,0,'visible trail pixels must remain identical');
  await page.close();
 }
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
