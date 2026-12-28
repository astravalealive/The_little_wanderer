'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8843/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const old=process.env.FIREFLY_OLD_ENGINE?fs.readFileSync(process.env.FIREFLY_OLD_ENGINE,'utf8'):null;
const oldLight=old?.slice(old.indexOf('function drawMoonlight()'),old.indexOf('const bluePet=',old.indexOf('function drawMoonlight()'))).replace('function drawMoonlight()','function oldMoonlight()');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:width>400?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),src=process.env.FIREFLY_BASELINE_ENGINE?fs.readFileSync(process.env.FIREFLY_BASELINE_ENGINE,'utf8'):await res.text(),mark=' window.__v127Bridge={';
   assert.equal(src.split(mark).length,2);
   await r.fulfill({response:res,body:src.replace(mark,(oldLight||'')+`
    window.fireflyForegroundQA={
     basic(){
      pageSuspended=true;state.autonomy=false;state.resting=false;state.campClearingDone=true;
      state.weather.mode='clear';state.weather.wetness=0;state.weather.rain=0;
      state.campTier=2;state.daytime=423*180+151;time=4620;
      Object.assign(state,{x:1698,y:1845});Object.assign(cam,{x:1753,y:1863});
      cameraDetached=true;cameraZoom=.82;cameraLastPanAt=performance.now();
      return true;
     },
     screen(a){const z=worldZoom(),w=gameCanvas.width,h=gameCanvas.height;return {
      x:Math.round(w/2+(a.x-cam.x)*z*w/W),y:Math.round(h/2+(a.y-cam.y)*z*h/H)
     };},
     crop(a,size=9){const b=this.screen(a),r=(size-1)/2;return ctx.getImageData(b.x-r,b.y-r,size,size).data;},
     delta(a,b){let peak=0,total=0,changed=0;for(let i=0;i<a.length;i+=4){
      const d=.213*(a[i]-b[i])+.715*(a[i+1]-b[i+1])+.072*(a[i+2]-b[i+2]);
      peak=Math.max(peak,d);total+=d;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
     }return {peak,mean:total/(a.length/4),changed};},
     overlap(phase,match){
      state.daytime=423*180+phase;time=4620;
      Object.assign(cam,{x:1753,y:1863});state.structures=state.structures.filter(s=>s.id!=='qa-fly-fire');
      draw();
      const q=fireflyMoonLights.find(a=>a[5]>.07&&Math.abs(a[0]-cam.x)<150&&Math.abs(a[1]-cam.y)<160);
      if(!q)throw Error('No visible natural firefly '+phase);
      const p={x:q[0],y:q[1]};
      if(match)state.structures.push({id:'qa-fly-fire',kind:'campfire',x:p.x+98,y:p.y+46,lit:true,loaded:true,fuel:100});
      // Keep the seeded emitter in view. Adding a real campfire leaves its light
      // spill, but keeps the insect well away from the campfire's artwork.
      draw();
      const queued=fireflyMoonLights.filter(a=>Math.hypot(a[0]-p.x,a[1]-p.y)<.01);
      if(queued.length!==1)throw Error('Natural fixture mismatched after draw.');
      const saved=ctx.getImageData(0,0,gameCanvas.width,gameCanvas.height),all=fireflyMoonLights.splice(0);
      drawMoonlight();const noHalo=this.crop(p);
      ctx.putImageData(saved,0,0);fireflyMoonLights.push(...all);
      let prev=null;
      if(typeof oldMoonlight==='function'){oldMoonlight();prev=this.crop(p);ctx.putImageData(saved,0,0);}
      drawMoonlight();const curr=this.crop(p);
      return {night:nightStrength(),open:this.delta(curr,noHalo),improvement:prev&&this.delta(curr,prev),
       count:all.length,underLamp:match};
     },
     roof(){
      state.daytime=423*180+151;time=4620;state.structures=[];
      if(!homeFacadeGeometry().sprite?.complete||!homeFacadeGeometry().sprite.naturalWidth)throw Error('Roof art unavailable');
      const roof=homeFacadeGeometry(),cover={x:roof.x,y:roof.top+roof.h*.28};Object.assign(cam,cover);
      draw();const old=ctx.getImageData(0,0,gameCanvas.width,gameCanvas.height),existing=fireflyMoonLights.splice(0);
      const w=gameCanvas.width/W,h=gameCanvas.height/H,z=worldZoom();
      const world=fn=>{ctx.save();ctx.setTransform(w*z,0,0,h*z,w*(W/2-cam.x*z),h*(H/2-cam.y*z));fn();ctx.restore();};
      world(()=>drawCampHome());drawMoonlight();const noFly=this.crop(cover,17);
      ctx.putImageData(old,0,0);fireflyMoonLights.length=0;
      world(()=>drawFireflyGlow(cover.x,cover.y,Math.PI/2,1,true,true,rebirthRenderBounds(ctx,2)));
      const before=fireflyMoonLights.length;
      world(()=>drawCampHome());const behind=fireflyMoonLights.length;drawMoonlight();const covered=this.delta(this.crop(cover,17),noFly);
      ctx.putImageData(old,0,0);fireflyMoonLights.length=0;world(()=>drawCampHome());
      world(()=>drawFireflyGlow(cover.x,cover.y,Math.PI/2,1,true,true,rebirthRenderBounds(ctx,2)));
      const front=fireflyMoonLights.length;drawMoonlight();const exposed=this.delta(this.crop(cover,17),noFly);
      // Transparent cells never remove samples; an opaque cell in the same
      // cropped atlas image does. This also exercises the warmed cache.
      const tile=document.createElement('canvas');tile.width=tile.height=96;
      const tc=tile.getContext('2d');tc.fillRect(60,0,36,96);
      fireflyMoonLights.length=0;
      fireflyMoonLights.push([20,40],[75,40]);
      coverFireflyLights(tile,0,0,96,96);const hole=fireflyMoonLights.map(q=>q[0]);
      fireflyMoonLights.length=0;fireflyMoonLights.push(...existing);
      return {before,behind,front,covered,exposed,hole};
     },
     building(kind,tier=1,hidden=true){
      state.daytime=423*180+151;time=4620;state.structures=[];
      const shed=kind==='shed',p=shed?woodPlot:trollStumpHome;
      const w=shed?[0,236,300,360][tier]:p.width,h=shed?w*2/3:p.height;
      const left=p.x-w/2,top=p.y+(shed?11:24)-h;
      const cover={x:left+w*(hidden?.5:.04),y:top+h*(hidden?.25:.04)};Object.assign(cam,cover);
      // Prime actual lazily-loaded art, not a synthetic opaque rectangle.
      if(shed){worldDrawHomestead(p,tier);if(!woodShedArt.complete||!woodShedArt.naturalWidth)throw Error('Shed art pending');}
      else if(!trollStumpImage.complete||!trollStumpImage.naturalWidth)throw Error('Troll art pending');
      draw();const old=ctx.getImageData(0,0,gameCanvas.width,gameCanvas.height),existing=fireflyMoonLights.splice(0);
      const sx=gameCanvas.width/W,sy=gameCanvas.height/H,z=worldZoom();
      const world=fn=>{ctx.save();ctx.setTransform(sx*z,0,0,sy*z,sx*(W/2-cam.x*z),sy*(H/2-cam.y*z));fn();ctx.restore();};
      const building=()=>shed?worldDrawHomestead(p,tier):drawTrollStump();
      const insect=()=>drawFireflyGlow(cover.x,cover.y,Math.PI/2,1,true,true,rebirthRenderBounds(ctx,2));
      world(building);drawMoonlight();const noFly=this.crop(cover,17);
      ctx.putImageData(old,0,0);fireflyMoonLights.length=0;world(insect);const before=fireflyMoonLights.length;
      world(building);const behind=fireflyMoonLights.length;drawMoonlight();const covered=this.delta(this.crop(cover,17),noFly);
      ctx.putImageData(old,0,0);fireflyMoonLights.length=0;world(building);world(insect);const front=fireflyMoonLights.length;drawMoonlight();const exposed=this.delta(this.crop(cover,17),noFly);
      fireflyMoonLights.length=0;fireflyMoonLights.push(...existing);
      return {kind,tier,hidden,before,behind,front,covered,exposed};
     },
     coverBudget(){
      // Measure only the extra cached alpha-mask hook, not whole-frame FPS.
      const old=fireflyMoonLights.splice(0),p=woodPlot,w=360,h=240,top=p.y+11-h,left=p.x-w/2;
      const sample=Array.from({length:24},(_,i)=>[left+w*(i<12?.3+i*.03:1.1+i*.2),top+h*.25,15]);
      const runs=[];
      for(let i=0;i<60;i++){
       fireflyMoonLights.length=0;fireflyMoonLights.push(...sample);
       const start=performance.now();coverFireflyLights(woodShedArt,left,top,w,h);runs.push(performance.now()-start);
      }
      fireflyMoonLights.length=0;fireflyMoonLights.push(...old);runs.sort((a,b)=>a-b);
      return {medianMS:runs[30],p95MS:runs[57],maxMS:runs[59],samples:runs.length};
     },
     daylight(){
      state.daytime=423*180+43;Object.assign(cam,{x:1753,y:1863});draw();drawMoonlight();
      const a=fireflyMoonLights.length;
      const pulseA=fireflyNightPulse(108,120,haigenReducedMotion.matches);
      const pulseB=fireflyNightPulse(108,1520,haigenReducedMotion.matches);
      return {a,pulseA,pulseB,reduced:haigenReducedMotion.matches};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.fireflyForegroundQA,{},{timeout:65000,polling:200});
  await page.evaluate(()=>fireflyForegroundQA.basic());
  await page.waitForFunction(()=>{try{fireflyForegroundQA.roof();return true;}catch{return false;}},{},{timeout:30000,polling:200});
  const daylight=await page.evaluate(()=>fireflyForegroundQA.daylight());
  const dusk=await page.evaluate(()=>fireflyForegroundQA.overlap(84,false));
  if(process.env.FIREFLY_QA_OUT)await page.screenshot({path:process.env.FIREFLY_QA_OUT+'/dusk-'+width+'.png'});
  const night=await page.evaluate(()=>fireflyForegroundQA.overlap(151,true));
  if(process.env.FIREFLY_QA_OUT)await page.screenshot({path:process.env.FIREFLY_QA_OUT+'/overlap-'+width+'.png'});
  const roof=await page.evaluate(()=>fireflyForegroundQA.roof());
  await page.waitForFunction(()=>{try{fireflyForegroundQA.building('shed');fireflyForegroundQA.building('troll');return true;}catch{return false;}},{},{timeout:30000,polling:200});
  const buildings=await page.evaluate(()=>[1,2,3].map(t=>fireflyForegroundQA.building('shed',t)).concat(fireflyForegroundQA.building('troll'),fireflyForegroundQA.building('shed',3,false),fireflyForegroundQA.building('troll',1,false)));
  const coverBudget=await page.evaluate(()=>fireflyForegroundQA.coverBudget());
  console.log(width,height,{daylight,dusk,night,roof,buildings:JSON.stringify(buildings),coverBudget});
  for(const b of buildings){
   assert.equal(b.before,1);assert.equal(b.front,1);assert.ok(b.exposed.peak>15);
   if(!b.hidden){assert.equal(b.behind,1);assert.ok(b.covered.peak>8);continue;}
   if(process.env.FIREFLY_BASELINE_MISSING_COVER){assert.equal(b.behind,1);assert.ok(b.covered.peak>8);}
   else{assert.equal(b.behind,0);assert.ok(b.covered.peak<3&&b.covered.mean<.6,'no light through actual '+b.kind+' at tier '+b.tier+': '+JSON.stringify(b));}
  }
  assert.equal(daylight.a,0);
  assert.equal(daylight.pulseA===daylight.pulseB,width>400);
  assert.ok(dusk.night<1&&dusk.night>.38&&dusk.open.peak>=6);
  assert.ok(night.night===1&&night.open.peak>=13&&night.count<=24);
  if(old)assert.ok(night.improvement.peak>=3,'make the real overlap a visibly distinct, bounded composite '+JSON.stringify(night));
  assert.deepEqual([roof.before,roof.behind,roof.front],[1,0,1]);
  assert.deepEqual(roof.hole,[20]);
  assert.ok(roof.covered.peak<3&&roof.covered.mean<.6,'no visible glow leaks through the sampled roof: '+JSON.stringify(roof.covered));
  assert.ok(roof.exposed.peak>15,'foreground firefly remains visible');
  assert.deepEqual(errors,[]);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
