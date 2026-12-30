'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8781/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{
 for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),key=' window.__v127Bridge={';
   assert.equal(body.split(key).length,2);
   await r.fulfill({response,body:body.replace(key,`
    window.basinQA={
     setup(who){
      controlledSibling=who;state.autonomy=false;state.resting=false;
      const pass=duneBasinAPI.PASS,pin=[{...pass},{x:pass.x-28,y:pass.y},{x:pass.x,y:pass.y-28}].find(p=>dunePassFoot(p.x,p.y));
      if(!pin)throw Error('No physical dry entrance');
      const a=nikoActor(who);Object.assign(a,{...pin,ready:true,room:null,napping:false,target:null});
      cam.x=a.x;cam.y=a.y;return {pin,near:dunePassNear(),wood:state.wood};
     },
     approach(){
      const nodes=dunePassTrail.map(([x,y])=>({x,y}));
      const unsafe=[];let verified=0;
      for(let i=1;i<nodes.length;i++){
       const a=nodes[i-1],b=nodes[i],d=dist(a,b),n=Math.ceil(d/17),vx=(b.x-a.x)/d,vy=(b.y-a.y)/d;
       for(let j=0;j<=n;j++){
        const x=a.x+(b.x-a.x)*j/n,y=a.y+(b.y-a.y)*j/n;
        if([0,-18,18,-32,32,-52,52].some(q=>dunePassFoot(x+vy*q,y-vx*q)))verified++;
        else unsafe.push({x:Math.round(x),y:Math.round(y)});
       }
      }
      return {unsafe,verified};
     },
     get(){return {v:duneBasinVisit?{x:duneBasinVisit.x,y:duneBasinVisit.y,who:duneBasinVisit.who}:null,scene:window.__v127Bridge.snapshot().scene,a:{x:nikoActor().x,y:nikoActor().y},name:duneBasinAction(),wood:state.wood,stock:state.dunewatchSupply?.counts||null};},
     trade(){const a=basinExchangeInventory('haigen'),b=basinExchangeInventory('inca'),v=duneBasinVisit;return {haigen:{salt:a.salt,reeds:a.reeds,known:basinLearnedShelter('haigen')},inca:{salt:b.salt,reeds:b.reeds,known:basinLearnedShelter('inca')},ledger:duneBasinAPI.exchangeState(state.dunewatchExchange),raw:state.dunewatchExchange||null,stock:state.dunewatchSupply?.counts||null,where:v?{x:v.x,y:v.y,who:v.who,dry:duneBasinAPI.walkable(v.x,v.y),hint:v.shelterHint||null}:null,skiff:!!state.skiffBerth,lashing:!!state.skiffLashing};},
     setEnergy(){nikoValeNeeds(duneBasinVisit.who).energy=55;},
     restTick(){const v=duneBasinVisit,n=nikoValeNeeds(v.who),before=n.energy;for(let i=0;i<20;i++)updateDuneBasin(50);return {before,after:n.energy,rest:v.rest};},
     showJournal(){journal();},
     showMap(){basinMap();},
     walk(which){
      const v=duneBasinVisit,at=which==='home'?duneBasinAPI.ARCH:which==='salt'?duneBasinAPI.NODES.find(n=>n.id==='salt').at:duneBasinAPI.BUILDINGS.find(b=>b.id===which)?.door||duneBasinAPI.LANDMARKS[which];
      const route=duneBasinAPI.route(v,at);
      if(!route.length)throw Error('No actual local route to '+which);
      let covered=0;
      for(const to of route)for(let i=0;i<1600&&duneBasinVisit&&dist(v,to)>2;i++){
       const dx=to.x-v.x,dy=to.y-v.y,n=Math.hypot(dx,dy),bx=v.x,by=v.y;
       joy={x:dx/Math.max(n,8),y:dy/Math.max(n,8)};updateDuneBasin(50);
       covered+=Math.hypot(v.x-bx,v.y-by);
      }
      joy={x:0,y:0};return {distance:dist(v,at),covered};
     },
     save
    }; `+key)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.basinQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const approach=await p.evaluate(()=>basinQA.approach());
  assert.ok(approach.verified>95&&approach.unsafe.length===0,JSON.stringify(approach));
  const setup=await p.evaluate(w=>basinQA.setup(w),who);
  assert.ok(setup.near);
  await p.getByRole('button',{name:'Enter Saltglass Pass',exact:true}).tap();
  await p.waitForFunction(()=>basinQA.get().scene==='basin');
  const stick=await p.locator('#joy').boundingBox(),client=await p.context().newCDPSession(p),sx=stick.x+stick.width/2,sy=stick.y+stick.height/2;
  const origin=await p.evaluate(()=>basinQA.get().v.x);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx+37,y:sy,id:1}]});
  await p.waitForFunction(x=>basinQA.get().v.x>x+85,origin,{timeout:7000});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const path=await p.evaluate(()=>basinQA.walk('cistern'));
  assert.ok(path.distance<33&&path.covered>1050,JSON.stringify(path));
  await p.getByRole('button',{name:'Drink from cistern',exact:true}).tap();
  assert.equal((await p.evaluate(()=>basinQA.get())).stock.water,7);
  if(process.env.BASIN_SCREEN_DIR){await p.waitForTimeout(2200);await p.screenshot({path:require('node:path').join(process.env.BASIN_SCREEN_DIR,'cistern-'+width+'.png')});}
  const at=await p.evaluate(()=>basinQA.get());
  await p.evaluate(()=>basinQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await p.evaluate(()=>basinQA.get())).v,at.v);
  assert.equal((await p.evaluate(()=>basinQA.get())).stock.water,7);
  // Existing actual cistern and saved visitor proof remains; new trade has real local travel and tap custody.
  const peer=who==='haigen'?'inca':'haigen',trade=()=>p.evaluate(()=>basinQA.trade());
  const initial=await trade();assert.equal(initial[who].known,false);assert.equal(initial[peer].known,false);assert.equal(initial[who].salt,0);
  await p.evaluate(()=>basinQA.showMap());assert.equal(await p.locator('#basinFindShelter').count(),0);await p.locator('#closeBtn').tap();
  let route=await p.evaluate(()=>basinQA.walk('exchange'));assert.ok(route.covered>150&&route.distance<4,JSON.stringify(route));
  await p.getByRole('button',{name:'Salt and Rope Exchange',exact:true}).tap();assert.equal(await p.locator('#dunewatchBarter').count(),0);await p.locator('#closeBtn').tap();assert.deepEqual((await trade()).raw,initial.raw);
  route=await p.evaluate(()=>basinQA.walk('salt'));assert.ok(route.covered>650&&route.distance<4,JSON.stringify(route));
  await p.getByRole('button',{name:'Gather salt',exact:true}).tap();const gathered=await trade();assert.equal(gathered[who].salt,initial[who].salt+1);assert.deepEqual(gathered[peer],initial[peer]);assert.equal(gathered.stock.salt,5);assert.equal(await p.locator('#dunewatchBarter').count(),0);
  route=await p.evaluate(()=>basinQA.walk('exchange'));assert.ok(route.covered>650&&route.distance<4,JSON.stringify(route));
  await p.getByRole('button',{name:'Salt and Rope Exchange',exact:true}).tap();await p.locator('#dunewatchBarter').waitFor({state:'visible'});
  await p.evaluate(()=>window.__haigenSaveWriteBlocked=true);try{await p.locator('#dunewatchBarter').tap();const denied=await trade();assert.deepEqual(denied[who],gathered[who]);assert.deepEqual(denied.raw,gathered.raw);}finally{await p.evaluate(()=>window.__haigenSaveWriteBlocked=false);}
  await p.locator('#dunewatchBarter').tap();const done=await trade();assert.equal(done[who].salt,initial[who].salt);assert.equal(done[who].reeds,initial[who].reeds+1);assert.equal(done[who].known,true);assert.deepEqual(done[peer],initial[peer]);assert.equal(done.ledger[who],1);assert.equal(done.ledger[peer],0);assert.deepEqual(done.stock,gathered.stock);assert.equal(done.skiff,initial.skiff);assert.equal(done.lashing,initial.lashing);assert.equal(await p.locator('#dunewatchBarter').count(),0);
  await p.locator('#dunewatchShelterMark').tap();assert.equal((await trade()).where.hint,'shelter');
  route=await p.evaluate(()=>basinQA.walk('resthouse'));assert.ok(route.covered>230&&route.distance<4,JSON.stringify(route));
  await p.evaluate(()=>basinQA.setEnergy());await p.getByRole('button',{name:'Rest at Wayfarers’ House',exact:true}).tap();const rest=await p.evaluate(()=>basinQA.restTick());assert.ok(rest.after>rest.before&&rest.rest>0);
  await p.evaluate(()=>basinQA.showJournal());await p.locator('#dunewatchShelterJournal').waitFor({state:'visible'});assert.match(await p.locator('#dunewatchShelterJournal').innerText(),/Leeward Switchback/);await p.locator('#closeBtn').tap();
  await p.evaluate(()=>basinQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();let resumed=await trade();assert.deepEqual(resumed[who],done[who]);assert.deepEqual(resumed[peer],done[peer]);assert.deepEqual(resumed.ledger,done.ledger);assert.equal(resumed.lashing,done.lashing);
  await p.evaluate(()=>basinQA.showMap());await p.locator('#basinFindLeeward').tap();assert.equal((await trade()).where.hint,'leeward');route=await p.evaluate(()=>basinQA.walk('south'));assert.ok(route.covered>700&&route.distance<4&&(await trade()).where.dry,JSON.stringify(route));
  // Return to the original cistern so the pre-existing long return test is unchanged.
  await p.evaluate(()=>basinQA.walk('cistern'));
  console.log('PASS actual Dunewatch barter/shelter '+width+'x'+height+' '+who+' '+JSON.stringify({initial,gathered,done,resumed,rest,leeward:route}));
  const ro=await p.evaluate(()=>basinQA.walk('home'));assert.ok(ro.covered>1100);
  if((await p.evaluate(()=>basinQA.get())).v)await p.getByRole('button',{name:'Return to Eastern Dunes',exact:true}).tap();
  const back=await p.evaluate(()=>basinQA.get());assert.equal(back.v,null);assert.deepEqual(back.a,setup.pin);
  assert.equal(back.wood,setup.wood);assert.deepEqual(errors,[]);console.log('PASS physical pass, long routes, local supplies, saved visitor, old-world landing',width,height,who,path.covered,ro.covered);
  await p.close();
 }
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
