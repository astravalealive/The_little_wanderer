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
      if(!hit)throw Error('Actor not painted: '+name);
      const box=gameCanvas.getBoundingClientRect(),zoom=worldZoom();
      return {kind:rt.task?.kind,ground:rt.task?.ground?.kind,pose:rt.pose,moved:dist(a,from),
       x:box.left+(W/2+(hit.x-cam.x)*zoom)*box.width/W,
       y:box.top+(H/2+(hit.y-61-cam.y)*zoom)*box.height/H};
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
   await p.waitForFunction(()=>Array.from(document.images).every(i=>i.complete),null,{timeout:30000,polling:200});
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
    await p.locator('#overlay .close').tap();
    assert.equal(await p.locator('#overlay.open').count(),0);
   }
   assert.equal(await p.evaluate(()=>checkInFallbackQA()),'Walking nearby.','Do not claim an unknown destination');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Kev’s dusk torch round and Mam’s real stroll shown on sprite taps; both panels close.');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
