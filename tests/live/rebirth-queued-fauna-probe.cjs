'use strict';
// Local research only: routes one exact checked-out engine through a disposable Chromium profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const exact=fs.readFileSync(path.join(__dirname,'../../haigen-engine-v588.js'),'utf8');
const url=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8962/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const hook=`
let qaHide=false, qaFaunaTime=0, qaCalls=0, qaQueue=0, qaTotal=0, qaFrames=0, qaReadback=false, qaReadbackMs=null;
function qaCreature(paint){
 qaCalls++;
 if(qaHide)return;
 const before=performance.now();try{paint();}finally{qaFaunaTime+=performance.now()-before;}
}
const qaDraw=draw;
draw=function(){const t=performance.now();try{qaDraw();}finally{qaTotal+=performance.now()-t;qaFrames++;}
 if(qaReadback){qaReadback=false;const t=performance.now();ctx.getImageData(ctx.canvas.width>>1,ctx.canvas.height>>1,1,1);qaReadbackMs=performance.now()-t;}
};
window.faunaProbe={
 hide(v){qaHide=v;},
 reset(){qaFaunaTime=qaCalls=qaQueue=qaTotal=qaFrames=0;},
 nextReadback(){qaReadbackMs=null;qaReadback=true;},
 read(){return {frames:qaFrames,calls:qaCalls,fauna:qaFaunaTime,queue:qaQueue,total:qaTotal,readback:qaReadbackMs};}
};
`;
const mark=' window.__v127Bridge={', queue='drawables.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());';
assert.equal(exact.split(mark).length,2);
assert.equal(exact.split(queue).length,2);
const first=exact.indexOf('function draw(){'),end=exact.indexOf(queue);
assert.ok(first>=0&&end>first);
const calls=/\b(drawWoodlandCritter\(o,faunaAtlasView\)|drawFrog\(f\)|drawDuckling\(ch,faunaAtlasView\)|drawDuck\(d,faunaAtlasView\)|drawBird\(b(?:,faunaAtlasView)?\)|drawBeast\(b\)|drawWildAnimal\(a\)|drawWildRabbit\(p\)|drawCampRodent\(p\)|drawBlue\(\))/g;
const portion=exact.slice(first,end);
assert.equal([...portion.matchAll(calls)].length,10);
const instrumented=(exact.slice(0,first)+portion.replace(calls,'qaCreature(()=>$1)')+exact.slice(end))
 .replace(mark,hook+mark)
 .replace(queue,'{const q=performance.now();'+queue+'qaQueue+=performance.now()-q;}');
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length*.5)];
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{}),args:['--no-sandbox']});
 try {
  for(const [width,height] of [[390,844],[1024,768]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
   if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch();assert.equal(await response.text(),exact);await r.fulfill({response,body:instrumented});});
   await page.goto(url.href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__haigenWorldReady&&window.faunaProbe&&window.__v127Bridge?.snapshot().scene==='midgard',undefined,{timeout:65000});
   const rows=[];
   for(const hidden of [false,true,true,false,true,false,false,true]){
    const r=await page.evaluate(async hidden=>{
     const p=window.faunaProbe;p.hide(hidden);await new Promise(r=>setTimeout(r,500));p.reset();
     const gaps=await new Promise(resolve=>{let first,prev;const gaps=[];function step(t){first??=t;if(prev!==undefined)gaps.push(t-prev);prev=t;if(t-first>=2800)resolve(gaps);else requestAnimationFrame(step);}requestAnimationFrame(step);});
     return {...p.read(),gaps};
    },hidden);
    assert.ok(r.calls>0&&r.frames>=10,JSON.stringify(r));
    const gaps=r.gaps.slice().sort((a,b)=>a-b);
    rows.push({hidden,n:r.frames,calls:r.calls/r.frames,fauna:r.fauna/r.frames,queue:r.queue/r.frames,draw:r.total/r.frames,gap:median(gaps),p95:gaps[Math.floor(.95*gaps.length)]});
   }
   // One synchronization diagnostic only, after natural-cadence windows. A 1-pixel readback is not a GPU timer.
   const readback=await page.evaluate(async()=>{window.faunaProbe.hide(false);window.faunaProbe.nextReadback();while(window.faunaProbe.read().readback===null)await new Promise(requestAnimationFrame);return window.faunaProbe.read().readback;});
   if(process.env.OUT_DIR)await page.screenshot({path:path.join(process.env.OUT_DIR,'camp-'+width+'.png')});
   console.log(JSON.stringify({width,height,rows,readback}));
   assert.deepEqual(errors,[]);await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
