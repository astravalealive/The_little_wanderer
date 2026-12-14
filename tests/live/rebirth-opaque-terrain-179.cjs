'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8990/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const expected='acf98e4f90b21aa2034557bd7d4106255f61f2c60f7545038717d5b8abca8391',hash=b=>createHash('sha256').update(b).digest('hex');
const out=process.env.OUT_DIR;assert.ok(out);fs.mkdirSync(out,{recursive:true});
const helpers=`
const solidWoodlandQA=new WeakSet();
let tryOpaqueQA=false,terrainCountersQA=null,plainFloorQA=null,plainFloorOpaqueQA=false;
function plainFloorAlphaQA(){
 if(plainFloorQA!==woodlandFloorTile){
  plainFloorQA=woodlandFloorTile;plainFloorOpaqueQA=!!plainFloorQA;
  if(plainFloorQA){
   const a=plainFloorQA.getContext('2d').getImageData(0,0,plainFloorQA.width,plainFloorQA.height).data;
   for(let i=3;i<a.length;i+=4)if(a[i]!==255){plainFloorOpaqueQA=false;break;}
  }
 }
 return plainFloorOpaqueQA;
}
function baseTerrainQA(ix,iy){
 if(terrainCountersQA){
  terrainCountersQA.base++;
  if(!islandCache.has(ix+','+iy))terrainCountersQA.misses++;
 }
 return islandChunk(ix,iy);
}
function terrainPairQA(ix,iy){
 const x=ix*islandChunkSize,y=iy*islandChunkSize,s=islandChunkSize;
 if(!tryOpaqueQA||!rebirthWoodlandMode||ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||ctx.shadowBlur||ctx.shadowOffsetX||ctx.shadowOffsetY||(ctx.filter&&ctx.filter!=='none')){
  ctx.drawImage(baseTerrainQA(ix,iy),x,y,s,s);drawWoodlandArtChunk(ix,iy);return;
 }
 const art=drawWoodlandArtChunk(ix,iy,true);
 if(!art||!solidWoodlandQA.has(art)||!plainFloorAlphaQA())ctx.drawImage(baseTerrainQA(ix,iy),x,y,s,s);
 else if(terrainCountersQA)terrainCountersQA.skips++;
 if(art)ctx.drawImage(art,x,y,s,s);
}
`;
const probe=`
window.opaqueTerrainQA={
 ready(){return !!woodlandFloorTile&&woodlandOverlayImage.complete&&woodlandLeafSprites.length>0;},
 park(x,y){
  Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
  state.autonomy=false;state.resting=false;state.daytime=48;
  if(state.weather)Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
 },
 pair(x,y,scale,night,mode,withoutArt=false){
  const prior={mode:tryOpaqueQA,cam:{...cam},zoom:cameraZoom,floor:woodlandFloorTile};
  Object.assign(cam,{x,y});cameraZoom=scale;
  if(withoutArt)woodlandFloorTile=null;
  const {width,height}=cv, z=worldZoom(), dx=width/W,dy=height/H;
  const count=()=>({base:0,skips:0,misses:0});
  const paint=trial=>{
   tryOpaqueQA=trial;terrainCountersQA=count();
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#7f9f64';ctx.fillRect(0,0,width,height);
   ctx.setTransform(dx*z,0,0,dy*z,dx*(W/2-x*z),dy*(H/2-y*z));
   if(mode==='alpha')ctx.globalAlpha=.74;
   const start=performance.now();drawExpandedTerrain(night);
   const ms=performance.now()-start;
   ctx.restore();
   const stats=terrainCountersQA;terrainCountersQA=null;
   return {rgba:ctx.getImageData(0,0,width,height).data,stats,ms};
  };
  try{
   const a=paint(false),b=paint(true);
   let changed=0,max=0,gt2=0,interior=0;
   const x0=dx*(W/2-x*z),y0=dy*(H/2-y*z),piece=512;
   for(let i=0;i<a.rgba.length;i+=4){
    const p=Math.max(Math.abs(a.rgba[i]-b.rgba[i]),Math.abs(a.rgba[i+1]-b.rgba[i+1]),Math.abs(a.rgba[i+2]-b.rgba[i+2]),Math.abs(a.rgba[i+3]-b.rgba[i+3]));
    if(p){
     changed++;max=Math.max(max,p);if(p>2)gt2++;
     const sx=(i/4)%width,sy=Math.floor(i/4/width),u=(sx-x0)/(dx*z*piece),v=(sy-y0)/(dy*z*piece);
     if(Math.min(Math.abs(u-Math.round(u))*dx*z*piece,Math.abs(v-Math.round(v))*dy*z*piece)>2.1)interior++;
    }
   }
   return {changed,max,gt2,interior,pixels:width*height,base:a.stats,trial:b.stats};
  }finally{Object.assign(cam,prior.cam);cameraZoom=prior.zoom;woodlandFloorTile=prior.floor;tryOpaqueQA=prior.mode;terrainCountersQA=null;}
 },
 cold(trial){
  islandCache.clear();woodlandArtCache.clear();
  terrainCountersQA={base:0,skips:0,misses:0};
  tryOpaqueQA=trial;
  const t=performance.now();draw();
  const s={trial,ms:performance.now()-t,...terrainCountersQA};terrainCountersQA=null;return s;
 },
 run(trial,ms){return new Promise(resolve=>{
  tryOpaqueQA=trial;let prev=null;const intervals=[],start=performance.now();
  function frame(t){
   if(prev!==null)intervals.push(t-prev);prev=t;
   if(performance.now()-start<ms||intervals.length<12&&performance.now()-start<6500)requestAnimationFrame(frame);
   else resolve({intervals,x:cam.x,y:cam.y});
  }requestAnimationFrame(frame);
 });}
};
`;
function patch(source){
 const replace=(key,value)=>{assert.equal(source.split(key).length,2,key);source=source.replace(key,()=>value);};
 replace('function drawWoodlandArtChunk(ix,iy){',helpers+'function drawWoodlandArtChunk(ix,iy,returnImageQA=false){');
 replace(' for(let y=0;y<65;y++)for(let x=0;x<65;x++){\n p.data[(y*65+x)*4+3]=woodlandMaskOpacity(x0+x*8,y0+y*8);',
 ' let entireMaskQA=true;\n for(let y=0;y<65;y++)for(let x=0;x<65;x++){\n  const a=p.data[(y*65+x)*4+3]=woodlandMaskOpacity(x0+x*8,y0+y*8);if(a!==255)entireMaskQA=false;');
 replace(' m.putImageData(p,0,0);g.globalCompositeOperation=\'destination-in\';g.drawImage(mask,-4,-4,520,520);',
 ' m.putImageData(p,0,0);g.globalCompositeOperation=\'destination-in\';g.drawImage(mask,-4,-4,520,520);if(entireMaskQA)solidWoodlandQA.add(cv);');
 replace(' ctx.drawImage(cv,ix*512,iy*512,512,512);',' if(returnImageQA)return cv;\n ctx.drawImage(cv,ix*512,iy*512,512,512);');
 replace('{ctx.drawImage(islandChunk(ix,iy),ix*islandChunkSize,iy*islandChunkSize,islandChunkSize,islandChunkSize);drawWoodlandArtChunk(ix,iy);}','{terrainPairQA(ix,iy);}');
 replace(' window.__v127Bridge={',probe+' window.__v127Bridge={');
 return source;
}
const pctl=(v,q)=>{const a=[...v].sort((a,b)=>a-b);return a[Math.min(a.length-1,Math.ceil(a.length*q)-1)];};
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const result={};
 try{
  for(const [width,height,dpr,classic] of [[844,390,1,false],[1024,768,2,false],[844,390,1,true]]){
   const page=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text();assert.equal(hash(s),expected);await r.fulfill({response,body:patch(s)});});
   const href=new URL(url);if(classic)href.searchParams.set('rebirth','classic');
   await page.goto(href.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.opaqueTerrainQA?.ready(),undefined,{timeout:80000});
   const r=result[classic?'classic':width]={parity:[],timings:{},cold:[]};
   const views=classic?[[1380,1720],[1026.43,1312.67]]:[[1380,1720],[1380.43,1720.71],[1026,1312],[1026.43,1312.67],[888,951],[888.43,951.67],[4050,2500],[1026,-1400]];
   for(const [i,[x,y]] of views.entries()){
    const opts=[x,y,i%2?1.127:1,i%2?.46:0,'normal',false];
    r.parity.push({opts,...await page.evaluate(v=>window.opaqueTerrainQA.pair(...v),opts)});
   }
   for(const effects of [[1380,1720,1,0,'alpha',false],[1380,1720,1,0,'normal',true]]){
    const row=await page.evaluate(v=>window.opaqueTerrainQA.pair(...v),effects);
    assert.equal(row.trial.skips,0);r.parity.push({opts:effects,...row});
   }
   if(classic)assert.ok(r.parity.every(x=>x.trial.skips===0));
   else assert.ok(r.parity.some(x=>x.trial.skips>0));
   console.log(JSON.stringify({width,classic,parity:r.parity.map(x=>[x.opts,x.changed,x.interior,x.max,x.trial.skips])}));
   // Never use faster-but-wrong draws as a proposed change.
   if(!classic&&r.parity.every(x=>x.changed===0)){
    for(const [label,x,y] of [['camp',1380,1720],['trail',1026,1312],['wreck',888,951]]){
     await page.evaluate(v=>window.opaqueTerrainQA.park(...v),[x,y]);await page.waitForTimeout(700);
     const rows=r.timings[label]=[];
     for(const trial of [false,true,true,false]){
      await page.waitForTimeout(130);const t=await page.evaluate(trial=>window.opaqueTerrainQA.run(trial,1800),trial);
      assert.ok(Math.abs(t.x-x)<3&&Math.abs(t.y-y)<3);
      rows.push({trial,frames:t.intervals.length,p50:pctl(t.intervals,.5),p95:pctl(t.intervals,.95)});
     }
     console.log(JSON.stringify({width,label,rows}));
    }
    await page.evaluate(()=>window.opaqueTerrainQA.park(1380,1720));
    for(const trial of [false,true,true,false])r.cold.push(await page.evaluate(v=>window.opaqueTerrainQA.cold(v),trial));
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  fs.writeFileSync(path.join(out,'opaque-proof.json'),JSON.stringify(result,null,1)+'\n');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
