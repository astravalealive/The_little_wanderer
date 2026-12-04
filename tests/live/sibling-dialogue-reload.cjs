'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.origin,'http://127.0.0.1:'+url.port);
assert.equal(url.pathname+url.search,'/haigen.html');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const key='wandererV127PreviewSave';
  await page.addInitScript(({origin,key,base})=>{
   if(location.origin!==origin||sessionStorage.getItem('dialogueSeeded'))return;
   localStorage.setItem(key,JSON.stringify({...base,daytime:20}));
   sessionStorage.setItem('dialogueSeeded','1');
  },{origin:url.origin,key,base});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.dialogueQA={
     step(day){
      state.daytime=day;state.autonomy=true;state.resting=false;state.hunger=90;state.energy=90;
      Object.assign(incaActor,{x:state.x+24,y:state.y,room:null,napping:false});
      Object.assign(incaMind().needs,{hunger:80,energy:90,health:100});
      const result=sharedEncounter(1000,incaActor,incaMind());
      state.autonomy=false;
      return {result,last:state.sharedSiblingBond?.lastAt,entries:state.sharedSiblingBond?.encounters};
     },
     seedFuture(){
      state.sharedSiblingBond.lastAt=9000;state.daytime=32;save();
     }
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.dialogueQA,null,{timeout:45000});
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});await ready();};
  const step=day=>page.evaluate(day=>dialogueQA.step(day),day);
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const first=await step(20);
  assert.equal(first.result,true);assert.equal(first.last,20);
  await reload();
  assert.deepEqual(await step(31),{...first,result:false});
  assert.deepEqual(await step(32),{result:true,last:32,entries:first.entries+1});
  await page.evaluate(()=>dialogueQA.seedFuture());
  await reload();
  assert.deepEqual(await step(33),{result:true,last:33,entries:first.entries+2});
  assert.deepEqual(errors,[]);
  console.log('PASS: saved sibling dialogue pauses across reload, resumes on time, and recovers from a future clock.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
