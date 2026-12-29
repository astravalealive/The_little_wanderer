'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8935/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [w,h] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={';
   assert.equal(source.split(m).length,2);
   await r.fulfill({response,body:source.replace(m,`
    window.daveVisitQA={
     setup(traffic=false){
      // This fixture advances the real crew by explicit ticks. Do not let the
      // visible frame run that same clock or move the camera between touch samples.
      pageSuspended=true;
      Object.assign(state,{daytime:41,food:4,vegetables:6,rawMeat:3,fish:3,autonomy:false,resting:false,campClearingDone:true});
      state.emberTrade={...emberTrade.clean(null),active:true,gold:8};
      state.emberForgeWork=emberForge.clean(null);
      Object.assign(state.emberForgeWork,{ore:0,bars:0});
      atelier.purse=4;emberCrew.provisions=0;Object.assign(emberKitchen,emberKitchenAPI.clean(null));
      Object.assign(state.emberCampVisit,emberCampAPI.restore(null,emberCampRoute));
      state.emberSupply.kind='idle';
      // Start the disposable roster explicitly, not at a random point
      // in the animation frame that happened to load before this test.
      for(const a of emberCrew.people)Object.assign(a,{x:a.home.x,y:a.home.y,mode:'yard',elapsed:0,leg:-1,hunger:20,fatigue:3,nav:null,target:null,path:[],campNav:null,campRetry:0,stairDetour:null,stairDetourKey:null,waitUntil:emberCrewTime+350000,clueRetry:emberCrewTime+100000,lastTick:emberCrewTime});
      const d=emberCrew.people[2];
      Object.assign(d,{mode:'work',elapsed:0,leg:-1,hunger:20,fatigue:3});
      // Reproduce a genuine old-save opposing stair pair: P454 left
      // Dave waiting until the 72-second assembly timeout.
      if(traffic){Object.assign(emberCrew.people[0],emberCrewTrail[6],{mode:'descending',leg:5});Object.assign(emberCrew.people[3],emberCrewTrail[0],{mode:'approach',leg:1});}

      return {roster:emberCrew.people.map(d=>d.name),length:emberCampRoute.total,
       blocked:emberCampRoute.spans.flatMap(s=>Array.from({length:Math.ceil(s.len/2)+1},(_,i)=>i/Math.ceil(s.len/2)).map(t=>[s.a.x+t*s.dx,s.a.y+t*s.dy]).filter(([x,y])=>!autoStand(x,y))).slice(0,15)};
     },
     nextGuest(visits){
      this.setup();state.emberCampVisit.visits=visits;
      for(const d of emberCrew.people)Object.assign(d,{mode:'work',elapsed:d.id===3?12000:0,leg:-1,hunger:20,fatigue:3,campNav:null});
     },
     run(to,id=2){
      pageSuspended=true;
      let walked=0,steps=0,max=0,minDry=true,yielded=false,newOverlap=false,assemblyDry=true;
      while(state.emberCampVisit.kind!==to&&steps++<4300){
       const d=emberCrew.people[id],active=d.mode==='supply',prev={x:d.x,y:d.y},watch=emberCrew.people[3],watchMode=watch.mode,assembling=state.emberCampVisit.kind==='assemble'||(state.emberCampVisit.kind==='idle'&&to==='visiting'),outside=emberCrew.people.filter(a=>!emberForge.inRoom(a)&&a.mode!=='supply').map(a=>({a,x:a.x,y:a.y}));
       tickEmberCrew(50);
       if(watchMode==='approach'&&watch.mode==='descending')yielded=true;
       if(assembling){for(let i=0;i<outside.length;i++){const a=outside[i];if(emberForge.inRoom(a.a)||a.a.mode==='supply')continue;assemblyDry&&=autoStand(a.a.x,a.a.y);for(let j=i+1;j<outside.length;j++){const b=outside[j];if(emberForge.inRoom(b.a)||b.a.mode==='supply')continue;const prior=dist(a,b),next=dist(a.a,b.a);if((prior>=54&&next<54-1e-5)||(prior<54&&next<prior-1e-5))newOverlap=true;}}}
       if(active&&d.mode==='supply'){
        const stride=dist(prev,d);walked+=stride;max=Math.max(max,stride);minDry&&=autoStand(d.x,d.y);
       }
      }
      state.daytime=92; // no other visit may begin during assertions
      return {walked,steps,max,minDry,yielded,newOverlap,assemblyDry,...this.read(id)};
     },
     read(id=2){
      const q=state.emberCampVisit,d=emberCrew.people[id],l=state.emberTrade;
      return {kind:q.kind,id:q.id,cargo:q.cargo,packed:q.bought,arrived:q.delivered,
       paid:q.paid,gold:l?.gold,purse:atelier.purse,food:state.food,veg:state.vegetables,meat:state.rawMeat,fish:state.fish,stock:emberCrew.provisions,ingredients:{...emberKitchen.stock},x:d.x,y:d.y,
       visitMode:d.mode,copies:emberCrew.people.filter(a=>a.id===id).length,inside:emberForge.insideCrew(emberCrew,state.emberForgeWork).some(a=>a.id===id),
       saltwick:state.emberSupply.kind};
     },
     approach(id=2){
      const d=emberCrew.people[id];state.x=d.x+37;state.y=d.y+24;focusGameSiblingCamera(state);
      pageSuspended=true;cam.x=d.x;cam.y=d.y-25;draw();
      return actionButtonState().verb;
     },
     target(id=2){
      const d=emberCrew.people[id],r=gameCanvas.getBoundingClientRect(),z=worldZoom(),f=dwarfCachedFrame(dwarfFrameSource(d));
      // A different resident can walk in front of the visitor during real
      // startup (Nanny's foreground hit correctly opens her check-in).
      // Tap an actual opaque, unobstructed pixel of the guest instead.
      if(!f)throw Error('Visitor art not ready');
      const height=105,width=height*f.w/f.h,top=d.y-height+5,left=d.x-width/2;
      const chairs=[headSeatPoint(),...campGuestSeats()].filter(Boolean);
      for(const dy of [-55,-35,-75,-17,-90])for(const dx of [0,8,-8,16,-16,23,-23]){
       const x=d.x+dx,y=d.y+dy,px=Math.floor(f.l+(x-left)/width*f.w),py=Math.floor(f.t+(y-top)/height*f.h);
       if(px<f.l||px>=f.l+f.w||py<f.t||py>=f.t+f.h||f.c.getContext('2d').getImageData(px,py,1,1).data[3]<128)continue;
       if(campCheckInHits.some(h=>Math.abs(x-h.x)<=h.halfW&&y>=h.y-h.height&&y<=h.y+4)||
        chairs.some(p=>Math.abs(x-p.x)<(p.kind==='log'?61:53)&&y>=p.y-(p.kind==='log'?44:p.kind==='chair'?111:158)&&y<=p.y+9))continue;
       const at={x:r.left+(W/2+(x-cam.x)*z)*r.width/W,y:r.top+(H/2+(y-cam.y)*z)*r.height/H};
       if(document.elementFromPoint(at.x,at.y)===gameCanvas)return {...at,dx,dy};
      }
      throw Error('No exposed visitor sprite pixel at the trade fixture');
     }
    };`+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=async()=>{
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.daveVisitQA,undefined,{timeout:50000});
   // World readiness occurs before the real Knowledge Stone loading fade completes.
   // Keep the real frame running until the canvas can receive touch.
   await p.waitForFunction(()=>{const opening=document.getElementById('woodlandOpening');return !opening||opening.hidden||getComputedStyle(opening).pointerEvents==='none';},undefined,{timeout:60000});
  };
  await ready();
  const setup=await p.evaluate(traffic=>daveVisitQA.setup(traffic),w===1024);assert.equal(setup.roster[2],'Dave Ironroot');
  assert.ok(setup.length>4000);assert.deepEqual(setup.blocked,[]);
  const there=await p.evaluate(()=>daveVisitQA.run('visiting'));console.log('arrival',w,there);
  assert.equal(there.kind,'visiting');assert.equal(there.id,2);assert.equal(there.copies,1);assert.equal(there.inside,false);
  assert.ok(there.minDry&&there.max<5.51&&there.walked>=setup.length-6);if(w===1024)assert.ok(there.yielded&&there.assemblyDry&&!there.newOverlap,JSON.stringify(there));assert.equal(there.stock,0);
  assert.equal(await p.evaluate(()=>daveVisitQA.approach()),'Trade for provisions');
  const q=await p.evaluate(()=>daveVisitQA.target());
  const firstHits=await p.evaluate(({x,y})=>document.elementsFromPoint(x,y).slice(0,5).map(e=>({tag:e.tagName,id:e.id,cls:e.className,text:e.innerText?.slice(0,130),outer:e.outerHTML?.slice(0,180)})),q);
  if(firstHits[0]?.id!=='game'){console.log('DAVE TAP BLOCKED',q,firstHits);if(process.env.DAVE_QA_OUT)await p.screenshot({path:process.env.DAVE_QA_OUT+'/blocked-dave.png'});}
  assert.equal(firstHits[0]?.id,'game');await p.touchscreen.tap(q.x,q.y);
  await p.getByRole('heading',{name:'Dave Ironroot · Visiting First Clearing'}).waitFor({timeout:4000});
  assert.equal(await p.locator('[data-ember-camp-ingredient]').count(),1);
  await p.getByRole('button',{name:'Sell a vegetable · 2 gold'}).tap();
  const sold=await p.evaluate(()=>daveVisitQA.read());
  assert.deepEqual([sold.food,sold.veg,sold.meat,sold.fish,sold.purse,sold.gold,sold.cargo,sold.stock,sold.arrived,sold.packed,sold.paid],[4,5,3,3,6,6,1,0,0,1,2]);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const resumed=await p.evaluate(()=>daveVisitQA.read());
  assert.deepEqual([resumed.kind,resumed.id,resumed.food,resumed.veg,resumed.purse,resumed.cargo,resumed.stock],['visiting',2,4,5,6,1,0]);
  const home=await p.evaluate(()=>daveVisitQA.run('idle'));console.log('return',w,home);
  assert.equal(home.kind,'idle');assert.equal(home.visitMode,'yard');assert.equal(home.stock,0);assert.equal(home.ingredients.vegetables,1);assert.equal(home.cargo,0);
  assert.ok(home.minDry&&home.max<5.51&&home.walked>=setup.length-6);
  assert.deepEqual([home.food,home.veg,home.purse,home.gold,home.arrived],[4,5,6,6,1]);
  if(w===1024)for(const [visits,id] of [[2,0],[5,1],[8,3]]){
   const guest=await p.evaluate(([v,g])=>{daveVisitQA.nextGuest(v);return daveVisitQA.run('visiting',g);},[visits,id]);
   assert.equal(guest.kind,'visiting');assert.equal(guest.id,id);assert.equal(guest.copies,1);assert.equal(guest.inside,false);
   assert.ok(guest.walked>=setup.length-6&&guest.minDry&&guest.max<5.51);
   if(id===0){
    assert.equal(await p.evaluate(i=>daveVisitQA.approach(i),id),'Trade for provisions');
    const t=await p.evaluate(i=>daveVisitQA.target(i),id);const hits=await p.evaluate(({x,y})=>document.elementsFromPoint(x,y).slice(0,5).map(e=>({tag:e.tagName,id:e.id,cls:e.className,text:e.innerText?.slice(0,130),outer:e.outerHTML?.slice(0,180)})),t);
    if(hits[0]?.id!=='game'){console.log('BROKKR TAP BLOCKED',t,hits);if(process.env.DAVE_QA_OUT)await p.screenshot({path:process.env.DAVE_QA_OUT+'/blocked.png'});}
    assert.equal(hits[0]?.id,'game');await p.touchscreen.tap(t.x,t.y);
    await p.getByRole('heading',{name:'Brokkr · Visiting First Clearing'}).waitFor({timeout:4000});
    assert.equal(await p.locator('[data-ember-camp-ingredient]').count(),3);
    await p.getByRole('button',{name:'Sell a fish · 2 gold'}).tap();
    await p.getByRole('button',{name:'Sell raw meat · 2 gold'}).tap();
    await p.keyboard.press('Escape');
    const mixed=await p.evaluate(i=>daveVisitQA.read(i),id);
    assert.deepEqual([mixed.food,mixed.veg,mixed.fish,mixed.meat,mixed.paid,mixed.cargo,mixed.stock],[4,6,2,2,4,2,0]);
   }
   const back=await p.evaluate(g=>daveVisitQA.run('idle',g),id);
   assert.equal(back.visitMode,'yard');assert.equal(back.arrived,id===0?2:0);assert.equal(back.paid,id===0?4:0);
   assert.ok(back.walked>=setup.length-6&&back.minDry&&back.max<5.51);
   if(id===0)assert.deepEqual([back.ingredients.rawMeat,back.ingredients.fish,back.stock],[1,1,0]);
   console.log('PASS other real dwarf can visit and return without food or duplicate',id);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS real Dave one-roster two bridges, touch exchange and delivery after save reload',w,h);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

