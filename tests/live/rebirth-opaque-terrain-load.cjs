'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8991/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const hash=b=>createHash('sha256').update(b).digest('hex');
const expected=hash(fs.readFileSync(path.resolve(__dirname,'../../haigen-engine-v588.js')));
const injection=`
let enableOpaqueTestQA=true,opaqueTestCounters=null;
window.opaqueLoadQA={
 state:()=>[!!woodlandFloorTile,woodlandOverlayImage.complete&&!!woodlandOverlayImage.naturalWidth,woodlandLeafSprites.length>0],
 countBase(){if(opaqueTestCounters)opaqueTestCounters.base++;},
 frame(x,y,zoom){
  const prior={cam:{...cam},zoom:cameraZoom};
  Object.assign(cam,{x,y});cameraZoom=zoom;
  const z=worldZoom(),dx=cv.width/W,dy=cv.height/H;
  const render=enabled=>{
   enableOpaqueTestQA=enabled;opaqueTestCounters={base:0};
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#7f9f64';ctx.fillRect(0,0,cv.width,cv.height);
   ctx.setTransform(dx*z,0,0,dy*z,dx*(W/2-x*z),dy*(H/2-y*z));
   drawExpandedTerrain(.23);ctx.restore();
   const stats=opaqueTestCounters;opaqueTestCounters=null;
   return {stats,rgba:ctx.getImageData(0,0,cv.width,cv.height).data};
  };
  try{
   const a=render(false),b=render(true);
   let changed=0;for(let i=0;i<a.rgba.length;i+=4)if(a.rgba[i]!==b.rgba[i]||a.rgba[i+1]!==b.rgba[i+1]||a.rgba[i+2]!==b.rgba[i+2]||a.rgba[i+3]!==b.rgba[i+3])changed++;
   return {changed,original:a.stats.base,trial:b.stats.base,pixels:cv.width*cv.height};
  }finally{Object.assign(cam,prior.cam);cameraZoom=prior.zoom;opaqueTestCounters=null;enableOpaqueTestQA=true;}
 }
};
`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,dpr] of [[844,390,1],[1024,768,2]]){
   const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const gates=[],seen=[];
   for(const [i,asset] of ['woodland_base','woodland_overlay','woodland_leaves'].entries()){
    let open;const gate=new Promise(r=>{open=r});gates.push(open);
    await p.route('**/'+asset+'.png?*',async r=>{seen[i]=true;await gate;await r.continue();});
   }
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),js=await response.text(),m=' window.__v127Bridge={',k="if(!rebirthWoodlandMode||ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||";
    assert.equal(hash(js),expected);for(const v of [m,k])assert.equal(js.split(v).length,2);
    const count='function islandChunk(ix,iy){';assert.equal(js.split(count).length,2);
    await r.fulfill({response,body:js.replace(m,()=>injection+m).replace(k,()=>k.replace('if(','if(!enableOpaqueTestQA||')).
          replace(count,count+"if(typeof window.opaqueLoadQA!=='undefined')window.opaqueLoadQA.countBase();")});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.opaqueLoadQA,undefined,{timeout:60000});
   assert.deepEqual(seen,[true,true,true]);const rows=[];
   assert.deepEqual(await p.evaluate(()=>window.opaqueLoadQA.state()),[false,false,false]);
   for(const phase of [0,1,2,3]){
    if(phase>0){
     gates[phase-1]();await p.waitForFunction(i=>window.opaqueLoadQA.state()[i],phase-1,{timeout:20000});
    }
    const s=await p.evaluate(()=>window.opaqueLoadQA.frame(1380.43,1720.71,1.127));
    assert.equal(s.changed,0);
    if(!phase)assert.equal(s.original,s.trial);
    else assert.ok(s.original>s.trial);
    rows.push({phase,...s});
   }
   assert.deepEqual(errors,[]);console.log(JSON.stringify({width,height,dpr,rows}));await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
