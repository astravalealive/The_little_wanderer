'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8868/haigen.html');
assert.equal(url.hostname,'127.0.0.1','isolated test');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const vp of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
  const page=await browser.newPage({viewport:vp,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));
   await r.fulfill({response,body:source.replace(mark,`
 window.trollChamberQA={
  loaded:()=>mountainArt.naturalWidth>0,
  status(){return {room:mountainChamber,in:mountainInside,at:[mountainPlayer.x,mountainPlayer.y],count:caveTrolls.length,
   dressed:state.trollDressedStone||0,rest:mountainRest,energy:state.energy,prompt:mountainPrompt()};},
  start(){enterMountain();trollDoorCooldown=0;updateMountain(1000);},
  expected(k){return mountainChambers[k].title;},
  walk(points,until=null){
   const start=mountainChamber;
   try {for(const [x,y] of points){for(let i=0;i<450;i++){
    if(!mountainInside||mountainChamber!==start)return mountainChamber;
    const dx=x-mountainPlayer.x,dy=y-mountainPlayer.y,d=Math.hypot(dx,dy);
    if(d<1)break;const s=Math.max(.1,Math.min(1,d/6));joy.x=dx/d*s;joy.y=dy/d*s;updateMountain(42);
   }
   if(!mountainRange(mountainPlayer.x,mountainPlayer.y,[x,y],1.1))return {failed:[x,y],at:[mountainPlayer.x,mountainPlayer.y]};
   }return mountainChamber;}finally{joy.x=joy.y=0;}
  },
  threshold(k){
   // Only move through the real cave collision grid, including the original corridors.
   const g=mountainChambers[k],a=mountainDutyPath(mountainPlayer.x,mountainPlayer.y,g.back);
   if(!a)return {noPathTo:k,from:[mountainPlayer.x,mountainPlayer.y]};
   return this.walk(a);
  },
  enterByWalking(k){return this.walk([mountainChambers[k].mouth]);},
  step(){
   for(let i=0;i<21;i++)updateMountain(50);
  },
  atFeature(){const k=mountainChamber;return this.walk([mountainChambers[k].feature]);},
  beds(){
   state.energy=49;return this.atFeature();
  },
  outside(){
   const route=mountainDutyPath(mountainPlayer.x,mountainPlayer.y,[780,977]);
   if(!route)return false;this.walk(route);this.walk([[780,1012]]);return !mountainInside;
  },
  startInca(){
   controlledSibling='inca';Object.assign(incaActor,{ready:true,x:trollStumpHome.x,y:trollStumpHome.y-12,doorWait:0,room:null});
   return beginIncaVisit();
  },
  identities:()=>caveTrolls.map(t=>t.sprite),
  fixtureDuty(sprites=[2,3]){
   state.daytime=37;state.trollDressedStone=0;
   const g=mountainChambers.shop;
   for(const t of caveTrolls){caveDuty.delete(t);t.room='mountain';t.frogMeal=false;t.wait=0;t.x=g.back[0];t.y=g.back[1];t.clock=0;}
   const t=caveTrolls.find(a=>a.sprite===sprites[0]);
   let inShop=false;for(let i=0;i<660;i++){advanceMountainDuty(t,50);inShop=inShop||caveDutyInRoom(t)?.key==='shop';}
   return {inShop,step:caveDuty.get(t)?.phase,count:caveTrolls.length,dressed:state.trollDressedStone};
  },
  roomFit(k){
   const room=mountainChambers[k],v=mountainRoomView();
   return {solid:room.solids.every(([x,y,w,h])=>!mountainRoomClear(x+w/2,y+h/2,k)),x:v.x,y:v.y,sc:v.sc,renderer:!!caveRoomArt.get(k)};
  },
  returnScreen(){
   const v=mountainRoomView(),r=gameCanvas.getBoundingClientRect();
   return [r.left+(v.x+380*v.sc)*r.width/ctx.canvas.width,r.top+(v.y+535*v.sc)*r.height/ctx.canvas.height];
  },
  screen(k){
   const v=mountainView(),r=gameCanvas.getBoundingClientRect(),g=mountainChambers[k];
   return [r.left+(v.x+g.lips[0]*v.sc)*r.width/ctx.canvas.width,r.top+(v.y+g.lips[1]*v.sc)*r.height/ctx.canvas.height];
  }
 };
 `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.trollChamberQA?.loaded(),null,{timeout:60000});
  const status=()=>page.evaluate(()=>trollChamberQA.status()),step=()=>page.evaluate(()=>trollChamberQA.step());
  await page.evaluate(()=>trollChamberQA.start());
  assert.equal((await status()).in,true);
  const threshold=async k=>assert.equal(await page.evaluate(k=>trollChamberQA.threshold(k),k),null,'root route to '+k);
  const enter=async k=>{
   await threshold(k);await step();
   if(k==='bunks')assert.equal(await page.evaluate(k=>trollChamberQA.enterByWalking(k),k),k);
   else if(k==='pantry'){
    const p=await page.evaluate(k=>trollChamberQA.screen(k),k);
    assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,p),'game','north mouth usable as a real touch target');
    await page.touchscreen.tap(...p);
   }else await page.locator('#interactBtn').tap();
   assert.equal((await status()).room,k);
   await step();await page.waitForFunction(k=>trollChamberQA.roomFit(k).renderer,k);
   assert.ok((await page.evaluate(k=>trollChamberQA.roomFit(k),k)).solid);
   if(process.env.TROLL_OUT){
    fs.mkdirSync(process.env.TROLL_OUT,{recursive:true});
    await page.screenshot({path:process.env.TROLL_OUT+'/'+vp.width+'-'+k+'.png',scale:'css'});
   }
  };
  const depart=async(tap=false)=>{
   if(tap){
    const p=await page.evaluate(()=>{trollChamberQA.walk([[380,500]]);return trollChamberQA.returnScreen()});
    assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,p),'game','return sill stays clear of the dock');
    await page.touchscreen.tap(...p);
    assert.equal((await status()).room,null,'standing by the drawn sill permits a real touch exit');
   }else assert.equal(await page.evaluate(()=>trollChamberQA.walk([[380,473],[380,534]])),null);
   assert.equal((await status()).in,true);await step();
  };
  await enter('bunks');
  assert.equal(await page.evaluate(()=>trollChamberQA.beds()),'bunks');
  await page.locator('#interactBtn').tap();
  assert.ok((await status()).rest>0);
  for(let i=0;i<4;i++)await step();
  assert.ok((await status()).energy>64,'bedstead restores measured energy');
  await depart();
  await enter('pantry');
  assert.equal(await page.evaluate(()=>trollChamberQA.atFeature()),'pantry');
  await page.locator('#interactBtn').tap();
  await page.getByRole('heading',{name:'Root Pantry'}).waitFor();
  await page.locator('#closeBtn').tap();await depart(true);
  await enter('shop');
  const clocked=await page.evaluate(()=>trollChamberQA.fixtureDuty());
  assert.equal(clocked.count,4);assert.ok(clocked.inShop&&clocked.dressed===1,JSON.stringify(clocked));
  assert.equal(await page.evaluate(()=>trollChamberQA.atFeature()),'shop');
  await page.locator('#interactBtn').tap();
  await page.getByText('Blocks finished at this bench: 1.').waitFor();
  await page.locator('#closeBtn').tap();await depart();
  assert.equal(await page.evaluate(()=>trollChamberQA.outside()),true,'original south exit still connects outside');
  assert.deepEqual(await page.evaluate(()=>trollChamberQA.identities()),[2,4,3,5],'the existing four troll identities remain');
  if(vp.width===390){
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.trollChamberQA?.loaded(),null,{timeout:60000});
   assert.equal((await status()).dressed,1,'counted work survives reload');
   assert.equal(await page.evaluate(()=>trollChamberQA.startInca()),true,'Inca uses original physical cave entrance');
   await enter('bunks');await depart();
   assert.equal(await page.evaluate(()=>trollChamberQA.outside()),true,'Inca returns outside');
  }
  assert.deepEqual(errors,[]);
  console.log(vp.width+'×'+vp.height+' main cave routes, three chambers, collisions, bed energy, pantry, resident work and returns passed.');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
