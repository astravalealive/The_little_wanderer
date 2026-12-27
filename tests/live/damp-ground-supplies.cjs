'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8780/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedDamp=structuredClone(state.pantryEcology||null);
 window.dampQA={
  read(){return {wood:state.wood,stored:state.woodStored,twigs:state.twigs,leaves:state.leaves,stone:state.stone,clock:state.pantryEcology?.dampClock||0,
   drops:state.fallen.map(o=>({id:o.id,kind:o.kind,x:o.x,y:o.y,since:o.dampSince??null,yield:fallenMaterialYield(o)})),
   jobs:state.teamOrders.map(j=>({ref:j.ref,actor:j.actor}))};},
  chop(strict=true){
   const points=objects.filter(o=>o.type==='tree'&&!state.removed.includes(o.id)&&!campsiteProtected(o)&&canPlaceScenery(o)&&
    campDistance(o.x,o.y)>400&&campDistance(o.x,o.y)<1200&&walkingLakeLevel(o.x,o.y)>=1&&!campDanger(o.x,o.y));
   let chosen;
   for(const o of points){
    if(strict&&(objects.some(q=>q.type==='mushroom'&&!state.removed.includes(q.id)&&dist(q,o)<145)||woodlandDetails.some(q=>['fungi','log'].includes(q.kind)&&dist(q,o)<145)))continue;
    const spots=Array.from({length:16},(_,i)=>({x:o.x+Math.cos(i*Math.PI/8)*90,y:o.y+Math.sin(i*Math.PI/8)*90}));
    const stand=spots.find(q=>autoStand(q.x,q.y)&&walkingLakeLevel(q.x,q.y)>=1&&!campDanger(q.x,q.y)&&
      objects.filter(t=>t.type==='tree'&&!campsiteProtected(t)&&!state.removed.includes(t.id)&&dist(t,q)<145).sort((u,v)=>dist(u,q)-dist(v,q))[0]===o);
    if(stand){chosen={o,stand};break;}
   }
   if(!chosen)return {missing:true};
   const {o,stand}=chosen,prior=new Set(state.fallen.map(d=>d.id));Object.assign(state,stand);state.tools.axe=1;state.equipped='axe';controlledSibling='haigen';cameraDetached=false;
   for(let i=0;i<3;i++)useTool();
   const newDrops=state.fallen.filter(d=>!prior.has(d.id));
   return {tree:o.id,removed:state.removed.includes(o.id),newDrops:newDrops.map(d=>({id:d.id,kind:d.kind,x:d.x,y:d.y,yield:fallenMaterialYield(d)})),read:this.read()};
  },
  init(){
   pageSuspended=true;state.autonomy=false;initFoodStore();state.campClearingDone=true;state.daytime=660*180+25;
   Object.assign(state,{wood:40,woodStored:30,woodStorageTier:1,twigs:20,leaves:15,stone:12,food:0,fish:0,rawMeat:0,berries:0,mushrooms:0,vegetables:0,eggs:0,fallen:[],teamOrders:[]});
   state.stoneDrops=[];teamSelection=null;state.pantryEcology=null;pantryLedger=null;syncPantryStock();
   Object.assign(state.weather,{mode:'clear',rain:0,wetness:0});return this.chop();
  },
  step(ms,wet){
   Object.assign(state.weather,wet?{mode:'rain',rain:1,wetness:1}:{mode:'clear',rain:0,wetness:0});
   for(let i=0;i<ms/100;i++)tickPantryEcology(100);
   return this.read();
  },
  markExpired(){
   const o=state.fallen.find(d=>d.kind==='leaves');if(!o)return false;
   teamSelection={kind:'fallen',id:o.id};return issueTeamOrder()&&state.teamOrders.some(j=>j.ref.id===o.id);
  },
  scan(){teamScanOrders();return this.read();},
  manual(){
   const o=state.fallen.find(d=>d.kind==='log');if(!o)return {missing:true};const before=state.wood;
   const spots=[{x:o.x,y:o.y},...Array.from({length:24},(_,i)=>({x:o.x+Math.cos(i*2.399)*20*(1+i%2),y:o.y+Math.sin(i*2.399)*20*(1+i%2)}))];
   const q=spots.find(q=>{if(!autoStand(q.x,q.y)||campDanger(q.x,q.y))return false;Object.assign(state,q);return closest()?.o===o;});
   if(!q)return {missing:true,drop:o};
   teamSelection={kind:'fallen',id:o.id};worldActionPrompt=null;drawTeamSelection();const label=worldActionPrompt?.text;teamSelection=null;
   const action=actionButtonState().verb,beforeFood=[state.berries,state.mushrooms];let actions=0;
   // Ordinary interact intentionally gathers nearby ripe berries first.
   // Let those real one-off actions finish, then collect this actual drop.
   while(state.fallen.includes(o)&&actions<8){interact();actions++;if($('overlay').classList.contains('open'))break;}
   return {label,action,actions,beforeFood,afterFood:[state.berries,state.mushrooms],modal:$('modalBody')?.innerText?.slice(0,200),before,after:state.wood,exists:state.fallen.includes(o),dry:autoStand(state.x,state.y),read:this.read()};
  },
  team(){
   const o=state.fallen.find(d=>d.kind==='log');if(!o)return {missing:true};const before=state.wood;
   const spots=Array.from({length:24},(_,i)=>({x:o.x+Math.cos(i*Math.PI/12)*155,y:o.y+Math.sin(i*Math.PI/12)*155}));
   const q=spots.find(q=>incaLand(q.x,q.y)&&!campDanger(q.x,q.y)&&[.2,.4,.6,.8].every(t=>incaLand(q.x+(o.x-q.x)*t,q.y+(o.y-q.y)*t)));
   if(!q)return {missing:true,drop:o};
   Object.assign(incaActor,q,{ready:true,room:null,activity:null,napping:false,nightRest:false,foodPause:0});
   Object.assign(incaMind().needs,{energy:95,hunger:95});controlledSibling='haigen';state.autonomy=false;teamSelection={kind:'fallen',id:o.id};
   const queued=issueTeamOrder(),job=state.teamOrders.find(j=>j.ref.id===o.id),worker=job?.actor;
   if(worker!=='inca')return {queued,worker,ready:job&&teamOrderReady('inca',job,o),read:this.read()};
   let walked=0,max=0,dry=true;
   for(let i=0;i<1000&&state.fallen.includes(o);i++){const a={x:incaActor.x,y:incaActor.y};time+=50;teamWalkOrder('inca',50);const d=dist(a,incaActor);walked+=d;max=Math.max(max,d);if(d>.01)dry&&=incaLand(incaActor.x,incaActor.y)&&!campDanger(incaActor.x,incaActor.y);}
   return {queued,worker,walked,max,dry,before,after:state.wood,exists:state.fallen.includes(o),read:this.read()};
  },
  saveProof(){save();return this.read()},
  loaded:()=>loadedDamp,freeze(){pageSuspended=true;state.autonomy=false;return this.read()}
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.dampQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const cut=await p.evaluate(()=>dampQA.init());console.log('CUT',width,JSON.stringify(cut));
 assert.ok(!cut.missing&&cut.removed);assert.deepEqual(cut.newDrops.map(d=>[d.kind,d.yield]),[['log',2],['log',2],['twig',2],['leaves',3]]);
 const legacy=await p.evaluate(()=>dampQA.step(10000,false));assert.equal(legacy.clock,0);assert.ok(legacy.drops.every(d=>d.since===0));
 const wet=await p.evaluate(()=>dampQA.step(180000,true));console.log('FIRST WET',width,JSON.stringify(wet));assert.deepEqual(wet.drops.map(d=>d.yield),[2,2,2,2]);
 const dry=await p.evaluate(()=>dampQA.step(240000,false));assert.equal(dry.clock,wet.clock);assert.deepEqual(dry.drops,wet.drops);
 const saved=await p.evaluate(()=>dampQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();
 const loaded=await p.evaluate(()=>({ledger:dampQA.loaded(),read:dampQA.freeze()}));assert.equal(loaded.ledger.dampClock,180000);assert.deepEqual(loaded.read.drops,saved.drops);
 assert.deepEqual([loaded.read.wood,loaded.read.stored,loaded.read.twigs,loaded.read.leaves,loaded.read.stone],[40,30,20,15,12]);
 // Allow the bounded 10-second sweep to process the threshold after reload.
 const second=await p.evaluate(()=>dampQA.step(190000,true));console.log('SECOND WET',width,JSON.stringify(second));assert.deepEqual(second.drops.map(d=>d.yield),[2,2,1,1]);
 assert.ok(await p.evaluate(()=>dampQA.markExpired()));
 const old=await p.evaluate(()=>{dampQA.step(360000,true);return dampQA.scan()});console.log('DAMP LOSS',width,JSON.stringify(old));assert.deepEqual(old.drops.map(d=>[d.kind,d.yield]),[['log',1],['log',1]]);assert.equal(old.jobs.length,0);
 assert.deepEqual([old.wood,old.stored,old.twigs,old.leaves,old.stone],[40,30,20,15,12]);
 const manual=await p.evaluate(()=>dampQA.manual());console.log('MANUAL',width,JSON.stringify(manual));assert.ok(!manual.missing&&manual.dry&&!manual.exists&&manual.after===manual.before+1);assert.match(manual.label,/1 damp wood/);
 const team=await p.evaluate(()=>dampQA.team());console.log('TEAM',width,JSON.stringify(team));assert.ok(team.queued&&team.worker==='inca'&&team.dry&&team.walked>30&&team.max<10&&!team.exists&&team.after===team.before+1);
 const fresh=await p.evaluate(()=>{const c=dampQA.chop(false);return {c,read:dampQA.step(10000,false)}});console.log('FRESH CUT',width,JSON.stringify(fresh));assert.ok(fresh.c.removed&&fresh.c.newDrops.length===4);assert.deepEqual(fresh.read.drops.map(d=>d.yield),[2,2,2,3]);assert.ok(fresh.read.drops.every(d=>d.since===fresh.read.clock));
 assert.deepEqual(errors,[]);await p.close();console.log('PASS',width,'actual axe drops, wet-only loss, legacy grace, reload, expired job cancellation, manual and actual NPC salvage, fresh later drops, stored resources preserved');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
