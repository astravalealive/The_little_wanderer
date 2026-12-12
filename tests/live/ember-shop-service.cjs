'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(s.split(mark).length,2);
   // Only the fixture advances the watch's clock; normal touch movement
   // and rendering remain active while the tests sample the whole route.
   assert.ok(s.includes(' tickEmberCrew(dt);'));
   await r.fulfill({response,body:s.replace(' tickEmberCrew(dt);',' if(!window.shopServiceQA)tickEmberCrew(dt);').replace(mark,`
    window.shopServiceQA={
     prepare(){
      state.autonomy=false;state.resting=false;controlledSibling='haigen';emberGateCooldown=0;
      emberEnter(emberInteriorAPI.gates.great,false,'haigen');
      Object.assign(emberRoom,{x:1000,y:762});Object.assign(state.emberVisit,{x:1000,y:762});
      emberCrew.provisions=0;
      for(const d of emberCrew.people)Object.assign(d,{mode:'work',elapsed:50000,hunger:d.id===3?46:0,fatigue:d.id===3?52:0});
      delete state.emberTrade;
      return writeGameSave(true);
     },
     status(){const q=emberClerk,d=emberCrew.people[3];
      return {room:[emberRoom.x,emberRoom.y],mode:d.mode,holding:!!q?.holding,
       point:q?[q.x,q.y]:null,clear:!q||emberInteriorAPI.walkable(q.x,q.y),
       trade:emberShowroomContext().atCounter,
       identities:emberCrew.people.map(d=>d.id)};
     },
     next(mode){
      const watch=emberCrew.people[3],opening=emberCrewTrail[0];
      emberClerk=null;
      Object.assign(watch,{mode,hunger:3,fatigue:55,elapsed:mode==='sleep'?13000:0,
       x:opening.x,y:opening.y,leg:-1,path:[],nav:null,quarters:'east-living-1'});
      const first=this.status();
      tickEmberCrew(50);
      return {first,after:this.status()};
     },
     advance(limit=200){const visits=[];let last=null,dist=0;
      for(let i=0;i<limit;i++){
       tickEmberCrew(50);const now=this.status();visits.push(now.mode);
       if(last?.point&&now.point)dist+=Math.hypot(now.point[0]-last.point[0],now.point[1]-last.point[1]);
       if(!now.clear||now.holding)return {now,visits:[...new Set(visits)],dist,ticks:i+1};
       last=now;
      }
      return {now:last,visits:[...new Set(visits)],dist,ticks:limit};
     }
    };
   `+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.shopServiceQA,null,{timeout:45000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(()=>shopServiceQA.prepare()),true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const arriving=await p.evaluate(()=>shopServiceQA.advance());
  assert.ok(arriving.now.holding&&arriving.now.clear,JSON.stringify(arriving));
  assert.ok(arriving.dist>230,JSON.stringify(arriving));
  assert.deepEqual(arriving.now.identities,[0,1,2,3]);
  assert.equal(arriving.now.trade,false,'approach can call but cannot buy across the room');
  const stick=await p.locator('#joy').boundingBox();
  const cd=await p.context().newCDPSession(p);
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
  await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  try{
   await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+stick.width*.39,y,id:1}]});
   await p.waitForFunction(()=>shopServiceQA.status().trade,null,{timeout:15000});
  }finally{await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  await p.locator('#interactBtn').tap();
  await p.getByRole('heading',{name:'Ember showroom',exact:true}).waitFor({timeout:12000});
  await p.locator('#closeBtn').tap();
  const call=await p.evaluate(()=>shopServiceQA.next('yard'));
  assert.equal(call.first.mode,'yard');assert.equal(call.after.mode,'approach');
  const yard=await p.evaluate(()=>shopServiceQA.advance(1200));
  assert.ok(yard.now.holding&&yard.now.clear,JSON.stringify(yard));
  assert.ok(yard.visits.includes('arriving')&&yard.dist>230,JSON.stringify(yard));
  await p.evaluate(()=>shopServiceQA.next('sleep'));
  const rest=await p.evaluate(()=>shopServiceQA.advance(1400));
  assert.ok(rest.now.holding&&rest.now.clear,JSON.stringify(rest));
  assert.ok(rest.visits.includes('sleep')&&rest.visits.includes('fromBed')&&rest.dist>230,JSON.stringify(rest));
  assert.deepEqual(errors,[]);
  console.log('PASS saved late shift, wider call, actual touch trade and same dwarf coming from yard and bed',width,height,
   'approach',arriving.ticks,'yard',yard.ticks,'rest',rest.ticks);
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
