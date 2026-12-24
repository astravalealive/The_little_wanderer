'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8813/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedEinar={actor:structuredClone(residentBook.actors.einar),routine:structuredClone(einarState),plan:structuredClone(workshopPlan())};
 window.einarQA={
  m:residentBook.actors.einar,day:444,
  point(name){const [x,y]=einarBrain.points[name];return {x:x+einarOffset.x,y:y+einarOffset.y};},
  setup(phase,point=this.point('home'),needs={}){
   pageSuspended=true;state.autonomy=false;state.daytime=this.day*180+phase;state.weather.rain=0;
   Object.assign(workshopPlan(),{metEinar:true,pouch:false,departed:false,hammer:false,blueprint:false,built:false,repairStage:0});
   Object.assign(state,{x:1520,y:1452});controlledSibling='haigen';
   Object.assign(einarState,einarBrain.restore({version:1,x:point.x-einarOffset.x,y:point.y-einarOffset.y}));
   Object.assign(einar,point,{dir:0,moving:false,clock:0});
   Object.assign(einarMindRun,{trip:null,probe:0,foodProbe:0,heardAfter:0,resting:false,shareAfter:0,noise:null});
   Object.assign(this.m.needs,{food:90,energy:90,health:93,knowledge:90,company:55,...needs});
  },
  tick(){state.residentClock+=50;time+=50;tickEinar(50);},
  walk(max,stop){let length=0,old={x:einar.x,y:einar.y},dry=true;for(let i=0;i<max;i++){this.tick();length+=dist(old,einar);old={x:einar.x,y:einar.y};dry&&=einarDry(einar.x,einar.y);if(stop())break;}return {length,dry};},
  inspect(){
   this.setup(55);const path=this.walk(1200,()=>einarState.inspections>0);
   return {...path,inspections:einarState.inspections,side:einarState.lastSide,fact:this.m.memory.find(e=>e.tag==='einarYardChecked')};
  },
  rest(){
   this.day++;this.setup(55,this.point('home'),{energy:18});
   const path=this.walk(2300,()=>einarMindRun.resting&&einarState.mode==='rest'&&einarState.stage==='at'&&this.m.needs.energy>=62);
   const v={...path,energy:this.m.needs.energy,at:dist(einar,this.point('rest')),mode:einarState.mode};
   v.resumed=this.walk(200,()=>einar.moving).length;return v;
  },
  hunger(){
   this.day++;this.setup(55,this.point('home'),{food:18});
   const before={...state.harvestedAt},clock=state.residentClock,player=state.berries;
   const available=residentWildFoodSites(einar).filter(p=>{const o=objects.find(x=>x.id===p.foodId);return o&&!landingClear(o)&&!campsiteProtected(o)&&grandMindClear(einar,o)&&einarMindPoint(p)&&einarMindLine(einar,p);});
   const path=this.walk(4500,()=>this.m.needs.food>40);
   const actual=objects.filter(o=>o.type==='bush'&&state.harvestedAt[o.id]>0&&state.harvestedAt[o.id]!==before[o.id]&&!berryReady(o));
   return {...path,available:available.length,food:this.m.needs.food,playerUnchanged:state.berries===player,actual:actual.map(o=>o.id),fact:this.m.memory.find(e=>e.tag==='goodGathering'&&e.at>=clock&&actual.some(o=>dist(e.location,o)<50)),routine:{...einarState}};
  },
  scarce(){
   this.day++;this.setup(55,this.point('home'),{food:18});
   for(const o of objects)if(o.type==='bush'&&dist(o,einar)<700)state.harvestedAt[o.id]=Date.now();
   this.walk(150,()=>false);return {food:this.m.needs.food,trip:einarMindRun.trip?.kind};
  },
  hear(){
   this.day++;
   let at=null,source=null;
   for(const name of ['home','yard','rest','west','east','tools']){
    const q=this.point(name);if(!einarMindPoint(q))continue;
    for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100],[70,70],[-70,-70]]){
     const pp={x:q.x+dx,y:q.y+dy};if(!autoStand(pp.x,pp.y)||!grandMindClear(q,pp))continue;
     const theta=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4;
     const approximate=elfInvestigate({x:Math.round((q.x+Math.cos(theta)*115)/32)*32,y:Math.round((q.y+Math.sin(theta)*115)/32)*32});
     if(approximate&&einarMindPoint(approximate)&&einarMindLine(q,approximate)&&dist(q,approximate)>25){at=q;source=pp;break;}
    }if(at)break;
   }
   if(!at)return {missing:true};
   this.setup(55,at,{knowledge:35});Object.assign(state,source);soundMode=0;
   // A controlled simulation event exercises the same bounded, muted
   // sensory adapter; no claim of a real axe or pickaxe hit in this fixture.
   const clock=state.residentClock,event=residentSound('calling','haigen',source);
   this.tick();const kind=einarMindRun.trip?.kind,goal=einarMindRun.trip?.goal;
   const path=this.walk(1000,()=>!einarMindRun.trip);
   return {...path,event,soundMode,kind,heard:this.m.memory.find(e=>e.tag==='heardNoise'&&e.at>=clock),reached:this.m.memory.some(e=>e.tag==='dryPath'&&e.at>=clock&&goal&&dist(e.location,goal)<10)};
  },
  companion(){
   this.day++;this.setup(55,this.point('home'),{company:25});
   const boar=beasts.find(isBristleback);if(!boar)return {missing:true};
   const old={x:boar.x,y:boar.y};
   Object.assign(boar,{x:einar.x+25,y:einar.y+15});
   const before=this.m.needs.company;this.walk(50,()=>false);const near=this.m.needs.company;
   Object.assign(boar,{x:einar.x+600,y:einar.y+600});this.walk(50,()=>false);const far=this.m.needs.company;
   Object.assign(boar,old);return {before,near,far};
  },
  share(){
   Object.assign(state,{x:einar.x+10,y:einar.y+15});
   const shared=einarMindPeer('haigen',state),fact=residentBook.actors.haigen.memory.find(e=>e.source==='einar'&&e.via==='conversation');
   Object.assign(state,{x:einar.x+600,y:einar.y+600});
   return {shared,fact,remote:einarMindPeer('haigen',state)};
  },
  quest(){
   this.day++;this.setup(55);
   const stayed=!workshopPlan().pouch&&!workshopPlan().departed;
   Object.assign(state,{x:EINAR_POUCH_SITE.x,y:EINAR_POUCH_SITE.y});const found=findEinarPouch(),duplicate=!findEinarPouch();
   Object.assign(state,{x:einar.x+12,y:einar.y+12});talkEinar();
   const before={...einarState},needs={...this.m.needs};this.walk(80,()=>false);
   return {stayed,found,duplicate,plan:{...workshopPlan()},memory:this.m.memory.some(e=>e.tag==='einarKeepsake'),frozen:JSON.stringify(before)===JSON.stringify(einarState)&&JSON.stringify(needs)===JSON.stringify(this.m.needs)};
  },
  saveProof(){save();return {actor:structuredClone(this.m),routine:structuredClone(einarState),plan:structuredClone(workshopPlan())};},loaded:()=>loadedEinar
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.einarQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const first=await p.evaluate(()=>{const q=einarQA;return {inspect:q.inspect(),rest:q.rest(),hunger:q.hunger(),saved:q.saveProof()};});
 await p.reload({waitUntil:'domcontentloaded'});await ready();const mid=await p.evaluate(()=>einarQA.loaded());
 const stable=({decision,decisionAt,...a})=>a;
 assert.deepEqual(stable(mid.actor),stable(first.saved.actor));assert.deepEqual(mid.routine,first.saved.routine);assert.deepEqual(mid.plan,first.saved.plan);
 const second=await p.evaluate(()=>{const q=einarQA;return {scarce:q.scarce(),hear:q.hear(),companion:q.companion(),share:q.share(),quest:q.quest(),saved:q.saveProof()};});
 const r={...first,...second};
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 assert.ok(r.inspect.length>20&&r.inspect.dry&&r.inspect.inspections===1&&r.inspect.fact?.via==='firsthand');
 assert.ok(r.rest.length>20&&r.rest.dry&&r.rest.energy>=62&&r.rest.at<3&&r.rest.mode==='rest'&&r.rest.resumed>0);
 assert.ok(r.hunger.length>10&&r.hunger.dry&&r.hunger.food>40&&r.hunger.playerUnchanged&&r.hunger.actual.length===1&&r.hunger.fact);
 assert.ok(r.scarce.food<18&&r.scarce.trip!=='food');
 assert.ok(r.hear.event&&r.hear.soundMode===0&&r.hear.kind==='sound'&&r.hear.heard?.via==='firsthand'&&r.hear.reached&&r.hear.length>10&&r.hear.dry);assert.ok(r.companion.near>r.companion.before&&r.companion.far<r.companion.near);
 assert.ok(r.share.shared&&r.share.fact&&!r.share.remote);
 assert.ok(r.quest.stayed&&r.quest.found&&r.quest.duplicate&&r.quest.plan.departed&&r.quest.plan.hammer&&r.quest.plan.blueprint&&r.quest.memory&&r.quest.frozen);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>einarQA.loaded());assert.deepEqual(stable(loaded.actor),stable(r.saved.actor));assert.deepEqual(loaded.routine,r.saved.routine);assert.deepEqual(loaded.plan,r.saved.plan);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'real inspection, needs, companion, sharing and quest handover preserved');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
