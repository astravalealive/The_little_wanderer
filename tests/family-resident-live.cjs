'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8779/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{
 for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
 const response=await r.fetch(),body=await response.text(),key=' window.__v127Bridge={';
 assert.equal(body.split(key).length,2);
 await r.fulfill({response,body:body.replace(key,`
 window.residentQA={
  quietDay(){
   const home=amyHome();state.autonomy=false;state.daytime=54;state.familyAmyMeet={haigen:true,inca:true};
   Object.assign(amyActor,{...home,ready:true,wait:0});
   Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,completes:0,holdUntil:0,scoutAfter:0,scoutIndex:0});
   Object.assign(residentBook.actors.amy.needs,{food:83,energy:89,health:94});
   const bag=state.amyLodging,stock=bag.berries,stamps={...state.harvestedAt};bag.berries=0;
   // This fixture checks the no-chores scout fallback, not an optional
   // Knowledge Stone outing. Fresh-story autoplay can place Haigen either
   // side of the 240-unit company gate by the time Playwright starts.
   const lore={previous:residentLoreRuns.amy,backoff:residentLoreBackoff.amy};
   delete residentLoreRuns.amy;residentLoreBackoff.amy=state.residentClock+90000;
   for(const row of objects)if(row.type==='bush'&&dist(cottage,row)<=895)state.harvestedAt[row.id]=Date.now();
   try{
    const noChores=!amyWorkTarget(amyActor,'gather')&&!amyWorkTarget(amyActor,'tend');
    let away=0,scouted=false,stoodDry=true;
    for(let i=0;i<800;i++){
     state.residentClock+=50;tickAmy(50);
     away=Math.max(away,dist(home,amyActor));stoodDry&&=amyCanStand(amyActor.x,amyActor.y);scouted||=amyTrip.action==='scout';
     if(amyTrip.action==='scout'&&dist(home,amyActor)>118)break;
    }
    state.daytime=140;
    let nightScout=false,rested=false;
    for(let i=0;i<750;i++){state.residentClock+=50;tickAmy(50);nightScout||=amyTrip.action==='scout';rested||=amyTrip.action==='rest';}
    return {noChores,away,scouted,nightScout,rested,stoodDry,atHome:dist(home,amyActor)<28,food:bag.berries};
   }finally{
    bag.berries=stock;state.harvestedAt=stamps;
    if(lore.previous)residentLoreRuns.amy=lore.previous;else delete residentLoreRuns.amy;
    if(lore.backoff!==undefined)residentLoreBackoff.amy=lore.backoff;else delete residentLoreBackoff.amy;
   }
  },
  threatenedLodgings(){
   const home=amyHome(), book=residentBook.actors.amy, bag=state.amyLodging;
   const oldStock=state.food,oldBag=bag.berries,stamps={...state.harvestedAt};
   const boar={id:900043,type:'boar',x:home.x-246,y:home.y};
   state.daytime=54;state.food=0;bag.berries=0;
   for(const o of objects)if(o.type==='bush'&&dist(cottage,o)<=895)state.harvestedAt[o.id]=Date.now();
   Object.assign(amyActor,{...home,ready:true,wait:0,residentRouteKey:'amy'});
   Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,completes:0,holdUntil:0,scoutAfter:0,scoutIndex:0});
   Object.assign(book.needs,{food:83,energy:89,health:94});
   regionalWildlife.push(boar);
   const wasThreatened=campDanger(home.x,home.y);let closest=dist(boar,amyActor),dry=true,walked=0,reentered=false,escaped=false,escapedAt=null;
   try{
    for(let i=0;i<520;i++){
     const p={x:amyActor.x,y:amyActor.y};
     state.residentClock+=50;tickAmy(50);
     walked+=dist(p,amyActor);dry&&=amyCanStand(amyActor.x,amyActor.y);
     closest=Math.min(closest,dist(boar,amyActor));
     const danger=campDanger(amyActor.x,amyActor.y);
     if(escaped&&danger)reentered=true;
     if(!danger&&!escaped){escaped=true;escapedAt=i;}
    }
   }finally{regionalWildlife.pop();}
   const refuge={x:amyActor.x,y:amyActor.y};
   const safeRefuge=escaped&&dist(refuge,home)>75&&dist(refuge,boar)>320&&bag.position.x===refuge.x&&bag.position.y===refuge.y;
   state.daytime=140;
   let rested=false;
   for(let i=0;i<640;i++){
    state.residentClock+=50;tickAmy(50);rested||=amyTrip.action==='rest';
    dry&&=amyCanStand(amyActor.x,amyActor.y);
   }
   const foodPreserved=state.food===0&&bag.berries===0;
   const atHome=dist(home,amyActor)<28;
   Object.assign(state,{food:oldStock,harvestedAt:stamps});bag.berries=oldBag;
   return {wasThreatened,walked,closest,escapedAt,dry,safeRefuge,reentered,atHome,rested,foodPreserved};
  },
  faceWolf(wolf){
   state.daytime+=(54-state.daytime%180+180)%180;
   for(const radius of [135,102,67])for(let i=0;i<16;i++){
    const t=i*Math.PI/8,x=wolf.x-Math.cos(t)*radius,y=wolf.y-Math.sin(t)*radius;
    const pose={x,y,dir:trollFacing(wolf.x-x,wolf.y-y)};
    if(amyCanStand(x,y)&&woodlandSightFrom(pose,{day:195,night:113}).sees(wolf)){
     Object.assign(amyActor,pose,{ready:true,room:null,wait:0});return;
    }
   }
   throw Error('No unobstructed dry position for the diary sighting');
  },
  visit(who){
   state.autonomy=false;state.daytime=54;controlledSibling=who;
   const actor=nikoActor(who),home=amyHome(),ally=beasts.find(isWolfFang);
   if(!ally||!home)throw Error('Missing Wolf Fang or home');
   Object.assign(amyActor,{x:home.x+100,y:home.y,ready:true,wait:0});
   const a={x:ally.x,y:ally.y};
   // Stage a separate wild visitor, not Amy's allied Wolf Fang.
   const wolf={id:900001,type:'wolf',x:home.x+420,y:home.y};
   regionalWildlife.push(wolf);
   let allyWarned;
   try{
    Object.assign(ally,{x:home.x+150,y:home.y});
    const before=residentBook.actors.amy.memory.filter(entry=>entry.tag==='wolfTrail').length;
    amyInspectWood(amyActor);
    allyWarned=residentBook.actors.amy.memory.filter(entry=>entry.tag==='wolfTrail').length!==before;
    Object.assign(wolf,{x:home.x+235,y:home.y});
    this.faceWolf(wolf);
    amyInspectWood(amyActor);
   }finally{Object.assign(ally,a);regionalWildlife.pop();}
   Object.assign(amyActor,home);amyTrip.action=null;amyTrip.retry=state.residentClock+50000;
   Object.assign(actor,{x:home.x-20,y:home.y,ready:true,napping:false,room:null});
   cam.x=actor.x;cam.y=actor.y;state.familyAmyMeet={[who]:true};tickAmy(80);
   return {home,allyWarned,amy:residentBook.actors.amy.diary,seen:ironsideActor.ready};
  },
  known(who){return {person:residentBook.actors[who].memory,route:fieldBook(who)};},
  resetDiaryReader(who){
   const home=amyHome(),a=nikoActor(who);
   state.autonomy=false;controlledSibling=who;state.familyAmyMeet[who]=true;
   Object.assign(a,{x:home.x-20,y:home.y,ready:true,napping:false,room:null});focusGameSiblingCamera(a);
  },
  renewWolf(who,observe){
   const home=amyHome(),amy=residentBook.actors.amy;
   const old=amy.diary.find(e=>e.tag==='wolfTrail');
   if(!old)throw Error('Missing first actual wolf observation');
   if(!observe){
    const delta=residentAI.tags.wolfTrail.ttl+8000;
    state.residentClock+=delta;state.daytime+=delta*.00015;
   }else{
    const wolf={id:900001,type:'wolf',x:old.location.x,y:old.location.y};
    this.faceWolf(wolf);
    regionalWildlife.push(wolf);
    try{amyInspectWood(amyActor);}finally{regionalWildlife.pop();}
   }
   Object.assign(amyActor,home);amyTrip.action=null;amyTrip.retry=state.residentClock+50000;
   this.resetDiaryReader(who);tickAmy(80);
   return {count:amy.diary.filter(e=>e.tag==='wolfTrail').length,note:amy.diary.find(e=>e.tag==='wolfTrail').at,
    observed:amy.memory.find(e=>e.tag==='wolfTrail').at,position:old.location};
  },
  routeClearance(who,point){
   const a=nikoActor(who),book=fieldBook(who),saved=book.slice(),spot={x:a.x,y:a.y};
   const dry=who==='inca'?incaLand:autoStand;
   const clearance=(origin,path)=>{
    let min=dist(origin,point),ok=true,from=origin;
    for(const to of path){
     const steps=Math.max(1,Math.ceil(dist(from,to)/8));
     for(let i=1;i<=steps;i++){
      const t=i/steps,x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t;
      min=Math.min(min,Math.hypot(x-point.x,y-point.y));ok=ok&&dry(x,y);
     }
     from=to;
    }
    return {min,ok};
   };
   try{
    for(const r of [280,336,392])for(let i=0;i<12;i++){
     const t=i*Math.PI/6,dx=Math.cos(t)*r,dy=Math.sin(t)*r;
     const from={x:point.x-dx,y:point.y-dy},to={x:point.x+dx,y:point.y+dy};
     if(!dry(from.x,from.y)||!dry(to.x,to.y))continue;
     Object.assign(a,from);book.splice(0,book.length,...saved.filter(e=>e.source!=='amy-diary'));awakeningRoutes.clear();
     const baseline=awakeningRoute(to,25,a);
     if(!baseline.length)continue;
     const control=clearance(from,baseline);if(!control.ok||control.min>130)continue;
     book.splice(0,book.length,...saved);awakeningRoutes.clear();
     const aware=awakeningRoute(to,25,a);
     if(!aware.length)continue;
     const informed=clearance(from,aware);
     if(informed.ok&&informed.min>control.min+35&&dist(aware.at(-1),to)<=25)
      return {control:Math.round(control.min),informed:Math.round(informed.min),checkedDry:true};
    }
    return null;
   }finally{book.splice(0,book.length,...saved);Object.assign(a,spot);awakeningRoutes.clear();}
  },
  cell(){
   frostholdRoom={id:'cells',x:240,y:340};
   for(let j=0;j<1700;j++){state.residentClock+=50;tickIronside(50);}
   return {hidden:!ironsideActor.ready,cell:ironsideCell,known:!!siblingMemoryAnswer('haigen','Where is Dad?')};
  },
  seedEstablishedCamp(){
   frostholdRoom=null;state.resting=false;state.autonomy=false;state.daytime=84*180+54;state.campTier=2;state.campClearingDone=true;
   const home=amyHome();
   state.amyLodging.position={...home};state.familyAmyMeet={haigen:true,inca:true};
   Object.assign(residentBook.actors.amy.needs,{food:81,energy:84,health:88});
   Object.assign(state,{x:home.x-20,y:home.y});
   for(const row of objects)if(row.type==='bush'&&dist(cottage,row)<=895)state.harvestedAt[row.id]=Date.now();
   const old=objects.find(o=>o.type==='tree'&&campsiteProtected(o));
   if(!old)throw Error('No cleared tree inside established campsite: '+JSON.stringify(objects.filter(o=>o.type==='tree').map(o=>[o.id,Math.round(dist(cottage,o))]).sort((a,b)=>a[1]-b[1]).slice(0,12)));
   state.removed.push(old.id);state.harvestedAt[old.id]=Date.now()-regrowMs.tree*2;
   const oldStamp=state.harvestedAt[old.id];
   let tree=null;
   Object.assign(amyActor,home,{residentRouteKey:'amy'});
   for(const o of objects.filter(o=>o.type==='tree'&&!campsiteProtected(o)&&dist(cottage,o)<895&&dist(home,o)<875&&canPlaceScenery(o)).sort((a,b)=>dist(home,a)-dist(home,b))){
    state.removed.push(o.id);state.harvestedAt[o.id]=Date.now()-60000;
    const g=amyWorkTarget(amyActor,'tend');
    if(g?.resource===o&&(amyDryLine(amyActor,g)||awakeningRoute(g,16,amyActor).length)){tree=o;break;}
    state.removed=state.removed.filter(id=>id!==o.id);delete state.harvestedAt[o.id];
   }
   if(!tree)throw Error('No reachable real sapling outside the established clearing');
   save();return {home,tree:tree.id,plantedAt:state.harvestedAt[tree.id],old:old.id,oldStamp};
  },
  establishedProgress(tree){
   return {x:amyActor.x,y:amyActor.y,action:amyTrip.action,stamp:state.harvestedAt[tree],
    tended:state.amyLodging.tended.includes(tree),day:Math.floor(state.daytime/180),
    dry:amyCanStand(amyActor.x,amyActor.y),step:amyActor.anim};
  },
  save
 }; `+key)});
 });
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.residentQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const quiet=await p.evaluate(()=>residentQA.quietDay());
 assert.ok(quiet.noChores&&quiet.scouted&&quiet.away>110&&quiet.stoodDry&&!quiet.nightScout&&quiet.rested&&quiet.atHome&&quiet.food===0,JSON.stringify(quiet));
 console.log('PASS Amy walks without available chores, returns at dusk, consumes no supplies',width,height,quiet);
 const refuge=await p.evaluate(()=>residentQA.threatenedLodgings());
 assert.ok(refuge.wasThreatened&&refuge.walked>75&&refuge.closest>=244&&refuge.escapedAt<65&&refuge.dry&&refuge.safeRefuge&&!refuge.reentered&&refuge.atHome&&refuge.rested&&refuge.foodPreserved,JSON.stringify(refuge));
 console.log('PASS Amy escapes a threatened lodging on foot and returns to rest after it clears',width,height,refuge);
 const setup=await p.evaluate(w=>residentQA.visit(w),who);
 assert.equal(setup.seen,false);assert.equal(setup.allyWarned,false,'Amy must not record Wolf Fang as a threat');assert.ok(setup.amy.find(x=>x.tag==='wolfTrail'&&x.author==='amy'));
 await p.getByRole('button',{name:'Read Amy’s diary',exact:true}).tap();
 await p.getByRole('heading',{name:'Amy’s diary',exact:true}).waitFor();
 assert.match(await p.locator('#modalBody').innerText(),/wolf along the woodland trail/);
 await p.getByRole('button',{name:'Talk to Amy',exact:true}).tap();
 await p.getByRole('heading',{name:'Amy',exact:true}).waitFor();
 assert.match(await p.locator('#modalBody').innerText(),/young trees around camp/);
 const known=await p.evaluate(w=>residentQA.known(w),who);
 assert.ok(known.person.find(x=>x.author==='amy'&&x.via==='diary'));
 assert.ok(known.route.find(x=>x.source==='amy-diary'&&x.animal==='wolf'));
 await p.locator('#closeBtn').tap();
 await p.evaluate(()=>residentQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();
 assert.deepEqual(await p.evaluate(w=>residentQA.known(w),who),known);
 const expired=await p.evaluate(w=>residentQA.renewWolf(w,false),who);
 assert.equal(expired.count,1);assert.equal(expired.observed,expired.note,'waiting must not freshen the record');
 await p.getByRole('button',{name:'Read Amy’s diary',exact:true}).tap();
 assert.equal((await p.evaluate(w=>residentQA.known(w),who)).person.find(e=>e.tag==='wolfTrail').at,expired.note);
 await p.locator('#closeBtn').tap();
 const renewed=await p.evaluate(w=>residentQA.renewWolf(w,true),who);
 assert.equal(renewed.count,1,'renewal replaces the expired record rather than duplicating it');
 assert.ok(renewed.observed>expired.note,'Amy actually observed the staged hostile wolf again');
 assert.equal(renewed.note,renewed.observed,'document renewed actual sighting');
 await p.getByRole('button',{name:'Read Amy’s diary',exact:true}).tap();
 await p.getByRole('heading',{name:'Amy’s diary',exact:true}).waitFor();
 const learnedAgain=await p.evaluate(w=>residentQA.known(w),who);
 const renewedMemory=learnedAgain.person.filter(e=>e.tag==='wolfTrail'&&e.author==='amy');
 assert.deepEqual(renewedMemory.map(e=>[e.at,e.via,e.location]),[[renewed.observed,'diary',renewed.position]]);
 assert.ok(learnedAgain.route.some(e=>e.source==='amy-diary'&&e.observed>known.route.find(r=>r.source==='amy-diary').observed+200));
 const route=await p.evaluate(({who,point})=>residentQA.routeClearance(who,point),{who,point:renewed.position});
 assert.ok(route?.checkedDry&&route.informed>route.control+35,JSON.stringify(route));
 await p.locator('#closeBtn').tap();await p.evaluate(()=>residentQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();
 assert.deepEqual(await p.evaluate(w=>residentQA.known(w),who),learnedAgain);
 console.log('PASS actual diary re-read renews one warning, keeps dry alternate planner route and survives reload',who,route);
 const cell=await p.evaluate(()=>residentQA.cell());
 assert.ok(cell.hidden&&cell.cell.patched&&cell.cell.inspected,JSON.stringify(cell));
 assert.ok(cell.cell.x>=170&&cell.cell.x<=197&&cell.cell.y>=146&&cell.cell.y<=312);
 const fixture=await p.evaluate(()=>residentQA.seedEstablishedCamp());
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 await p.waitForFunction(({tree,home})=>{const a=residentQA.establishedProgress(tree);return a.day===84&&a.dry&&a.step>0&&Math.hypot(a.x-home.x,a.y-home.y)>55;},fixture,{timeout:25000});
 await p.waitForFunction(({tree,plantedAt})=>{const a=residentQA.establishedProgress(tree);return a.tended&&a.stamp<plantedAt;},fixture,{timeout:25000});
 assert.equal(await p.evaluate(({old})=>residentQA.establishedProgress(old).stamp,fixture),fixture.oldStamp,'Do not disturb a permanently cleared tree');
 console.log('PASS Amy resumes real movement and tends a cut tree after loading an established Day 85 save',width,height,await p.evaluate(({tree})=>residentQA.establishedProgress(tree),fixture));
 assert.deepEqual(errors,[]);
 console.log('PASS physical diary at home, attributed warning after reload, private cell work without premature reveal',width,height,who);
 await p.close();
 }
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
