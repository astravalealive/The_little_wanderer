'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8777/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';
   assert.ok(s.includes(m));
   await r.fulfill({response,body:s.replace(m,' window.chatFixture=()=>{state.haigenConversations=Array.from({length:34},(_,i)=>({from:i%2?"haigen":"you",text:i===1?"I arrived alone aboard a wrecked Norse longboat.":"Saved woodland message "+i+" from the trail. We walked through the woods and went back to camp.",at:i}));}; window.chatFixtureRead=()=>state.haigenConversations[1].text; '+m)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.chatFixture,null,{timeout:60000});
  await page.evaluate(()=>chatFixture());
  const open=async()=>{await page.locator('#v127Gear').tap();await page.locator('#v127Settings [data-action=haigenTalkBtn]').tap();};
  const info=()=>page.locator('#haigenTalkHistory').evaluate(t=>{
   const r=t.getBoundingClientRect(),config=document.getElementById('haigenAIConfig').getBoundingClientRect(),
    compose=document.getElementById('haigenTalkInput').getBoundingClientRect(),
    send=document.getElementById('haigenTalkSend').getBoundingClientRect(),last=t.lastElementChild.getBoundingClientRect(),
    m=t.closest('.modal').getBoundingClientRect();
   return {top:t.scrollTop,bottom:t.scrollHeight-t.clientHeight-t.scrollTop,
    noOverlap:r.top>=config.bottom&&r.bottom<=compose.top,
    frame:send.bottom<=m.bottom&&m.bottom<=innerHeight&&m.top>=0,
    latest:Math.round(last.bottom)<=Math.round(r.bottom),count:t.childElementCount,text:t.lastElementChild.textContent};
  });
  await open();
  const first=await info();
  assert.ok(first.top>100&&first.bottom<=1&&first.latest&&first.noOverlap&&first.frame,JSON.stringify(first));
  assert.equal(first.count,34);assert.match(first.text,/woodland message 33/);
  const log=await page.locator('#haigenTalkHistory').boundingBox();
  await page.mouse.move(log.x+log.width/2,log.y+log.height/2);
  await page.mouse.wheel(0,-10000);
  await page.waitForFunction(()=>document.getElementById('haigenTalkHistory').scrollTop===0);
  assert.equal((await info()).top,0,'older messages can be read without auto-jumping');
  await page.locator('#haigenTalkInput').fill('Who is your sister?');
  await page.locator('#haigenTalkSend').tap();
  await page.waitForFunction(()=>/Inca/i.test(document.querySelector('#haigenTalkHistory p:last-child')?.textContent||''));
  const after=await info();assert.ok(after.bottom<=1&&after.latest&&after.noOverlap&&after.frame,JSON.stringify(after));assert.equal(after.count,36);
  assert.equal(await page.evaluate(()=>chatFixtureRead()),"I arrived alone aboard a wrecked Norse longboat.");
  await page.locator('#closeBtn').tap();await open();assert.equal((await info()).top>100,true);
  assert.deepEqual(errors,[]);console.log('PASS Haigen chat newest, manual history, composer and reopen',width,height);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
