'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {PNG}=require(process.env.PNGJS_MODULE||'pngjs');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const lum=(r,g,b)=>[r,g,b].map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2)
 .reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
const minimum=4.5;
function score(img,box,color){
 const ratios=[];
 const ink=lum(...color);
 for(let y=Math.max(0,Math.ceil(box.top)+2);y<Math.min(img.height,Math.floor(box.bottom)-2);y++)
  for(let x=Math.max(0,Math.ceil(box.left)+1);x<Math.min(img.width,Math.floor(box.right)-1);x++){
   const i=(y*img.width+x)*4,back=lum(img.data[i],img.data[i+1],img.data[i+2]);
   ratios.push((Math.max(ink,back)+.05)/(Math.min(ink,back)+.05));
  }
 assert.ok(ratios.length>0,'text region has visible pixels');
 // The 5th-percentile background pixel is robust to a couple of point details
 // grazing the box, but still detects large portions of unreadable 9px text.
 return ratios.sort((a,b)=>a-b)[Math.floor(ratios.length*.05)];
}
const gearClear=page=>page.evaluate(()=>{
 const gear=document.getElementById('v127Gear').getBoundingClientRect();
 return ['interactBtn','useBtn'].every(id=>{
  const button=document.getElementById(id),r=button.getBoundingClientRect();
  return (r.left>=gear.right||r.right<=gear.left||r.top>=gear.bottom||r.bottom<=gear.top)&&
   button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 });
});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const failures=[];
 try {
  for(const size of [{width:390,height:844},{width:1024,height:768}]){
   const page=await browser.newPage({viewport:size,hasTouch:true,isMobile:true,deviceScaleFactor:2}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
    const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
    const gate="if(!$('overlay').classList.contains('open')){const t=measure?";
    assert.ok(source.includes(gate));
    const body=source.replace(gate,"if(!window.hudQAHold&&!$('overlay').classList.contains('open')){const t=measure?");
    assert.ok(body.includes(mark));
    // A reference copy of the exact marsh painter without the new culling guard.
    const start=body.indexOf('function drawFenDetail(night){'),end=body.indexOf('// World overhaul #275:',start);
    assert.ok(start>=0&&end>start);
    const cut=/ if\(fenDetailRegion&&[\s\S]*?\)return;/;
    const original=body.slice(start,end);assert.ok(cut.test(original));
    const reference=original.replace(cut,'').replace('function drawFenDetail(','function drawFenDetailReference(');
    const fs0=body.indexOf('function drawCoastalFoam('),fs1=body.indexOf('function drawExpandedTerrain(',fs0);
    assert.ok(fs0>=0&&fs1>fs0);
    const foam=body.slice(fs0,fs1),remove=/  if\(coastGrid\.minDepth>phase\|\|coastGrid\.maxDepth<phase\)\{[\s\S]*?\n  \}\n/;
    assert.ok(remove.test(foam));
    const countCells=v=>v.replace('  const k=((y-iy*512)/32)', '  window.foamCells++;const k=((y-iy*512)/32)');
    const foamReference=countCells(foam.replace(remove,'').replace('function drawCoastalFoam(', 'function drawCoastalFoamReference('));
    const floorStart=body.indexOf('function overhaulBiomeFloor(nightMix){'),floorEnd=body.indexOf('// Static scenery chunk index:',floorStart);
    assert.ok(floorStart>=0&&floorEnd>floorStart);
    const floor=body.slice(floorStart,floorEnd),cachedSample="  const sample=biomeFloorSample(gx,gy,cell,hash);if(!sample)continue;\n  const {x,y,id,opacity}=sample,p=palettes[id]||['#577c4f','#385b40','#8b9b5e'];\n  ctx.globalAlpha=(1-nightMix*.34)*opacity;";
    assert.ok(floor.includes(cachedSample));
    // Recreate the exact prior sampler, keeping the entire painter and draw order.
    const floorReference=floor.replace(cachedSample,`  const x=gx*cell+hash(gx,gy,1)*cell,y=gy*cell+hash(gx,gy,2)*cell;
  const r=woodlandSurfaceRegion(x,y);if(!r||r.id==='rainforest'||!drySceneryGround(x,y,48))continue;
  const id=r.id,p=palettes[id]||['#577c4f','#385b40','#8b9b5e'];
  ctx.globalAlpha=(1-nightMix*.34)*coastSmooth(0,150,biomeMargin(r,biomePosition(x,y)));`).replace('function overhaulBiomeFloor(','function overhaulBiomeFloorReference(');
    const instrumented=body.replace(foam,countCells(foam)); 
    await r.fulfill({response,body:instrumented.replace(mark,`
     ${reference}
     ${foamReference}
     ${floorReference}
     window.biomeFloorQA=()=>{
      const oldCam={...cam},oldZoom=cameraZoom,oldRiver=southernRiverTerrainReady,oldMedia=window.matchMedia,oldRegion=woodlandSurfaceRegion,oldDry=drySceneryGround;
      const saved=JSON.stringify(state);let queries=0,dryQueries=0;
      window.hudQAHold=true;
      woodlandSurfaceRegion=(...args)=>{queries++;return oldRegion(...args)};
      drySceneryGround=(...args)=>{dryQueries++;return oldDry(...args)};
      const paint=(fn,x,y,z,n)=>{
       Object.assign(cam,{x,y});cameraZoom=z;const zoom=worldZoom();
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
       ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-x,-y);
       queries=dryQueries=0;fn(n);ctx.restore();
       return {queries,dryQueries,px:new Uint32Array(ctx.getImageData(0,0,cv.width,cv.height).data.buffer)};
      };
      const compare=(a,b)=>{let changed=0,painted=0;for(let i=0;i<a.px.length;i++){if(a.px[i]!==b.px[i])changed++;if(a.px[i]>>>24)painted++;}return {changed,painted}};
      const points=[['camp',1540,1406],['downs',-1123,4494],['fen',-2750,450],['snow',1200,-4300],['coast',2300,7360],['ash',5700,2900],['east-dunes',9000,7200],['south-river',-750,2080]];
      const results=[];let maxSize=0;
      try{
       for(const coarse of [true,false]){
        window.matchMedia=q=>q==='(pointer: coarse)'?{matches:coarse}:oldMedia.call(window,q);
        for(const z of [.70,1.2])for(const [name,x,y] of points){
         biomeFloorSamples.clear();
         const n=z===.70?0:1,old=paint(overhaulBiomeFloorReference,x,y,z,n),cold=paint(overhaulBiomeFloor,x,y,z,n),warm=paint(overhaulBiomeFloor,x,y,z,n);
         const shiftedOld=paint(overhaulBiomeFloorReference,x+9,y+7,z,1-n),shifted=paint(overhaulBiomeFloor,x+9,y+7,z,1-n);
         results.push({name,coarse,z,cold:compare(old,cold),warm:compare(old,warm),shifted:compare(shiftedOld,shifted),
          queries:old.queries,dry:old.dryQueries,coldQueries:cold.queries,warmQueries:warm.queries,warmDry:warm.dryQueries,shiftedQueries:shifted.queries});
         maxSize=Math.max(maxSize,biomeFloorSamples.size);
        }
       }
       // Exercise both cache invalidators and the actual bounded eviction.
       const hash=(a,b,k)=>seeded(a*71.19+b*193.73+k*31.7);
       southernRiverTerrainReady=false;biomeFloorSample(0,0,240,hash);
       const beforeRiver=biomeFloorSampleRiver===false&&biomeFloorSamples.size===1;
       southernRiverTerrainReady=true;queries=0;biomeFloorSample(0,0,240,hash);
       const afterRiver=biomeFloorSampleRiver===true&&queries===1&&biomeFloorSamples.size===1;
       queries=0;biomeFloorSample(0,0,148,hash);
       const afterCell=biomeFloorSampleCell===148&&queries===1&&biomeFloorSamples.size===1;
       for(let gx=0;gx<=biomeFloorSampleLimit;gx++)biomeFloorSample(gx,0,148,hash);
       const bounded=biomeFloorSamples.size===biomeFloorSampleLimit&&!biomeFloorSamples.has('0,0');
       return {results,maxSize,beforeRiver,afterRiver,afterCell,bounded,saveUnchanged:JSON.stringify(state)===saved};
      }finally{
       window.matchMedia=oldMedia;woodlandSurfaceRegion=oldRegion;drySceneryGround=oldDry;southernRiverTerrainReady=oldRiver;
       biomeFloorSamples.clear();Object.assign(cam,oldCam);cameraZoom=oldZoom;draw();
      }
     };
     window.coastalFoamQA=()=>{
      const oldCam={...cam},oldZoom=cameraZoom,oldTime=time;
      window.hudQAHold=true;
      const points=[['camp',1540,1406],['open-sea',-9500,5000],['east-mouth',4450,7370],['south-mouth',-950,7700],['lighthouse',6300,6600]];
      // Locate genuine shore crossings from each existing land mass rather
      // than invent a synthetic coastline. Include negative chunk indices.
      for(const [name,x,y,dx,dy] of [['north',1200,900,0,-1],['west-island',-6000,1050,-1,0],['east-island',9000,7200,1,0],['south-mainland',-1600,4700,0,1]]){
       let d=0;while(d<20000&&islandDepth(x+dx*d,y+dy*d)>0)d+=32;
       points.push([name,x+dx*d,y+dy*d]);
      }
      const paint=(fn,x,y,z,n,t)=>{
       Object.assign(cam,{x,y});cameraZoom=z;time=t;
       const zoom=worldZoom(),hw=W/(2*zoom)+60,hh=H/(2*zoom)+60;
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
       ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-x,-y);
       window.foamCells=0;fn(x-hw,x+hw,y-hh,y+hh,n);const count=window.foamCells;ctx.restore();
       return {count,pixels:new Uint32Array(ctx.getImageData(0,0,cv.width,cv.height).data.buffer)};
      };
      const results=[];
      try{
       for(const z of [.24,.70,1.2])for(const [name,x,y] of points)for(const [n,t] of [[0,Math.PI/(2*.0018)],[1,Math.PI*1.5/.0018]]){
        const a=paint(drawCoastalFoamReference,x,y,z,n,t),b=paint(drawCoastalFoam,x,y,z,n,t);
        let changed=0,painted=0;for(let i=0;i<a.pixels.length;i++){if(a.pixels[i]!==b.pixels[i])changed++;if(a.pixels[i]>>>24)painted++;}
        results.push({name,z,n,changed,painted,oldCells:a.count,newCells:b.count});
       }
      }finally{Object.assign(cam,oldCam);cameraZoom=oldZoom;time=oldTime;draw();}
      return results;
     };
     window.fenCullingQA=()=>{
      const oldCam={...cam},oldZoom=cameraZoom,region=expandedRegion,stamp=performance.now(),savedNow=Object.getOwnPropertyDescriptor(performance,'now');
      window.hudQAHold=true;
      let queries=0;expandedRegion=(...args)=>{queries++;return region(...args);};
      Object.defineProperty(performance,'now',{configurable:true,value:()=>stamp});
      const paint=(fn,x,y,zoom,n)=>{
       cam.x=x;cam.y=y;cameraZoom=zoom;const z=worldZoom();
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
       ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-cam.x,-cam.y);
       queries=0;fn(n);const count=queries;ctx.restore();
       const rgba=ctx.getImageData(0,0,cv.width,cv.height).data;return {pixels:new Uint32Array(rgba.buffer),count};
      };
      const results=[];
      try{
       for(const zoom of [.24,.70,1.2]){
        cameraZoom=zoom;const span=W/(2*worldZoom())+120,edgeR=fenDetailRegion.x+fenDetailRegion.w+biomeWarpX+160,edgeL=fenDetailRegion.x-biomeWarpX-160;
        for(const [name,x,y,n] of [
         ['camp',1540,1406,0],['coast',2700,7400,1],['east',7600,6500,0],
         ['west',-6100,1700,1],['east-edge-out',edgeR+span+1,1100,0],['east-edge-in',edgeR+span-1,1100,0],
         ['west-edge-out',edgeL-span-1,1100,1],['west-edge-in',edgeL-span+1,1100,1],
         ['marsh',-2750,450,0],['arena',-2200,2150,1],['north-trail',-2800,-4300,0]]){
         const old=paint(drawFenDetailReference,x,y,zoom,n),now=paint(drawFenDetail,x,y,zoom,n);
         let changed=0,painted=0;for(let i=0;i<old.pixels.length;i++){if(old.pixels[i]!==now.pixels[i])changed++;if(old.pixels[i]>>>24)painted++;}
         results.push({name,zoom,changed,painted,oldQueries:old.count,newQueries:now.count});
        }
       }
      }finally{expandedRegion=region;if(savedNow)Object.defineProperty(performance,'now',savedNow);else delete performance.now;Object.assign(cam,oldCam);cameraZoom=oldZoom;draw();}
      return results;
     };
     window.hudRenderDedupQA=()=>{
      window.hudQAHold=true;
      // Hold the existing simulation exactly as contrast does; exercise
      // normal draw() and the real throttled Inca HUD presenter.
      Object.assign(state,{health:71,energy:83,hunger:72,resting:false,poisonMs:0});
      state.weather.mode='clear';Object.assign(incaMind().needs,{health:75,energy:80,hunger:70,mana:65});
      const drawHud=()=>{draw();incaHudLast=performance.now()-251;updateIncaHud();};
      const ids=['energyMeter','campQuestHud','homesteadHud','restBtn','day','hungerMeter','lifeMeter','lifeFill','resources','regionName','haigenGoldHud','incaGoldHud','incaMeter_health','incaMeter_energy','incaMeter_hunger','incaMeter_mana'];
      const read=()=>Object.fromEntries(ids.map(id=>{const el=$(id);return [id,{text:el.textContent,title:el.title,aria:el.getAttribute('aria-valuenow'),style:el.getAttribute('style'),fill:el.firstChild?.style?.width??null}]}));
      drawHud();const before=read(),observers=new Map(),counts={};
      for(const id of ids){const e=$(id),o=new MutationObserver(()=>{});o.observe(e,{childList:true,attributes:true,characterData:true,subtree:true});observers.set(id,o);counts[id]=0;}
      // Count actual setter calls as well as mutations: Chromium versions
      // differ on whether they optimize an identical element textContent set.
      const watched=new Set(ids.map(id=>$(id))),descriptor=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
      let textWrites=0;
      Object.defineProperty(Node.prototype,'textContent',{...descriptor,set(v){if(watched.has(this)||watched.has(this.parentNode))textWrites++;return descriptor.set.call(this,v);}});
      try{for(let i=0;i<24;i++){
       drawHud();for(const [id,o] of observers)counts[id]+=o.takeRecords().length;
      }}finally{Object.defineProperty(Node.prototype,'textContent',descriptor);}
      const after=read();for(const o of observers.values())o.disconnect();
      Object.assign(state,{health:18,energy:13,hunger:15,resting:true,poisonMs:1000,wood:19});
      state.weather.mode='rain';Object.assign(incaMind().needs,{health:16,energy:17,hunger:18,mana:19});drawHud();
      const critical=read();
      return {before,after,counts,textWrites,groundSlots:draw.groundPatchLayout?.length||0,critical};
     };
     window.hudQASilenceNotices=()=>silenceWorldToast();
     window.hudQASettle=()=>{
      window.hudQAHold=true;
      silenceWorldToast(); // Measure the thought; notices have their own overlap regression.
      // The test measures the ordinary follow-camera HUD, not a stale camera
      // midway through an autonomous approach. Centre the view on the real
      // current actor without moving them, then render the real background.
      if(controlledSibling==='haigen'){cam.x=state.x;cam.y=state.y;cameraDetached=false;draw();}
      think('I can see the clearing from here.',9000,true);
      updateHaigenSpeech();
     };
     window.hudQA=(phase,low)=>{
      Object.assign(state,{daytime:phase,health:low?14:100,hunger:low?16:97,energy:low?14:98,mana:low?2:10,
       autonomy:true,resting:false,directedVenture:null});cameraDetached=false;
      Object.assign(incaMind().needs,{health:low?14:100,hunger:low?16:97,energy:low?14:98,mana:low?2:100});
      think('I can see the clearing from here.',9000,true);updateHaigenSpeech();
      return nightStrength();
     };
    `+mark)});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.hudQA,null,{timeout:45000});
   // Engine readiness precedes the visible opening fade on slower browsers.
   // Test the actual playable HUD only after that overlay has gone away.
   const skip=page.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
   await page.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:45000});
   // HUD contrast is sampled without transient notice text; queued notice
   // timing and overlap are covered by the separate actual notice tests.
   await page.evaluate(()=>hudQASilenceNotices());
   assert.equal(await page.locator('#toast').evaluate(e=>e.classList.contains('show')),false);
   assert.ok(await gearClear(page),'adventure gear does not cover either action button');
   const selectors=['#v127Day','#v127Root .v127-sibling-badge > .v127-portrait-name','.v127-sibling-gold','.v127-life span','.slot:enabled:not([disabled]) small','.slot:enabled:not([disabled]) .rpg-index','#haigenSpeech'];
   for(const [phase,t,low] of [['day',32,false],['night',140,false],['critical',140,true],['inca-night',140,false]]){
    await page.evaluate(()=>{window.hudQAHold=false;});
    if(phase==='inca-night'){
     const inca=page.getByRole('button',{name:'Control Inca'});
     await inca.tap();
     assert.equal(await inca.getAttribute('aria-pressed'),'true');
     await page.locator('#incaHud').waitFor({state:'visible'});
    }
    const dark=await page.evaluate(([t,low])=>hudQA(t,low),[t,low]);
    assert.equal(dark,t===32?0:1);
    await page.waitForTimeout(450);
    await page.evaluate(()=>hudQASettle());
    const speech=page.locator('#haigenSpeech');
    if(phase!=='inca-night')await speech.waitFor({state:'visible',timeout:3500});
    if(process.env.HUD_CAPTURE_DIR){
     fs.mkdirSync(process.env.HUD_CAPTURE_DIR,{recursive:true});
     await page.screenshot({path:`${process.env.HUD_CAPTURE_DIR}/${size.width}-${phase}.png`,scale:'css'});
    }
    const visibleText=()=>page.evaluate(selectors=>[...document.querySelectorAll(selectors.join(','))].flatMap(el=>{
     const s=getComputedStyle(el);
     if(s.visibility!=='visible'||s.display==='none'||!el.textContent.trim())return [];
     const range=document.createRange();range.selectNodeContents(el);
     if(el.matches('.v127-sibling-gold')&&el.firstChild?.nodeType===Node.TEXT_NODE){
      const digits=el.textContent.search(/\d/);
      if(digits>=0)range.setStart(el.firstChild,digits);
     }
     return [...range.getClientRects()].filter(r=>{
      const hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
      // A horizontally scrolling tray can show part of the next tool as a
      // swipe cue. Do not score its gold rail as the background of clipped
      // text; deliberately scroll that same label into view below and test it.
      const bar=el.closest('.hotbar');
      if(bar){const b=bar.getBoundingClientRect();
       if(r.left<b.left+bar.clientLeft||r.right>b.left+bar.clientLeft+bar.clientWidth)return false;
      }
      return (hit===el||el.contains(hit)||s.pointerEvents==='none')&&r.width>=4&&r.height>=6&&
       r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;
     }).map(r=>({name:el.textContent.trim().slice(0,40),selector:selectors.find(q=>el.matches(q)),
      color:s.color.match(/[\d.]+/g).map(Number),box:r.toJSON()}));
    }),selectors);
    const boxes=await visibleText();
    assert.ok(boxes.some(b=>b.selector==='.slot:enabled:not([disabled]) small'&&b.name==='Hands'),'the leading tool label is fully visible');
    for(const sel of ['#v127Day','#v127Root .v127-sibling-badge > .v127-portrait-name','.v127-life span',...(phase==='inca-night'?[]:['#haigenSpeech'])])
     assert.ok(boxes.some(b=>b.selector===sel),sel+' is visible at '+size.width+' '+phase);
    assert.equal(boxes.filter(b=>b.selector==='.v127-sibling-gold').length,2,'both coin counts clear the clock');
    assert.equal(boxes.filter(b=>b.selector==='.v127-life span').length,4,'all four needs labels have a visible text box');
    const style=await page.addStyleTag({content:selectors.join(',')+'{-webkit-text-fill-color:transparent!important;text-shadow:none!important}'});
    const img=PNG.sync.read(await page.screenshot({scale:'css'}));
    const readings=boxes.map(({box,color,name,selector})=>({name,selector,ratio:score(img,box,color)}));
    if(size.width===390){
     const bar=page.locator('.hotbar');
     await bar.evaluate(el=>{el.scrollLeft=el.scrollWidth;});
     const far=(await visibleText()).filter(b=>b.selector==='.slot:enabled:not([disabled]) small');
     assert.ok(far.some(b=>b.name==='Bow'),JSON.stringify(far));
     const swipeImg=PNG.sync.read(await page.screenshot({scale:'css'}));
     for(const {box,color,name,selector} of far)readings.push({name,selector,ratio:score(swipeImg,box,color)});
     await bar.evaluate(el=>{el.scrollLeft=0;});
    }
    await style.evaluate(el=>el.remove());
    const byGroup=Object.fromEntries(selectors.flatMap(s=>{
     const rows=readings.filter(x=>x.selector===s);
     return rows.length?[[s,Math.min(...rows.map(r=>r.ratio)).toFixed(2)]]:[];
    }));
    console.log('Contrast',size.width,phase,JSON.stringify(byGroup));
    failures.push(...readings.filter(x=>x.ratio<minimum).map(x=>({layout:size.width,phase,...x,ratio:+x.ratio.toFixed(2)})));
   }
   const dedup=await page.evaluate(()=>hudRenderDedupQA());
   assert.deepEqual(dedup.before,dedup.after,'unchanged HUD must retain exact text, styling and accessible values');
   assert.equal(dedup.groundSlots,0,'retired never-painted ground patches must not allocate');
   console.log('HUD unchanged redraws',size.width,JSON.stringify({counts:dedup.counts,textWrites:dedup.textWrites,groundSlots:dedup.groundSlots,critical:dedup.critical.lifeMeter.aria,inca:dedup.critical.incaMeter_health.aria}));
   assert.equal(dedup.textWrites,0,'no identical textContent setter calls even on browsers that suppress mutations');
   for(const [id,count] of Object.entries(dedup.counts))assert.equal(count,0,id+' must not mutate for unchanged values');
   assert.equal(dedup.critical.lifeMeter.aria,'18');
   assert.match(dedup.critical.lifeMeter.text,/18\/100.*POISONED/);
   assert.match(dedup.critical.lifeFill.style,/width: 18%/);
   assert.match(dedup.critical.hungerMeter.text,/15\/100/);
   assert.match(dedup.critical.energyMeter.text,/13\/100.*Resting/);
   assert.match(dedup.critical.restBtn.text,/Wake up/);
   assert.match(dedup.critical.day.title,/Rain falling/);
   assert.match(dedup.critical.homesteadHud.text,/19\//);
   for(const [k,v] of [['health',16],['energy',17],['hunger',18],['mana',19]]){
    const m=dedup.critical['incaMeter_'+k];assert.equal(m.aria,String(v));assert.equal(m.fill,v+'%');
   }

   const foam=await page.evaluate(()=>coastalFoamQA());
   assert.equal(foam.length,54);assert.ok(foam.every(x=>x.changed===0&&x.newCells<=x.oldCells),JSON.stringify(foam));
   assert.ok(foam.filter(x=>x.name==='camp').every(x=>x.oldCells>0&&x.newCells===0&&x.painted===0),JSON.stringify(foam));
   assert.ok(foam.filter(x=>['north','west-island','east-island','south-mainland'].includes(x.name)).every(x=>x.painted>0),JSON.stringify(foam));
   console.log('Coast foam exact backing-store pixels',size.width,JSON.stringify(foam));
   const floor=await page.evaluate(()=>biomeFloorQA());
   assert.equal(floor.results.length,32);
   assert.ok(floor.results.every(x=>x.cold.changed===0&&x.warm.changed===0&&x.shifted.changed===0&&x.coldQueries===x.queries&&x.warmQueries===0&&x.warmDry===0&&x.shiftedQueries<=x.queries),JSON.stringify(floor));
   assert.ok(floor.results.some(x=>x.cold.painted>0&&x.dry>0),JSON.stringify(floor));
   assert.ok(floor.beforeRiver&&floor.afterRiver&&floor.afterCell&&floor.bounded&&floor.saveUnchanged&&floor.maxSize<=1024,JSON.stringify(floor));
   console.log('Biome floor exact pixels and terrain-query counts',size.width,JSON.stringify(floor));
   const fen=await page.evaluate(()=>fenCullingQA());
   assert.equal(fen.length,33);
   assert.ok(fen.every(x=>x.changed===0),'exact marsh layer pixels must be unchanged');
   for(const x of fen.filter(x=>x.name==='east-edge-out'||x.name==='west-edge-out'||x.name==='east'||x.name==='camp'))
    assert.ok(x.oldQueries>0&&x.newQueries===0&&x.painted===0,JSON.stringify(x));
   assert.ok(fen.filter(x=>x.name==='marsh'||x.name==='arena'||x.name==='north-trail').every(x=>x.painted>0&&x.oldQueries===x.newQueries));
   console.log('Marsh layer exact pixel cases',size.width,JSON.stringify(fen));
   if(size.width===1024){
    await page.setViewportSize({width:844,height:390});
    await page.waitForFunction(()=>innerWidth===844);
    assert.ok(await gearClear(page),'landscape phone action buttons clear the gear');
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
  assert.deepEqual(failures,[],'small text must stay legible on composited backgrounds');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
