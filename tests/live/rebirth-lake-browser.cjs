'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8886/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});
try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const snapshots=[];
  for(const rebirth of [false,true]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',v=>{if(v.type()==='error'&&v.text().includes('Haigen world rendering error'))errors.push(v.text());});
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
    await r.fulfill({response,body:source.replace('const rebirthWoodlandMode=', 'let rebirthWoodlandMode=')
     .replace('const part=rebirthLakeGlazeJob.next();', 'const b0=performance.now(),part=rebirthLakeGlazeJob.next();(window.rebirthGlazeMs||=[]).push(performance.now()-b0);')
     .replace(mark,`
     window.rebirthQA={
      boot(){return {art:landingWreck.naturalWidth,mode:rebirthWoodlandMode};},
      start(){
       const p=landingSite(),d=campDoorAdapters().find(v=>v.id==='ship'),foot=campDoorFoot(d);
       const start={x:foot.x,y:foot.y+95};
       if(!campDoorDryLine(start,foot)||!incaLand(start.x,start.y))throw Error('Fixture must have a real dry path');
       state.autonomy=false;state.resting=false;state.daytime=55;
       Object.assign(state,start);
       Object.assign(incaActor,{x:cottage.x,y:cottage.y+155,ready:true,room:null});
       focusGameSiblingCamera(state);cameraLastPanAt=performance.now();
       return {start,foot,mode:rebirthWoodlandMode};
      },
      anchor(){return {x:state.x,y:state.y,other:[incaActor.x,incaActor.y],indoors:campDoorRoom?.kind||null,
        who:campDoorRoom?.who||null,dry:incaLand(state.x,state.y),stage:longshipStage(landingSite())};},
      tap(part){
       const rr=gameCanvas.getBoundingClientRect();
       if(part==='exit'){const d=visitorDoor;if(!d)return null;
        return [rr.left+(d.x+d.w/2)*rr.width/gameCanvas.width,rr.top+(d.y+d.h/2)*rr.height/gameCanvas.height];}
       const p=landingSite(),z=worldZoom();return [rr.left+(W/2+(p.x-11-cam.x)*z)*rr.width/W,rr.top+(H/2+(p.y+173-cam.y)*z)*rr.height/H];
      },
      place(spot,clock){
       let shore=null,best=Infinity;
       if(spot==='shore')for(let x=990;x<=1610;x+=16)for(let y=1370;y<=2050;y+=16){
        if(!incaLand(x,y)||rebirthWoodlandWeight(x,y)<.3||![-36,36].some(d=>lakeLevel(x+d,y)<.99||lakeLevel(x,y+d)<.99))continue;
        const rank=Math.hypot(x-1280,y-1720);
        if(rank<best){best=rank;shore={x,y};}
       }
       const road={x:980,y:1000};
       const found={road,camp:{x:cottage.x+90,y:cottage.y+150},landing:shipEntrance(landingSite()),shore};
       if(!found[spot])throw Error('Canonical shore missing');
       state.autonomy=false; state.resting=false;state.daytime=clock;Object.assign(state,found[spot]);
       focusGameSiblingCamera(state);
       return [state.x,state.y,worldZoom()];
      },
      topology(){
       const out=[];for(let y=660;y<=2050;y+=54)for(let x=520;x<=1900;x+=54)
        out.push([Number(lakeLevel(x,y).toFixed(4)),Number(islandDepth(x,y).toFixed(2)),Number(incaLand(x,y)),Number(autoStand(x,y))]);
       return out;
      },
      materialReady(kind){
       if(!rebirthWoodlandMode)return true;
       const source=kind==='landing'?landingWreck:homeExteriorGeometry(displayedHouseTier()).sprite;
       return !!source&&rebirthMaterialCache.has(source)&&rebirthMaterialCache.get(source)!==source;
      },
      apparelReady(){
       return {brian:typeof brianAtlas!=='undefined'&&brianAtlas?(rebirthApparelCache.get(brianAtlas)?.size||0):0,
        haigen:[...haigenApprovedSheets.values()].some(c=>typeof c==='object'&&rebirthApparelCache.has(c)),
        amy:Object.values(amyFrames.idle).some(f=>f?.c&&rebirthApparelCache.has(f.c)),
        inca:Object.values(incaFrames.idle).some(f=>f?.c&&rebirthApparelCache.has(f.c))};
      },
      treesReady(){
       return forestVarietySprites.filter(o=>o.canvas&&rebirthMaterialCache.get(o.canvas)!==o.canvas&&rebirthMaterialCache.has(o.canvas)).length+
        Number(rebirthMaterialCache.get(woodlandSceneryArt)!==woodlandSceneryArt&&rebirthMaterialCache.has(woodlandSceneryArt));
      },
      switchMode(enabled){rebirthWoodlandMode=enabled;woodlandArtCache.clear();draw();},
      glazeReady(){return !!rebirthLakeGlazeCanvas&&time-rebirthLakeGlazeBorn>500;},
      waterClip(rain=0){
       const before=state.weather.rain;state.weather.rain=rain;
       const q=worldZoom(),w=gameCanvas.width,h=gameCanvas.height;
       const paint=(filtered)=>{
        ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
        ctx.translate(W/2,H/2);ctx.scale(q,q);ctx.translate(-cam.x,-cam.y);
        lakeShape();ctx.fillStyle='#69b6bd';ctx.fill();
        if(filtered)drawRebirthLakeGlaze(q);
        ctx.restore();return ctx.getImageData(0,0,w,h).data;
       };
       const a=paint(false),b=paint(true);let changed=0,spill=0,baseWet=0,clearDry=0,delta=0;
       for(let i=0;i<a.length;i+=4){
        if(a[i+3]===0){clearDry++;if(b[i+3]!==0)spill++;continue;}
        if(a[i+3]===255){
         baseWet++;delta+=a[i]+a[i+1]+a[i+2]-b[i]-b[i+1]-b[i+2];
         if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
         if(b[i+3]!==255)spill++;
        }
       }
       state.weather.rain=before;draw();return {changed,spill,baseWet,clearDry,delta,slices:window.rebirthGlazeMs||[]};
      },
      order(){
       const layers=[],wash=drawLakeDepthWash,glaze=drawRebirthLakeGlaze,ref=drawRebirthRushReflections;
       drawLakeDepthWash=(...v)=>{layers.push('wash');return wash(...v);};
       drawRebirthLakeGlaze=(...v)=>{layers.push('colour');return glaze(...v);};
       drawRebirthRushReflections=(...v)=>{layers.push('reflections');return ref(...v);};
       try{draw();}finally{drawLakeDepthWash=wash;drawRebirthLakeGlaze=glaze;drawRebirthRushReflections=ref;}
       return layers;
      },
      canopy(){
       const positions=[],fn=ctx.drawImage;
       ctx.drawImage=function(src,...args){
        if(src&&src===rebirthDappleStamp)positions.push(args);
        return fn.call(this,src,...args);
       };
       try{draw();}finally{ctx.drawImage=fn;}
       return {positions,allDry:positions.every(([x,y,w,h])=>w===70&&h===40&&[0,1,2,3,4].every(i=>
        lakeLevel(x+[0,70,0,70,35][i],y+[0,0,40,40,20][i])>=1.075&&islandDepth(x+[0,70,0,70,35][i],y+[0,0,40,40,20][i])>=88))};
      },
      surface(){
       let n=0;for(const p of draw.fishSurfaceLight||[])if(rebirthWoodlandWeight(p.x,p.y)>.25&&!onLakeIsland(p.x,p.y))n++;
       return n;
      }
     };
    `+mark)});});
   const address=new URL(url);address.searchParams.set('rebirth',rebirth?'woodland':'classic');
   await page.goto(address.href,{waitUntil:'domcontentloaded'});
   const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rebirthQA?.boot().art,undefined,{timeout:65000});
   await ready();const start=await page.evaluate(()=>rebirthQA.start());assert.equal(start.mode,rebirth);
   const tap=async part=>{const pos=await page.evaluate(k=>rebirthQA.tap(k),part);
    assert.ok(pos?.every(Number.isFinite));assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game');
    await page.touchscreen.tap(...pos);};
   const anchored=()=>page.evaluate(()=>rebirthQA.anchor());
   await tap('entry');
   await page.waitForFunction(()=>window.rebirthQA?.anchor().indoors==='ship',undefined,{timeout:6500});
   const walked=await anchored();assert.ok(start.start.y-walked.y>75);assert.equal(walked.who,'haigen');
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   const inside=await anchored();assert.equal(inside.indoors,'ship');assert.equal(inside.who,'haigen');assert.equal(inside.stage,0);
   await page.waitForFunction(()=>rebirthQA.tap('exit'));
   await tap('exit');const exit=await anchored();assert.ok(exit.dry);assert.equal(exit.indoors,null);
   const topology=await page.evaluate(()=>rebirthQA.topology());
   for(const [spot,clock] of [['camp',55],['camp',120],['landing',55],['road',55],['road',120],['shore',55],['shore',120]]){
    const place=await page.evaluate(([s,t])=>rebirthQA.place(s,t),[spot,clock]);assert.equal(place.length,3);
    await page.waitForTimeout(550);
    if(rebirth&&(spot==='camp'||spot==='landing'))await page.waitForFunction(spot=>rebirthQA.materialReady(spot),spot,{timeout:16000});
    if(spot==='shore'&&clock===55){
     if(rebirth)await page.waitForFunction(()=>rebirthQA.glazeReady(),undefined,{timeout:35000});
     const p=await page.evaluate(()=>rebirthQA.waterClip());
     assert.equal(p.spill,0);assert.ok(p.baseWet>500&&p.clearDry>500,JSON.stringify(p));
     if(rebirth){
      assert.ok(p.changed>900&&p.slices.length===21,JSON.stringify(p));
      assert.ok(Math.max(...p.slices)<12,JSON.stringify(p));
      const wet=await page.evaluate(()=>rebirthQA.waterClip(1));
      assert.equal(wet.spill,0);
      assert.ok(wet.delta>p.delta&&p.delta>0,'Overcast colour deepens the same water surface');
      assert.deepEqual(await page.evaluate(()=>rebirthQA.order()),['wash','colour','reflections']);
     }else assert.equal(p.changed,0);
     console.log('PASS original shoreline clip and bounded colour bake',width,rebirth,p);
    }
    if(spot==='road'){
     const {positions,allDry}=await page.evaluate(()=>rebirthQA.canopy());
     assert.ok(allDry);assert.ok(positions.length<=10);
     if(rebirth&&clock===55){assert.ok(positions.length>=1,'road needs at least one visible canopy opening');}
     else assert.equal(positions.length,0);
     console.log('PASS bounded dry trail light',width,rebirth,clock,positions.length);
    }
    if(out&&(rebirth||width===390))await page.screenshot({path:path.join(out,[width,rebirth?'rebirth':'base',spot,clock].join('-')+'.png')});
   }
   if(rebirth){
    const app=await page.evaluate(()=>rebirthQA.apparelReady());
    assert.ok(app.haigen,'Haigen’s existing frame uses the material grade');
    assert.ok(app.brian||app.inca||app.amy,'at least one other family member uses the material grade');
    console.log('PASS wardrobe keeps original pose anchors; graded sources',width,height,app);
    assert.ok(await page.evaluate(()=>rebirthQA.treesReady())>0,'at least one real tree palette is drawn');
    assert.ok(await page.evaluate(()=>rebirthQA.surface())>0,'show water in this slice');
    // Compare TOPOLOGY on the same running save, not on separately randomised scenery.
    const same=await page.evaluate(()=>{const a=rebirthQA.topology();rebirthQA.switchMode(false);const b=rebirthQA.topology();rebirthQA.switchMode(true);return [a,b,rebirthQA.topology()];});
    assert.deepEqual(same[0],same[1]);assert.deepEqual(same[0],same[2]);
   }
   assert.deepEqual(errors,[]);
   snapshots.push({topology,walked:[walked.x,walked.y,walked.stage],exit:[exit.x,exit.y,exit.stage]});
   await page.close();
  }
  assert.deepEqual(snapshots[0].topology.map(v=>v.slice(0,2)),snapshots[1].topology.map(v=>v.slice(0,2)));
  assert.deepEqual(snapshots[0].exit,snapshots[1].exit);
  assert.ok(Math.hypot(snapshots[0].walked[0]-snapshots[1].walked[0],snapshots[0].walked[1]-snapshots[1].walked[1])<8);
  console.log('PASS classic/Rebirth identical '+snapshots[0].topology.length+' playable topology probes, real stair approach, saved visit and dry exit',width,height);
 }
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
