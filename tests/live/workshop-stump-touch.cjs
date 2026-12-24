'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8820/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]].filter(([w])=>!process.env.SILL_WIDTH||w===+process.env.SILL_WIDTH)){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:3}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const terraceArt=[];p.on('request',r=>{if(new URL(r.url()).pathname.endsWith('/assets/Stump.png'))terraceArt.push(r.url());});
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    let pairBefore=null,pairAfter=null;
    const doorPair=()=>[[state.x,state.y],[incaActor.x,incaActor.y]];
    gameCanvas.addEventListener('pointerup',()=>{pairBefore=doorPair();},true);
    gameCanvas.addEventListener('pointerup',()=>{pairAfter=doorPair();});
    window.sillQA={
     ready:()=>workshopExterior.naturalWidth&&abandonedWorkshopArt.naturalWidth&&trollInteriorArt.naturalWidth&&treasureCaveArt.naturalWidth,
     workshopReady:()=>workshopArt.complete&&!!workshopArt.naturalWidth,
     scene:()=>[alfheimVisit?'alfheim':workshopInside?'workshop':visitorRoom||(trollStumpInside?(inTreasureCave?'vault':'stump'):'outside'),controlledSibling,!!(workshopInside&&!workshopSurvey||trollStumpInside||incaVisit)],
     pair:()=>[pairBefore,pairAfter],
     geometry(kind,part){
      const base=kind==='workshop'?workshopPlan():abandonedTrollStump,w=kind==='workshop'?572:base.width,h=kind==='workshop'?572*2/3:base.height,bottom=base.y+(kind==='workshop'?12:24);
      const [u,v]=part==='door'?(kind==='workshop'?[.554,.68]:[.505,.64]):[.42,.435];
      return {x:base.x+(u-.5)*w,y:bottom+(v-1)*h};
     },
     start(kind,who,how='near'){
      incaVisit=null;visitorRoom=null;workshopInside=false;workshopSurvey=false;workshopWorldEntry=false;trollStumpInside=false;stumpTouchEntry=false;inTreasureCave=false;
      workshopDoorCooldown=trollDoorCooldown=0;controlledSibling=who;cameraDetached=chartSurvey=how==='remote';
      Object.assign(workshopPlan(),{built:how!=='locked',repairStage:how==='locked'?2:3,departed:true,hammer:true,blueprint:true});
      Object.assign(incaActor,{x:500,y:740,ready:true,room:null,doorWait:0,moving:false});
      Object.assign(state,{x:400,y:750,autonomy:false,resting:false});
      const actor=who==='inca'?incaActor:state,b=kind==='workshop'?workshopPlan():abandonedTrollStump;
      const foot={x:b.x,y:kind==='workshop'?b.y+12:b.y-b.height*.30+24};
      if(how!=='remote')Object.assign(actor,{x:foot.x,y:foot.y+(how==='far'?170:39)});
      const t=this.geometry(kind,'door');Object.assign(cam,{x:t.x,y:t.y+35});
      return {range:dist(actor,foot),dry:incaLand(foot.x,foot.y)&&incaLand(actor.x,actor.y)&&campDoorDryLine(actor,foot)};
     },
     stage:()=>workshopPlan().repairStage,
     motion(){return workshopInside?[workshopPlayer.x,workshopPlayer.y]:[incaVisit?.x??trollRoomPlayer.x,incaVisit?.y??trollRoomPlayer.y];},
     local(x,y){const a=workshopInside?workshopPlayer:incaVisit||trollRoomPlayer;Object.assign(a,{x,y});},
     linkAlfheim(){
      const a=incaVisit||trollRoomPlayer;Object.assign(a,{x:.23,y:.758});
      if(controlledSibling==='inca')tickIncaVisit(-.8,0,18);
      else{joy.x=-.8;try{update(18);}finally{joy.x=0;}}
      return alfheimVisit?.who;
     },
     projection(kind,part){
      const r=gameCanvas.getBoundingClientRect();
      if(kind==='room'){
       const k=this.scene()[0],art=k==='workshop'?workshopArt:k==='vault'?treasureCaveArt:trollInteriorArt;
       const g=sillRoomView(art.width,art.height);
       return [r.left+(g.ox+g.iw*part[0])*r.width/gameCanvas.width,r.top+(g.oy+g.ih*part[1])*r.height/gameCanvas.height];
      }
      const {x,y}=this.geometry(kind,part),z=worldZoom();
      return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];
     }
    };
   `+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.sillQA?.ready(),null,{timeout:100000});
  const scene=()=>p.evaluate(()=>sillQA.scene());
  const started=(kind,who,how)=>p.evaluate(([k,w,h])=>sillQA.start(k,w,h),[kind,who,how]);
  const local=(x,y)=>p.evaluate(([x,y])=>sillQA.local(x,y),[x,y]);
  const tap=async(kind,part)=>{
   const [x,y]=await p.evaluate(([k,q])=>sillQA.projection(k,q),[kind,part]);
   const el=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
   assert.equal(el,'game',JSON.stringify({kind,part,x,y,el}));
   await p.touchscreen.tap(x,y);
  };
  const unchanged=async()=>{
   const [a,b]=await p.evaluate(()=>sillQA.pair());assert.deepEqual(b,a,'A direct tap must never relocate either sibling');
  };
  for(const who of ['haigen','inca']){
   const kind='workshop',steps=[.497,.93];
   const dry=await started(kind,who);assert.ok(dry.dry,JSON.stringify({kind,who,dry}));
   await tap(kind,'wall');assert.deepEqual(await scene(),['outside',who,false]);
   await tap(kind,'door');
   if((await scene())[0]==='outside'){
    await unchanged();
    await p.waitForFunction(()=>sillQA.workshopReady(),null,{timeout:20000});
    await tap(kind,'door');
   }
   assert.deepEqual(await scene(),[kind,who,true]);await unchanged();
   await local(760,695);await tap('room',steps);assert.deepEqual(await scene(),[kind,who,true],'Far inside steps reject touch');
   await local(760,840);await tap('room',steps);assert.deepEqual(await scene(),['outside',who,false]);await unchanged();
   await started(kind,who,'remote');await tap(kind,'wall');assert.deepEqual(await scene(),['outside',who,false]);
   await tap(kind,'door');assert.deepEqual(await scene(),[kind,who,false]);await unchanged();
   await tap('room',steps);assert.deepEqual(await scene(),['outside',who,false]);await unchanged();
   await started(kind,who,'locked');await tap(kind,'door');assert.deepEqual(await scene(),['outside',who,false]);assert.equal(await p.evaluate(()=>sillQA.stage()),2);
   await started(kind,who,'far');await tap(kind,'door');assert.deepEqual(await scene(),['outside',who,false]);await unchanged();
   for(const how of [undefined,'remote','far']){
    await started('stump',who,how);await tap('stump','door');
    assert.deepEqual(await scene(),['outside',who,false],'Old Midgard stump door is retired');await unchanged();
   }
  }
  assert.deepEqual(terraceArt,[],'The retired Midgard stump and workshop never fetch terrace-only artwork');
  assert.deepEqual(errors,[]);
  console.log('PASS workshop sills and retired Midgard stump',JSON.stringify({width,height,siblings:2,remote:true,lockedWorkshop:true,oldStumpClosed:true}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
