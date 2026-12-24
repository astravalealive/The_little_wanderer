'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8825/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedAmy={mind:structuredClone(residentBook.actors.amy),lodging:structuredClone(state.amyLodging)};
 window.amyMindQA={
  m:residentBook.actors.amy,
  setup(pos,needs={}){
   pageSuspended=true;state.autonomy=false;state.daytime=448*180+54;state.weather.rain=0;controlledSibling='haigen';
   state.familyAmyMeet={haigen:true,inca:true};Object.assign(state,{x:amyHome().x-450,y:amyHome().y+380,resting:false});
   Object.assign(amyActor,pos,{ready:true,room:null,wait:0,moving:false});
   state.amyLodging.position={x:pos.x,y:pos.y};
   Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,completes:0,holdUntil:0,greetAfter:state.residentClock+999999,observeAt:0,scoutAfter:0});
   Object.assign(amyMindRun,{probe:0,shareAfter:state.residentClock+999999,companyProbe:0,noise:null,voice:null});
   Object.assign(this.m.needs,{food:90,energy:90,health:96,knowledge:90,company:90,...needs});
  },
  tick(){time+=50;state.residentClock+=50;tickAmy(50);},
  walk(n,stop){let d=0,dry=true,old={x:amyActor.x,y:amyActor.y};for(let i=0;i<n;i++){this.tick();d+=dist(old,amyActor);old={x:amyActor.x,y:amyActor.y};dry&&=amyCanStand(old.x,old.y);if(stop())break;}return {d,dry};},
  hearing(){
   const home=amyHome(),spots=[home,...Array.from({length:24},(_,i)=>({x:home.x+180*Math.cos(i*Math.PI/12),y:home.y+180*Math.sin(i*Math.PI/12)}))];
   let at=null,source=null;
   for(const q of spots){if(!amyCanStand(q.x,q.y)||campDanger(q.x,q.y))continue;
    for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100],[70,70],[-70,-70]]){
     const t={x:q.x+dx,y:q.y+dy};if(!autoStand(t.x,t.y)||!grandMindClear(q,t))continue;
     const theta=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4;
     const x=elfInvestigate({x:Math.round((q.x+Math.cos(theta)*115)/32)*32,y:Math.round((q.y+Math.sin(theta)*115)/32)*32});
     if(x&&amyCanStand(x.x,x.y)&&amyDryLine(q,x)&&dist(q,x)>26&&!campDanger(x.x,x.y)){at=q;source=t;break;}
    }if(at)break;
   }
   if(!at)return {missing:true};
   this.setup(at,{knowledge:20});this.m.memory=[];state.amyLodging.berries=0;
   soundMode=0;const clock=state.residentClock,event=residentSound('calling','haigen',source);
   this.tick();const kind=amyTrip.action,goal=amyTrip.goal;
   const walk=this.walk(1000,()=>this.m.memory.some(e=>e.tag==='dryPath'&&e.at>=clock));
   return {...walk,event,kind,goal:goal&&{x:goal.x,y:goal.y,noise:goal.noise},heard:this.m.memory.find(e=>e.tag==='heardNoise'&&e.at>=clock),reached:this.m.memory.find(e=>e.tag==='dryPath'&&e.at>=clock),wolf:this.m.memory.some(e=>e.tag==='wolfTrail'&&e.at>=clock),soundMode};
  },
  company(){
   const home=amyHome(),spots=[home,...Array.from({length:24},(_,i)=>({x:home.x+180*Math.cos(i*Math.PI/12),y:home.y+180*Math.sin(i*Math.PI/12)}))];
   let at=null,peer=null;
   for(const q of spots){if(!amyCanStand(q.x,q.y)||campDanger(q.x,q.y))continue;
    for(const [dx,dy] of [[145,0],[-145,0],[0,145],[0,-145],[110,110],[-110,-110]]){
     const t={x:q.x+dx,y:q.y+dy};if(!amyCanStand(t.x,t.y)||campDanger(t.x,t.y)||!grandMindClear(q,t))continue;
     const d=dist(q,t),g={x:t.x+(q.x-t.x)*54/d,y:t.y+(q.y-t.y)*54/d};if(amyCanStand(g.x,g.y)&&amyDryLine(q,g)&&!campDanger(g.x,g.y)){at=q;peer=t;break;}
    }if(at)break;
   }
   if(!at)return {missing:true};
   this.setup(at,{company:22});state.amyLodging.berries=0;
   Object.assign(wanderer,peer,{ready:true,action:'idle'});
   const prior=this.m.needs.company,clock=state.residentClock;
   // The chosen person is a real nearby adult. Other existing residents may
   // be chosen instead if closer; inspect the actual decision.
   this.tick();const kind=amyTrip.action,chosen=amyTrip.goal?.peer;
   const walk=this.walk(1000,()=>this.m.needs.company>=prior+6);
   return {...walk,prior,after:this.m.needs.company,kind,chosen,voice:amyMindRun.voice,record:this.m.lastAction,at:state.residentClock-clock};
  },
  exchange(){
   const at={x:amyActor.x,y:amyActor.y};this.setup(at);
   const peer=[[30,0],[-30,0],[0,30],[0,-30]].map(([x,y])=>({x:at.x+x,y:at.y+y})).find(q=>amyCanStand(q.x,q.y)&&grandMindClear(at,q)&&!campDanger(q.x,q.y));
   if(!peer)return {missing:true};
   Object.assign(wanderer,peer,{ready:true,action:'idle'});
   const remote={x:wanderer.x+700,y:wanderer.y};const old={x:wanderer.x,y:wanderer.y};
   Object.assign(wanderer,remote);const blocked=!amyMindExchange(amyActor,{id:'wanderer',a:wanderer});Object.assign(wanderer,old);
   const shared=amyMindExchange(amyActor,{id:'wanderer',a:wanderer}),fact=residentBook.actors.wanderer.memory.find(e=>e.author==='amy'&&e.source==='amy'&&e.via==='conversation');
   return {shared,blocked,fact,trust:residentBook.actors.wanderer.relationships.amy};
  },
  fox(){
   const at={x:amyActor.x,y:amyActor.y};this.setup(at,{company:25});const f=companions[1],old={x:f.x,y:f.y};
   Object.assign(f,{x:at.x+12,y:at.y+12});for(let i=0;i<20;i++){state.residentClock+=50;residentAI.advance(residentBook,'amy',50);amyMindPerceive(amyActor,50,state.residentClock);}
   const near=this.m.needs.company;Object.assign(f,{x:at.x+600,y:at.y});for(let i=0;i<20;i++){state.residentClock+=50;residentAI.advance(residentBook,'amy',50);amyMindPerceive(amyActor,50,state.residentClock);}
   const far=this.m.needs.company;Object.assign(f,old);return {near,far};
  },
  saveProof(){pageSuspended=true;if(!writeGameSave(true))throw Error('save');return {mind:structuredClone(this.m),lodging:structuredClone(state.amyLodging)}},loaded:()=>loadedAmy
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.amyMindQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>{const q=amyMindQA;return {hearing:q.hearing(),company:q.company(),exchange:q.exchange(),fox:q.fox(),saved:q.saveProof()};});
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 assert.ok(r.hearing.event&&r.hearing.kind==='scout'&&r.hearing.goal?.noise&&r.hearing.heard?.via==='firsthand'&&r.hearing.reached&&r.hearing.d>10&&r.hearing.dry&&r.hearing.soundMode===0&&!r.hearing.wolf);
 assert.ok(r.company.kind==='socialize'&&r.company.chosen&&r.company.d>10&&r.company.dry&&r.company.after>=r.company.prior+6&&r.company.voice);
 assert.ok(r.exchange.blocked&&r.exchange.fact?.source==='amy'&&r.exchange.trust>=53);
 assert.ok(r.fox.near>25&&r.fox.far<r.fox.near);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>amyMindQA.loaded());const stable=({decision,decisionAt,...a})=>a;assert.deepEqual(stable(loaded.mind),stable(r.saved.mind));assert.deepEqual(loaded.lodging,r.saved.lodging);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'Amy bounded hearing, physical social goals, adult report, fox company and saved needs');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
