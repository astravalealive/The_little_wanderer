/* Read-only forest-entry benchmark for the canonical local game. */
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const fs=require('node:fs'),os=require('node:os'),p=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use a local checkout, not a public or live save.');
const chunkMode=process.env.FOREST_PROFILE_CHUNKS==='1';
const out=process.env.FOREST_PROFILE_OUT||fs.mkdtempSync(p.join(os.tmpdir(),'haigen-forest-'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try {
 const ctx=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const page=await ctx.newPage();page.setDefaultTimeout(45000);const errors=[],bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.url().split('?')[0]);});
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{
  const raw=await r.fetch(),js=await raw.text();
  const marker=' window.__v127Bridge={';
  assert.ok(js.includes(marker));
  await r.fulfill({response:raw,body:js.replace(marker,`
    let perfParts={},chunkFrames=[],routeProg=null,profileOn=false;
    function wrapChunk(fn,name,cache){
      return function(x,y){
       if(!profileOn)return fn(x,y);
       const hit=cache.has(x+','+y),before=performance.now();
       try{return fn(x,y)}finally{
        const q=perfParts[name+(hit?':hit':':miss')]??={ms:0,calls:0};
        const elapsed=performance.now()-before;q.ms+=elapsed;q.calls++;
        if(!hit){
         const frame=window.__haigenPerfDiag.frames;
         chunkFrames[frame]=(chunkFrames[frame]||0)+elapsed;
        }
       }
      };
    }
    if(${chunkMode}){
     islandChunk=wrapChunk(islandChunk,'islandChunk',islandCache);
     drawWoodlandArtChunk=wrapChunk(drawWoodlandArtChunk,'woodlandArt',woodlandArtCache);
     coastDepthChunk=wrapChunk(coastDepthChunk,'coastDepth',coastDepthChunks);
    }
    function wrapProfile(fn,name){return function(...args){
      if(!profileOn)return fn.apply(this,args);
      const before=performance.now();try{return fn.apply(this,args)}finally{
       const q=perfParts[name]??={ms:0,calls:0};q.ms+=performance.now()-before;q.calls++;
      }
    }}
    function treeCount(x,y){const z=worldZoom(),w=W/z/2,h=H/z/2;return sceneryInView(x,y,w,h).filter(o=>o.type==='tree'&&Math.abs(o.x-x)<w&&Math.abs(o.y-y)<h&&canPlaceScenery(o)&&!state.removed.includes(o.id)&&!campsiteProtected(o)).length;}
    for(const [key,orig] of Object.entries({drawExpandedTerrain,rbDrawGround,drawWoodlandFloorV391,drawWoodlandPathEdges,path,sceneryInView,drawWoodlandArtwork,drawForestVariety,rbDrawTree,drawWoodlandDetail,drawWetGround,overhaulBiomeFloor,drawMoonlight,tickInca,tickWildRabbits,update})){
      const wrapped=wrapProfile(orig,key); eval(key+'=wrapped');
    }
    const originalDraw=draw;
    draw=function(){
     if(routeProg){
      const q=routeProg,u=Math.min(1,window.__haigenPerfDiag.frames/q.travelFrames);
      cam.x=q.x+(q.ex-q.x)*u;cam.y=q.y+(q.ey-q.y)*u;idleTime=0;
     }
     return originalDraw();
    };
    window.forestQA={
      sites(){const a=[];for(let y=650;y<=3450;y+=240)for(let x=350;x<=3450;x+=240){if(expandedRegion(x,y)?.id!=='woodland'&&walkingLakeLevel(x,y)<1)continue;a.push({x,y,trees:treeCount(x,y)});}return a.sort((a,b)=>b.trees-a.trees);},
      position(x,y){state.autonomy=false;state.x=x;state.y=y;state.daytime=48;idleTime=0;cameraDetached=true;cameraReleaseAt=-Infinity;cam.x=x;cam.y=y;routeProg=null;},
      compareMask(){
       const counts={zero:0,partial:0,full:0,samples:0};
       for(const [ix,iy] of [[2,2],[5,2],[6,2],[8,2],[9,4],[-4,1],[9,7],[2,-4],[11,8],[0,-9]]){
        for(let j=0;j<65;j++)for(let i=0;i<65;i++){
         const x=ix*512+i*8,y=iy*512+j*8,region=woodlandSurfaceRegion(x,y);
         const bank=easternRiverX(y)-easternRiverWidth(y)-x,depth=islandDepth(x,y)-25;
         const actual=woodlandMaskOpacity(x,y),p=biomePosition(x,y);
         if(!Number.isInteger(actual)||actual<0||actual>255)throw new Error('Invalid woodland alpha '+actual);
         if((bank<=0||depth<=0||easternRiverDepth(x,y)<0||(region&&!woodlandClearingPaint(x,y)))&&actual!==0)
          throw new Error('Woodland art outside its owner or over water at '+x+','+y);
         const far=bank>=96&&depth>=96&&expandedRegions.every(r=>paintedBiomeDistance(r,p)<=-185);
         if(far&&actual!==255)throw new Error('Established woodland art lost full coverage at '+x+','+y);
         counts[actual===0?'zero':actual===255?'full':'partial']++;counts.samples++;
        }
       }
       return counts;
      },
      ready(){return !!woodlandFloorTile&&woodlandLeavesImage.complete&&woodlandOverlayImage.complete;},
      begin(x,y,ex,ey,travelFrames,cold=false){this.position(x,y);perfParts={};chunkFrames=[];if(cold){islandCache.clear();woodlandArtCache.clear();coastDepthChunks.clear();}const d=window.__haigenPerfDiag;Object.assign(d,{enabled:true,frames:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],lastFrame:0,lastPanel:1e12});profileOn=true;routeProg={x,y,ex,ey,travelFrames};},
      end(){profileOn=false;const d=window.__haigenPerfDiag;d.enabled=false;const z=worldZoom();return {screens:[W,H,dpr],camera:[cam.x,cam.y],zoom:z,treeCount:treeCount(cam.x,cam.y),frames:d.frames,updateMs:d.updateMs,renderMs:d.renderMs,gaps:d.frameGapMs.slice(),work:d.frameMs.slice(),sections:perfParts,chunkFrames};}
    };
   `+marker)});
 });
 await page.goto(url.href,{waitUntil:'domcontentloaded'});
 console.log('BOOT',await page.evaluate(()=>[window.__haigenWorldReady,!!window.forestQA,window.__v127UIReady,window.__v126SkolliStatus?.()?.loaded]),errors);
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.forestQA&&window.__v127UIReady,undefined,{timeout:45000});
 await page.waitForTimeout(1400);
 if(chunkMode)await page.waitForFunction(()=>forestQA.ready());
 const sites=await page.evaluate(()=>forestQA.sites());const dense=sites[0];const edge=sites.filter(v=>Math.hypot(v.x-dense.x,v.y-dense.y)<=900&&v.trees<dense.trees*.72).at(0)??sites[sites.length-1];
 console.log('SITES',edge,dense);
 const results=[];
 for(let run=0;run<3;run++)for(const sample of chunkMode?[['entry-cold',{x:2990,y:1370},{x:3230,y:1370}],['entry-warm',{x:2990,y:1370},{x:3230,y:1370}]]:[...(run%2?[['forest-entry',edge,dense],['edge-still',edge,edge]]:[['edge-still',edge,edge],['forest-entry',edge,dense]]),['forest-still',dense,dense]]){
  const [name,from,to]=sample;
  await page.evaluate(([x,y])=>forestQA.position(x,y),[from.x,from.y]);await page.waitForTimeout(500);
  await page.evaluate(args=>forestQA.begin(...args),[from.x,from.y,to.x,to.y,chunkMode?14:24,name==='entry-cold']);await page.waitForFunction(()=>window.__haigenPerfDiag.frames>=36,undefined,{polling:100,timeout:45000});
  const rec=await page.evaluate(()=>forestQA.end());assert.ok(rec.frames>=12,JSON.stringify(rec));const row={run:run+1,name,...rec};results.push(row);fs.writeFileSync(p.join(out,'forest-data.json'),JSON.stringify({edge,dense,results,errors,failedAssets:[...new Set(bad)]},null,2));console.log('RUN',JSON.stringify({run:run+1,name,frames:rec.frames,trees:rec.treeCount,render:rec.renderMs/rec.frames,update:rec.updateMs/rec.frames,...(chunkMode?{sections:rec.sections,maxChunkMs:Math.max(0,...rec.chunkFrames.filter(Number.isFinite))}:{})}));
 }
 if(chunkMode)for(const rec of results){
  const misses=Object.entries(rec.sections).filter(([k])=>k.endsWith(':miss')).reduce((sum,[,v])=>sum+v.calls,0);
  assert.ok(rec.name==='entry-cold'?misses>0:misses===0,`${rec.name} had ${misses} cache misses`);
 }
 if(chunkMode){
  const mask=await page.evaluate(()=>forestQA.compareMask());
  assert.ok(mask.zero>0&&mask.partial>0&&mask.full>0,JSON.stringify(mask));
  console.log('MASK PARITY',mask);
 }
 await page.screenshot({path:p.join(out,'forest-dense.png'),timeout:45000});
 fs.writeFileSync(p.join(out,'forest-data.json'),JSON.stringify({edge,dense,results,errors,failedAssets:[...new Set(bad)]},null,2));console.log('ERRORS',errors,'ASSETS',[...new Set(bad)].slice(0,12));
 console.log('Evidence:',out);assert.equal(errors.length,0);assert.equal(bad.length,0,'Canonical assets must load for a comparable baseline.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
