'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9024/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const hash=b=>createHash('sha256').update(b).digest('hex');
const exact=hash(fs.readFileSync(path.join(__dirname,'../../haigen-engine-v588.js')));
const probe=`
let holdOriginalMaskQA=false;
window.inlandMaskQA={
 ready:()=>!!woodlandFloorTile&&woodlandOverlayImage.complete&&woodlandOverlayImage.naturalWidth>0&&woodlandLeafSprites.length>0,
 run(box,original,read){
  woodlandArtCache.clear();holdOriginalMaskQA=original;
  const t=performance.now(),bytes=[],mask=[],tiles=[];
  try{
   for(let iy=box[1];iy<=box[3];iy++)for(let ix=box[0];ix<=box[2];ix++){
    const cv=drawWoodlandArtChunk(ix,iy,true);
    if(read){
     bytes.push(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data);
     const x0=ix*512,y0=iy*512,passed=rebirthWoodlandMode&&!original&&woodlandMaskPastCoast(x0,y0,512);
     const m=new Uint8Array(4225);
     for(let j=0;j<65;j++)for(let i=0;i<65;i++){
      const x=x0+i*8,y=y0+j*8;
      if(passed&&islandDepth(x,y)<=woodlandCoastOffset+woodlandCoastFade)throw Error('Unsaturated coast sample '+x+','+y);
      m[j*65+i]=woodlandMaskOpacity(x,y,passed);
     }
     tiles.push({ix,iy,passed,opaque:opaqueWoodlandChunks.has(cv)});mask.push(m);
    }
   }
   return {ms:performance.now()-t,bytes,mask,tiles};
  }finally{holdOriginalMaskQA=false;}
 },
 compare(box){
  const a=this.run(box,true,true),b=this.run(box,false,true);
  let pixels=0,maskSamples=0,changed=0,maskChanged=0,opaqueChanged=0;
  for(let i=0;i<a.bytes.length;i++){
   const p=a.bytes[i],q=b.bytes[i];
   for(let j=0;j<p.length;j+=4){if(p[j]!==q[j]||p[j+1]!==q[j+1]||p[j+2]!==q[j+2]||p[j+3]!==q[j+3])changed++;pixels++;}
   const x=a.mask[i],y=b.mask[i];
   for(let j=0;j<x.length;j++){if(x[j]!==y[j])maskChanged++;maskSamples++;}
   if(a.tiles[i].opaque!==b.tiles[i].opaque)opaqueChanged++;
  }
  return {pixels,maskSamples,changed,maskChanged,opaqueChanged,saturated:b.tiles.filter(p=>p.passed).length,fallback:b.tiles.filter(p=>!p.passed).length,tiles:b.tiles};
 }
};`;
function insert(s){
 const once=(a,b)=>{assert.equal(s.split(a).length,2,a);s=s.replace(a,()=>b);};
 once(' window.__v127Bridge={',probe+' window.__v127Bridge={');
 once('const pastCoast=rebirthWoodlandMode&&woodlandMaskPastCoast(x0,y0,size);',
      'const pastCoast=!holdOriginalMaskQA&&rebirthWoodlandMode&&woodlandMaskPastCoast(x0,y0,size);');
 return s;
}
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const log=[];
 try{
  for(const [width,height,dpr,classic] of [[844,390,1,false],[1024,768,2,false],[390,844,2,true]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:dpr});
   const errs=[];p.on('pageerror',e=>errs.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text();assert.equal(hash(s),exact);await r.fulfill({response,body:insert(s)});});
   const href=new URL(url);href.searchParams.set('rebirth',classic?'classic':'woodland');
   await p.goto(href.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.inlandMaskQA?.ready(),null,{timeout:75000});
   const cases=classic?[[1,2,3,4],[7,1,9,2]]:[[1,2,3,4],[0,0,2,2],[5,2,7,4],[1,-4,3,-2],[7,1,9,2],[8,4,11,5],[-9,-2,-7,1],[-2,-11,0,-8]];
   let saturated=0,fallback=0;
   for(const box of cases){
    const parity=await p.evaluate(v=>inlandMaskQA.compare(v),box);
    assert.equal(parity.changed,0);assert.equal(parity.maskChanged,0);assert.equal(parity.opaqueChanged,0);
    saturated+=parity.saturated;fallback+=parity.fallback;
    const times=[];
    if(process.env.PROFILE_MASK&&box===cases[0]&&!classic)for(const original of [true,false,false,true,true,false,false,true]){
     times.push({original,ms:await p.evaluate(v=>inlandMaskQA.run(v[0],v[1],false).ms,[box,original])});
    }
    const entry={width,height,dpr,classic,box,...parity,times};log.push(entry);console.log(JSON.stringify(entry));
   }
   assert.ok(fallback>0);classic?assert.equal(saturated,0):assert.ok(saturated>0);assert.deepEqual(errs,[]);
   await p.close();
  }
  if(process.env.OUT_DIR)fs.writeFileSync(path.join(process.env.OUT_DIR,'inland-mask.json'),JSON.stringify(log,null,2)+'\n');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
