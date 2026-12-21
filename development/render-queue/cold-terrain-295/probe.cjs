'use strict';
// Scratch-only probe against exact public Patch 295; no owner save, no code is written back.
const assert=require('node:assert/strict'), crypto=require('node:crypto'), fs=require('node:fs');
const {chromium}=require('playwright-core');
const sha='f2e4c0fa50831dd2c098ceb940b273a9e43fa7ee';
const origin='https://astravalealive.github.io/The_little_wanderer/';
const live=new URL('haigen.html?patch=295',origin);
const src=fs.readFileSync(process.env.RAVEN_ENGINE||'./haigen-engine-v588.js');
assert.equal(crypto.createHash('sha1').update('blob '+src.length+'\0').update(src).digest('hex'),sha);
const s=src.toString(),mark=' window.__v127Bridge={';
const rgb=s.slice(s.indexOf('function islandTerrainRGB('),s.indexOf('// V424: hand-shaped Forgotten Swamps'));
const bake=s.slice(s.indexOf('function islandChunk('),s.indexOf('const islandOutline='));
function one(s,a,b){assert.equal(s.split(a).length,2,a);return s.replace(a,b)}
const optRGB=one(one(rgb,'function islandTerrainRGB(x,y,regionIndices=null)','function qaTerrainRGB(x,y,regionIndices=null,deep=false)'),'const d=islandDepth(x,y);','const d=deep?541:islandDepth(x,y);');
const optBake=one(one(one(bake,'function islandChunk(','function qaBake('),'const indices=','const deep=qaDeep(ix,iy);\n const indices='),'islandTerrainRGB((ix+(x+.5)/islandResolution)*islandChunkSize,(iy+(y+.5)/islandResolution)*islandChunkSize,indices)','qaTerrainRGB((ix+(x+.5)/islandResolution)*islandChunkSize,(iy+(y+.5)/islandResolution)*islandChunkSize,indices,deep)');
const qa=`
${optRGB}
${optBake}
function qaDeep(ix,iy){
 const size=islandChunkSize,x=ix*size,y=iy*size;
 const {cx,cy,rx,ry,scale,cutA,cutB,cutC,bight}=mainlandDepthShape;
 const dx=Math.max(Math.abs(x-cx),Math.abs(x+size-cx))/rx;
 const dy=Math.max(Math.abs(y-cy),Math.abs(y+size-cy))/ry;
 return (1-Math.abs(cutA)-Math.abs(cutB)-Math.abs(cutC)-Math.abs(bight)-Math.hypot(dx,dy))*scale>541;
}
window.qaRavenTerrain=function(){
 const route=[[2,3],[3,3],[2,2],[3,2],[1,2],[1,1],[0,1],[0,0],[1,0],[2,1],[3,1],[2,0]];
 const bounds=[[-6,1],[-5,0],[-14,2],[17,13],[11,12],[12,13],[9,4],[8,5],[1,-8],[8,14],[11,4],[0,7],[9,0],[9,1],[-11,1]];
 const ring=[];for(let iy=-8;iy<=16;iy++)for(let ix=-13;ix<=18;ix++)if(qaDeep(ix,iy)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>!qaDeep(ix+dx,iy+dy)))ring.push([ix,iy]);
 const read=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 const test=new Map([...route,...bounds,...ring].map(p=>[p.join(','),p]));
 let pixels=0,deep=0;
 for(const p of test.values()){
  islandCache.clear();const a=read(islandChunk(...p));
  islandCache.clear();const b=read(qaBake(...p));
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error('Terrain RGBA mismatch '+p+' byte '+i+' '+a[i]+' vs '+b[i]);
  pixels+=a.length/4;if(qaDeep(...p))deep++;
 }
 const measure=(fn,pts,warm)=>{
  if(!warm)islandCache.clear();
  const t=performance.now();for(const p of pts)fn(...p);return performance.now()-t;
 };
 const runs=[];
 for(let i=0;i<12;i++){
  const row={};
  for(const [name,fn] of i%2?[['trial',qaBake],['base',islandChunk]]:[['base',islandChunk],['trial',qaBake]]){
   row[name]=+measure(fn,route,false).toFixed(2);row[name+'Warm']=+measure(fn,route,true).toFixed(2);
  }runs.push(row);
 }
 islandCache.clear();
 return {patch:295,classic:!rebirthWoodlandMode,chunks:test.size,deep,pixels,route,deepRoute:route.filter(p=>qaDeep(...p)).length,runs};
};
`;
const patched=one(s,mark,qa+mark);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined,executablePath:process.env.CHROMIUM_EXE||'/tmp/chromium'});
 try{
  for(const [width,height,classic] of [[390,844,false],[1024,768,false],[390,844,true]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,ignoreHTTPSErrors:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/haigen-engine-v588.js?v=sha-f94f184b7d88',async r=>{
    assert.equal(new URL(r.request().url()).origin,live.origin);
    await r.fulfill({body:patched,contentType:'application/javascript'});
   });
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   const u=new URL(live);if(classic)u.searchParams.set('rebirth','classic');
   await page.goto(u.href,{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('meta[name="haigen-revision"]').getAttribute('content'),'295');
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.qaRavenTerrain,undefined,{timeout:75000});
   const measured=await page.evaluate(()=>qaRavenTerrain());
   assert.equal(measured.classic,classic);assert.deepEqual(errors,[]);
   console.log(JSON.stringify({width,height,...measured}));
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
