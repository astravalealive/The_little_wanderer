'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.SALTWICK_OFFICE_OUT||'/tmp/saltwick-office-qa';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [profile,width,height] of [['phone',390,844],['tablet',1024,768],['landscape-phone',844,390]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[],assetUrls=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  page.on('response',r=>{if(r.url().includes('/saltwick-harbour-office.webp?')&&r.ok())assetUrls.push(r.url());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),raw=await res.text(),mark=' window.__v127Bridge={';
   assert.ok(raw.includes(mark));
   await r.fulfill({response:res,body:raw.replace(mark,`
    const officeQAObj=()=>worldEditorBuiltinBuildings.find(o=>o.id===280007);
    window.officeQA={
     stage({t=75,dx=0,dy=95,sibling='haigen'}={}){
      const o=officeQAObj();state.daytime=t;state.autonomy=false;state.resting=false;idleTime=0;controlledSibling=sibling;
      if(sibling==='inca'){
       Object.assign(incaActor,{x:o.x+dx,y:o.y+dy,room:null,target:null,route:null,moving:false,doorWait:0});
       incaMind().position={x:incaActor.x,y:incaActor.y,room:null};
      }
      else{state.x=o.x+dx;state.y=o.y+dy;}
      silenceWorldToast();cam.x=o.x+50;cam.y=o.y+15;cameraDetached=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;setCameraZoom(1.18);
     },
     screen(mode,dx,dy){
      const o=officeQAObj(),b=gameCanvas.getBoundingClientRect(),z=worldZoom();
      if(mode==='exit'){const d=visitorDoor;return {x:b.left+(d.x+d.w*.5)*b.width/gameCanvas.width,y:b.top+(d.y+d.h*.5)*b.height/gameCanvas.height};}
      return {x:b.left+(W/2+(o.x+dx-cam.x)*z)*b.width/W,y:b.top+(H/2+(o.y+dy-cam.y)*z)*b.height/H};
     },
     read(){return {room:visitorRoom,id:visitorBuilding?.id,hero:stockhouseVisit||incaVisit,active:controlledSibling,
       outdoor:[state.x,state.y],inca:[incaActor.x,incaActor.y],exitReady:!!visitorDoor};},
     terrain(){
      const o=officeQAObj(),art=saltwickArt,failed=[];let checks=0;
      for(let dx=-55;dx<=55;dx+=5)for(let dy=9;dy<=79;dy+=5){
       ++checks;
       if(blockedBySolid(o.x+dx,o.y+dy)||islandDepth(o.x+dx,o.y+dy)<55)failed.push([dx,dy]);
      }
      return {checks,failed,post:blockedBySolid(o.x-75,o.y-8),
       sill:art.homeDoorHit(o,o.x,o.y-30),roof:art.homeDoorHit(o,o.x,o.y-150),
       course:skiffCourseClear(),chart:typeof drawSaltwickRouteOnChart==='function'};
     },
     save(){pageSuspended=true;save();const s=JSON.parse(localStorage.getItem('wandererV127PreviewSave'));return [s.x,s.y];}
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__v127UIReady&&window.__haigenWorldReady&&window.officeQA,undefined,{timeout:60000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const terrain=await page.evaluate(()=>officeQA.terrain());
  assert.deepEqual(terrain.failed,[]);assert.ok(terrain.post&&terrain.sill&&!terrain.roof&&terrain.course&&terrain.chart);
  const stage=arg=>page.evaluate(arg=>officeQA.stage(arg),arg);
  const tap=async(mode,dx,dy)=>{
   const a=await page.evaluate(([mode,dx,dy])=>officeQA.screen(mode,dx,dy),[mode,dx,dy]);
   assert.ok(a.x>0&&a.x<width&&a.y>0&&a.y<height,JSON.stringify(a));await page.touchscreen.tap(a.x,a.y);
  };
  const screenshot=name=>page.screenshot({path:path.join(out,profile+'-'+name+'.png')});
  const entered=()=>page.waitForFunction(()=>officeQA.read().room==='saltwick'&&officeQA.read().hero&&officeQA.read().exitReady,undefined,{timeout:4500});
  const left=()=>page.waitForFunction(()=>!officeQA.read().room,undefined,{timeout:4500});
  const near=(axis,val,cmp)=>
   page.waitForFunction(([a,v,c])=>{const h=officeQA.read().hero;return h&&(c==='lt'?h[a]<v:h[a]>v);},[axis,val,cmp],{timeout:4500});
  const cdp=await page.context().newCDPSession(page);
  const joy=async(dx,dy,goal)=>{
   const box=await page.locator('#joy').boundingBox();assert.ok(box);
   const x=box.x+box.width/2,y=box.y+box.height/2,id=1;
   const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
   await send('touchStart',[{x,y,id}]);
   await send('touchMove',[{x:x+dx*box.width*.41,y:y+dy*box.height*.41,id}]);
   try{await goal();}finally{await send('touchEnd',[]);}
  };

  await stage({t:75,dx:55,dy:91});await page.waitForTimeout(750);
  assert.ok(assetUrls.length,'expected revised art URL to load');await screenshot('outside-day');
  await tap('world',0,-151);await left();
  await tap('world',-72,-47);await left();
  await tap('world',0,-53);await entered();
  assert.equal((await page.evaluate(()=>officeQA.read())).id,280007);
  assert.deepEqual((await page.evaluate(()=>officeQA.read())).outdoor,[2466,7812]);await screenshot('inside-day');
  await joy(0,-1,async()=>{await near('y',.67,'lt');await page.waitForTimeout(500);});
  const tableStop=(await page.evaluate(()=>officeQA.read())).hero.y;
  assert.ok(tableStop>=.61&&tableStop<.637,'chart table must stop feet: '+tableStop);
  await joy(-1,0,()=>near('x',.27,'lt'));
  await joy(0,-1,()=>near('y',.39,'lt'));
  assert.ok((await page.evaluate(()=>officeQA.read())).hero.x>.22,'walk between chart and sea chest');
  await tap('exit');await left();

  await stage({t:146,dy:85});await page.waitForTimeout(400);await screenshot('outside-night');
  await joy(0,-1,entered);await screenshot('inside-night');
  await joy(0,1,left);
  assert.deepEqual((await page.evaluate(()=>officeQA.read())).outdoor,[2466,7812]);
  // Inca uses the same fixture footprint. A tap within range but on the wall is not a door.
  await stage({t:75,dy:12,sibling:'inca'});
  await tap('world',-68,-42);await left();await tap('world',0,-41);await entered();
  assert.equal((await page.evaluate(()=>officeQA.read())).active,'inca');
  await joy(0,-1,()=>near('y',.69,'lt'));await screenshot('inca-inside');await tap('exit');await left();

  await stage({t:75,dy:38});
  await tap('world',0,-42);await entered();
  assert.deepEqual(await page.evaluate(()=>officeQA.save()),[2466,7812]);
  await page.reload({waitUntil:'domcontentloaded'});await ready();await left();
  const saved=await page.evaluate(()=>officeQA.read());
  // Current saves preserve the safe outside doorway; temporary room coordinates are never restored.
  assert.equal(saved.hero,null);
  assert.deepEqual(saved.outdoor,[2466,7812],'Reload at the original dry exterior, not inside or back at camp');
  assert.deepEqual(errors,[]);
  console.log(profile,terrain.checks+' dry boardwalk probes, real door/roof/wall touches, chart table stop',tableStop,'real movement around chart, walk-in/out, Inca, sane outdoor save, normal reload, skiff clear');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
