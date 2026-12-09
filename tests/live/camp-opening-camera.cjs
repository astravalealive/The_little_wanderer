const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const fixture={...base,x:2242,y:2033,autonomy:false,lastSavedAt:Date.now(),campClearingDone:true};
 await p.addInitScript(f=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('wandererV127PreviewSave',JSON.stringify(f));sessionStorage.setItem('seeded','1')}},fixture);
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k='requestAnimationFrame(frame);/* Clean Slate';assert.ok(s.includes(k));await r.fulfill({response:res,body:s.replace(k,`window.campQA={initial:{x:state.x,y:state.y,cx:cam.x,cy:cam.y,detached:cameraDetached,survey:chartSurvey},read:()=>({x:state.x,y:state.y,cx:cam.x,cy:cam.y,detached:cameraDetached,survey:chartSurvey}),follow:()=>focusGameSiblingCamera(chartActor())};`+k)});});
 await p.goto('http://127.0.0.1:8765/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.campQA,null,{timeout:65000});
 let q=await p.evaluate(()=>campQA.initial);assert.deepEqual(q,{x:2242,y:2033,cx:1391,cy:1607,detached:true,survey:true});q=await p.evaluate(()=>campQA.read());assert.equal(q.cx,1391);assert.equal(q.cy,1607);
 await p.evaluate(()=>campQA.follow());q=await p.evaluate(()=>campQA.read());assert.equal(q.detached,false);assert.equal(q.survey,false);assert.ok(Math.hypot(q.x-q.cx,q.y-q.cy)<100);assert.deepEqual(errors,[]);await p.close();console.log('PASS camp opening camera without moving Haigen',width,height);
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
