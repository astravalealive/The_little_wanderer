const assert=require('node:assert/strict'),fs=require('node:fs/promises');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{
 const response=await r.fetch(),body=await response.text();
 assert.ok(body.includes(' window.__v127Bridge={'),'Game fixture anchor missing');
 await r.fulfill({response,body:body.replace(' window.__v127Bridge={',`
 const specimenRenderSample=(fn,anchor)=>{
  const width=220,height=220;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);
  ctx.setTransform(1.65,0,0,1.65,width/2-anchor.x*1.65,height/2-anchor.y*1.65);ctx.globalAlpha=.87;ctx.lineWidth=3.75;
  const before=ctx.getTransform().toString(),alpha=ctx.globalAlpha,line=ctx.lineWidth;fn();
  const restored=before===ctx.getTransform().toString()&&alpha===ctx.globalAlpha&&line===ctx.lineWidth;
  ctx.restore();const data=ctx.getImageData(0,0,width,height).data;
  let pixels=0,minX=width,maxX=-1,minY=height,maxY=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]){
   pixels++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  return {pixels,restored,bounds:[minX,minY,maxX,maxY]};
 };
 window.nikoQA={
 // Fixture-only accelerated clock uses actual capture, route, portal, release and return routines.
 custody(){
  const h=nikoSandbox.hideaway, kind=h.cargo?.kind||Object.keys(h.released)[0];
  const row=h.cargo||h.released[kind],source=row&&woodlandCritters.find(c=>c.kind===kind&&nikoWildId(c)===row.id);
  return {cargo:h.cargo,released:h.released,trip:h.trip?.anchor||null,source:!!source,hidden:!!source&&nikoCritterTransferred(source),frogs:frogs.length,mage:{...nikoSandbox.mage}};
 },
 soloCapture(kind){
  pageSuspended=true;state.metNico=true;state.daytime=kind==='firefly'?145:45;state.autonomy=false;
  if(nikoAtHideaway()||nikoSandbox.hideaway.cargo)throw Error('Niko must be outside with an empty jar');
  let site=null;
  for(const c of woodlandCritters){
   if(c.kind!==kind||c.x<1000||c.x>3300||c.y<1100||c.y>2720)continue;
   for(const [dx,dy] of [[0,0],[24,0],[-24,0],[0,24],[0,-24]]){
    const p={x:c.x+dx,y:c.y+dy};
    if(!nikoGateUsable(p)||kind==='firefly'&&woodlandCritters.some(b=>b.kind==='butterfly'&&dist(b,p)<155))continue;
    Object.assign(nico,p,{ready:true,action:'idle',elapsed:0,wait:0});
    const gate=nikoFindHideGate();
    if(!gate)continue;
    if(kind==='firefly'){
     state.daytime=45;
     if(nicoStudyJar()||nikoSandbox.hideaway.cargo)throw Error('Firefly captured in daylight');
     state.daytime=145;
    }
    if(nicoStudyJar()){
     if(nikoSandbox.hideaway.cargo.kind!==kind)throw Error('Unexpected captured species');
     site={p,gate,kind};break;
    }
   }
   if(site)break;
  }
  if(!site)throw Error('No actual specimen and reachable clearing');
  const initial=JSON.stringify(nikoSandbox.hideaway),magic={...nico.magic},elapsed=nico.elapsed;
  const anchor={x:(nico.x+magic.x)/2,y:(nico.y-31+magic.y)/2},samples=[];
  for(const age of [0,170,390,630,800]){
   nico.elapsed=age;samples.push({age,...specimenRenderSample(()=>drawNikoSpecimenCapture(nico),anchor)});
  }
  nico.elapsed=390;nico.magic={...magic,id:'different-specimen'};
  const mismatched=specimenRenderSample(()=>drawNikoSpecimenCapture(nico),anchor);
  nico.magic=magic;
  // Exercise the actual sprite renderer, not only direct effect calls.
  const render=drawNikoSpecimenCapture;let integrated=0;
  drawNikoSpecimenCapture=a=>{integrated++;render(a);};
  try{specimenRenderSample(()=>drawNico(nico),anchor);}finally{drawNikoSpecimenCapture=render;nico.elapsed=elapsed;}
  return {...site,...this.custody(),visual:{magic,samples,mismatched,integrated,unchanged:initial===JSON.stringify(nikoSandbox.hideaway)}};
 },
 captureReduced(){
  const old=nico.elapsed;nico.elapsed=390;
  try{return {preference:haigenReducedMotion.matches,...specimenRenderSample(()=>drawNikoSpecimenCapture(nico),nico)};}
  finally{nico.elapsed=old;}
 },
 soloCross(){
  nicoAction('idle');nikoHideProbe=0;
  for(let i=0;i<220&&!nikoAtHideaway();i++){time+=40;nikoHideOutside(40);}
  const gate=nikoHideGate();if(!gate)throw Error('Expected open gate after independent walk');
  const p=[[0,36],[36,0],[-36,0],[0,-36]].map(([dx,dy])=>({x:gate.x+dx,y:gate.y+dy})).find(nikoGateUsable);
  if(!p)throw Error('No dry visitor approach');
  Object.assign(nikoActor(),p,{resting:false,autonomy:false});cam.x=p.x;cam.y=p.y;
  pageSuspended=false;return {...this.custody(),npc:{x:nico.x,y:nico.y},gate,visitor:p};
 },
 finishRelease(){
  pageSuspended=true;const where=nikoTileCenter(nikoSandboxAPI.RELEASE),samples=[],m=nikoSandbox.hideaway;
  const before=specimenRenderSample(()=>paintValeSpecimenMagic(nikoValeReleaseVisual(),where),where);
  for(let i=0;i<850&&m.cargo;i++){
   time+=40;tickNikoHideaway(40);
   const v=nikoValeReleaseVisual();
   if(v?.phase==='opening'&&((!samples.length&&v.age>=160)||(samples.length===1&&v.age>=520))){
    const custody=JSON.stringify(m);samples.push({...v,held:!!m.cargo,released:!!m.released[v.kind],...specimenRenderSample(()=>paintValeSpecimenMagic(v,where),where),unchanged:custody===JSON.stringify(m)});
   }
  }
  const actual=time,v=nikoValeReleaseVisual(),after=[];
  for(const age of [0,360,800,1150]){
   // Advance the real travel routine, so the effect must remain grounded
   // when Niko starts walking towards his home after the actual release.
   while(time-actual<age){time+=40;tickNikoHideaway(40);}
   const visual=nikoValeReleaseVisual(),custody=JSON.stringify(m),sample=specimenRenderSample(()=>paintValeSpecimenMagic(visual,where),where);
   after.push({age:time-actual,phase:visual?.phase,held:!!m.cargo,id:m.released[v?.kind]?.id,
    mageDistance:dist(nikoHideVisual,where),...sample,unchanged:custody===JSON.stringify(m)});
  }
  return {...this.custody(),visual:{before,samples,after,unchanged:after.every(v=>v.unchanged)}};
 },
 releaseReduced(){
  const old=time;time=nikoHideReleaseFx.at+360;
  try{const v=nikoValeReleaseVisual(),where=nikoTileCenter(nikoSandboxAPI.RELEASE);return {preference:haigenReducedMotion.matches,phase:v?.phase,...specimenRenderSample(()=>paintValeSpecimenMagic(v,where),where)};}
  finally{time=old;}
 },
 habitatProof(kind){
  pageSuspended=true;const where=nikoTileCenter(nikoSandboxAPI.RELEASE),h=nikoSandbox.hideaway,id=h.released[kind].id,oldRain=state.weather.rain;
  state.weather.rain=0;state.daytime=kind==='firefly'?145:45;
  const phaseBefore=h.released[kind].roamMs,perches=new Set(),poses=[],render=[];let previous=nikoSandboxAPI.releasedWildlifePose(nikoSandbox,kind),maxStep=0;
  for(let i=0;i<240;i++){
   time+=100;tickNikoHideaway(100);const p=nikoSandboxAPI.releasedWildlifePose(nikoSandbox,kind);
   maxStep=Math.max(maxStep,dist(p,previous));previous=p;
   if(p.perched)perches.add([p.x,p.y].join(':'));
   if(i%30===0){poses.push(p);render.push(specimenRenderSample(()=>paintValeRelease(kind,where),where));}
  }
  // Finish at a nonzero persisted phase well away from wrap so reload
  // cannot accidentally satisfy the assertion by resetting to the jar.
  for(let i=0;i<63;i++){time+=100;tickNikoHideaway(100);}
  state.weather.rain=oldRain;
  return {id,stillID:h.released[kind].id,perches:[...perches],poses,render,maxStep,phaseBefore,phaseAfter:h.released[kind].roamMs,sourceHidden:this.custody().hidden};
 },
 habitatReduced(kind){const h=nikoSandbox.hideaway,where=nikoTileCenter(nikoSandboxAPI.RELEASE),a=specimenRenderSample(()=>paintValeRelease(kind,where),where),p=nikoSandboxAPI.releasedWildlifePose(nikoSandbox,kind,{calm:true});return {a,p,phase:h.released[kind].roamMs};},
 resume(){pageSuspended=false;},

 finishNiko(){
  for(let i=0;i<200&&nikoHideTravel&&!nikoAtHideaway();i++){time+=40;tickNikoHideaway(40);}
  if(nikoAtHideaway()){
   state.daytime+=180;
   for(let i=0;i<850&&nikoAtHideaway();i++){time+=40;tickNikoHideaway(40);}
  }
  const returned=!nikoAtHideaway(),gate=nikoHideGate();
  time+=12000;nikoHideProbe=time+1000000;
  return {returned,gate,dry:nikoLand(nico)};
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
 projects(){return nikoSandbox.projects;},
 archive(){return nikoSandbox.archivedProjects;},
 seedUnknown(count){
  const raw=JSON.parse(JSON.stringify(gameSaveSnapshot()));
  const records=Array.from({length:count},(_,i)=>({
   id:'future-lakeside-bowl-'+i,recipeVersion:2,owner:nikoVisit.who,x:5,y:9,
   work:4,phase:'building',used:{clay:4,amber:2},details:{kind:'future-vessel',finish:'grain'}
  }));
  if(count===23){
   // A legacy known plan and spent stock must survive the intentional reset as data.
   const old=nikoSandboxAPI.blank(),p={x:900,y:500};
   nikoSandboxAPI.open(old,{stage:'open',anchor:p});nikoSandboxAPI.enter(old,nikoVisit.who,p,()=>true);
   nikoSandboxAPI.noteStudy(old,nikoVisit.who,'wood',{nearStone:true,authoredStoneLesson:true});
   if(!nikoSandboxAPI.chooseProject(old,nikoVisit.who,'longhouse',{x:9,y:6}))throw Error('Legacy plan fixture');
   old.projects[0].used.wood=4;records.push(old.projects[0]);raw.nikoSandbox.stock[nikoVisit.who].iron=7;
  }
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
 state.daytime=32;state.autonomy=false;state.resting=false;controlledSibling=who;nikoHideProbe=time+1000000;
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
 const wanted=who==='haigen'?'ships':'yggdrasil',kind=who==='haigen'?'butterfly':'firefly';
 await page.evaluate(([w,id])=>nikoQA.studyAtStone(w,id),[who,wanted]);
 await page.locator('[data-niko-study="'+wanted+'"]').tap();
 assert.equal(await page.evaluate(([w,id])=>nikoQA.studyProof(w,id),[who,wanted]),'Knowledge Stone');
 await page.locator('#closeBtn').tap();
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
 await page.getByRole('button',{name:'Niko’s hideaway',exact:true}).tap();
 assert.match(await page.locator('#modalBody').innerText(),/A place to rest, study and release/);
 assert.equal(await page.locator('#nikoObserve').count(),0,'old autonomous building control is gone');
 await page.locator('#closeBtn').tap();
 const savedPosition=await page.evaluate(()=>nikoQA.get().visit);
 const oldSave=await page.evaluate(()=>nikoQA.seedUnknown(23));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.nikoQA?.get().visit,{},{timeout:60000});
 const resumed=await page.evaluate(()=>nikoQA.get().visit);assert.equal(resumed.x,savedPosition.x);assert.equal(resumed.who,who);
 assert.deepEqual(await page.evaluate(()=>nikoQA.projects()),[]);
 assert.deepEqual(await page.evaluate(()=>nikoQA.archive()),oldSave.records);
 assert.equal((await page.evaluate(()=>nikoQA.realm())).stock.iron,7);
 assert.equal(await page.evaluate(()=>nikoQA.save()),true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.nikoQA?.get().visit,{},{timeout:60000});
 assert.deepEqual(await page.evaluate(()=>nikoQA.archive()),oldSave.records);
 assert.deepEqual(await page.evaluate(()=>nikoQA.projects()),[]);
 await page.evaluate(()=>nikoQA.setLowNeeds());
 const care=await page.evaluate(()=>nikoQA.careTick());console.log('Vale self-care:',care);
 assert.ok(care.seen.includes('Heading to the hearth')&&care.seen.includes('Having a meal')&&care.seen.includes('Resting at the hearth')&&care.seen.includes('Recovering by the hearth'),JSON.stringify(care));
 assert.ok(care.needs.health>=80&&care.needs.energy>=85&&care.needs.hunger>=82&&care.needs.mana>=care.needs.manaMax*.7);
 assert.deepEqual(await page.evaluate(()=>nikoQA.counters()),untouched);
 // Niko's visit can end on his own while the sibling is still in the Vale.
 const homecoming=await page.evaluate(()=>nikoQA.finishNiko());
 assert.ok(homecoming.returned&&homecoming.dry,JSON.stringify(homecoming));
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
 // No player command is issued for this second visit. Catch a specific wild insect,
 // watch the mage walk and open his own arch, then use the real entry button.
 const caught=await page.evaluate(k=>nikoQA.soloCapture(k),kind);
 assert.ok(caught.source&&caught.hidden&&caught.cargo?.kind===kind&&caught.frogs===22,JSON.stringify(caught));
 assert.equal(caught.visual.magic.element,'specimen');assert.equal(caught.visual.magic.id,caught.cargo.id);
 assert.ok(caught.visual.unchanged&&caught.visual.integrated===1&&caught.visual.samples.every(v=>v.restored));
 assert.equal(caught.visual.samples[0].pixels,0);assert.equal(caught.visual.samples.at(-1).pixels,0);
 assert.ok(caught.visual.samples.slice(1,-1).every(v=>v.pixels>0));assert.equal(caught.visual.mismatched.pixels,0);
 await page.emulateMedia({reducedMotion:'reduce'});const reducedCatch=await page.evaluate(()=>nikoQA.captureReduced());
 assert.ok(reducedCatch.preference&&reducedCatch.restored&&reducedCatch.pixels===0);
 await page.emulateMedia({reducedMotion:'no-preference'});console.log('REAL SPECIMEN CAPTURE VISUAL',width,kind,JSON.stringify({visual:caught.visual,reducedCatch}));

 const crossed=await page.evaluate(()=>nikoQA.soloCross());
 assert.ok(crossed.trip&&crossed.hidden&&crossed.cargo.id===caught.cargo.id&&Math.hypot(crossed.npc.x-caught.p.x,crossed.npc.y-caught.p.y)>24,JSON.stringify(crossed));
 await page.getByRole('button',{name:'Enter Mothlight Vale',exact:true}).tap();
 assert.ok((await page.evaluate(()=>nikoQA.get())).visit);
 assert.equal(await page.evaluate(()=>nikoQA.save()),true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.nikoQA?.get().visit,{},{timeout:60000});
 const held=await page.evaluate(()=>nikoQA.custody());
 assert.ok(held.trip&&held.hidden&&held.cargo.id===caught.cargo.id);
 const released=await page.evaluate(()=>nikoQA.finishRelease());
 assert.ok(released.hidden&&released.source&&!released.cargo&&released.released[kind].id===caught.cargo.id,JSON.stringify(released));
 assert.ok(released.visual.unchanged&&released.visual.before.pixels===0);
 assert.equal(released.visual.samples.length,2);
 assert.ok(released.visual.samples.every(v=>v.phase==='opening'&&v.held&&!v.released&&v.pixels>0&&v.restored&&v.unchanged));
 assert.ok(released.visual.after.slice(0,-1).every(v=>v.phase==='released'&&!v.held&&v.id===caught.cargo.id&&v.pixels>0&&v.restored));
 assert.equal(released.visual.after.at(-1).pixels,0);assert.ok(released.visual.after.slice(1,-1).some(v=>v.mageDistance>4&&v.pixels>0),'Release staves must persist as Niko walks away');
 await page.emulateMedia({reducedMotion:'reduce'});const reducedRelease=await page.evaluate(()=>nikoQA.releaseReduced());
 assert.ok(reducedRelease.preference&&reducedRelease.phase==='released'&&reducedRelease.restored&&reducedRelease.pixels===0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 const habitat=await page.evaluate(k=>nikoQA.habitatProof(k),kind);
 assert.equal(habitat.id,caught.cargo.id);assert.equal(habitat.stillID,habitat.id);assert.ok(habitat.sourceHidden&&habitat.perches.length>=4&&habitat.maxStep<3,JSON.stringify(habitat));
 assert.ok(habitat.render.every(r=>r.pixels>0&&r.restored),JSON.stringify(habitat.render));assert.ok(habitat.poses.some(p=>p.perched)&&habitat.poses.some(p=>!p.perched));
 await page.emulateMedia({reducedMotion:'reduce'});const calmHabitat=await page.evaluate(k=>nikoQA.habitatReduced(k),kind);assert.ok(calmHabitat.p.perched&&calmHabitat.a.pixels>0&&calmHabitat.a.restored);
 await page.emulateMedia({reducedMotion:'no-preference'});console.log('REAL RELEASED HABITAT',width,kind,JSON.stringify(habitat));console.log('REAL SPECIMEN RELEASE VISUAL',width,kind,JSON.stringify({visual:released.visual,reducedRelease}));

 assert.deepEqual(await page.evaluate(()=>nikoQA.archive()),oldSave.records);
 assert.equal((await page.evaluate(()=>nikoQA.realm())).stock.iron,7);
 assert.equal(await page.evaluate(()=>nikoQA.save()),true);
 const savedPhase=await page.evaluate(k=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')).nikoSandbox.hideaway.released[k].roamMs,kind);
 assert.equal(savedPhase,habitat.phaseAfter);assert.ok(savedPhase>5000&&savedPhase<18000);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.nikoQA?.get().visit,{},{timeout:60000});
 const persistent=await page.evaluate(()=>nikoQA.custody());
 assert.ok(persistent.hidden&&!persistent.cargo&&persistent.released[kind].id===caught.cargo.id);
 assert.ok(Number.isFinite(persistent.released[kind].roamMs)&&persistent.released[kind].roamMs>=savedPhase&&persistent.released[kind].roamMs<Math.min(24000,savedPhase+6000),JSON.stringify({savedPhase,loadedPhase:persistent.released[kind].roamMs}));
 const arrived=await page.evaluate(()=>nikoQA.finishNiko());
 assert.ok(arrived.returned&&arrived.gate&&arrived.dry,JSON.stringify(arrived));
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
 assert.ok((await page.evaluate(()=>nikoQA.jarSaved())).small[kind]);
 assert.deepEqual(errors,[]);console.log('PASS lore, escorted arch, old project archive, independent wildlife round trip with reload, safe return and protected overflow',width,height,who,kind);await page.close();
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
