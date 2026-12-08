'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const dummy='https://brain-fixture.invalid/brain';
const old="I don't remember having a sister, and I arrived here alone on a wrecked longboat.";
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[],calls=[];
  p.on('pageerror',e=>errors.push(e.message));
  let reply={status:502,body:{error:'Gemini unavailable',upstreamStatus:429}};
  await p.route(dummy,async r=>{
   if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'Access-Control-Allow-Origin':url.origin,'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'POST, OPTIONS'}});
   calls.push(r.request().postDataJSON());await r.fulfill({status:reply.status,json:reply.body,headers:{'Access-Control-Allow-Origin':url.origin}});
  });
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.ok(s.includes(m));
   await r.fulfill({response,body:s.replace(m,`
   window.brainQA={
    set(){
     state.autonomy=false;idleTime=0;state.resting=false;
     haigenAI.url='https://brain-fixture.invalid/brain';haigenAI.token='fake-local-only';
    },
    fixture(){
     this.set();
     state.wood=14;state.stone=9;state.fish=4;state.daytime=61;
     state.haigenConversations.push({from:'haigen',text:"I don't remember having a sister, and I arrived here alone on a wrecked longboat.",at:1});
     learnLore('haigen','ships','stone');
     save();
    },
    snapshot(){return {wood:state.wood,stone:state.stone,fish:state.fish,topics:Object.keys(loreBook('haigen')).sort(),history:state.haigenConversations.map(v=>v.text)};},
    status(){return haigenAI.status;},
   }; `+m)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.brainQA,null,{timeout:60000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();await p.evaluate(()=>brainQA.fixture());
  const before=await p.evaluate(()=>brainQA.snapshot());
  const open=async()=>{await p.locator('#v127Gear').tap();await p.locator('[data-action="haigenTalkBtn"]').tap();};
  const send=async(text,needle)=>{
   await p.locator('#haigenTalkInput').fill(text);await p.locator('#haigenTalkSend').tap();
   await p.waitForFunction(n=>document.querySelector('#haigenTalkHistory p:last-of-type')?.textContent.includes(n),needle,{timeout:12000});
  };
  await open();
  await send('Who is your sister?','Inca is my older sister');assert.equal(calls.length,0);
  await send('Update Inca on everything you’ve learned and have her share your role and chores','I haven’t assigned her any.');
  assert.match(await p.evaluate(()=>brainQA.status()),/rate-limited; local mind active/);
  assert.ok(calls.length>0);assert.ok(calls.every(c=>!c.world.conversation.some(v=>v.text===old)));
  assert.ok((await p.locator('#haigenTalkHistory').textContent()).includes('Older reply; conflicts'));
  reply={status:403,body:{error:'access denied'}};
  await send('How are you?','and energy');
  assert.match(await p.evaluate(()=>brainQA.status()),/did not accept this access token; local mind active/);
  reply={status:200,body:{answer:'The moss shines after the rain.',reason:'local browser fixture',vision:false}};
  await send('What colour is the moss?','The moss shines after the rain.');
  assert.match(await p.evaluate(()=>brainQA.status()),/Language model responding/);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const after=await p.evaluate(()=>brainQA.snapshot());
  assert.deepEqual([after.wood,after.stone,after.fish,after.topics],[before.wood,before.stone,before.fish,before.topics]);
  assert.ok(after.history.includes(old));assert.ok(after.history.includes('The moss shines after the rain.'));
  assert.deepEqual(errors,[]);console.log('PASS private gateway fallback and recovery, grounded sibling answer and intact progress',width,height);await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
