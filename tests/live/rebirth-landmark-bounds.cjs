'use strict';
// Research only: swap canvas draw callbacks in a disposable localhost browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=process.env.FIXTURES||path.resolve(__dirname,'../..');
const original=fs.readFileSync(path.join(root,'haigen-engine-v588.js'),'utf8');
const html=fs.readFileSync(path.join(root,'haigen.html'),'utf8');
const routeSource=fs.readFileSync(path.join(root,'tests/live/rebirth-landscape-camera.cjs'),'utf8');
const route=routeSource.slice(routeSource.indexOf('     route(){'),routeSource.indexOf('     read(){'));
assert.ok(route.includes('No dry walkthrough route'));
const sha=crypto.createHash('sha256').update(original).digest('hex');
assert.ok(html.includes('haigen-engine-v588.js?v=sha-'+sha.slice(0,12)));
const url=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const gate=' window.__v127Bridge={',queue='drawables.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());';
const start=original.indexOf('function draw(){'),stop=original.indexOf(queue);assert.ok(start>0&&stop>start);
const source=original.slice(start,stop);
const hook=`
 let qaMode='base',qaDrawMs=0,qaQueueMs=0,qaFrames=0,qaRows={};
 function qaPlace(kind,drawIt){
  const r=qaRows[kind]||(qaRows[kind]={calls:0,ms:0});r.calls++;
  const blocked=qaMode===kind || qaMode==='anyFixture'&&['fixtures','cleanup','market','burrows','landmark','furniture','grove'].includes(kind) || qaMode==='unclassified'&&kind!=='known'||qaMode==='stoneSafe'&&kind==='runestone'&&qaStoneOutside();
  if(blocked)return;
  const t=performance.now();try{drawIt();}finally{r.ms+=performance.now()-t;}
 }
 const qaOrigDraw=draw;
 draw=()=>{const t=performance.now();try{qaOrigDraw();}finally{qaDrawMs+=performance.now()-t;qaFrames++;}};
 const qaTags=new WeakMap();
 function qaTagged(k,fn){qaTags.set(fn,k);return fn;}
 function qaRange(q,group,fn){const i=q.length;fn();for(let j=i;j<q.length;j++){if(!qaTags.has(q[j].draw))qaTags.set(q[j].draw,group);}}
  // A large device-pixel safety fringe covers the existing soft shadow,
 // including at low zoom. Fall back if the view is not axis aligned.
 function qaStoneOutside(){
  const v=rebirthRenderBounds(ctx);
  if(!v||!ctx.canvas.width||!ctx.canvas.height)return false;
  const px=256*(v.x1-v.x0)/ctx.canvas.width,py=256*(v.y1-v.y0)/ctx.canvas.height;
  return ruins.x+112<v.x0-px||ruins.x-112>v.x1+px||ruins.y+40<v.y0-py||ruins.y-265>v.y1+py;
 }
 function qaStoneParity(){
  const x=cam.x,y=cam.y,z=cameraZoom;let pixels=0,culled=0,kept=0,visible=0;
  ctx.save();try{
   for(const zoom of [.23,.72,1.35])for(const [dx,dy] of [[0,0],[-360,0],[360,0],[0,-520],[0,520],[-1200,361],[2000,2000]]){
    cam.x=ruins.x+dx;cam.y=ruins.y+dy;cameraZoom=zoom;const actual=worldZoom();
    const capture=(candidate)=>{
     ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
     ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
     ctx.translate(W/2,H/2);ctx.scale(actual,actual);ctx.translate(-cam.x,-cam.y);
     const off=qaStoneOutside();if(!candidate||!off)ruin(ruins.x,ruins.y);
     return {off,data:ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data};
    };
    const old=capture(false),next=capture(true);if(next.off)culled++;else kept++;
    if(old.data.some((v,i)=>i%4===3&&v))visible++;
    for(let i=0;i<old.data.length;i++)if(old.data[i]!==next.data[i])throw Error('Stone pixel mismatch '+[dx,dy,zoom,i]);
    pixels+=old.data.length/4;
   }
  }finally{ctx.restore();cam.x=x;cam.y=y;cameraZoom=z;}
  return {pixels,culled,kept,visible,approved:!!approvedRunestoneCanvas};
 }
 window.sceneryQA={`+route+`
  finishCleanup(){state.campClearingDone=true;state.campClearingPicked=campDebris.map(d=>d.id);},
  check(){return {done:state.campClearingDone,markers:remainingCampDebris().length};},
  placeAtWreck(){
   const d=campDoorAdapters().find(d=>d.id==='ship'),foot=campDoorFoot(d),x=foot.x,y=foot.y+89;
   if(!autoStand(x,y)||!incaLand(x,y))throw Error('Expected dry wreck approach');
   state.x=cam.x=x;state.y=cam.y=y;look.x=look.y=0;state.autonomy=false;
  },
  stoneParity(){return qaStoneParity();},
  approved(){return !!approvedRunestoneCanvas;},
  reset(mode){qaMode=mode;qaDrawMs=qaQueueMs=qaFrames=0;qaRows={};state.autonomy=false;idleTime=0;},
  read(){return {frames:qaFrames,draw:qaDrawMs,queue:qaQueueMs,rows:qaRows,x:state.x,y:state.y};}
 };
`;
function replaceOne(str,a,b){assert.equal(str.split(a).length,2,a);return str.replace(a,b);}
let wrapped=replaceOne(source,'draw:()=>drawSceneryNearHaigen(o)','draw:qaTagged(o.type===\'tree\'||o.type===\'bush\'||o.type===\'brush\'?\'plant\':\'prop\',()=>drawSceneryNearHaigen(o))');
wrapped=replaceOne(wrapped,'draw:()=>drawWoodlandDetail(o)','draw:qaTagged(\'detail\',()=>drawWoodlandDetail(o))');
for(const call of ['drawHomesteadPlotForeground(p)','worldEditorSprite(o)','drawHamletScenery(o)','drawRegrowingSapling(o)']){
 wrapped=replaceOne(wrapped,'draw:()=>'+call,"draw:qaTagged('"+(call.startsWith('drawRegrowing')?'plant':'structure')+"',()=>"+call+")");
}
wrapped=replaceOne(wrapped,'draw:drawCampHome','draw:qaTagged(\'structure\',drawCampHome)');
const groups={
 wreckFacade:['drawLanding'],
 cleanup:['drawCampDebris(d)'],
 burrows:['drawRabbitBurrow(p)'],
 stump:['drawTrollStump'],
 perch:['drawRavenPerch'],
 runestone:['ruin(ruins.x,ruins.y)'],
 landmark:['drawHaigenLookout','drawIronsideBanner'],

 fixtures:['drawFishRoast','drawTravelCamp','drawAmyDiary','drawFoodStore','drawLifeConstruction(p,true)','structure(s)'],
 wildlife:['drawHen(h)','drawDuckNest(f)','drawDuckling(ch,faunaAtlasView)','drawDuck(d,faunaAtlasView)','drawBird(b,faunaAtlasView)','drawChickenNest','drawRooster','drawBeast(b)','drawWildAnimal(a)','drawWildRabbit(p)','drawCampRodent(p)','drawBlue()','drawFrog(f)','drawWoodlandCritter(o,faunaAtlasView)', "worldFaunaDraw('stag'",'if(c===rescuePassenger())'],
 people:['drawNico()','drawWanderer()','drawInca()','drawAmy()','drawIronside()','drawOutdoorElf(e,e===tradingElf)','drawTrollSprite(t.sprite','if(siblingAway(\'haigen\')||homeInside||trollStumpInside)return'],
};
for(const [kind,starts] of Object.entries(groups))for(const a of starts){
 const needle=wrapped.includes('draw:'+a)?'draw:'+a:wrapped.includes('draw:()=>'+a)?'draw:()=>'+a:'draw:()=>{'+a;
 // tag the object, not the callback; no extra closure in the frame.
 wrapped=replaceOne(wrapped,needle,'qaKind:'+JSON.stringify(kind)+','+needle);
}
for(const [kind,calls] of Object.entries({
 fixtures:['drawSaltwickVillage(drawables)','drawSaltwickHamlet(drawables)','drawDunePassScenery(drawables,zoom)','drawNorthernWild(drawables,zoom)','drawIronsideTrailClue(zoom,drawables)'],
 water:['queueSharedRafts(drawables,zoom)','drawDunesFerrySlips(drawables,zoom)','drawEmberCrossing(drawables)','queueRebirthInlet(zoom,drawables)'],
 people:['queueBrian(drawables,zoom)','queueEmberDwarves(drawables)','drawSaltwickCarrier(drawables)'],
 market:['artDrawables(drawables)', 'workshopDrawables(drawables)'],
 landmark:['queueEmberArch(drawables)'],
 grove:['sacredGroveQueue(drawables)'],
 furniture:['queueHeadSeat(drawables,zoom)', 'queueCampGuestSeats(drawables,zoom)', 'queueBrianLodge(drawables,zoom)'],
 mixedGrand:['queueGrandparents(drawables)'],
}))for(const a of calls)wrapped=replaceOne(wrapped,a,'qaRange(drawables,'+JSON.stringify(kind)+',()=>'+a+')');
const classified=replaceOne(replaceOne(original.slice(0,start)+wrapped+original.slice(stop),queue,'{const t=performance.now();drawables.sort((a,b)=>a.y-b.y).forEach(o=>{let k=o.qaKind||qaTags.get(o.draw)||"other";if(["plant","prop","detail","structure"].includes(k))k="known";qaPlace(k,o.draw);});qaQueueMs+=performance.now()-t;}'),gate,hook+gate);
// Hold the disposable world at its current simulated time for paired sample windows.
const instrumented=replaceOne(classified,"if(!$('overlay').classList.contains('open')){const t=measure?performance.now():0;update(dt);","if(window.depthFreeze!==true&&!$('overlay').classList.contains('open')){const t=measure?performance.now():0;update(dt);");
const delay=ms=>new Promise(r=>setTimeout(r,ms)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const percentile=(values,n)=>values.slice().sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(n*values.length))];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  if(process.env.BROWSER_BACKEND_INFO){
   const session=await b.newBrowserCDPSession(),{gpu}=await session.send('SystemInfo.getInfo');
   console.error(JSON.stringify({version:b.version(),devices:gpu.devices,features:gpu.featureStatus}));
   await session.detach();
  }
  for(const [width,height] of [[844,390],[1024,768]]){
   if(process.env.PROBE_WIDTH&&Number(process.env.PROBE_WIDTH)!==width)continue;
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true});
   const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errs.push(e.text());});
   if(process.env.ESTABLISHED)await p.addInitScript(s=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s)),{worldLayout:3000,x:960,y:821,daytime:154*180+43,autonomy:false,campTier:2,campClearingDone:true,wood:12,food:4,health:95,energy:92,hunger:83,structures:[{kind:'campfire',x:1522,y:1833,lit:true,loaded:true,fuel:1200}],lastSavedAt:Date.now(),grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879},house:{x:852,y:2202,stage:3},garden:{paid:2,purse:0},actors:{kev:{x:1380,y:1879,food:83,energy:92},nanny:{x:1664,y:1879,food:80,energy:88}}}});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch();assert.equal(await response.text(),original);await r.fulfill({response,body:instrumented});});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.sceneryQA,undefined,{timeout:65000});
   const plan=await p.evaluate(()=>sceneryQA.route());
   const measure=async(place,order)=>{
    const results=[];
    for(const mode of order){
     const r=await p.evaluate(async ({mode,sampleMs})=>{
      const q=window.sceneryQA;q.reset(mode);await new Promise(r=>setTimeout(r,480));q.reset(mode);
      const a=q.read(),gaps=await new Promise(resolve=>{let t0,prev;const values=[];
       function next(t){t0??=t;if(prev!==undefined)values.push(t-prev);prev=t;if(t-t0>=sampleMs)resolve(values);else requestAnimationFrame(next);}requestAnimationFrame(next);
      });return {...q.read(),gaps,a:{x:a.x,y:a.y}};
     },{mode,sampleMs:width===1024?3400:2300});
     assert.ok(r.frames>=8&&Object.keys(r.rows).length>0,JSON.stringify(r));
     assert.ok(distance(r,r.a)<2,'player moved during idle window');
     results.push({mode,frames:r.frames,x:r.x,y:r.y,draw:r.draw/r.frames,queue:r.queue/r.frames,
      gap50:percentile(r.gaps,.5),gap95:percentile(r.gaps,.95),
      groups:Object.fromEntries(Object.entries(r.rows).map(([key,z])=>[key,{calls:z.calls/r.frames,ms:z.ms/r.frames}]))});
    }
    await p.evaluate(()=>sceneryQA.reset('base'));console.log(JSON.stringify({width,height,place,results}));
   };
   await p.evaluate(()=>{window.depthFreeze=true;sceneryQA.placeAtWreck();});
   await delay(2500); // allow initial caches and sprite requests to settle before sampling
   assert.deepEqual(await p.evaluate(()=>sceneryQA.check()),{done:true,markers:0});
   await p.waitForFunction(()=>sceneryQA.approved(),undefined,{timeout:30000});
   const parity=await p.evaluate(()=>sceneryQA.stoneParity());assert.ok(parity.approved&&parity.culled>0&&parity.visible>0,JSON.stringify(parity));
   console.log(JSON.stringify({width,height,place:'isolated stone parity',...parity}));
   await measure(process.env.ESTABLISHED?'persisted day-155 fixture':'fresh canonical start',
    ['base','runestone','perch','stump','stoneSafe','base','stoneSafe','stump','perch','runestone','base']);
   if(process.env.OUT_DIR)await p.screenshot({path:path.join(process.env.OUT_DIR,'wreck-landmarks-'+width+'.jpg'),quality:70});
   assert.deepEqual(errs,[]);await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
