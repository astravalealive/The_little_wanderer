'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8789/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});try{
 for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),body=await response.text(),key=' window.__v127Bridge={';
  await r.fulfill({response,body:body.replace(key,`
   window.ragQA={
    stock(){return {fold:saltwickResidents.fold,stock:saltwickResidents.stock,marks:state.ragnhildDiaryMarks,book:residentBook.actors.ragnhild.diary};},
    work(who){
     state.autonomy=false;state.resting=false;controlledSibling=who;
     const start=Math.max(0,state.daytime);saltwickResidents.fold.wear=2;saltwickResidents.stock.fittings=6;
     for(let i=1;i<=240;i++){state.daytime=start+i;state.residentClock+=900;advanceSaltwickNetwork();}
     const home=saltwickStockhouse();Object.assign(nikoActor(who),{x:home.x,y:home.y+(who==='inca'?8:34),ready:true,room:null});return this.stock();
    },
    inside(){
     const sibling=controlledSibling==='inca';
     if(!(sibling?beginIncaVisit():beginStockhouseVisit(saltwickStockhouse())))throw Error('Home entry failed');
     const target=RAG_REMOTE_NOTE,a=sibling?incaVisit:stockhouseVisit;
     for(let i=0;i<120&&!ragnhildDiaryNear();i++){
      const n=Math.hypot(target.x-a.x,target.y-a.y);
      joy={x:(target.x-a.x)/n,y:(target.y-a.y)/n};if(sibling)tickIncaVisit(joy.x,joy.y,32);else tickStockhouseVisit(32);
     }
     joy={x:0,y:0};return ragnhildDiaryNear();
    },
    learned(who){return residentBook.actors[who].memory.find(e=>e.author==='ragnhild'&&e.via==='diary');},
    autonomousRead(){
     const home=amyHome();
     if(!home)throw Error('No Amy home');
     controlledSibling='haigen';state.daytime=60;state.residentClock+=30000;state.familyAmyMeet={haigen:true};
     // Wolf Fang is friendly. Stage a distinct wild visitor and put Amy
     // where she can really see it. The diary must not learn through a wall.
     const wolf={id:900003,type:'wolf',x:home.x+260,y:home.y};
     const observer=[110,78,54].flatMap(radius=>Array.from({length:16},(_,i)=>{
      const t=i*Math.PI/8,x=wolf.x-Math.cos(t)*radius,y=wolf.y-Math.sin(t)*radius;
      return {x,y,dir:trollFacing(wolf.x-x,wolf.y-y)};
     })).find(p=>amyCanStand(p.x,p.y)&&woodlandSightFrom(p,{day:195,night:113}).sees(wolf));
     if(!observer)throw Error('No dry, unobstructed position for Amy’s diary observation');
     Object.assign(amyActor,observer,{ready:true,room:null,wait:0});
     regionalWildlife.push(wolf);
     try{amyInspectWood(amyActor);}finally{regionalWildlife.pop();}
     if(!residentBook.actors.amy.memory.some(e=>e.tag==='wolfTrail'&&e.author==='amy'&&e.via==='firsthand'))throw Error('Amy did not observe the wild wolf');
     Object.assign(amyActor,home);
     state.residentClock+=1500;amyTrip.action=null;amyTrip.retry=state.residentClock+80000;
     tickAmy(50);
     Object.assign(state,{x:home.x-6,y:home.y,health:100,energy:95,hunger:95,resting:false,autonomy:true,playerInstruction:null});
     return {acted:maybeAutonomousDiary('haigen',state),entry:residentBook.actors.haigen.memory.find(x=>x.author==='amy'&&x.via==='diary'),opened:menuOpen()};
    },
    save
   }; `+key)});
 });
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.ragQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const s=await p.evaluate(w=>ragQA.work(w),who);
 assert.ok(s.fold.count>0&&s.book.some(e=>e.tag==='repairDone'),JSON.stringify(s));
 assert.equal(await p.evaluate(()=>ragQA.inside()),true);
 await p.getByRole('button',{name:'Read Ragnhild’s diary',exact:true}).tap();
 assert.match(await p.locator('#modalBody').innerText(),/finished a repair/i);
 const read=await p.evaluate(w=>ragQA.learned(w),who);assert.equal(read.author,'ragnhild');
 await p.locator('#closeBtn').tap();await p.evaluate(()=>ragQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();
 assert.deepEqual(await p.evaluate(w=>ragQA.learned(w),who),read);
 const peek=await p.evaluate(()=>ragQA.autonomousRead());
 assert.ok(peek.acted&&peek.entry&&!peek.opened,JSON.stringify(peek));assert.equal(peek.entry.tag,'wolfTrail');assert.deepEqual(errors,[]);
 console.log('PASS Ragnhild wrote from genuine ledger repair, reachable home diary, sibling memory, autonomous reading, and reload.',who);await p.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
