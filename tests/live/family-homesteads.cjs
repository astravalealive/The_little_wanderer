'use strict';
const assert=require('node:assert/strict'), {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{await Promise.all([[390,844],[844,390],[1024,768]].map(async ([width,height])=>{
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 // Keep the ordinary run unseeded. The extra seeded run repeats the
 // previously failing scenery relocation on a fresh browser context.
 const seed=process.env.FAMILY_TRIAL_SEED;
 if(seed!==undefined){
  assert.ok(/^\d+$/.test(seed),'FAMILY_TRIAL_SEED must be an unsigned integer');
  await p.addInitScript(initial=>{
   let rng=initial>>>0;Math.random=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296;};
  },Number(seed));
 }
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const res=await r.fetch(),s=await res.text(),mark=' window.__v127Bridge={';assert.ok(s.includes(mark));
  await r.fulfill({response:res,body:s.replace(mark,`
    const pair=()=>({h:[state.x,state.y],i:[incaActor.x,incaActor.y]});let pointerBefore,pointerAfter;
    gameCanvas.addEventListener('pointerup',()=>{pointerBefore=pair();},true);
    gameCanvas.addEventListener('pointerup',()=>{pointerAfter=pair();});
    window.homeQA={pointer(){return {pointerBefore,pointerAfter};},
      snapshot(){return {who:controlledSibling,r:campDoorRoom?.kind||null,v:visitorRoom,h:[state.x,state.y],i:[incaActor.x,incaActor.y],building:visitorBuilding?.id,door:visitorDoor,grand:{...grandBook.house}};},
      place(id,who){if(campDoorRoom)finishCampDoor();campDoorReadyAt=0;
       const o=familyDoorBuilding(id);if(!o)throw Error('Missing '+id);
       const foot=campDoorFoot(campDoorAdapters().find(q=>q.id===id));
       if(!foot)throw Error('No dry feet '+id);
       const a={x:foot.x,y:foot.y+44};if(!campDoorDryLine(a,foot))throw Error('Blocked approach');
       state.autonomy=false;state.resting=false;state.daytime=45;controlledSibling=who;cameraDetached=false;chartSurvey=false;
       const other={x:1748,y:1845};
       Object.assign(state,who==='haigen'?a:other);
       Object.assign(incaActor,who==='inca'?a:other,{ready:true,room:null,napping:false,moving:false});
       incaMind().position={x:incaActor.x,y:incaActor.y,room:null};incaMindRestored=true;
       // Centre the opening above the controls. The pointer resumes the normal camera.
       Object.assign(cam,{x:o.x+(W/H>1.35?110:0),y:o.y-59});cameraReleaseAt=Infinity;idleTime=0;
       return this.snapshot();},
      click(id){const o=familyDoorBuilding(id),r=gameCanvas.getBoundingClientRect(),z=worldZoom();
       return [r.left+(W*.5+(o.x-cam.x)*z)*r.width/W,r.top+(H*.5+(o.y-65-cam.y)*z)*r.height/H];},
      exit(){const d=visitorDoor,r=gameCanvas.getBoundingClientRect();return d&&[r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];},
      dry(){const a=chartActor();return incaLand(a.x,a.y);},
      traceRaft(initialize=false,stopMid=false){
       state.campClearingDone=true;state.daytime=70;state.autonomy=false;
       if(initialize){
        Object.assign(brianActor,brianHomeFoot,{ready:true,inside:true,path:[],wait:0});
        Object.assign(brianVoyageState(),{port:'home',phase:'moored',progress:0,deck:0});
        state.brianLakeVoyage.port='home';
        Object.assign(grandBook.meal,{slot:1,phase:'ready',dish:'roasted fish',portions:3,served:[],ingredients:['fish']});
       }
       const startHaigen=[state.x,state.y,state.raftAfloat,state.jettyBuilt,state.wood];
       const elapsed=()=>{time+=50;state.residentClock+=50;};
       const phases=[],v=brianVoyageState();let w=0,max=0,water=0;
       for(let j=0;j<2200;j++){
        const prev={x:brianActor.x,y:brianActor.y},was=v.phase;
        elapsed();tickBrian(50);
        if(was===v.phase&&brianActor.ready)max=Math.max(max,dist(prev,brianActor));
        if(v.phase==='afloat'){w++;if(!brianOpenWater(brianActor.x,brianActor.y))water++;}
        if(phases.at(-1)!==v.phase)phases.push(v.phase);
        if(stopMid&&v.phase==='afloat'&&v.progress>=.5)break;
        if(grandBook.meal.served?.includes('brian'))break;
       }
       save();
       return {phases,v:{...v},w,max,water,brian:[brianActor.x,brianActor.y],pot:grandBook.meal.portions,served:[...grandBook.meal.served],unchanged:JSON.stringify(startHaigen)===JSON.stringify([state.x,state.y,state.raftAfloat,state.jettyBuilt,state.wood])};
      },
      raft(){return {...brianVoyageState()};},
      lifecycle(){
       state.campClearingDone=true;state.campTier=5;state.daytime=118;const elapsed=()=>{time+=50;state.residentClock+=50;};
       const g=grandHomeObject();const keep={...grandBook.supplies};
       const tiers=[];
       for(let tier=0;tier<=5;tier++){
        state.campTier=tier;
        tiers.push(familyDryApproach.slice(1,5).every((q,i)=>campDoorDryLine(familyDryApproach[i],q)));
       }
       state.campTier=5;
       if(!g)throw Error('No cottage');
       // Scenario is seeded at safe camp pixels; real resident ticks own movement thereafter.
       for(const [id,x,y] of [['kev',1540,1921],['nanny',1580,1965]]){
        Object.assign(grandBook.actors[id],{x,y,food:80,energy:26});
        Object.assign(grandparents.runtime[id],{pose:'idle',task:null,retry:0});
       }
       Object.assign(brianActor,{x:1592,y:1955,ready:true,inside:false,path:[],wait:0});
       let max=0,steps=0;const prev=Object.fromEntries(['kev','nanny','brian'].map(id=>[id,{...(id==='brian'?brianActor:grandBook.actors[id])}]));
       for(let j=0;j<1800;j++){elapsed();grandparents.tick(50,state.residentClock);tickBrian(50);
        for(const id of ['kev','nanny','brian']){const a=id==='brian'?brianActor:grandBook.actors[id];max=Math.max(max,dist(a,prev[id]));if(dist(a,prev[id])>.1)steps++;prev[id]={x:a.x,y:a.y};}
        if(grandIsIndoors('kev')&&grandIsIndoors('nanny')&&brianActor.inside)break;
       }
       const end={kev:{...grandBook.actors.kev},nanny:{...grandBook.actors.nanny},brian:{...brianActor},
        tasks:[grandparents.runtime.kev.task,grandparents.runtime.nanny.task],inside:[grandIsIndoors('kev'),grandIsIndoors('nanny'),brianActor.inside],max,steps};
       return {end,stock:keep,house:g,tiers};
      }
    };
  `+mark)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.homeQA&&window.__v127UIReady,null,{timeout:65000});
 const tap=async pos=>{assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game',JSON.stringify({width,pos}));await p.touchscreen.tap(...pos);};
 const shots=process.env.HOMESTEAD_QA_OUT;
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 for(const [id,who,building] of [['family-cottage','haigen',280019],['brian-lodge','inca',280020]]){
  const before=await p.evaluate(([i,w])=>homeQA.place(i,w),[id,who]);
  await p.waitForTimeout(300);
  if(shots)await p.screenshot({path:shots+'/'+id+'-outside-'+width+'.png'});
  await tap(await p.evaluate(i=>homeQA.click(i),id));
  await p.waitForFunction(i=>homeQA.snapshot().r===i,id,{timeout:15000});
  let now=await p.evaluate(()=>homeQA.snapshot());assert.equal(now.who,who);assert.equal(now.building,building);
  const pair=who==='haigen'?'i':'h',touch=await p.evaluate(()=>homeQA.pointer());assert.deepEqual(touch.pointerAfter[pair],touch.pointerBefore[pair]);
  if(shots)await p.screenshot({path:shots+'/'+id+'-room-'+width+'.png'});
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  now=await p.evaluate(()=>homeQA.snapshot());assert.equal(now.r,id);assert.equal(now.who,who);assert.equal(now.building,building);
  await tap(await p.evaluate(()=>homeQA.exit()));
  assert.equal((await p.evaluate(()=>homeQA.snapshot())).r,null);
  assert.equal(await p.evaluate(()=>homeQA.dry()),true);
  console.log('PASS real tap, selected sibling, reload and dry exit',width,id);
 }
 if(width===390){
  if(seed!==undefined)await p.waitForFunction(()=>window.__haigenTrailsReady===true,undefined,{timeout:45000});
  const run=await p.evaluate(()=>homeQA.lifecycle());
  console.log('RESIDENT TRIPS',JSON.stringify(run));
  assert.deepEqual(run.tiers,[true,true,true,true,true,true]);assert.deepEqual(run.end.inside,[true,true,true]);assert.ok(run.end.max<22&&run.end.steps>100);
  const crossing=await p.evaluate(()=>homeQA.traceRaft(true,true));
  console.log('RAFT TO MIDLAKE',JSON.stringify(crossing));
  assert.equal(crossing.v.phase,'afloat');assert.ok(crossing.w>40&&crossing.max<8&&crossing.unchanged);assert.equal(crossing.water,0);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const resumed=await p.evaluate(()=>homeQA.raft());assert.equal(resumed.phase,'afloat');assert.ok(resumed.progress>=crossing.v.progress-.001&&resumed.progress<.72);
  const served=await p.evaluate(()=>homeQA.traceRaft());
  console.log('RAFT ARRIVAL AND SUPPER',JSON.stringify(served));
  assert.deepEqual(served.served,['brian']);assert.equal(served.pot,2);assert.equal(served.v.port,'camp');assert.equal(served.v.phase,'moored');
  assert.ok(served.unchanged&&served.phases.includes('disembark'));
 }
 assert.deepEqual(errors,[]);
 await p.close();
}));}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
