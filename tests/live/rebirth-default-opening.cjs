'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8990/haigen.html');
assert.equal(base.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,old] of [[390,844,false],[844,390,false],[1024,768,true]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>e.type()==='error'&&e.text().includes('Haigen world rendering error')&&errors.push(e.text()));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   if(old)await p.addInitScript(()=>{
    const k='wandererV127PreviewSave';
    if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({worldLayout:3000,daytime:370,wood:42,stone:8,devKitEnabled:false,devKitWelcomeGranted:true,structures:[],memories:['The family reached the Great Lake.']}));
   });
   const address=new URL(base);address.searchParams.delete('rebirth');
   if(width===390)address.pathname='/';
   await p.goto(address.href,{waitUntil:'domcontentloaded'});
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.__v127Bridge?.snapshot(),null,{timeout:65000});
   await ready();
   assert.equal(await p.locator('html').getAttribute('data-woodland-visuals'),'rebirth');
   await p.waitForFunction(()=>document.body.classList.contains('rebirth-art'));
   const hotbar=p.locator('#hotbar'),joy=p.locator('#joy');
   const snapshot=()=>p.evaluate(()=>{const {x,y,controlledSibling}=window.__v127Bridge.snapshot();return {x,y,controlledSibling};});
   const before=await snapshot();
   if(!old){
    assert.equal(await hotbar.locator('.slot:disabled:visible').count(),0);
    assert.ok(await hotbar.locator('.slot.selected').isVisible());
    await p.getByRole('button',{name:'Journal',exact:true}).tap();
    assert.match(await p.locator('#modalBody').innerText(),/Find Dad.*Talk to Amy/s);
    await p.locator('#closeBtn').tap();
   }else{
    const save=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')));
    assert.equal(save.wood,42);assert.equal(save.stone,8);assert.ok(save.memories.includes('The family reached the Great Lake.'));
   }
   const hit=await joy.boundingBox();assert.ok(old?hit.x<30:Math.abs(hit.x+hit.width*.5-width*.5)<5,'existing tablet and centred phone controls are unchanged');
   const cdp=await p.context().newCDPSession(p);
   const x=hit.x+hit.width/2,y=hit.y+hit.height/2;
   const touch=(type,u,v)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:u===undefined?[]:[{x:u,y:v,id:1}]});
   await touch('touchStart',x,y);await touch('touchMove',x-hit.width*.39,y-hit.height*.25);
   await p.waitForTimeout(850);await touch('touchEnd');
   const now=await snapshot();
   if(!old)assert.ok(Math.hypot(now.x-before.x,now.y-before.y)>30,'ordinary touch motion in the default build');
   if(old){
    await p.reload({waitUntil:'domcontentloaded'});await ready();
    const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')));
    assert.equal(after.wood,42);assert.equal(after.stone,8);
   }
   assert.deepEqual(errors,[]);
   console.log(width,height,old?'existing save defaults to Rebirth without resetting resources':'fresh default Rebirth, true touch movement, Amy opening, unavailable tools hidden');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
