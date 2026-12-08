'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8779/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{
 for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
 const response=await r.fetch(),body=await response.text(),key=' window.__v127Bridge={';
 assert.equal(body.split(key).length,2);
 await r.fulfill({response,body:body.replace(key,`
 window.residentQA={
  visit(who){
   state.autonomy=false;state.daytime=94;controlledSibling=who;
   const actor=nikoActor(who),home=amyHome(),wolf=beasts.find(x=>x.kind==='wolf');
   if(!wolf||!home)throw Error('Missing real actor or home');
   Object.assign(amyActor,{x:home.x+100,y:home.y,ready:true,wait:0});
   Object.assign(wolf,{x:home.x+235,y:home.y});
   amyInspectWood(amyActor);
   Object.assign(amyActor,home);amyTrip.action=null;amyTrip.retry=state.residentClock+50000;
   Object.assign(actor,{x:home.x-20,y:home.y,ready:true,napping:false,room:null});
   cam.x=actor.x;cam.y=actor.y;state.familyAmyMeet={[who]:true};tickAmy(80);
   return {home,amy:residentBook.actors.amy.diary,seen:ironsideActor.ready};
  },
  known(who){return {person:residentBook.actors[who].memory,route:fieldBook(who)};},
  cell(){
   frostholdRoom={id:'cells',x:240,y:340};
   for(let j=0;j<1700;j++){state.residentClock+=50;tickIronside(50);}
   return {hidden:!ironsideActor.ready,cell:ironsideCell,known:!!siblingMemoryAnswer('haigen','Where is Dad?')};
  },
  save
 }; `+key)});
 });
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.residentQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const setup=await p.evaluate(w=>residentQA.visit(w),who);
 assert.equal(setup.seen,false);assert.ok(setup.amy.find(x=>x.tag==='wolfTrail'&&x.author==='amy'));
 await p.getByRole('button',{name:'Read Amy’s diary',exact:true}).tap();
 await p.getByRole('heading',{name:'Amy’s diary',exact:true}).waitFor();
 assert.match(await p.locator('#modalBody').innerText(),/wolf along the woodland trail/);
 const known=await p.evaluate(w=>residentQA.known(w),who);
 assert.ok(known.person.find(x=>x.author==='amy'&&x.via==='diary'));
 assert.ok(known.route.find(x=>x.source==='amy-diary'&&x.animal==='wolf'));
 await p.locator('#closeBtn').tap();
 await p.evaluate(()=>residentQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();
 assert.deepEqual(await p.evaluate(w=>residentQA.known(w),who),known);
 const cell=await p.evaluate(()=>residentQA.cell());
 assert.ok(cell.hidden&&cell.cell.patched&&cell.cell.inspected,JSON.stringify(cell));
 assert.ok(cell.cell.x>=170&&cell.cell.x<=197&&cell.cell.y>=146&&cell.cell.y<=312);
 assert.deepEqual(errors,[]);
 console.log('PASS physical diary at home, attributed warning after reload, private cell work without premature reveal',width,height,who);
 await p.close();
 }
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
