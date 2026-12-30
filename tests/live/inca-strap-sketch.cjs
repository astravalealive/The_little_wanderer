'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const baseline=process.env.SKETCH_BASELINE==='1';
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8808/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FROST_WIDTH||w===+process.env.FROST_WIDTH))for(const who of ['inca'])for(const order of ['strap-first','ledger-first'].filter(x=>!process.env.FROST_ORDER||x===process.env.FROST_ORDER)){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:3}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    let pairAtDown=null,pairAtUp=null,pairAfter=null;
    const frostPair=()=>[[state.x,state.y],[incaActor.x,incaActor.y]];
    gameCanvas.addEventListener('pointerdown',()=>{pairAtDown=frostPair();},true);
    gameCanvas.addEventListener('pointerup',()=>{pairAtUp=frostPair();},true);
    gameCanvas.addEventListener('pointerup',()=>{pairAfter=frostPair();});
    window.frostTouch={
     ready:()=>frostholdArtReady(),
     room:()=>[frostholdRoom?.id??'outside',incaVisit?.kind??null,controlledSibling],
     pair:()=>({down:pairAtDown,up:pairAtUp,after:pairAfter}),
     sills:{keep:[768,255,709,254],hall:[500,370,454,365],barracks:[1030,372,984,371],gatehouse:[768,788,699,788]},
     start(id,who,remote=false){
      incaVisit=null;frostholdRoom=null;frostApproach=null;frostholdEntryCooldown=0;controlledSibling=who;cameraDetached=remote===true;chartSurvey=remote===true;
      const d=frostholdArtDoors.find(d=>d.id===id),a=who==='inca'?incaActor:state;
      const spot={x:d.returnX,y:d.returnY+12};
      Object.assign(incaActor,{x:500,y:740,ready:true,room:null,doorWait:0,moving:false});
      Object.assign(state,{x:400,y:750,autonomy:false,resting:false});
      if(remote!==true)Object.assign(a,remote==='far'?{x:spot.x,y:spot.y+160}:spot);
      const [u,v]=this.sills[id],target=frostholdWorld(u,v);
      Object.assign(cam,{x:target.x,y:target.y+20});
      return {spot,dry:incaLand(spot.x,spot.y)&&incaLand(d.returnX,d.returnY)};
     },
     through(who){
      this.start('gatehouse',who);
      const a=who==='inca'?incaActor:state,from=frostholdWorld(770,1041);
      Object.assign(a,from);if(who==='inca')incaMind().position={...from,room:null};
      focusGameSiblingCamera(a);
      const p=frostholdWorld(768,683);
      return {from,p,dry:incaLand(a.x,a.y)&&campDoorDryLine(a,p),other:who==='inca'?[state.x,state.y]:[incaActor.x,incaActor.y]};
     },
     routeProbe(){
      let n=0,bad=[];
      for(let v=1024;v<=1352;v+=8)for(const du of [-17,0,17]){
       const p=frostholdWorld(frostholdRoadCentre(v)+du,v);n++;
       if(!incaLand(p.x,p.y))bad.push([v,du]);
      }
      return {n,bad};
     },
     approach(){
      const a=controlledSibling==='inca'?incaActor:state,p=frostholdPixel(a.x,a.y);
      return {p,walking:!!frostApproach,inside:frostholdRoom?.id||null,other:controlledSibling==='inca'?[state.x,state.y]:[incaActor.x,incaActor.y]};
     },
     local(x,y){Object.assign(frostholdRoom,{x,y});},
     ledger:()=>[frostholdLedgerHas('haigen'),frostholdLedgerHas('inca')],
     prisonerVisible(){
      let n=0;const translate=ctx.translate;
      ctx.translate=function(x,y){if(x===ironsideCell.x&&y===ironsideCell.y)n++;return translate.call(this,x,y);};
      try{drawPrivateCellResident();}finally{ctx.translate=translate;}
      return n>0;
     },
     // Fixture placement only: neither story flag nor memory is ever assigned by QA.
     // Construct a dry line from outside the actual radius to a point in it.
     strapSetup(who){
      this.start('keep',who);
      controlledSibling=who;cameraDetached=false;chartSurvey=false;
      const a=who==='inca'?incaActor:state,peer=who==='inca'?state:incaActor;
      const origin=firstIronsideClue.anchor;
      const route=Array.from({length:24},(_,i)=>i*Math.PI/12).map(t=>{
       const q=r=>({x:origin.x+Math.cos(t)*r,y:origin.y+Math.sin(t)*r});
       return {from:q(106),to:q(48),samples:Array.from({length:16},(_,j)=>q(106-58*j/15))};
      }).find(r=>r.samples.every(q=>autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&!campDanger(q.x,q.y)));
      if(!route)throw new Error('No dry local strap approach');
      Object.assign(a,route.from);a.napping=false;a.resting=false;a.moving=false;
      if(who==='inca')incaMind().position={...route.from,room:null};state.autonomy=false;
      focusGameSiblingCamera(a);
      return {from:route.from,to:route.to,peer:{x:peer.x,y:peer.y},dry:true};
     },
     graph(who){
      const a=who==='inca'?incaActor:state,p=firstIronsideClue.anchor;
      const flags=id=>({strap:firstIronsideClue.has(state.ironsideTrailClue,id),ledger:frostholdLedgerHas(id),amy:state.familyAmyMeet?.[id]===true,
       truth:siblingMemoryAnswer(id,'Where is Dad?'),lead:frostholdLedgerReading(id),
       heard:residentBook.actors[id]?.memory.filter(e=>e.tag==='dadTrail'&&e.author===id&&e.via==='firsthand').length||0});
      return {who:controlledSibling,room:frostholdRoom?.id??null,a:{x:a.x,y:a.y},distance:Math.hypot(a.x-p.x,a.y-p.y),
       dry:incaLand(a.x,a.y),sketch:state.incaStrapSketch||null,sketchNotes:incaMind().memories.filter(e=>e.kind==='strap-sketch').length,me:flags(who),peer:flags(who==='inca'?'haigen':'inca'),stage:state.story.stage,retired:state.story.oldStreamQuestRetired};
     },
     clickPoint(id,part){
      const r=gameCanvas.getBoundingClientRect();
      let x,y;
      if(id==='room'){
       const view=frostholdScreenView();
       x=view.left+part[0]*view.z;y=view.top+part[1]*view.z;
      }else{
       const [u,v,du,dv]=id==='outer'?[768,962,696,963]:this.sills[id],q=part==='door'?frostholdWorld(u,v):frostholdWorld(du,dv),z=worldZoom();
       x=W/2+(q.x-cam.x)*z;y=H/2+(q.y-cam.y)*z;
      }
      return [r.left+x*r.width/W,r.top+y*r.height/H];
     }
    };
   `+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostTouch?.ready(),null,{timeout:90000});
  const room=()=>p.evaluate(()=>frostTouch.room());
  const tap=async(id,part)=>{
   const [x,y]=await p.evaluate(([id,part])=>frostTouch.clickPoint(id,part),[id,part]);
   const element=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
   assert.equal(element,'game',JSON.stringify({id,part,x,y,element}));
   await p.touchscreen.tap(x,y);
  };
  const read=()=>p.evaluate(w=>frostTouch.graph(w),who);
  const before=await read();assert.ok(!before.me.strap&&!before.me.ledger&&!before.peer.strap&&!before.peer.ledger);
  const expect=async(strap,ledger)=>{
   const q=await read();
   assert.equal(q.me.strap,strap,JSON.stringify(q));assert.equal(q.me.ledger,ledger,JSON.stringify(q));
   assert.equal(q.peer.strap,false);assert.equal(q.peer.ledger,false);assert.equal(q.me.amy,false);assert.equal(q.peer.amy,false);
   assert.equal(q.me.truth,before.me.truth);assert.equal(q.stage,before.stage);assert.equal(q.retired,before.retired);
   assert.equal(q.me.heard,strap?1:0);
   if(!strap||baseline){assert.equal(q.sketch,null);assert.equal(q.sketchNotes,0);}
   else {assert.ok(q.sketch&&q.sketch.source==='ironside-strap'&&Number.isFinite(q.sketch.at)&&q.sketch.at>0);assert.ok(Math.hypot(q.sketch.x-2632,q.sketch.y-2128)<=68);assert.equal(q.sketchNotes,1);}

   if(!ledger)assert.equal(q.me.lead,'');
   else if(!strap)assert.match(q.me.lead,/Goods only. No names entered/);
   else assert.match(q.me.lead,/doesn.t tell me where Dad is|can.t tell me what happened to Dad/);
   return q;
  };
  const journalSketch=async(want,personal=false)=>{
   const panel=p.locator(personal?'#modalBody':'#discoveryJournal');
   if(personal){await p.getByRole('button',{name:'Open Inca’s journal',exact:true}).tap();await panel.getByRole('heading',{name:'Inca’s Journal'}).waitFor({state:'visible'});}
   else{const quick=p.locator('[data-action=journalBtn]');if(await quick.isVisible())await quick.tap();else await p.locator('#journalBtn').tap();await panel.waitFor({state:'visible'});}
   const art=panel.locator('#incaStrapSketch');
   if(want&&!baseline){
    assert.equal(await art.count(),1);assert.match(await art.getAttribute('aria-label'),/two copper stitches.*broken buckle/i);
    assert.equal(await art.locator('[data-copper-stitch]').count(),2);
    assert.equal(await art.locator('[data-broken-buckle]').count(),1);
    assert.match(await panel.innerText(),/sketched.*copper stitches.*broken buckle/i);
    if(process.env.SKETCH_SCREENSHOTS){await art.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.SKETCH_SCREENSHOTS+'/'+width+'-'+order+(personal?'-personal':'')+'-journal.png',timeout:30000});}

   }else assert.equal(await art.count(),0,'no private Inca sketch without physical evidence or in original baseline');
   await p.locator('#closeBtn').tap();
  };
  const leave=async()=>{
   let rr=await room();
   while(rr[0]!=='outside'){await p.evaluate(()=>frostTouch.local(240,340));await tap('room',[240,373]);rr=await room();}
  };
  const keep=async()=>{
   await p.evaluate(w=>frostTouch.start('keep',w),who);await tap('keep','door');
   assert.equal((await room())[0],'keep');
  };
  const readLedger=async()=>{
   if((await room())[0]!=='keep')await keep();
   // Real existing context-specific interaction: not a synthetic ledger flag.
   await p.evaluate(()=>frostTouch.local(240,126));await p.locator('#interactBtn').tap();
  };
  const cells=async()=>{
   if((await room())[0]!=='keep')await keep();
   await p.evaluate(()=>frostTouch.local(240,311));await tap('room',[240,282]);assert.equal((await room())[0],'dungeon');
   await p.evaluate(()=>frostTouch.local(240,77));await tap('room',[240,55]);assert.equal((await room())[0],'cells');
   return p.evaluate(()=>frostTouch.prisonerVisible());
  };
  const strapWalk=async()=>{
   await leave();const setup=await p.evaluate(w=>frostTouch.strapSetup(w),who);
   const q=await read();assert.ok(q.distance>100&&!q.me.strap&&q.dry,JSON.stringify(q));
   await p.waitForTimeout(300);assert.equal((await read()).me.strap,false,'no distant observation');
   const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox();assert.ok(box);
   const center={x:box.x+box.width/2,y:box.y+box.height/2},dx=setup.to.x-setup.from.x,dy=setup.to.y-setup.from.y,d=Math.hypot(dx,dy);
   const point={x:center.x+dx/d*38,y:center.y+dy/d*38};
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
   try{
    await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});
    await p.waitForFunction(w=>frostTouch.graph(w).me.strap,who,{timeout:18000});
   }finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   if(!baseline)await p.waitForFunction(()=>!!frostTouch.graph('inca').sketch,null,{timeout:12000});
   const after=await read();assert.ok(after.distance<=firstRadius()&&Math.hypot(after.a.x-setup.from.x,after.a.y-setup.from.y)>25&&after.dry,JSON.stringify(after));
   return {from:setup.from,end:after.a,distance:after.distance};
  };
  function firstRadius(){return 68;}
  if((await read()).who!=='inca')await p.getByRole('button',{name:'Control Inca',exact:true}).tap();
  await p.waitForFunction(()=>frostTouch.graph('inca').who==='inca',null,{timeout:12000});
  await expect(false,false);await journalSketch(false);
  assert.equal(await cells(),false,'no clues: no resident reveal');await leave();
  let walk;
  if(order==='strap-first'){
   walk=await strapWalk();await expect(true,false);await journalSketch(true);
   assert.equal(await cells(),false,'strap alone does not reveal resident');await leave();
   await readLedger();
  }else{
   await readLedger();await expect(false,true);await journalSketch(false);
   assert.equal(await cells(),false,'ledger alone does not reveal resident');await leave();
   walk=await strapWalk();
  }
  const both=await expect(true,true);await journalSketch(true);
  assert.equal(await cells(),true,'both firsthand clues of the active sibling are sufficient');
  await leave();
  const disk=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')));
  assert.equal(disk.ironsideTrailClue?.[who],true);assert.equal(disk.frostholdLedgerSeen?.[who],true);
  if(baseline)assert.equal(disk.incaStrapSketch,undefined);else assert.deepEqual(disk.incaStrapSketch,both.sketch);
  if(baseline&&process.env.SKETCH_BASELINE_SAVE)require('node:fs').writeFileSync(process.env.SKETCH_BASELINE_SAVE,JSON.stringify(disk));
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostTouch?.ready(),null,{timeout:90000});
  const reloaded=await expect(true,true);assert.deepEqual(reloaded.sketch,both.sketch);
  // The game normally returns to Haigen on reload, including an interior
  // where taking over another sibling is intentionally refused. Inspect the
  // actual personal journal, not a forced cross-context takeover.
  await journalSketch(true,true);
  assert.equal(await cells(),true);await leave();
  // The other sibling's real journal cannot display Inca's private art.
  await p.getByRole('button',{name:'Control Haigen',exact:true}).tap();
  await p.waitForFunction(()=>frostTouch.graph('inca').who==='haigen',null,{timeout:12000});
  await journalSketch(false);await journalSketch(true,true);const peerCheck=await read();assert.deepEqual(peerCheck.sketch,both.sketch);assert.equal(peerCheck.peer.strap,false);
  assert.deepEqual(errors,[]);
  console.log('PASS '+(baseline?'actual existing clue baseline (no sketch) ':'actual Inca strap sketch both-order journey ')+width+'x'+height+' '+who+' '+order,JSON.stringify({walk,both,after:await read()}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

