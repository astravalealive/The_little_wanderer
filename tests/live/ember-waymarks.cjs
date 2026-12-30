'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8877/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const ids=['basalt-road-board','ember-gate-fork'];
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.EMBER_WIDTH||w===+process.env.EMBER_WIDTH)){
 const who=width===390?'haigen':'inca',peer=who==='haigen'?'inca':'haigen',gate=width===390?'great':'service';
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text())});
 p.setDefaultTimeout(30000);p.setDefaultNavigationTimeout(90000);
 if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.equal(raw.split(mark).length,2);
 await r.fulfill({response,body:raw.replace(mark,`
 window.emberWaymarkQA={
  ready:()=>!!emberMountainArt.naturalWidth&&window.__haigenTrailsReady===true&&fieldRouteGroundSettled(),
  actor(w){return w==='inca'?incaActor:state;},
  points(g){const road=emberRoad.map(([x,y])=>({x,y})).slice(7),api=emberInteriorAPI,gr=api.gates.great,ore=api.gates.service,ret=emberDoorReturn,point=q=>api.artPoint(...q),fork=point([410,268]);const great=gr.approach.map(point).filter(p=>p.y>=ret(gr).y).concat([ret(gr)]),toFork=great.slice(0,great.findIndex(q=>dist(q,fork)<.001)+1),service=ore.approach.map(point).concat([ret(ore)]);return [...road,...(g==='great'?great:[...toFork,...service.slice(1)])].filter((q,i,a)=>!i||dist(q,a[i-1])>1);},
  dry(q){return autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&familyWadeDepth(q.x,q.y)<=.000001&&!emberMountainBlocked(q.x,q.y)&&(!emberLavaAt(q.x,q.y)||emberCrossingDeck(q.x,q.y))&&!campDanger(q.x,q.y);},
  geometry(g){const points=this.points(g),samples=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(dist(a,b)/5);for(let k=0;k<=n;k++){const q={x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n};samples.push(this.dry(q));}}
   return {points,samples:samples.length,all:samples.every(Boolean),signs:emberWaymarks.map(m=>({id:m.id,dry:emberWaymarkDry(m),foot:Array.from({length:12},(_,i)=>emberWaymarkDry({x:m.x+12*Math.cos(i*Math.PI/6),y:m.y+12*Math.sin(i*Math.PI/6)})).every(Boolean)}))};},
  place(w,q,remote=false){close();emberRoom=null;emberDoorWalk=null;emberGateCooldown=0;incaVisit=null;controlledSibling=w;state.autonomy=false;state.resting=false;state.daytime=48;
   Object.assign(state,{x:400,y:750});Object.assign(incaActor,{x:500,y:740,ready:true,room:null,napping:false,moving:false,target:null,route:null});
   const a=this.actor(w);if(remote){cam.x=q.x;cam.y=q.y;cameraDetached=true;chartSurvey=true;return dist(a,q);}
   Object.assign(a,q);if(w==='inca')incaMind().position={...q,room:null}; setCameraZoom(1);focusGameSiblingCamera(a);return dist(a,q);},
  read(w){const a=this.actor(w),flags=id=>({notes:Object.fromEntries(emberWaymarks.map(m=>[m.id,emberWaymarkKnown(id,m)])),frost:Object.fromEntries(frostholdWaymarks.map(m=>[m.id,frostholdWaymarkKnown(id,m)])),truth:siblingMemoryAnswer(id,'Where is Dad?'),clue:firstIronsideClue.has(state.ironsideTrailClue,id)});
   return {x:a.x,y:a.y,dry:this.dry(a),selected:controlledSibling,room:emberRoom?.gate||null,guest:emberRoom?.guest||false,roomWho:emberRoom?.who||null,own:flags(w),peer:flags(w==='inca'?'haigen':'inca'),records:state.emberWaymarkNotes||null,stage:state.story.stage,visit:state.emberVisit||null,near:emberWaymarkNear(w,a,true)?.id||null};},
  gateScreen(g,inside=false){const d=emberInteriorAPI.gates[g],r=gameCanvas.getBoundingClientRect();if(inside){const v=emberView();return [r.left+(v.x+d.inside.x*v.z)*r.width/W,r.top+(v.y+d.inside.y*v.z)*r.height/H];}
   const q=emberInteriorAPI.artPoint(...d.art),z=worldZoom();return [r.left+(W/2+(q.x-cam.x)*z)*r.width/W,r.top+(H/2+(q.y-60-cam.y)*z)*r.height/H];},
  visual(id){const m=emberWaymarks.find(m=>m.id===id),list=[];drawEmberWaymarks(worldZoom(),list);return {visible:list.some(x=>Math.abs(x.y-m.y-3)<.1),distance:dist(this.actor(controlledSibling),m)};}
 };
 `+mark)});});
 const ready=async()=>{try{await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberWaymarkQA?.ready(),null,{timeout:Number(process.env.EMBER_READY_MS)||120000});}catch(e){console.error('READINESS',await p.evaluate(()=>({world:window.__haigenWorldReady,ui:window.__v127UIReady,trail:window.__haigenTrailsReady,qa:typeof window.emberWaymarkQA,ready:window.emberWaymarkQA?.ready(),error:document.getElementById('worldError')?.textContent})));throw e;}};
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();console.log('READY',width,who);
 const read=()=>p.evaluate(w=>emberWaymarkQA.read(w),who),geom=await p.evaluate(g=>emberWaymarkQA.geometry(g),gate);assert.ok(geom.all&&geom.signs.every(m=>m.dry&&m.foot),JSON.stringify(geom));
 const route=geom.points,sign1=width===390?ids[0]:ids[1],sign2=width===390?ids[1]:ids[0];
 assert.ok(await p.evaluate(w=>emberWaymarkQA.place(w,{x:6545.529142706151,y:2527.9555495773443},true),who)>1000);
 await p.waitForTimeout(750);const before=await read();assert.deepEqual(before.own.notes,{[ids[0]]:false,[ids[1]]:false});assert.deepEqual(before.peer.notes,before.own.notes);
 const quick=p.locator('[data-action=journalBtn]'),panel=p.locator('#discoveryJournal'),interact=p.locator('#interactBtn'),c=await p.context().newCDPSession(p);
 const visit=async()=>{let v=await read();if(!v.room){const pt=await p.evaluate(g=>emberWaymarkQA.gateScreen(g),gate);assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pt),'game');await p.touchscreen.tap(...pt);}
   await p.waitForFunction(([w,g])=>{const q=emberWaymarkQA.read(w);return q.room===g&&!q.guest&&q.roomWho===w;},[who,gate],{timeout:15000});
   const entered=await read();assert.equal(entered.visit.gate,gate);assert.deepEqual(entered.peer,before.peer);
   const exit=await p.evaluate(g=>emberWaymarkQA.gateScreen(g,true),gate);assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,exit),'game');await p.touchscreen.tap(...exit);
   await p.waitForFunction(w=>!emberWaymarkQA.read(w).room,who,{timeout:15000});const after=await read();assert.ok(after.dry&&!after.visit);return {entered,after};};
 let traveled=0,min=Infinity,way=[],learned=new Set();async function walk(q){const a=await read();if(a.room){assert.equal(a.room,gate);return;}
  const d=Math.hypot(q.x-a.x,q.y-a.y);if(d<14)return;
  const jb=await p.locator('#joy').boundingBox(),center={x:jb.x+jb.width/2,y:jb.y+jb.height/2};assert.ok(jb);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
  try{for(let attempt=0;attempt<90;attempt++){const v=await read(),dx=q.x-v.x,dy=q.y-v.y,n=Math.hypot(dx,dy);if(v.room||n<=14)break;
    assert.ok(v.dry,JSON.stringify(v));const k=Math.min(38,Math.max(15,n*.60));await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+dx/n*k,y:center.y+dy/n*k}]});await p.waitForTimeout(n<40?35:80);
   }}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const v=await read();assert.ok(v.room||Math.hypot(q.x-v.x,q.y-v.y)<25,JSON.stringify({q,v}));assert.ok(v.dry||v.room);traveled+=Math.hypot(a.x-v.x,a.y-v.y);way.push([v.x,v.y]);console.log('WALK',width,Math.round(q.x),Math.round(q.y),'actual',Math.round(v.x),Math.round(v.y),'dry',v.dry,'distance',Math.hypot(q.x-v.x,q.y-v.y).toFixed(2));
 }
 async function learn(id,otherKnown){learned.add(id);console.log('READ',width,id);await p.waitForFunction(([w,id])=>{const q=emberWaymarkQA.read(w);return q.near===id&&q.dry;},[who,id],{timeout:15000});
  const vis=await p.evaluate(id=>emberWaymarkQA.visual(id),id);assert.ok(vis.visible&&vis.distance<72);min=Math.min(min,vis.distance);
  await p.waitForFunction(([w,id])=>emberWaymarkQA.read(w).own.notes[id],[who,id],{timeout:15000});
  const v=await read();assert.equal(v.own.notes[id],true);assert.equal(v.own.notes[id===ids[0]?ids[1]:ids[0]],otherKnown);assert.deepEqual(v.peer,before.peer);assert.equal(v.own.truth,before.own.truth);assert.equal(v.own.clue,before.own.clue);assert.deepEqual(v.own.frost,before.own.frost);assert.equal(v.stage,before.stage);
  if(process.env.EMBER_WAYMARK_OUT)await p.screenshot({path:process.env.EMBER_WAYMARK_OUT+'/'+width+'-'+id+'.png',timeout:90000});
  await interact.tap();await p.locator('#modalBody').getByRole('heading',{name:id===ids[0]?'Basalt road wayboard':'Ember gate fork stone'}).waitFor({state:'visible',timeout:15000});
  assert.match(await p.locator('#modalBody').innerText(),id===ids[0]?/woodland trail/:/Great Gate.*Ore Gate/s);await p.locator('#closeBtn').tap();
  await quick.tap();await panel.waitFor({state:'visible'});assert.equal(await panel.locator('[data-ember-waymark]').count(),otherKnown?2:1);await p.locator('#closeBtn').tap();
 }
 let gateProof;
 if(width===390){await p.evaluate(([w,q])=>emberWaymarkQA.place(w,q),[who,route[0]]);for(const q of route.slice(1)){await walk(q);if(Math.abs(q.x-6530)<1){await walk({x:6540,y:2490});}const v=await read();if(!learned.has(sign1)&&v.near===sign1){await learn(sign1,false);}else if(!learned.has(sign2)&&v.near===sign2){await learn(sign2,true);}if(v.room)break;}gateProof=await visit();}
 else{await p.evaluate(([w,q])=>emberWaymarkQA.place(w,q),[who,route.at(-1)]);gateProof=await visit();await p.waitForTimeout(750);for(const q of route.slice(0,-1).reverse()){await walk(q);if(Math.abs(q.x-6530)<1){await walk({x:6540,y:2490});}const v=await read();if(!learned.has(sign1)&&v.near===sign1){await learn(sign1,false);}else if(!learned.has(sign2)&&v.near===sign2){await learn(sign2,true);}}}
 const end=await read();assert.ok(!end.room&&end.dry);assert.ok(end.own.notes[sign1]&&end.own.notes[sign2]);assert.deepEqual(end.peer,before.peer);assert.equal(Object.keys(end.records[who]).length,2);assert.equal(traveled>500,true);assert.ok(Number.isFinite(min));assert.equal(learned.size,2);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const after=await read();assert.deepEqual(after.records,end.records);assert.deepEqual(after.own,end.own);assert.deepEqual(after.peer,before.peer);assert.equal(after.stage,before.stage);
 await quick.tap();await panel.waitFor({state:'visible'});assert.equal(await panel.locator('[data-ember-waymark]').count(),who==='haigen'?2:0);await p.locator('#closeBtn').tap();
 await p.getByRole('button',{name:'Open Inca’s journal',exact:true}).tap();await p.locator('#modalBody').getByRole('heading',{name:'Inca’s Journal'}).waitFor({state:'visible'});assert.equal(await p.locator('#modalBody [data-ember-waymark]').count(),who==='inca'?2:0);await p.locator('#closeBtn').tap();
 assert.deepEqual(errors,[]);console.log('PASS actual independent Ember waymarks',width+'x'+height,who,gate,JSON.stringify({samples:geom.samples,traveled,min,way,gateProof,end,after}));await p.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
