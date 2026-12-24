'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const live=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8976/haigen.html');
assert.equal(live.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
(async()=>{
 const b=process.env.WEBKIT_EXE?await webkit.launch({headless:true,executablePath:process.env.WEBKIT_EXE}):await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const ctx=await b.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const seed=JSON.stringify({worldLayout:3000,daytime:8216,x:1518,y:1833,wood:13,autonomy:false,devKitEnabled:true,memories:['Canonical save sentinel']});
  const regular=await ctx.newPage();
  await ctx.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await ctx.route('**/fixture-rehearsal-save',r=>r.fulfill({body:'<!doctype html><meta charset=utf-8><title>Disposable fixture</title>',contentType:'text/html'}));
  await ctx.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),s=await res.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   await r.fulfill({response:res,body:s.replace(m,`
    const labHouse=(id=window.__haigenPlacementReview?.id??280012)=>worldEditorBuiltinById.get(id);
    const toScreen=(x,y)=>{const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
     return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];};
    window.rehearsalQA={
     info(id){
      const o=labHouse(id),g=saltwickArt.homeSpec(o),resident=placementRehearsalTarget(o)?.resident;
      const view=t=>saltwickLife.view(saltwickResidents,t,saltwickResolvedLayout()).people.find(a=>a.id===resident);
      const atHome=view(0),atWork=view(100);
      return {at:[o.x,o.y],actor:[state.x,state.y],owner:haigenSaveOwner,room:visitorRoom?(visitorBuilding?.id??null):null,
       oldDoor:authoredTownDoorTap(g.x,g.y-42)?.id??null,newDoor:authoredTownDoorTap(o.x,o.y-42)?.id??null,
       home:atHome?[atHome.x,atHome.y]:null,out:atWork?[atWork.x,atWork.y]:null};
     },
     officeMove(who,old=false){
      const o=labHouse(280007),g=saltwickArt.office,x=old?g.x:o.x,y=old?g.y:o.y;
      controlledSibling=who;stockhouseExitWait=0;incaActor.doorWait=0;
      const a=who==='inca'?incaActor:state;
      Object.assign(a,{x,y:y+(who==='inca'?13:27),ready:true,room:null,resting:false,napping:false,autonomy:false});
      focusGameSiblingCamera(a);
      return {label:officeDoorAction()?.verb??null,sound:harbourFootfall(x,y+12),
       unchangedSibling:who==='inca'?[state.x,state.y]:[incaActor.x,incaActor.y]};
     },
     farmhouse(who){
      const o=labHouse(24000),g=saltwickArt.homeSpec(o),layout=isolatedFarmhouseLayout||inlandFarm.layout;
      if(who){
       controlledSibling=who;stockhouseExitWait=0;incaActor.doorWait=0;
       const a=who==='inca'?incaActor:state;
       Object.assign(a,{x:o.x,y:o.y+27,ready:true,room:null,resting:false,napping:false,autonomy:false});
       focusGameSiblingCamera(a);
      }
      const coords=m=>[Math.round(m.x),Math.round(m.y)],view=(f,t,l=layout)=>inlandFarm.view(f,t,l);
      const f=inlandFarm.create({version:1,cursor:15,sown:0,grain:10,seed:3}),p=saltwickLife.create({version:1,cursor:15,stock:{grain:0}});
      const ordinary=[0,25,36,96,108,141.99,154].map(t=>coords(view(f,t).person));
      const supply=[];
      let fixed=0,attempts=0,bad=[];
      for(const t of [16,19,27,29,44,55,60,104,106,113,120.99,122]){
       saltwickLife.advanceNetwork(p,f,t);
       const now=view(f,t),original=view(f,t,inlandFarm.layout);
       supply.push({t,at:coords(now.person),activity:now.person.activity,accepted:now.supply.accepted,inside:now.person.inside});
       const display=m=>JSON.stringify({...m,x:Math.round(m.x*1000),y:Math.round(m.y*1000)});
       if(t>=29&&t<=106&&display(now.person)===display(original.person))fixed++;
       if(JSON.stringify({flock:now.flock,loom:now.loom,stock:now.stock,supply:now.supply})!==
          JSON.stringify({flock:original.flock,loom:original.loom,stock:original.stock,supply:original.supply}))bad.push(t);
      }
      for(let j=1;j<=2;j++){
       const [x,y]=layout.home[j-1],[u,v]=layout.home[j];
       for(let i=0;i<=40;i++)for(const dx of [-8,0,8]){
        const X=x+(u-x)*i/40+dx,Y=y+(v-y)*i/40;
        attempts++;if(!drySceneryGround(X,Y,5)||blockedBySolid(X,Y,true))bad.push([X,Y]);
       }
      }
      return {at:[o.x,o.y],room:visitorRoom?(visitorBuilding?.id??null):null,
       canonical:[g.x,g.y],oldDoor:authoredTownDoorTap(g.x,g.y-42)?.id??null,newDoor:authoredTownDoorTap(o.x,o.y-42)?.id??null,
       doorTap:toScreen(o.x,o.y-46),ordinary,supply,fixed,attempts,bad};
     },
     track(){const o=labHouse();return toScreen(o.x,o.y-46);},
     leave(){const d=visitorDoor,r=gameCanvas.getBoundingClientRect();return d&&[r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];},
     save(){
      // All writes here land only in the rehearsal page's temporary map.
      state.wood=37;return writeGameSave(true);
     }
    };
   `+m)});
  });
  await regular.goto(new URL('./fixture-rehearsal-save',live).href);
  await regular.evaluate(([key,value])=>{localStorage.setItem(key,value);sessionStorage.setItem('rehearsal-canonical-session','unchanged');},[key,seed]);
  await regular.addInitScript(()=>{
   if(location.pathname.endsWith('/haigen.html'))window.__haigenSaveWriteBlocked=true;
  });
  await regular.goto(live.href,{waitUntil:'domcontentloaded'});
  const ready=async p=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rehearsalQA,null,{timeout:60000});
  await ready(regular);
  const normal=await regular.evaluate(()=>rehearsalQA.info());
  assert.deepEqual(normal.at,[1500,6965]);assert.notEqual(normal.owner,'isolated');
  const before=await regular.evaluate(k=>localStorage.getItem(k),key);
  assert.equal(before,seed);
  const names=[
   {id:280012,name:'Åsa’s cottage',x:1500,y:6965,work:[1585,7421]},
   {id:280013,name:'Runa’s cottage',x:2340,y:7040,work:[1775,7369]},
   {id:280004,name:'Torsten’s cottage',x:1980,y:8190,work:[1610,7910]},
   {id:280011,name:'Ragnhild’s cottage',x:1090,y:7382,work:[1350,7766]}
  ];
  const survey=regular.getByRole('region',{name:'Building placement survey'});
  const pick=async name=>{
   await regular.locator('#v127Gear').tap();
   const more=regular.locator('.v127-advanced');if(!await more.evaluate(e=>e.open))await more.locator('summary').tap();
   await regular.getByRole('button',{name:'Developer testing'}).tap();
   await regular.getByRole('button',{name:'Building previews',exact:true}).tap();
   await regular.getByRole('button',{name:'Building placement survey',exact:true}).tap();
   await regular.getByRole('button',{name,exact:true}).tap();
  };
  const tap=async(p,[x,y])=>{assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'game',JSON.stringify({width,x,y}));await p.touchscreen.tap(x,y);};
  const link=survey.getByRole('link',{name:'Test move in a copy'});
  for(const {id,name,x,y,work} of (process.env.FARMHOUSE_ONLY?[]:names)){
   await pick(name);
   for(let i=0;i<3;i++)await survey.getByRole('button',{name:'Move preview east'}).tap();
   assert.match(await link.getAttribute('href'),new RegExp('review=placement&building='+id+'&dx=96&dy=0$'));
   const [lab]=await Promise.all([ctx.waitForEvent('page'),link.tap()]);
   await ready(lab);
   assert.match(await lab.locator('#placementRehearsalStatus').innerText(),/moved in this copy only/);
   assert.equal(await lab.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
   const moved=await lab.evaluate(()=>rehearsalQA.info());
   assert.deepEqual(moved.at,[x+96,y]);assert.deepEqual(moved.home,[x+96,y+7]);assert.deepEqual(moved.out,work);
   assert.equal(moved.oldDoor,null);assert.equal(moved.newDoor,id);
   assert.equal(moved.owner,'isolated');assert.equal(await lab.evaluate(()=>window.opener),null);
   assert.equal(await lab.evaluate(()=>sessionStorage.getItem('rehearsal-canonical-session')),null);
   await tap(lab,await lab.evaluate(()=>rehearsalQA.track()));
   await lab.waitForFunction(i=>rehearsalQA.info().room===i&&rehearsalQA.leave(),id);
   await tap(lab,await lab.evaluate(()=>rehearsalQA.leave()));
   assert.equal(await lab.evaluate(()=>rehearsalQA.save()),true);
   assert.equal(await lab.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
   assert.equal(await regular.evaluate(k=>localStorage.getItem(k),key),before);
   assert.deepEqual((await regular.evaluate(i=>rehearsalQA.info(i),id)).at,[x,y]);
   await lab.reload();await ready(lab);
   assert.equal(await lab.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
   assert.notEqual(await lab.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
   if(id===280012){
    const blocked=new URL(lab.url());blocked.searchParams.set('dx','-96');
    await lab.goto(blocked.href);await ready(lab);
    assert.equal(await lab.locator('#placementRehearsalStatus').getAttribute('data-result'),'rejected');
    assert.deepEqual((await lab.evaluate(()=>rehearsalQA.info())).at,[1500,6965]);
    const surveyOnly=await regular.evaluate(()=>rehearsalQA.info(24006));
    const unsupported=new URL(lab.url());unsupported.searchParams.set('building','24006');unsupported.searchParams.set('dx','96');
    await lab.goto(unsupported.href);await ready(lab);
    assert.match(await lab.locator('#placementRehearsalStatus').innerText(),/preview-only/);
    assert.deepEqual((await lab.evaluate(()=>rehearsalQA.info())).at,surveyOnly.at);
    const malformed=new URL(lab.url());malformed.searchParams.set('dx','21');
    await lab.goto(malformed.href);
    await lab.getByText('This browser could not open an isolated review.',{exact:false}).waitFor();
   }
   await lab.close();
   await regular.bringToFront();
   await survey.getByRole('button',{name:'Done',exact:true}).tap();
  }
  if(!process.env.FARMHOUSE_ONLY){
  await pick('Harbour Office');
  for(let i=0;i<3;i++)await survey.getByRole('button',{name:'Move preview east'}).tap();
  assert.match(await link.getAttribute('href'),/review=placement&building=280007&dx=96&dy=0$/);
  const [office]=await Promise.all([ctx.waitForEvent('page'),link.tap()]);
  await ready(office);
  assert.equal(await office.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
  assert.deepEqual((await office.evaluate(()=>rehearsalQA.info())).at,[2562,7774]);
  for(const who of ['haigen','inca']){
   const former=await office.evaluate(w=>rehearsalQA.officeMove(w,true),who);
   assert.equal(former.label,null);assert.notEqual(former.sound,'plank');
   const now=await office.evaluate(w=>rehearsalQA.officeMove(w,false),who);
   assert.equal(now.label,'Enter office');assert.equal(now.sound,'plank');
   const control=office.locator('#interactBtn');
   await office.waitForFunction(()=>document.getElementById('interactBtn')?.getAttribute('aria-label')==='Enter office');
   await control.tap();
   await office.waitForFunction(()=>rehearsalQA.info().room===280007&&document.getElementById('interactBtn')?.getAttribute('aria-label')==='Step outside');
   await control.tap();
   await office.waitForFunction(()=>rehearsalQA.info().room===null);
   if(who==='inca')assert.deepEqual((await office.evaluate(()=>rehearsalQA.info())).actor,now.unchangedSibling);
  }
  assert.equal(await office.evaluate(()=>rehearsalQA.save()),true);
  assert.equal(await office.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
  await office.reload();await ready(office);
  assert.equal(await office.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
  assert.notEqual(await office.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
  await office.close();
  await regular.bringToFront();
  assert.deepEqual((await regular.evaluate(()=>rehearsalQA.info(280007))).at,[2466,7774]);
  await survey.getByRole('button',{name:'Done',exact:true}).tap();
  }
  await pick('Sigrid’s farmhouse');
  for(let i=0;i<3;i++)await survey.getByRole('button',{name:'Move preview west'}).tap();
  assert.match(await link.getAttribute('href'),/review=placement&building=24000&dx=-96&dy=0$/);
  const [farm]=await Promise.all([ctx.waitForEvent('page'),link.tap()]);
  await ready(farm);
  assert.equal(await farm.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed',await farm.locator('#placementRehearsalStatus').innerText());
  const routes=await farm.evaluate(()=>rehearsalQA.farmhouse());
  assert.deepEqual(routes.at,[559,5510]);assert.deepEqual(routes.canonical,[655,5510]);
  assert.equal(routes.oldDoor,null);assert.equal(routes.newDoor,24000);
  assert.deepEqual(routes.ordinary[0],[559,5518]);assert.deepEqual(routes.ordinary[2],[850,5999]);
  assert.deepEqual(routes.ordinary[4],[938,6421]);assert.deepEqual(routes.ordinary[6],[559,5518]);
  assert.deepEqual(routes.supply[0].at,[559,5518]);assert.equal(routes.supply[5].accepted,2);
  assert.equal(routes.fixed,6);assert.deepEqual(routes.supply.at(-1).at,[559,5518]);
  assert.equal(routes.attempts,246);assert.deepEqual(routes.bad,[]);
  for(const who of ['haigen','inca']){
   await tap(farm,(await farm.evaluate(w=>rehearsalQA.farmhouse(w),who)).doorTap);
   await farm.waitForFunction(()=>rehearsalQA.info(24000).room===24000&&rehearsalQA.leave());
   if(process.env.FARMHOUSE_SCREENSHOTS)await farm.screenshot({path:process.env.FARMHOUSE_SCREENSHOTS+'/farm-'+width+'-'+who+'.png'});
   await tap(farm,await farm.evaluate(()=>rehearsalQA.leave()));
   await farm.waitForFunction(()=>rehearsalQA.info(24000).room===null);
  }
  assert.equal(await farm.evaluate(()=>rehearsalQA.save()),true);
  await farm.reload();await ready(farm);
  assert.equal(await farm.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
  assert.deepEqual((await farm.evaluate(()=>rehearsalQA.farmhouse())).at,[559,5510]);
  assert.notEqual(await farm.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
  const badFarm=new URL(farm.url());badFarm.searchParams.set('dx','0');badFarm.searchParams.set('dy','128');
  await farm.goto(badFarm.href);await ready(farm);
  assert.equal(await farm.locator('#placementRehearsalStatus').getAttribute('data-result'),'rejected');
  // The enlarged civic foundations now reject the older southward move as crowded.
  assert.match(await farm.locator('#placementRehearsalStatus').innerText(),/wet or crowded spot/i);
  assert.deepEqual((await farm.evaluate(()=>rehearsalQA.farmhouse())).at,[655,5510]);
  // A separate surveyed dry, uncrowded fixture still exercises the blocked approach guard.
  badFarm.searchParams.set('dx','-64');badFarm.searchParams.set('dy','-32');
  await farm.goto(badFarm.href);await ready(farm);
  assert.equal(await farm.locator('#placementRehearsalStatus').getAttribute('data-result'),'rejected');
  assert.match(await farm.locator('#placementRehearsalStatus').innerText(),/approach is blocked/i);
  assert.deepEqual((await farm.evaluate(()=>rehearsalQA.farmhouse())).at,[655,5510]);
  await farm.close();await regular.bringToFront();
  assert.deepEqual((await regular.evaluate(()=>rehearsalQA.farmhouse())).at,[655,5510]);
  await survey.getByRole('button',{name:'Done',exact:true}).tap();
  console.log('PASS Sigrid same-side resident and sibling entrance, dry join, fixed farm and supply endpoints, temporary storage',width,height);
  assert.equal(await regular.evaluate(k=>localStorage.getItem(k),key),before);
  assert.equal(await regular.evaluate(()=>sessionStorage.getItem('rehearsal-canonical-session')),'unchanged');
  assert.deepEqual(errors,[]);
  console.log('PASS real survey link, safe isolated apply, original same-origin save intact, actual room, reload, and rejection',width,height);
  await ctx.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
