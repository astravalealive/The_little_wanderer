const assert=require('node:assert/strict'),fs=require('node:fs/promises');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{
 const response=await r.fetch(),body=await response.text();
 assert.ok(body.includes(' window.__v127Bridge={'),'Game fixture anchor missing');
 await r.fulfill({response,body:body.replace(' window.__v127Bridge={',`
 window.nikoQA={
 jarStudy(kind='butterfly',night=false){
  state.metNico=true;state.daytime=night?135:45;state.autonomy=false;
  const pose=c=>kind==='butterfly'?butterflyFlightPose(c,time):{x:c.x,y:c.y-22};
  const p=woodlandCritters.find(c=>{
   if(c.kind!==kind||dist(c,cottage)<750)return false;
   const at=pose(c),f={x:at.x,y:at.y+32};
   return f.x>200&&f.x<3800&&f.y>300&&f.y<2800&&!campDanger(f.x,f.y)&&nikoLand(f);
  });
  if(!p)throw Error('No actual '+kind+' in accessible ground');
  const original={x:p.x,y:p.y},when=time,at=pose(p);
  Object.assign(nico,{x:at.x,y:at.y+32,ready:true,followTime:0,thinkWait:0,spellWait:20000});
  Object.assign(state,{x:at.x+400,y:at.y});
  Object.assign(incaActor,{x:at.x-400,y:at.y,ready:true});
  nicoThink(50);
  const book=cleanNikoJars(state.nikoJarBook),hidden=p.hiddenUntil>when;
  return {book,hidden,madeOfRealInsect:woodlandCritters.includes(p)&&p.x===original.x&&p.y===original.y,
   releaseMs:p.hiddenUntil-when,remainingFrogs:frogs.length};
 },
 jarSaved(){return cleanNikoJars(state.nikoJarBook);},
 studyAtStone(who,id){
  const other=who==='haigen'?'inca':'haigen';
  learnLore(other,id,'stone');learnLore(who,id,other);
  if(loreBook(who)[id]?.source===loreSources.stone)throw Error('Need an authentic sibling-taught record');
  controlledSibling=who;
  const wax=nikoActor(who);
  Object.assign(wax,{x:ruins.x+60,y:ruins.y+85,ready:true,room:null,napping:false,nightRest:false});
  if(!stoneWithinReach(who))throw Error('Stone fixture out of range');
  runeResearchPanel();
 },
 counters(){return [state.wood,state.stone,state.twigs,state.berries,state.eggs,state.fish];},
 studyProof(who,id){return loreBook(who)[id]?.source;},
 advance(until){
  const seen=new Set(),mageSeen=new Set(),handoffs=[],v=nikoVisit;
  for(let i=0;i<2400;i++){
   const stock={...nikoSandbox.stock[v.who]};
   updateNikoVale(50);const p=nikoSandbox.positions[v.who];
   seen.add(p.x+','+p.y);
   const m=nikoValeMageAt();mageSeen.add(m.x.toFixed(0)+','+m.y.toFixed(0));
   for(const k of Object.keys(stock)){const n=nikoSandbox.stock[v.who][k]-stock[k];if(n>0)handoffs.push({k,n,d:Math.hypot(p.x-nikoSandbox.mage.x,p.y-nikoSandbox.mage.y)});}
   const project=nikoSandbox.projects.find(r=>r.owner===v.who);
   if(project&&until==='half'&&Object.values(project.used).reduce((a,b)=>a+b,0)>=2)break;
   if(project?.phase==='complete')break;
  }
  return {seen:[...seen],mageSeen:[...mageSeen],handoffs,projects:nikoSandbox.projects,watching:v.watching};
 },
 projects(){return nikoSandbox.projects;},
 mentorState(){return {mage:nikoSandbox.mage,intent:nikoSandbox.intent[nikoVisit.who]};},
 mentorNear(){const d=dist(nikoValeMageAt(),nikoVisit);return d>=43&&d<=60;},
 archive(){return nikoSandbox.archivedProjects;},
 seedUnknown(count){
  const raw=JSON.parse(JSON.stringify(gameSaveSnapshot()));
  const records=Array.from({length:count},(_,i)=>({
   id:'future-lakeside-bowl-'+i,recipeVersion:2,owner:nikoVisit.who,x:5,y:9,
   work:4,phase:'building',used:{clay:4,amber:2},details:{kind:'future-vessel',finish:'grain'}
  }));
  raw.nikoSandbox.projects.unshift(...records);
  const original=JSON.stringify(raw);
  if(!commitHaigenSaveRaw(original,true))throw Error('Could not write legacy-save fixture');
  // The fixture stands in for a save written by another build, not this departing page.
  window.__haigenSaveWriteBlocked=true;
  return {records,original};
 },
 realm(){return {wide:NIKO_VALE.w,high:NIKO_VALE.h,lake:nikoSandboxAPI.landscape(32,15),dry:nikoSandboxAPI.landscape(54,15),needs:nikoValeNeedsSnapshot(nikoVisit.who),status:nikoValeStatus(nikoVisit),stock:nikoSandbox.stock[nikoVisit.who]};},
 positionAtMage(){Object.assign(nikoVisit,nikoValeMageAt(),{boating:false,watching:false,idle:0});},
 setLowNeeds(){const v=nikoVisit,n=nikoValeNeeds(v.who);Object.assign(n,{health:48,hunger:3,energy:4,mana:.1});Object.assign(v,{idle:15000,watching:false,care:null});},
 careTick(){
  const seen=new Set();
  for(let i=0;i<1300;i++){updateNikoVale(50);seen.add(nikoValeStatus(nikoVisit));if(!nikoValeCare(nikoVisit)&&!nikoVisit.care)break;}
  return {seen:[...seen],needs:nikoValeNeedsSnapshot(nikoVisit.who)};
 },
 shoreline(){
  Object.assign(nikoVisit,nikoTileCenter({x:21,y:13}),{boating:false,watching:false,idle:0});return nikoTileAt(nikoVisit);
 },
 wet(){const t=nikoTileAt(nikoVisit);return nikoSandboxAPI.landscape(t.x,t.y)==='water';},

 solid(){
  const p=nikoSandbox.projects.find(r=>r.phase==='complete');if(!p)return null;
  const pos=nikoTileCenter(p);return !nikoValeGround(pos.x,pos.y);
 },
 approachArch(){
  const p=nikoTileCenter({x:4,y:9});
  Object.assign(nikoVisit,p,{watching:false,boating:false,care:null});return nikoActionLabel();
 },
 setup(who='haigen'){
 state.daytime=32;state.autonomy=false;state.resting=false;controlledSibling=who;
 const pts=[];
 for(let y=2070;y<=2630;y+=40)for(let x=2380;x<=2920;x+=40){
  const a={x,y};if(!nikoLand(a)||!nikoClearing(a))continue;
  for(const [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1]]){
   const start={x:x+dx*175,y:y+dy*175},npc={x:x+dx*250,y:y+dy*250};
   if(!nikoLand(start)||!nikoLand(npc)||nikoClearing(start)||!nikoStraight(npc,a))continue;
   pts.push({start,npc,a});break;
  }
 }
 const o=pts[0];if(!o)return {count:pts.length, position:[nico.x,nico.y]};
 Object.assign(nikoActor(),{...o.start,ready:true,room:null,napping:false,nightRest:false});
 Object.assign(nico,{...o.npc,ready:true,wait:99999});nicoAction('idle');
 cam.x=o.start.x;cam.y=o.start.y;
 return {count:pts.length,...o};
 },
 exterior(){return nikoExteriorGate();},
 expire(){const q=nikoOrder;const now=Date.now;try{Date.now=()=>q.expiresAt-1;const before=!!nikoExteriorGate();Date.now=()=>q.expiresAt;const after=!!nikoExteriorGate();tickNikoOrder(0);return {before,after,closed:!nikoOrder};}finally{Date.now=now;}},
 reopen(gate,entry,forPrompt=false){
  if(forPrompt){
   // The restored arrival may be inside the 26-unit walk-in trigger.
   // Start in the real prompt ring to test the action button independently.
   const p=[[40,0],[-40,0],[0,40],[0,-40]].map(([dx,dy])=>({x:gate.x+dx,y:gate.y+dy}))
    .find(p=>nikoGateUsable(p)&&nikoLand(p));
   if(!p)throw Error('No safe prompt position around reopened arch');
   Object.assign(nikoActor(),p);
  }
  nikoOrder={phase:'cast',who:controlledSibling,age:800,gate,entry};tickNikoOrder(0);return !!nikoExteriorGate();
 },
 get(){return {phase:nikoOrder?.phase||null,assist:nikoOrder?.assist??null,gate:nikoOrder?.gate||null,entry:nikoOrder?.entry||null,visit:nikoVisit?{...nikoVisit}:null,npc:{x:nico.x,y:nico.y},a:{x:nikoActor().x,y:nikoActor().y},safe:nikoLand(nikoActor()),error:$('worldError')?.textContent,action:actionButtonState().verb,who:controlledSibling};},
 screen(){const b=gameCanvas.getBoundingClientRect(),v=worldZoom();return {x:b.x+(W/2+(nico.x-cam.x)*v)*b.width/W,y:b.y+(H/2+(nico.y-37-cam.y)*v)*b.height/H};},
 direct(p,ms=60){
   const a=nikoActor(),d=dist(a,p);
   if(d<6)return;
   const step=Math.min(d,ms*.19);
   const next={x:a.x+(p.x-a.x)*step/d,y:a.y+(p.y-a.y)*step/d};if(nikoLand(next))Object.assign(a,next);
 },
 run(target,frames=1){for(let i=0;i<frames;i++){if(target&&!nikoVisit)this.direct(target,50);tickNikoOrder(50);if(window.nikoQA.get().error)break;}return this.get();},
 cast(){return nikoInteract();},save,
 }; window.__v127Bridge={`)});
 });
 await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.nikoQA,{},{timeout:60000});
 const wanted=who==='haigen'?'ships':'yggdrasil',expected=who==='haigen'?'clinker':'worldtree';
 await page.evaluate(([w,id])=>nikoQA.studyAtStone(w,id),[who,wanted]);
 await page.locator('[data-niko-study="'+wanted+'"]').tap();
 assert.equal(await page.evaluate(([w,id])=>nikoQA.studyProof(w,id),[who,wanted]),'Knowledge Stone');
 await page.locator('#closeBtn').tap();
 const butterfly=await page.evaluate(()=>nikoQA.jarStudy());
 assert.ok(butterfly.book.small.butterfly&&butterfly.hidden&&butterfly.madeOfRealInsect&&butterfly.releaseMs===4500&&butterfly.remainingFrogs===22,JSON.stringify(butterfly));
 const midday=await page.evaluate(()=>nikoQA.jarStudy('firefly',false));
 assert.ok(!midday.hidden&&!midday.book.small.firefly,JSON.stringify(midday));
 const jar=await page.evaluate(()=>nikoQA.jarStudy('firefly',true));
 assert.ok(jar.book.small.firefly&&jar.hidden&&jar.madeOfRealInsect&&jar.releaseMs===4500&&jar.remainingFrogs===22,JSON.stringify(jar));
 assert.deepEqual(jar.book.small.butterfly,butterfly.book.small.butterfly);
 const fixture=await page.evaluate(w=>nikoQA.setup(w),who);console.log('fixture',fixture);assert.ok(fixture.count);
 await page.waitForFunction(()=>document.querySelector('#interactBtn')?.getAttribute('aria-label')==='Speak to Niko');
 if(who==='inca'){const pt=await page.evaluate(()=>nikoQA.screen());await page.touchscreen.tap(pt.x,pt.y);}else await page.getByRole('button',{name:'Speak to Niko',exact:true}).tap();
 await page.getByRole('button',{name:'Look at Niko’s jars',exact:true}).tap();
 await page.getByRole('heading',{name:'Niko’s specimen jars',exact:true}).waitFor();
 assert.match(await page.locator('#modalBody').innerText(),/Woodland butterfly/);
 assert.match(await page.locator('#modalBody').innerText(),/Large specimen jar · Empty/);
 await page.getByRole('button',{name:'Back to Niko',exact:true}).tap();
 await page.locator('#nikoFollow').tap({timeout:10000});
 const request=await page.evaluate(()=>nikoQA.get());
 assert.ok(['plan','lead'].includes(request.phase)&&request.assist&&!request.visit);
 await page.waitForFunction(from=>{
  const p=nikoQA.get();return Math.hypot(p.npc.x-from.x,p.npc.y-from.y)>24&&!p.visit;
 },fixture.npc,{timeout:16000});
 const ctl=await page.context().newCDPSession(page),stick=await page.locator('#joy').boundingBox();
 const tX=stick.x+stick.width/2,tY=stick.y+stick.height/2;
 await ctl.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tX,y:tY,id:1}]});
 await ctl.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:tX+36,y:tY,id:1}]});
 await page.waitForFunction(()=>nikoQA.get().assist===false,null,{timeout:6500});
 await ctl.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.getByRole('button',{name:'Follow Niko',exact:true}).tap();
 await page.waitForFunction(()=>nikoQA.get().phase==='open',null,{timeout:25000});
 const open=await page.evaluate(()=>nikoQA.get());console.log('Niko led to a clearing and cast',open);
 if(process.env.NIKO_QA_SCREEN_DIR)await page.screenshot({path:require("node:path").join(process.env.NIKO_QA_SCREEN_DIR,"midgard-"+width+".png")});
 assert.ok(Math.hypot(open.npc.x-fixture.npc.x,open.npc.y-fixture.npc.y)>=120);
 assert.ok(Math.hypot(open.a.x-fixture.start.x,open.a.y-fixture.start.y)>20&&open.safe&&Math.hypot(open.a.x-open.gate.x,open.a.y-open.gate.y)<71);
 if(Math.hypot(open.a.x-open.gate.x,open.a.y-open.gate.y)>56){
  const k=await page.evaluate(()=>nikoQA.get());
  const mag=Math.hypot(k.gate.x-k.a.x,k.gate.y-k.a.y);
  await ctl.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tX,y:tY,id:1}]});
  await ctl.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:tX+(k.gate.x-k.a.x)*36/mag,y:tY+(k.gate.y-k.a.y)*36/mag,id:1}]});
  await page.waitForFunction(()=>nikoQA.get().visit||Math.hypot(nikoQA.get().a.x-nikoQA.get().gate.x,nikoQA.get().a.y-nikoQA.get().gate.y)<=53,null,{timeout:6000});
  await ctl.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 if(!(await page.evaluate(()=>nikoQA.get().visit)))await page.getByRole('button',{name:'Enter Mothlight Vale',exact:true}).tap();
 assert.ok((await page.evaluate(()=>nikoQA.get())).visit);
 // Midgard plays normally during the escort. Check for Vale debits only after crossing.
 const untouched=await page.evaluate(()=>nikoQA.counters());
 const realm=await page.evaluate(()=>nikoQA.realm());assert.ok(realm.wide>1300&&realm.high>870,JSON.stringify(realm));
 assert.equal(realm.lake,'water');assert.equal(realm.dry,'meadow');
 await page.waitForSelector('body.v127-in-vale, body.v127-vale');
 await page.waitForFunction(()=>document.querySelector('#interactBtn')?.getAttribute('aria-label')==='Return to Midgard');
 const checkValeControls=async()=>{
  const hit=await page.evaluate(()=>{
   const gear=document.querySelector('#v127Gear'), action=document.querySelector('#interactBtn'), stick=document.querySelector('#joy');
   const probes=n=>{
    const r=n.getBoundingClientRect();
    return [.1,.5,.9].every(f=>n.contains(document.elementFromPoint(r.left+r.width*f,r.top+r.height/2)));
   };
   const box=gear.getBoundingClientRect();
   return {gear:probes(gear)&&box.width>=44&&box.height>=44,action:probes(action),stick:probes(stick)};
  });
  assert.deepEqual(hit,{gear:true,action:true,stick:true},'Vale controls have distinct touch areas');
  await page.getByRole('button',{name:'Adventure menu',exact:true}).tap();
  await page.locator('#v127CloseSettings').tap();
  assert.equal(await page.locator('#v127Gear').getAttribute('aria-expanded'),'false');
 };
 await checkValeControls();
 if(who==='haigen'){
  await page.setViewportSize({width:844,height:390});
  await checkValeControls();
  await page.setViewportSize({width,height});
  await checkValeControls();
 }
 if(process.env.NIKO_QA_SCREEN_DIR)await page.screenshot({path:require('node:path').join(process.env.NIKO_QA_SCREEN_DIR,'vale-'+width+'.png')});
 const client=await page.context().newCDPSession(page),j=await page.locator('#joy').boundingBox(),x=j.x+j.width/2,y=j.y+j.height/2;
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+38,y,id:1}]});
 await page.waitForFunction(()=>nikoQA.get().visit.x>183);
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const beforeReload=await page.evaluate(()=>nikoQA.get().visit);
 assert.ok(beforeReload.x>183);
 await page.getByRole('button',{name:'Vale projects',exact:true}).tap();
 await page.locator('#nikoObserve').tap();
 const midway=await page.evaluate(()=>nikoQA.advance('half'));
 assert.ok(midway.mageSeen.length>=5&&midway.handoffs.length===1&&midway.handoffs[0].d<=1.45&&midway.projects[0].phase==='gathering'&&midway.projects[0].id===expected,JSON.stringify(midway));
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+30,y,id:1}]});
 await page.waitForFunction(()=>nikoQA.get().visit.watching===false);
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.getByRole('button',{name:'Vale projects',exact:true}).tap();
 await page.locator('#nikoFocus').tap();
 assert.equal((await page.evaluate(()=>nikoQA.mentorState())).intent.mode,'focused');
 await page.locator('#closeBtn').tap();
 const mentorBefore=await page.evaluate(()=>nikoQA.mentorState());
 const savedPosition=await page.evaluate(()=>nikoQA.get().visit);
 const oldSave=await page.evaluate(()=>nikoQA.seedUnknown(23));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.nikoQA?.get().visit,{},{timeout:60000});
 const resumed=await page.evaluate(()=>nikoQA.get().visit);assert.equal(resumed.x,savedPosition.x);assert.equal(resumed.who,who);
 assert.deepEqual(await page.evaluate(()=>nikoQA.projects()),midway.projects);
 assert.deepEqual(await page.evaluate(()=>nikoQA.mentorState()),mentorBefore);
 assert.deepEqual(await page.evaluate(()=>nikoQA.archive()),oldSave.records);
 // The record at the gate is inert, and stays aside on the next real autosave/reload.
 assert.equal(await page.evaluate(()=>nikoQA.save()),true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.nikoQA?.get().visit,{},{timeout:60000});
 assert.deepEqual(await page.evaluate(()=>nikoQA.archive()),oldSave.records);
 await page.getByRole('button',{name:'Vale projects',exact:true}).tap();
 await page.locator('#nikoObserve').tap();
 const finished=await page.evaluate(()=>nikoQA.advance('complete'));
 assert.equal(finished.projects[0].phase,'complete');
 const closeEnough=await page.evaluate(()=>nikoQA.mentorNear());
 assert.ok(closeEnough,'Niko leaves visible space beside the builder at the worksite');
 assert.ok(finished.handoffs.length>0&&finished.handoffs.every(h=>h.d<=1.45));
 const materialTotals=Object.fromEntries([...midway.handoffs,...finished.handoffs].map(h=>[h.k,h.n]));
 const cost=await page.evaluate(id=>window.HaigenNikoSandbox.catalog[id].cost,expected);
 assert.deepEqual(materialTotals,Object.fromEntries(Object.entries(cost).filter(([,amount])=>amount>0)));
 assert.equal((await page.evaluate(()=>nikoQA.mentorState())).intent.mode,'paused');
 assert.equal(finished.projects.length,1,'focus completes without starting an additional project');
 assert.ok(await page.evaluate(()=>nikoQA.solid()));
 assert.deepEqual(await page.evaluate(()=>nikoQA.counters()),untouched);
 if(process.env.NIKO_QA_SCREEN_DIR)await page.screenshot({path:require('node:path').join(process.env.NIKO_QA_SCREEN_DIR,'built-'+width+'.png')});
 await page.evaluate(()=>nikoQA.positionAtMage());
 await page.getByRole('button',{name:'Vale projects',exact:true}).tap();
 await page.locator('[data-vale-material="iron"]').tap();
 assert.equal((await page.evaluate(()=>nikoQA.realm())).stock.iron,4);
 await page.locator('#closeBtn').tap();
 await page.evaluate(()=>nikoQA.setLowNeeds());
 const care=await page.evaluate(()=>nikoQA.careTick());console.log('Vale self-care:',care);
 assert.ok(care.seen.includes('Heading to the hearth')&&care.seen.includes('Having a meal')&&care.seen.includes('Resting at the hearth')&&care.seen.includes('Recovering by the hearth'),JSON.stringify(care));
 assert.ok(care.needs.health>=80&&care.needs.energy>=85&&care.needs.hunger>=82&&care.needs.mana>=care.needs.manaMax*.7);
 assert.deepEqual(await page.evaluate(()=>nikoQA.counters()),untouched);
 if(who==='haigen'){
  await page.evaluate(()=>nikoQA.shoreline());
  await page.getByRole('button',{name:'Vale projects',exact:true}).tap();
  await page.locator('#nikoRow').tap();
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+38,y,id:1}]});
  await page.waitForFunction(()=>nikoQA.wet(),null,{timeout:6000});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.ok(await page.evaluate(()=>nikoQA.get().visit.boating));
  if(process.env.NIKO_QA_SCREEN_DIR)await page.screenshot({path:require('node:path').join(process.env.NIKO_QA_SCREEN_DIR,'rowing-'+width+'.png')});
 }

 assert.equal(await page.evaluate(()=>nikoQA.approachArch()),'Return to Midgard');
 if(who==='haigen'){
  await page.evaluate(()=>{const v=nikoQA.get().visit; if(!v)throw Error('expected visit');});
  // Walk towards the painted arch rather than using the shortcut button.
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+38,y,id:1}]});
  await page.waitForFunction(()=>nikoQA.get().visit.x>148,null,{timeout:6000});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x-38,y,id:1}]});
  await page.waitForFunction(()=>!nikoQA.get().visit,null,{timeout:7000});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{
  await page.getByRole('button',{name:'Return to Midgard',exact:true}).tap();
  await page.waitForFunction(()=>!nikoQA.get().visit);
 }
 const ret=await page.evaluate(()=>nikoQA.get());console.log('return',ret);assert.deepEqual(ret.a,open.entry);assert.ok(ret.safe);
 assert.equal(await page.evaluate(()=>nikoQA.exterior()),null,'arrival closes exterior portal');
 await page.evaluate(gate=>{for(let i=0;i<20;i++)nikoQA.direct(gate);},open.gate);
 assert.equal(await page.evaluate(()=>nikoQA.exterior()),null,'saved anchor does not reopen portal');
 assert.deepEqual(await page.evaluate(o=>{if(!nikoQA.reopen(o.gate,o.entry))throw Error('portal did not reopen');return nikoQA.expire();},open),{before:true,after:false,closed:true});
 assert.ok(await page.evaluate(o=>nikoQA.reopen(o.gate,o.entry,true),open));
 await page.getByRole('button',{name:'Enter Mothlight Vale',exact:true}).tap();
 assert.ok((await page.evaluate(()=>nikoQA.get())).visit);
 assert.ok((await page.evaluate(()=>nikoQA.projects())).find(p=>p.id===expected&&p.phase==='complete'));
 if(who==='haigen'){
  const {original}=await page.evaluate(()=>nikoQA.seedUnknown(129));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.nikoQA?.get().visit,{},{timeout:60000});
  assert.equal(await page.evaluate(()=>nikoQA.save()),false);
  assert.ok(await page.evaluate(raw=>localStorage.getItem('wandererV127PreviewSave')===raw,original),'protected raw save is byte-identical');
  const downloading=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download original save'}).tap();
  const backup=JSON.parse(await fs.readFile(await (await downloading).path(),'utf8'));
  assert.equal(backup.saved.wandererV127PreviewSave,original);
  assert.deepEqual(backup.progress.nikoSandbox,JSON.parse(original).nikoSandbox);
 }
 assert.deepEqual(await page.evaluate(()=>nikoQA.jarSaved()),jar.book);
 assert.deepEqual(errors,[]);console.log('PASS lore and persistent project round trip',width,height,who,expected,midway.seen.length,finished.seen.length);await page.close();
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
