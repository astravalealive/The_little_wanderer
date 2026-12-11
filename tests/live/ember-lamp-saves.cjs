'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const hook=`
 window.emberLampQA={
  stage(who){
   state.autonomy=false;controlledSibling=who;emberGateCooldown=0;
   if(who==='inca')Object.assign(incaActor,{ready:true,room:null,napping:false});
   if(!emberEnter(emberInteriorAPI.gates.great,false,who))throw Error('could not enter disposable room');
   // Model a saved Patch 139 actor who stopped exactly on a formerly non-solid fixture.
   const x=490,y=475;
   Object.assign(emberRoom,{x,y});Object.assign(state.emberVisit,{x,y});pageSuspended=true;save();
   return this.read();
  },
  read(){
   const r=emberRoom;
   return {room:r&&emberInteriorAPI.area(r.x,r.y),who:r?.who,x:r?.x,y:r?.y,
    visit:state.emberVisit,walkable:!!r&&emberInteriorAPI.walkable(r.x,r.y),
    atBase:emberInteriorAPI.walkable(490,475,0)};
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,who] of [[390,844,'haigen'],[844,390,'inca']]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,hook+mark)});});
  const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(u.hostname,'127.0.0.1');
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberLampQA,null,{timeout:65000});
  await p.goto(u.href,{waitUntil:'domcontentloaded'});await ready();
  const staged=await p.evaluate(who=>emberLampQA.stage(who),who);
  assert.equal(staged.who,who);assert.deepEqual([staged.x,staged.y],[490,475]);assert.equal(staged.walkable,false);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const r=await p.evaluate(()=>emberLampQA.read());
  const moved=Math.hypot(r.x-490,r.y-475);
  assert.equal(r.who,who);assert.equal(r.room,'Gatehall');assert.equal(r.atBase,false);
  assert.ok(r.walkable&&moved>0&&moved<=26);assert.equal(r.visit.gate,staged.visit.gate);assert.deepEqual([r.x,r.y],[r.visit.x,r.visit.y]);
  assert.deepEqual(errors,[]);await p.close();console.log(JSON.stringify({who,width,height,moved}));
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
