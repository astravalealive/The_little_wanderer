const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';await r.fulfill({response:res,body:s.replace(k,`window.cottageMapQA={show(stage){state.autonomy=false;state.campClearingDone=true;state.wood=0;state.stone=0;grandBook.house=stage?{x:1558,y:1955,stage}:null;showMap();return {x:state.x,y:state.y};},read(){return {x:state.x,y:state.y,cx:cam.x,cy:cam.y,detached:cameraDetached}}};`+k)});});
 await p.goto('http://127.0.0.1:8765/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.cottageMapQA,null,{timeout:65000});
 await p.evaluate(()=>cottageMapQA.show(0));assert.match(await p.locator('#modalBody').innerText(),/Not started.*2 more wood, 2 more stone/);assert.equal(await p.locator('#mapGrandHome').count(),0);
 await p.evaluate(()=>cottageMapQA.show(1));assert.match(await p.locator('#modalBody').innerText(),/Stone footings/);
 const before=await p.evaluate(()=>cottageMapQA.show(3));assert.match(await p.locator('#modalBody').innerText(),/Finished/);await p.getByRole('button',{name:'View cottage',exact:true}).tap();
 const after=await p.evaluate(()=>cottageMapQA.read());assert.deepEqual({x:after.x,y:after.y},before);assert.equal(after.cx,1558);assert.equal(after.cy,1875);assert.ok(after.detached);assert.deepEqual(errors,[]);await p.close();console.log('PASS cottage map status and camera locator',width,height);
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
