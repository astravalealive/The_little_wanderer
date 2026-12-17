'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const hook=`
window.headQA={
 snapshot(){const q=headSeatPoint();return {q,session:headSeatSession?{...headSeatSession}:null,
  actor:controlledSibling==='inca'?[incaActor.x,incaActor.y]:[state.x,state.y],brian:[brianActor.x,brianActor.y],own:grandparents.sites?.chair,
  layout:this.layout(),outside:headSeatOutdoors(incaActor),position:state.uncleBrian,ready:headSeatArt.naturalWidth>0&&headBrianArt.naturalWidth>0&&headAmyArt.naturalWidth>0};},
 layout(){
  const q=headSeatPoint(),s=grandparents.sites,save=JSON.parse(localStorage.getItem('wandererV127PreviewSave')||'{}');
  return {q,mam:s?.chair,kev:s?.kevSeat,guests:campGuestSeats(),
   saved:save.grandparents?.chairAt,mamActor:{x:grandBook.actors.nanny.x,y:grandBook.actors.nanny.y},pose:grandparents.runtime.nanny.pose,
   dry:[q,s?.chair,...campGuestSeats()].filter(Boolean).every(p=>grandStand(p.x,p.y))};
 },
 amyBreak(){return {at:[amyActor.x,amyActor.y],trip:{action:amyTrip.action,goal:amyTrip.goal,retry:amyTrip.retry},session:headSeatSession,
  gate:headSeatAvailable('amy',headSeatPoint(),amyActor),needs:residentBook.actors.amy.needs,
  clock:state.residentClock,daytime:state.daytime,lore:residentLoreRuns.amy,m:grandparents.meal.m.phase};},
 guestPose(who){return seatedGuest(who)?.kind;},
 stageGuest(who,kind){
  const a=headSeatActor(who),p=campGuestSeats().find(x=>x.kind===kind);
  endHeadSeat(who);controlledSibling=who;Object.assign(a,{x:p.x,y:p.y+8,room:null});
  state.autonomy=false;focusGameSiblingCamera(a);cam.x=p.x;cam.y=p.y+28;
  return this.canvas(p.x,p.y-(kind==='log'?20:44));
 },
 mode(x){
  const p=headSeatPoint();if(!p)throw Error('no chair');
  endHeadSeat(headSeatSession?.who);for(const k of Object.keys(headSeatCooldown))delete headSeatCooldown[k];
  state.autonomy=false;state.resting=false;
  Object.assign(state,{x:p.x,y:p.y+8});focusGameSiblingCamera(state);cam.x=p.x;cam.y=p.y+28;
  Object.assign(brianActor,{x:p.x-327,y:p.y-120,wait:60000,ready:true,path:[],moving:false});
  Object.assign(amyActor,{x:p.x+320,y:p.y+120,wait:60000});
  if(x==='inca'){
   controlledSibling='inca';Object.assign(incaActor,{x:p.x,y:p.y+8,ready:true,room:null,napping:false});focusGameSiblingCamera(incaActor);
  }
  if(x==='amy'){
   Object.assign(amyActor,{x:p.x+84,y:p.y+32,wait:0,ready:true});
   // This is a quiet chair break: a full pantry and the end of a round.
   state.daytime=Math.floor(state.daytime/180)*180+45;
   state.amyLodging.berries=6;state.removed=[];grandparents.meal.m.stash.berries=24;
   grandparents.tick=()=>{}; // The cooking and chair jobs are tested separately.
   delete residentLoreRuns.amy;residentLoreBackoff.amy=state.residentClock+50000;
   Object.assign(residentBook.actors.amy,{memory:[],diary:[]});
   Object.assign(residentBook.actors.amy.needs,{food:85,energy:81,health:96});
   Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,holdUntil:0,scoutAfter:state.residentClock+50000});
  }
  if(x==='brian')Object.assign(brianActor,{x:p.x+85,y:p.y+35,wait:0,ready:true,path:[],moving:false});
  return {gate:this.gate(),point:p,brian:[brianActor.x,brianActor.y],chair:grandparents.sites?.chair};
 },
 gate(){
  const p=headSeatPoint();
  return {brian:headSeatAvailable('brian',p,brianActor),haigen:headSeatAvailable('haigen',p,state),ironside:ironsideActor.ready};
 },
 canvas(x,y){const r=gameCanvas.getBoundingClientRect(),z=worldZoom();return [r.left+r.width*(.5+(x-cam.x)*z/W),r.top+r.height*(.5+(y-cam.y)*z/H)];}
};`;
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox','--disable-gpu','--disable-software-rasterizer']}:{channel:'chrome',args:['--no-sandbox']}),headless:true});try{
for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true}),err=[];
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))err.push(m.text())});
 await p.addInitScript(s=>{if(!sessionStorage.seat171){localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s));sessionStorage.seat171=1;}},{...base,autonomy:false,x:1510,y:1650,daytime:155*180+45,campTier:2,campClearingDone:true,jager:{version:1,phase:'bonded'},structures:[{kind:'campfire',x:1522,y:1833,loaded:true,lit:true,fuel:620}],grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879}},lastSavedAt:Date.now()});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);await r.fulfill({response:res,body:s.replace(m,hook+m)});});
 const root=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9811/haigen.html');assert.equal(root.hostname,'127.0.0.1');
 await p.goto(root.href,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.headQA?.snapshot().ready,undefined,{timeout:65000});
 const layout=await p.evaluate(()=>headQA.layout());console.log(width,'Camp layout',layout);
 assert.ok(layout.dry&&layout.q.y===layout.mam.y&&layout.q.y<1833-100);
 assert.ok(layout.q.x-layout.mam.x>=140&&layout.q.x-layout.mam.x<=186);
 assert.equal((layout.q.x+layout.mam.x)/2,1522);
 assert.deepEqual(layout.kev,{x:1380,y:1879});
 assert.deepEqual(layout.saved,layout.mam,'Old chair entitlement and new canonical position get saved');
 assert.deepEqual(layout.guests.map(x=>x.kind),['chair','log']);
 await p.waitForFunction(()=>{const s=headQA.layout();return Math.hypot(s.mamActor.x-s.mam.x,s.mamActor.y-s.mam.y)<8&&['sit','story'].includes(s.pose);},undefined,{timeout:25000});
 const before=await p.evaluate(()=>headQA.mode('brian'));
 assert.deepEqual(before.gate,{brian:true,haigen:false,ironside:false});
 console.log(width,'Brian starts',JSON.stringify(before));
 await p.waitForFunction(()=>headQA.snapshot().session?.who==='brian'&&headQA.snapshot().session?.seated,undefined,{timeout:15000});
 const seated=await p.evaluate(()=>headQA.snapshot());
 assert.ok(Math.hypot(seated.brian[0]-before.brian[0],seated.brian[1]-before.brian[1])>70);
 assert.deepEqual(seated.brian,[seated.q.x,seated.q.y]);assert.deepEqual(seated.own,layout.mam);
 if(process.env.CAMP_LAYOUT_OUT)await p.screenshot({path:process.env.CAMP_LAYOUT_OUT+'/brian-'+width+'.png'});
 const guest=await p.evaluate(w=>headQA.mode(w),who);
 const q=guest.point;
 const tap=await p.evaluate(([x,y])=>headQA.canvas(x,y),[q.x,q.y-43]);
 assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,tap),'game');
 await p.touchscreen.tap(...tap);
 await p.waitForFunction(w=>{const s=headQA.snapshot().session;return s?.who===w&&s?.seated;},who,{timeout:9000});
 if(process.env.CAMP_LAYOUT_OUT)await p.screenshot({path:process.env.CAMP_LAYOUT_OUT+'/guest-'+width+'.png'});
 const j=await p.locator('#joy').boundingBox(),c=await p.context().newCDPSession(p),x=j.x+j.width/2,y=j.y+j.height/2;
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+j.width*.41,y,id:1}]});
 try{await p.waitForFunction(([w,px])=>{const s=headQA.snapshot();return s.session?.who!==w&&Math.abs(s.actor[0]-px)>12;},[who,q.x],{timeout:6000});}
 finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 if(who==='haigen'){
  await p.evaluate(()=>headQA.mode('amy'));
  try{await p.waitForFunction(()=>{const s=headQA.snapshot().session;return s?.who==='amy'&&s.seated;},undefined,{timeout:18000});}
  catch(e){console.error('Amy quiet break state',await p.evaluate(()=>headQA.amyBreak()));throw e;}
  if(process.env.CAMP_LAYOUT_OUT)await p.screenshot({path:process.env.CAMP_LAYOUT_OUT+'/amy-'+width+'.png'});
 }
 for(const kind of ['chair','log']){
  const pos=await p.evaluate(([w,k])=>headQA.stageGuest(w,k),[who,kind]);
  assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game');
  await p.touchscreen.tap(...pos);
  await p.waitForFunction(([w,k])=>headQA.guestPose(w)===k,[who,kind],{timeout:6000});
  if(process.env.CAMP_LAYOUT_OUT)await p.screenshot({path:process.env.CAMP_LAYOUT_OUT+'/'+kind+'-'+width+'.png'});
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+j.width*.41,y,id:1}]});
  try{await p.waitForFunction(w=>!headQA.guestPose(w),who,{timeout:6000});}
  finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 }
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.headQA?.snapshot().ready&&window.headQA?.layout().mam,undefined,{timeout:65000});
 const loaded=await p.evaluate(w=>({layout:headQA.layout(),guest:headQA.guestPose(w)}),who);
 assert.deepEqual(loaded.layout.mam,layout.mam);assert.deepEqual(loaded.layout.q,layout.q);assert.equal(loaded.guest,undefined);
 assert.deepEqual(err,[]);
 console.log(width,'PASS dry chair, preferred Brian, guest '+who+', release via real joystick');
 await p.close();
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
