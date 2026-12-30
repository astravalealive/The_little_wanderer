'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8792/haigen.html'),baseline=process.env.TRACE_BASELINE==='1';
assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FROST_WIDTH||w===+process.env.FROST_WIDTH)){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
 await r.fulfill({response,body:raw.replace(mark,`
  window.landingTraceQA={
   set(mode){
    const p=landingSite();state.autonomy=false;state.resting=false;state.returnReport=[];state.campClearingDone=true;
    close();cameraDetached=false;chartSurvey=false;cameraReleaseAt=-Infinity;controlledSibling='haigen';
    const q={x:p.x+10,y:p.y+(mode==='far'?680:280)};
    Object.assign(state,q);setCameraZoom(1);if(mode==='far'){Object.assign(cam,{x:p.x-166,y:p.y+174});cameraDetached=true;chartSurvey=true;}else{Object.assign(cam,q);focusGameSiblingCamera(state);}
    return {p:{x:p.x,y:p.y},q};
   },
   read(){
    const p=landingSite(),a=rebirthSalvageArt?.art;
    const flags=who=>({tracks:landingTracksStage(who),strap:firstIronsideClue.has(state.ironsideTrailClue,who),ledger:frostholdLedgerHas(who),amy:state.familyAmyMeet?.[who]===true,truth:siblingMemoryAnswer(who,'Where is Dad?')});
    return {x:state.x,y:state.y,selected:controlledSibling,stage:state.story.stage,retired:state.story.oldStreamQuestRetired,
     dry:autoStand(state.x,state.y)&&incaLand(state.x,state.y)&&familyWadeDepth(state.x,state.y)<=.000001,danger:campDanger(state.x,state.y),scene:!!chartIndoors(),
     art:a?{end:a.end,shore:a.shore,canvas:a.c.width*a.c.height,rollers:a.rollers||[]}:null,activeLook:!!landingClueLook,
     haigen:flags('haigen'),inca:flags('inca'),trace:state.haigenLandingTrace||null};
   },
   atUnseenEnd(q){
    if(landingTracksStage('haigen')||state.haigenLandingTrace||!autoStand(q.x,q.y)||!incaLand(q.x,q.y)||familyWadeDepth(q.x,q.y)>.000001||campDanger(q.x,q.y))throw Error('Unsafe or already observed fixture');
    Object.assign(state,q);focusGameSiblingCamera(state);cameraDetached=false;chartSurvey=false;
   },
   route(){
    const p=landingSite(),a=rebirthSalvageArt?.art;if(!a)throw Error('Actual rendered salvage art unavailable');
    const startHint={x:a.shore+15,y:p.y+270},end=a.end;
    const safe=q=>autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&familyWadeDepth(q.x,q.y)<=.000001&&!campDanger(q.x,q.y);
    const around=(c,minimum,maximum)=>Array.from({length:Math.floor((maximum-minimum)/8)+1},(_,i)=>minimum+i*8).flatMap(r=>Array.from({length:24},(_,i)=>{const t=i*Math.PI/12;return {x:c.x+Math.cos(t)*r,y:c.y+Math.sin(t)*r}})).filter(safe);
    const starts=around(startHint,0,64).filter(q=>Math.hypot(q.x-end.x,q.y-end.y)>85);
    const ends=around(end,24,56).filter(q=>Math.hypot(q.x-end.x,q.y-end.y)<58);
    const straight=(x,y)=>{const n=Math.max(2,Math.ceil(Math.hypot(x.x-y.x,x.y-y.y)/6));return Array.from({length:n+1},(_,i)=>({x:x.x+(y.x-x.x)*i/n,y:x.y+(y.y-x.y)*i/n}));};
    let plan=null;
    for(const from of starts){for(const to of ends){const d=Math.hypot(from.x-to.x,from.y-to.y);if(d<75)continue;const samples=straight(from,to);if(samples.every(safe)){plan={from,to,samples:samples.length,end,startHint,d};break;}}if(plan)break;}
    if(!plan)throw Error('No direct dry physical start-to-end route for actual art '+JSON.stringify({p,end,startHint,starts:starts.length,ends:ends.length}));
    Object.assign(state,plan.from);focusGameSiblingCamera(state);cameraDetached=false;chartSurvey=false;return plan;
   }
  };
 `+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.landingTraceQA,null,{timeout:90000});
 const read=()=>p.evaluate(()=>landingTraceQA.read()),card=p.locator('#landingClue');
 await p.evaluate(()=>landingTraceQA.set('far'));await p.waitForTimeout(350);assert.equal(await card.isVisible(),false);const far=await read();assert.equal(far.haigen.tracks,null);assert.equal(far.trace,null);
 await p.evaluate(()=>landingTraceQA.set('near'));await p.waitForFunction(()=>landingTraceQA.read().art?.canvas>0,null,{timeout:30000});
 const route=await p.evaluate(()=>landingTraceQA.route());
 // Physical endpoint without a firsthand shoreline observation must not make a lead.
 await p.evaluate(q=>landingTraceQA.atUnseenEnd(q),route.to);await p.waitForTimeout(850);
 const unobserved=await read();assert.ok(unobserved.dry&&!unobserved.danger&&Math.hypot(unobserved.x-route.end.x,unobserved.y-route.end.y)<58);assert.equal(unobserved.haigen.tracks,null);assert.equal(unobserved.trace,null);
 await p.evaluate(()=>landingTraceQA.route());const start=await read();assert.ok(start.dry&&!start.danger&&!start.scene&&start.haigen.tracks===null&&start.trace===null&&route.d>75);
 await card.waitFor({state:'visible',timeout:30000});await card.getByRole('button',{name:'Check it out'}).tap();
 await p.waitForFunction(()=>landingTraceQA.read().haigen.tracks==='seen',null,{timeout:10000});const seen=await read();assert.equal(seen.inca.tracks,null);assert.equal(seen.trace,null);assert.equal(seen.haigen.truth,start.haigen.truth);
 const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox(),center={x:box.x+box.width/2,y:box.y+box.height/2},dx=route.to.x-route.from.x,dy=route.to.y-route.from.y,d=Math.hypot(dx,dy);
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
 try{
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+dx/d*38,y:center.y+dy/d*38}]});
  await p.waitForFunction(()=>{const q=landingTraceQA.read();return Math.hypot(q.x-q.art.end.x,q.y-q.art.end.y)<57},null,{timeout:25000});
 }finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 if(!baseline)await p.waitForFunction(()=>!!landingTraceQA.read().trace,null,{timeout:12000});
 const reached=await read();assert.ok(reached.dry&&!reached.danger&&!reached.scene&&Math.hypot(reached.x-start.x,reached.y-start.y)>60);
 assert.deepEqual(reached.haigen,seen.haigen);assert.deepEqual(reached.inca,seen.inca);assert.equal(reached.stage,start.stage);assert.equal(reached.retired,start.retired);
 const quick=p.locator('[data-action=journalBtn]');await quick.tap();const panel=p.locator('#discoveryJournal');await panel.waitFor({state:'visible'});assert.equal(await panel.locator('#landingTracksNote').count(),1);
 if(baseline){assert.equal(reached.trace,null);assert.equal(await panel.locator('#haigenLandingDryEnd').count(),0);}
 else{assert.ok(reached.trace?.source==='forgotten-landing-dry-end');assert.equal(reached.trace.rollers,reached.art.rollers.filter(q=>Math.hypot(q.x-reached.trace.x,q.y-reached.trace.y)<=125).length);assert.equal(await panel.locator('#haigenLandingDryEnd').count(),1);assert.match(await panel.locator('#haigenLandingDryEnd').innerText(),/dry.*hull|fade.*hull/i);}
 await p.locator('#closeBtn').tap();await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.landingTraceQA,null,{timeout:90000});const after=await read();
 assert.deepEqual(after.haigen,reached.haigen);assert.deepEqual(after.inca,reached.inca);assert.deepEqual(after.trace,reached.trace);
 if(!baseline){
  assert.equal(after.selected,'haigen');await quick.tap();assert.equal(await panel.locator('#haigenLandingDryEnd').count(),1);await p.locator('#closeBtn').tap();
  await p.getByRole('button',{name:'Control Inca',exact:true}).tap();await p.waitForFunction(()=>landingTraceQA.read().selected==='inca',null,{timeout:12000});
  await quick.tap();assert.equal(await panel.locator('#haigenLandingDryEnd').count(),0);await p.locator('#closeBtn').tap();assert.equal((await read()).inca.tracks,null);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS actual '+(baseline?'existing track baseline and physical dry endpoint':'Haigen independent physical dry endpoint')+' '+width+'x'+height,JSON.stringify({far,route,unobserved,seen,reached,after}));await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
