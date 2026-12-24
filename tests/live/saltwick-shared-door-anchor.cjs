'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8972/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('world rendering error'))errors.push(m.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response,body:s.replace(marker,`
    const qaAnchorId=280012,qaObj=()=>worldEditorBuiltinById.get(qaAnchorId),qaBase={x:qaObj().x,y:qaObj().y};
    const qaPoint=(x,y,interior=false)=>{
     const box=gameCanvas.getBoundingClientRect(),z=worldZoom();
     return interior?[box.left+x*box.width/gameCanvas.width,box.top+y*box.height/gameCanvas.height]:
      [box.left+(W/2+(x-cam.x)*z)*box.width/W,box.top+(H/2+(y-cam.y)*z)*box.height/H];
    };
    window.sharedDoorQA={
     prepare(){
      state.autonomy=false;state.resting=false;state.daytime=57;
      tickAmy=()=>{};tickBrian=()=>{};tickInca=()=>{};grandparents.tick=()=>{};
      Object.assign(incaActor,{ready:true,x:qaBase.x-400,y:qaBase.y+135,room:null,napping:false});
     },
     equivalence(){
      const specs=[saltwickArt.office,saltwickArt.stockhouse,saltwickArt.fisherhouse,saltwickArt.wrighthouse,saltwickArt.bakerhouse,saltwickArt.farmerhouse,saltwickArt.shepherdhouse,saltwickArt.sharedBarn,saltwickArt.loomhouse];
      let touched=0,mismatches=[];
      for(const t of specs){
       const o=worldEditorBuiltinById.get(t.id);
       if(!o||o.x!==t.x||o.y!==t.y)throw Error('Canonical location changed: '+t.id);
       for(let dx=-54;dx<=54;dx+=6)for(let dy=-6;dy<=22;dy+=2)for(let dy0=0;dy0<=30;dy0+=3){
        const x=o.x+dx,y=o.y+dy,last=o.y+dy0;
        const old=specs.find(g=>Math.abs(x-g.x)<g.doorHalf-6&&y<=g.y+13&&y>=g.y-1&&last>=g.y+2)?.id;
        const now=authoredTownWalkDoor(x,y,last)?.id;
        if(old!==now)mismatches.push([t.id,dx,dy,dy0,old??null,now??null]);
        touched++;
       }
      }
      return {touched,mismatches};
     },
     shift(){
      const o=qaObj();
      // A dry survey is not enough: check the current real scene obstacles
      // and both approach lines before moving this disposable fixture.
      let found=false;
      for(const dx of [-96,96,-64,64,-128,128,-160,160,-192,192,-224,224,-256,256]){
       const p={...o,x:qaBase.x+dx,y:qaBase.y};
       if(buildingSurveyCheck(p))continue;
       Object.assign(o,{x:p.x,y:p.y});
       const z=[p.x,qaBase.x].every(x=>Array.from({length:21},(_,i)=>p.y+9+i*2).every(y=>!blockedBySolid(x,y,true)&&drySceneryGround(x,y,5)));
       if(z){found=true;break;}
       Object.assign(o,qaBase);
      }
      if(!found)throw Error('No clear shifted and original approaches in fixture.');
      return {x:o.x,y:o.y,oldTap:authoredTownDoorTap(qaBase.x,qaBase.y-42)?.id??null,
       oldWalk:authoredTownWalkDoor(qaBase.x,qaBase.y+9,qaBase.y+18)?.id??null,
       newTap:authoredTownDoorTap(o.x,o.y-42)?.id??null,newWalk:authoredTownWalkDoor(o.x,o.y+9,o.y+18)?.id??null};
     },
     hidden(){
      const o=qaObj();worldEditorHidden.add(o.id);
      const walk=authoredTownWalkDoor(o.x,o.y+8,o.y+14)?.id??null;
      const tap=authoredTownDoorTap(o.x,o.y-42)?.id??null;
      worldEditorHidden.delete(o.id);return {walk,tap};
     },
     stage(from='new',who='haigen'){
      const o=from==='old'?qaBase:qaObj();
      stockhouseExitWait=0;incaActor.doorWait=0;state.resting=false;state.autonomy=false;
      controlledSibling=who;
      const a=who==='haigen'?state:incaActor;
      Object.assign(a,{x:o.x,y:o.y+49});
      if(who==='inca')incaMind().position={x:a.x,y:a.y,room:null};
      focusGameSiblingCamera(a);
      return {x:o.x,y:o.y,haigen:[state.x,state.y]};
     },
     tapPoint(){const o=qaObj();return qaPoint(o.x,o.y-44);},
     exitPoint(){const e=visitorDoor;return e&&qaPoint(e.x+e.w/2,e.y+e.h/2,true);},
     status(){return {room:visitorRoom,building:visitorBuilding?.id??null,actual:!!(stockhouseVisit||incaVisit),
      haigen:[state.x,state.y],inca:[incaActor.x,incaActor.y],exit:!!visitorDoor};}
    };
   `+marker)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.sharedDoorQA,null,{timeout:60000});
  // The opening veil can still intercept real touchscreen gestures after world initialization.
  await page.waitForFunction(()=>{const e=document.querySelector('#woodlandOpening');return !e||e.hidden||getComputedStyle(e).pointerEvents==='none'||getComputedStyle(e).display==='none';},null,{timeout:65000});
  await page.evaluate(()=>sharedDoorQA.prepare());
  const parity=await page.evaluate(()=>sharedDoorQA.equivalence());
  assert.equal(parity.touched,28215);assert.deepEqual(parity.mismatches,[]);
  const cdp=await page.context().newCDPSession(page);
  const joy=async(goal)=>{
   const box=await page.locator('#joy').boundingBox();assert.ok(box);
   const x=box.x+box.width/2,y=box.y+box.height/2,id=1;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id}]});
   try{
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-box.height*.43,id}]});
    await goal();
   }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  };
  const inside=()=>page.waitForFunction(()=>{const v=sharedDoorQA.status();return v.actual&&v.building===280012&&v.exit;},null,{timeout:10000});
  const tap=async p=>{assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,p),'game',JSON.stringify(p));await page.touchscreen.tap(...p);};
  const exit=async()=>{await tap(await page.evaluate(()=>sharedDoorQA.exitPoint()));await page.waitForFunction(()=>sharedDoorQA.status().room===null);};
  await page.evaluate(()=>sharedDoorQA.stage());
  await joy(inside);
  if(process.env.DOOR_ANCHOR_SHOTS)await page.screenshot({path:process.env.DOOR_ANCHOR_SHOTS+'/'+width+'-original.png'});
  await exit();
  const shifted=await page.evaluate(()=>sharedDoorQA.shift());
  assert.ok(Math.abs(shifted.x-1500)>=64);
  assert.deepEqual(shifted,{x:shifted.x,y:6965,oldTap:null,oldWalk:null,newTap:280012,newWalk:280012});
  assert.deepEqual(await page.evaluate(()=>sharedDoorQA.hidden()),{walk:null,tap:null});
  const old=await page.evaluate(()=>sharedDoorQA.stage('old'));
  await joy(async()=>{await page.waitForFunction(y=>sharedDoorQA.status().haigen[1]<y+17,old.y,{timeout:10000});await page.waitForTimeout(480);});
  let status=await page.evaluate(()=>sharedDoorQA.status());
  assert.equal(status.room,null);assert.equal(status.haigen[0],old.x);
  await page.evaluate(()=>sharedDoorQA.stage());
  await joy(inside);
  status=await page.evaluate(()=>sharedDoorQA.status());
  assert.deepEqual(status.haigen,[shifted.x,shifted.y+38]);
  if(process.env.DOOR_ANCHOR_SHOTS)await page.screenshot({path:process.env.DOOR_ANCHOR_SHOTS+'/'+width+'-shifted.png'});
  await exit();
  const inc=await page.evaluate(()=>sharedDoorQA.stage('new','inca'));
  await tap(await page.evaluate(()=>sharedDoorQA.tapPoint()));await inside();
  assert.deepEqual((await page.evaluate(()=>sharedDoorQA.status())).haigen,inc.haigen);
  await exit();
  assert.deepEqual(errors,[]);
  console.log('PASS normal and shifted joystick doorway, no ghost entry, shifted Inca touch, exit and canonical parity',width,height,parity.touched,shifted.x-1500);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
