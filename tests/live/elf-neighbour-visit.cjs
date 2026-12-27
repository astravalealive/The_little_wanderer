'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8767/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedElfVisit=structuredClone(state.elfIntercampVisit||null);
 window.elfVisitQA={
  scout:elfResidents[0],
  read(){const e=this.scout,v=state.elfIntercampVisit||null;return {x:e.x,y:e.y,room:e.room,activity:e.activity,reason:e.reason,worked:e.worked,satchel:e.satchel,visit:v,ledger:state.elfStumpLedger,needs:residentBook.actors['elf-male'].needs,memory:residentBook.actors['elf-male'].memory,bram:residentBook.actors['troll-bram'].memory,trust:[residentBook.actors['elf-male'].relationships['troll-bram'],residentBook.actors['troll-bram'].relationships['elf-male']],safe:e.room!=='woods'||elfVisitStand(e.x,e.y)};},
  setup(day=520,reset=true){
   pageSuspended=true;state.autonomy=false;state.daytime=day*180+10;state.weather.rain=0;controlledSibling='haigen';
   if(reset)state.elfIntercampVisit=null;state.elfStumpLedger={day,bundles:{female:1,elder:1,blonde:1}};
   const e=this.scout;const q={x:3993,y:2012};if(!elfVisitStand(q.x,q.y))return {blocked:true};
   Object.assign(e,q,{room:'woods',activity:'heading out',outingDay:day,wait:0,goal:null,route:null,routeAge:0,workIndex:0,returnIndex:0,blockedUntil:{},worked:0,checked:[],satchel:0,clueMaterials:0,chatFor:0,clueMiss:0,failed:0,lastHeard:null});
   const m=residentBook.actors['elf-male'];Object.assign(m.needs,{food:98,energy:98,health:98,knowledge:20,company:48});m.memory=[];m.relationships={};
   return this.read();
  },
  peer(present){
   const t=caveTrolls.find(q=>q.sprite===2);const site=elfVisitSite();
   if(!present){for(const q of caveTrolls)q.room=q.homeVault?'vault':'home';return true;}
   const q=[{x:site.x+62,y:site.y},{x:site.x-62,y:site.y},{x:site.x,y:site.y+62}].find(q=>elfVisitStand(q.x,q.y)&&[.2,.4,.6,.8].every(f=>elfVisitStand(site.x+(q.x-site.x)*f,site.y+(q.y-site.y)*f)));
   if(!q)return false;
   Object.assign(t,q,{room:'woods',walking:false,goal:null,frogMeal:false,wait:0});
   const b=residentBook.actors['troll-bram'];b.memory=[];b.relationships={};
   trollOutcome(t,'scout','observed','troll-trail',q,'dryPath');return true;
  },
  walk(max,until){
   let total=0,maxStep=0,dry=true;const e=this.scout;
   for(let i=0;i<max;i++){
    if(until())break;
    const prev={x:e.x,y:e.y,room:e.room};state.residentClock+=50;time+=50;state.daytime+=50*.00015;
    updateElves(50);
    if(prev.room==='woods'&&e.room==='woods'){const d=dist(prev,e);total+=d;maxStep=Math.max(maxStep,d);dry&&=elfVisitStand(e.x,e.y);}
   }return {total,maxStep,dry,read:this.read()};
  },
  advanceToStart(){return this.walk(1800,()=>this.scout.visit?.stage==='out');},
  goHalf(){const e=this.scout,start={x:e.x,y:e.y};return this.walk(1400,()=>dist(e,start)>600);},
  complete(){return this.walk(4000,()=>state.elfIntercampVisit?.stage==='done');},
  loaded:()=>loadedElfVisit,saveProof(){save();return this.read()},
  freeze(){pageSuspended=true;state.autonomy=false;return this.read();}
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.elfVisitQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const start=await p.evaluate(()=>elfVisitQA.setup());assert.ok(!start.blocked);
 assert.equal(start.satchel,0);
 const depart=await p.evaluate(()=>elfVisitQA.advanceToStart());console.log('DEPART',width,JSON.stringify(depart));assert.ok(depart.read.visit?.stage==='out'&&depart.read.worked>=2&&depart.read.satchel>0&&depart.dry&&depart.total>10);
 const midway=await p.evaluate(()=>{const a=elfVisitQA.goHalf();elfVisitQA.saveProof();return a});console.log('MIDWAY',width,JSON.stringify(midway));assert.ok(midway.total>600&&midway.dry&&midway.maxStep<=4&&midway.read.visit.stage==='out');
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const after=await p.evaluate(()=>({loaded:elfVisitQA.loaded(),read:elfVisitQA.freeze(),peer:elfVisitQA.peer(true)}));console.log('RELOAD',width,JSON.stringify(after));
 assert.ok(after.loaded?.stage==='out'&&after.peer);
 const done=await p.evaluate(()=>elfVisitQA.complete());console.log('COMPLETE',width,JSON.stringify(done));assert.ok(done.dry&&done.maxStep<=4&&done.total>1200);
 assert.equal(done.read.visit.stage,'done');assert.equal(done.read.room,'stump');assert.equal(done.read.ledger.bundles.male,depart.read.satchel);
 assert.ok(done.read.bram.some(v=>v.author==='elf-male'&&v.source==='elf-male'&&v.via==='conversation'));
 assert.ok(done.read.memory.some(v=>v.author==='troll-bram'&&v.via==='conversation'));
 assert.ok(done.read.trust.every(v=>v>50));assert.deepEqual(errors,[]);
 const absent=await p.evaluate(()=>{elfVisitQA.setup(522,false);elfVisitQA.peer(false);const start=elfVisitQA.advanceToStart();const end=elfVisitQA.complete();return {start,end};});
 console.log('ABSENT',width,JSON.stringify(absent));
 assert.ok(absent.start.read.visit.stage==='out'&&absent.end.read.visit.stage==='done'&&absent.end.dry&&absent.end.total>2200);
 assert.equal(absent.end.read.room,'stump');assert.equal(absent.end.read.ledger.bundles.male,absent.start.read.satchel);
 assert.ok(absent.end.read.memory.every(v=>v.via!=='conversation'));assert.equal(absent.end.read.trust[0]??null,null);assert.equal(absent.end.read.trust[1],absent.start.read.trust[1]);
 assert.deepEqual(errors,[]);
 await p.close();
 console.log('PASS',width,'actual gather, depart, save/reload, local knowledge/return');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
