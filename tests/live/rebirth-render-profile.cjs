'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const out=process.env.OUT_DIR;assert.ok(out,'set OUT_DIR to a disposable evidence directory');fs.mkdirSync(out,{recursive:true});
const base=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8962/haigen.html');
assert.equal(base.hostname,'127.0.0.1');base.searchParams.set('rebirth','woodland');
const sourceRoot=process.env.FIXTURES||path.resolve(__dirname,'../..');
const {createHash}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(path.join(sourceRoot,'haigen-version.json')));
const exactEngine=hash(fs.readFileSync(path.join(sourceRoot,'haigen-engine-v588.js')));
const fixtures=fs.readFileSync(path.join(sourceRoot,'tests/live/rebirth-landscape-camera.cjs'),'utf8');
const route=fixtures.slice(fixtures.indexOf('     route(){'),fixtures.indexOf('     read(){'));
assert.ok(route.includes('No dry walkthrough route'));
const pause=ms=>new Promise(r=>setTimeout(r,ms)), dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const w=844,h=390,viewport={width:w,height:h};
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 const attach=async()=>{const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await ctx.newPage();await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));return p;};
 const ready=p=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__v127Bridge?.snapshot(),undefined,{timeout:65000});
 try {
  if(process.env.BLANK_CONTROL){
   const blank=await attach();
   const values=await blank.evaluate(()=>new Promise(resolve=>{
    const a=[];let last=null,start=null;
    function tick(t){if(start===null)start=t;if(last!==null)a.push(t-last);last=t;if(t-start>=4500)resolve(a);else requestAnimationFrame(tick);}
    requestAnimationFrame(tick);
   }));
   fs.writeFileSync(path.join(out,'blank-control.json'),JSON.stringify(values));await blank.context().close();
  }
  let plan;
  if(process.env.KNOWN_ROUTE)plan=JSON.parse(fs.readFileSync(process.env.KNOWN_ROUTE));
  else {
  const planPage=await attach();
  await planPage.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);await r.fulfill({response,body:s.replace(m,' window.qaRoute={'+route+'};'+m)});});
  await planPage.goto(base.href,{waitUntil:'domcontentloaded'});await ready(planPage);
  plan=await planPage.evaluate(()=>window.qaRoute.route());assert.ok(dist(plan.start,plan.end)>370);await planPage.context().close();fs.writeFileSync(path.join(out,'route.json'),JSON.stringify(plan,null,2));console.log('Planned unmodified entry route',JSON.stringify(plan));
  }

  const shots=[];
  for(const mode of (process.env.MODES||'timing').split(',')){
   const p=await attach();let receivedEngine;
   const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.message);});
   p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errs.push(e.text());});
   if(mode==='timing') await p.addInitScript(()=>{
    const samples=[];let label='startup',prev=null;
    window.frameBaseline={mark(s){prev=null;label=s;},read(){return samples;}};
    function observe(ts){if(prev!==null)samples.push([label,ts-prev]);prev=ts;requestAnimationFrame(observe);}
    requestAnimationFrame(observe);
   });
   let profileEngine=exactEngine;
   if(process.env.BREAKDOWN)await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),original=await response.body();
    assert.equal(hash(original),exactEngine,'input engine unchanged');
    let inject=fs.readFileSync(path.join(__dirname,'rebirth-render-profile-hook.js'),'utf8');
    const variant=process.env.BUTTERFLY_TRIAL;
    if(variant&&variant!=='base'){
     assert.ok(['geometry','interleaved'].includes(variant),'unknown butterfly trial variant');
     const hooks=require('./rebirth-butterfly-paint-trial.cjs').optionalHook(original.toString('utf8'));
     inject+='\n'+hooks.geom+'\n';
     if(variant==='geometry')inject+='drawSpeciesButterfly=(c,pose)=>trialButterflyGeometry(c,pose,ctx);\n';
     else inject+=hooks.legacy+'\nlet labOn=false;window.labToggle=v=>{labOn=v;idleTime=0;};drawSpeciesButterfly=(c,pose)=>(labOn?trialButterflyGeometry:trialButterflyBaseline)(c,pose,ctx);\n';
    }
    let src=original.toString('utf8');
    const impact=(key,val)=>{assert.equal(src.split(key).length,2,key);src=src.replace(key,val);};
    impact(' window.__v127Bridge={',inject+' window.__v127Bridge={');
    impact('drawLakeFish();','{const q=performance.now();drawLakeFish();qaSectionEnd(1,q);}');
    impact('drawLakeSurfaceLight();','{const q=performance.now();drawLakeSurfaceLight();qaSectionEnd(1,q);}');
    impact(' drawables.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());if(meadow)',' {const a=performance.now();drawables.sort((a,b)=>a.y-b.y);qaSectionEnd(2,a);const b=performance.now();drawables.forEach(o=>o.draw());qaSectionEnd(3,b);}if(meadow)');
    impact('function draw(){if(frostholdRoom){drawFrostholdRoom();return}ensureWorldLocator();','function draw(){if(frostholdRoom){drawFrostholdRoom();return}const qaHudStart=performance.now();ensureWorldLocator();');
    impact('}ctx.clearRect(0,0,W,H);const zoom=worldZoom();','}qaSectionEnd(6,qaHudStart);ctx.clearRect(0,0,W,H);const zoom=worldZoom();');
    profileEngine=hash(Buffer.from(src));await r.fulfill({response,body:src});
   });
   p.on('response',r=>{if(new URL(r.url()).pathname==='/haigen-engine-v588.js') receivedEngine=r.body().then(hash);});
   await p.goto(base.href,{waitUntil:'domcontentloaded'});await ready(p);
   assert.equal(await receivedEngine,profileEngine,'observed engine matches selected profile');
   const read=()=>p.evaluate(()=>{const {x,y,scene,controlledSibling,phase}=window.__v127Bridge.snapshot();return {x,y,scene,controlledSibling,phase};});
   const cdp=await p.context().newCDPSession(p), joystick=await p.locator('#joy').boundingBox();
   const j={x:joystick.x+joystick.width/2,y:joystick.y+joystick.height/2,r:joystick.width*.42};
   const contact=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
   await contact('touchStart',j.x,j.y);
   await contact('touchMove',j.x+j.r*.35,j.y);await pause(100);await contact('touchEnd');
   const start=await read();assert.ok(dist(start,plan.start)<220,JSON.stringify({start,planned:plan.start}));
   if(process.env.DIAG&&mode==='timing') await p.evaluate(()=>{
    const d=window.__haigenPerfDiag;if(!d)throw Error('Engine diagnostics unavailable');
    const rows={};let phase='warmup';
    window.baselineDiag={
     record(){rows[phase]={frames:d.frames,updateTotalMs:d.updateMs,drawTotalMs:d.renderMs,updateAverageMs:d.updateMs/Math.max(1,d.frames),drawAverageMs:d.renderMs/Math.max(1,d.frames),last60FrameWorkAverageMs:d.frameMs.reduce((n,v)=>n+v,0)/Math.max(1,d.frameMs.length)};return rows;},
     mark(label){this.record();phase=label;Object.assign(d,{frames:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],lastFrame:0,lastPanel:0});}
    };
    d.renderPanel=()=>{};d.enabled=true;window.baselineDiag.mark('warmup');
   });
   const mark=s=>mode==='timing'?p.evaluate(s=>{window.frameBaseline.mark(s);window.baselineDiag?.mark(s);window.breakdownQA?.mark(s);},s):Promise.resolve();
   const frames=path.join(out,'frames');
   if(mode==='video'){
    fs.mkdirSync(frames,{recursive:true});
    cdp.on('Page.screencastFrame',e=>{void cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});if(!Number.isFinite(e.metadata.timestamp))return;const f='frame-'+String(shots.length).padStart(6,'0')+'.jpg';shots.push({name:f,ts:e.metadata.timestamp});fs.writeFileSync(path.join(frames,f),Buffer.from(e.data,'base64'));});
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:w,maxHeight:h,everyNthFrame:1});
   }
   await pause(mode==='timing'?1500:500);
   if(process.env.CPU_PROFILE){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:2000});await cdp.send('Profiler.start');}
   async function altern(label){
    for(const [i,v] of [false,true,true,false,true,false,false,true].entries()){
     await p.evaluate(v=>window.labToggle(v),v);await pause(350);
     await mark(label+'_'+i+'_'+(v?'geometry':'baseline'));await pause(3000);
    }
    await p.evaluate(()=>window.labToggle(false));
   }
   const trial=process.env.BUTTERFLY_TRIAL;
   if(trial)assert.ok(process.env.BREAKDOWN&&mode==='timing','butterfly trials require breakdown in timing mode');
   const idleStart=await read();await mark('camp_idle');if(trial==='interleaved')await altern('camppair');else await pause(mode==='timing'?(trial?7000:12000):4500);
   assert.ok(dist(idleStart,await read())<1,'manual player moved during camp idle');
   let travel=0,prev=idleStart,maxStep=0;
   await mark('touch_route');
   for(const [leg,target] of plan.route.entries()){
    await contact('touchStart',j.x,j.y);
    let ok=false;
    try{
     for(let tries=0;tries<180;tries++){
      const r=await read(),err=dist(r,target),step=dist(r,prev);
      maxStep=Math.max(step,maxStep);travel+=step;prev=r;
      if(err<17){ok=true;break;}
      const gain=Math.min(.95,Math.max(.32,err/47));
      await contact('touchMove',j.x+(target.x-r.x)/err*j.r*gain,j.y+(target.y-r.y)/err*j.r*gain);await pause(40);
     }
    }finally{await contact('touchEnd');}
    assert.ok(ok,JSON.stringify({leg,target,prev}));
   }
   await pause(330);const end=await read();assert.ok(dist(end,plan.end)<32&&travel>370,JSON.stringify({travel,end,expected:plan.end}));
   await mark('wreck_idle');if(trial==='interleaved')await altern('wreckpair');else await pause(mode==='timing'?(trial?7000:12000):4000);
   assert.ok(dist(end,await read())<1,'manual player moved during wreck idle');assert.deepEqual(errs,[]);
   if(process.env.CPU_PROFILE){const {profile}=await cdp.send('Profiler.stop');fs.writeFileSync(path.join(out,'cpu-profile.json'),JSON.stringify(profile));await cdp.send('Profiler.disable');}
   const result={mode,viewport,dpr:1,address:base.href,version:manifest,engineSHA256:exactEngine,browser:browser.version(),travel,maxStep,start,end,routeLegs:plan.route.length};
   if(mode==='timing'){
    if(process.env.DIAG) result.engineDiagnostic=await p.evaluate(()=>window.baselineDiag.record());
    if(process.env.BREAKDOWN)result.sections=await p.evaluate(()=>window.breakdownQA.read());
    result.intervals=await p.evaluate(()=>window.frameBaseline.read());const target=1000/60;
    const quantile=(a,q)=>a[Math.min(a.length-1,Math.ceil(q*a.length)-1)];
    result.phases={};for(const label of [...new Set(result.intervals.map(p=>p[0]))]){
     const values=result.intervals.filter(p=>p[0]===label).map(p=>p[1]);const sorted=values.slice().sort((a,b)=>a-b);
     result.phases[label]={sampleCount:values.length,totalMs:values.reduce((a,b)=>a+b,0),p50:quantile(sorted,.5),p95:quantile(sorted,.95),p99:quantile(sorted,.99),largest:sorted.at(-1),intervalsOver25ms:values.filter(t=>t>25).length,estimatedMissed60HzSlots:values.reduce((n,t)=>n+Math.max(0,Math.round(t/target)-1),0)};
    }
   }else{
    await cdp.send('Page.stopScreencast');assert.ok(shots.length>60,JSON.stringify({shots:shots.length}));result.frames=shots.length;result.captureDuration=shots.at(-1).ts-shots[0].ts;
    const quote=s=>"'"+s.replaceAll("'","'\\''")+"'";
    const list=shots.flatMap((s,i)=>['file '+quote(path.join(frames,s.name)),...(i+1<shots.length?['duration '+Math.max(.001,shots[i+1].ts-s.ts).toFixed(6)]:[])]);
    fs.writeFileSync(path.join(out,'frames.ffconcat'),'ffconcat version 1.0\n'+list.join('\n')+'\n');
    fs.writeFileSync(path.join(out,'capture-frames.json'),JSON.stringify(shots));
   }
   fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify(result,null,2));if(result.intervals)delete result.intervals;console.log(JSON.stringify(result));
   await p.context().close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
