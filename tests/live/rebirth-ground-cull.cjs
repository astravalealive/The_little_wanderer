'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8912/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const rr=await r.fetch(),src=await rr.text(),mark=' window.__v127Bridge={';assert.equal(src.split(mark).length,2);
   assert.ok(src.includes('const indices=rebirthWoodlandMode?groundChunkPalette(ix,iy):null;'));
   await r.fulfill({response:rr,body:src.replace('const indices=rebirthWoodlandMode?groundChunkPalette(ix,iy):null;','const indices=rebirthGroundCullTest?groundChunkPalette(ix,iy):null;').replace(mark,`
    let rebirthGroundCullTest=true,shown=null;
    const originalIslandChunk=islandChunk;
    islandChunk=(x,y)=>{
     const k=x+','+y,miss=!islandCache.has(k),t=performance.now(),c=originalIslandChunk(x,y);
     if(shown&&miss)shown.push({k,ms:+(performance.now()-t).toFixed(2),w:c.width,h:c.height});
     return c;
    };
    window.rebirthGroundCullQA={
     ready:()=>!!woodlandFloorTile&&!!window.__v127Bridge,
     compare(){
      const tiles=[[2,3],[3,3],[4,2],[6,2],[5,5],[5,6],[6,6],[6,3],[8,8],[8,14],[14,10],[15,12],[15,18],[20,18],
       [-4,2],[-5,5],[-9,2],[-13,2],[-4,-4],[1,-4],[1,-3],[-7,14],[7,14],[7,17],[-13,15],[13,9],[14,9]];
      let mismatch=0,active=0,pixels=0;
      for(const [x,y] of tiles){
       const k=x+','+y,sample=mode=>{islandCache.delete(k);rebirthGroundCullTest=mode;return islandChunk(x,y).getContext('2d').getImageData(0,0,128,128).data;};
       const a=sample(false),b=sample(true);for(let i=0;i<a.length;i+=4){
        if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])mismatch++;
        pixels++;
       }
       active+=groundChunkPalette(x,y).length;
      }
      rebirthGroundCullTest=true;return {pixels,mismatch,active,baseline:tiles.length*biomePalette.length,tiles:tiles.length};
     },
     measure(){
      const out=[];
      for(const [name,x,y] of [['camp',1590,1650],['edge',2990,1370],['dense',3230,1370]]){
       Object.assign(state,{x,y,daytime:55,autonomy:false,resting:false});focusGameSiblingCamera(state);
       for(const fast of [false,true,true,false,false,true]){
        islandCache.clear();woodlandArtCache.clear();rebirthGroundCullTest=fast;shown=[];
        const start=performance.now();draw();const frame=performance.now()-start;
        out.push({name,fast,ms:+shown.reduce((a,b)=>a+b.ms,0).toFixed(2),frame:+frame.toFixed(2),n:shown.length});
        shown=null;draw();
       }
      }
      rebirthGroundCullTest=true;return out;
     },
     begin(fast){
      rebirthGroundCullTest=fast;let start=null;
      find:for(let y=1180;y<2360;y+=20)tryX:for(let x=900;x<2600;x+=17){
       const right=x+W/(2*worldZoom())+60,next=Math.ceil(right/512)*512;
       if(next-right<165||next-right>245||rebirthWoodlandDistance(x,y)>1100)continue;
       for(let i=0;i<460;i+=7)if(!incaLand(x+i,y))continue tryX;
       start={x,y,right,next};break find;
      }
      if(!start)throw Error('No continuous dry test corridor');
      islandCache.clear();Object.assign(state,{x:start.x,y:start.y,autonomy:false,resting:false,daytime:50});focusGameSiblingCamera(state);draw();shown=[];
      return start;
     },
     snapshot(){return {x:state.x,y:state.y,cam:cam.x,dry:incaLand(state.x,state.y),shown:shown?.slice()||[]};}
    };
   `+mark)});});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rebirthGroundCullQA?.ready(),undefined,{timeout:65000});
  const exact=await page.evaluate(()=>rebirthGroundCullQA.compare());
  assert.equal(exact.mismatch,0);assert.ok(exact.tiles>=25&&exact.active<exact.baseline*.45,JSON.stringify(exact));
  const timings=await page.evaluate(()=>rebirthGroundCullQA.measure());
  assert.ok(timings.every(x=>x.n>0),JSON.stringify(timings));const motion=[];
  for(const fast of [false,true]){
   const start=await page.evaluate(x=>rebirthGroundCullQA.begin(x),fast),until=start.x+(start.next-start.right)+12;
   await page.keyboard.down('ArrowRight');
   try{await page.waitForFunction(x=>rebirthGroundCullQA.snapshot().cam>x,until,{timeout:14000});}
   finally{await page.keyboard.up('ArrowRight');}
   const end=await page.evaluate(()=>rebirthGroundCullQA.snapshot());
   assert.ok(end.dry&&end.x>start.x+220&&end.shown.length>0&&end.shown.every(o=>o.w===128&&o.h===128),JSON.stringify({start,end}));
   motion.push({fast,start,end});
  }
  assert.deepEqual(motion[0].end.shown.map(c=>c.k),motion[1].end.shown.map(c=>c.k));
  assert.deepEqual(errors,[]);
  console.log('GROUND',JSON.stringify({width,height,exact,timings,motion}));
  await page.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
