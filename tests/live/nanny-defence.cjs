'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8925/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const hook=`
window.nannyDefenceQA={
 ready:()=>!!grandparents.sites&&grandArt.rest.naturalWidth===768&&!!grandArt.walk.naturalWidth,
 scenario(){
  pageSuspended=true;
  const a=grandBook.actors.nanny,r=grandparents.runtime.nanny,kev=grandBook.actors.kev;
  const old=[state.x,state.y,state.arrows,state.rawMeat,a.x,a.y,state.daytime,kev.x,kev.y];
  let pair;
  for(let y=1950;y<2390&&!pair;y+=25)for(let x=1260;x<1990&&!pair;x+=30){
   if(!autoStand(x,y)||familyWadeDepth(x,y))continue;
   const p={x,y},e={x:x+60,y},q={x:x+82,y:y+25};
   if(nannyGuardLane(p,e)&&nannyGuardLane(p,q)&&autoStand(e.x,e.y)&&autoStand(q.x,q.y))pair=[p,e,q];
  }
  if(!pair)throw Error('No dry pan fixture');
  const [p,target,second]=pair;
  const paint={}; 
  const probe=()=>{let strokes=0,ellipses=0,sprites=0;const s=ctx.stroke,q=ctx.ellipse,d=ctx.drawImage;
   ctx.stroke=function(){strokes++;return s.call(this)};ctx.ellipse=function(...v){ellipses++;return q.apply(this,v)};
   ctx.drawImage=function(...v){sprites++;return d.apply(this,v)};
   try{drawGrand('nanny');}finally{ctx.stroke=s;ctx.ellipse=q;ctx.drawImage=d;}
   return {strokes,ellipses,sprites};
  };
  Object.assign(a,p);cam.x=target.x;cam.y=target.y;cameraDetached=true;setCameraZoom(.9);
  for(const q of gameFeelPool)q.end=-Infinity;impactCameraPulse=null;const serial=gameFeelSerial;
  Object.assign(state,{x:p.x-90,y:p.y+130,autonomy:false});state.daytime=156*180+100;
  Object.assign(r,{pose:'walk',dir:'right',anim:330,task:null});paint.walk=probe();
  const wild={...target,kind:'wolf',name:'Test woodland wolf',windupMs:280,lungeMs:0,homeX:target.x+400,homeY:target.y};
  const extra={...second,kind:'boar',name:'Test woodland boar',windupMs:280,lungeMs:0,homeX:second.x+400,homeY:second.y};
  const reset=o=>{o.windupMs=280;delete o.residentRepelledUntil;};
  const guard=()=>{nannyGuard.nextScan=0;nannyGuard.readyAt=0;nannyGuard.move=null;tickNannyDefence();return nannyGuard.move?.kind||null};
  beasts.unshift(wild);
  try{
   wild.campAlly=true;const ignoresAlly=!guard();wild.campAlly=false;
   wild.windupMs=0;const ignoresQuiet=!guard();reset(wild);
   const oldKev={x:kev.x,y:kev.y};
   Object.assign(kev,{x:p.x+32,y:p.y});const waitsForClearWay=!guard();Object.assign(kev,oldKev);
   const rejectFX=gameFeelSerial-serial;const pan=guard();paint.pan=probe();const panFX=gameFeelSerial-serial;
   const panRepelled=wild.residentRepelledUntil>time&&!wild.windupMs;
   reset(wild);r.pose='stir';const leavesCookAlone=!guard();r.pose='sit';
   beasts.splice(1,0,extra);
   state.daytime=157*180+100;nannyGuard.gustDay=null;
   const beforeGust=gameFeelSerial;const gust=guard();if(nannyGuard.move)nannyGuard.move.at-=380;paint.gust=probe();
   const gustRepelled=wild.residentRepelledUntil>time&&extra.residentRepelledUntil>time&&!wild.windupMs&&!extra.windupMs;
   const gustFX=gameFeelSerial-beforeGust,slots=gameFeelPool.filter(p=>p.material==='repel'&&p.seed>beforeGust&&p.end>performance.now());
   const fx={rejectFX,panFX,gustFX,points:slots.map(p=>({x:p.x,y:p.y})),targets:[target,second],pulse:!!impactCameraPulse};
   
   reset(wild);reset(extra);const notTwice=guard()!=='gust';
   return {weapon:nannyEquipment,ignoresAlly,ignoresQuiet,waitsForClearWay,pan,panRepelled,leavesCookAlone,gust,gustRepelled,notTwice,paint,fx,
    ammo:state.arrows===old[2],loot:state.rawMeat===old[3]};
  }finally{for(const q of [wild,extra]){const at=beasts.indexOf(q);if(at>=0)beasts.splice(at,1);}Object.assign(state,{x:old[0],y:old[1],daytime:old[6]});Object.assign(a,{x:old[4],y:old[5]});pageSuspended=false;}
 }
};`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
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
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.nannyDefenceQA?.ready(),undefined,{timeout:65000});
  const x=await p.evaluate(()=>nannyDefenceQA.scenario());console.log(width,height,JSON.stringify(x));
  assert.equal(x.weapon.weapon,'pan');assert.equal(x.pan,'pan');assert.equal(x.gust,'gust');
  for(const k of ['ignoresAlly','ignoresQuiet','waitsForClearWay','panRepelled','leavesCookAlone','gustRepelled','notTwice','ammo','loot'])assert.ok(x[k],k);
  assert.equal(x.fx.rejectFX,0);assert.equal(x.fx.panFX,1);assert.equal(x.fx.gustFX,2);assert.equal(x.fx.pulse,false);assert.deepEqual(x.fx.points,x.fx.targets);
  assert.ok(x.paint.pan.strokes>x.paint.walk.strokes&&x.paint.gust.ellipses>x.paint.walk.ellipses);
  assert.ok(Object.values(x.paint).every(x=>x.sprites>=1));assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
