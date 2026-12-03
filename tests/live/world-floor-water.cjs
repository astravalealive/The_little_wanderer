/* Local visual smoke and hydrology checks for the canonical browser build. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const output=process.env.FLOOR_QA_OUT||'/tmp/haigen-floor-qa';
fs.mkdirSync(output,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),js=await response.text(),mark=' window.__v127Bridge={';
  assert.ok(js.includes(mark));
  await r.fulfill({response,body:js.replace(mark,`
   window.floorQA={
    scene(x,y){
      state.autonomy=false;state.resting=false;state.daytime=48;state.weather.rain=0;
      state.x=x;state.y=y;cam.x=x;cam.y=y;cameraLastPanAt=performance.now();
      cameraDetached=true;cameraReleaseAt=-Infinity;idleTime=0;
    },
    features(){
     const mid=mountainRiverPoints[19],westernLake={x:pond.x-pond.rx*4,y:pond.y},ey=2670,lavaY=2750,lavaX=emberLavaX(lavaY,-1),openSea={x:-10000,y:0};
     let fen=null;for(let y=-1200;y<2800&&!fen;y+=60)for(let x=-3750;x<-1520;x+=50){
      if(fenWater(x,y)>.78&&fenTrailDistance(x,y)>160&&islandDepth(x,y)>90){fen={x,y};break;}
     }
     return {
      wet:[[pond.x,pond.y],[westernLake.x,westernLake.y],[mid.x,mid.y],[easternRiverX(ey),ey],[lavaX,lavaY],[openSea.x,openSea.y],[fen.x,fen.y]].map(([x,y])=>({x,y,dry:drySceneryGround(x,y,16),scenery:typeDry(x,y),rgb:islandTerrainRGB(x,y)})),
      dry:[[2800,1940],[6630,2750],[easternRiverX(ey)-230,ey]].map(([x,y])=>({x,y,dry:drySceneryGround(x,y,16)})),
      lookup:[pond.x,pond.y,mid.x,mid.y,easternRiverX(ey),ey,lavaX,lavaY],
      anchors:expandedRegions.map(r=>{
       let best=null;
       for(let y=r.y+120;y<r.y+r.h;y+=220)for(let x=r.x+120;x<r.x+r.w;x+=220){
        if(expandedRegion(x,y)!==r||!drySceneryGround(x,y,30)||(r.id==='snow'&&Math.hypot(x-frosthold.x,y-frosthold.y)<1750))continue;
        const centre=r.id==='snow'?Math.hypot(x+2400,y+4450)/2600:Math.hypot((x-r.x)/r.w-.5,(y-r.y)/r.h-.5),dep=islandDepth(x,y);
        const score=centre+(r.id==='coast'?Math.abs(dep-270)/3800:0);
        if(!best||score<best.score)best={id:r.id,x,y,score,rgb:islandTerrainRGB(x,y)};
       }
       return best;
      }),
      safe:[easternBridges.length,window.__haigenTrailsReady,typeof drawFrogNursery,typeof drawLilyBeds,validEditorSurface(easternRiverX(ey),ey,'bridge'),validEditorSurface(easternRiverX(ey),ey,'rock')]
     };
     function typeDry(x,y){const o={x,y,type:'tree',size:1};return [landSceneryFootprint(o),canPlaceScenery(o)];}
    },
    crossBridge(){
      const y=easternBridges[0].y,x=easternRiverX(y);
      this.scene(x-150,y);keys.ArrowRight=true;
      try{for(let i=0;i<125&&state.x<x+130;i++)update(32);}
      finally{delete keys.ArrowRight;}
      return {from:x-150,to:state.x,east:x+110,y:state.y,bridgeY:y};
    },
    runSample(){
      // Compare pure raster sampling with this scene's already-loaded assets, not the frame loop.
      const t=performance.now();let sum=0;
      for(let iy=0;iy<84;iy++)for(let ix=0;ix<112;ix++)sum+=islandTerrainRGB(2070+ix*26,1250+iy*26)[0];
      return {ms:performance.now()-t,sum};
    }
   };
  `+mark)});
 });
 await page.goto(url.href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.floorQA&&window.__v127UIReady,undefined,{timeout:45000});
 const f=await page.evaluate(()=>floorQA.features());
 assert.ok(f.anchors.every(Boolean),'every authored region has dry terrain');
 assert.ok(f.wet.every(site=>!site.dry&&site.scenery.every(v=>!v)),JSON.stringify(f.wet));
 assert.ok(f.dry.every(site=>site.dry),JSON.stringify(f.dry));
 assert.deepEqual(f.safe,[3,true,'function','function',true,false]);
 assert.equal(new Set(f.anchors.map(a=>a.rgb.map(Math.round).join(','))).size,f.anchors.length);
 const [px,py,mx,my,ex,ey,lx,ly]=f.lookup;
 const options=process.env.FLOOR_QA_SCENES?.split(',');
 const shots=[{id:'woodland-and-trail',x:2800,y:1940},{id:'great-lake',x:px,y:py},{id:'mountain-river',x:mx,y:my},{id:'eastern-bridge',x:ex,y:ey},{id:'lava',x:lx,y:ly},...f.anchors];
 for(const scene of shots){
  if(options&&!options.includes(scene.id))continue;
  await page.evaluate(({x,y})=>floorQA.scene(x,y),scene);
  await page.waitForTimeout(650);
  await page.screenshot({path:path.join(output,scene.id+'.png'),timeout:45000});
  console.log('Scene',scene.id,scene.x,scene.y);
 }
 const bridge=await page.evaluate(()=>floorQA.crossBridge());
 assert.ok(bridge.to>bridge.east&&Math.abs(bridge.y-bridge.bridgeY)<8,'must still walk across: '+JSON.stringify(bridge));
 const sample=await page.evaluate(()=>[floorQA.runSample(),floorQA.runSample(),floorQA.runSample()]);
 fs.writeFileSync(path.join(output,'sites.json'),JSON.stringify({features:f,sample,errors,bad},null,2));
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 console.log('PASS: distinct ground across eight regions; no land scenery in seven wet/hazard samples; bridge and pond-life renderers retained.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
