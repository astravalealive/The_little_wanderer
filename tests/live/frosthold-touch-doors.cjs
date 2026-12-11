'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8808/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]].filter(([w])=>!process.env.FROST_WIDTH||w===+process.env.FROST_WIDTH)){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:3}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    let pairAtDown=null,pairAtUp=null,pairAfter=null;
    const frostPair=()=>[[state.x,state.y],[incaActor.x,incaActor.y]];
    gameCanvas.addEventListener('pointerdown',()=>{pairAtDown=frostPair();},true);
    gameCanvas.addEventListener('pointerup',()=>{pairAtUp=frostPair();},true);
    gameCanvas.addEventListener('pointerup',()=>{pairAfter=frostPair();});
    window.frostTouch={
     ready:()=>frostholdArtReady(),
     room:()=>[frostholdRoom?.id??'outside',incaVisit?.kind??null,controlledSibling],
     pair:()=>({down:pairAtDown,up:pairAtUp,after:pairAfter}),
     sills:{keep:[768,255,709,254],hall:[500,370,454,365],barracks:[1030,372,984,371],gatehouse:[768,788,699,788]},
     start(id,who,remote=false){
      incaVisit=null;frostholdRoom=null;frostApproach=null;frostholdEntryCooldown=0;controlledSibling=who;cameraDetached=remote===true;chartSurvey=remote===true;
      const d=frostholdArtDoors.find(d=>d.id===id),a=who==='inca'?incaActor:state;
      const spot={x:d.returnX,y:d.returnY+12};
      Object.assign(incaActor,{x:500,y:740,ready:true,room:null,doorWait:0,moving:false});
      Object.assign(state,{x:400,y:750,autonomy:false,resting:false});
      if(remote!==true)Object.assign(a,remote==='far'?{x:spot.x,y:spot.y+160}:spot);
      const [u,v]=this.sills[id],target=frostholdWorld(u,v);
      Object.assign(cam,{x:target.x,y:target.y+20});
      return {spot,dry:incaLand(spot.x,spot.y)&&incaLand(d.returnX,d.returnY)};
     },
     through(who){
      this.start('gatehouse',who);
      const a=who==='inca'?incaActor:state,from=frostholdWorld(770,1041);
      Object.assign(a,from);if(who==='inca')incaMind().position={...from,room:null};
      focusGameSiblingCamera(a);
      const p=frostholdWorld(768,683);
      return {from,p,dry:incaLand(a.x,a.y)&&campDoorDryLine(a,p),other:who==='inca'?[state.x,state.y]:[incaActor.x,incaActor.y]};
     },
     routeProbe(){
      let n=0,bad=[];
      for(let v=1024;v<=1352;v+=8)for(const du of [-17,0,17]){
       const p=frostholdWorld(frostholdRoadCentre(v)+du,v);n++;
       if(!incaLand(p.x,p.y))bad.push([v,du]);
      }
      return {n,bad};
     },
     approach(){
      const a=controlledSibling==='inca'?incaActor:state,p=frostholdPixel(a.x,a.y);
      return {p,walking:!!frostApproach,inside:frostholdRoom?.id||null,other:controlledSibling==='inca'?[state.x,state.y]:[incaActor.x,incaActor.y]};
     },
     local(x,y){Object.assign(frostholdRoom,{x,y});},
     ledger:()=>[frostholdLedgerHas('haigen'),frostholdLedgerHas('inca')],
     prisonerVisible(){
      let n=0;const translate=ctx.translate;
      ctx.translate=function(x,y){if(x===ironsideCell.x&&y===ironsideCell.y)n++;return translate.call(this,x,y);};
      try{drawPrivateCellResident();}finally{ctx.translate=translate;}
      return n>0;
     },
     addStrap(who){
      state.ironsideTrailClue=firstIronsideClue.notice(state.ironsideTrailClue,who,firstIronsideClue.anchor,true);
     },
     clickPoint(id,part){
      const r=gameCanvas.getBoundingClientRect();
      let x,y;
      if(id==='room'){
       const view=frostholdScreenView();
       x=view.left+part[0]*view.z;y=view.top+part[1]*view.z;
      }else{
       const [u,v,du,dv]=id==='outer'?[768,962,696,963]:this.sills[id],q=part==='door'?frostholdWorld(u,v):frostholdWorld(du,dv),z=worldZoom();
       x=W/2+(q.x-cam.x)*z;y=H/2+(q.y-cam.y)*z;
      }
      return [r.left+x*r.width/W,r.top+y*r.height/H];
     }
    };
   `+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostTouch?.ready(),null,{timeout:90000});
  const room=()=>p.evaluate(()=>frostTouch.room());
  const tap=async(id,part)=>{
   const [x,y]=await p.evaluate(([id,part])=>frostTouch.clickPoint(id,part),[id,part]);
   const element=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
   assert.equal(element,'game',JSON.stringify({id,part,x,y,element}));
   await p.touchscreen.tap(x,y);
  };
  const road=await p.evaluate(()=>frostTouch.routeProbe());assert.ok(road.n>90&&!road.bad.length,JSON.stringify(road));
  for(const who of ['haigen','inca']){
   const staged=await p.evaluate(w=>frostTouch.through(w),who);assert.ok(staged.dry,JSON.stringify(staged));
   await tap('outer','door');
   const first=await p.evaluate(()=>frostTouch.approach());assert.ok(first.walking&&!first.inside&&first.p.v>1000,JSON.stringify(first));
   await p.waitForFunction(()=>{const s=frostTouch.approach();return !s.walking&&s.p.v<690;},null,{timeout:20000});
   const end=await p.evaluate(()=>frostTouch.approach());assert.equal(end.inside,null);assert.deepEqual(end.other,staged.other);
   console.log('PASS visible bridge to courtyard, no forced Gatehouse entry',width,height,who,end.p);
  }
  await p.locator('#v127Root .v127-mini-overview').tap();
  await p.getByRole('button',{name:'View Frosthold South Gate'}).tap();
  assert.deepEqual(await room(),['outside',null,'inca'],'Map view never opens or travels inside');
  for(const who of ['haigen','inca'])for(const id of ['keep','hall','barracks','gatehouse']){
   const expected=[id,who==='inca'?'frosthold':null,who],outside=['outside',null,who];
   assert.ok((await p.evaluate(([id,who])=>frostTouch.start(id,who),[id,who])).dry,id);
   await tap(id,'wall');assert.deepEqual(await room(),outside,'Façade is not an entrance');
   await tap(id,'door');assert.deepEqual(await room(),expected);
   let pair=await p.evaluate(()=>frostTouch.pair());assert.deepEqual(pair.after,pair.up,'No sibling moves across the tap');
   if(id==='keep'){
    for(const [x,side] of [[145,'royal'],[335,'tower']]){
     await p.evaluate(x=>frostTouch.local(x,73),x);
     await tap('room',[x,36]);assert.equal((await room())[0],side);
     await tap('room',[240,373]);assert.equal((await room())[0],'keep');
    }
    await p.evaluate(()=>frostTouch.local(240,340));
    await tap('room',[240,282]);assert.deepEqual(await room(),expected,'Distant stair may not move sibling');
    await p.evaluate(()=>frostTouch.local(240,311));
    await tap('room',[240,282]);assert.equal((await room())[0],'dungeon');
    await p.evaluate(()=>frostTouch.local(240,77));
    await tap('room',[240,55]);assert.equal((await room())[0],'cells');
    assert.deepEqual(await p.evaluate(()=>frostTouch.ledger()),[false,false],'Door traversal does not credit either sibling with the ledger');
    await p.evaluate(()=>frostTouch.local(240,77));
    await tap('room',[240,55]);assert.equal((await room())[0],'crypt');
    await tap('room',[240,373]);assert.equal((await room())[0],'cells');
    await p.evaluate(()=>frostTouch.local(240,340));
    await tap('room',[240,373]);assert.equal((await room())[0],'dungeon');
    await p.evaluate(()=>frostTouch.local(240,340));
    await tap('room',[240,373]);assert.equal((await room())[0],'keep');
    await p.evaluate(()=>frostTouch.local(240,340));
   }
   await tap('room',[240,373]);assert.deepEqual(await room(),outside);
   pair=await p.evaluate(()=>frostTouch.pair());assert.deepEqual(pair.after,pair.up,'Physical exit leaves both exterior coordinates unchanged');
  }
  for(const who of ['haigen','inca']){
   await p.evaluate(who=>frostTouch.start('keep',who,true),who);
   await tap('keep','door');assert.deepEqual(await room(),['outside',null,who],'Remote chart inspection must not enter with either character');
   const pair=await p.evaluate(()=>frostTouch.pair());assert.deepEqual(pair.after,pair.up);
   await p.evaluate(who=>frostTouch.start('keep',who,'far'),who);
   await tap('keep','door');assert.deepEqual(await room(),['outside',null,who],'A manual character out of reach cannot enter');
  }
  await p.evaluate(()=>frostTouch.start('keep','inca'));
  await tap('keep','door');
  await p.evaluate(()=>frostTouch.local(240,126));
  await p.locator('#interactBtn').tap();
  assert.deepEqual(await p.evaluate(()=>frostTouch.ledger()),[false,true],'Only Inca reads the ledger with the existing action');
  await p.evaluate(()=>frostTouch.local(240,311));
  await tap('room',[240,282]);
  await p.evaluate(()=>frostTouch.local(240,77));
  await tap('room',[240,55]);
  assert.equal(await p.evaluate(()=>frostTouch.prisonerVisible()),false,'Ledger alone does not reveal Ironside');
  await p.evaluate(()=>frostTouch.addStrap('haigen'));
  assert.equal(await p.evaluate(()=>frostTouch.prisonerVisible()),false,'Haigen knowing the clue does not reveal Ironside to Inca');
  await p.evaluate(()=>frostTouch.addStrap('inca'));
  assert.equal(await p.evaluate(()=>frostTouch.prisonerVisible()),true,'The active sibling must have both authored clues');
  assert.deepEqual(errors,[]);
  console.log('PASS Frosthold exact physical touch',JSON.stringify({width,height,siblings:2,outer:4,inner:['royal','tower','dungeon','cells','crypt','south exit'],remote:true}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
