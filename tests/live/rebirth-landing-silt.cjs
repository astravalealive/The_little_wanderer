'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8970/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const baseline=fs.readFileSync(process.env.LANDING_BASELINE,'utf8');
const marker=' window.__v127Bridge={';
const capture=`
window.landingSiltQA=async()=>{
 const art=buildLakeBankArt(),tiles={},samples=[],cold=[];
 const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
 for(const [key,spec] of art.keys){
  const [tx,ty]=key.split(',').map(Number);
  const canvas=paintLakeBankTile(tx,ty,spec);
  const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  const out=pixels.slice();
  for(let i=0;i<pixels.length;i+=4){
   const j=i/4,x=tx*256+2*(j%130)-1,y=ty*256+2*Math.floor(j/130)-1;
   if(x>360&&x<1130&&y>605&&y<1325)out.fill(0,i,i+4);
  }
  tiles[key]=[await hash(out),await hash(pixels)];
 }
 for(let y=615;y<1325;y+=17)for(let x=470;x<875;x+=9)samples.push([lakeLevel(x,y),inPond(x,y)]);
 const saved={...cam};Object.assign(cam,{x:888.77,y:951.5});
 try{
  lakeBankArt=art;
  for(let i=0;i<8;i++){const start=performance.now();drawLakeBank(worldZoom());cold.push([art.bakedThisFrame,performance.now()-start,art.tiles.size]);}
 }finally{Object.assign(cam,saved);}
 return {tiles,samples,cold};
};
`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const classic of [false,true]){
   const results=[];
   for(const before of [true,false]){
    const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
    await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),source=before?baseline:await response.text();assert.equal(source.split(marker).length,2);await r.fulfill({response,body:source.replace(marker,capture+marker)});});
    const target=new URL(url);target.searchParams.set('rebirth',classic?'classic':'woodland');
    await p.goto(target.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.__haigenWorldReady&&window.landingSiltQA,undefined,{timeout:65000});
    results.push(await p.evaluate(()=>window.landingSiltQA()));
    assert.deepEqual(errors,[]);await p.close();
   }
   const [a,b]=results;assert.deepEqual(a.samples,b.samples);assert.deepEqual(Object.keys(a.tiles),Object.keys(b.tiles));
   let changed=0;
   for(const [key,[outer,full]] of Object.entries(a.tiles)){
    const [there,all]=b.tiles[key];
    assert.deepEqual(outer,there,`unrelated tile pixels changed at ${key}`);
    if(full.join()!==all.join())changed++;
   }
   assert.ok(classic?changed===0:changed>=2);
   for(const [n,,size] of b.cold){assert.ok(n<=3&&size<=36);}
   assert.equal(b.cold.at(-1)[0],0,'bank should finish baking');
   console.log(JSON.stringify({classic,changed,totalTiles:Object.keys(a.tiles).length,waterSamples:a.samples.length,coldBefore:a.cold,coldAfter:b.cold}));
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
