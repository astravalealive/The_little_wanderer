'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*', async r=>{
   const rr=await r.fetch(),s=await rr.text(),mark=' window.__v127Bridge={';assert.ok(s.includes(mark));
   await r.fulfill({response:rr,body:s.replace(mark,`
    const artDraws={buildings:new Set(),people:new Set(),stock:new Set(),yard:0,poses:{}};
    for(const [fn,key] of [['building','buildings'],['person','people'],['animal','stock'],['yard','yard']]){
     const orig=saltwickArt[fn];saltwickArt[fn]=function(...args){
      const result=orig(...args);if(key==='yard')artDraws.yard++;
      else if(fn!=='building'||result)artDraws[key].add(args[1].id);
      if(fn==='person'&&result)artDraws.poses[args[1].id]=result;
      return result;
     };
    }
    let speechDraws=[];
    const write=ctx.fillText;
    ctx.fillText=function(line,...args){
     if(typeof line==='string'&&(['Runa:','Åsa:','Ragnhild:','Torsten:'].some(name=>line.startsWith(name))))speechDraws.push(line);
     return write.call(this,line,...args);
    };
    const loadedAtBoot=saltwickLife.snapshot(saltwickResidents);
    window.villageQA={
     stage(t,x,y){
      speechDraws=[];state.daytime=t;state.autonomy=false;state.resting=false;state.hunger=state.energy=state.health=100;controlledSibling='haigen';
      state.x=cam.x=x;state.y=cam.y=y;cameraDetached=true;cameraLastPanAt=performance.now();
     },
     read(){const r=saltwickView();return {people:r.people,animals:r.animals,stock:r.stock,fold:r.fold,
      buildings:[...artDraws.buildings],drawn:[...artDraws.people],stockDraws:[...artDraws.stock],yard:artDraws.yard,poses:artDraws.poses,speechDraws:speechDraws.slice(-4)};},
     homeScreen(dx,dy,id=280011){
      const o=worldEditorBuiltinBuildings.find(o=>o.id===id),b=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {x:b.left+(W/2+(o.x+dx-cam.x)*z)*b.width/W,y:b.top+(H/2+(o.y+dy-cam.y)*z)*b.height/H};
     },
     homeState(){
      const o=saltwickStockhouse();return {room:visitorRoom,id:visitorBuilding?.id,hero:stockhouseVisit,
       liv:saltwickView().people.find(a=>a.id==='liv'),asa:saltwickView().people.find(a=>a.id==='asa'),torsten:saltwickView().people.find(a=>a.id==='torsten'),runa:saltwickView().people.find(a=>a.id==='runa'),geometry:saltwickArt.stockhouse,
       outdoor:{x:state.x,y:state.y},wall:blockedBySolid(o.x+117,o.y-17),approach:!blockedBySolid(o.x,o.y+13),
       breakroom:saltwickArt.homeRoomClear(.5,.70),hearth:!saltwickArt.homeRoomClear(.5,.49)};
     },
     geometry(kind){return saltwickArt[kind];},
     estate(){
      const homes=['stockhouse','fisherhouse','wrighthouse','bakerhouse'].map(k=>saltwickArt[k]);
      return homes.map(g=>{
       let clearance=Infinity,dry=true;
       for(const b of homes){
        if(g===b)continue;
        const aR=g.x-g.ax+g.w,bR=b.x-b.ax+b.w;
        const dx=Math.max(0,b.x-b.ax-aR,g.x-g.ax-bR),dy=Math.max(0,b.y-b.ay-g.y-10,g.y-g.ay-b.y-10);
        clearance=Math.min(clearance,Math.hypot(dx,dy));
       }
       for(let x=g.x-g.wallLeft;x<=g.x+g.wallRight;x+=19)
        for(let y=g.y-g.depth;y<=g.y+38;y+=13)dry&&=islandDepth(x,y)>55;
       return {id:g.id,aspect:g.w/g.h,clearance,dry,door:g.doorHeight};
      });
     },
     supperFixture(){
      const start=5*180+101;
      Object.assign(saltwickResidents,saltwickLife.create({
       version:1,cursor:start,stock:{grain:0,bread:0,fish:4,milk:6},
       meals:{runa:{at:4*180+151,food:'fish'}},fold:{wear:0}
      }));
      saltwickViewTime=-1;return start;
     },
     emptyGrain(){const now=saltwickView().stock.bread;saltwickResidents.stock.grain=0;saltwickViewTime=-1;return now;},
     probe(){
      const routes=Object.values(saltwickLayout.people).concat(Object.values(saltwickLayout.breaks),Object.values(saltwickLayout.social),Object.values(saltwickLayout.milkTalk),Object.values(saltwickLayout.fold).flatMap(Object.values)).concat(...Object.values(saltwickLayout.animals));
      const bad=[];
      for(const [index,route] of routes.entries())for(let i=1;i<route.length;i++){
       const [x,y]=route[i-1],[u,v]=route[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/5));
       for(let j=0;j<=n;j++){const a=x+(u-x)*j/n,c=y+(v-y)*j/n;
        if(blockedBySolid(a,c)||islandDepth(a,c)<55)bad.push([index,a,c]);
       }
      }
      return {bad,gate:!blockedBySolid(1280,7749),rail:blockedBySolid(1200,7749),
       homes:Object.values(saltwickHomes).map(id=>worldEditorBuiltinBuildings.some(o=>o.id===id)),
       skiff:!blockedBySolid(3430,8390)};
     },
     store(){pageSuspended=true;save();const q=JSON.parse(localStorage.getItem('wandererV127PreviewSave'));return q.saltwickLife;},
     loaded(){return saltwickLife.snapshot(saltwickResidents);},
     loadedAtBoot(){return loadedAtBoot;}
    };
   `+mark)});
  });
  const ready=async()=>{
   await p.waitForFunction(()=>window.__v127UIReady&&window.__haigenWorldReady&&window.villageQA,null,{timeout:75000});
   // A world frame can be ready while the opening artwork still intercepts taps.
   await p.waitForFunction(()=>{const o=document.getElementById('woodlandOpening');return !o||o.hidden||getComputedStyle(o).pointerEvents==='none';});
  };
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const estate=await p.evaluate(()=>villageQA.estate());
  assert.ok(estate.every(a=>a.aspect>=1.75&&a.clearance>=105&&a.dry&&a.door>=124),JSON.stringify(estate));
  const q=await p.evaluate(()=>villageQA.probe());assert.deepEqual(q.bad,[]);assert.ok(q.gate&&q.rail&&q.homes.every(Boolean)&&q.skiff);
  await p.evaluate(()=>villageQA.stage(48,1601,7430));
  await p.waitForFunction(()=>villageQA.read().poses.asa?.action==='net',null,{timeout:10000});
  assert.ok((await p.evaluate(()=>villageQA.read().poses.asa.height))>120,'adult taller than Haigen sprite cell');
  if(process.env.SALTWICK_QA_OUT){fs.mkdirSync(process.env.SALTWICK_QA_OUT,{recursive:true});await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-fisher.png')});}
  await p.evaluate(()=>villageQA.stage(51,1601,7430));
  await p.waitForFunction(()=>villageQA.read().poses.asa?.action==='stow');
  const personalPause=async(t,x,y,id,action)=>{
   await p.evaluate(([t,x,y])=>villageQA.stage(t,x,y),[t,x,y]);
   await p.waitForFunction(([id,action])=>villageQA.read().poses[id]?.action===action,[id,action]);
   const a=(await p.evaluate(()=>villageQA.read())).people.find(a=>a.id===id);
   assert.deepEqual([a.x,a.y,a.inside,a.moving],[x,y,false,false]);
   if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-pause-'+id+'.png')});
  };
  await personalPause(71,1410,7803,'liv','watch');
  await p.evaluate(()=>villageQA.stage(81,1790,7550));
  await p.waitForFunction(()=>villageQA.read().buildings.some(id=>id>=280000),null,{timeout:10000});
  const read=()=>p.evaluate(()=>villageQA.read());
  const noon=await read();assert.equal(noon.people.length,4);assert.ok(noon.people.every(x=>!x.inside));
  assert.equal(noon.animals.length,7);assert.ok(noon.animals.every(x=>x.activity==='Grazing'));
  assert.ok(noon.stock.fish>2&&noon.stock.bread>2&&noon.stock.fittings>0);
  if(process.env.SALTWICK_QA_OUT){fs.mkdirSync(process.env.SALTWICK_QA_OUT,{recursive:true});await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-village.png')});}
  await p.evaluate(()=>villageQA.stage(83,1310,7655));
  await p.waitForFunction(()=>villageQA.read().stockDraws.length>=7,null,{timeout:10000});
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-livestock.png')});
  await personalPause(97,1636,7458,'asa','tide');
  await p.evaluate(()=>villageQA.stage(100,1365,7780));
  await p.waitForFunction(()=>villageQA.read().poses.liv?.action==='milk');
  assert.equal((await read()).animals.find(a=>a.id==='cattle-1').activity,'Standing at the milking pail');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-milking.png')});
  await p.evaluate(()=>villageQA.stage(103,1677,7466));
  assert.ok((await read()).people.find(x=>x.id==='runa').moving);
  await personalPause(104.1,1546,7940,'torsten','rest');
  await p.evaluate(()=>villageQA.stage(104.3,1677,7466));
  await p.waitForFunction(()=>villageQA.read().speechDraws.some(x=>x.startsWith('Runa:')));
  await p.evaluate(()=>villageQA.stage(105.3,1677,7466));
  await p.waitForFunction(()=>villageQA.read().speechDraws.some(x=>x.startsWith('Åsa:')));
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),/Last heard from/);
  await p.locator('#closeBtn').tap();
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-conversation.png')});
  await personalPause(110,1810,7444,'runa','stretch');
  await p.evaluate(()=>villageQA.stage(116.2,1437,7785));
  await p.waitForFunction(()=>villageQA.read().speechDraws.some(x=>x.startsWith('Ragnhild:')));
  await p.evaluate(()=>villageQA.stage(117.2,1437,7785));
  await p.waitForFunction(()=>villageQA.read().speechDraws.some(x=>x.startsWith('Torsten:')));
  await p.evaluate(()=>villageQA.stage(119.1,1420,7791));
  const foldWalk=await read();
  assert.equal(foldWalk.stock.fittings,2,'retains fittings on the way');
  assert.ok(foldWalk.people.find(a=>a.id==='torsten').moving);
  assert.equal(foldWalk.fold.outcome,'help');
  const midwayFold=await p.evaluate(()=>villageQA.store());
  assert.equal(midwayFold.fold.outcome,'help');
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await p.evaluate(()=>villageQA.loadedAtBoot())).fold.outcome,'help');
  await p.evaluate(()=>villageQA.stage(120.3,1362,7801));
  await p.waitForFunction(()=>villageQA.read().poses.torsten?.action==='brace');
  const repaired=await read();
  assert.equal(repaired.fold.count,1);assert.equal(repaired.fold.wear,0);
  assert.equal(repaired.stock.fittings,1);
  assert.equal(repaired.poses.liv?.action,'steady');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-fold-repair.png')});
  await p.evaluate(()=>villageQA.stage(173,1382,7771));
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),/fitted iron strap/);
  assert.match(await p.locator('#modalBody').textContent(),/Braces repaired: 1/);
  await p.locator('#closeBtn').tap();
  await p.evaluate(()=>villageQA.stage(173,1805,7692));
  const night=await read();assert.ok(night.people.every(x=>x.inside));assert.ok(night.animals.every(x=>x.pen));assert.ok(night.stock.bread<noon.stock.bread+1);
  await p.locator('#interactBtn').tap();assert.match(await p.locator('#modalBody').textContent(),/Saltwick village tally/);
  assert.match(await p.locator('#modalBody').textContent(),/2 cattle · 3 sheep · 2 goats/);
  assert.match(await p.locator('#modalBody').textContent(),/Ragnhild · Stockkeeper/);
  await p.locator('#closeBtn').tap();const saved=await p.evaluate(()=>villageQA.store());
  assert.ok(saved.totals.breadEaten+saved.totals.fishEaten===4);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const loaded=await p.evaluate(()=>villageQA.loadedAtBoot());assert.deepEqual(loaded.stock,saved.stock);assert.deepEqual(loaded.totals,saved.totals);assert.deepEqual(loaded.talk,saved.talk);assert.deepEqual(loaded.fold,saved.fold);assert.deepEqual(loaded.habits,saved.habits);
  const house=await p.evaluate(()=>villageQA.homeState());
  assert.ok(house.wall&&house.approach&&house.breakroom&&house.hearth);
  assert.ok(house.geometry.doorHeight>=124&&house.geometry.w>house.geometry.h*1.75);
  const {x:hx,y:hy}=house.geometry;
  const atHome=()=>p.evaluate(()=>villageQA.homeState());
  await p.evaluate(({hx,hy})=>villageQA.stage(173,hx,hy+54),{hx,hy});
  await p.waitForFunction(()=>villageQA.read().buildings.includes(280011));
  const roof=await p.evaluate(()=>villageQA.homeScreen(73,-127));await p.touchscreen.tap(roof.x,roof.y);
  assert.equal((await atHome()).room,null,'roof does not act like an invisible door');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-grounded.png')});
  const door=await p.evaluate(()=>villageQA.homeScreen(0,-31));await p.touchscreen.tap(door.x,door.y);
  await p.waitForFunction(()=>villageQA.homeState().id===280011);
  assert.equal((await atHome()).liv.homeAction,'sleep');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-home.png')});
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(()=>villageQA.homeState().hero?.y<.74);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');
  await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  assert.ok((await atHome()).outdoor.y>=hy+32);
  await p.waitForTimeout(700);
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(()=>villageQA.homeState().id===280011);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');
  await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  const {x:fx,y:fy}=await p.evaluate(()=>villageQA.geometry('fisherhouse'));
  await p.evaluate(({fx,fy})=>villageQA.stage(173,fx,fy+63),{fx,fy});
  await p.waitForFunction(()=>villageQA.read().buildings.includes(280012));
  const fisherDoor=await p.evaluate(()=>villageQA.homeScreen(0,-32,280012));
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-fisher-house.png')});
  await p.touchscreen.tap(fisherDoor.x,fisherDoor.y);
  await p.waitForFunction(()=>villageQA.homeState().id===280012);
  assert.ok((await atHome()).asa.inside);
  assert.equal((await atHome()).asa.homeAction,'sleep');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-fisher-room.png')});
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  await p.waitForTimeout(700);
  await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>villageQA.homeState().id===280012);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  const {x:tx,y:ty}=await p.evaluate(()=>villageQA.geometry('wrighthouse'));
  await p.evaluate(({tx,ty})=>villageQA.stage(173,tx,ty+57),{tx,ty});
  await p.waitForFunction(()=>villageQA.read().buildings.includes(280004));
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-boatwright-house.png')});
  const wrightDoor=await p.evaluate(()=>villageQA.homeScreen(0,-31,280004));
  await p.touchscreen.tap(wrightDoor.x,wrightDoor.y);
  await p.waitForFunction(()=>villageQA.homeState().id===280004);
  assert.equal((await atHome()).torsten.homeAction,'sleep');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-boatwright-room.png')});
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  await p.waitForTimeout(700);
  await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>villageQA.homeState().id===280004);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  await p.evaluate(()=>villageQA.stage(173,1610,7910));
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),/Build a rowing skiff/);
  await p.locator('#closeBtn').tap();
  const {x:bx,y:by}=await p.evaluate(()=>villageQA.geometry('bakerhouse'));
  await p.evaluate(({bx,by})=>villageQA.stage(173,bx,by+57),{bx,by});
  await p.waitForFunction(()=>villageQA.read().buildings.includes(280013));
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-baker-house.png')});
  const bakerDoor=await p.evaluate(()=>villageQA.homeScreen(0,-31,280013));
  await p.touchscreen.tap(bakerDoor.x,bakerDoor.y);
  await p.waitForFunction(()=>villageQA.homeState().id===280013);
  assert.equal((await atHome()).runa.homeAction,'sleep');
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-baker-room.png')});
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  await p.waitForTimeout(700);
  await p.keyboard.down('ArrowUp');await p.waitForFunction(()=>villageQA.homeState().id===280013);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('ArrowDown');await p.waitForFunction(()=>villageQA.homeState().room===null);
  await p.keyboard.up('ArrowDown');
  await p.evaluate(()=>villageQA.stage(173,1775,7394));
  await p.locator('#interactBtn').tap();
  const stocks=(await read()).stock;
  assert.match(await p.locator('#modalBody').textContent(),/Saltwick Bakehouse/);
  assert.match(await p.locator('#modalBody').textContent(),new RegExp('Village grain: '+stocks.grain+' · Bread: '+stocks.bread));
  await p.locator('#closeBtn').tap();
  const bread=await p.evaluate(()=>{villageQA.stage(221,1775,7394);return villageQA.emptyGrain();});
  await p.evaluate(()=>villageQA.stage(238,1775,7394));
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),/sacks are empty/);
  assert.equal((await read()).stock.bread,bread,'no free bread when grain is exhausted');
  await p.locator('#closeBtn').tap();
  const start=await p.evaluate(()=>villageQA.supperFixture());
  const atPhase=(phase,x,y)=>p.evaluate(([t,x,y])=>villageQA.stage(t,x,y),[start-101+phase,x,y]);
  await atPhase(110.3,1745,7570);
  const crossing=await read();
  assert.match(crossing.people.find(a=>a.id==='runa').activity,/Ragnhild/);
  assert.ok(crossing.people.find(a=>a.id==='runa').moving);
  assert.equal(crossing.stock.milk,6);
  const stored=await p.evaluate(()=>villageQA.store());
  assert.equal(stored.aid.who,'liv');assert.equal(stored.aid.going,true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  await atPhase(113.35,1836,7826);
  await p.waitForFunction(()=>villageQA.read().speechDraws.some(l=>l.startsWith('Runa:')));
  await atPhase(114.35,1836,7826);
  await p.waitForFunction(()=>villageQA.read().speechDraws.some(l=>l.startsWith('Ragnhild:')));
  const atMarket=(await read()).people.filter(a=>['runa','liv'].includes(a.id));
  assert.ok(atMarket.every(a=>!a.inside&&!a.moving));
  assert.ok(Math.hypot(atMarket[0].x-atMarket[1].x,atMarket[0].y-atMarket[1].y)>45);
  if(process.env.SALTWICK_QA_OUT)await p.screenshot({path:path.join(process.env.SALTWICK_QA_OUT,profile+'-market-favour.png')});
  const kept=await p.evaluate(t=>{
   villageQA.stage(t,1775,7418);
   // Stage changes the clock, but the world may not have rendered another frame yet.
   villageQA.read();
   return villageQA.loaded();
  },start-101+151.3);
  assert.equal(kept.meals.runa.food,'milk');assert.equal(kept.stock.milk,5);
  assert.equal(kept.aid.edges.liv.outcome,'kept');assert.equal(kept.aid.milkMeals,1);
  await p.locator('#interactBtn').tap();
  assert.match(await p.locator('#modalBody').textContent(),/Supper advice from Ragnhild.*kept their word/is);
  await p.locator('#closeBtn').tap();
  assert.deepEqual(errors,[]);
  console.log(profile,'4 homes and jobs, 7 livestock, routes, four distinct breaks, both existing conversations, help from Ragnhild, fold repair and save/reload verified');
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
