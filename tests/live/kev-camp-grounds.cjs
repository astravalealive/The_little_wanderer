'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');
assert.equal(u.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{
 const res=await r.fetch(),src=await res.text(),marker=' window.__v127Bridge={';assert.ok(src.includes(marker));
 await r.fulfill({response:res,body:src.replace(marker,`
 window.kevGroundsQA={
  run(){
   pageSuspended=true;state.campClearingDone=true;state.autonomy=false;state.daytime=20;
   const sites=grandSites(),a=grandBook.actors.kev;Object.assign(a,sites.kevSeat,{food:100,energy:100});
   Object.assign(grandparents.runtime.kev,{task:null,pose:'idle',retry:0});
   const retained=state.structures.filter(q=>q.kind!=='trailLantern');
   const posts=[];
   for(let i=0;i<24&&posts.length<3;i++){
    const theta=i*Math.PI/12,r=i%2?120:175;
    const q={x:a.x+Math.cos(theta)*r,y:a.y+Math.sin(theta)*r,id:'qa-kev-'+i,kind:'trailLantern',lit:false};
    const p=kevGroundApproach(a,q);
    if(p&&campDistance(q.x,q.y)<620&&posts.every(t=>dist(t,q)>95)&&campDoorDryLine(a,p))posts.push(q);
   }
   if(posts.length!==3)throw Error('No dry test circuit');
   const far={id:'qa-far',kind:'trailLantern',x:cottage.x+900,y:cottage.y,lit:true};
   state.structures=[...retained,...posts,far];state.wood=30;state.twigs=20;state.stone=20;
   for(const q of posts)if(torchPostBurning(q))throw Error('Unexpected daylight camp lamp');
   const hearth=campsiteFire(),before=JSON.stringify(hearth&&[hearth.lit,hearth.fuel]),outside=[state.x,state.y];
   state.daytime=72;kevGroundScanAt=0;
   let moving=0,max=0,atLights=[];
   for(let j=0;j<1300;j++){
    const prev={x:a.x,y:a.y};const had=new Set(posts.filter(torchPostBurning));
    time+=50;state.residentClock+=50;state.daytime+=.0075;
    grandparents.tick(50,state.residentClock);
    const step=dist(prev,a);if(step>.04)moving++;max=Math.max(max,step);
    for(const q of posts)if(!had.has(q)&&torchPostBurning(q))atLights.push({id:q.id,d:dist(a,q)});
    if(posts.every(torchPostBurning))break;
   }
   const lit=posts.map(q=>({id:q.id,until:q.kevLitUntil,halo:standaloneTorchNightLights(q,time).length}));
   save();
   return {lit,moving,max,atLights,outside:outside.every((x,i)=>x===[state.x,state.y][i]),sameHearth:before===JSON.stringify(hearth&&[hearth.lit,hearth.fuel])};
  },
  status(){
   const posts=state.structures.filter(q=>String(q.id).startsWith('qa-kev-')),far=state.structures.find(q=>q.id==='qa-far');
   return {on:posts.map(q=>torchPostBurning(q)),far:!!far&&torchPostBurning(far)};
  },
  dawn(){
   state.daytime=173;kevTorchWear();
   return this.status();
  }
 };
 `+marker)});
});
const ready=()=>p.waitForFunction(()=>!!(window.__haigenWorldReady&&window.kevGroundsQA),null,{polling:200,timeout:90000});
await p.goto(u.href,{waitUntil:'domcontentloaded'});await ready();
const got=await p.evaluate(()=>kevGroundsQA.run());console.log(JSON.stringify(got));
assert.equal(got.atLights.length,3);assert.ok(got.atLights.every(q=>q.d<=62));
assert.ok(got.moving>45&&got.max<6&&got.outside&&got.sameHearth);
assert.ok(got.lit.every(q=>q.until===173&&q.halo===2));
await p.reload({waitUntil:'commit',timeout:90000});await ready();
assert.deepEqual(await p.evaluate(()=>kevGroundsQA.status()),{on:[true,true,true],far:true});
assert.deepEqual(await p.evaluate(()=>kevGroundsQA.dawn()),{on:[false,false,false],far:true});
assert.deepEqual(errors,[]);console.log('Camp circuit: dusk approach per torch, saved mid-night, dawn burn-out and remote light preserved');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

