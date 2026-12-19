'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
let reference='function previousPerch(){drawRavenPerch();}';
if(process.env.BASE_ENGINE){
 const src=fs.readFileSync(process.env.BASE_ENGINE,'utf8'),i=src.indexOf('function drawRavenPerch(){'),j=src.indexOf('function ravenPanel(name)',i);
 assert.ok(i>=0&&j>i);
 reference=src.slice(i,j).replace('function drawRavenPerch(){','function previousPerch(){');
}
const hook=`
 ${reference}
 window.perchQA={
  ready:()=>!!ravenArt.atlas,
  compare(){
   const p=ravenArt.raven_perch,x=ravenPerch.x,y=ravenPerch.y,h=145*p.height/p.width;
   const now=1500000400000,beforeFlight=ravenFlight,beforeField=fieldRaven,
    beforeVisit=state.groveRavenVisit,beforeResident=state.residentClock,
    oldCamera={...cam},oldZoom=cameraZoom,realNow=Date.now,perfOriginal=Object.getOwnPropertyDescriptor(performance,'now');
   const cases=[
    {key:'camp',x:1359,y:1680,z:1.21}, {key:'full',x,y:y-h+40,z:1.1},
    {key:'west-edge',x,y:y-h+40,z:1.1,ox:-.49},
    {key:'east-edge',x,y:y-h+40,z:1.1,ox:.49},
    {key:'north-edge',x,y:y-h+28,z:1.1,oy:-.495},
    {key:'south-edge',x,y:y-h+28,z:1.1,oy:.495},
    {key:'off-side',x:x-115,y:y-h+40,z:1.15,ox:-.49},
    {key:'off-canvas',x:x+100,y:y-h+40,z:1.15,ox:-.69},
    {key:'outbound-without-perch',x:x-1026,y:y-h-300,z:1.13,outbound:2700},
    {key:'outbound-with-perch',x:x-200,y:y-h-80,z:.9,outbound:560},
    {key:'returning-without-perch',x:x-930,y:y-h-270,z:1.11,inbound:9500},
    {key:'return-home',x,y:y-h+20,z:1,inbound:11600},
    {key:'field-away',x,y:y-h+30,z:1.07,field:true},
    {key:'grove-and-field-away',x,y:y-h+30,z:1.07,field:true,grove:true},
    {key:'rotated-context',x,y:y-h+30,z:1.07,rotate:true},
    {key:'non-over-composite',x,y:y-h+30,z:1.07,copy:true},
    {key:'shadow-fallback',x:x-80,y:y-h+30,z:1.07,ox:-.49,shadow:true}
   ];
   Date.now=()=>now;Object.defineProperty(performance,'now',{value:()=>15925,configurable:true});
   const draw=(fn,c)=>{
    ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);
    ctx.translate(W*(.5+(c.ox||0))+.31,H*(.5+(c.oy||0))+.66);
    const z=worldZoom();ctx.scale(z,z);ctx.translate(-c.x,-c.y);
    if(c.rotate)ctx.rotate(.023);
    if(c.copy)ctx.globalCompositeOperation='copy';
    if(c.shadow){ctx.shadowColor='#000';ctx.shadowOffsetX=30;ctx.shadowBlur=5;}
    const normal=()=>[ctx.getTransform().toString(),ctx.globalCompositeOperation,
      ctx.shadowOffsetX,ctx.shadowBlur,ctx.globalAlpha,ctx.imageSmoothingEnabled];
    const before=JSON.stringify(normal()),bounds=rebirthRenderBounds(ctx,2);let calls=0,saves=0;
    const image=ctx.drawImage,save=ctx.save;
    ctx.drawImage=function(...a){calls++;return image.apply(this,a);};
    ctx.save=function(){saves++;return save.call(this);};
    let stable;
    try{fn(bounds);stable=before===JSON.stringify(normal());}
    finally{ctx.drawImage=image;ctx.save=save;ctx.restore();}
    const data=ctx.getImageData(0,0,cv.width,cv.height).data;
    return {data,calls,saves,stable,painted:data.some((a,i)=>i%4===3&&a!==0)};
   };
   try{
    return cases.map(c=>{
     Object.assign(cam,{x:c.x,y:c.y});cameraZoom=c.z;
     fieldRaven=c.field?{}:null;
     state.residentClock=2300;
     state.groveRavenVisit=c.grove?{day:0,start:1000,cut:null}:{day:-1,start:null,cut:null};
     ravenFlight=c.outbound?{kind:'outbound',start:now-c.outbound}:c.inbound?{kind:'inbound',start:now-c.inbound}:null;
     const a=draw(previousPerch,c),b=draw(drawRavenPerch,c);
     const same=a.data.length===b.data.length&&a.data.every((v,i)=>v===b.data[i]);
     return {key:c.key,same,stable:a.stable&&b.stable,painted:a.painted,calls:[a.calls,b.calls],saves:[a.saves,b.saves]};
    });
   }finally{
    Object.assign(cam,oldCamera);cameraZoom=oldZoom;Date.now=realNow;
    if(perfOriginal)Object.defineProperty(performance,'now',perfOriginal);else delete performance.now;
    ravenFlight=beforeFlight;fieldRaven=beforeField;
    state.groveRavenVisit=beforeVisit;state.residentClock=beforeResident;
   }
  }
 };
`;
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),src=await res.text(),mark=' window.__v127Bridge={';
   assert.equal(src.split(mark).length,2);
   await r.fulfill({response:res,body:src.replace(mark,hook+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.perchQA?.ready(),null,{timeout:65000});
  const results=await page.evaluate(()=>window.perchQA.compare());
  console.log(JSON.stringify({width,height,results}));
  assert.ok(results.every(p=>p.same&&p.stable&&p.calls[1]<=p.calls[0]&&p.saves[1]<=p.saves[0]),JSON.stringify(results));
  assert.ok(results.find(r=>r.key==='full').painted);
  for(const k of ['west-edge','east-edge','north-edge','south-edge'])assert.ok(results.find(r=>r.key===k).painted,k);
  assert.ok(results.some(r=>r.calls[0]>0&&r.calls[1]===0));
  assert.ok(results.some(r=>r.key==='outbound-without-perch'&&r.painted&&r.calls[1]===1));
  assert.ok(results.some(r=>r.key==='returning-without-perch'&&r.painted&&r.calls[1]===1));
  assert.deepEqual(errors,[]);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
