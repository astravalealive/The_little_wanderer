'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedCell={cell:structuredClone(ironsideCell),mind:structuredClone(residentBook.actors.ironside),clue:structuredClone(state.ironsideTrailClue),ledger:structuredClone(state.frostholdLedgerSeen)};
 window.ironsideQA={
  m:residentBook.actors.ironside,
  setup(needs={},cell={}){
   pageSuspended=true;state.autonomy=false;controlledSibling='haigen';state.daytime=448*180+54;frostholdRoom=null;
   Object.assign(ironsideCell,{x:178,y:290,rationDay:-1,inspected:false,patched:false,heard:null,investigatedAt:null,heardBands:[],...cell});
   Object.assign(this.m.needs,{food:90,energy:90,health:96,knowledge:60,company:35,...needs});
   Object.assign(this.m,{decision:null,decisionAt:null,lastAction:null,lastOutcome:null,lastOutcomeAt:null,lastTarget:null});
   prisonTask=null;prisonBudget=0;prisonFootstepAt=0;prisonListenAt=0;
  },
  tick(){state.residentClock+=50;tickIronside(50);},
  walk(n,stop){let d=0,inside=true,hidden=true,old={x:ironsideCell.x,y:ironsideCell.y};for(let i=0;i<n;i++){this.tick();d+=dist(old,ironsideCell);old={x:ironsideCell.x,y:ironsideCell.y};inside&&=old.x>=170&&old.x<=197&&old.y>=146&&old.y<=312;hidden&&=!ironsideActor.ready;if(stop())break;}return {d,inside,hidden};},
  work(){this.setup();const before=this.m.needs.knowledge,lonely=this.m.needs.company;const walk=this.walk(1000,()=>ironsideCell.inspected&&ironsideCell.patched);return {...walk,inspected:ironsideCell.inspected,patched:ironsideCell.patched,before,after:this.m.needs.knowledge,lonely,company:this.m.needs.company};},
  ration(){this.setup({food:15},{inspected:true,patched:true});const day=Math.floor(state.daytime/180);const first=this.walk(500,()=>ironsideCell.rationDay===day),gain=this.m.needs.food;Object.assign(this.m.needs,{food:10});this.walk(800,()=>false);const sameDay=this.m.needs.food;state.daytime+=180;const next=this.walk(500,()=>ironsideCell.rationDay===day+1);return {first,gain,sameDay,next,after:this.m.needs.food,day:ironsideCell.rationDay};},
  rest(){this.setup({energy:15},{inspected:true,patched:true,x:191,y:152});const first=this.walk(800,()=>this.m.lastAction==='rest'&&this.m.lastOutcome==='done');return {...first,energy:this.m.needs.energy,at:{x:ironsideCell.x,y:ironsideCell.y}};},
  hearing(){
   this.setup({knowledge:20},{inspected:true,patched:true,x:180,y:280});
   state.residentClock+=20000;frostholdRoom={id:'cells',x:217,y:260};soundMode=0;
   residentSenses.emit({kind:'footsteps',actor:'haigen',space:'midgard',x:180,y:280,now:state.residentClock});this.tick();const cross=!ironsideCell.heard;
   // Actual input moves the sibling in the aisle; no synthetic cell sound.
   const before={x:frostholdRoom.x,y:frostholdRoom.y};keys.ArrowDown=true;updateFrostholdRoom(50);delete keys.ArrowDown;
   const step=dist(before,frostholdRoom);this.walk(12,()=>!!ironsideCell.heard);const heard=structuredClone(ironsideCell.heard);
   const walk=this.walk(700,()=>ironsideCell.investigatedAt!==null);
   const initial={investigatedAt:ironsideCell.investigatedAt,knowledge:this.m.needs.knowledge,last:this.m.lastTarget};
   const bands=ironsideCell.heardBands.length;
   // A repeat in the same direction band may be investigated, but is not new knowledge.
   state.residentClock+=20000;Object.assign(ironsideCell,{x:180,y:280});prisonTask=null;
   Object.assign(this.m,{decision:null,decisionAt:null});Object.assign(frostholdRoom,{x:217,y:260});this.tick();keys.ArrowDown=true;updateFrostholdRoom(50);delete keys.ArrowDown;
   this.walk(700,()=>ironsideCell.investigatedAt>initial.investigatedAt);
   const repeatProof={heard:structuredClone(ironsideCell.heard),bands:[...ironsideCell.heardBands],knowledge:this.m.needs.knowledge,investigatedAt:ironsideCell.investigatedAt};
   const repeated=ironsideCell.investigatedAt>initial.investigatedAt&&ironsideCell.heardBands.length===bands&&this.m.needs.knowledge<=initial.knowledge;
   // A blocked keypress must not become a physical contact.
   state.residentClock+=20000;Object.assign(frostholdRoom,{x:32,y:160});
   keys.ArrowLeft=true;updateFrostholdRoom(50);delete keys.ArrowLeft;
   const blocked=!residentSenses.hear({listener:'qa-listener',space:'frosthold-cells',x:32,y:160,now:state.residentClock}).length;
   return {cross,step,heard,walk,...initial,privateFacts:this.m.memory.length,repeated,repeatProof,blocked,muted:soundMode===0};
  },
  artReady:()=>!!ironsideFrames.idle.down,
  gate(){
   frostholdRoom={id:'cells',x:240,y:340};const old=ctx.translate,oldImage=ctx.drawImage;let seen=0,painted=0;ctx.drawImage=function(img,...args){if(img===ironsideFrames.idle.down?.c)painted++;return oldImage.call(this,img,...args);};ctx.translate=function(x,y){if(x===ironsideCell.x&&y===ironsideCell.y)seen++;return old.call(this,x,y);};
   try{state.ironsideTrailClue={haigen:false,inca:false};state.frostholdLedgerSeen={haigen:false,inca:false};drawPrivateCellResident();const none=seen;
    state.frostholdLedgerSeen.haigen=true;drawPrivateCellResident();const ledgerOnly=seen;state.frostholdLedgerSeen.haigen=false;
    state.ironsideTrailClue.haigen=true;drawPrivateCellResident();const clueOnly=seen;
    state.frostholdLedgerSeen.haigen=true;drawPrivateCellResident();const both=seen;
    controlledSibling='inca';drawPrivateCellResident();const sibling=seen;
    controlledSibling='haigen';return {none,ledgerOnly,clueOnly,both,sibling,painted};
   }finally{ctx.translate=old;ctx.drawImage=oldImage;}
  },
  screen(){drawFrostholdRoom();},
  saveProof(){pageSuspended=true;frostholdRoom=null;if(!writeGameSave(true))throw Error('save');return {cell:structuredClone(ironsideCell),mind:structuredClone(this.m),clue:structuredClone(state.ironsideTrailClue),ledger:structuredClone(state.frostholdLedgerSeen)};},
  loaded:()=>loadedCell
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.ironsideQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();await p.waitForFunction(()=>ironsideQA.artReady(),null,{timeout:65000});
 const r=await p.evaluate(()=>{const q=ironsideQA;return {work:q.work(),ration:q.ration(),rest:q.rest(),hearing:q.hearing(),gate:q.gate()};});
 console.log('PROOF',width,height,JSON.stringify(r));
 assert.ok(r.work.inspected&&r.work.patched&&r.work.d>100&&r.work.inside&&r.work.hidden&&r.work.after>r.work.before&&r.work.company<r.work.lonely);
 assert.ok(r.ration.first.inside&&r.ration.first.hidden&&r.ration.gain>40&&r.ration.sameDay<=10&&r.ration.next.inside&&r.ration.after>40&&r.ration.day===449);
 assert.ok(r.rest.d>100&&r.rest.inside&&r.rest.hidden&&r.rest.energy>48&&Math.hypot(r.rest.at.x-178,r.rest.at.y-290)<2);
 assert.ok(r.hearing.cross&&r.hearing.step>0&&r.hearing.heard?.muffled&&r.hearing.walk.d>5&&r.hearing.walk.inside&&r.hearing.walk.hidden&&r.hearing.investigatedAt!==null&&r.hearing.privateFacts===0&&r.hearing.knowledge>20&&r.hearing.last==='cell-noise'&&r.hearing.repeated&&r.hearing.blocked&&r.hearing.muted);
 assert.deepEqual(r.gate,{none:0,ledgerOnly:0,clueOnly:0,both:1,sibling:1,painted:1});
 if(process.env.PRISON_SCREENSHOT_DIR){await p.evaluate(()=>ironsideQA.screen());await p.screenshot({path:process.env.PRISON_SCREENSHOT_DIR+'/private-cell-'+width+'.png'});}
 const saved=await p.evaluate(()=>ironsideQA.saveProof());await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>ironsideQA.loaded());const stable=({decision,decisionAt,...a})=>a;assert.deepEqual(stable(loaded.mind),stable(saved.mind));assert.deepEqual(loaded.cell,saved.cell);assert.deepEqual(loaded.clue,saved.clue);assert.deepEqual(loaded.ledger,saved.ledger);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'private cell background work, finite ration, rest, actual muted steps and story gate');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
