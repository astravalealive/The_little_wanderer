'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const hook=`
 window.butterflyQA={
  ready:()=>butterflySpeciesAtlas.complete&&butterflySpeciesAtlas.naturalWidth>0,
  compare(){
   const original=(c,pose)=>{
    const im=butterflySpeciesAtlas,row=Math.min(4,Math.floor(seeded(c.phase+37)*5));
    const f=butterflyFrame(row,butterflyWings(time,c.phase,pose.perched),im.naturalWidth,im.naturalHeight);
    ctx.save();ctx.translate(pose.x,pose.y);ctx.rotate(pose.bank);ctx.imageSmoothingEnabled=true;
    ctx.drawImage(im,f.x,f.y,f.w,f.h,f.dx,f.dy,f.w*f.sx,f.h*f.sy);ctx.restore();
   };
   const views=[[1455,1555,.91],[1260,1650,1.18],[1026,1312,1.18],[960,821,1.18],[-398,-608,1],[995,930,.73]];
   const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
   const results=[];
   const previousCam={...cam},previousZoom=cameraZoom,previousTime=time;
   try{
    for(const [x,y,s] of views){
     Object.assign(cam,{x,y});cameraZoom=s;time=32766.125;
     const z=worldZoom(),hw=W/(2*z),hh=H/(2*z);
     const real=woodlandCritters.filter(c=>c.kind==='butterfly'&&!(c.hiddenUntil>time)&&islandDepth(c.x,c.y)>80&&Math.abs(c.x-x)<1150&&Math.abs(c.y-y)<900)
      .map(c=>[c,butterflyFlightPose(c,time)]);
     const phase=3.23;
     const edge=[
      [{phase},{x:x-hw-5,y:y-hh*.25,bank:.14,perched:false}],
      [{phase},{x:x+hw+5,y:y+hh*.25,bank:-.14,perched:false}],
      [{phase},{x:x+hw*.25,y:y-hh-6,bank:.13,perched:true}],
      [{phase},{x:x-hw*.25,y:y+hh+7,bank:-.09,perched:false}]
     ];
     const draw=(fn,batch)=>{
      ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);
      ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-x,-y);
      let calls=0;const raw=ctx.drawImage;
      ctx.drawImage=function(...args){calls++;return raw.apply(this,args);};
      const state=()=>[ctx.getTransform().toString(),ctx.imageSmoothingEnabled,ctx.globalAlpha,ctx.globalCompositeOperation];
      const before=state();let stable;
      try{for(const [c,p] of batch)fn(c,p);stable=JSON.stringify(before)===JSON.stringify(state());}
      finally{ctx.drawImage=raw;ctx.restore();}
      const data=ctx.getImageData(0,0,cv.width,cv.height).data;
      return {data,calls,stable,painted:data.some((v,i)=>i%4===3&&v>0)};
     };
     for(const [kind,batch] of [['real',real],...edge.map((b,i)=>['edge'+i,[b]])]){
      const a=draw(original,batch),b=draw(drawSpeciesButterfly,batch);
      results.push({view:[x,y,s],kind,equal:same(a.data,b.data),stable:a.stable&&b.stable,painted:a.painted,from:a.calls,to:b.calls});
     }
    }
   }finally{
    Object.assign(cam,previousCam);cameraZoom=previousZoom;time=previousTime;
   }
   return results;
  }
 };
`;
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),marker=' window.__v127Bridge={';assert.equal(s.split(marker).length,2);await r.fulfill({response,body:s.replace(marker,hook+marker)});});
  const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
  await p.goto(url.href);await p.waitForFunction(()=>window.__haigenWorldReady&&window.butterflyQA?.ready(),undefined,{timeout:65000});
  const results=await p.evaluate(()=>window.butterflyQA.compare());
  const real=results.filter(a=>a.kind==='real');
  console.log(JSON.stringify({width,height,results}));
  assert.ok(results.every(a=>a.equal&&a.stable&&a.to<=a.from));
  for(let i=0;i<4;i++)assert.ok(results.some(a=>a.kind==='edge'+i&&a.painted&&a.to===1),'never exercised visible viewport edge '+i);
  assert.ok(real.some(a=>a.painted&&a.to<a.from));
  assert.deepEqual(errors,[]);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
