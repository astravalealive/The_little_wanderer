'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const old='/woodland_base.png',small='/woodland_base_tile_384.png',base="./woodland_base.png?v=470",tile="./woodland_base_tile_384.png?v=1";
const marker=' window.__v127Bridge={',hash=x=>createHash('sha256').update(x).digest('hex');
const probe=`
 window.woodlandTileQA={
 ready:()=>!!woodlandFloorTile&&woodlandOverlayImage.complete&&woodlandOverlayImage.naturalWidth>0&&woodlandLeafSprites.length>0,
 pixels(){
  woodlandArtCache.clear();
  return {loaded:[woodlandFloorImage.naturalWidth,woodlandFloorImage.naturalHeight],
   canvas:[woodlandFloorTile.width,woodlandFloorTile.height],
   opaque:hasOpaqueWoodlandFloor(),
   data:[woodlandFloorTile,...[[2,3],[1,1],[4,2]].map(([x,y])=>drawWoodlandArtChunk(x,y,true))].map(c=>c.toDataURL())};
 }
 };`;
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXE,headless:true,args:['--no-sandbox']});
try{
 for(const [w,h] of [[390,844],[1024,768]]){
  const seen={};
  for(const mode of ['original','compact',...(w===390?['missing']:[])]){
   const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
   const errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{const u=new URL(r.url());if(u.pathname===old||u.pathname===small)requests.push(u.pathname)});
   await p.route('**/jszip@*/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),source=await response.text();
    assert.equal(source.split(marker).length,2);
    assert.ok(source.includes("woodlandFloorImage.src='"+tile+"'"));
    const patched=mode==='original'?source.replace("woodlandFloorImage.src='"+tile+"'","woodlandFloorImage.src='"+base+"'"):source;
    await r.fulfill({response,body:patched.replace(marker,probe+marker)});
   });
   if(mode==='missing')await p.route('**/woodland_base_tile_384.png?*',r=>r.fulfill({status:404,body:''}));
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.woodlandTileQA?.ready(),null,{timeout:65000});
   const q=await p.evaluate(()=>woodlandTileQA.pixels());
   assert.deepEqual(q.canvas,[384,256]);assert.equal(q.opaque,true);assert.deepEqual(errors,[]);
   assert.deepEqual(requests,mode==='original'?[old]:mode==='compact'?[small]:[small,old]);
   assert.deepEqual(q.loaded,mode==='compact'?[384,256]:[1536,1024]);
   seen[mode]=q.data.map(data=>hash(Buffer.from(data.split(',')[1],'base64')));
   if(mode!=='original')assert.deepEqual(seen[mode],seen.original,'tile and three real composited terrain chunks must exactly match');
   if(process.env.FLOOR_QA_OUT)await p.screenshot({path:process.env.FLOOR_QA_OUT+'/floor-'+w+'-'+mode+'.png'});
   await p.close();
   console.log('PASS',w,h,mode,requests,seen[mode]);
  }
 }
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
