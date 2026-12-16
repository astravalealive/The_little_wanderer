'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const base=fs.readFileSync(process.env.REBIRTH_BASELINE,'utf8');
const marker=' window.__v127Bridge={';
const fn=s=>s.slice(s.indexOf('function rebirthLakePigment('),s.indexOf('function* buildRebirthLakeGlaze('));
assert.ok(fn(base).includes('const shallow='));
const hook=`
const testPads=lilyBeds.flatMap(b=>b.pads.map(p=>[p,p.ink]));
const landingAlts=Object.create(null);
function testLandingView(o,updated){
 window.freezeLanding=true;
 state.autonomy=false;state.resting=false;state.daytime=o.clock;
 Object.assign(state,{x:o.x,y:o.y});Object.assign(cam,{x:o.x,y:o.y});look.x=look.y=0;
 state.weather.mode=o.rain?'rain':'clear';state.weather.rain=o.rain?.62:0;
 const old=rebirthLakePigment;
 try{
  for(const [p,ink] of testPads)p.ink=updated?ink:null;
  if(rebirthWoodlandMode){
   const slot=updated?'new':'old';
   rebirthLakePigment=updated?old:baselineLakePigment;
   if(!landingAlts[slot]){
    const g=buildRebirthLakeGlaze(lakeBankArt.rim);
    for(let p=g.next();;p=g.next())if(p.done){landingAlts[slot]=p.value;break;}
   }
   rebirthLakeGlazeCanvas=landingAlts[slot];rebirthLakeGlazeBorn=time-2000;rebirthLakeGlazeJob=null;
  }
  draw();
 }finally{
  rebirthLakePigment=old;
  for(const [p,ink] of testPads)p.ink=ink;
 }
 return {dry:incaLand(o.x,o.y),depth:walkingLakeLevel(o.x,o.y)};
}
window.landingQA={
 ready:landscapeSourceReady,
 view:testLandingView,
 stats(){
  const rim=(lakeBankArt||=buildLakeBankArt()).rim;
  const s={changed:0,outside:0,pads:testPads.length,tinted:0,padChanged:0,padsOutside:0};
  const outside=(x,y)=>x<=420||x>=1110||y<=685||y>=1645;
  for(const [p,ink] of testPads)if(ink){s.tinted++;if(ink.join()!=='#52865a,#385f4f,#89ad72')s.padChanged++;if(outside(p.x,p.y))s.padsOutside++;}
  for(let j=0;j<140;j++)for(let i=0;i<125;i++){
   const b=rebirthLakeGlazeBounds,x=b.left+(i+.5)*(b.right-b.left)/125,y=b.top+(j+.5)*(b.bottom-b.top)/140;
   const a=baselineLakePigment(x,y,rim),c=rebirthLakePigment(x,y,rim);
   if(JSON.stringify(a)!==JSON.stringify(c)){s.changed++;if(outside(x,y))s.outside++;}
  }
  return s;
 }
};
function landscapeSourceReady(){return !!(woodlandFloorTile&&landingWreck.naturalWidth);}
`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,classic] of [[844,390,false],[390,844,false],[1024,768,false],[844,390,true]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.text().includes('Haigen world rendering error'))errors.push(e.text());});
   await page.addInitScript(()=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=cb=>raf.call(window,t=>{if(!window.freezeLanding)cb(t);});});
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text();assert.equal(s.split(marker).length,2);
    await r.fulfill({response,body:s.replace(marker,fn(base).replace('function rebirthLakePigment(','function baselineLakePigment(')+hook+marker)});
   });
   const target=new URL(url);if(classic)target.searchParams.set('rebirth','classic');
   await page.goto(target.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&landingQA.ready(),undefined,{timeout:95000}).catch(e=>{throw Error(width+'×'+height+' '+JSON.stringify(errors)+' '+e.message);});
   const stats=await page.evaluate(()=>landingQA.stats());
   assert.equal(stats.outside+stats.padsOutside,0);assert.equal(stats.pads,787);assert.ok(stats.changed>100&&stats.changed<1500);
   assert.ok(classic?stats.tinted===0:stats.tinted>20&&stats.tinted<stats.pads/3,JSON.stringify(stats));assert.equal(stats.padChanged,classic?0:85);
   const spots=[{n:'wreck',x:970,y:820,clock:55},{n:'reeds',x:958,y:1312,clock:60,rain:true}];
   if(!classic&&out)for(const o of spots){
    for(let i=0;i<2;i++)for(const candidate of [false,true]){
     const q=await page.evaluate(([p,b])=>landingQA.view(p,b),[o,candidate]);assert.equal(q.dry,true);
     if(i)await page.screenshot({path:path.join(out,`${width}-${o.n}-${candidate?'new':'old'}.png`)});
    }
   }
   assert.deepEqual(errors,[]);console.log(JSON.stringify({width,height,classic,stats}));
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
