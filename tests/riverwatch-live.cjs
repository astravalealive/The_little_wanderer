'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.RIVERWATCH_WIDTH||w===+process.env.RIVERWATCH_WIDTH)){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];p.setDefaultTimeout(180000);p.setDefaultNavigationTimeout(180000);
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))console.error(m.text());});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const rr=await r.fetch(),s=await rr.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response:rr,body:s.replace(mark,`
 const riverwatchDraws={stand:0,brace:0},oldRiverwatchFill=ctx.fillRect;
 ctx.fillRect=function(x,y,w,h){if(x===-39&&y===-227&&w===19&&h===7)riverwatchDraws.brace++;if(x===45&&y===0&&w===28&&h===5)riverwatchDraws.stand++;return oldRiverwatchFill.call(this,x,y,w,h);};
 window.riverwatchQA={
  read(){return {phase:lighthouseWorkRead().phase,ledger:state.coastalBeaconWork||null,stock:saltwickResidents.stock.fittings,timber:saltwickResidents.stock.timber,produced:saltwickResidents.totals.fittings,fold:saltwickResidents.fold.count,berth:state.skiffBerth,afloat:!!state.skiffAtSea,skiffDistance,courseLength:skiffRouteLength,x:state.x,y:state.y,dry:islandDepth(state.x,state.y)>=10&&!blockedBySolid(state.x,state.y),offer:lighthouseWorkOffer(),tower:lighthouseWorkAtTower(),verb:actionButtonState().verb,peer:{...incaMind().inventory},wood:state.wood,lashing:!!state.skiffLashing,draws:{...riverwatchDraws},trailReady:window.__haigenTrailsReady,settled:fieldRouteGroundSettled()};},
  setup(){
   pageSuspended=true;close();controlledSibling='haigen';observedSibling=null;state.autonomy=false;state.resting=false;state.campClearingDone=true;state.health=state.hunger=state.energy=100;Object.assign(incaActor,{foodPause:120000,wait:120000,target:null,activity:null,moving:false});Object.assign(incaMind().needs,{health:100,hunger:100,energy:100});state.skiffBerth='saltwick';delete state.skiffAtSea;delete state.skiffLashing;delete state.coastalBeaconWork;stopFieldRoute();idleTime=0;
   const initial={...saltwickResidents.stock},initialProduced=saltwickResidents.totals.fittings,base=Math.floor(state.daytime/180)*180;
   for(const t of [base+180,base+360,base+442]){state.daytime=t;advanceSaltwickNetwork();}saltwickViewTime=-1;
   const t=saltwickView().people.find(x=>x.id==='torsten');if(t.inside||t.moving||dist(t,{x:1610,y:7910})>75||saltwickResidents.stock.fittings<=1)throw Error('No real Torsten surplus '+JSON.stringify({t,stock:saltwickResidents.stock,initial}));
   let goal=null,start=null;
   for(let i=0;i<32;i++){const a=i*Math.PI/16,v={x:Math.cos(a),y:Math.sin(a)},g={x:t.x+v.x*52,y:t.y+v.y*52},st={x:t.x+v.x*111,y:t.y+v.y*111};if(!fieldRouteStand(g.x,g.y)||!fieldRouteStand(st.x,st.y)||!fieldRouteLine(st,g))continue;
    Object.assign(state,g);if(!lighthouseWorkOffer())continue;Object.assign(state,st);if(lighthouseWorkOffer())continue;goal=g;start=st;break;}
   if(!goal)throw Error('No dry public approach to Torsten');
   Object.assign(state,start);focusGameSiblingCamera(state);idleTime=0;save();pageSuspended=false;
   return {goal,start,initial,initialProduced,torsten:{x:t.x,y:t.y,activity:t.activity},now:this.read()};
  },
  guard(kind){return lighthouseWorkChange(kind);},
  walk(at){
   if(typeof at==='string')at=at==='slip'?skiffLanding('saltwick'):at==='island'?skiffLanding('island'):riverwatchRepairStand;
   const dry=(x,y)=>islandDepth(x,y)>=10&&!blockedBySolid(x,y,true)&&familyWadeDepth(x,y)<=.000001&&!campDanger(x,y);
   const clear=(a,b)=>{const n=Math.max(1,Math.ceil(dist(a,b)/8));for(let i=0;i<=n;i++)if(!dry(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true;};
   if(!at||!dry(at.x,at.y))throw Error('No dry manual route endpoint '+JSON.stringify({at,depth:at&&islandDepth(at.x,at.y),blocked:at&&blockedBySolid(at.x,at.y,true)}));
   pageSuspended=true;state.autonomy=false;state.resting=false;idleTime=0;let covered=0,samples=0,minDepth=Infinity,steps=0,legs=0;
   try{for(;legs<14&&dist(state,at)>5;legs++){
    const before=dist(state,at);let target=at;
    // The native assisted planner deliberately requires deeper inland land
    // (>73), but an existing skiff landing permits genuinely dry manual
    // movement at lower positive terrain depth. Keep both contracts exact.
    if(!clear(state,at)&&!autoStand(at.x,at.y)){
     const candidates=[];for(const r of [35,65,95,125,155,185,215])for(let i=0;i<24;i++){
      const a=i*Math.PI/12,q={x:at.x+r*Math.cos(a),y:at.y+r*Math.sin(a)};
      if(autoStand(q.x,q.y)&&dry(q.x,q.y)&&clear(q,at))candidates.push(q);
     }
     candidates.sort((a,b)=>dist(state,a)-dist(state,b));target=candidates[0];if(!target)throw Error('No dry inland connection to skiff landing');
    }
    const route=clear(state,at)?[at]:clear(state,target)?[target]:awakeningRoute(target,5,state);
    if(!route.length)throw Error('No physical path '+JSON.stringify({at,target,x:state.x,y:state.y}));
    for(const to of route){
     if(!clear(state,to))throw Error('Unsafe proposed manual segment '+JSON.stringify({to,x:state.x,y:state.y}));
     for(let i=0;i<1200&&dist(state,to)>3;i++){
      const dx=to.x-state.x,dy=to.y-state.y,n=Math.hypot(dx,dy),x=state.x,y=state.y;joy={x:dx/n,y:dy/n};update(Math.min(34,n/.19));
      const step=Math.hypot(state.x-x,state.y-y);if(step>7||!dry(state.x,state.y))throw Error('Movement not dry or continuous '+JSON.stringify({at,step,x:state.x,y:state.y}));
      covered+=step;samples++;steps++;minDepth=Math.min(minDepth,islandDepth(state.x,state.y));if(step<.001)throw Error('Physical route stalled');
     }
    }
    if(dist(state,at)>=before-1)throw Error('No physical route progress');
   }}finally{joy={x:0,y:0};focusGameSiblingCamera(state);idleTime=0;pageSuspended=false;}
   return {covered,samples,steps,legs,minDepth,distance:dist(state,at),at:{x:state.x,y:state.y}};
  },
  row(to){
   if(!state.skiffAtSea||!skiffCourseClear())throw Error('Not in the existing working skiff');
   const sign=to==='island'?1:-1,end=sign>0?skiffRouteLength:0;pageSuspended=true;let covered=0,samples=0,maxDepth=-Infinity,steps=0;
   try{for(;steps<2100&&Math.abs(skiffDistance-end)>.01;steps++){
    let sg=1;while(sg<skiffRoute.length-1&&skiffDistance>=skiffDistances[sg])sg++;
    const a=skiffRoute[sg-1],c=skiffRoute[sg],n=dist(a,c),x=state.x,y=state.y;joy={x:sign*(c.x-a.x)/n,y:sign*(c.y-a.y)/n};update(34);
    const step=Math.hypot(state.x-x,state.y-y),depth=islandDepth(state.x,state.y);if(step>11.1||depth>-5||!state.skiffAtSea)throw Error('Skiff left its real channel '+JSON.stringify({step,depth,position:[state.x,state.y]}));
    covered+=step;samples++;maxDepth=Math.max(maxDepth,depth);
   }}finally{joy={x:0,y:0};focusGameSiblingCamera(state);idleTime=0;pageSuspended=false;}
   return {covered,samples,steps,maxDepth,remaining:Math.abs(skiffDistance-end),mooring:skiffMooring()};
  }
 }; `+mark)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.riverwatchQA&&window.__haigenTrailsReady===true&&riverwatchQA.read().settled,undefined,{timeout:180000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});try{await ready()}catch(e){console.error('READINESS',await p.evaluate(()=>({world:window.__haigenWorldReady,ui:window.__v127UIReady,qa:typeof window.riverwatchQA,trail:window.__haigenTrailsReady,error:document.getElementById('worldError')?.textContent})));throw e;}
 const read=()=>p.evaluate(()=>riverwatchQA.read()),setup=await p.evaluate(()=>riverwatchQA.setup());
 assert(setup.now.produced>setup.initialProduced&&setup.now.timber<setup.initial.timber&&setup.now.stock>1&&!setup.now.offer&&setup.now.phase==='unissued');
 assert.equal(await p.evaluate(()=>riverwatchQA.guard('issue')),false,'remote debit refused');
 const stick=await p.locator('#joy').boundingBox(),c=await p.context().newCDPSession(p),cx=stick.x+stick.width/2,cy=stick.y+stick.height/2,d=Math.hypot(setup.goal.x-setup.start.x,setup.goal.y-setup.start.y);
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]});
 try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+37*(setup.goal.x-setup.start.x)/d,y:cy+37*(setup.goal.y-setup.start.y)/d,id:1}]});await p.waitForFunction(()=>riverwatchQA.read().offer,undefined,{timeout:60000});}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 const approached=await read();assert(Math.hypot(approached.x-setup.start.x,approached.y-setup.start.y)>20&&approached.dry&&approached.offer);
 await p.getByRole('button',{name:'Check boathouse',exact:true}).tap();const issue=p.locator('#takeRiverwatchFitting');await issue.waitFor({state:'visible'});
 const saved=await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave'));await p.evaluate(()=>window.__haigenSaveWriteBlocked=true);try{await issue.tap();const failed=await read();assert.equal(failed.phase,'unissued');assert.equal(failed.stock,approached.stock);assert.equal(await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave')),saved);}finally{await p.evaluate(()=>window.__haigenSaveWriteBlocked=false);}
 const issueBefore=await read();await issue.tap();await p.waitForFunction(()=>riverwatchQA.read().phase==='carried');const carried=await read();console.log('ACTUAL issued fitting',width,JSON.stringify({before:issueBefore,carried}));assert.equal(carried.stock,issueBefore.stock-1);assert(carried.stock>=1);assert.equal(carried.wood,issueBefore.wood);assert.deepEqual(carried.peer,issueBefore.peer);assert.equal(await p.evaluate(()=>riverwatchQA.guard('issue')),false);assert.equal(await p.evaluate(()=>riverwatchQA.guard('fit')),false);
 const slip=await p.evaluate(()=>riverwatchQA.walk('slip'));console.log('ACTUAL dry slip',width,JSON.stringify(slip));assert(slip.covered>1400&&slip.distance<6&&slip.minDepth>=10,JSON.stringify(slip));
 await p.getByRole('button',{name:'Board skiff',exact:true}).tap();await p.waitForFunction(()=>riverwatchQA.read().afloat);const outbound=await p.evaluate(()=>riverwatchQA.row('island'));console.log('ACTUAL outbound rowing',width,JSON.stringify(outbound));assert(outbound.covered>2800&&outbound.samples>200&&outbound.remaining<.02&&outbound.maxDepth<=-5&&outbound.mooring==='island',JSON.stringify(outbound));
 await p.getByRole('button',{name:'Step ashore',exact:true}).tap();await p.waitForFunction(()=>riverwatchQA.read().berth==='island'&&!riverwatchQA.read().afloat);const landing=await read();assert(landing.dry&&landing.phase==='carried');assert.equal(await p.evaluate(()=>riverwatchQA.guard('fit')),false,'landing is not repair stand');
 // Reload the actual carried cargo on the existing island landing.
 await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await read();console.log('ACTUAL loaded cargo',width,JSON.stringify(loaded));assert.equal(loaded.phase,'carried');assert.deepEqual(loaded.ledger,carried.ledger);assert.equal(loaded.berth,'island');assert.equal(loaded.stock,carried.stock+(loaded.produced-carried.produced)-(loaded.fold-carried.fold));
 const approach=await p.evaluate(()=>riverwatchQA.walk('repair'));assert(approach.covered>100&&approach.distance<6&&approach.minDepth>=10);await p.waitForFunction(()=>riverwatchQA.read().tower&&riverwatchQA.read().draws.stand>0);const beforeFit=await read();assert.equal(beforeFit.draws.brace,0);
 await p.getByRole('button',{name:'Fit beacon rail',exact:true}).tap();const fit=p.locator('#fitRiverwatchRail');await fit.waitFor({state:'visible'});
 const oldSave=await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave'));await p.evaluate(()=>window.__haigenSaveWriteBlocked=true);try{await fit.tap();assert.equal((await read()).phase,'carried');assert.equal(await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave')),oldSave);}finally{await p.evaluate(()=>window.__haigenSaveWriteBlocked=false);}
 await fit.tap();await p.waitForFunction(()=>riverwatchQA.read().phase==='complete'&&riverwatchQA.read().draws.brace>0);const repaired=await read();console.log('ACTUAL repaired brace',width,JSON.stringify(repaired));assert.equal(repaired.stock,beforeFit.stock+(repaired.produced-beforeFit.produced)-(repaired.fold-beforeFit.fold));assert.equal(await p.evaluate(()=>riverwatchQA.guard('fit')),false);assert.equal(await p.evaluate(()=>riverwatchQA.guard('issue')),false);
 if(process.env.RIVERWATCH_SCREEN_DIR){fs.mkdirSync(process.env.RIVERWATCH_SCREEN_DIR,{recursive:true});await p.screenshot({path:path.join(process.env.RIVERWATCH_SCREEN_DIR,'riverwatch-'+width+'.png'),timeout:120000});}
 await p.locator('[data-action=journalBtn]').tap();await p.locator('#riverwatchWorkJournal').waitFor({state:'visible'});assert.match(await p.locator('#riverwatchWorkJournal').innerText(),/installed/);await p.locator('#closeBtn').tap();
 const back=await p.evaluate(()=>riverwatchQA.walk('island'));assert(back.covered>100&&back.distance<6);await p.getByRole('button',{name:'Board skiff',exact:true}).tap();await p.waitForFunction(()=>riverwatchQA.read().afloat);
 const inbound=await p.evaluate(()=>riverwatchQA.row('saltwick'));assert(inbound.covered>2800&&inbound.samples>200&&inbound.remaining<.02&&inbound.mooring==='saltwick'&&inbound.maxDepth<=-5);
 await p.getByRole('button',{name:'Step ashore',exact:true}).tap();await p.waitForFunction(()=>riverwatchQA.read().berth==='saltwick'&&!riverwatchQA.read().afloat);const returned=await read();assert(returned.dry&&returned.phase==='complete');assert.equal(returned.lashing,setup.now.lashing);assert.deepEqual(returned.ledger,repaired.ledger);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const final=await read();assert.deepEqual(final.ledger,repaired.ledger);assert.equal(final.berth,'saltwick');assert.equal(final.phase,'complete');assert.equal(final.stock,repaired.stock+(final.produced-repaired.produced)-(final.fold-repaired.fold));assert.deepEqual(errors,[]);
 console.log('PASS actual Riverwatch fitting/cargo/repair '+width+'x'+height+' '+JSON.stringify({setup,approached,carried,slip,outbound,landing,loaded,approach,beforeFit,repaired,back,inbound,returned,final}));await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
