'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8793/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(body.split(mark).length,2);
   await r.fulfill({response,body:body.replace(mark,`
    const storedAtBoot=state.brianLakeVoyage?{...state.brianLakeVoyage}:null;
    const restoredAtBoot=storedAtBoot?brianRestoredTransit():null;
    const occupant=()=>({x:brianActor.x,y:brianActor.y});
    const privateQa={
     player:()=>({x:state.x,y:state.y,afloat:state.raftAfloat,berth:state.raftBerth,built:state.raftBuilt,dock:state.raftDock}),
     fresh(){
      pageSuspended=true;state.campClearingDone=true;state.autonomy=false;
      const home=familyDoorBuilding('brian-lodge'),foot=campDoorFoot(campDoorAdapters().find(d=>d.id==='brian-lodge'));
      if(!home||!foot||!autoStand(foot.x,foot.y))throw Error('No dry lodge exit');
      Object.assign(brianActor,foot,{ready:true,inside:false,dir:'down',wait:0,path:[]});
      saveBrian();
      return {safe:brianLane()?.travel,start:startBrianVoyage('home')};
     },
     take(until){
      const phases=[],v=brianVoyageState(),a=brianActor,last={...a};let water=0,foot=0,max=0;
      for(let i=0;i<1500&&!((until==='midpoint'&&v.phase==='afloat'&&v.progress>.4)||v.phase===until);i++){
       const before=v.phase;state.residentClock+=50;
       if(!tickBrianVoyage(50))throw Error('Voyage stopped unexpectedly');
       if(before!==v.phase)phases.push(v.phase);
       const traveled=dist(a,last);max=Math.max(traveled,max);
       if(before==='afloat'){water+=traveled;if(!brianOpenWater(a.x,a.y))throw Error('The raft left the water lane');}
       else {foot+=traveled;if(!autoStand(a.x,a.y))throw Error('Brian stepped off the dock');}
       Object.assign(last,a);
      }
      return {phases,v:{...v},foot,water,max,pos:occupant(),save:save()};
     },
     holdAtUnsafeBank(){
      const original=campDanger,target=brianPiers.camp;
      try{
       campDanger=(x,y)=>Math.hypot(x-target.x,y-target.y)<55||original(x,y);
       const r=privateQa.take('never');return {state:r.v,water:brianOpenWater(r.pos.x,r.pos.y)};
      }finally{campDanger=original;}
     },
     restore(){
      pageSuspended=true;const saved={...brianVoyageState()},original={...state.uncleBrian};
      return {v:saved,original,pos:occupant(),storedAtBoot,restoredAtBoot};
     },
     supper(){
      if(!campsiteFire())state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:100});
      if(!grandparents.sites)grandparents.tick(0);
      const meal=grandparents.meal.m;
      Object.assign(meal,{portions:3,phase:'ready',served:[],ingredients:['fish'],dish:'Fish stew'});
      for(let i=0;i<650;i++){state.residentClock+=50;tickBrianSupper(50);}
      return {portions:meal.portions,served:[...meal.served],fish:meal.tastes.brian.fish,startReturn:startBrianVoyage('camp')};
     },
     view(){
      loadHeadSeatArt();const a=brianActor;cam.x=a.x;cam.y=a.y-90;look.x=0;look.y=0;
      cameraDetached=true;cameraLastPanAt=performance.now();draw();return !!headBrianArt.naturalWidth;
     }
    };window.privateQa=privateQa;
  `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.privateQa,null,{timeout:65000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const first=await page.evaluate(()=>{const before=privateQa.player(),start=privateQa.fresh();return {before,start,mid:start.start?privateQa.take('midpoint'):null,after:privateQa.player()};});
  assert.equal(first.start.start,true);assert.ok(first.start.safe>2990);assert.equal(first.mid.save,true);
  assert.deepEqual(first.mid.phases,['board','afloat']);assert.ok(first.mid.water>1000&&first.mid.foot>370&&first.mid.max<=6.851);
  assert.deepEqual(first.before,first.after,'the player never boarded or spent their raft');
  if(process.env.BRIAN_QA_SCREEN){await page.waitForFunction(()=>privateQa.view());await page.evaluate(()=>privateQa.view());await page.screenshot({path:process.env.BRIAN_QA_SCREEN+'-'+width+'-afloat.png'});}
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const restore=await page.evaluate(()=>privateQa.restore());
  assert.equal(restore.v.phase,'afloat');assert.deepEqual(restore.storedAtBoot,first.mid.v);
  assert.ok(Math.hypot(restore.restoredAtBoot.x-first.mid.pos.x,restore.restoredAtBoot.y-first.mid.pos.y)<.001,'restore Brian at exact saved point');
  assert.ok(restore.v.progress>=first.mid.v.progress,'resume rather than rewind Brian’s raft');
  const blocked=await page.evaluate(()=>privateQa.holdAtUnsafeBank());
  assert.equal(blocked.state.phase,'afloat');assert.ok(blocked.state.progress<1&&blocked.water,'wait afloat instead of stepping into danger');
  const landed=await page.evaluate(()=>privateQa.take('moored'));
  assert.deepEqual(landed.phases,['disembark','moored']);assert.deepEqual(landed.pos,{x:1220,y:1851});
  const meal=await page.evaluate(()=>privateQa.supper());
  assert.deepEqual(meal,{portions:2,served:['brian'],fish:{count:1,score:1},startReturn:true});
  const home=await page.evaluate(()=>privateQa.take('moored'));
  assert.deepEqual(home.phases,['board','afloat','disembark','moored']);assert.ok(home.water>2990&&home.max<=6.851);
  assert.deepEqual(home.pos,{x:-888,y:-622});assert.equal(home.v.port,'home');
  assert.deepEqual(errors,[]);console.log(JSON.stringify({width,height,wetUnits:Math.round(home.water),reload:restore.v.progress,heldAt:blocked.state.progress,supper:meal.served,home:home.pos}));
  await page.close();
 }}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
