'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');
assert.equal(u.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{
 const res=await r.fetch(),src=await res.text(),marker=' window.__v127Bridge={';assert.ok(src.includes(marker));
 await r.fulfill({response:res,body:src.replace(marker,`
 window.kevGroundsQA={
  run(){
   pageSuspended=true;state.campClearingDone=true;state.autonomy=false;state.daytime=20;
   const sites=grandSites(),a=grandBook.actors.kev;Object.assign(a,sites.kevSeat,{food:100,energy:100});
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});
   const retained=state.structures.filter(q=>q.kind!=='trailLantern');
   const posts=[];
   for(let i=0;i<24&&posts.length<3;i++){
    const theta=i*Math.PI/12,r=i%2?120:175;
    const q={x:a.x+Math.cos(theta)*r,y:a.y+Math.sin(theta)*r,id:'qa-kev-'+i,kind:'trailLantern',lit:false};
    const p=kevGroundApproach(a,q);
    if(p&&campDistance(q.x,q.y)<620&&posts.every(t=>dist(t,q)>95)&&campDoorDryLine(a,p))posts.push(q);
   }
   if(posts.length!==3)throw Error('No dry test circuit');
   const far={id:'qa-far',kind:'trailLantern',x:cottage.x+900,y:cottage.y,lit:true};
   state.structures=[...retained,...posts,far];state.wood=30;state.twigs=20;state.stone=20;
   for(const q of posts)if(torchPostBurning(q))throw Error('Unexpected daylight camp lamp');
   const hearth=campsiteFire(),before=JSON.stringify(hearth&&[hearth.lit,hearth.fuel]),outside=[state.x,state.y];
   state.daytime=72;kevGroundScanAt=0;
   let moving=0,max=0,atLights=[];
   for(let j=0;j<1300;j++){
    const prev={x:a.x,y:a.y};const had=new Set(posts.filter(torchPostBurning));
    time+=50;state.residentClock+=50;state.daytime+=.0075;
    grandparents.tick(50,state.residentClock);
    const step=dist(prev,a);if(step>.04)moving++;max=Math.max(max,step);
    for(const q of posts)if(!had.has(q)&&torchPostBurning(q))atLights.push({id:q.id,d:dist(a,q)});
    if(posts.every(torchPostBurning))break;
   }
   const lit=posts.map(q=>({id:q.id,until:q.kevLitUntil,halo:standaloneTorchNightLights(q,time).length}));
   save();
   return {lit,moving,max,atLights,outside:outside.every((x,i)=>x===[state.x,state.y][i]),sameHearth:before===JSON.stringify(hearth&&[hearth.lit,hearth.fuel])};
  },
  helper(which){
   pageSuspended=true;state.campClearingDone=true;state.autonomy=false;state.daytime=2*180+123;
   state.wood=state.woodStored=state.stone=state.twigs=0;state.food=8;state.emberCookset='';
   // No competing supper in this isolated fallback fixture. Baseline can retain a
   // real cooking batch after the preceding stale-day reload; never bypass it in game.
   Object.assign(grandBook.meal,{phase:'waiting',portions:0,served:[],left:0,batch:null,requested:false});
   const sites=grandSites(),k=grandBook.actors.kev,m=grandBook.actors.nanny;
   grandBook.house={...GRAND_LAKESIDE_SITE,stage:3};
   const bed=grandHomeIndoor('kev');Object.assign(k,bed,{food:82,energy:45});
   Object.assign(grandparents.runtime.kev,{task:{kind:'sleep',goal:bed,elapsed:0},pose:'rest',retry:0});
   const start=sites.nannySeat||sites.nanny;
   Object.assign(m,start,{food:100,energy:which==='amy'?20:95,memories:[]});
   Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   const ro=residentBook.actors.amy;
   Object.assign(ro.needs,{food:98,energy:97,health:100});
   Object.assign(amyActor,start,{ready:true,wait:0,residentRouteKey:'amy'});
   Object.assign(amyTrip,{action:null,goal:null,path:null,holdUntil:0,greetAfter:Infinity,observeAt:Infinity});
   amyTorchDuty=null;amyTorchRetry=0;kevGroundScanAt=0;kevGroundRetry.clear();
   cameraDetached=true;
   const spots=[];
   for(let i=0;i<32&&spots.length<2;i++){
    const theta=i*Math.PI/16,r=i%2?120:172;
    const q={x:start.x+Math.cos(theta)*r,y:start.y+Math.sin(theta)*r,id:'qa-help-'+i,kind:'trailLantern',lit:false};
    const foot=kevGroundApproach(start,q,which==='amy'?amyCanStand:grandStand);
    if(foot&&grandStand(q.x,q.y)&&campDistance(q.x,q.y)<630&&dist(start,foot)>45&&spots.every(t=>dist(t,q)>110)&&
       (which==='amy'?amyDryLine(start,foot):campDoorDryLine(start,foot)))spots.push(q);
   }
   if(spots.length!==2)throw Error('Need two dry posts within reach of the actual helper');
   state.structures=state.structures.filter(q=>q.kind!=='trailLantern').concat(spots);
   const helper=which==='amy'?amyActor:m,hits=[];
   let walked=0,max=0,dry=true,visible=0;
   for(let i=0;i<1200&&!spots.every(torchPostBurning);i++){
    const from={x:helper.x,y:helper.y},before=new Set(spots.filter(torchPostBurning));
    time+=50;state.residentClock+=50;state.daytime+=.0075;
    if(which==='amy')tickAmy(50);
    grandparents.tick(50,state.residentClock);
    const delta=dist(helper,from);walked+=delta;max=Math.max(max,delta);
    if(delta>.01)dry&&=(which==='amy'?amyCanStand:grandStand)(helper.x,helper.y);
    for(const q of spots)if(!before.has(q)&&torchPostBurning(q)){
     hits.push(dist(helper,q));visible+=standaloneTorchNightLights(q,time).length;
    }
   }
   Object.assign(cam,spots[0]);cameraZoom=1;draw();
   return {walked,max,dry,visible,hits,burns:spots.map(p=>p.kevBurns||0),kevAsleep:grandIsIndoors('kev'),didNotice:m.memories.some(t=>t.includes('noticed the camp torch'))};
  },
  repair(mode){
   pageSuspended=true;state.campClearingDone=true;state.autonomy=false;state.daytime=5*180+173;
   state.wood=mode==='shortage'?8:9;state.woodStored=0;state.stone=0;state.twigs=1;state.food=8;state.emberCookset='';
   Object.assign(grandBook.meal,{phase:'waiting',portions:0,served:[],left:0,batch:null,requested:false});
   state.kevRetiredTorchSites=[];state.structures=state.structures.filter(q=>q.kind!=='trailLantern');
   const sites=grandSites(),k=grandBook.actors.kev,m=grandBook.actors.nanny,start=sites.nannySeat||sites.nanny;
   grandBook.house={...GRAND_LAKESIDE_SITE,stage:3};const bed=grandHomeIndoor('kev');
   Object.assign(k,bed,{food:82,energy:45});Object.assign(grandparents.runtime.kev,{task:{kind:'sleep',goal:bed,elapsed:0},pose:'rest',retry:0});
   Object.assign(m,start,{food:100,energy:20,memories:[]});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0});
   const ro=residentBook.actors.amy;Object.assign(ro.needs,{food:98,energy:97,health:100});ro.memory=[];
   Object.assign(amyActor,start,{ready:true,room:null,wait:0,residentRouteKey:'amy'});
   Object.assign(amyTrip,{action:null,goal:null,path:null,holdUntil:0,retry:0,greetAfter:Infinity,observeAt:Infinity});
   amyTorchDuty=null;amyTorchRetry=0;kevGroundScanAt=0;kevGroundRetry.clear();cameraDetached=true;
   let post=null;
   for(let i=0;i<32;i++){
    const theta=i*Math.PI/16,r=i%2?120:172;
    const q={x:start.x+Math.cos(theta)*r,y:start.y+Math.sin(theta)*r,id:'kev-camp-post-0',kind:'trailLantern',lit:true,kevPost:true,kevBurns:6,kevLitUntil:5*180+173};
    const foot=kevGroundApproach(start,q,(x,y)=>amyTorchSafe(x,y)&&grandMindClear({x,y},q));
    if(foot&&grandStand(q.x,q.y)&&campDistance(q.x,q.y)<630&&dist(start,foot)>45&&familyFordLine(start,foot,amyTorchSafe)){post=q;break;}
   }
   if(!post)return {found:false};
   state.structures.push(post);kevWearClock=-Infinity;kevTorchWear();
   const actualWear=post.damaged===true&&!post.lit&&post.kevBurns===6;
   state.daytime=6*180+123;
   const before=[state.wood,state.twigs,state.stone],point={x:post.x,y:post.y},helper=amyActor;
   if(mode==='claimed'){
    // Another existing ground worker owns this exact post, even if its task
    // began in daylight before the lamp-round flag was set.
    grandparents.runtime.kev.task={kind:'grounds',ground:{p:post,kind:'repair',goal:k},goal:k,elapsed:0};
    tickAmyTorchDuty(helper,50,state.residentClock);
    return {found:true,actualWear,unclaimed:!amyTorchDuty,stock:[state.wood,state.twigs,state.stone],before};
   }
   if(mode==='blocked'){
    const threat=regionalWildlife.find(e=>animalAlive(e)&&hostileWildlife(e));if(!threat)return {found:false};
    const old={...threat};Object.assign(threat,point);
    const unsafe=campDanger(post.x,post.y);tickAmyTorchDuty(helper,50,state.residentClock);
    Object.assign(threat,old);return {found:true,actualWear,unsafe,unclaimed:!amyTorchDuty,stock:[state.wood,state.twigs,state.stone],before};
   }
   let walked=0,max=0,dry=true,claimed=false,removed=false,failed=false,approachDist=null;
   const set=Storage.prototype.setItem;
   if(mode==='saveFailure')Storage.prototype.setItem=function(key,val){
    if(key==='wandererV127PreviewSave'&&!failed&&post.lit&&!post.damaged&&state.wood===8){failed=true;throw Error('QA interrupted torch repair write');}
    return set.call(this,key,val);
   };
   try{
    for(let i=0;i<660;i++){
     const from={x:helper.x,y:helper.y};time+=50;state.residentClock+=50;state.daytime+=.0075;
     tickAmy(50);grandparents.tick(50,state.residentClock);
     const step=dist(from,helper);walked+=step;max=Math.max(max,step);if(step>.01)dry&&=amyTorchSafe(helper.x,helper.y);
     claimed||=amyTorchDuty?.job.p===post;
     if(mode==='removed'&&claimed&&walked>25&&!removed){removed=retireKevTorch(post);continue;}
     if(mode==='removed'&&removed&&!amyTorchDuty)break;
     if(mode==='saveFailure'&&failed)break;
     if(mode==='shortage'&&ro.memory.some(e=>e.tag==='repairNeeded'&&dist(e.location,post)<2)){approachDist=dist(helper,post);break;}
     if(torchPostBurning(post)){approachDist=dist(helper,post);break;}
    }
   }finally{Storage.prototype.setItem=set;}
   const repair=ro.memory.find(e=>e.tag==='repairDone'&&e.via==='firsthand'&&dist(e.location,post)<2)||null;
   const shortage=ro.memory.find(e=>e.tag==='repairNeeded'&&e.via==='firsthand'&&dist(e.location,post)<2)||null;
   const result={found:true,actualWear,walked,max,dry,claimed,removed,failed,approachDist,repair,shortage,lit:torchPostBurning(post),damaged:!!post.damaged,burns:post.kevBurns,visible:standaloneTorchNightLights(post,time).length,stock:[state.wood,state.twigs,state.stone],before,retired:kevTorchRetired(post.id),present:state.structures.includes(post)};
   if(mode==='repair')result.saved=writeGameSave(true);
   return result;
  },
  repairedAfterReload(){
   pageSuspended=true;const post=state.structures.find(p=>p.id==='kev-camp-post-0');
   return {lit:!!post&&torchPostBurning(post),damaged:!!post?.damaged,burns:post?.kevBurns,stock:[state.wood,state.twigs,state.stone],memory:residentBook.actors.amy.memory.some(e=>e.tag==='repairDone'&&e.via==='firsthand'&&dist(e.location,post)<2)};
  },
  route(){
   pageSuspended=true;state.daytime=3*180+20;state.campClearingDone=true;
   state.food=12;state.wood=28;state.stone=22;state.twigs=21;state.kevGroundDay=3;
   state.structures=state.structures.filter(p=>!String(p.id).startsWith('kev-route-')&&!String(p.id).startsWith('qa-help-'));
   const sites=grandSites(),a=grandBook.actors.kev,m=grandBook.actors.nanny;
   grandBook.house=null;
   // Isolate the daylight route-job queue from the three existing camp kits.
   state.structures.push(...[[1586,1656],[1318,1695],[1400,1920]].map(([x,y],i)=>({id:'qa-existing-'+i,x,y,kind:'trailLantern',lit:false})));
   Object.assign(a,sites.kevSeat,{food:100,energy:100});
   Object.assign(m,sites.nanny,{food:25,energy:25});
   const initial=[state.wood,state.stone,state.twigs],travel=[],targets=[];
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});kevGroundScanAt=0;kevGroundRetry.clear();amyTorchDuty=null;
   let walked=0,dry=true;
   for(let i=0;i<3900&&targets.length<3;i++){
    const from={x:a.x,y:a.y},before=[state.wood,state.stone,state.twigs];time+=50;state.residentClock+=50;state.daytime+=.0075;
    grandparents.tick(50,state.residentClock);
    const movement=dist(from,a);walked+=movement;if(movement>.05)dry&&=grandStand(a.x,a.y);
    const used=state.structures.filter(kevRouteLamp);
    if(used.length>targets.length){
     const q=used.at(-1);targets.push(q.id);travel.push({fromActor:dist(a,q),offRoad:roadDistance(q.x,q.y),notLoaded:!q.lit,cost:[state.wood,state.stone,state.twigs].map((v,i)=>before[i]-v)});
    }
   }
   const posts=state.structures.filter(kevRouteLamp);
   state.daytime=3*180+87;kevGroundScanAt=0;kevGroundRetry.clear();
   for(let i=0;i<3300&&posts.some(p=>!torchPostBurning(p));i++){
    time+=50;state.residentClock+=50;state.daytime+=.0075;
    grandparents.tick(50,state.residentClock);
   }
   if(posts[0]){Object.assign(cam,{x:posts[0].x,y:posts[0].y-54});draw();}
   save();return {initial,walked,dry,travel,targets,routeLit:posts.map(p=>[p.kevBurns,p.kevLitUntil,standaloneTorchNightLights(p,time).length]),
    spaced:posts.every((p,i)=>posts.every((q,j)=>i===j||dist(p,q)>=215))};
  },
  persistedRoute(){return state.structures.filter(kevRouteLamp).map(p=>p.id);},
  status(){
   const posts=state.structures.filter(q=>String(q.id).startsWith('qa-kev-')),far=state.structures.find(q=>q.id==='qa-far');
   return {on:posts.map(q=>torchPostBurning(q)),far:!!far&&torchPostBurning(far)};
  },
  dawn(){
   state.daytime=173;kevTorchWear();
   return this.status();
  }
 };
 `+marker)});
});
const ready=()=>p.waitForFunction(()=>!!(window.__haigenWorldReady&&window.kevGroundsQA),null,{polling:200,timeout:90000});
await p.goto(u.href,{waitUntil:'domcontentloaded'});await ready();
const got=await p.evaluate(()=>kevGroundsQA.run());console.log(JSON.stringify(got));
assert.equal(got.atLights.length,3);assert.ok(got.atLights.every(q=>q.d<=62));
assert.ok(got.moving>45&&got.max<6&&got.outside&&got.sameHearth);
assert.ok(got.lit.every(q=>q.until===173&&q.halo===2));
await p.reload({waitUntil:'commit',timeout:90000});await ready();
assert.deepEqual(await p.evaluate(()=>kevGroundsQA.status()),{on:[true,true,true],far:true});
assert.deepEqual(await p.evaluate(()=>kevGroundsQA.dawn()),{on:[false,false,false],far:true});
for(const who of ['nanny','amy']){
 const v=await p.evaluate(who=>kevGroundsQA.helper(who),who);console.log(width,who,v);
 assert.ok(v.kevAsleep&&v.walked>75&&v.max<6&&v.dry&&v.hits.length===2&&v.hits.every(d=>d<=62)&&v.visible===4,JSON.stringify(v));
 assert.deepEqual(v.burns,[1,1]);assert.equal(v.didNotice,who==='nanny');
 if(process.env.TORCH_QA_OUTPUT)await p.screenshot({path:process.env.TORCH_QA_OUTPUT+'/'+who+'-'+width+'.png'});
}
for(const mode of ['claimed','blocked','shortage','removed','saveFailure','repair']){
 const r=await p.evaluate(m=>kevGroundsQA.repair(m),mode);console.log('AMY REPAIR',width,mode,JSON.stringify(r));assert.ok(r.found&&r.actualWear,JSON.stringify(r));
 if(mode==='claimed'||mode==='blocked'){assert.ok(r.unclaimed&&(mode!=='blocked'||r.unsafe));assert.deepEqual(r.stock,r.before);continue;}
 assert.ok(r.claimed&&r.walked>20&&r.dry&&r.max<6,JSON.stringify(r));
 if(mode==='shortage'){assert.ok(r.shortage&&r.approachDist<=62&&r.damaged&&!r.lit&&!r.repair);assert.deepEqual(r.stock,r.before);}
 if(mode==='removed'){assert.ok(r.removed&&r.retired&&!r.present&&!r.lit&&!r.repair);assert.deepEqual(r.stock,r.before);}
 if(mode==='saveFailure'){assert.ok(r.failed&&r.damaged&&!r.lit&&r.burns===6&&!r.repair);assert.deepEqual(r.stock,r.before);}
 if(mode==='repair'){assert.ok(r.repair&&r.approachDist<=62&&r.lit&&!r.damaged&&r.burns===1&&r.visible===2&&r.saved);assert.deepEqual(r.stock,[8,0,0]);}
}
await p.reload({waitUntil:'commit',timeout:90000});await ready();
assert.deepEqual(await p.evaluate(()=>kevGroundsQA.repairedAfterReload()),{lit:true,damaged:false,burns:1,stock:[8,0,0],memory:true});
const v=await p.evaluate(()=>kevGroundsQA.route());console.log(width,'routes',v);
assert.deepEqual(v.targets,['kev-route-north','kev-route-east','kev-route-marsh']);
assert.ok(v.walked>700&&v.dry&&v.spaced&&v.travel.every(t=>t.fromActor<=62&&t.offRoad>32&&t.offRoad<=100&&t.notLoaded));
assert.deepEqual(v.travel.map(t=>t.cost),[[1,2,1],[1,2,1],[1,2,1]]);
assert.deepEqual(v.routeLit,[[1,713,2],[1,713,2],[1,713,2]]);
if(process.env.TORCH_QA_OUTPUT)await p.screenshot({path:process.env.TORCH_QA_OUTPUT+'/route-'+width+'.png'});
await p.reload({waitUntil:'commit',timeout:90000});await ready();
assert.deepEqual(await p.evaluate(()=>kevGroundsQA.persistedRoute()),v.targets);
assert.deepEqual(errors,[]);console.log('Camp circuit and backup volunteers; paid dry roadside construction and safe reload',width,height);
await p.close();
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
