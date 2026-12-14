'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8969/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
url.searchParams.set('rebirth','woodland');
const target=process.env.OUT_DIR;assert.ok(target);
const scale=Number(process.env.LANDING_ZOOM||'.56');assert.ok(scale>=.45&&scale<=1.25);
const probe=`
window.landingEdgeQA=capture=>{
 const saved={...cam},zoom=cameraZoom;
 Object.assign(cam,{x:888.77,y:951.5});cameraZoom=${scale};
 try{
  draw();
  if(!capture)return null;
  const z=worldZoom(),rows=[];
  for(let py=4;py<H;py+=4){
   const y=cam.y+(py-H*.5)/z;
   let px=null;
   // Find the first water-to-bank crossing eastward in this viewport.
   for(let t=60;t<620;t+=.25){
    const x=cam.x+(t-W*.5)/z;
    if(lakeLevel(x,y)>=1){px=t;break;}
   }
   if(px!==null)rows.push({py,px});
  }
  return {camera:[cam.x,cam.y,z],rows,canvas:cv.toDataURL('image/png')};
 }finally{Object.assign(cam,saved);cameraZoom=zoom;}
};
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),s=await res.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response:res,body:s.replace(marker,probe+marker)});
  });
  await p.goto(url.href);await p.waitForFunction(()=>window.__haigenWorldReady&&window.landingEdgeQA,undefined,{timeout:65000});
  const data=await p.evaluate(async()=>{
   for(let i=0;i<48;i++){await new Promise(requestAnimationFrame);window.landingEdgeQA(false);}
   return window.landingEdgeQA(true);
  });
  assert.ok(data.rows.length>75);
  assert.deepEqual(errors,[]);
  fs.mkdirSync(target,{recursive:true});
  fs.writeFileSync(path.join(target,'landing.png'),Buffer.from(data.canvas.split(',')[1],'base64'));
  delete data.canvas;
  fs.writeFileSync(path.join(target,'edge.json'),JSON.stringify(data));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
