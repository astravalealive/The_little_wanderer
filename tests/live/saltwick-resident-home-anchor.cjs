'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8972/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('world rendering error'))errors.push(m.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),s=await res.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response:res,body:s.replace(marker,`
    const qHouse=worldEditorBuiltinById.get(280012),qStart={x:qHouse.x,y:qHouse.y};
    const groundLayers=new WeakMap();let groundCount=0,activeGround=0,lastPainted=null;
    const qGround=saltwickArt.ground,qDraw=ctx.drawImage.bind(ctx);
    saltwickArt.ground=(g,paths)=>{lastPainted=paths.asa.map(p=>[...p]);return qGround(g,paths);};
    ctx.drawImage=(image,...args)=>{
     if(image?.width===950&&image?.height===980&&args[0]===760&&args[1]===6770){
      if(!groundLayers.has(image))groundLayers.set(image,++groundCount);
      activeGround=groundLayers.get(image);
     }
     return qDraw(image,...args);
    };
    window.residentHomeQA={
     stage(){
      state.autonomy=false;state.resting=false;
      Object.assign(cam,{x:qStart.x+115,y:qStart.y+10});cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;
     },
     at(hour){
      state.daytime=hour;
      const a=saltwickView().people.find(p=>p.id==='asa'),r=saltwickResolvedLayout();
      return {point:[a.x,a.y],inside:a.inside,activity:a.activity,route:r.people.asa,
       preserved:r===saltwickLayout,fixedLane:r.people.asa[2]===saltwickLayout.people.asa[2],
       otherRoutes:Object.keys(saltwickLayout.people).filter(k=>k!=='asa').every(k=>r.people[k]===saltwickLayout.people[k]),
       ground:activeGround,painted:lastPainted,home:[qHouse.x,qHouse.y]};
     },
     compatibility(){
      const before=JSON.stringify(saltwickResidents),exact=saltwickResolvedLayout()===saltwickLayout;let mismatches=0;
      for(let i=0;i<721;i++){
       const time=i/4;if(JSON.stringify(saltwickLife.view(saltwickResidents,time,saltwickResolvedLayout()))!==
        JSON.stringify(saltwickLife.view(saltwickResidents,time,saltwickLayout)))mismatches++;
      }
      return {exact,mismatches,unchanged:before===JSON.stringify(saltwickResidents)};
     },
     otherHomes(){
      const out=[];
      for(const key of ['runa','torsten','liv']){
       const o=worldEditorBuiltinById.get(saltwickHomes[key]),old={x:o.x,y:o.y},canonical=saltwickLayout.people[key];
       let accepted=false;
       try{
        for(const [dx,dy] of [[32,0],[-32,0],[0,32],[0,-32],[64,0],[-64,0],[0,64],[0,-64],[96,0],[-96,0]]){
         const target={...o,x:old.x+dx,y:old.y+dy};
         if(buildingSurveyCheck(target))continue;
         Object.assign(o,{x:target.x,y:target.y});
         const layout=saltwickResolvedLayout();
         if(layout.people[key]===canonical)continue;
         const view=saltwickLife.view(saltwickResidents,0,layout).people.find(a=>a.id===key);
         const first=layout.people[key][0];
         accepted=view.inside&&view.x===first[0]&&view.y===first[1]&&first[0]===canonical[0][0]+dx&&first[1]===canonical[0][1]+dy&&
          layout.people[key].at(-1)===canonical.at(-1)&&Object.keys(saltwickLayout.people).filter(k=>k!==key).every(k=>layout.people[k]===saltwickLayout.people[k]);
         break;
        }
       }finally{Object.assign(o,old);saltwickResolvedLayout();}
       out.push([key,accepted]);
      }
      return out;
     },
     move(delta){qHouse.x=qStart.x+delta;},
     takeSurvey(){buildingSurvey={source:qHouse,candidate:{...qHouse,x:qStart.x+96},rejected:''};},
     endSurvey(){stopBuildingSurvey();},
     reportRoute(){
      const r=saltwickResolvedLayout(),old=saltwickLayout.people.asa,pristine=JSON.stringify(saltwickResidents);
      const early=[],late=[];let mismatches=0;
      for(let i=0;i<721;i++){
       const hour=i/4,base=saltwickLife.view(saltwickResidents,hour,saltwickLayout),now=saltwickLife.view(saltwickResidents,hour,r);
       const src=base.people.find(a=>a.id==='asa'),a=now.people.find(a=>a.id==='asa');
       if(a.inside!==src.inside||a.activity!==src.activity||JSON.stringify(now.people.filter(p=>p.id!=='asa'))!==JSON.stringify(base.people.filter(p=>p.id!=='asa'))||
          JSON.stringify(now.animals)!==JSON.stringify(base.animals)||JSON.stringify(now.stock)!==JSON.stringify(base.stock))mismatches++;
       if(a.activity==='On the way out')early.push([a.x,a.y]);
       if(a.activity==='On the way back')late.push([a.x,a.y]);
      }
      return {changed:r!==saltwickLayout,early,late,dry:saltwickHomeJoinClear(r.people.asa[0],r.people.asa[1])&&saltwickHomeJoinClear(r.people.asa[1],r.people.asa[2]),
       unchanged:JSON.stringify(saltwickResidents)===pristine,old,mismatches};
     },
     obstacle(){
      // An independent solid at the translated apron obstructs the new join,
      // keeping the authored route until a developer corrects the proposal.
      const prop={id:299900,type:'hamlet-barn',x:qHouse.x+15,y:qHouse.y+48,size:1};
      worldEditorData.placed.push(prop);saltwickRouteGroundRevision++;
      const r=saltwickResolvedLayout();worldEditorData.placed.pop();saltwickRouteGroundRevision++;
      return r===saltwickLayout;
     }
    };
   `+marker)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.residentHomeQA,null,{timeout:60000});
  await page.evaluate(()=>residentHomeQA.stage());
  const sample=(hour)=>page.evaluate(h=>residentHomeQA.at(h),hour);
  await page.waitForFunction(()=>residentHomeQA.at(0).ground>0);
  const original=await sample(0);
  assert.equal(original.preserved,true);assert.ok(original.inside);assert.deepEqual(original.point,[1500,6972]);
  assert.deepEqual(await page.evaluate(()=>residentHomeQA.compatibility()),{exact:true,mismatches:0,unchanged:true});
  assert.deepEqual(await page.evaluate(()=>residentHomeQA.otherHomes()),[['runa',true],['torsten',true],['liv',true]]);
  await page.evaluate(()=>residentHomeQA.takeSurvey());
  const ghost=await sample(0);
  assert.equal(ghost.preserved,true);assert.deepEqual(ghost.home,[1500,6965]);assert.equal(ghost.ground,original.ground);
  await page.evaluate(()=>{residentHomeQA.endSurvey();residentHomeQA.move(96);});
  const translated=await sample(0);
  assert.deepEqual(translated.point,[1596,6972]);assert.equal(translated.preserved,false);assert.ok(translated.fixedLane&&translated.otherRoutes);
  assert.deepEqual(translated.route,[[1596,6972],[1596,7004],[1670,7045],[1670,7421],[1585,7421]]);
  await page.waitForFunction(ground=>{const a=residentHomeQA.at(32);return a.ground!==ground&&a.painted?.[0]?.[0]===1596;},original.ground);
  const movedGround=(await sample(32)).ground;
  if(process.env.SALTWICK_ROUTE_SHOTS)await page.screenshot({path:process.env.SALTWICK_ROUTE_SHOTS+'/'+width+'-translated.png'});
  const proof=await page.evaluate(()=>residentHomeQA.reportRoute());
  assert.equal(proof.changed,true);assert.equal(proof.mismatches,0);assert.ok(proof.unchanged&&proof.dry);
  assert.ok(proof.early.length>8&&proof.late.length>8);
  assert.deepEqual(proof.early[0],[1596,6972]);assert.deepEqual(proof.late[0],[1585,7421]);
  assert.ok(Math.hypot(proof.late.at(-1)[0]-1596,proof.late.at(-1)[1]-6972)<30);
  assert.deepEqual((await sample(176)).point,[1596,6972]);
  assert.ok(await page.evaluate(()=>residentHomeQA.obstacle()));
  await page.evaluate(()=>residentHomeQA.move(960));assert.equal((await sample(176)).preserved,true);
  await page.evaluate(()=>residentHomeQA.move(0));assert.equal((await sample(176)).preserved,true);
  await page.waitForFunction(ground=>{const a=residentHomeQA.at(0);return a.ground===ground&&a.painted?.[0]?.[0]===1500;},original.ground);
  assert.notEqual(movedGround,original.ground);assert.deepEqual(errors,[]);
  console.log('PASS canonical day parity, actual shifted home departure/return, stable work and stock, refreshed/reused path art, safe fallback',width,height,proof.early.length,proof.late.length);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
