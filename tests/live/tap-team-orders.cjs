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
   const res=await r.fetch(),src=await res.text(),at=' window.__v127Bridge={';assert.equal(src.split(at).length,2);
   await r.fulfill({response:res,body:src.replace(at,`
    let picked=null,tree=null;
    const openedOrders=structuredClone(state.teamOrders);
    window.ordersQA={
     saved:()=>openedOrders,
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
      draw();return {at:scr(picked.x,picked.y-(kind==='tree'?30:2)),empty:scr(picked.x+80,picked.y+109),point:[picked.x,picked.y],start};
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
  const collect=await p.evaluate(()=>ordersQA.step('log',1400));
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
  const chopped=await p.evaluate(()=>ordersQA.step('tree',1400));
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
  assert.deepEqual(errors,[]);
  console.log('Real touch select/clear/confirm, Inca collects the marked log, Kev cuts the marked tree, manual player not moved, reload',width,height,JSON.stringify({collect,chopped}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
