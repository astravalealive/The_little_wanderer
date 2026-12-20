'use strict';
// Local visual proof only; no production scripts, controls or save data change.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const site=require('./site-survey.json');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8935/haigen.html');
a.equal(url.hostname,'127.0.0.1');
const out=process.env.BRIDGE_QA_OUT||'/tmp/bridge-proof';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),mark=' window.__v127Bridge={',blit=' drawEasternBridges(left,right,top,bottom);';
   a.equal(src.split(mark).length,2);a.equal(src.split(blit).length,2);
   await r.fulfill({response,body:src.replace(blit,blit+`
    if(window.qaBridge?.art?.naturalWidth){
     const {art,x,y,w}=window.qaBridge,h=w*art.naturalHeight/art.naturalWidth;
     ctx.drawImage(art,x-w/2,y-h*.46,w,h);
    }`).replace(mark,`
    window.qaPreviewBridge=(x,y,w,daytime,show)=>{
     state.daytime=daytime;cam.x=x;cam.y=y;cameraDetached=true;cameraLastPanAt=performance.now();
     if(window.qaBridge)window.qaBridge.w=show?w:0;
     draw();
     return {dry:familyFordDry(x,y),visible:!show||!!window.qaBridge?.art?.naturalWidth,
      png:gameCanvas.toDataURL('image/png')};
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.qaPreviewBridge,{},{timeout:65000});
  await page.evaluate(async ({x,y})=>{
   const art=new Image();art.src='./development/resident-proposals/stoneward-footbridge.webp';await art.decode();
   window.qaBridge={art,x,y,w:0};
  },site.mid);
  for(const [label,time] of [['day',75],['night',155]])for(const show of [false,true]){
   const r=await page.evaluate(({x,y,w,time,show})=>window.qaPreviewBridge(x,y,w,time,show),
    {...site.mid,w:site.proposedSpan+6,time,show});
   a.equal(r.dry,false);a.ok(r.visible);
   const dest=path.join(out,`${width}-${label}-${show?'art':'baseline'}.png`);
   fs.writeFileSync(dest,Buffer.from(r.png.split(',')[1],'base64'));
  }
  a.deepEqual(errors,[]);
  console.log(width+'×'+height+': day/night art composited, river center remains blocked');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
