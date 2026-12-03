'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8777/haigen.html';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:393,height:740},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  const bad=[];page.on('pageerror',e=>bad.push(e.message));let gatewayCalls=0;
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.familyQA={
     old(){state.haigenConversations.push({from:'haigen',text:'I arrived alone aboard a wrecked Norse longboat.',at:1});save();},
     setBrain(){haigenAI.url='https://example.invalid/brain';haigenAI.token='fixture';},
     context(){return haigenAIContext().awareness.origin;},
     memories(){return haigenAIContext().awareness.livedMemories;},
     stageBerryBush(){
      state.autonomy=false;state.resting=false;
      const o=objects.find(o=>o.type==='bush'&&o.x>2650&&o.x<3100&&o.y>950&&o.y<1480&&canPlaceScenery(o)&&!campsiteProtected(o)&&berryReady(o)&&!state.removed.includes(o.id)&&!woodlandDetails.some(d=>looseWoodReady(d)&&dist(d,o)<103));
      if(!o)throw new Error('Need a real ripe bush in the woodland test plot.');
      Object.assign(state,{x:o.x,y:o.y});focusGameSiblingCamera(state);
      return state.berries;
     },
     berryCount(){return state.berries;},
     jumpDelivery(){ravenTick();if(ravenFlight?.kind==='inbound')ravenFlight.start=Date.now()-13000;ravenTick();},
     data:()=>({inbox:ravenData().inbox,met:state.familyAmyMeet,saved:state.haigenConversations}),
     stageAmy(){state.autonomy=false;state.resting=false;amyActor.ready=true;amyActor.x=state.x+23;amyActor.y=state.y;amyActor.wait=15000;}
    };
   `+mark)});
  });
  await page.route('https://example.invalid/brain',r=>{gatewayCalls++;return r.abort()});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.familyQA,undefined,{timeout:45000});
  await page.goto(url,{waitUntil:'domcontentloaded'});await ready();
  await page.evaluate(()=>{familyQA.old();familyQA.setBrain()});
  const talk=async()=>{
   await page.locator('#v127Gear').tap();await page.locator('[data-action="haigenTalkBtn"]').tap();
  };
  const ask=async(q,expected)=>{
   await page.locator('#haigenTalkInput').fill(q);await page.locator('#haigenTalkSend').tap();
   const recent=page.locator('#haigenTalkHistory p').last();await recent.waitFor();
   assert.match(await recent.textContent(),expected);
  };
  await talk();
  await ask('Do you have a sister?',/Inca is my older sister.*known her my whole life/);
  await ask('Did you pick any berries?',/don’t remember gathering berries/);
  await ask('Surely all your life being your sister?',/All my life/);
  await ask('How long have you known her?',/All my life/);
  const latest=await page.locator('#haigenTalkHistory p').allTextContents();
  assert.match(latest.at(-2),/^You: How long/);
  assert.match(latest.at(-1),/^Haigen: All my life/);
  assert.ok(await page.locator('#haigenTalkHistory').evaluate(e=>e.scrollHeight-e.scrollTop-e.clientHeight<3));
  await ask('What is your full name?',/Haigen Seansson/);
  await ask('What do you remember before the crash?',/sailed together.*crash itself is a blank/);
  await ask('Why is the Knowledge Stone glowing?',/buried him.*Niko’s magic/);
  await ask('Who is Amy?',/haven’t met/);
  await ask('Is your father trapped in the frozen dungeon?',/missing.*don’t know where/);
  assert.equal(gatewayCalls,0);
  assert.match((await page.evaluate(()=>familyQA.context())).canon,/Inca is Haigen’s older sister/);
  const old=page.locator('#haigenTalkHistory').getByText(/Older reply; conflicts/);assert.equal(await old.count(),1);
  const archive=()=>page.getByRole('button',{name:'Huginn messages'}).tap();
  await page.locator('#closeBtn').tap();await archive();
  await page.locator('#ravenRecipient').selectOption('Inca');
  await page.locator('#ravenLetter').fill('Who is your brother?');await page.locator('#ravenSend').tap();
  await page.evaluate(()=>familyQA.jumpDelivery());
  await page.locator('#closeBtn').tap();await archive();
  assert.match(await page.locator('#modalBody').textContent(),/Haigen is my younger brother/);
  await page.locator('#ravenRecipient').selectOption('Inca');await page.locator('#ravenLetter').fill('What is your full name?');await page.locator('#ravenSend').tap();
  await page.evaluate(()=>familyQA.jumpDelivery());
  assert.match((await page.evaluate(()=>familyQA.data())).inbox.at(-1).answer,/Inca Seansdóttir/);
  await page.locator('#closeBtn').tap();
  await page.evaluate(()=>familyQA.stageAmy());
  await page.locator('#interactBtn').tap();
  assert.match(await page.locator('#modalBody').textContent(),/help me grow it again.*help you look/);
  assert.deepEqual((await page.evaluate(()=>familyQA.data())).met,{haigen:true});
  await page.locator('#closeBtn').tap();await talk();
  await ask('Who is Amy?',/regrow the lost forest.*look for Dad/);
  await page.locator('#closeBtn').tap();await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await page.evaluate(()=>familyQA.data())).met,{haigen:true});
  assert.match((await page.evaluate(()=>familyQA.data())).inbox.at(-1).answer,/Inca Seansdóttir/);
  await talk();await ask('Has your father been found?',/missing since we woke/);
  await page.locator('#closeBtn').tap();
  const beforeBerries=await page.evaluate(()=>familyQA.stageBerryBush());
  await page.locator('#interactBtn').tap();
  await page.waitForFunction(n=>familyQA.berryCount()===n+3,beforeBerries);
  assert.ok((await page.evaluate(()=>familyQA.memories())).some(e=>e.source==='firsthand'&&e.subject==='berries'));
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  await talk();await ask('Did you pick any berries?',/remember gathering berries/);
  await page.locator('#closeBtn').tap();
  await page.getByRole('button',{name:'Muninn memories'}).tap();
  assert.match(await page.locator('#modalBody').textContent(),/I remember gathering berries/);
  await page.locator('#closeBtn').tap();await archive();
  await page.locator('#ravenRecipient').selectOption('Inca');
  await page.locator('#ravenLetter').fill('Did you gather any berries?');await page.locator('#ravenSend').tap();
  await page.evaluate(()=>familyQA.jumpDelivery());
  assert.match((await page.evaluate(()=>familyQA.data())).inbox.at(-1).answer,/don’t remember gathering berries/);
  assert.deepEqual(bad,[]);
  console.log('PASS: Haigen chat, canonical answers without a gateway, Inca’s actual Huginn reply, Amy’s first conversation, and persistence after reload.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
