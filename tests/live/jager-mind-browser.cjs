'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const jagerLoaded=structuredClone(state.jager);
 window.jagerMindQA={
  setup(anchor={x:1610,y:1970},needs={},pos=null){
   pageSuspended=true;state.autonomy=false;state.campClearingDone=true;state.campTier=5;state.daytime=448*180+58;
   controlledSibling='haigen';Object.assign(brianActor,anchor,{ready:true,inside:false,moving:false,dir:'right'});
   pos=pos||jagerSide(brianActor);if(!pos)throw Error('No dry dog position');
   state.jager={version:1,phase:'bonded',x:pos.x,y:pos.y};
   Object.assign(jager,pos,{ready:true,water:false,indoors:false,moving:false,enemy:null,guardUntil:0,appearance:-Infinity,scan:0,curiosity:0,scent:null,scentKind:null,investigateAt:0,sniffUntil:0,petUntil:0,activity:'heel'});
   jagerEscortRoute=[];jagerEscortRetry=0;
   const m=jagerMind();Object.assign(m.needs,{food:90,energy:90,company:80,knowledge:85,...needs});return m;
  },
  walk(n,stop){let d=0,dry=true,far=0,old={x:jager.x,y:jager.y};const activities=new Set();
   for(let i=0;i<n;i++){time+=50;state.residentClock+=50;tickJager(50);d+=dist(old,jager);old={x:jager.x,y:jager.y};dry&&=jagerLand(old.x,old.y);far=Math.max(far,dist(old,brianActor));activities.add(jager.activity);if(stop())break;}
   return {d,dry,far,activities:[...activities]};
  },
  food(){
   this.setup();if(!campsiteFire())state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:3});grandparents.tick(0,state.residentClock);
   const box=nannyBoxPoint(),meal=grandparents.meal?.m;
   if(!box||!meal)return {missing:'no box'};
   const spots=Array.from({length:32},(_,i)=>({x:box.x+95*Math.cos(i*Math.PI/16),y:box.y+95*Math.sin(i*Math.PI/16)}));
   const a=spots.find(p=>jagerLand(p.x,p.y)&&!campDanger(p.x,p.y)&&jagerSide({...p,dir:'right'}));
   if(!a)return {missing:'no anchor'};
   const candidates=spots.filter(p=>jagerLand(p.x,p.y)&&dist(a,p)<140&&!campDanger(p.x,p.y)&&dist(p,box)>45);
   let start=null;Object.assign(grandBook.actors.nanny,box,{food:90});grandparents.runtime.nanny.pose='idle';
   Object.assign(meal,{phase:'waiting',portions:3,served:['kev']});meal.stash.rawMeat=5;meal.stash.fish=0;
   for(const q of candidates){this.setup(a,{food:19},q);const offer=jagerProteinOffer(a);if(offer&&dist(q,offer)>20){start=q;break;}}
   if(!start)return {missing:'no reachable offer'};
   const initial={food:state.food,rawMeat:state.rawMeat,fish:state.fish,portion:meal.portions,served:[...meal.served]};
   const m=jagerMind(),proof=this.walk(800,()=>meal.stash.rawMeat===4);const eaten={food:m.needs.food,stash:meal.stash.rawMeat,memory:structuredClone(m.memory),owner:[brianActor.x,brianActor.y]};
   m.needs.food=19;jager.sniffUntil=0;state.residentClock+=13000;jagerMindRun.foodRetry=0;
   this.walk(250,()=>false);const reserve={stash:meal.stash.rawMeat,food:m.needs.food};
   Object.assign(grandBook.actors.nanny,{x:box.x+600,y:box.y});meal.stash.rawMeat=6;this.setup(a,{food:19},start);
   const noHost=this.walk(250,()=>false);const absent={stash:meal.stash.rawMeat,food:jagerMind().needs.food};
   Object.assign(grandBook.actors.nanny,box);meal.phase='cooking';this.setup(a,{food:19},start);this.walk(200,()=>false);const cooking={stash:meal.stash.rawMeat,food:jagerMind().needs.food};
   const after={food:state.food,rawMeat:state.rawMeat,fish:state.fish,portion:meal.portions,served:[...meal.served]};
   return {...proof,eaten,anchor:[a.x,a.y],reserve,absent,cooking,noHost,initial,after};
  },
  rest(){
   const m=this.setup({x:1610,y:1970},{energy:12});const proof=this.walk(800,()=>m.needs.energy>=80);return {...proof,energy:m.needs.energy};
  },
  hearing(){
   let anchor=null,at=null,source=null;
   for(const a of [{x:1610,y:1970},{x:1570,y:1990},{x:1390,y:1800}]){
    if(!jagerLand(a.x,a.y)||campDanger(a.x,a.y))continue;
    const q=jagerSide({...a,dir:'right'});if(!q||campDanger(q.x,q.y))continue;
    for(const [dx,dy] of [[80,0],[-80,0],[0,80],[0,-80],[55,55],[-55,-55]]){
     const t={x:q.x+dx,y:q.y+dy};if(!jagerLand(t.x,t.y)||!jagerLine(q,t))continue;
     const theta=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4;
     const v=elfInvestigate({x:Math.round((q.x+Math.cos(theta)*115)/32)*32,y:Math.round((q.y+Math.sin(theta)*115)/32)*32});
     if(v&&jagerLand(v.x,v.y)&&!campDanger(v.x,v.y)&&jagerLine(q,v)&&dist(v,a)<145&&dist(v,q)>25){anchor=a;at=q;source=t;break;}
    }if(anchor)break;
   }
   if(!anchor)return {missing:'no local dry hearing site'};
   const m=this.setup(anchor,{knowledge:20},at);jager.investigateAt=time+999999;state.residentClock+=20000;soundMode=0;
   residentSenses.emit({kind:'calling',actor:'haigen',space:'frosthold-cells',x:source.x,y:source.y,now:state.residentClock});
   this.walk(1,()=>false);const remote=!jagerMindRun.noise&&!jager.scent;
   state.residentClock+=1500;const event=residentSound('calling','haigen',source);
   const proof=this.walk(800,()=>m.memory.some(e=>e.kind==='heard'));
   return {...proof,event,remote,memory:structuredClone(m.memory),knowledge:m.needs.knowledge,muted:soundMode===0};
  },
  pet(){
   const m=this.setup({x:1610,y:1970},{company:20});const pos=[[-34,0],[34,0],[0,34],[0,-34]].map(([x,y])=>({x:jager.x+x,y:jager.y+y})).find(p=>jagerLand(p.x,p.y)&&jagerLine(p,jager));if(!pos)return {missing:'pet approach'};
   Object.assign(state,pos);const first=petJager(),gain=m.needs.company;const repeat=petJager(),same=m.needs.company;
   const m2=this.setup({x:1610,y:1970},{company:20});
   for(let i=0;i<20;i++)jagerMindAdvance(50,brianActor);
   const near=m2.needs.company;const old={x:brianActor.x,y:brianActor.y};Object.assign(brianActor,{x:old.x+700,y:old.y});
   for(let i=0;i<20;i++)jagerMindAdvance(50,brianActor);const far=m2.needs.company;Object.assign(brianActor,old);
   return {first,repeat,gain,same,near,far};
  },
  guard(){
   const m=this.setup({x:1610,y:1970},{energy:10,food:15});
   const enemy=regionalWildlife.find(e=>animalAlive(e)&&hostileWildlife(e));if(!enemy)return {missing:'hostile'};
   const old={...enemy};Object.assign(enemy,{x:jager.x,y:jager.y+18,residentRepelledUntil:0,windupMs:280,lungeMs:515});
   tickJager(50);const proof={activity:jager.activity,guarded:enemy.residentRepelledUntil>time,blocked:enemy.windupMs===0&&enemy.lungeMs===0,memory:structuredClone(m.memory)};
   Object.assign(enemy,old);return proof;
  },
  saveProof(){pageSuspended=true;if(!writeGameSave(true))throw Error('save');return structuredClone(state.jager);},loaded:()=>jagerLoaded
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.jagerMindQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const r=await p.evaluate(()=>{const q=jagerMindQA;return {food:q.food(),rest:q.rest(),pet:q.pet(),guard:q.guard(),hearing:q.hearing(),saved:q.saveProof()};});
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 assert.ok(r.food.eaten?.stash===4&&r.food.eaten.food>50&&r.food.eaten.memory.some(e=>e.kind==='food')&&r.food.d>15&&r.food.dry&&r.food.far<146);
 assert.deepEqual(r.food.eaten.owner,r.food.anchor);assert.deepEqual(r.food.initial,r.food.after);assert.ok(r.food.reserve.stash===4&&r.food.reserve.food<=19&&r.food.absent.stash===6&&r.food.absent.food<=19&&r.food.cooking.stash===6&&r.food.cooking.food<=19);
 assert.ok(r.rest.energy>=80&&r.rest.activities.includes('rest')&&r.rest.d<2&&r.rest.dry);
 assert.ok(r.pet.first&&r.pet.repeat&&r.pet.gain===38&&r.pet.same===38&&r.pet.near>20&&r.pet.far<r.pet.near);
 assert.ok(r.guard.guarded&&r.guard.blocked&&r.guard.activity==='guard'&&r.guard.memory.some(e=>e.kind==='danger'));
 assert.ok(r.hearing.event&&r.hearing.remote&&r.hearing.d>20&&r.hearing.dry&&r.hearing.far<=146&&r.hearing.muted&&r.hearing.knowledge>20&&r.hearing.memory.some(e=>e.kind==='heard'&&!e.actor&&!e.source));
 await p.reload({waitUntil:'domcontentloaded'});await ready();assert.deepEqual(await p.evaluate(()=>jagerMindQA.loaded()),r.saved);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'Jager real surplus food, physical rest, actual pet contact and guard priority, bounded local hearing and reload');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
