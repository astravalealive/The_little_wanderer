'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8913/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.ok(s.includes(mark));await r.fulfill({response,body:s.replace(mark,`
 window.townQA={
  rows(){return worldEditorBuiltinBuildings.filter(o=>saltwickArt.townSpec(o));},
  art(){
   const result=[],original=ctx.drawImage;
   for(const o of this.rows()){
    const calls=[];
    ctx.drawImage=function(source,...args){if(String(source?.src).includes('saltwick-buildings.webp')||String(source?.src).includes('saltwick-services.webp'))calls.push(args);return original.call(this,source,...args);};
    try{saltwickArt.building(ctx,o,time);}finally{ctx.drawImage=original;}
    result.push({id:o.id,calls});
   }
   return result;
  },
  survey(){
   pageSuspended=true;
   const towns=this.rows(),all=worldEditorBuiltinBuildings;
   const box=o=>{const g=saltwickArt.townSpec(o)||saltwickArt.homeSpec(o);return g?{l:o.x-g.wallLeft,r:o.x+g.wallRight,t:o.y-g.depth,b:o.y+2}:{l:o.x-102,r:o.x+102,t:o.y-26,b:o.y+4};};
   const overlap=(a,b)=>a.l<b.r+18&&a.r>b.l-18&&a.t<b.b+18&&a.b>b.t-18;
   const lanes=[];const collect=r=>{if(Array.isArray(r)&&r.length>=2&&r.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))){
    for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/12));for(let j=0;j<=n;j++)lanes.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}
   }else if(r&&typeof r==='object')for(const a of Object.values(r))collect(a);};
   collect(saltwickLayout);collect(inlandFarm.paths);collect(inlandFarm.barleyPath);collect(saltwickTrail.map(p=>[p.x,p.y]));collect(roadRoutes.map(r=>r.map(p=>[p.x,p.y])));
   const old=towns[0],from={x:old.x,y:old.y-15},h=civicDryFoot(from,autoStand),i=civicDryFoot(from,incaLand),normal=civicDryFoot({x:old.x,y:old.y+38},autoStand);
   const repair={haigen:!!h&&autoStand(h.x,h.y)&&dist(from,h)<145,inca:!!i&&incaLand(i.x,i.y)&&dist(from,i)<145,normal:normal===null};
   return {repair,rows:towns.map(o=>{
    const g=saltwickArt.townSpec(o),b=box(o);
    return {id:o.id,kind:o.type,x:o.x,y:o.y,w:g.w,height:saltwickArt.townVisibleHeight(o),door:g.doorHeight,wet:buildingDryFoundation(o),
     overlaps:all.filter(a=>a.id!==o.id&&overlap(b,box(a))).map(a=>a.id),
     lane:lanes.some(([x,y])=>saltwickArt.townWall(o,x,y)),front:autoStand(o.x,o.y+38),solid:worldEditorBuildingBlocks(o.x,o.y-10),
     editorPick:worldEditorPick(o.x,o.y-g.doorHeight*.5)?.id,incaDoor:incaDoorAt({x:o.x,y:o.y+9})?.town?.id,oldMovePreserved:!saltwickArt.townSpec({...o,x:o.x+25})};
   }),art:this.art()};
  },
  focus(id){
   const o=this.rows().find(o=>o.id===id);if(!o)throw Error('missing town ID');
   const g=saltwickArt.townSpec(o);pageSuspended=true;controlledSibling='haigen';state.autonomy=false;state.resting=false;
   Object.assign(state,{x:o.x,y:o.y+38});setCameraZoom(1.2);cameraDetached=true;chartSurvey=true;cam.x=o.x;cam.y=o.y-95;draw();
   const r=gameCanvas.getBoundingClientRect(),z=worldZoom(),x=o.x,y=o.y-g.doorHeight*.5;
   return {x:r.left+(W/2+(x-cam.x)*z)*r.width/W,y:r.top+(H/2+(y-cam.y)*z)*r.height/H,state:{x:state.x,y:state.y}};
  },
  service(where,seed=false){
   const o=skiffBoathouse;const point=where==='yard'?{x:1610,y:7910}:where==='facade'?{x:o.x,y:o.y+38}:{x:o.x+600,y:o.y+600};
   pageSuspended=true;controlledSibling='haigen';state.autonomy=false;state.resting=false;Object.assign(state,point);
   if(seed){state.skiffBerth=null;state.wood=13;state.skiffLashing=true;}
   return {near:skiffWorkshopNear(),dry:autoStand(point.x,point.y),wood:state.wood,berth:state.skiffBerth};
  },
  room(){return {room:visitorRoom,id:visitorBuilding?.id,state:{x:state.x,y:state.y}};},
  exit(){drawSaltwickInterior();if(!visitorDoor)throw Error('no room exit');const r=gameCanvas.getBoundingClientRect();return {x:r.left+(visitorDoor.x+visitorDoor.w/2)*r.width/gameCanvas.width,y:r.top+(visitorDoor.y+visitorDoor.h/2)*r.height/gameCanvas.height};}
 };
 `+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.townQA,null,{timeout:65000});
 await p.waitForFunction(()=>townQA.art().every(a=>a.calls.length>0),null,{timeout:65000});
 await p.waitForFunction(()=>{const e=document.querySelector('#woodlandOpening');return !e||e.hidden||getComputedStyle(e).pointerEvents==='none'||getComputedStyle(e).display==='none';},null,{timeout:65000});
 const r=await p.evaluate(()=>townQA.survey());console.log('SURVEY',width,height,JSON.stringify(r));
 assert.equal(r.rows.length,12);assert.deepEqual(r.repair,{haigen:true,inca:true,normal:true});
 for(const o of r.rows){
  assert.equal(o.wet,'',JSON.stringify(o));assert.deepEqual(o.overlaps,[],JSON.stringify(o));assert.ok(!o.lane&&o.front&&o.solid&&o.oldMovePreserved,JSON.stringify(o));
  assert.ok(o.height>=(o.kind==='hamlet-well'?120:200),JSON.stringify(o));
  assert.equal(o.editorPick,o.id,JSON.stringify(o));assert.equal(o.incaDoor,o.id,JSON.stringify(o));
  assert.ok(r.art.find(a=>a.id===o.id)?.calls.some(c=>c.at(-1)===o.w),JSON.stringify(o));
 }
 for(const id of [24001,280003,280009]){
  const tap=await p.evaluate(id=>townQA.focus(id),id);await p.touchscreen.tap(tap.x,tap.y);
  const room=await p.evaluate(()=>townQA.room());assert.equal(room.room,'saltwick',JSON.stringify(room));assert.equal(room.id,id,JSON.stringify(room));assert.deepEqual(room.state,tap.state);
  const exit=await p.evaluate(()=>townQA.exit());await p.touchscreen.tap(exit.x,exit.y);assert.equal((await p.evaluate(()=>townQA.room())).room,null);
 }
 const yard=await p.evaluate(()=>townQA.service('yard',true));assert.ok(yard.near&&yard.dry);
 await p.locator('#interactBtn').tap();await p.getByText('Build a rowing skiff for the passage to Riverwatch Lighthouse.').waitFor();await p.locator('#buildSaltwickSkiff').tap();
 const facade=await p.evaluate(()=>townQA.service('facade'));assert.ok(facade.near&&facade.dry);assert.equal(facade.wood,5);assert.equal(facade.berth,'saltwick');
 const far=await p.evaluate(()=>townQA.service('far'));assert.equal(far.near,false);
 assert.deepEqual(errors,[]);console.log('PASS',width,height,'twelve adult-scale buildings, dry feet/doors, resident/road lanes, actual touch enter/exit');await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
