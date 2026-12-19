'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','use disposable game saves');
const engine=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8');
const rebirth=engine.slice(engine.indexOf('function worldDrawHomestead('),engine.indexOf('function legacyGardenImage('));
assert.ok(!rebirth.includes('WOOD '),'block shed sign and schematic no longer render in Rebirth');
assert.ok(rebirth.includes('assets/wood_storage_empty.png')&&rebirth.includes('woodShedArchived?gradedCampProp'));
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,offline] of [[390,844,false],[1024,768,true]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),paths=[],errors=[];
   p.on('request',r=>paths.push(r.url()));p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   if(offline)await p.route('**/woodstore-weathered.webp?*',r=>r.abort());
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const a=await r.fetch(),s=await a.text(),key=' window.__v127Bridge={';assert.equal(s.split(key).length,2);
    await r.fulfill({response:a,body:s.replace(key,`
     window.woodStoreQA={
      init(){
       pageSuspended=true;state.autonomy=false;state.resting=false;state.campClearingDone=true;
       state.weather.mode='clear';state.weather.wetness=0;state.weather.rain=0;state.woodStorageTier=0;
       cameraDetached=true;cameraZoom=.80;cameraLastPanAt=performance.now();
       const v=Array.from({length:16},(_,i)=>({x:woodPlot.x+67*Math.cos(i*Math.PI/8),y:woodPlot.y+67*Math.sin(i*Math.PI/8)}))
        .find(q=>autoStand(q.x,q.y)&&q.y>woodPlot.y+15);
       if(!v)throw Error('No dry player position by the real shed');
       Object.assign(state,v);
       Object.assign(cam,{x:woodPlot.x,y:woodPlot.y-52});
       state.daytime=61*180+42;draw();return {x:woodPlot.x,y:woodPlot.y,asked:woodShedRequested};
      },
      surveyMarkers(){
       const methods=['fillRect','setLineDash','ellipse'];
       const saved=Object.fromEntries(methods.map(m=>[m,ctx[m]]));
       const originalCam={x:cam.x,y:cam.y};
       try{
        return homesteadPlots.map(plot=>{
         Object.assign(cam,{x:plot.x,y:plot.y});
         const painted={pegs:0,dashes:0,largestEllipse:0};
         ctx.fillRect=function(x,y,w,h){if(w===4.6&&h===12)painted.pegs++;return saved.fillRect.apply(this,arguments);};
         ctx.setLineDash=function(dashes){if(dashes.length)painted.dashes++;return saved.setLineDash.apply(this,arguments);};
         ctx.ellipse=function(x,y,rx,ry){painted.largestEllipse=Math.max(painted.largestEllipse,rx);return saved.ellipse.apply(this,arguments);};
         ctx.save();try{drawHomesteadPlotGround(plot)}finally{ctx.restore()}
         return {kind:plot.kind,tier:homesteadTier(plot),weight:rebirthWoodlandWeight(plot.x,plot.y),...painted};
        });
       }finally{for(const m of methods)ctx[m]=saved[m];Object.assign(cam,originalCam);draw();}
      },
      scene(tier,stock,night){
       state.woodStorageTier=tier;state.woodStored=stock;
       Object.assign(cam,{x:woodPlot.x,y:woodPlot.y-52});
       state.daytime=61*180+(night?152:42);draw();drawMoonlight();
       const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
       return {ready:woodShedArt.complete&&woodShedArt.naturalWidth===768,archive:woodShedArchived,
        x:r.left+(W/2+(woodPlot.x-cam.x)*z)*r.width/W,
        y:r.top+(H/2+(woodPlot.y-35-cam.y)*z)*r.height/H};
      },
      visual(tier,stock){
       state.woodStorageTier=tier;state.woodStored=stock;
       let calls=0,slots=0,matrix;
       const original=ctx.drawImage;ctx.drawImage=function(im,...args){
        const iw=im.width||im.naturalWidth,ih=im.height||im.naturalHeight;
        if(iw===768&&ih===512){calls++;const m=this.getTransform();matrix=[m.a,m.d,m.e,m.f];}
        if(iw===46&&ih===34)slots++;
        return original.call(this,im,...args);
       };
       ctx.save();ctx.setTransform(1,0,0,1,0,0);
       try{worldDrawHomestead(woodPlot,tier)}finally{ctx.restore();ctx.drawImage=original;}
       return {calls,slots,matrix,tier,stock};
      },
      async paintCompare(){
       const old=new Image();old.src='assets/wood_storage_empty.png?v=498';await old.decode();
       const before=gradedCampProp(old,'wood'),c=document.createElement('canvas');c.width=768;c.height=512;
       const g=c.getContext('2d',{willReadFrequently:true});
       const pixels=im=>{g.clearRect(0,0,768,512);g.drawImage(im,0,0);return g.getImageData(0,0,768,512).data;};
       const a=pixels(before),b=pixels(woodShedArt);
       let holes=0,opaque=0,diff=0;
       for(let i=0;i<a.length;i+=4){
        if(a[i+3]!==b[i+3])holes++;
        if(a[i+3]<220||b[i+3]<220)continue;opaque++;
        if([0,1,2].some(j=>Math.abs(a[i+j]-b[i+j])>2))diff++;
       }
       return {holes,opaque,diff};
      },
      setDeposit(){state.wood=12;state.woodStored=19;return this.scene(3,19,false);},
      read(){return [state.woodStorageTier,state.woodStored,state.wood];}
     };
    `+key)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.woodStoreQA,null,{timeout:65000,polling:200});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   const init=await p.evaluate(()=>woodStoreQA.init());
   assert.equal(init.asked,false,'unbuilt shed does not fetch artwork');
   const markers=await p.evaluate(()=>woodStoreQA.surveyMarkers());
   assert.equal(markers.length,3);
   assert.ok(markers.some(m=>m.kind==='woodstore'&&m.weight<.32),'keep the real biome-edge regression case');
   assert.ok(markers.every(m=>m.tier===0&&m.pegs===4&&m.dashes===0&&m.largestEllipse<=5),JSON.stringify(markers));
   console.log('survey stakes',width,height,markers.map(m=>[m.kind,m.pegs]));
   if(process.env.WOOD_QA_OUT)await p.screenshot({path:process.env.WOOD_QA_OUT+'/stakes-day-'+width+'.png'});

   assert.ok(!paths.some(s=>s.includes('wood_storage_empty')||s.includes('woodstore-weathered')));
   await p.waitForFunction(()=>woodStoreQA.scene(1,0,false).ready,null,{timeout:20000,polling:250});
   const seen=await p.evaluate(()=>[1,2,3].map((t,i)=>[0,[40,85,170][i],[80,170,340][i]].map(q=>woodStoreQA.visual(t,q))));
   const sizes=[236,300,360];
   for(let i=0;i<seen.length;i++){
    const [a,m,b]=seen[i],w=sizes[i];
    assert.ok([a,m,b].every(q=>q.calls===1),JSON.stringify(seen));
    assert.equal(a.slots,0);assert.ok(m.slots>0&&m.slots===Math.ceil(b.slots/2));
    assert.ok(a.matrix.every((v,j)=>Math.abs(v-[w/768,(w*2/3)/512,init.x-w/2,init.y+11-w*2/3][j])<.001),JSON.stringify(a.matrix));
   }
   assert.equal(paths.filter(s=>s.includes('woodstore-weathered')).length,1);
   assert.equal(paths.filter(s=>s.includes('wood_storage_empty')).length,offline?1:0);
   if(!offline){
    const stats=await p.evaluate(()=>woodStoreQA.paintCompare());console.log('palette',stats);
    assert.ok(stats.opaque>50000&&stats.holes===0&&stats.diff<=stats.opaque*.005,JSON.stringify(stats));
   }
   const night=await p.evaluate(()=>woodStoreQA.scene(3,170,true));assert.equal(night.archive,offline);
   if(process.env.WOOD_QA_OUT)await p.screenshot({path:process.env.WOOD_QA_OUT+'/shed-night-'+width+'.png'});
   const view=await p.evaluate(()=>woodStoreQA.setDeposit());
   if(process.env.WOOD_QA_OUT)await p.screenshot({path:process.env.WOOD_QA_OUT+'/shed-day-'+width+'.png'});
   await p.touchscreen.tap(view.x,view.y);
   await p.getByRole('heading',{name:'Wood Storage',exact:true}).waitFor({timeout:4500});
   await p.getByRole('button',{name:'Deposit all carried wood'}).tap();
   assert.deepEqual(await p.evaluate(()=>woodStoreQA.read()),[3,31,0]);
   await p.getByRole('button',{name:'Withdraw up to carrying limit'}).tap();
   assert.deepEqual(await p.evaluate(()=>woodStoreQA.read()),[3,0,31]);
   await p.locator('#overlay .close').tap();
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   assert.deepEqual(await p.evaluate(()=>woodStoreQA.read()),[3,0,31]);
   assert.deepEqual(errors,[]);
   console.log('PASS all three painted tiers, log growth, physical storage, reload',width,height,offline?'painted fallback':'lossless primary');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
