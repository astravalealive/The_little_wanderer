'use strict';
const assert=require('node:assert/strict'),pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const baseline=process.env.PROVENANCE_BASELINE==='1';
const hook=`
let chosen=null;
window.harvestQA={
 prep(){
  pageSuspended=true;close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.daytime=47;state.resting=false;state.playerInstruction=null;state.campClearingDone=true;state.campTier=2;state.gardenTier=0;state.coopTier=0;state.teamOrders=[];teamSelection=null;
  Object.assign(state,{food:0,fish:0,rawMeat:0,hunger:90,health:100,energy:96,berries:0,divineGoals:{}});
  state.fieldKnowledge={haigen:[],inca:[]};autoIgnore.clear();autoDestination=null;autoPause=0;autoRouteRetryAt=0;autoResetNav();
  incaActor.ready=false;amyActor.ready=false;siblingTalk=null;siblingExpedition=null;haigenLeisure=null;incaLeisure=null;
 },
 read(){const q=chosen;return {chosen:q?.o?.id??q?.o?.seed,point:q?{x:q.o.x,y:q.o.y}:null,berries:state.berries,mushrooms:state.mushrooms,medicinal:state.medicinalMushrooms,flowerFinds:state.flowerFinds,herbs:{...state.herbs},field:structuredClone(fieldBook('haigen')),inca:structuredClone(fieldBook('inca')),practical:typeof siblingPracticalSkills==='function'?[siblingPracticalSkills('haigen'),siblingPracticalSkills('inca')]:null,player:{x:state.x,y:state.y},orders:state.teamOrders.map(j=>[j.ref.kind,j.ref.id,j.actor]),selected:teamSelection?.id??null,
 forageStamps:Object.fromEntries(Object.entries(state.harvestedAt).filter(([key])=>key.startsWith('fungi:')||objects.some(o=>String(o.id)===key&&['bush','mushroom','flower'].includes(o.type))||worldEditorData.placed.some(o=>String(o.id)===key&&['bush','mushroom','flower'].includes(o.type)))),
 stamp:q?state.harvestedAt[q.kind==='fungi'?'fungi:'+q.o.seed:q.o.id]||0:0};},
 repeatExact(){const q=chosen,before=this.read(),ran=q.kind==='bush'?pickBerries(q.o):pickWoodlandFungi(q.o);return {ran,before,after:this.read()};},
 manual(kind){
  this.prep();
  const all=objects.concat(worldEditorData.placed).filter(o=>!worldEditorHidden.has(o.id)&&(o.type==='mushroom'||o.type==='bush')&&canPlaceScenery(o)&&!campsiteProtected(o)&&!state.removed.includes(o.id));
  const fungi=woodlandDetails.filter(o=>o.kind==='fungi'&&woodlandFungiReady(o)&&!campsiteProtected(o));
  const candidates=kind==='fungi'?fungi.filter(o=>canPlaceScenery(o)&&walkingLakeLevel(o.x,o.y)>=1):all.filter(o=>o.type===kind&&berryReady(o));
  let t=null;
  for(const o of candidates){
   if(dist(o,cottage)<530||dist(o,cottage)>1500||landingClear(o)||campDanger(o.x,o.y))continue;
   for(let k=0;k<16;k++){const q={x:o.x+59*Math.cos(k*Math.PI/8),y:o.y+59*Math.sin(k*Math.PI/8)};
    if(!autoStand(q.x,q.y)||campDanger(q.x,q.y)||dist(q,ruins)<200||dist(q,artCart)<200||dist(q,wanderer)<200)continue;
    if(woodlandDetails.some(v=>looseWoodReady(v)&&dist(v,q)<95)||state.stoneDrops.some(v=>dist(v,q)<99)||state.meatDrops.some(v=>dist(v,q)<95))continue;
    const closest=all.concat(fungi).filter(v=>dist(v,q)<94).sort((a,b)=>dist(a,q)-dist(b,q))[0];
    if(closest===o){t={o,q,kind};break;}
   }if(t)break;
  }
  if(!t)throw Error('No real exposed manual '+kind+' source');
  chosen=t;Object.assign(state,t.q);cam.x=state.x;cam.y=state.y;cameraDetached=true;cameraReleaseAt=Infinity;cameraLastPanAt=performance.now();draw();return this.read();
 },
 mark(){
  this.prep();state.autonomy=true;
  let t=null;
  for(const o of objects.filter(o=>o.type==='flower'&&teamCollectible({kind:'flower',id:o.id})&&dist(o,cottage)>420&&dist(o,cottage)<1200&&!campDanger(o.x,o.y))){
   for(let i=0;i<12;i++){const q={x:o.x+135*Math.cos(i*Math.PI/6),y:o.y+135*Math.sin(i*Math.PI/6)};
    if(!autoStand(q.x,q.y)||campDanger(q.x,q.y)||!siblingSenseLine(q,o)||dist(o,artCart)<160)continue;
    Object.assign(state,q);teamTapSelect(o.x,o.y-7);if(teamSelection?.id!==o.id){teamSelection=null;continue;}teamSelection=null;t={o,q,kind:'flower'};break;
   }if(t)break;
  }
  if(!t)throw Error('No real marked flower');
  chosen=t;Object.assign(state,t.q);cam.x=t.o.x;cam.y=t.o.y-38;cameraDetached=true;cameraReleaseAt=Infinity;cameraLastPanAt=performance.now();cameraZoom=.86;draw();
  const r=gameCanvas.getBoundingClientRect(),z=worldZoom(),at={x:r.left+(W/2+(t.o.x-cam.x)*z)*r.width/W,y:r.top+(H/2+(t.o.y-7-cam.y)*z)*r.height/H};
  return {before:this.read(),at,flower:flowerKind(t.o).name};
 },
 stepMarked(){let walked=0,dry=true,ticks=0;for(let i=0;i<240&&state.teamOrders.length;i++){const a={x:state.x,y:state.y};teamWalkOrder('haigen',50);walked+=dist(a,state);dry&&=autoStand(state.x,state.y);ticks++;}return {walked,dry,ticks,...this.read()};},
 directed(){
  this.prep();state.autonomy=true;let pair=null;
  const safe=o=>o.type==='bush'&&haigenForageValid(o);
  for(const hidden of objects.filter(o=>safe(o)&&dist(o,cottage)>480&&dist(o,cottage)<1000)){
   for(let k=0;k<16;k++){const q={x:hidden.x+110*Math.cos(k*Math.PI/8),y:hidden.y+110*Math.sin(k*Math.PI/8)};
    if(!autoStand(q.x,q.y)||campDanger(q.x,q.y)||!siblingSenseLine(q,hidden))continue;
    Object.assign(state,q);
    const raw=objects.filter(o=>o.type==='bush'&&!state.removed.includes(o.id)&&berryReady(o)&&!inPond(o.x,o.y,40)).sort((a,b)=>dist(state,a)-dist(state,b));
    if(raw[0]!==hidden||haigenForageTarget('bush')!==hidden)continue;
    worldEditorHidden.add(hidden.id);const real=haigenForageTarget('bush');
    if(!real||dist(q,real)<80||dist(q,real)>250||!siblingSenseLine(q,real)){worldEditorHidden.delete(hidden.id);continue;}
    pair={hidden,real,q};break;
   }if(pair)break;
  }
  if(!pair)throw Error('No real hidden directed pair');
  Object.assign(state,pair.q);chosen={o:pair.real,kind:'bush'};autoDestination=null;autoPause=0;autoRouteRetryAt=0;autoResetNav();
  state.playerInstruction={type:'food',resource:'berries',label:'Find food and have a snack',quantity:6,start:0};state.hunger=95;state.berries=0;
  let walked=0,dry=true,ticks=0;
  for(let i=0;i<240&&state.berries===0;i++){const a={x:state.x,y:state.y};instructionTick(50);walked+=dist(a,state);dry&&=autoStand(state.x,state.y);ticks++;}
  return {hidden:pair.hidden.id,hiddenStamp:state.harvestedAt[pair.hidden.id]||0,real:pair.real.id,walked,dry,ticks,...this.read()};
 },
 save(){state.autonomy=false;state.playerInstruction=null;save();return this.read();}
};
`;
(async()=>{const wk=process.env.PROVENANCE_WEBKIT==='1';const b=await (wk?pw.webkit:pw.chromium).launch(wk?{headless:true}:{headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.PROVENANCE_WIDTH||w===+process.env.PROVENANCE_WIDTH)){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route(/\/haigen-engine-v588\.js\?/,async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);const startup=' // Assess the Vale before any startup migration or autosave';assert.equal(s.split(startup).length,2);await r.fulfill({response,body:s.replace(startup,' window.__qaPracticalAtLoad=structuredClone(state.siblingPracticalSkills??null);\n'+startup).replace(mark,hook+mark)});});
 const load=async(reload=false)=>{const version=p.waitForResponse(r=>r.url().includes('/haigen-version.json?t=')&&r.ok(),{timeout:30000});await (reload?p.reload({waitUntil:'domcontentloaded'}):p.goto(url.href,{waitUntil:'domcontentloaded'}));await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.harvestQA,null,{timeout:120000});assert.equal(await(await version).finished(),null);};
 await load();
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,null,{timeout:65000});
 const fact=(out,kind)=>out.field.filter(e=>e.kind===kind&&e.x===out.point.x&&e.y===out.point.y&&e.source==='experience');
 for(const kind of ['bush','fungi']){
  const before=await p.evaluate(k=>harvestQA.manual(k),kind);
  await p.locator('#interactBtn').tap();const after=await p.evaluate(()=>harvestQA.read());console.log('MANUAL',width,kind,JSON.stringify({before,after}));
  assert.ok(after.stamp>before.stamp);const f=kind==='bush'?'berries':'mushrooms';
  assert.equal(fact(after,f).length,baseline?0:1);assert.deepEqual(after.inca,[]);if(!baseline){assert.equal(after.practical[0].foraging,before.practical[0].foraging+1);assert.deepEqual(after.practical[1],before.practical[1]);}
  if(kind==='bush')assert.equal(after.berries,before.berries+3);else assert.ok(after.mushrooms===before.mushrooms+2||after.medicinal===before.medicinal+1);
  await p.locator('#interactBtn').tap();const second=await p.evaluate(()=>harvestQA.read());assert.equal(second.stamp,after.stamp);assert.equal(fact(second,f).length,baseline?0:1);if(!baseline){
   // A new touch may legitimately select a different nearby ripe source.
   const changed=Object.entries(second.forageStamps).filter(([key,stamp])=>stamp!==after.forageStamps[key]);
   assert.equal(second.practical[0].foraging,after.practical[0].foraging+changed.length,'only unique real harvests can earn experience');assert.deepEqual(second.practical[1],after.practical[1]);
   const replay=await p.evaluate(()=>harvestQA.repeatExact());assert.equal(replay.ran,false,'the exact depleted source is rejected');assert.deepEqual(replay.after.practical,replay.before.practical);assert.equal(replay.after.stamp,replay.before.stamp);
   console.log('REPLAY',width,kind,JSON.stringify({changed,actual:second.practical[0].foraging,exactRejected:!replay.ran}));
  }
 }
 const mark=await p.evaluate(()=>harvestQA.mark());assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,mark.at),'game');
 await p.touchscreen.tap(mark.at.x,mark.at.y);assert.equal((await p.evaluate(()=>harvestQA.read())).selected,mark.before.chosen);
 await p.locator('#interactBtn').tap();const assigned=await p.evaluate(()=>harvestQA.read());assert.deepEqual(assigned.orders,[['flower',mark.before.chosen,'haigen']]);
 const done=await p.evaluate(()=>harvestQA.stepMarked());console.log('MARK',width,JSON.stringify(done));assert.equal(done.orders.length,0);assert.ok(done.walked>40);assert.equal(done.dry,true);assert.equal(done.herbs[mark.flower],(mark.before.herbs[mark.flower]||0)+1);assert.equal(fact(done,'flowers').length,baseline?0:1);assert.deepEqual(done.inca,[]);if(!baseline){assert.deepEqual(assigned.practical,mark.before.practical,'assignment alone cannot earn experience');assert.equal(done.practical[0].foraging,mark.before.practical[0].foraging+1);assert.deepEqual(done.practical[1],mark.before.practical[1]);}
 const directed=await p.evaluate(()=>harvestQA.directed());console.log('DIRECTED',width,JSON.stringify(directed));assert.equal(directed.berries,3);assert.ok(directed.walked>15);assert.equal(directed.dry,true);if(baseline)assert.ok(directed.hiddenStamp>0);else{assert.equal(directed.hiddenStamp,0);assert.ok(directed.stamp>0);assert.equal(fact(directed,'berries').length,1);assert.equal(directed.practical[0].foraging,done.practical[0].foraging+1);assert.deepEqual(directed.practical[1],done.practical[1]);}
 if(!baseline){const final=await p.evaluate(()=>harvestQA.save());await load(true);const restored=await p.evaluate(()=>harvestQA.read());assert.deepEqual([restored.berries,restored.field],[final.berries,final.field]);const startupPractical=await p.evaluate(()=>window.__qaPracticalAtLoad);assert.deepEqual([startupPractical.haigen,startupPractical.inca],final.practical,'actual restored ledger before the first simulated frame');assert.deepEqual(restored.practical[0],final.practical[0]);for(const k of Object.keys(final.practical[1]))assert.ok(restored.practical[1][k]>=final.practical[1][k],'legitimate NPC work may resume after reload');assert.equal(restored.inca.some(e=>e.kind==='berries'&&e.x===final.point.x&&e.y===final.point.y),false);console.log('RESTORED',width,JSON.stringify({berries:restored.berries,field:restored.field}));}
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
