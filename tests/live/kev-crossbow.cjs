'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8925/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const hook=`
window.kevCrossbowQA={
 ready:()=>!!grandparents.sites&&grandArt.rest.naturalWidth===768&&!!grandArt.walk.naturalWidth,
 scenario(offscreen=false){
  const a=grandBook.actors.kev,r=grandparents.runtime.kev,nanny=grandBook.actors.nanny;
  pageSuspended=true;
  const old=[state.x,state.y,state.arrows,state.rawMeat];
  let pair;
  for(let y=1950;y<2390&&!pair;y+=25)for(let x=1260;x<1990&&!pair;x+=30){
   if(!autoStand(x,y)||familyWadeDepth(x,y))continue;
   const p={x,y},e={x:x+125,y};
   if(kevCrossbowClear(p,e)&&autoStand(e.x,e.y))pair=[p,e];
  }
  if(!pair)throw Error('No dry guard fixture');
  const [p,target]=pair;
  const paint={}; // Count crossbow strokes and retain the actual Kev sprite draw.
  const probe=()=>{let strokes=0,sprites=0;const s=ctx.stroke,d=ctx.drawImage;
   ctx.stroke=function(){strokes++;return s.call(this)};
   ctx.drawImage=function(...args){sprites++;return d.apply(this,args)};
   try{drawGrand('kev');}finally{ctx.stroke=s;ctx.drawImage=d;}
   return {strokes,sprites};
  };
  Object.assign(a,p);cam.x=target.x+(offscreen?3000:0);cam.y=target.y;cameraDetached=true;setCameraZoom(.9);
  for(const q of gameFeelPool)q.end=-Infinity;impactCameraPulse=null;const serial=gameFeelSerial;
  Object.assign(state,{x:p.x-75,y:p.y+125,autonomy:false});
  Object.assign(r,{pose:'walk',dir:'right',anim:330,task:null});paint.walk=probe();
  r.pose='sit';paint.sit=probe();r.pose='rest';paint.rest=probe();r.pose='walk';
  const wild={...target,kind:'wolf',name:'Test woodland wolf',windupMs:270,lungeMs:0,homeX:target.x+200,homeY:target.y};
  const guard=()=>{kevGuard.nextScan=0;kevGuard.readyAt=0;kevGuard.shot=null;tickKevCrossbow();return !!kevGuard.shot};
  beasts.unshift(wild);
  try{
   wild.campAlly=true;const ignoresAlly=!guard();wild.campAlly=false;
   wild.windupMs=0;const ignoresQuiet=!guard();wild.windupMs=270;
   const oldNanny={x:nanny.x,y:nanny.y};
   Object.assign(nanny,{x:p.x+61,y:p.y});const waitsForClearWay=!guard();Object.assign(nanny,oldNanny);
   const rejectFX=gameFeelSerial-serial;const guarded=guard(),shot=kevGuard.shot&&{...kevGuard.shot};paint.aim=probe();
   const repelled=wild.residentRepelledUntil>time&&!wild.windupMs&&!wild.lungeMs;
   const slot=gameFeelPool.find(q=>q.material==='repel'&&q.end>performance.now());
   const effects=gameFeelSerial-serial,queued=[],pulse=!!impactCameraPulse;
   queueGameFeelImpacts(queued,(x,y)=>Math.abs(x-cam.x)<W/(2*worldZoom())&&Math.abs(y-cam.y)<H/(2*worldZoom()));
   let particles=0;const ellipse=ctx.ellipse;ctx.ellipse=function(...v){particles++;return ellipse.apply(this,v);};
   try{if(slot){gameFeelDrawNow=slot.born+110;slot.draw();}}finally{ctx.ellipse=ellipse;}
   const fx={effects,rejectFX,queued:queued.length,particles,pulse,point:slot?{x:slot.x,y:slot.y}:null,target:{x:wild.x,y:wild.y}};
   
   wild.windupMs=270;delete wild.residentRepelledUntil;
   kevGuard.shot=null;kevGuard.nextScan=0;tickKevCrossbow();const coolsDown=!kevGuard.shot;
   return {weapon:kevEquipment.weapon,ignoresAlly,ignoresQuiet,waitsForClearWay,guarded,repelled,coolsDown,shot,paint,fx,
    ammo:state.arrows===old[2],loot:state.rawMeat===old[3]};
  }finally{beasts.shift();Object.assign(state,{x:old[0],y:old[1]});pageSuspended=false;}
 },
 shotView(){
  const a=grandBook.actors.kev;cam.x=a.x+10;cam.y=a.y-65;cameraDetached=true;cameraLastPanAt=performance.now();
 }
};
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.addInitScript(s=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s)),{
   worldLayout:3000,x:1600,y:2020,daytime:154*180+43,autonomy:false,campTier:2,campClearingDone:true,arrows:9,
   wood:12,food:4,health:95,energy:92,hunger:83,structures:[{kind:'campfire',x:1522,y:1833,loaded:true,lit:true,fuel:1200}],
   grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879},house:{x:852,y:2202,stage:3},garden:{paid:2,purse:0},actors:{kev:{x:1380,y:1879,food:83,energy:92},nanny:{x:1664,y:1879,food:80,energy:88}}}
  });
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,hook+k)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.kevCrossbowQA?.ready(),undefined,{timeout:65000});
  const x=await p.evaluate(()=>kevCrossbowQA.scenario());console.log(width,height,JSON.stringify(x));
  assert.equal(x.weapon,'crossbow');
  for(const k of ['ignoresAlly','ignoresQuiet','waitsForClearWay','guarded','repelled','coolsDown','ammo','loot'])assert.ok(x[k],k);
  assert.equal(x.fx.rejectFX,0);assert.equal(x.fx.effects,1);assert.equal(x.fx.queued,1);assert.equal(x.fx.particles,6);assert.equal(x.fx.pulse,false);assert.deepEqual(x.fx.point,x.fx.target);
  assert.ok(x.paint.walk.strokes>=7&&x.paint.sit.strokes>=7&&x.paint.aim.strokes>=7&&x.paint.rest.strokes===0);
  assert.ok(Object.values(x.paint).every(x=>x.sprites>=1));
  const remote=await p.evaluate(()=>kevCrossbowQA.scenario(true));assert.ok(remote.guarded&&remote.repelled);assert.equal(remote.fx.effects,0);assert.equal(remote.fx.queued,0);
  await p.emulateMedia({reducedMotion:'reduce'});const reduced=await p.evaluate(()=>kevCrossbowQA.scenario());assert.ok(reduced.guarded&&reduced.repelled);assert.equal(reduced.fx.effects,0);assert.equal(reduced.fx.particles,0);
  await p.emulateMedia({reducedMotion:'no-preference'});assert.deepEqual(errors,[]);
  if(process.env.KEV_CROSSBOW_CAPTURE){await p.evaluate(()=>kevCrossbowQA.shotView());await p.screenshot({path:process.env.KEV_CROSSBOW_CAPTURE+'-'+width+'.png'});}
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
