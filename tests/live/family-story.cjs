'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8777/haigen.html';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:393,height:740},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  // Cold asset decode on a constrained runner can exceed the default 30-second navigation budget.
  page.setDefaultNavigationTimeout(90000);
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
     readMemoryConcerns(){return {haigen:currentRavenConcern(state),inca:currentRavenConcern(incaMind().needs)};},
     stageMemoryNeed(){
      state.autonomy=false;state.resting=false;
      state.hunger=28;state.health=100;state.energy=100;
      Object.assign(incaMind().needs,{hunger:100,health:100,energy:21});
      const memory=siblingLivedMemories('haigen').find(e=>e.source==='firsthand'&&e.subject==='berries');
      save();return {memory,stock:familyQA.prayerStock(),prayers:familyQA.prayerData()};
     },

     jumpDelivery(){ravenTick();if(ravenFlight?.kind==='inbound')ravenFlight.start=Date.now()-13000;ravenTick();},
     data:()=>({inbox:ravenData().inbox,met:state.familyAmyMeet,saved:state.haigenConversations}),
     stageConcern(who,near=true,awake=true){
      state.autonomy=false;state.resting=false;
      const m=incaMind();Object.assign(m.needs,{health:100,hunger:100,energy:100});
      Object.assign(state,{x:ravenPerch.x+450,y:ravenPerch.y,health:100,hunger:100,energy:100});
      Object.assign(incaActor,{ready:true,room:null,x:ravenPerch.x+450,y:ravenPerch.y,napping:false,resting:false});
      const a=who==='haigen'?state:incaActor;
      a.x=ravenPerch.x+(near?0:400);a.y=ravenPerch.y;
      if(who==='haigen'){state.hunger=28;state.resting=!awake;}else{m.needs.energy=21;incaActor.napping=!awake;}
      state.ravenMessages={inbox:[],outbox:[],lastBy:{},lastPrayer:{Haigen:autoThought(),Inca:'The gods answered: Be safe.'}};
      m.thought='The gods answered: Be safe.';ravenFlight=null;
      focusGameSiblingCamera(state);
      const physical=fieldRavenActor(who)===a,range=dist(a,ravenPerch),stock=familyQA.prayerStock();
      state.autonomy=true;ravenTick();state.autonomy=false;save();
      return {physical,range,stock,outbox:ravenData().outbox};
     },
     jumpPrayer(){if(ravenFlight?.kind==='outbound')ravenFlight.start=Date.now()-13000;ravenTick();save();},
     repeatPrayer(){state.autonomy=true;ravenTick();state.autonomy=false;save();},
     prayerData(){return {outbox:ravenData().outbox,inbox:ravenData().inbox,goals:state.divineGoals??null};},
     prayerStock(){return {wood:state.wood,food:state.food,berries:state.berries,stone:state.stone,coins:state.coins,incaCoins:incaMind().coins,incaBerries:incaMind().inventory.berries};},
     stageArchiveRead(){
      state.autonomy=false;state.resting=false;ravenFlight=null;
      const im=incaMind();im.thought='I wonder about tomorrow’s painting.';
      haigenMind.lastThought='I wonder about the woods.';
      state.memories.push('Journal recollection: camp was quiet.');
      const now=Date.now(),d={inbox:[],outbox:[],lastBy:{},lastPrayer:{}};
      const request=beginRavenPrayer(d,'haigen','May I seek guidance?','guidance',now);
      if(!request)throw Error('Fixture could not produce valid request.');request.status='pending';request.deliveredAt=now;
      d.outbox.push({id:'read-only-thought',sender:'Haigen',status:'thought',text:'A legacy thought, not a prayer.',at:now},
       {id:'broken',actorId:'haigen',status:'pending',action:'nonsense',text:'Invalid request',at:now},
       {id:'duplicate',actorId:'inca',status:'pending',action:'study',text:'Duplicate A',at:now},
       {id:'duplicate',actorId:'inca',status:'pending',action:'study',text:'Duplicate B',at:now},
       {id:'ambiguous',status:'pending',action:'food',text:'No sender',at:now},
       {id:'answered-history',actorId:'inca',sender:'Inca',status:'denied',action:'study',text:'Earlier valid prayer',reply:'Declined before',at:now});
      state.ravenMessages=d;save();
      return {id:request.id,prayers:familyQA.prayerData(),stock:familyQA.prayerStock()};
     },
     stageAmy(){state.autonomy=false;state.resting=false;amyActor.ready=true;amyActor.x=state.x+23;amyActor.y=state.y;amyActor.wait=15000;}
    };
   `+mark)});
  });
  await page.route('https://example.invalid/brain',r=>{gatewayCalls++;return r.abort()});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.familyQA,undefined,{timeout:90000});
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
  await page.locator('#closeBtn').tap();
  const memoryNeed=await page.evaluate(()=>familyQA.stageMemoryNeed());
  assert.ok(Number.isSafeInteger(memoryNeed.memory.gameDay)&&memoryNeed.memory.gameDay>0);
  assert.ok(memoryNeed.memory.at>0&&memoryNeed.memory.at<=Date.now());
  const currentBefore=await page.evaluate(()=>familyQA.readMemoryConcerns());
  await page.getByRole('button',{name:'Muninn memories'}).tap();
  const memoryPanel=await page.locator('#modalBody').textContent();
  const currentAfter=await page.evaluate(()=>familyQA.readMemoryConcerns());
  const food=memoryPanel.match(/Present concern: Food (\d+)%.*I remember gathering berries.*past observation.*not a guarantee/s);
  const sleep=memoryPanel.match(/Present concern: Sleep (\d+)%.*No matching recorded event yet/s);
  assert.ok(food&&sleep,memoryPanel);
  // Needs continue to drift in the living world, including while tapping a menu.
  // Read before and after rather than assert a stale fixture percentage.
  for(const [who,kind,v] of [['haigen','food',Number(food[1])],['inca','rest',Number(sleep[1])]]){
   assert.equal(currentBefore[who].kind,kind);assert.equal(currentAfter[who].kind,kind);
   const low=Math.min(currentBefore[who].value,currentAfter[who].value),high=Math.max(currentBefore[who].value,currentAfter[who].value);
   assert.ok(v>=low&&v<=high,who+' displayed '+v+' outside actual '+low+'–'+high);
  }
  assert.ok(memoryPanel.includes('Day '+memoryNeed.memory.gameDay+' in the world'));
  assert.deepEqual(await page.evaluate(()=>familyQA.prayerStock()),memoryNeed.stock);
  assert.deepEqual(await page.evaluate(()=>familyQA.prayerData()),memoryNeed.prayers);
  await page.locator('#closeBtn').tap();await page.reload({waitUntil:'domcontentloaded'});await ready();
  await page.getByRole('button',{name:'Muninn memories'}).tap();
  assert.ok((await page.locator('#modalBody').textContent()).includes('Day '+memoryNeed.memory.gameDay+' in the world'));
  await page.locator('#closeBtn').tap();
  console.log('PASS Muninn: actual dated harvest Day '+memoryNeed.memory.gameDay+', relevant food memory, no matching rest evidence, no resource/request mutation, normal reload.');
  await archive();
  await page.locator('#ravenRecipient').selectOption('Inca');
  await page.locator('#ravenLetter').fill('Did you gather any berries?');await page.locator('#ravenSend').tap();
  await page.evaluate(()=>familyQA.jumpDelivery());
  assert.match((await page.evaluate(()=>familyQA.data())).inbox.at(-1).answer,/don’t remember gathering berries/);
  await page.locator('#closeBtn').tap();
  for(const [layout,who,kind,value,width,height] of [['portrait','haigen','food',28,393,740],['tablet','inca','rest',21,1024,768]]){
   await page.setViewportSize({width,height});
   const remote=await page.evaluate(w=>familyQA.stageConcern(w,false),who);
   assert.equal(remote.physical,true);assert.equal(remote.range,400);assert.equal(remote.outbox.length,0);
   const sleeping=await page.evaluate(w=>familyQA.stageConcern(w,true,false),who);
   assert.equal(sleeping.outbox.length,0);
   const local=await page.evaluate(w=>familyQA.stageConcern(w),who);
   assert.equal(local.physical,true);assert.equal(local.range,0);assert.equal(local.outbox.length,1);
   const request=local.outbox[0];assert.equal(request.actorId,who);assert.equal(request.action,'guidance');assert.deepEqual(request.concern,{kind,value});assert.equal(request.status,'in-flight');
   await page.evaluate(()=>familyQA.jumpPrayer());await page.evaluate(()=>familyQA.repeatPrayer());
   const pending=await page.evaluate(()=>familyQA.prayerData());assert.equal(pending.outbox.length,1);assert.equal(pending.outbox[0].status,'pending');
   await archive();const card=page.locator('[data-prayer="'+request.id+'"]').first().locator('xpath=ancestor::section[1]');
   assert.match(await card.textContent(),kind==='food'?/Haigen.*hungry.*Present concern: Food 28% at sending/s:/Inca.*weary.*Present concern: Sleep 21% at sending/s);
   await card.getByRole('button',{name:who==='haigen'?'Grant':'Decline',exact:true}).tap();
   const decided=await page.evaluate(()=>familyQA.prayerData());assert.equal(decided.outbox[0].status,who==='haigen'?'approved':'denied');
   assert.equal(decided.inbox.length,1);assert.equal(decided.inbox[0].actorId,who);assert.equal(decided.inbox[0].action,'guidance');
   assert.deepEqual(await page.evaluate(()=>familyQA.prayerStock()),local.stock);assert.deepEqual(decided.goals,pending.goals);
   await page.locator('#closeBtn').tap();await page.reload({waitUntil:'domcontentloaded'});await ready();
   const reloaded=await page.evaluate(()=>familyQA.prayerData());assert.equal(reloaded.outbox[0].id,request.id);assert.deepEqual(reloaded.outbox[0].concern,{kind,value});assert.equal(reloaded.outbox[0].status,decided.outbox[0].status);
   await archive();assert.match(await page.locator('#modalBody').textContent(),new RegExp('Present concern: '+(kind==='food'?'Food':'Sleep')+' '+value+'% at sending'));
   await page.locator('#closeBtn').tap();
   console.log('PASS Huginn '+layout+': '+who+' '+kind+' '+value+'%, physical perch, remote/asleep rejected, one prayer, real response, unchanged stock/coin and normal reload.');
  }
  // Separate reading of actual archive partitions; deliberately malformed legacy rows never offer a decision.
  const a=await page.evaluate(()=>familyQA.stageArchiveRead());
  await page.getByRole('button',{name:'Muninn memories'}).tap();
  assert.equal(await page.locator('#modalBody [aria-label="Current thoughts"]').count(),1);
  assert.equal(await page.locator('#modalBody [aria-label="Recorded memories"]').count(),1);
  assert.match(await page.locator('#modalBody').textContent(),/Journal recollection: camp was quiet/);
  assert.equal(await page.locator('#modalBody [data-prayer]').count(),0);
  await page.locator('#closeBtn').tap();await archive();
  assert.match(await page.locator('#modalBody [aria-label="Current thoughts"]').textContent(),/Thoughts are not requests or instructions/);
  const pendingSection=page.locator('#modalBody [aria-label="Pending requests"]');
  assert.match(await pendingSection.textContent(),/Prayers awaiting your guidance: 1/);
  assert.equal(await pendingSection.locator('[data-prayer="'+a.id+'"]').count(),2);
  assert.equal(await page.locator('#modalBody [data-prayer]').count(),2);
  assert.match(await page.locator('#modalBody [aria-label="Answered requests"]').textContent(),/Earlier valid prayer.*Declined before/s);
  const legacyText=await page.locator('#modalBody [aria-label="Other recorded messages"]').textContent();
  assert.match(legacyText,/legacy thought.*not a prayer/i);assert.match(legacyText,/Duplicate A/);assert.match(legacyText,/Invalid request/);assert.match(legacyText,/No sender/);
  assert.deepEqual(await page.evaluate(()=>familyQA.prayerData()),a.prayers);
  assert.deepEqual(await page.evaluate(()=>familyQA.prayerStock()),a.stock);
  await page.locator('#closeBtn').tap();await page.reload({waitUntil:'domcontentloaded'});await ready();await archive();
  assert.equal(await page.locator('#modalBody [data-prayer]').count(),2);
  assert.deepEqual(await page.evaluate(()=>familyQA.prayerData()),a.prayers);
  assert.deepEqual(await page.evaluate(()=>familyQA.prayerStock()),a.stock);
  await page.locator('#closeBtn').tap();
  console.log('PASS Raven archive: current thoughts, observed memories and real requests separated; duplicate/invalid/ambiguous rows read-only; no resource or approval change after opening and reload.');
  assert.deepEqual(bad,[]);
  console.log('PASS: Haigen chat, canonical answers without a gateway, Inca’s actual Huginn reply, Amy’s first conversation, and persistence after reload.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
