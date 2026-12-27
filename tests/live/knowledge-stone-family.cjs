'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8873/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const br=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 const p=await br.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)}); p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,300))});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.equal(raw.split(mark).length,2);
  await r.fulfill({response,body:raw.replace(mark,`
  window.stoneQA={
   prep(){
    pageSuspended=true;state.autonomy=false;state.daytime=53;state.campClearingDone=true;state.campTier=5;
    state.jager={version:1,phase:'bonded'};
    Object.assign(brianActor,{x:1532,y:1932,ready:true,inside:false,path:[],wait:0});
    return {r:{...ruins},d:dist(brianActor,ruins)};
   },
   userWay(who){
    controlledSibling=who;const a=who==='inca'?incaActor:state;
    Object.assign(a,{x:ruins.x+88,y:ruins.y+77,ready:true,room:null,moving:false});
    runeResearchPanel();
   },
   brian(){
    const a=brianActor,first={x:a.x,y:a.y};let total=0,max=0,dry=true,steps=0;
    for(let i=0;i<1300&&!reflectedToday('brian');i++){
     const q={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickBrian(50);
     const d=dist(q,a);max=Math.max(max,d);total+=d;if(d>.01){steps++;dry&&=incaLand(a.x,a.y);}
    }
    const reflected=reflectedToday('brian'),end={x:a.x,y:a.y},gap=dist(a,ruins);
    for(let i=0;i<1450&&!Object.keys(loreBook('brian')).length;i++){
     time+=50;state.residentClock+=50;tickBrian(50);
    }
    return {reflected,first,end,gap,total,max,dry,steps,lesson:stoneTeachings('brian'),dog:state.jager?.phase,brianJourney,brianRun:residentLoreRuns.brian};
   },
   amy(){
    const a=amyActor;
    Object.assign(a,{x:ruins.x-238,y:ruins.y+280,ready:true,residentRouteKey:'amy',wait:0});
    Object.assign(residentBook.actors.amy.needs,{food:90,energy:95,health:100});
    Object.assign(amyTrip,{action:null,path:null,retry:0,holdUntil:0});
    let max=0,total=0,dry=true;const at={x:a.x,y:a.y};
    for(let i=0;i<850&&!Object.keys(loreBook('amy')).length;i++){
     const q={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickAmy(50);
     const d=dist(q,a);total+=d;max=Math.max(max,d);if(d>.01)dry&&=amyCanStand(a.x,a.y);
    }
    return {at,end:{x:a.x,y:a.y},gap:dist(a,ruins),total,max,dry,lessons:stoneTeachings('amy'),run:residentLoreRuns.amy};
   },
   extra(){
    const answers={};state.daytime=53;state.residentClock+=16000;
    state.food=8; // Supper is already stocked; this case exercises a genuinely idle resident.
    grandparents.tick(0,state.residentClock);
    for(const id of ['nanny','kev']){
     const a=grandBook.actors[id],r=grandparents.runtime[id];
     const other=grandBook.actors[id==='kev'?'nanny':'kev'];other.energy=25;
     // The fixture relocates residents, so discard any route traced from their previous position.
     for(const key of ['kev','nanny']){delete residentLoreRuns[key];delete residentLoreBackoff[key];}
     Object.assign(a,{x:ruins.x-238,y:ruins.y+280,energy:99,food:99});
     Object.assign(r,{task:null,retry:0,pose:'idle'});
     let total=0,max=0,dry=true;
     for(let i=0;i<1250&&!Object.keys(loreBook(id)).length;i++){
      const q={x:a.x,y:a.y};time+=50;state.residentClock+=50;grandparents.tick(50,state.residentClock);
      const d=dist(q,a);total+=d;max=Math.max(max,d);if(d>.02)dry&&=grandStand(a.x,a.y);
     }
     answers[id]={dry,total,max,lesson:stoneTeachings(id),gap:dist(a,ruins),task:r.task,available:!!grandparents.meal?.available(id),cooking:!!grandparents.meal?.canCook()};
    }
    state.daytime=61; // The mage is an outsider; historic knowledge is retained.
    delete residentLoreRuns.niko;delete residentLoreBackoff.niko;
    const wolf=beasts.find(isWolfFang);Object.assign(wolf,wolfFangStonePost(),{guardRoutine:null,guardTarget:null,guardVisitor:null,visitorScanAt:0,cooldown:0});
    const inside=[[88,77],[-88,77],[113,38],[-115,38],[0,116]].map(([x,y])=>({x:ruins.x+x,y:ruins.y+y})).find(p=>wolfFangLand(p.x,p.y)&&nicoGround(p.x,p.y)&&autoStand(p.x,p.y));
    if(!inside)throw Error('No dry visitor approach');
    Object.assign(nico,inside,{ready:true,action:'idle',followTime:0,greeted:false,wait:0,target:null,route:[],goal:null,search:null});
    let total=0,max=0,dry=true,chased=false;
    state.x=ruins.x-400;state.y=ruins.y+520;
    for(let i=0;i<900&&dist(nico,ruins)<FENRIR_CLEAR;i++){
     const q={x:nico.x,y:nico.y};time+=50;state.residentClock+=50;updateWolfFang(wolf,50);updateNico(50);
     const d=dist(q,nico);total+=d;max=Math.max(max,d);if(d>.02)dry&&=nicoGround(nico.x,nico.y)&&wolfFangLand(nico.x,nico.y);
     chased||=wolf.mode==='guardianCharge'&&wolf.guardVisitor===nico;
    }
    answers.niko={dry,total,max,lesson:stoneTeachings('niko'),gap:dist(nico,ruins),chased,denied:!residentStudyStone('niko',{...inside},'runes'),mind:residentBook.actors.niko.memory.some(e=>e.tag==='stoneLesson'&&e.via==='firsthand')};
    answers.family=Object.fromEntries(['haigen','inca','amy','kev','nanny','brian','ironside'].map(id=>[id,residentBook.actors[id].familyIdentity]));
    answers.notFamily=residentBook.actors.niko.familyIdentity===undefined;
    return answers;
   },
   check(){pageSuspended=true;return {moments:state.stoneMemorial,brian:stoneTeachings('brian'),amy:stoneTeachings('amy'),realms:ancestralLore.filter(e=>e[3]==='realm lore').length,dog:state.jager?.phase,role:residentBook.actors.ironside.familyIdentity};}
  };
 `+mark)});
 });
 const ready=()=>p.waitForFunction(()=>window.stoneQA&&window.__haigenWorldReady&&window.__v127UIReady,null,{timeout:110000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 // Complete the real opening before the accelerated fixture freezes the game.
 await p.waitForFunction(()=>{const opening=document.getElementById('woodlandOpening');return !opening||opening.hidden||getComputedStyle(opening).pointerEvents==='none';},undefined,{timeout:60000});
 console.log('prep',await p.evaluate(()=>stoneQA.prep()));
 for(const who of ['haigen','inca']){
  await p.evaluate(w=>stoneQA.userWay(w),who);
  await p.getByRole('button',{name:'Pay respects to Grandad'}).tap();
  await p.getByText('I took some time to remember him today.').waitFor();
 }
 await p.getByText('Ask about the Nine Realms').tap();
 await p.getByRole('button',{name:'Helheim (Hel)',exact:true}).tap();
 await p.getByText('The stone names no road or person there.',{exact:false}).waitFor();
 await p.evaluate(()=>document.getElementById('overlay').classList.remove('open'));
 const b=await p.evaluate(()=>stoneQA.brian());console.log('Brian',b);
 assert.ok(b.reflected&&b.gap<165&&b.steps>80&&b.total>1000&&b.max<=5.3&&b.dry);
 assert.ok(b.lesson.some(e=>e.topic==='Ships'));assert.equal(b.dog,'bonded');
 const a=await p.evaluate(()=>stoneQA.amy());console.log('Amy',a);
 assert.ok(a.gap<165&&a.total>100&&a.max<5&&a.dry);assert.equal(a.lessons[0]?.topic,'Foraging');
 const extra=await p.evaluate(()=>stoneQA.extra());console.log('Extra',extra);
 for(const id of ['nanny','kev']){
  const e=extra[id];assert.ok(e.lesson.length&&e.dry&&e.gap<165&&e.total>100&&e.max<5,JSON.stringify(e));
 }
 assert.ok(extra.niko.dry&&extra.niko.chased&&extra.niko.denied&&extra.niko.gap>=335&&extra.niko.total>100&&extra.niko.max<=6.51,JSON.stringify(extra.niko));
 assert.equal(extra.niko.lesson.length,0);assert.equal(extra.niko.mind,false);
 assert.ok(extra.notFamily&&extra.family.ironside.relations.some(e=>e.id==='haigen'&&e.relation==='son'));
 assert.ok(extra.family.haigen.relations.some(e=>e.id==='inca'&&e.relation==='older sister'));
 assert.ok(extra.family.brian.relations.some(e=>e.id==='kev')&&extra.family.nanny.self);

 const baseline=await p.evaluate(()=>stoneQA.check());assert.equal(baseline.realms,9);
 assert.deepEqual(Object.keys(baseline.moments).sort(),['brian','haigen','inca']);
 await p.reload({waitUntil:'commit',timeout:90000});await p.waitForFunction(()=>window.stoneQA,null,{timeout:90000});
 assert.deepEqual(await p.evaluate(()=>stoneQA.check()),baseline);
 assert.deepEqual(errors,[]);
 console.log('PASS Brian and Amy walked to the stone; independent study and optional reflections persist; Jager and pre-rescue Ironside unchanged');
 }finally{await br.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

