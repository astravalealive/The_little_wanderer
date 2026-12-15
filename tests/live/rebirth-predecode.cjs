'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=process.env.FIXTURES||path.resolve(__dirname,'../..'), file='haigen-engine-v588.js', original=fs.readFileSync(path.join(root,file),'utf8');
const html=fs.readFileSync(path.join(root,'haigen.html'),'utf8'), engine=crypto.createHash('sha256').update(original).digest('hex'), gate=' window.__v127Bridge={';
assert.ok(html.includes(file+'?v=sha-'+engine.slice(0,12)));assert.equal(original.split(gate).length,2);
const src=fs.readFileSync(path.join(root,'tests/live/rebirth-landscape-camera.cjs'),'utf8'), route=src.slice(src.indexOf('     route(){'),src.indexOf('     read(){'));
assert.ok(route.includes('No dry walkthrough route'));
const pool=process.env.ROUTE==='lake';
const fieldRoute=pool?route.replace('end={x:foot.x,y:foot.y+89}','end=this.lakeFinish(start)').replace('y<=1770','y<=2010'):route;
const probe=`
 window.motionQA={${fieldRoute}
  lakeFinish(start){
   for(let y=1620;y<=1760;y+=20){const bank=eastLakeShoreAtY(y)?.x;if(!Number.isFinite(bank))continue;
    for(let x=Math.ceil(bank)+65;x<bank+145;x+=7){
     if(Math.hypot(start.x-x,start.y-y)>220&&walkingLakeLevel(x-155,y)<1&&[[-43,0],[-30,0],[-14,0],[0,0],[14,0],[0,-14],[0,14]].every(([dx,dy])=>autoStand(x+dx,y+dy)&&incaLand(x+dx,y+dy)))return {x,y};
    }
   }
   throw Error('No dry camp-facing shoreline target');
  },
  setStart(){const p={x:cottage.x+90,y:cottage.y+150};if(!autoStand(p.x,p.y)||!incaLand(p.x,p.y))throw Error('No dry camp start');
    Object.assign(state,{...p,autonomy:false,resting:false});focusGameSiblingCamera(state);return this.read();},
  ready(){return landingWreck.complete&&landingWreck.naturalWidth>0;},
  warmStart(enabled){
   const urls=[['rabbit',adultDylanAtlas],['merchant',wandererArt]];
   const log=window.decodeTrial={readyAt:performance.now(),attempts:[],state:enabled?'scheduled':'control'};
   if(!enabled)return;
   // Non-blocking trial: one existing, fully fetched image at a time, at most two.
   setTimeout(async ()=>{
    try{
     log.state='started';
     const expires=performance.now()+1000;
     for(const [id,im] of urls){
      const row={id,start:performance.now(),knownSrc:!!im.src};log.attempts.push(row);
      if(performance.now()>expires||document.visibilityState!=='visible'||!im.complete||!im.naturalWidth||typeof im.decode!=='function'){row.status='skipped';continue;}
      row.decodedBytes=im.naturalWidth*im.naturalHeight*4;
      performance.mark('predecodeTrial/'+id+'/begin');
      try{await im.decode();row.status='resolved';}catch(e){row.status='rejected';}
      row.end=performance.now();performance.mark('predecodeTrial/'+id+'/end');
     }
     log.state='done';
    }catch(e){log.state='fallback';}
   },0);
  },
  async rgbaCheck(){
   const ans={};
   for(const [name,im] of [['rabbit',adultDylanAtlas],['merchant',wandererArt]]){
    if(!im.complete||!im.naturalWidth){ans[name]=null;continue;}
    const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(im,0,0);
    const data=g.getImageData(0,0,c.width,c.height).data;
    const b=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
    ans[name]={w:c.width,h:c.height,sha:[...b].map(x=>x.toString(16).padStart(2,'0')).join('')};
   }
   return ans;
  },
  read(){return {x:state.x,y:state.y,dry:incaLand(state.x,state.y),indoors:!!campDoorRoom,day:1+Math.floor(state.daytime/180),build:state.campTier};},
  samples(on,phases){
   const diag=window.__haigenPerfDiag;
   if(!on){this.running=false;diag.enabled=false;return {gaps:this.values,phases:phases?{frames:diag.frames,renderMean:diag.renderMs/diag.frames,updateMean:diag.updateMs/diag.frames}:undefined};}
   if(phases)Object.assign(diag,{enabled:true,frames:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],lastFrame:0,lastPanel:0,renderPanel(){}});
   this.running=true;this.values=[];let prev;
   const next=t=>{if(!this.running)return;if(prev!==undefined){this.values.push(t-prev);}prev=t;requestAnimationFrame(next);};requestAnimationFrame(next);
  }
 };
`;
const url=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), pct=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.ceil(p*a.length)-1],
metric=a=>({count:a.length,median:pct(a,.5),p95:pct(a,.95),over100:a.filter(x=>x>100).length});
const seed={worldLayout:3000,x:960,y:821,daytime:154*180+43,autonomy:false,campTier:2,campClearingDone:true,wood:12,food:4,health:95,energy:92,hunger:83,structures:[{kind:'campfire',x:1522,y:1833,lit:true,loaded:true,fuel:1200}],lastSavedAt:Date.now(),grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879},house:{x:852,y:2202,stage:3},garden:{paid:2,purse:0},actors:{kev:{x:1380,y:1879,food:83,energy:92},nanny:{x:1664,y:1879,food:80,energy:88}}}};
(async()=>{
 if(process.env.OUT_DIR)fs.mkdirSync(process.env.OUT_DIR,{recursive:true});
 assert.ok(!process.env.TRACE||process.env.OUT_DIR,'Set OUT_DIR when tracing');
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE});
 try{
  const gpu=await browser.newBrowserCDPSession();const info=(await gpu.send('SystemInfo.getInfo')).gpu;
  console.error(JSON.stringify({version:browser.version(),engine,devices:info.devices,canvas:info.featureStatus['2d_canvas'],compositing:info.featureStatus.gpu_compositing}));
  await gpu.detach();
  for(const [width,height] of [[844,390],[1024,768]])for(const [index,mode] of (width===844?['control','warm','warm','control']:['warm','control','control','warm']).entries()){
   const established=true;
   if(process.env.PROBE_INDEX&&Number(process.env.PROBE_INDEX)!==index+1)continue;
   if(process.env.PROBE_WIDTH&&Number(process.env.PROBE_WIDTH)!==width)continue;
   if(process.env.PROBE_ONLY&&process.env.PROBE_ONLY!==(established?'established':'fresh'))continue;
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text())});
   const tag='predecode-'+width+'-'+(index+1)+'-'+mode, out=process.env.OUT_DIR;
   await page.addInitScript(()=>{
    const rows=[],all=new Map(),seen=new Set(),srcs=new WeakMap(),sources=new Map();
    let enabled=true,seq=0,tracing=false,phase='';
    const cp=CanvasRenderingContext2D.prototype, native=cp.drawImage;
    cp.drawImage=function(im,...args){
     if(!enabled||!(im instanceof HTMLImageElement)||!im.complete||!im.naturalWidth)return native.call(this,im,...args);
     const href=im.currentSrc||im.src;
     let entry=srcs.get(im);
     if(entry?.href!==href){const url=new URL(href,location.href);if(url.origin!==location.origin)return native.call(this,im,...args);entry={href,asset:url.pathname};srcs.set(im,entry);}
     const asset=entry.asset;
     const first=!seen.has(asset);seen.add(asset);
     let count=all.get(asset);
     if(!count){count={asset,calls:0,ms:0,max:0,first:0,bytes:0};all.set(asset,count);}
     count.calls++;if(first)count.first++;if(tracing)sources.set(asset,im);
     const key=tracing&&(count.calls<=8||count.calls%19===0)?'haigenAsset/'+phase+'/'+(++seq):null;
     const start=performance.now();
     if(key)performance.mark(key+'/start');
     try{return native.call(this,im,...args);}
     finally{
      if(key)performance.mark(key+'/end');
      const ms=performance.now()-start;
      count.ms+=ms;count.max=Math.max(count.max,ms);
      if(key)rows.push({key,asset,ms,first,w:im.naturalWidth,h:im.naturalHeight});
     }
    };
    window.imageProbe={
     begin(){enabled=true;},phase(name,trace){phase=name;tracing=trace;rows.length=0;all.clear();},
     take(){const entries=performance.getEntriesByType('resource');const metadata=new Map(entries.map(r=>[new URL(r.name,location.href).pathname,r.encodedBodySize]));const stats=Array.from(all.values()).sort((a,b)=>b.max-a.max).slice(0,35);for(const p of stats)p.bytes=metadata.get(p.asset)||0;return {rows:rows.slice(),stats};},
     calibrate(){
      enabled=false;tracing=false;
      const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const samples=[];
      for(const [asset,im] of sources){
       if(!im.complete||!im.naturalWidth||new URL(im.currentSrc||im.src,location.href).pathname!==asset)continue;
       const key='haigenAsset/calibrate/'+(++seq);
       ctx.clearRect(0,0,32,32);
       performance.mark(key+'/start');
       native.call(ctx,im,0,0,32,32);
       ctx.getImageData(0,0,1,1);
       performance.mark(key+'/end');
       samples.push({key,asset,w:im.naturalWidth,h:im.naturalHeight});
      }
      return samples;
     },
     disable(){enabled=false;cp.drawImage=native;}
    };
   });
   if(established)await page.addInitScript(s=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s)),seed);
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/'+file+'?*',async r=>{const response=await r.fetch();assert.equal(await response.text(),original);await r.fulfill({response,body:original.replace(gate,probe+gate)});});
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&typeof window.motionQA?.route==='function',undefined,{timeout:65000});
   const boot=await page.evaluate(()=>performance.now());
   const read=()=>page.evaluate(()=>motionQA.read());
   const sample=on=>page.evaluate(([on,phases])=>motionQA.samples(on,phases),[on,Boolean(process.env.PHASES||process.env.TRACE)]);
   const describe=s=>({...metric(s.gaps),...(s.phases||{})});
   const cdp=await page.context().newCDPSession(page),box=await page.locator('#joy').boundingBox();
   assert.ok(box);const j={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.42};
   const contact=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
   const idle=async()=>{const before=await read();await sample(true);await page.waitForTimeout(3900);const a=await sample(false);assert.ok(a.gaps.length>=10);assert.ok(dist(before,await read())<3);return describe(a);};
   for(const pass of ['first-outbound']){
   const plan=await page.evaluate(()=>{motionQA.setStart();return motionQA.route();});
   const label=tag+'-'+pass;
   let traceDone;
   if(process.env.TRACE&&established){
    traceDone=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
    await cdp.send('Tracing.start',{transferMode:'ReturnAsStream',traceConfig:{includedCategories:['devtools.timeline','blink.user_timing','disabled-by-default-devtools.timeline']}});
   }
   await page.evaluate(([pass,trace])=>imageProbe.phase(pass,trace),[pass,!!traceDone]);
   let previous=await read(),travel=0;const legs=[];
   await page.evaluate(on=>{performance.mark('predecodeTrial/walkStart');motionQA.warmStart(on);motionQA.samples(true,true);},mode==='warm');
   const inputStart=performance.now();let firstProgress=null;
   for(const [leg,target] of plan.route.entries()){
    await contact('touchStart',j.x,j.y);let hit=false;
    try{
     for(let tries=0;tries<150;tries++){
      const p=await read(),err=dist(p,target),step=dist(p,previous);
      assert.ok(p.dry&&!p.indoors&&step<105,JSON.stringify({p,previous,step}));
      travel+=step;previous=p;if(firstProgress===null&&travel>=5)firstProgress=performance.now()-inputStart;
      if(err<16){hit=true;break;}
      const a=Math.min(.95,Math.max(.32,err/47));
      await contact('touchMove',j.x+(target.x-p.x)/err*j.r*a,j.y+(target.y-p.y)/err*j.r*a);
      await page.waitForTimeout(40);
     }
    }finally{await contact('touchEnd');}
    assert.ok(hit,JSON.stringify({leg,target,previous,plan}));legs.push(previous);
   }
   const movingValues=await page.evaluate(()=>{performance.mark('predecodeTrial/walkEnd');return motionQA.samples(false,true);});
   const prep=await page.evaluate(()=>window.decodeTrial);
   const resources=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/dylan_adult_rabbit_8x8|merchant-complete/.test(e.name)).map(r=>({asset:new URL(r.name).pathname,bytes:r.encodedBodySize,transfer:r.transferSize})));
   const assets=await page.evaluate(()=>imageProbe.take());
   // Exclude image events after the scored walk, including screenshot export.
   await page.evaluate(()=>imageProbe.phase('idle',false));
   const calibration=await page.evaluate(()=>imageProbe.calibrate());
   if(traceDone){
    await cdp.send('Tracing.end');const {stream}=await traceDone;
    const fd=fs.openSync(path.join(out,label+'-trace.json'),'w');
    try{for(;;){const {data,base64Encoded,eof}=await cdp.send('IO.read',{handle:stream});fs.writeSync(fd,base64Encoded?Buffer.from(data,'base64'):data);if(eof)break;}}finally{fs.closeSync(fd);await cdp.send('IO.close',{handle:stream});}
   }
   const hashes=await page.evaluate(()=>motionQA.rgbaCheck());
   const end=await read(), destination=await idle();assert.ok(travel>(pool?200:750)&&dist(end,plan.end)<37&&end.dry,JSON.stringify({travel,end,plan}));if(established)assert.equal(end.day,155);
   if(out)await page.screenshot({path:path.join(out,label+'-destination.jpg'),quality:75});
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({tag,mode,index:index+1,pass,trace:!!traceDone,boot,firstProgress,prep,resources,hashes,moving:describe(movingValues),destination,travel:Math.round(travel),legs,end,assets,calibration}));
   }
   await page.evaluate(()=>imageProbe.disable());await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
