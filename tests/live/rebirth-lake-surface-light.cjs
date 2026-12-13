'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const old=fs.readFileSync(process.env.SURFACE_BASE,'utf8');
const from=old.indexOf('function drawLakeSurfaceLight(){'),end=old.indexOf('function drawNordicFishSprite',from);
const original=old.slice(from,end).replace('function drawLakeSurfaceLight(){','function drawOldLakeSurfaceLight(){');
const helper=`
 window.surfaceQA={
  see(o){
   state.autonomy=false;state.resting=false;state.weather.rain=o.rain;state.weather.mode=o.rain>0?'rain':'clear';
   state.daytime=o.day;time=o.time;cam.x=o.x;cam.y=o.y;
   window.surfaceOnly=o.only;window.oldSurface=o.old;
   window.freezeRender=true;draw();
   return {visible:draw.fishSurfaceLight?.filter(p=>rebirthWoodlandWeight(p.x,p.y)>.04&&Math.abs(p.x-cam.x)<W/(2*worldZoom())&&Math.abs(p.y-cam.y)<H/(2*worldZoom())).length,level:lakeLevel(cam.x,cam.y),rev:document.querySelector('meta[name=haigen-revision]').content};
  },
  sample(o){
   this.see({...o,only:true});
   const im=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height),worldW=W,worldH=H,z=worldZoom(),sx=im.width/worldW,sy=im.height/worldH;
   const crop=typeof o.crop==='number'?o.crop:worldW*.5;
   const data=[];let ink=0,coverage=0,bank=0,warm=0;
   for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
    const wx=cam.x+(x/sx-worldW*.5)/z,wy=cam.y+(y/sy-worldH*.5)/z,index=(y*im.width+x)*4;
    if(rebirthWoodlandWeight(wx,wy)<=.16||Math.abs(x/sx-worldW*.5)>crop)continue;
    const a=im.data[index+3];ink+=a;
    if(a){coverage++;warm+=im.data[index]-im.data[index+2];if(lakeLevel(wx,wy)>1.006)bank++;}
    data.push((im.data[index]<<24)|(im.data[index+1]<<16)|(im.data[index+2]<<8)|a);
   }
   return {data,ink,coverage,bank,warm};
  },
 };
`;
function instrument(s){
 const mark=' window.__v127Bridge={',transform='ctx.translate(-cam.x,-cam.y);\n if(cameraZoom<.18){drawWideCamera(zoom)';
 assert.equal(s.split(mark).length,2);assert.equal(s.split(transform).length,2);
 return s.replace('function drawLakeSurfaceLight(){',original+'function drawLakeSurfaceLight(){if(window.oldSurface)return drawOldLakeSurfaceLight();')
 .replace(transform,'ctx.translate(-cam.x,-cam.y);\nif(window.surfaceOnly){lakeShape();ctx.clip();drawLakeSurfaceLight();ctx.restore();return;}\n if(cameraZoom<.18){drawWideCamera(zoom)').replace(mark,helper+mark);
}
const testDump=process.env.SURFACE_OUT||require('node:os').tmpdir()+'/haigen-lake-surface-light';fs.mkdirSync(testDump,{recursive:true});
(async()=>{const browser=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox'],headless:true});
try{
 for(const [width,height,edition] of [[390,844,'woodland'],[844,390,'woodland'],[1024,768,'woodland'],[844,390,'classic']]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.text().includes('Haigen world rendering error'))errs.push(e.text())});
  await p.addInitScript(()=>{const r=window.requestAnimationFrame;window.requestAnimationFrame=f=>r.call(window,(...a)=>{if(!window.freezeRender)f(...a);else window.__heldFrame=f;});});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch();await r.fulfill({response,body:instrument(await response.text())});});
  const url=new URL(process.env.REBIRTH_QA_URL);assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth',edition);
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.surfaceQA,undefined,{timeout:65000});
  const spot={x:862,y:1465,rain:0,day:20,time:2300};
  const get=(over={})=>p.evaluate(o=>surfaceQA.sample(o),{...spot,...over});
  const a=await get(),base=await get({old:true});assert.ok(a.coverage>50,JSON.stringify({width,height,coverage:a.coverage}));assert.equal(a.bank,0);
  if(edition==='classic'){assert.deepEqual(a.data,base.data);console.log('Classic identical',width,height,a.coverage);}
  else{
   assert.notDeepEqual(a.data,base.data,'changed water art must be visible');
   const rainy=await get({rain:.90}),night=await get({day:120}),moving=await get({time:4530});
   assert.ok(rainy.ink<a.ink*.78);assert.ok(night.ink<a.ink);assert.ok(night.warm<0&&a.warm>night.warm);
   assert.notDeepEqual(a.data,moving.data,'ordinary motion must change the ripple');
   await p.emulateMedia({reducedMotion:'reduce'});
   const still=await get(),still2=await get({time:4530});
   assert.deepEqual(still.data,still2.data,'authored glints must not drift in reduced motion');
   assert.notDeepEqual(moving.data,still2.data);
   await p.emulateMedia({reducedMotion:'no-preference'});
   for(const day of [20,120])for(const old of [true,false]){
    const res=await p.evaluate(o=>surfaceQA.see(o),{...spot,day,old,only:false});
    assert.ok(res.visible>0,JSON.stringify(res));
    await p.screenshot({path:path.join(testDump,edition+'-'+width+'-'+day+'-'+(old?'before':'after')+'.png')});
   }
   console.log(JSON.stringify({width,height,dayCoverage:a.coverage,dawnInk:a.ink,nightInk:night.ink,rainInk:rainy.ink}));
  }
  assert.deepEqual(errs,[]);await p.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
