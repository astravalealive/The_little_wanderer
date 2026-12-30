'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8794/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const ids=['north-pass-board','south-gate-stone'];
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FROST_WIDTH||w===+process.env.FROST_WIDTH))for(const order of ['board-first','stone-first'].filter(x=>!process.env.FROST_ORDER||x===process.env.FROST_ORDER)){
 const who=width===390?'haigen':'inca',peer=who==='haigen'?'inca':'haigen',sequence=order==='board-first'?ids:[...ids].reverse();
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));await r.fulfill({response,body:raw.replace(mark,`
 window.waymarkQA={
  ready:()=>frostholdArtReady(),
  actor(who){return who==='inca'?incaActor:state;},
  dry(q){return autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&familyWadeDepth(q.x,q.y)<=.000001&&!frostholdBlocked(q.x,q.y)&&!campDanger(q.x,q.y);},
  resetActor(who){
   incaVisit=null;frostholdRoom=null;frostApproach=null;frostholdEntryCooldown=0;
   close();cameraDetached=false;chartSurvey=false;cameraReleaseAt=-Infinity;controlledSibling=who;
   Object.assign(state,{x:400,y:750,autonomy:false,resting:false,returnReport:[]});Object.assign(incaActor,{x:500,y:740,ready:true,room:null,doorWait:0,moving:false,napping:false});
   setCameraZoom(1);return this.actor(who);
  },
  set(who,id,remote=false){
   const a=this.resetActor(who),m=frostholdWaymarks.find(m=>m.id===id),at=frostholdWaymarkPosition(m);
   if(remote){Object.assign(cam,at);cameraDetached=true;chartSurvey=true;return {at,from:{x:a.x,y:a.y},distance:Math.hypot(a.x-at.x,a.y-at.y)};}
   const q=v=>frostholdWorld(frostholdRoadCentre(v),v),target=q(m.v),from=q(m.v+40);
   const points=Array.from({length:25},(_,i)=>({x:from.x+(target.x-from.x)*i/24,y:from.y+(target.y-from.y)*i/24}));
   if(!points.every(x=>this.dry(x))||!this.dry(at))throw Error('No actual dry sign approach '+id);
   Object.assign(a,from);if(who==='inca')incaMind().position={...from,room:null};focusGameSiblingCamera(a);return{from,target,at,distance:Math.hypot(from.x-at.x,from.y-at.y),samples:points.length};
  },
  read(who,id){
   const a=this.actor(who),m=frostholdWaymarks.find(m=>m.id===id),at=frostholdWaymarkPosition(m);
   const flags=w=>({notes:Object.fromEntries(frostholdWaymarks.map(m=>[m.id,frostholdWaymarkKnown(w,m)])),strap:firstIronsideClue.has(state.ironsideTrailClue,w),ledger:frostholdLedgerHas(w),truth:siblingMemoryAnswer(w,'Where is Dad?')});
   return {selected:controlledSibling,x:a.x,y:a.y,at,distance:Math.hypot(a.x-at.x,a.y-at.y),dry:this.dry(a),room:frostholdRoom?.id||'outside',own:flags(who),peer:flags(who==='inca'?'haigen':'inca'),stage:state.story.stage,retired:state.story.oldStreamQuestRetired,records:state.frostholdWaymarkNotes||null};
  },
  gate(who){const a=this.resetActor(who),d=frostholdArtDoors.find(d=>d.id==='gatehouse'),spot={x:d.returnX,y:d.returnY+12};if(!incaLand(spot.x,spot.y))throw Error('Actual gate sill wet');Object.assign(a,spot);if(who==='inca')incaMind().position={...spot,room:null};const target=frostholdWorld(768,788);Object.assign(cam,{x:target.x,y:target.y+20});return {spot,target};},
  gatePoint(){const r=gameCanvas.getBoundingClientRect(),q=frostholdWorld(768,788),z=worldZoom(),x=W/2+(q.x-cam.x)*z,y=H/2+(q.y-cam.y)*z;return [r.left+x*r.width/W,r.top+y*r.height/H];},
  leavePoint(){if(frostholdRoom?.id!=='gatehouse')throw Error('Not in actual gatehouse');Object.assign(frostholdRoom,{x:240,y:340});const r=gameCanvas.getBoundingClientRect(),v=frostholdScreenView(),x=v.left+240*v.z,y=v.top+373*v.z;return [r.left+x*r.width/W,r.top+y*r.height/H];}
 };
 `+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.waymarkQA?.ready(),null,{timeout:90000});
 const read=id=>p.evaluate(([w,id])=>waymarkQA.read(w,id),[who,id]);
 const first=sequence[0],second=sequence[1];const remote=await p.evaluate(([w,id])=>waymarkQA.set(w,id,true),[who,first]);assert.ok(remote.distance>1000);
 await p.waitForTimeout(850);const before=await read(first);assert.deepEqual(before.own.notes,{[ids[0]]:false,[ids[1]]:false});assert.deepEqual(before.peer.notes,before.own.notes);
 const c=await p.context().newCDPSession(p),quick=p.locator('[data-action=journalBtn]'),panel=p.locator('#discoveryJournal');
 async function approach(id){
  const plan=await p.evaluate(([w,id])=>waymarkQA.set(w,id),[who,id]);assert.ok(plan.distance>80&&plan.samples===25);
  const box=await p.locator('#joy').boundingBox(),center={x:box.x+box.width/2,y:box.y+box.height/2};
  const dx=plan.target.x-plan.from.x,dy=plan.target.y-plan.from.y,d=Math.hypot(dx,dy);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
  try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+dx/d*38,y:center.y+dy/d*38}]});
   await p.waitForFunction(([w,id])=>{const q=waymarkQA.read(w,id);return q.distance<69&&q.dry;},[who,id],{timeout:25000});
  }finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  await p.waitForFunction(([w,id])=>waymarkQA.read(w,id).own.notes[id],[who,id],{timeout:12000});
  const actual=await read(id);assert.ok(actual.dry&&Math.hypot(actual.x-plan.from.x,actual.y-plan.from.y)>40);
  assert.equal(actual.own.truth,before.own.truth);assert.deepEqual(actual.peer,before.peer);assert.equal(actual.stage,before.stage);assert.equal(actual.retired,before.retired);
  if(process.env.WAYMARK_SCREENSHOTS)await p.screenshot({path:process.env.WAYMARK_SCREENSHOTS+'/'+width+'-'+order+'-'+id+'.png',timeout:60000});
  await p.locator('#interactBtn').tap();await p.locator('#modalBody').getByRole('heading',{name:id===ids[0]?'North Pass wayboard':'South Gate waystone'}).waitFor({state:'visible',timeout:12000});
  assert.match(await p.locator('#modalBody').innerText(),/Frosthold/);await p.locator('#closeBtn').tap();
  return {plan,actual};
 }
 const a=await approach(first);assert.equal(a.actual.own.notes[first],true);assert.equal(a.actual.own.notes[second],false);
 await quick.tap();await panel.waitFor({state:'visible'});assert.equal(await panel.locator('[data-frosthold-waymark]').count(),1);assert.equal(await panel.locator('[data-frosthold-waymark="'+first+'"]').count(),1);await p.locator('#closeBtn').tap();
 // With only one independently witnessed sign, use the actual existing gate.
 const gate=await p.evaluate(w=>waymarkQA.gate(w),who),point=await p.evaluate(()=>waymarkQA.gatePoint());assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,point),'game');
 await p.touchscreen.tap(...point);await p.waitForFunction(([w,id])=>waymarkQA.read(w,id).room==='gatehouse',[who,first],{timeout:12000});
 const inside=await read(first);assert.equal(inside.own.notes[first],true);assert.equal(inside.own.notes[second],false);assert.deepEqual(inside.peer,before.peer);
 const outPoint=await p.evaluate(()=>waymarkQA.leavePoint());await p.touchscreen.tap(...outPoint);await p.waitForFunction(([w,id])=>waymarkQA.read(w,id).room==='outside',[who,first],{timeout:12000});
 const bPath=await approach(second);assert.ok(bPath.actual.own.notes[first]&&bPath.actual.own.notes[second]);assert.equal(Object.keys(bPath.actual.records[who]).length,2);
 await quick.tap();await panel.waitFor({state:'visible'});assert.equal(await panel.locator('[data-frosthold-waymark]').count(),2);
 if(process.env.WAYMARK_SCREENSHOTS)await p.screenshot({path:process.env.WAYMARK_SCREENSHOTS+'/'+width+'-'+order+'-journal.png',timeout:60000});
 await p.locator('#closeBtn').tap();await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.waymarkQA,null,{timeout:90000});
 const after=await read(second);assert.deepEqual(after.records,bPath.actual.records);assert.deepEqual(after.own,bPath.actual.own);assert.deepEqual(after.peer,before.peer);assert.equal(after.stage,before.stage);assert.equal(after.retired,before.retired);
 assert.equal(after.selected,'haigen');await quick.tap();assert.equal(await panel.locator('[data-frosthold-waymark]').count(),who==='haigen'?2:0);await p.locator('#closeBtn').tap();
 await p.getByRole('button',{name:'Open Inca’s journal',exact:true}).tap();await p.locator('#modalBody').getByRole('heading',{name:'Inca’s Journal'}).waitFor({state:'visible'});assert.equal(await p.locator('#modalBody [data-frosthold-waymark]').count(),who==='inca'?2:0);await p.locator('#closeBtn').tap();
 assert.deepEqual(errors,[]);console.log('PASS actual independent Frosthold waymarks',width+'x'+height,who,order,JSON.stringify({remote,before,a,gate,inside,bPath,after}));await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
