'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),{createHash}=require('crypto');
const {chromium}=require('playwright-core');
const hash=b=>createHash('sha256').update(b).digest('hex');
const exact=hash(fs.readFileSync('haigen-engine-v588.js'));
const out=process.env.OUT_DIR;assert.ok(out,'set OUT_DIR to a disposable evidence directory');fs.mkdirSync(out,{recursive:true});
assert.equal(exact,'fe3744e8f0bc5c886949823197ac8efb95c5cd764ce2821f7d686d2c9f868a57','use exact P186 engine');
const url=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8962/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const hook=`
 let qaPathOn=false;
 const qaLakeOutline=new Path2D();
 lakeShape(1,qaLakeOutline);
 window.lakePathQA={
  targets(){
   return [
    {name:'north shore',x:pond.x,y:pond.y-pond.ry*.93},
    {name:'east shore',x:pond.x+pond.rx,y:pond.y},
    {name:'open water',x:pond.x,y:pond.y},
    {name:'camp',x:1500,y:1760}
   ];
  },
  park({x,y}){Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;state.autonomy=false;state.daytime=48;},
  probe(p){
   const i=document.createElement('canvas');i.width=cv.width;i.height=cv.height;const g=i.getContext('2d',{willReadFrequently:true});
   const z=worldZoom(), d=cv.width/W,e=cv.height/H;
   const paint=(variant,s)=>{
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#57704f';g.fillRect(0,0,i.width,i.height);
    g.save();g.setTransform(d*z*s,0,0,e*z*s,d*(W/2-p.x*z*s),e*(H/2-p.y*z*s));g.fillStyle='#609ba6';
    if(variant)g.fill(qaLakeOutline);else{lakeShape(1,g);g.fill();}
    g.save();if(variant)g.clip(qaLakeOutline);else{lakeShape(1,g);g.clip();}
    g.globalAlpha=.46; g.fillStyle='#285261';g.fillRect(pond.x-pond.rx*2,pond.y-pond.ry*2,pond.rx*4,pond.ry*4);
    g.restore();g.restore();return g.getImageData(0,0,i.width,i.height).data;
   };
   let changed=0,pixels=0;
   for(const s of [.91,1,1.27]){
    const a=paint(false,s),b=paint(true,s);pixels+=i.width*i.height;
    for(let j=0;j<a.length;j+=4)if(a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2]||a[j+3]!==b[j+3])changed++;
   }
   return {changed,pixels};
  },
  run(mode,ms){qaPathOn=mode;return new Promise(resolve=>{
   const intervals=[],start=performance.now();let last=null;
   function frame(t){if(last!==null)intervals.push(t-last);last=t;if(performance.now()-start<ms)requestAnimationFrame(frame);else resolve(intervals);}
   requestAnimationFrame(frame);
  });}
 };
`;
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});const results=[];
try{for(const dims of [[844,390,1],[1024,768,2]]){
 const [width,height,deviceScaleFactor]=dims;
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(), body=await response.body();assert.equal(hash(body),exact);
  let s=body.toString();function change(k,v){assert.equal(s.split(k).length,2,k);s=s.replace(k,v);}
  change(' window.__v127Bridge={',hook+' window.__v127Bridge={');
  change("drawDigPatches();lakeShape();ctx.fillStyle=mixColour('#69b6bd','#446b91',nightMix);ctx.fill();","drawDigPatches();ctx.fillStyle=mixColour('#69b6bd','#446b91',nightMix);if(qaPathOn){ctx.beginPath();ctx.fill(qaLakeOutline);}else{lakeShape();ctx.fill();}");
  change('ctx.save();lakeShape();ctx.clip();ctx.imageSmoothingEnabled=true;','ctx.save();if(qaPathOn){ctx.beginPath();ctx.clip(qaLakeOutline);}else{lakeShape();ctx.clip();}ctx.imageSmoothingEnabled=true;');
  await r.fulfill({response,body:s});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.lakePathQA,null,{timeout:90000});
 for(const target of await p.evaluate(()=>lakePathQA.targets())){
  await p.evaluate(v=>lakePathQA.park(v),target);await p.waitForTimeout(3800);
  const pixels=await p.evaluate(v=>lakePathQA.probe(v),target);
  const timings=[];
  for(const mode of [false,true,true,false]){
   await p.evaluate(mode=>lakePathQA.run(mode,550),mode);
   const a=await p.evaluate(mode=>lakePathQA.run(mode,2200),mode), sorted=a.slice().sort((x,y)=>x-y);
   assert.ok(a.length>=4,JSON.stringify(a));
   timings.push({mode,a,p50:sorted[Math.ceil(a.length*.5)-1],p95:sorted[Math.ceil(a.length*.95)-1]});
  }
  if(target.name==='east shore')await p.screenshot({path:out+'/'+width+'-shore.png'});
  const x={dims,target,pixels,timings};results.push(x);console.log(JSON.stringify([dims,target.name,pixels,timings.map(({mode,p50,p95})=>[mode,p50,p95])]));fs.writeFileSync(out+'/lake-path-results.json',JSON.stringify({exact,browser:b.version(),results},null,2));
 }
 assert.deepEqual(errors,[]);await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
