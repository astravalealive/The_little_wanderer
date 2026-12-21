'use strict';
const assert=require('node:assert/strict'), crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8918/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Only disposable local game profiles');
const mark=' window.__v127Bridge={';
const tileTest=`
window.qaColdTerrain=()=>{
 const centres=[[2,3],[3,3],[2,2],[3,2],[1,2],[1,1],[0,1],[0,0],[1,0],[2,1],[3,1],[2,0],
 [-6,1],[-5,0],[-14,2],[17,13],[11,12],[12,13],[9,4],[8,5],[1,-8],[8,14],[11,4],[0,7],[9,0],[9,1],[-11,1]];
 const test=new Map(centres.map(p=>[p.join(','),p]));
 for(let y=-8;y<=16;y++)for(let x=-13;x<=18;x++){
  if(islandChunkEntirelyInlandForPaint(x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>!islandChunkEntirelyInlandForPaint(x+dx,y+dy)))test.set(x+','+y,[x,y]);
 }
 const rgba=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 let pixels=0,inland=0;
 for(const p of test.values()){
  islandCache.clear();const a=rgba(qaUnoptimisedIslandChunk(...p));
  islandCache.clear();const b=rgba(islandChunk(...p)),hit=islandChunkEntirelyInlandForPaint(...p);
  if(hit){
   inland++;
   for(let y=0;y<islandResolution;y+=4)for(let x=0;x<islandResolution;x+=4){
    const d=islandDepth((p[0]+(x+.5)/islandResolution)*islandChunkSize,(p[1]+(y+.5)/islandResolution)*islandChunkSize);
    if(!(d>541))throw Error('Estimated depth wrongly covers shore '+p+' '+d);
   }
  }
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error('Terrain RGBA mismatch '+p+' at byte '+i);
  pixels+=a.length/4;
 }
 islandCache.clear();
 // Negative control: applying the same shortcut indiscriminately to sea would be visible.
 const neverUseDepth=[-8000,500], real=islandTerrainRGB(...neverUseDepth,null,false), wrong=islandTerrainRGB(...neverUseDepth,null,true);
 return {pixels,inland,shore:test.size-inland,classic:!rebirthWoodlandMode,real,wrong};
};
`;
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
  for(const [width,height,classic] of [[390,844,false],[1024,768,false],[390,844,true]]){
   const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const res=await r.fetch(), bytes=await res.body(),s=bytes.toString('utf8');
    assert.equal(new URL(r.request().url()).searchParams.get('v'),'sha-'+crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12));
    const a=s.indexOf('function islandChunk(ix,iy){'),z=s.indexOf('const islandOutline=',a);
    assert.ok(a>=0&&z>a&&s.split(mark).length===2);
    const block=s.slice(a,z);
    assert.equal(block.split('const deep=islandChunkEntirelyInlandForPaint(ix,iy);').length,2);
    const reference=block.replace('function islandChunk(','function qaUnoptimisedIslandChunk(')
                         .replace('const deep=islandChunkEntirelyInlandForPaint(ix,iy);','const deep=false;');
    await r.fulfill({response:res,body:s.replace(mark,reference+tileTest+mark)});
   });
   const u=new URL(url);u.searchParams.set('rebirth',classic?'classic':'woodland');
   await page.goto(u.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.qaColdTerrain,undefined,{timeout:65000});
   const c=await page.evaluate(()=>window.qaColdTerrain());
   assert.equal(c.classic,classic);assert.ok(c.pixels>=1000000&&c.inland>=50&&c.shore>=8,JSON.stringify(c));
   assert.notDeepEqual(c.real,c.wrong);assert.deepEqual(errors,[]);
   console.log('PASS cold inland terrain',width,height,c.classic?'Classic':'Rebirth',c.pixels+' pixel-exact; forced sea shortcut rejected');
   await page.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
