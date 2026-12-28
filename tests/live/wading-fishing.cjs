'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async request=>{
   const response=await request.fetch();let s=await response.text();const drawMark='function drawGameFeelRodLanding(p,f){';assert.equal(s.split(drawMark).length,2);s=s.replace(drawMark,drawMark+'window.rodLandingFrames??=[];if(window.rodLandingFrames.length<250)window.rodLandingFrames.push({x:p.x,y:p.y,r:p.radius,f});');const mark=' window.__v127Bridge={';
   assert.ok(s.includes(mark));
   await request.fulfill({response,body:s.replace(mark,`
window.wetQA={
 setup(){
  let at=null,deep=null;
  for(let y=1450;y<1670&&!at;y+=11)for(let x=890;x<1340;x+=5){
   const d=walkingLakeLevel(x,y);
   if(d<1.035||d>1.08||blockedBySolid(x,y)||expandedRegion(x,y)||walkingLakeLevel(x-64,y)>.945)continue;
   let met=false,p=null;
   for(let j=2;j<1020;j+=2){
    const xx=x-j,level=walkingLakeLevel(xx,y),basin=haigenLakeBasinLevel(xx,y,level);
    if(onJetty(xx,y)||onLakeIsland(xx,y)||islandDepth(xx,y)<0)break;
    if(basin<lakeDeepArt.edge){if(met)p={x:xx-8,y};break;}
    if(blockedBySolid(xx,y,true))break;
    if(wetToolFooting(xx,y))met=true;
   }
   if(p&&fishableWaterAt(p.x,p.y)==='lake'&&blockedBySolid(p.x,p.y,true)){at={x,y};deep=p;break;}
  }
  if(!at||!deep)throw Error('No tested bank or dark basin');
  Object.assign(state,at,{autonomy:false,resting:false,health:100,hunger:100,energy:95,fishingRod:true,equipped:'rod',daytime:35,fish:0});
  state.tools.rod=true;state.tools.net=true;controlledSibling='haigen';idleTime=0;clearFishingLine();
  cam.x=at.x;cam.y=at.y;return {at,deep};
 },
 read(){
  const p=window.__haigenSpriteProbe||{};
  return {x:state.x,y:state.y,feet:wetToolFooting(state.x,state.y),
   basin:haigenLakeBasinLevel(state.x,state.y),limit:lakeDeepArt.edge,
   boat:!!state.raftAfloat,fish:state.fish,total:lakeWildlifeAPI.totalFish(draw.lakeFishSchools||[]),
   net:state.fishLifecycle.netFish,rod:state.fishLifecycle.rodFish,fly:!!heldFishingLine(),water:state.rodCast?.water||null,
   grip:p.gripOverlay,sprite:p.source,serial:gameFeelSerial,visuals:gameFeelPool.filter(q=>q.end>performance.now()).map(q=>q.material),slots:gameFeelPool.filter(q=>q.end>performance.now()&&q.material==='rod-landing').map(q=>({x:q.x,y:q.y,radius:q.radius,water:q.water,safe:q.radius>=8&&q.radius<=28&&Array.from({length:64},(_,i)=>i*Math.PI/32).every(a=>{const x=q.x+Math.cos(a)*(q.radius+1),y=q.y+Math.sin(a)*(q.radius*.45+1);return !onJetty(x,y)&&fishableWaterAt(x,y)===q.water;})})),frames:window.rodLandingFrames||[],line:state.rodCast?{...state.rodCast}:null,savedFX:Object.keys(state).some(k=>/gamefeel|rodLanding/i.test(k)),action:haigenActiveAction()?.kind||null,frogs:frogs.length};
 },
 bite(){state.biteAt=Date.now()-5;},
 fixtureReward(mode){
   state.equipped='rod';state.fishingRod=true;clearFishingLine();for(const q of gameFeelPool)q.end=-Infinity;window.rodLandingFrames=[];
   cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=state.x+(mode==='offscreen'?5000:0);cam.y=state.y;
   const before=this.read();if(!haigenUseRod())throw Error('real fixture cast rejected');state.biteAt=Date.now()-5;const accepted=haigenUseRod();return {before,after:this.read(),accepted};
 },
 netCase(close){
  state.equipped='net';playerMotion.dir='left';
  const schools=draw.lakeFishSchools,count=lakeWildlifeAPI.totalFish(schools);
  for(const school of schools)for(const f of school.fish){
   if(Math.hypot(f.x-state.x,f.y-state.y)<250)Object.assign(f,{x:state.x-570,y:state.y});
  }
  if(close)Object.assign(schools[0].fish[0],{x:state.x-28,y:state.y});
  return count;
 },
 blocked(p){
  const a={x:state.x,y:state.y},bag=state.fish,c=state.castAt;
  Object.assign(state,p);
  const rod=haigenUseRod(),net=haigenUseNet(),foot=blockedBySolid(p.x,p.y,true);
  Object.assign(state,a);
  return {rod,net,foot,untouched:bag===state.fish&&c===state.castAt};
 },
 save,
}; window.__v127Bridge={`)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.wetQA?.read().total>0,null,{timeout:60000});
  await ready();const fixture=await page.evaluate(()=>wetQA.setup());
  const center=await page.locator('#joy').boundingBox(),x=center.x+center.width/2,y=center.y+center.height/2;
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-43,y,id:1}]});
  await page.waitForFunction(()=>wetQA.read().feet&&wetQA.read().sprite==='haigen_beach_gear_sprite_sheet',null,{timeout:12000});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const read=()=>page.evaluate(()=>wetQA.read()),tap=()=>page.locator('#useBtn').tap();
  const start=await read();assert.ok(start.feet&&!start.boat&&start.grip==='rod');
  await tap();const realCast=await read();assert.equal(realCast.water,'lake');assert.equal(realCast.serial,start.serial);await tap();
  assert.equal((await read()).fish,start.fish,'a premature reel cannot create a fish');assert.equal((await read()).serial,start.serial,'premature reel must not create a landing effect');
  await page.evaluate(()=>wetQA.bite());await tap();
  const reeled=await read(),n=reeled.fish-start.fish;assert.equal(reeled.serial,start.serial+1);assert.equal(reeled.slots.length,1);assert.equal(reeled.slots[0].x,realCast.line.x);assert.equal(reeled.slots[0].y,realCast.line.y);assert.equal(reeled.slots[0].water,realCast.line.water);assert.ok(reeled.slots[0].safe);await page.waitForFunction(()=>wetQA.read().frames.some(f=>f.f>.12&&f.f<.8),null,{timeout:5000});if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-rod-wake.png'});console.log('ACCEPTED CATCH',width,JSON.stringify({before:start.serial,after:reeled.serial,slot:reeled.slots[0],fish:n,cleared:!reeled.fly,action:reeled.action}));
  assert.ok(n>=1&&n<=2&&reeled.feet&&!reeled.fly);assert.equal(reeled.rod-start.rod,n);assert.equal(start.total-reeled.total,n);
  await page.evaluate(()=>wetQA.netCase(false));await page.waitForFunction(()=>wetQA.read().grip==='net');
  await tap();const miss=await read();assert.equal(miss.fish,reeled.fish);assert.equal(miss.total,reeled.total);
  await page.evaluate(()=>wetQA.netCase(true));await tap();const scoop=await read();
  assert.equal(scoop.fish,reeled.fish+1);assert.equal(scoop.total,reeled.total-1);assert.equal(scoop.net,reeled.net+1);assert.equal(scoop.frogs,start.frogs);
  if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-net.png'});
  assert.deepEqual(await page.evaluate(p=>wetQA.blocked(p),fixture.deep),{rod:false,net:false,foot:true,untouched:true});
  await page.evaluate(()=>wetQA.save());await page.reload({waitUntil:'domcontentloaded'});await ready();
  const persisted=await read();assert.deepEqual([persisted.fish,persisted.total,persisted.net,persisted.rod],[scoop.fish,scoop.total,scoop.net,scoop.rod]);
  assert.equal(persisted.slots.length,0);assert.equal(persisted.savedFX,false);
  const off=await page.evaluate(()=>wetQA.fixtureReward('offscreen'));assert.ok(off.accepted);assert.ok(off.after.fish>off.before.fish);assert.equal(off.after.serial,off.before.serial);assert.equal(off.after.slots.length,0);
  await page.emulateMedia({reducedMotion:'reduce'});const reduced=await page.evaluate(()=>wetQA.fixtureReward('reduced'));assert.ok(reduced.accepted);assert.ok(reduced.after.fish>reduced.before.fish);assert.equal(reduced.after.serial,reduced.before.serial);assert.equal(reduced.after.slots.length,0);
  assert.deepEqual(errors,[]);console.log('PASS rod + net while wading, dark water blocked, shorts, reach and conservation',width,height,n,scoop.total);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
