'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),raw=await res.text(),marker=' // Assess the Vale before any startup migration or autosave';assert.equal(raw.split(marker).length,2);const src=raw.replace(marker,' window.__qaPracticalAtLoad=structuredClone(state.siblingPracticalSkills??null);\n'+marker),at=' window.__v127Bridge={';assert.equal(src.split(at).length,2);
   await r.fulfill({response:res,body:src.replace(at,`
    let picked=null,tree=null;
    const openedOrders=structuredClone(state.teamOrders),openedCracks=structuredClone(state.boulderHits);
    window.ordersQA={
     saved:()=>openedOrders,
     savedCrack:id=>openedCracks[id]||0,
     liveFrame(on){pageSuspended=!on;},
     init(kind){
      pageSuspended=true;state.daytime=50;state.autonomy=false;state.resting=false;state.campClearingDone=true;state.wood=0;
      controlledSibling='haigen';Object.assign(state,{x:1540,y:1406});
      const a=incaActor,k=grandBook.actors.kev;
      const findAway=p=>[[0,146],[146,0],[-146,0],[0,-146],[90,115],[-90,-115]].map(([x,y])=>({x:p.x+x,y:p.y+y})).find(q=>autoStand(q.x,q.y));
      if(kind==='tree'){
       tree=objects.filter(o=>o.type==='tree'&&teamSceneryOK(o)&&campDistance(o.x,o.y)<905&&
        !campDanger(o.x,o.y)&&kevGroundApproach(k,o)&&findAway(o))
        .sort((a,b)=>dist(a,cottage)-dist(b,cottage)).find(o=>
         dist(o,cottage)>180&&dist(o,woodPlot)>190&&dist(o,gardenPlot)>300&&dist(o,firstFire)>150);
       picked=tree; 
      }else{
       picked=woodlandDetails.filter(o=>looseWoodReady(o)&&teamCollectible({kind:'log',id:o.seed})&&
        !campDanger(o.x,o.y)&&findAway(o)).sort((a,b)=>dist(a,cottage)-dist(b,cottage))
        .find(o=>dist(o,woodPlot)>250&&dist(o,gardenPlot)>270&&dist(o,cottage)>245&&dist(o,firstFire)>160);
      }
      if(!picked)return null;
      const start=findAway(picked);Object.assign(a,start,{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,foodPause:0});
      Object.assign(incaMind().needs,{hunger:85,energy:90,health:100});
      Object.assign(k,start,{food:86,energy:90});
      Object.assign(grandparents.runtime.kev,{task:null,pose:'idle'});
      cam.x=picked.x;cam.y=picked.y-38;cameraDetached=true;cameraZoom=.86;cameraLastPanAt=performance.now();
      const scr=(x,y)=>{
       const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
       return {x:r.left+(W/2+(x-cam.x)*z)*r.width/W,y:r.top+(H/2+(y-cam.y)*z)*r.height/H};
      };
      const empty=[[80,109],[-80,109],[92,72],[-92,72],[67,143],[-67,143]]
       .map(([x,y])=>({x:picked.x+x,y:picked.y+y})).find(q=>!teamTapSelect(q.x,q.y));
      teamSelection=null;
      if(!empty)return null;
      draw();return {at:scr(picked.x,picked.y-(kind==='tree'?30:2)),empty:scr(empty.x,empty.y),point:[picked.x,picked.y],start};
     },
     initBerries(){
      pageSuspended=true;state.daytime=49;state.autonomy=false;state.resting=false;state.campClearingDone=true;
      state.weather.rain=0;state.weather.wetness=0;state.berries=4;state.teamOrders=[];
      controlledSibling='inca';Object.assign(state,{x:1540,y:1406});
      const a=amyActor,n=residentBook.actors.amy.needs;
      const startFor=o=>[[0,135],[135,0],[-135,0],[0,-135],[95,95],[-95,95]]
       .map(([x,y])=>({x:o.x+x,y:o.y+y})).find(v=>{
        if(!amyCanStand(v.x,v.y)||campDanger(v.x,v.y))return false;
        const spot=kevGroundApproach(v,o,amyCanStand);
        return spot&&amyDryLine(v,spot)&&dist(v,spot)>70;
       });
      picked=objects.filter(o=>o.type==='bush'&&teamSceneryOK(o)&&!campDanger(o.x,o.y)&&berryReady(o)&&
        dist(o,cottage)<900&&dist(o,cottage)>660&&dist(o,woodPlot)>195&&dist(o,gardenPlot)>250&&
        dist(o,firstFire)>155&&startFor(o)).sort((a,b)=>dist(a,cottage)-dist(b,cottage))[0];
      if(!picked)return null;
      const start=startFor(picked);Object.assign(a,start,{ready:true,room:null,wait:0,target:null});
      Object.assign(n,{energy:90,health:100,food:87});
      // Isolate this marked-work/fatigue trial from a prior autonomous
      // Knowledge Stone outing still active when the disposable save loaded.
      delete residentLoreRuns.amy;residentLoreBackoff.amy=state.residentClock+90000;
      Object.assign(amyTrip,{action:'gather',goal:null,path:null,retry:0,holdUntil:0,completes:0,observeAt:Infinity});
      state.amyLodging.berries=0;
      Object.assign(incaActor,{x:1540,y:1406,ready:true,room:null});
      Object.assign(cam,{x:picked.x,y:picked.y-42});cameraDetached=true;cameraZoom=.86;cameraLastPanAt=performance.now();
      draw();const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {id:picked.id,at:{x:r.left+(W/2+(picked.x-cam.x)*z)*r.width/W,y:r.top+(H/2+(picked.y-7-cam.y)*z)*r.height/H}};
     },
     initIncaForage(kind,clean=false){
      pageSuspended=true;state.daytime=31;state.autonomy=false;state.resting=false;state.campClearingDone=true;state.teamOrders=[];teamSelection=null;
      controlledSibling='haigen';Object.assign(state,{x:1540,y:1406});state.berries=4;
      const a=incaActor,m=incaMind();if(clean){state.fieldKnowledge={haigen:[],inca:[]};m.memories=[];}
      Object.assign(m.needs,{energy:94,hunger:92,health:100});residentBook.actors.amy.needs.energy=20;
      const opts=o=>Array.from({length:12},(_,i)=>({x:o.x+130*Math.cos(i*Math.PI/6),y:o.y+130*Math.sin(i*Math.PI/6)}));
      const start=o=>opts(o).find(q=>incaLand(q.x,q.y)&&autoStand(q.x,q.y)&&!campDanger(q.x,q.y)&&incaWatchLine(q,o));
      // Choose a real dry resource which the actual tap selector identifies,
      // not an injected fake plant or a new item handed to the actor.
      const options=objects.filter(o=>o.type===kind&&teamCollectible({kind,id:o.id})&&dist(o,state)>450&&dist(o,state)<900&&dist(o,cottage)>300&&!campDanger(o.x,o.y)&&start(o)).sort((q,r)=>dist(q,state)-dist(r,state));
      // The art stall has explicit foreground tap priority. A directly
      // selectable plant behind its actual hit rectangle is not an exposed
      // test target (flower 1440 can move here as scenery sizes vary).
      const stallCovers=o=>Math.abs(o.x-artCart.x)<=60&&o.y-7>=artCart.y-130&&o.y-7<=artCart.y+11;
      picked=options.find(o=>{if(stallCovers(o))return false;teamTapSelect(o.x,o.y-7);return teamSelection?.kind===kind&&teamSelection.id===o.id;});teamSelection=null;
      if(!picked)return null;
      Object.assign(a,start(picked),{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,route:null,foodPause:0});
      Object.assign(cam,{x:picked.x,y:picked.y-38});cameraDetached=true;cameraZoom=.86;cameraLastPanAt=performance.now();draw();
      const flower=kind==='flower'?flowerKind(picked).name:null;
      if(flower)state.discoveries=state.discoveries.filter(n=>n!==flower); // disposable first-discovery fixture
      // Seed only this isolated fixture with a previously heard/legacy same-cell
      // note. Actual successful marked work must replace it, not duplicate it.
      if(kind==='mushroom'||kind==='flower'){
       const lesson=kind==='flower'?'flowers':'mushrooms',cx=Math.round(picked.x/120),cy=Math.round(picked.y/120),key=lesson+':'+cx+':'+cy;
       const x=cx*120+(picked.x===cx*120+5?-5:5),y=cy*120+(picked.y===cy*120+5?-5:5);
       const note={key,kind:lesson,x,y,detail:kind==='flower'?'Haigen told me about this nearby cell.':'Older standing-point note.',source:kind==='flower'?'haigen':'legacy',at:1};
       state.fieldKnowledge.inca=fieldBook('inca').filter(e=>e?.key!==key);fieldBook('inca').push(note);
       if(kind==='flower'){state.fieldKnowledge.haigen=fieldBook('haigen').filter(e=>e?.key!==key);fieldBook('haigen').push({...note,source:'experience',detail:'Haigen’s prior fixture lesson.'});}
      }
      return {id:picked.id,point:{x:picked.x,y:picked.y},at:this.mapTap(picked,7),flower,medicinal:kind==='mushroom'&&medicinalMushroom(picked),before:this.provenance()};
     },
     tooFarMarkedProof(){
      const j=state.teamOrders.find(j=>j.actor==='inca'&&j.ref.id===picked.id),before=this.provenance();
      if(!j)throw Error('Missing actual assigned job');
      const distance=dist(incaActor,picked),ran=teamFinish(j,picked,'inca');
      return {distance,ran,before,after:this.provenance()};
     },
     fieldTalkProbe(){
      // The selected berry lesson was earned by the real marked job just
      // executed. Position a disposable nearby meeting; never invent a lesson.
      pageSuspended=true;const a=incaActor,m=incaMind(),learned=fieldBook('inca').find(e=>e.kind==='berries'&&e.x===picked.x&&e.y===picked.y&&e.source==='experience');
      if(!learned)throw Error('Missing firsthand marked berry lesson');
      const start={x:a.x,y:a.y},point=Array.from({length:16},(_,i)=>({x:a.x+63*Math.cos(i*Math.PI/8),y:a.y+63*Math.sin(i*Math.PI/8)})).find(q=>autoStand(q.x,q.y)&&grandMindClear(a,q)&&!campDanger(q.x,q.y));
      if(!point)throw Error('No safe local meeting');
      state.daytime=31;state.autonomy=true;state.resting=false;state.playerInstruction=null;controlledSibling='haigen';
      Object.assign(state,point,{hunger:92,energy:92,health:100});Object.assign(a,{room:null,napping:false,nightRest:false,activity:null,target:null,foodPause:0});
      Object.assign(m.needs,{energy:92,hunger:92,health:100});residentBook.actors.haigen.memory=[];residentBook.actors.inca.memory=[];siblingTalk=null;haigenLeisure=null;incaLeisure=null;
      const count=()=>fieldBook('haigen').filter(e=>e.key===learned.key).length,initial=count();
      const sourceBefore=structuredClone(learned);
      Object.assign(state,{x:start.x+800,y:start.y});const remote=!pendingSiblingFieldLesson();Object.assign(state,point);
      const pending=pendingSiblingFieldLesson();if(!pending)throw Error('No real local field conversation');
      sharedEncounterCheck=1000;const proposed=sharedEncounter(1,a,m)&&!!siblingTalk;
      sharedEncounter(1,a,m);
      const opener=siblingTalk?.active?.[0]==='haigen'&&count()===initial;
      state.autonomy=false;sharedEncounter(10000,a,m);const interrupted=count()===initial&&!siblingTalk;
      state.autonomy=true;sharedEncounterCheck=1000;sharedEncounter(1,a,m);sharedEncounter(1,a,m);
      sharedEncounter(10000,a,m);const spoken=siblingTalk?.active?.[0]==='inca',received=fieldBook('haigen').find(e=>e.key===learned.key);
      const transferred=count()===initial+1,sourceAfter=structuredClone(fieldBook('inca').find(e=>e.key===learned.key));
      const duplicate=learnSiblingFieldLesson(pending);const noRepeat=!pendingSiblingFieldLesson();
      siblingTalk=null;state.autonomy=false;save();
      return {remote,proposed,opener,interrupted,spoken,transferred,received,sourceBefore,sourceAfter,duplicate,noRepeat,pending};
     },
     provenance(){
      return {practical:[siblingPracticalSkills('haigen'),siblingPracticalSkills('inca')],actions:haigenMind.actions,books:structuredClone(state.fieldKnowledge||{}),memories:incaMind().memories.filter(m=>m.kind==='marked-work'),berries:state.berries,mushrooms:state.mushrooms,medicinal:state.medicinalMushrooms,herbs:{...state.herbs},journal:[...state.memories],player:[state.x,state.y]};
     },
     initRock(id=null){
      pageSuspended=true;state.daytime=15;state.autonomy=false;state.resting=false;state.campClearingDone=true;
      controlledSibling='haigen';Object.assign(state,{x:1540,y:1406});
      const a=grandBook.actors.kev;
      const findStart=o=>[[0,170],[170,0],[-170,0],[0,-170],[120,120],[-120,120]].map(([x,y])=>({x:o.x+x,y:o.y+y}))
       .find(q=>{
        const stand=teamRockApproach(q,o);
        if(!stand||dist(q,stand)<70)return false;
        return Array.from({length:12},(_,i)=>({x:q.x+(stand.x-q.x)*i/11,y:q.y+(stand.y-q.y)*i/11}))
         .every(v=>grandStand(v.x,v.y)&&!campDanger(v.x,v.y));
       });
      picked=objects.filter(o=>o.type==='rock'&&(id===null||o.id===id)&&teamSceneryOK(o)&&
        campDistance(o.x,o.y)<920&&dist(o,woodPlot)>190&&dist(o,gardenPlot)>300&&dist(o,firstFire)>155&&!campDanger(o.x,o.y)&&findStart(o))
       .sort((a,b)=>dist(a,cottage)-dist(b,cottage))[0];
      if(!picked)return null;
      Object.assign(a,findStart(picked),{food:87,energy:92});
      Object.assign(grandparents.runtime.kev,{task:null,pose:'idle'});state.stone=9;
      state.tools.pickaxe=id===null?0:1;
      Object.assign(cam,{x:picked.x,y:picked.y-38});cameraDetached=true;cameraZoom=.86;cameraLastPanAt=performance.now();
      draw();return {id:picked.id,at:this.mapTap(picked,14)};
     },
     mapTap(o,raise){
      const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {x:r.left+(W/2+(o.x-cam.x)*z)*r.width/W,y:r.top+(H/2+(o.y-raise-cam.y)*z)*r.height/H};
     },
     rockState(id){
      return {...this.read(),stone:state.stone,cracks:state.boulderHits[id]||0,broken:state.removed.includes(id),
       pieces:state.stoneDrops.filter(o=>o.source===id).map(o=>o.id)};
     },
     rockWork(id,n,first=false){
      state.tools.pickaxe=1;
      const a=grandBook.actors.kev;
      let walked=0,maxStep=0,dry=true;
      for(let i=0;i<n&&state.teamOrders.length;i++){
       const old={x:a.x,y:a.y};
       state.residentClock+=50;time+=50;teamScanOrders();grandparents.tick(50,state.residentClock);
       const step=dist(a,old);walked+=step;maxStep=Math.max(maxStep,step);
       dry=dry&&grandStand(a.x,a.y);
       if(first&&state.boulderHits[id]>0)break;
      }
      return {...this.rockState(id),walked,maxStep,dry};
     },
     oneStone(id){
      const o=state.stoneDrops.find(d=>d.source===id&&walkingLakeLevel(d.x,d.y)>=1);
      if(!o)return null;
      const nearby=[[0,99],[99,0],[-99,0],[0,-99],[78,78]].map(([x,y])=>({x:o.x+x,y:o.y+y}))
       .find(q=>incaLand(q.x,q.y)&&autoStand(q.x,q.y)&&!campDanger(q.x,q.y));
      if(!nearby)return null;
      picked=o;Object.assign(incaActor,nearby,{ready:true,room:null,napping:false,nightRest:false,activity:null,target:null,foodPause:0});
      Object.assign(incaMind().needs,{energy:93,hunger:90,health:100});
      pageSuspended=true;state.autonomy=false;controlledSibling='haigen';Object.assign(state,{x:1540,y:1406});
      Object.assign(cam,{x:o.x,y:o.y-35});cameraDetached=true;cameraLastPanAt=performance.now();
      draw();return {id:o.id,at:this.mapTap(o,1)};
     },
     berryStamp:id=>state.harvestedAt[id]||0,
     berryState(){
      return {...this.read(),berries:state.berries,picked:picked&&!berryReady(picked),
       bushRemoved:state.removed.includes(picked?.id),bag:state.amyLodging.berries,amy:[amyActor.x,amyActor.y],
       inca:[incaActor.x,incaActor.y],amyFood:residentBook.actors.amy.needs.food};
     },
     amyStatus(free){
      Object.assign(amyTrip,{action:null,goal:null,path:null,completes:0,retry:0});
      residentBook.actors.amy.needs.energy=free?90:30;
      teamScanOrders();return this.berryState();
     },
     amyWork(n){
      let walked=0,maxStep=0,dry=true;
      for(let i=0;i<n&&state.teamOrders.length;i++){
       const old={x:amyActor.x,y:amyActor.y};
       state.residentClock+=50;time+=50;teamScanOrders();tickAmy(50);
       const step=dist(old,amyActor);walked+=step;maxStep=Math.max(maxStep,step);dry=dry&&amyCanStand(amyActor.x,amyActor.y);
      }
      return {...this.berryState(),walked,maxStep,dry};
     },
     inspectFrame(){
      const drawn=[],saved=ctx.fillText;
      ctx.fillText=function(text,x,y,maxWidth){
       if(/^(Assigned:|Needs pickaxe$|Waiting for worker$)/.test(text))
        drawn.push({text,x,y,width:Math.min(ctx.measureText(text).width,maxWidth||Infinity)});
       return saved.apply(this,arguments);
      };
      try{worldActionPrompt=null;draw();drawWorldActionPrompt(performance.now());}finally{ctx.fillText=saved;}
      return {drawn,verb:teamOrderVerb(),orders:this.read().orders};
     },
     cancelProof(blocked=false){window.__haigenSaveWriteBlocked=blocked;return {read:this.read(),raw:localStorage.getItem('wandererV127PreviewSave'),route:!!incaActor.route?.length,inca:[incaActor.x,incaActor.y],kevTask:grandparents.runtime.kev.task?.ground?.kind||null,tool:state.equipped};},
     noMarkedStep(){const a=incaActor,old={x:a.x,y:a.y};const ran=teamWalkOrder('inca',50);return {ran,moved:dist(a,old),wood:state.wood};},
     kevEnergy(n){grandBook.actors.kev.energy=n;},
     readyKev(){
      Object.assign(grandBook.actors.kev,{energy:90,food:86});
      Object.assign(grandparents.runtime.kev,{task:null,pose:'idle'});
      teamScanOrders();
      return this.read();
     },
     read(){
      return {selected:teamSelection&&teamOrderKey(teamSelection),verb:teamOrderVerb(),wood:state.wood,
       orders:state.teamOrders.map(j=>[j.ref.kind,j.ref.id,j.actor]),
       player:[state.x,state.y],tree:tree?state.removed.includes(tree.id):null};
     },
     step(kind,n){
      const worker=kind==='tree'?grandBook.actors.kev:incaActor;
      const distances=[];let walked=0,max=0;
      for(let i=0;i<n;i++){
       const x=worker.x,y=worker.y;time+=50;teamScanOrders();
       if(kind==='tree'){state.residentClock+=50;grandparents.tick(50,state.residentClock);}else teamWalkOrder('inca',50);
       const d=Math.hypot(worker.x-x,worker.y-y);walked+=d;max=Math.max(max,d);
       if(!state.teamOrders.length){distances.push(dist(worker,picked));break;}
      } 
      return {...this.read(),walked,max,distances};
     }
    };
   `+at)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.ordersQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const chip=async text=>{
   const f=await p.evaluate(()=>ordersQA.inspectFrame());
   assert.equal(f.verb,text,JSON.stringify(f));
   const button=p.getByRole('button',{name:text,exact:true});
   await button.waitFor({timeout:5000});
   assert.ok(await button.evaluate(b=>{
    const l=b.querySelector('.action-verb'),box=b.getBoundingClientRect(),ink=l?.getBoundingClientRect();
    return !!ink&&ink.left>=box.left&&ink.right<=box.right&&ink.top>=box.top&&ink.bottom<=box.bottom&&
     l.scrollWidth<=l.clientWidth+1&&l.scrollHeight<=l.clientHeight+1;
   }),'status button text fits');
   assert.ok(f.drawn.some(d=>d.text===text&&d.x-d.width/2>=0&&d.x+d.width/2<=width&&d.y>0&&d.y<height),JSON.stringify(f));
   return f;
  };
  const l=await p.evaluate(()=>ordersQA.init('log'));assert.ok(l);
  await p.touchscreen.tap(l.at.x,l.at.y);
  assert.match((await p.evaluate(()=>ordersQA.read())).selected??'',/^log:/);
  assert.equal((await p.evaluate(()=>ordersQA.read())).verb,'Collect');
  assert.equal((await p.evaluate(()=>ordersQA.read())).orders.length,0);
  await p.touchscreen.tap(l.empty.x,l.empty.y);
  assert.equal((await p.evaluate(()=>ordersQA.read())).selected,null);
  await p.touchscreen.tap(l.at.x,l.at.y);
  await p.locator('#interactBtn').tap();
  const queued=await p.evaluate(()=>ordersQA.read());assert.equal(queued.orders.length,1);assert.equal(queued.wood,0);
  assert.equal(queued.orders[0][2],'inca');
  await p.touchscreen.tap(l.at.x,l.at.y);
  const logStatus=await chip('Assigned: Inca');assert.deepEqual(logStatus.orders,queued.orders);
  await p.locator('#interactBtn').tap();assert.deepEqual((await p.evaluate(()=>ordersQA.read())).orders,queued.orders,'status action must not duplicate the exact job');
  assert.equal((await p.evaluate(()=>ordersQA.read())).wood,0);
  await p.touchscreen.tap(l.at.x,l.at.y);await p.touchscreen.tap(l.empty.x,l.empty.y);
  assert.equal((await p.evaluate(()=>ordersQA.read())).selected,null);
  assert.deepEqual((await p.evaluate(()=>ordersQA.read())).orders,queued.orders);
  // Explicit cancel is separate from deselection, and a failed save leaves
  // both the exact queued order and the raw save untouched.
  const begun=await p.evaluate(()=>ordersQA.step('log',4));assert.ok(begun.walked>4&&begun.orders.length===1&&begun.wood===0);
  await p.touchscreen.tap(l.at.x,l.at.y);await chip('Assigned: Inca');
  const cancel=p.getByRole('button',{name:'Cancel job',exact:true});await cancel.waitFor({timeout:5000});
  const beforeCancel=await p.evaluate(()=>ordersQA.cancelProof(true));assert.ok(beforeCancel.route);
  await cancel.tap();const refused=await p.evaluate(()=>ordersQA.cancelProof(false));
  assert.deepEqual(refused.read.orders,beforeCancel.read.orders);assert.equal(refused.raw,beforeCancel.raw);assert.equal(refused.read.wood,0);assert.equal(refused.route,true);
  await cancel.tap();const cancelled=await p.evaluate(()=>ordersQA.cancelProof());
  assert.deepEqual(cancelled.read.orders,[]);assert.equal(cancelled.read.selected,null);assert.equal(cancelled.read.wood,0);assert.equal(cancelled.route,false);assert.equal(cancelled.tool,beforeCancel.tool);
  assert.deepEqual(JSON.parse(cancelled.raw).teamOrders,[]);assert.deepEqual(await p.evaluate(()=>ordersQA.noMarkedStep()),{ran:false,moved:0,wood:0});
  await p.touchscreen.tap(l.at.x,l.at.y);await p.locator('#interactBtn').tap();assert.deepEqual((await p.evaluate(()=>ordersQA.read())).orders,queued.orders);
  console.log('Actual cancel mid-walk, failed-write rollback, no tool swing, exact reissue',width,height);
  const logMemoryBefore=await p.evaluate(()=>ordersQA.provenance());
  const collect=await p.evaluate(()=>ordersQA.step('log',1400));
  const logMemoryAfter=await p.evaluate(()=>ordersQA.provenance());
  assert.equal(logMemoryAfter.memories.length,logMemoryBefore.memories.length+1);
  assert.match(logMemoryAfter.memories.at(-1).thought,/marked fallen log/);assert.deepEqual(logMemoryAfter.practical[0],logMemoryBefore.practical[0]);assert.equal(logMemoryAfter.practical[1].woodcraft,logMemoryBefore.practical[1].woodcraft+1);

  assert.equal(collect.orders.length,0,JSON.stringify(collect));assert.equal(collect.wood,2);assert.ok(collect.walked>50&&collect.max<12,JSON.stringify(collect));
  assert.deepEqual(collect.player,[1540,1406]);
  const t=await p.evaluate(()=>ordersQA.init('tree'));assert.ok(t);
  await p.touchscreen.tap(t.at.x,t.at.y);
  assert.match((await p.evaluate(()=>ordersQA.read())).selected??'',/^tree:/);
  assert.equal((await p.evaluate(()=>ordersQA.read())).verb,'Cut down');
  await p.evaluate(()=>ordersQA.liveFrame(true));
  await p.getByRole('button',{name:/Cut down/i}).waitFor({timeout:4500});
  await p.evaluate(()=>ordersQA.liveFrame(false));
  if(process.env.ORDERS_OUT)await p.screenshot({path:process.env.ORDERS_OUT+'/tree-'+width+'.png'});
  await p.locator('#interactBtn').tap();
  assert.equal((await p.evaluate(()=>ordersQA.read())).tree,false);
  await p.evaluate(()=>ordersQA.readyKev());
  await p.touchscreen.tap(t.at.x,t.at.y);
  const assigned=await chip('Assigned: Kev');
  assert.equal(assigned.orders.length,1,'inspection never reissues or changes the order');
  if(process.env.ORDERS_OUT)await p.screenshot({path:process.env.ORDERS_OUT+'/assigned-'+width+'.png'});
  await p.evaluate(()=>ordersQA.kevEnergy(20));
  const stale=await chip('Waiting for worker');
  assert.equal(stale.orders[0][2],'kev','display validates stale ownership without changing scheduling');
  await p.evaluate(()=>ordersQA.kevEnergy(90));
  await p.touchscreen.tap(t.empty.x,t.empty.y);
  const cleared=await p.evaluate(()=>ordersQA.inspectFrame());
  assert.equal(cleared.verb,'');assert.deepEqual(cleared.drawn,[]);assert.deepEqual(cleared.orders,assigned.orders);

  const adultBefore=await p.evaluate(()=>ordersQA.provenance());const chopped=await p.evaluate(()=>ordersQA.step('tree',1400));assert.deepEqual((await p.evaluate(()=>ordersQA.provenance())).practical,adultBefore.practical,'Kev cannot increase sibling skill');
  assert.equal(chopped.tree,true,JSON.stringify(chopped));assert.equal(chopped.wood,4);assert.ok(chopped.walked>40&&chopped.max<12,JSON.stringify(chopped));
  assert.deepEqual(chopped.player,[1540,1406]);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>ordersQA.saved()),[]);
  const another=await p.evaluate(()=>ordersQA.init('log'));
  assert.ok(another);
  await p.touchscreen.tap(another.at.x,another.at.y);await p.locator('#interactBtn').tap();
  const awaiting=await p.evaluate(()=>ordersQA.read());
  assert.equal(awaiting.orders.length,1,'second exact job is queued without doing it from the camera');
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await p.evaluate(()=>ordersQA.saved())).map(j=>[j.ref.kind,j.ref.id]),awaiting.orders.map(j=>j.slice(0,2)));
  const berries=await p.evaluate(()=>ordersQA.initBerries());assert.ok(berries);
  await p.touchscreen.tap(berries.at.x,berries.at.y);
  assert.equal((await p.evaluate(()=>ordersQA.read())).selected,'bush:'+berries.id);
  await p.locator('#interactBtn').tap();
  const busy=await p.evaluate(()=>ordersQA.berryState());
  assert.deepEqual(busy.orders,[['bush',berries.id,null]],'busy Amy should leave it queued while Inca is under manual control');
  assert.equal(busy.berries,4);assert.equal(busy.picked,false);
  await p.touchscreen.tap(berries.at.x,berries.at.y);
  const busyStatus=await chip('Waiting for worker');assert.deepEqual(busyStatus.orders,busy.orders);
  assert.deepEqual((await p.evaluate(()=>ordersQA.amyStatus(true))).orders,[['bush',berries.id,'amy']]);
  const berryStatus=await chip('Assigned: Amy');assert.deepEqual(berryStatus.orders,[['bush',berries.id,'amy']]);
  const walking=await p.evaluate(()=>ordersQA.amyWork(4));assert.ok(walking.walked>7);assert.equal(walking.picked,false);
  const tired=await p.evaluate(()=>ordersQA.amyStatus(false));
  assert.deepEqual(tired.orders,[['bush',berries.id,null]]);assert.equal(tired.berries,4);
  assert.deepEqual((await chip('Waiting for worker')).orders,tired.orders);
  assert.deepEqual((await p.evaluate(()=>ordersQA.amyStatus(true))).orders,[['bush',berries.id,'amy']]);
  const pickedBerries=await p.evaluate(()=>ordersQA.amyWork(260));
  assert.deepEqual(pickedBerries.orders,[],JSON.stringify(pickedBerries));
  assert.ok(pickedBerries.dry&&pickedBerries.walked>45&&pickedBerries.maxStep<7,JSON.stringify(pickedBerries));
  assert.equal(pickedBerries.berries,7);assert.equal(pickedBerries.bag,0);assert.equal(pickedBerries.picked,true);
  assert.equal(pickedBerries.bushRemoved,false);
  assert.deepEqual(pickedBerries.inca,[1540,1406]);assert.deepEqual(pickedBerries.player,[1540,1406]);
  const stamp=await p.evaluate(id=>ordersQA.berryStamp(id),berries.id);assert.ok(stamp>0);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(id=>ordersQA.berryStamp(id),berries.id),stamp);
  assert.deepEqual(await p.evaluate(()=>ordersQA.saved()),[]);
  assert.equal((await p.evaluate(()=>ordersQA.berryState())).berries,7);
  console.log('Amy picks the exact marked bush, respects existing work and fatigue, stocks persist',width,height,JSON.stringify(pickedBerries));
  let experienced;
  for(const [i,kind,lesson] of [[0,'bush','berries'],[1,'mushroom','mushrooms'],[2,'flower','flowers']]){
   const target=await p.evaluate(([kind,clean])=>ordersQA.initIncaForage(kind,clean),[kind,i===0]);assert.ok(target,kind+' dry fixture');
   assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,target.at),'game','Exposed resource tap is on the canvas');
   await p.touchscreen.tap(target.at.x,target.at.y);assert.equal((await p.evaluate(()=>ordersQA.read())).selected,kind+':'+target.id,JSON.stringify({target,kind}));
   await p.locator('#interactBtn').tap();assert.deepEqual((await p.evaluate(()=>ordersQA.read())).orders,[[kind,target.id,'inca']]);
   if(kind!=='bush'){
    const key=lesson+':'+Math.round(target.point.x/120)+':'+Math.round(target.point.y/120),prior=target.before.books.inca.find(e=>e.key===key);
    assert.ok(prior&&prior.source!=='experience'&&(prior.x!==target.point.x||prior.y!==target.point.y));
    const missed=await p.evaluate(()=>ordersQA.tooFarMarkedProof());assert.ok(missed.distance>81&&!missed.ran);assert.deepEqual(missed.after,missed.before,'uncompleted remote job cannot learn or credit stock');
   }
   const work=await p.evaluate(()=>ordersQA.step('log',600));assert.ok(work.walked>40&&work.max<8&&work.orders.length===0,JSON.stringify(work));
   experienced=await p.evaluate(()=>ordersQA.provenance());assert.equal(experienced.actions,target.before.actions,'Haigen does not get personal activity credit for remote Inca');
   assert.deepEqual(experienced.books.haigen,target.before.books.haigen,'no distant firsthand Haigen field lesson');assert.deepEqual(experienced.practical[0],target.before.practical[0]);assert.equal(experienced.practical[1].foraging,target.before.practical[1].foraging+1);
   const actual=experienced.books.inca.filter(e=>e.kind===lesson&&e.x===target.point.x&&e.y===target.point.y&&e.source==='experience');
   assert.equal(actual.length,1,JSON.stringify({target,experienced}));assert.equal(experienced.memories.length,target.before.memories.length+1);
   if(kind!=='bush'){assert.equal(experienced.books.inca.filter(e=>e.key===actual[0].key).length,1);assert.ok(actual[0].at>1);assert.equal(experienced.books.inca.length,target.before.books.inca.length,'refine rather than append duplicate cell');}
   assert.deepEqual(experienced.player,target.before.player);
   if(kind==='bush')assert.equal(experienced.berries,target.before.berries+3);
   if(kind==='mushroom')assert.equal(experienced[target.medicinal?'medicinal':'mushrooms'],target.before[target.medicinal?'medicinal':'mushrooms']+(target.medicinal?1:2));
   if(kind==='flower'){assert.equal(experienced.herbs[target.flower],(target.before.herbs[target.flower]||0)+1);assert.ok(experienced.journal.some(x=>x.startsWith('Inca discovered '+target.flower)));}
   console.log('Personal marked experience',width,kind,JSON.stringify({point:target.point,lesson:actual[0],memory:experienced.memories.at(-1),haigenActions:experienced.actions}));
   if(kind==='bush'){
    const talk=await p.evaluate(()=>ordersQA.fieldTalkProbe());
    assert.ok(talk.remote&&talk.proposed&&talk.opener&&talk.interrupted&&talk.spoken&&talk.transferred&&talk.noRepeat&&!talk.duplicate,JSON.stringify(talk));
    assert.deepEqual(talk.sourceBefore,talk.sourceAfter);
    assert.deepEqual(talk.received,{...talk.sourceBefore,source:'inca',detail:'Inca told me where she found berries.'});
    assert.equal(talk.received.x,target.point.x);assert.equal(talk.received.y,target.point.y);
    console.log('Actual marked berry knowledge spoken after opener',width,JSON.stringify(talk));
    const afterTalk=await p.evaluate(()=>ordersQA.provenance());assert.deepEqual(afterTalk.practical,experienced.practical,'shared knowledge is not practical experience');experienced=afterTalk;
   }
  }
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const restored=await p.evaluate(()=>ordersQA.provenance());
  assert.deepEqual(restored.books.inca,experienced.books.inca);assert.deepEqual(restored.memories,experienced.memories);const startupPractical=await p.evaluate(()=>window.__qaPracticalAtLoad);assert.deepEqual([startupPractical.haigen,startupPractical.inca],experienced.practical,'exact state restored before autonomous work resumes');
  const rock=await p.evaluate(()=>ordersQA.initRock());assert.ok(rock);
  await p.touchscreen.tap(rock.at.x,rock.at.y);
  assert.equal((await p.evaluate(()=>ordersQA.read())).selected,'rock:'+rock.id);
  assert.equal((await p.evaluate(()=>ordersQA.read())).verb,'Mine');
  await p.evaluate(()=>ordersQA.liveFrame(true));
  await p.getByRole('button',{name:'Mine',exact:true}).waitFor({timeout:4500});
  await p.evaluate(()=>ordersQA.liveFrame(false));
  await p.locator('#interactBtn').tap();
  const unarmed=await p.evaluate(id=>ordersQA.rockState(id),rock.id);
  assert.deepEqual(unarmed.orders,[['rock',rock.id,null]]);
  assert.equal(unarmed.cracks,0);assert.equal(unarmed.stone,9);
  await p.touchscreen.tap(rock.at.x,rock.at.y);
  const waiting=await chip('Needs pickaxe');
  assert.deepEqual(waiting.orders,unarmed.orders);
  if(process.env.ORDERS_OUT)await p.screenshot({path:process.env.ORDERS_OUT+'/waiting-'+width+'.png'});
  // A queued no-tool job can be explicitly cancelled without changing
  // the boulder or spending anything, then independently reissued.
  const stopQueued=p.getByRole('button',{name:'Cancel job',exact:true});await stopQueued.waitFor({timeout:5000});await stopQueued.tap();
  const cancelledRock=await p.evaluate(id=>ordersQA.rockState(id),rock.id);assert.deepEqual(cancelledRock.orders,[]);assert.equal(cancelledRock.cracks,0);assert.equal(cancelledRock.stone,9);
  await p.touchscreen.tap(rock.at.x,rock.at.y);await p.locator('#interactBtn').tap();assert.deepEqual((await p.evaluate(id=>ordersQA.rockState(id),rock.id)).orders,unarmed.orders);


  const struck=await p.evaluate(id=>ordersQA.rockWork(id,800,true),rock.id);
  assert.equal(struck.cracks,1,JSON.stringify(struck));assert.ok(struck.dry&&struck.walked>50&&struck.maxStep<8,JSON.stringify(struck));
  assert.equal(struck.broken,false);assert.deepEqual(struck.pieces,[]);
  // Cancelling active Kev after a real partial strike keeps that strike and
  // stops the exact grounds task, without crediting a stone piece.
  await p.touchscreen.tap(rock.at.x,rock.at.y);await chip('Assigned: Kev');
  await p.getByRole('button',{name:'Cancel job',exact:true}).tap();
  const interrupted=await p.evaluate(id=>ordersQA.rockState(id),rock.id);assert.deepEqual(interrupted.orders,[]);assert.equal(interrupted.cracks,1);assert.equal(interrupted.stone,9);assert.deepEqual(interrupted.pieces,[]);
  assert.equal((await p.evaluate(()=>ordersQA.cancelProof())).kevTask,null);
  await p.touchscreen.tap(rock.at.x,rock.at.y);await p.locator('#interactBtn').tap();
  assert.deepEqual((await p.evaluate(id=>ordersQA.rockState(id),rock.id)).orders,[["rock",rock.id,"kev"]]);

  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await p.evaluate(()=>ordersQA.saved())).map(j=>[j.ref.kind,j.ref.id]),[['rock',rock.id]]);
  assert.equal(await p.evaluate(id=>ordersQA.savedCrack(id),rock.id),1);
  assert.ok(await p.evaluate(id=>ordersQA.initRock(id),rock.id));
  const mined=await p.evaluate(id=>ordersQA.rockWork(id,1000),rock.id);
  assert.ok(mined.dry&&mined.walked<680,JSON.stringify(mined));
  assert.equal(mined.broken,true,JSON.stringify(mined));assert.equal(mined.cracks,0);
  assert.deepEqual(mined.orders,[]);assert.equal(mined.pieces.length,3+rock.id%4);
  assert.equal(new Set(mined.pieces).size,mined.pieces.length);
  assert.equal(mined.stone,9,'mining generates real pieces, not instant inventory');
  assert.deepEqual(mined.player,[1540,1406]);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await p.evaluate(id=>ordersQA.rockState(id),rock.id)).pieces,mined.pieces);
  const loose=await p.evaluate(id=>ordersQA.oneStone(id),rock.id);assert.ok(loose);
  await p.touchscreen.tap(loose.at.x,loose.at.y);
  assert.equal((await p.evaluate(()=>ordersQA.read())).selected,'stone:'+loose.id);
  assert.equal((await p.evaluate(()=>ordersQA.read())).verb,'Collect');
  await p.locator('#interactBtn').tap();
  assert.deepEqual((await p.evaluate(()=>ordersQA.read())).orders,[['stone',loose.id,'inca']]);
  await p.touchscreen.tap(loose.at.x,loose.at.y);assert.deepEqual((await chip('Assigned: Inca')).orders,[['stone',loose.id,'inca']]);
  const stoneBefore=await p.evaluate(()=>ordersQA.provenance());
  await p.evaluate(()=>ordersQA.step('log',450));
  const stoneAfter=await p.evaluate(()=>ordersQA.provenance());
  assert.deepEqual(stoneAfter.practical[0],stoneBefore.practical[0]);assert.equal(stoneAfter.practical[1].stonework,stoneBefore.practical[1].stonework+1);assert.equal(stoneAfter.memories.length,stoneBefore.memories.length+1);assert.match(stoneAfter.memories.at(-1).thought,/marked stone piece/);
  assert.deepEqual(stoneAfter.books.inca,stoneBefore.books.inca,'loose transient stones must not turn into a renewable field lesson');

  const collected=await p.evaluate(id=>ordersQA.rockState(id),rock.id);
  assert.equal(collected.stone,10);assert.deepEqual(collected.pieces,mined.pieces.filter(id=>id!==loose.id));
  console.log('Same touch controls distinguish Mine from Collect; physical Kev, no-tool queue, saved cracks and real rock pieces',width,height,JSON.stringify({struck,mined}));
  assert.deepEqual(errors,[]);
  console.log('Real touch select/clear/confirm, Inca collects the marked log, Kev cuts the marked tree, manual player not moved, reload',width,height,JSON.stringify({collect,chopped}));
  await p.close();
 }}finally{await browser.close();}
})().then(()=>require('./sibling-expedition-browser.cjs')()).catch(e=>{console.error(e);process.exitCode=1;});
