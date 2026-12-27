'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8940/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use disposable browser saves');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),source=await response.text(),marker=' window.__v127Bridge={';
    assert.equal(source.split(marker).length,2);
    await r.fulfill({response,body:source.replace(marker,`
     window.checkInArtsReady=()=>Object.values(grandArt).every(i=>i.complete&&i.naturalWidth>0);
     window.checkInQA=(id)=>{
      pageSuspended=true;
      state.campClearingDone=true;state.autonomy=false;state.resting=false;state.emberCookset='';
      state.weather.mode='clear';state.weather.rain=0;state.food=8;
      state.daytime=id==='kev'?72:33;state.residentClock+=1000;
      state.wood=state.twigs=state.stone=0;
      controlledSibling='haigen';
      const sites=grandSites(),a=grandBook.actors[id],rt=grandparents.runtime[id];
      const home=sites[id+'Seat']||sites[id];Object.assign(a,home,{food:100,energy:100});
      Object.assign(rt,{task:null,pose:'idle',dir:'down',retry:0,roamAfter:0,roamLeg:0});
      const other=id==='kev'?'nanny':'kev';
      Object.assign(grandBook.actors[other],sites[other],{food:25,energy:25});
      state.structures=state.structures.filter(q=>q.kind!=='trailLantern');
      if(id==='kev'){
       const post=Array.from({length:16},(_,i)=>({x:a.x+175*Math.cos(i*Math.PI/8),y:a.y+175*Math.sin(i*Math.PI/8),id:'check-in-lamp',kind:'trailLantern',lit:false}))
        .find(q=>{const g=kevGroundApproach(a,q);return g&&dist(a,g)>65&&campDistance(q.x,q.y)<620&&campDoorDryLine(a,g);});
       if(!post)throw Error('No dry post fixture');
       state.structures.push(post);kevGroundScanAt=0;
      }else{
       incey.lastAutoDay=Math.floor(state.daytime/180);incey.run=null;
      }
      const viewer=Array.from({length:12},(_,i)=>({x:a.x+50*Math.cos(i*Math.PI/6),y:a.y+50*Math.sin(i*Math.PI/6)}))
       .find(q=>grandStand(q.x,q.y)&&!campDanger(q.x,q.y));
      if(!viewer)throw Error('No dry viewer fixture');
      Object.assign(state,viewer);
      const from={x:a.x,y:a.y};
      time+=50;state.residentClock+=50;grandparents.tick(50,state.residentClock);
      const name=id==='kev'?'Grandad Kev':'Big Nanny';
      cam.x=a.x;cam.y=a.y-62;draw();
      const hit=campCheckInHits.find(h=>h.name===name);
      if(!hit)throw Error('Actor not painted: '+name+JSON.stringify({art:Object.values(grandArt).map(i=>[i.complete,i.naturalWidth]),pose:rt.pose,task:rt.task,cam,zoom:cameraZoom,grandIsIndoors:grandIsIndoors(id),raft:sharedRaftAfloat(id),sites:!!grandparents.sites,from,a,drawables:campCheckInHits.length}));
      const box=gameCanvas.getBoundingClientRect(),zoom=worldZoom();
      return {kind:rt.task?.kind,ground:rt.task?.ground?.kind,pose:rt.pose,moved:dist(a,from),
       x:box.left+(W/2+(hit.x-cam.x)*zoom)*box.width/W,
       y:box.top+(H/2+(hit.y-61-cam.y)*zoom)*box.height/H};
     };

     window.kevRequestQA={
      prepare(who){
       checkInQA('kev');controlledSibling=who;
       const a=grandBook.actors.kev,r=grandparents.runtime.kev,from={x:a.x,y:a.y};
       state.daytime=65;state.structures=state.structures.filter(q=>q.kind!=='trailLantern');
       state.kevTorchRequestDay=undefined;
       const lamp=Array.from({length:16},(_,i)=>({x:a.x+124*Math.cos(i*Math.PI/8),y:a.y+124*Math.sin(i*Math.PI/8),id:'requested-test-lamp',kind:'trailLantern',lit:false}))
        .find(q=>{const g=kevGroundApproach(a,q);return g&&dist(a,g)>47&&campDoorDryLine(a,g)&&campDistance(q.x,q.y)<620;});
       if(!lamp)throw Error('No short safe lamp route');
       state.structures.push(lamp);kevGroundRetry.clear();
       const sibling=nikoActor();Object.assign(sibling,{x:state.x,y:state.y,ready:true});
       Object.assign(r,{task:null,pose:'idle',dir:'down'});
       const original=state.residentClock;kevGroundScanAt=0;
       const unasked=kevGroundJob(a,original);kevGroundScanAt=0;
       cam.x=from.x;cam.y=from.y-65;draw();
       const h=campCheckInHits.find(h=>h.name==='Grandad Kev');
       const box=gameCanvas.getBoundingClientRect(),z=worldZoom();
       return {unasked:unasked?.kind??null,x:box.left+(W/2+(h.x-cam.x)*z)*box.width/W,y:box.top+(H/2+(h.y-61-cam.y)*z)*box.height/H,...this.info()};
      },
      info(){
       const a=grandBook.actors.kev,lamp=state.structures.find(p=>p.id==='requested-test-lamp'),owner=nikoActor();
       return {asked:campRequestPending('kev'),now:[a.x,a.y],player:[owner.x,owner.y],who:controlledSibling,lit:!!lamp&&torchPostBurning(lamp),burns:lamp?.kevBurns??0};
      },
      play(){
       const before=this.info();
       for(let i=0;i<210&&!this.info().lit;i++){
        time+=50;state.residentClock+=50;grandparents.tick(50,state.residentClock);
       }
       return {before,after:this.info()};
      }
     };
     window.checkInFallbackQA=()=>{
      const r=grandparents.runtime.nanny;
      Object.assign(r,{task:null,pose:'walk'});
      return campGrandCheckInActivity(r);
     };
    `+marker)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.checkInQA,null,{timeout:90000,polling:200});
   // Wait for real actor atlases, then tap the actual sprite, not the text formatter.
   await p.waitForFunction(()=>Array.from(document.images).every(i=>i.complete)&&window.checkInArtsReady(),null,{timeout:30000,polling:200});
   for(const [id,name,kind,why] of [
    ['kev','Grandad Kev','grounds','Going to light a torch post for the evening.'],
    ['nanny','Big Nanny','roam','Taking a stroll around camp.']
   ]){
    const h=await p.evaluate(id=>checkInQA(id),id);
    assert.equal(h.kind,kind,JSON.stringify(h));if(id==='kev')assert.equal(h.ground,'light');assert.equal(h.pose,'walk');assert.ok(h.moved>0);
    await p.touchscreen.tap(h.x,h.y);
    const panel=p.locator('#overlay.open #campCheckInActivity');
    await panel.waitFor({timeout:3500});
    assert.equal(await p.locator('#overlay.open h2').textContent(),name);
    assert.equal(await panel.textContent(),why);
    assert.match(await p.locator('#overlay.open #grandMindSummary').textContent(),/Food \d+% · Energy \d+% · \d+ observations/);
    await p.getByRole('heading',{name:'Family',exact:true}).waitFor();
    await p.getByText('Haigen · family member',{exact:true}).waitFor();
    await p.getByText('Inca · family member',{exact:true}).waitFor();
    await p.locator('#overlay .close').tap();
    assert.equal(await p.locator('#overlay.open').count(),0);
   }

   const who=height>800?'haigen':'inca';
   const offer=await p.evaluate(who=>kevRequestQA.prepare(who),who);
   assert.equal(offer.unasked,null,'a lone nearby post can wait in the ordinary early-round routine');
   await p.touchscreen.tap(offer.x,offer.y);
   await p.getByRole('button',{name:'Ask Kev to light the torches',exact:true}).tap();
   const asked=await p.evaluate(()=>kevRequestQA.info());
   assert.equal(asked.asked,true);assert.equal(asked.lit,false,'the tap itself cannot light a post');
   assert.deepEqual(asked.now,offer.now);assert.deepEqual(asked.player,offer.player);
   const complete=await p.evaluate(()=>kevRequestQA.play());
   assert.equal(complete.after.lit,true,JSON.stringify(complete));assert.equal(complete.after.burns,1);
   assert.equal(complete.after.asked,false);assert.equal(complete.after.who,who);
   assert.notDeepEqual(complete.before.now,complete.after.now);assert.deepEqual(complete.after.player,offer.player);
   assert.equal(await p.evaluate(()=>checkInFallbackQA()),'Walking nearby.','Do not claim an unknown destination');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Kev’s dusk torch round and Mam’s real stroll shown on sprite taps; and a contextual request sends Kev to light one actual post without changing player control.');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

