'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const game=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(game.hostname,'127.0.0.1','Use a disposable local origin');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const contextHandoff=process.argv.includes('--context-handoff');try{for(const [width,height] of contextHandoff?[[390,844],[1024,768]]:[[390,844],[844,390],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),m=' window.__v127Bridge={';
   assert.ok(src.includes(m));assert.ok(src.includes('function blockedBySolid(x,y,haigenWading=false){'));
   await r.fulfill({response,body:src.replace('function blockedBySolid(x,y,haigenWading=false){','function blockedBySolid(x,y,haigenWading=false){if(window.ferryQA?.blocked&&Math.hypot(x-7500,y-7450)<26)return true;').replace(m,`
    window.ferryQA={
     blocked:false,
     start(){state.x=3500;state.y=8260;focusGameSiblingCamera(state);state.daytime=75;
      state.skiffBerth='island';state.wood=17;state.autonomy=false;state.resting=false;idleTime=0;
      controlledSibling='haigen';Object.assign(incaActor,{x:1310,y:1750,ready:true,doorWait:0,room:null});
      state.playerInstruction={type:'story',label:'Test existing order'};save();},
     recallFixture(){state.dunesFerryBerth='dunes';},
     settleCall(){let worst=-Infinity,n=0;while(dunesFerryCall&&n++<450){tickDunesFerryCall(50);if(dunesFerryCall)worst=Math.max(worst,islandDepth(dunesFerryCall.x,dunesFerryCall.y));}return {n,worst,...this.read()};},
     read(){const d=JSON.parse(localStorage.getItem('wandererV127PreviewSave')||'{}');
      const th=window.__thrummaw?.snapshot();
      return {trip:dunesFerryTrip?.to||null,berth:dunesFerryBerth(),at:[Math.round(state.x),Math.round(state.y)],
       saved:[Math.round(d.x),Math.round(d.y)],dry:islandDepth(state.x,state.y),inca:[incaActor.x,incaActor.y],
       skiff:state.skiffBerth,order:state.playerInstruction?.label,wood:state.wood,
       encounter:[th?.phase,th?.alert],controlled:controlledSibling,toolDisabled:actionButtonState().toolDisabled,cam:[cam.x,cam.y],detached:cameraDetached,zoom:worldZoom(),held:Object.keys(keys).filter(k=>keys[k])};
     },
     sail(limit=420){let wet=-Infinity,count=0;for(let i=0;i<limit&&dunesFerryTrip;i++){
      update(50);if(dunesFerryTrip){wet=Math.max(wet,islandDepth(state.x,state.y));count++}
     }return {wet,count,...this.read()};},
     idleAtDock(){for(let i=0;i<165;i++)update(50);return this.read();},
     movement(dx,ms){joy.x=dx;try{for(let i=0;i<ms/30;i++)update(30)}finally{joy.x=0}return this.read();},
     shoreProof(){const pads=Object.values(dunesFerryPorts).map(x=>dunesFerryPadClear(x));
      let worst=-Infinity,tested=0;
      for(let i=1;i<dunesFerryRoute.length;i++){
       const [a,b]=dunesFerryRoute[i-1],[x,y]=dunesFerryRoute[i];
       const n=Math.ceil(Math.hypot(x-a,y-b)/5);
       for(let j=0;j<=n;j++)for(const [ox,oy] of [[0,0],[-55,0],[55,0],[0,-12],[0,12]]){
        worst=Math.max(worst,islandDepth(a+(x-a)*j/n+ox,b+(y-b)*j/n+oy));tested++;
       }
      }
      return {pads,worst,tested,old:skiffCourseClear()};
     }
    };
   `+m)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.ferryQA&&window.__thrummaw,null,{timeout:60000});
  const read=()=>p.evaluate(()=>ferryQA.read());
  const label=v=>p.waitForFunction(v=>document.querySelector('#interactBtn').getAttribute('aria-label')===v,v);
  const tap=()=>p.locator('#interactBtn').tap();
  const reload=async()=>{await p.reload({waitUntil:'domcontentloaded'});await ready();};
  await p.goto(game.href,{waitUntil:'domcontentloaded'});await ready();
  await p.evaluate(()=>ferryQA.start());
  const proof=await p.evaluate(()=>ferryQA.shoreProof());assert.deepEqual(proof.pads,[true,true]);assert.equal(proof.old,true);
  assert.ok(proof.worst<0,JSON.stringify(proof));
  await label('Sail to the Dunes');
  await p.evaluate(()=>{ferryQA.blocked=true;});await tap();assert.equal((await read()).trip,null);
  await p.evaluate(()=>{ferryQA.blocked=false;});await tap();await label('Under sail');
  const first=await read();assert.equal(first.trip,'dunes');assert.deepEqual(first.saved,[3500,8260]);assert.equal(first.toolDisabled,true);
  await p.evaluate(()=>ferryQA.sail(85));const mid=await read();assert.ok(mid.at[0]>4000&&mid.dry<0);
  if(process.env.FERRY_SCREENS){fs.mkdirSync(process.env.FERRY_SCREENS,{recursive:true});await p.screenshot({path:process.env.FERRY_SCREENS+'/underway-'+width+'.png'});}
  assert.ok(Math.hypot(mid.inca[0]-1310,mid.inca[1]-1750)<500,'Inca continues near camp without travelling');assert.equal(mid.controlled,'haigen');
  let denied=null;if(contextHandoff){await p.getByRole('button',{name:'Control Inca',exact:true}).tap({timeout:30000});denied=await read();console.log('ACTUAL ferry portrait',width,height,JSON.stringify({mid,denied}));assert.equal(denied.controlled,'haigen');assert.equal(denied.trip,'dunes');assert.equal(denied.berth,mid.berth);assert.deepEqual(denied.saved,mid.saved);assert.equal(denied.toolDisabled,true);assert.equal(denied.zoom,mid.zoom);assert.equal(denied.detached,mid.detached);assert.ok(Math.hypot(denied.cam[0]-denied.at[0],denied.cam[1]-denied.at[1])<280,'camera stays with moving vessel');}
  await reload();assert.deepEqual((await read()).at,[3500,8260]);assert.equal((await read()).trip,null);
  await label('Sail to the Dunes');await tap();const arrived=await p.evaluate(()=>ferryQA.sail());
  assert.equal(arrived.trip,null);assert.equal(arrived.berth,'dunes');assert.deepEqual(arrived.at,[7500,7450]);assert.deepEqual(arrived.saved,[7500,7450]);
  assert.ok(arrived.count>200&&arrived.wet<0&&arrived.dry>15);assert.equal(arrived.wood,17);assert.equal(arrived.skiff,'island');assert.equal(arrived.order,'Test existing order');
  if(contextHandoff){await p.getByRole('button',{name:'Control Inca',exact:true}).tap({timeout:30000});const dockSwap=await read();assert.equal(dockSwap.controlled,'inca');assert.equal(dockSwap.trip,null);console.log('ACTUAL dry dock swap',JSON.stringify(dockSwap));assert.ok(Math.hypot(dockSwap.cam[0]-dockSwap.inca[0],dockSwap.cam[1]-dockSwap.inca[1])<180);assert.deepEqual(dockSwap.held,[]);await p.getByRole('button',{name:'Control Haigen',exact:true}).tap({timeout:30000});const dockReturn=await read();assert.equal(dockReturn.controlled,'haigen');assert.ok(Math.hypot(dockReturn.cam[0]-dockReturn.at[0],dockReturn.cam[1]-dockReturn.at[1])<180);console.log('PASS actual underway refusal and dry dock handoff',width,height,JSON.stringify({denied,dockSwap,dockReturn}));
  await reload();const resumed=await read();assert.equal(resumed.trip,null);assert.equal(resumed.berth,'dunes');assert.ok(resumed.dry>15);assert.equal(resumed.wood,17);assert.equal(resumed.skiff,'island');assert.deepEqual(errors,[]);console.log('PASS actual context-only dry reload, no phantom trip or changed supplies',width,height,JSON.stringify(resumed));await p.close();continue;}
  await reload();await label('Sail to Saltwick');
  await p.evaluate(()=>ferryQA.movement(1,300));assert.ok((await read()).at[0]>7530);
  const rested=await p.evaluate(()=>ferryQA.idleAtDock());assert.deepEqual(rested.encounter,['buried',0]);
  await p.evaluate(()=>ferryQA.movement(-1,300));await label('Sail to Saltwick');
  if(process.env.FERRY_SCREENS)await p.screenshot({path:process.env.FERRY_SCREENS+'/dunes-'+width+'.png'});
  await tap();await label('Under sail');await p.evaluate(()=>ferryQA.sail(60));
  await reload();assert.deepEqual((await read()).at,[7500,7450]);assert.equal((await read()).berth,'dunes');
  await label('Sail to Saltwick');await tap();const home=await p.evaluate(()=>ferryQA.sail());
  assert.equal(home.berth,'saltwick');assert.deepEqual(home.at,[3500,8260]);assert.deepEqual(home.encounter,['buried',0]);
  assert.equal(home.skiff,'island');assert.equal(home.wood,17);
  await p.evaluate(()=>ferryQA.recallFixture());await label('Call ferry');await tap();await label('Ferry on its way');
  const called=await p.evaluate(()=>ferryQA.settleCall());
  assert.ok(called.n>200&&called.worst<0);assert.deepEqual(called.at,[3500,8260]);assert.equal(called.berth,'saltwick');assert.equal(called.skiff,'island');
  await label('Sail to the Dunes');await tap();await label('Under sail');
  const lateBlock=await p.evaluate(()=>{ferryQA.blocked=true;const d=ferryQA.sail();ferryQA.blocked=false;return d;});
  assert.deepEqual(lateBlock.at,[3500,8260]);assert.equal(lateBlock.berth,'saltwick');
  assert.deepEqual(errors,[]);
  console.log('PASS ferry',JSON.stringify({width,height,proof,out:arrived.count,back:home.count,encounter:home.encounter}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
