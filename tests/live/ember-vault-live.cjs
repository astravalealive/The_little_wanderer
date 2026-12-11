'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
const out=process.env.EMBER_QA_OUT;
assert.equal(base.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844],['phone-landscape',844,390]]){
   const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
   const p=await context.newPage(),errors=[],asset=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))errors.push(m.text());});
   p.on('response',r=>{if(r.status()===200&&r.url().includes('/ember-vault-backdrop.webp'))asset.push(r.url());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const rp=await r.fetch(),body=await rp.text(),mark=' window.__v127Bridge={';
    assert.ok(body.includes(mark));
    await r.fulfill({response:rp,body:body.replace(mark,`
     window.liveVaultQA={
      outside(){const g=emberInteriorAPI.gates.great,p=emberDoorReturn(g);state.x=cam.x=p.x;state.y=cam.y=p.y;state.autonomy=false;state.resting=false;emberGateCooldown=0;cameraDetached=false;},
      gate(){const g=emberInteriorAPI.gates.great,p=emberInteriorAPI.artPoint(...g.art),z=worldZoom(),a=gameCanvas.getBoundingClientRect();
       return [a.left+(W/2+(p.x-cam.x)*z)*a.width/W,a.top+(H/2+(p.y-60-cam.y)*z)*a.height/H];},
      state(){return {room:emberRoom?[emberRoom.x,emberRoom.y]:null,owner:emberRoom?.who,guest:emberRoom?.guest,area:emberRoom&&emberInteriorAPI.area(emberRoom.x,emberRoom.y),
       width:emberInteriorAPI.WIDTH,art:emberVaultArt?.backdropReady()??false,view:emberRoom&&emberView(),visit:state.emberVisit};},
      points(points){return points.map(p=>emberInteriorAPI.walkable(...p));},
      persist(){save();}
     };
     `+mark)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.liveVaultQA,null,{timeout:65000});
   await p.goto(base.href,{waitUntil:'domcontentloaded'});await ready();
   assert.equal((await p.evaluate(()=>liveVaultQA.state())).room,null);
   assert.equal(asset.length,0,'cavern image must not load outdoors');
   await p.evaluate(()=>liveVaultQA.outside());await p.waitForTimeout(150);
   await p.touchscreen.tap(...await p.evaluate(()=>liveVaultQA.gate()));
   await p.waitForFunction(()=>liveVaultQA.state().area==='Gatehall');
   const initial=await p.evaluate(()=>liveVaultQA.state());assert.equal(initial.width,1940);assert.equal(initial.owner,'haigen');assert.equal(initial.guest,false);
   assert.deepEqual(await p.evaluate(()=>liveVaultQA.points([[1120,344],[1505,344],[1520,265],[1560,448],[1798,432],[1810,101],[1526,551],[1370,550],[1908,436],[625,190],[1067,321],[1146,387],[1284,321],[1438,387],[1554,321],[1859,161],[1869,386],[1851,611],[1538,579],[1146,343],[1851,580]])),
    [true,true,false,false,true,true,true,false,false,false,false,false,false,false,false,false,false,false,false,true,true]);
   const setup=async()=>{
    const joy=await p.locator('#joy').boundingBox();assert.ok(joy);const x=joy.x+joy.width/2,y=joy.y+joy.height/2;
    return {session:await p.context().newCDPSession(p),x,y,step:joy.height*.38};
   };
   let stick=await setup();
   const state=()=>p.evaluate(()=>liveVaultQA.state());
   const walk=async(points)=>{
    const {session,x,y,step}=stick;
    const event=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
    await event('touchStart',[{x,y,id:1}]);
    try{
     for(const q of points){
      let at;
      for(let i=0;i<225;i++){
       at=(await state()).room;assert.ok(at,'still in mountain');
       const dx=q[0]-at[0],dy=q[1]-at[1],d=Math.hypot(dx,dy);
       if(d<13)break;
       const force=d<40?step*.45:step;
       await event('touchMove',[{x:x+dx/d*force,y:y+dy/d*force,id:1}]);
       await p.waitForTimeout(28);
      }
      assert.ok(Math.hypot(q[0]-at[0],q[1]-at[1])<14,'touch failed at '+JSON.stringify({at,q}));
     }
    }finally{await event('touchEnd',[]);}
   };
   await walk([[638,550],[638,370],[953,368],[1064,344],[1490,344]]);
   await p.waitForFunction(()=>liveVaultQA.state().art);
   const mid=await state();assert.equal(mid.area,'Magma Vault');
   assert.ok(mid.view.z<initial.view.z,'cavern view pulls back to reveal backdrop');
   assert.equal(asset.length,1);
   if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,'live-vault-crossing-'+profile+'.png')});}
   // Hold DOWN while on the bridge: walking into the lower abyss is blocked.
   const {session,x,y,step}=stick;
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+step,id:1}]});
   await p.waitForTimeout(500);
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   const edge=await state();assert.ok(edge.room[1]>mid.room[1]&&edge.room[1]<382,'bridge border prevents falling into lava');
   await walk([[1490,344],[1798,344],[1805,548],[1530,548]]);
   const far=await state();assert.equal(far.area,'Far Overlook');
   if(out)await p.screenshot({path:path.join(out,'live-vault-overlook-'+profile+'.png')});
   await p.evaluate(()=>liveVaultQA.persist());await p.reload({waitUntil:'domcontentloaded'});await ready();
   const restored=await state();assert.equal(restored.area,'Far Overlook');assert.deepEqual(restored.room,far.room);assert.equal(restored.owner,far.owner);
   stick=await setup();await walk([[1798,548],[1798,344],[1064,344],[953,370],[650,370]]);
   assert.equal((await state()).area,'Great Forge');
   assert.deepEqual(errors,[]);
   console.log(profile+' canonical: touch crossing in both directions, lava edge blocks, far-side save/reload, backdrop fetched once on first approach');
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
