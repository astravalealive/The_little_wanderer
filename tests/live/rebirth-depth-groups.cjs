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
  const blocked=qaMode===kind || qaMode==='unclassified'&&kind!=='known';
  if(blocked)return;
  const t=performance.now();try{drawIt();}finally{r.ms+=performance.now()-t;}
 }
 const qaOrigDraw=draw;
 draw=()=>{const t=performance.now();try{qaOrigDraw();}finally{qaDrawMs+=performance.now()-t;qaFrames++;}};
 const qaTags=new WeakMap();
 function qaTagged(k,fn){qaTags.set(fn,k);return fn;}
 function qaRange(q,group,fn){const i=q.length;fn();for(let j=i;j<q.length;j++){if(!qaTags.has(q[j].draw))qaTags.set(q[j].draw,group);}}
  window.sceneryQA={`+route+`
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
 fixtures:['drawHaigenLookout','drawFishRoast','drawLanding','drawRavenPerch','drawTravelCamp','drawTrollStump','drawAmyDiary','drawFoodStore','drawIronsideBanner','drawLifeConstruction(p,true)','drawCampDebris(d)','drawRabbitBurrow(p)','ruin(ruins.x,ruins.y)','structure(s)'],
 wildlife:['drawHen(h)','drawDuckNest(f)','drawDuckling(ch,faunaAtlasView)','drawDuck(d,faunaAtlasView)','drawBird(b,faunaAtlasView)','drawChickenNest','drawRooster','drawBeast(b)','drawWildAnimal(a)','drawWildRabbit(p)','drawCampRodent(p)','drawBlue()','drawFrog(f)','drawWoodlandCritter(o,faunaAtlasView)', "worldFaunaDraw('stag'",'if(c===rescuePassenger())'],
 people:['drawNico()','drawWanderer()','drawInca()','drawAmy()','drawIronside()','drawOutdoorElf(e,e===tradingElf)','drawTrollSprite(t.sprite','if(siblingAway(\'haigen\')||homeInside||trollStumpInside)return'],
};
for(const [kind,starts] of Object.entries(groups))for(const a of starts){
 const needle=wrapped.includes('draw:'+a)?'draw:'+a:wrapped.includes('draw:()=>'+a)?'draw:()=>'+a:'draw:()=>{'+a;
 // tag the object, not the callback; no extra closure in the frame.
 wrapped=replaceOne(wrapped,needle,'qaKind:'+JSON.stringify(kind)+','+needle);
}
for(const [kind,calls] of Object.entries({
 fixtures:['queueHeadSeat(drawables,zoom)','queueCampGuestSeats(drawables,zoom)','queueBrianLodge(drawables,zoom)','sacredGroveQueue(drawables)','artDrawables(drawables)','workshopDrawables(drawables)','drawSaltwickVillage(drawables)','drawSaltwickHamlet(drawables)','drawDunePassScenery(drawables,zoom)','drawNorthernWild(drawables,zoom)','drawIronsideTrailClue(zoom,drawables)','queueEmberArch(drawables)'],
 water:['queueSharedRafts(drawables,zoom)','drawDunesFerrySlips(drawables,zoom)','drawEmberCrossing(drawables)','queueRebirthInlet(zoom,drawables)'],
 people:['queueBrian(drawables,zoom)','queueEmberDwarves(drawables)','drawSaltwickCarrier(drawables)'],
 mixedGrand:['queueGrandparents(drawables)'],
}))for(const a of calls)wrapped=replaceOne(wrapped,a,'qaRange(drawables,'+JSON.stringify(kind)+',()=>'+a+')');
const instrumented=replaceOne(replaceOne(original.slice(0,start)+wrapped+original.slice(stop),queue,'{const t=performance.now();drawables.sort((a,b)=>a.y-b.y).forEach(o=>{let k=o.qaKind||qaTags.get(o.draw)||"other";if(["plant","prop","detail","structure"].includes(k))k="known";qaPlace(k,o.draw);});qaQueueMs+=performance.now()-t;}'),gate,hook+gate);
const delay=ms=>new Promise(r=>setTimeout(r,ms)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const percentile=(values,n)=>values.slice().sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(n*values.length))];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[844,390],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true});
   const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errs.push(e.text());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch();assert.equal(await response.text(),original);await r.fulfill({response,body:instrumented});});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.sceneryQA,undefined,{timeout:65000});
   const plan=await p.evaluate(()=>sceneryQA.route());
   const measure=async(place,order)=>{
    const results=[];
    for(const mode of order){
     const r=await p.evaluate(async mode=>{
      const q=window.sceneryQA;q.reset(mode);await new Promise(r=>setTimeout(r,480));q.reset(mode);
      const a=q.read(),gaps=await new Promise(resolve=>{let t0,prev;const values=[];
       function next(t){t0??=t;if(prev!==undefined)values.push(t-prev);prev=t;if(t-t0>=2500)resolve(values);else requestAnimationFrame(next);}requestAnimationFrame(next);
      });return {...q.read(),gaps,a:{x:a.x,y:a.y}};
     },mode);
     assert.ok(r.frames>=10&&Object.keys(r.rows).length>0,JSON.stringify(r));
     assert.ok(distance(r,r.a)<2,'player moved during idle window');
     results.push({mode,frames:r.frames,x:r.x,y:r.y,draw:r.draw/r.frames,queue:r.queue/r.frames,
      gap50:percentile(r.gaps,.5),gap95:percentile(r.gaps,.95),
      groups:Object.fromEntries(Object.entries(r.rows).map(([key,z])=>[key,{calls:z.calls/r.frames,ms:z.ms/r.frames}]))});
    }
    await p.evaluate(()=>sceneryQA.reset('base'));console.log(JSON.stringify({width,height,place,results}));
   };
   await measure('camp',['base','fixtures','water','people','wildlife','mixedGrand','other','unclassified','base','unclassified','other','mixedGrand','wildlife','people','water','fixtures','base']);
   if(process.env.OUT_DIR)await p.screenshot({path:path.join(process.env.OUT_DIR,'camp-'+width+'.jpg'),quality:70});
   const pad=await p.locator('#joy').boundingBox(),cdp=await p.context().newCDPSession(p);
   const cx=pad.x+pad.width/2,cy=pad.y+pad.height/2,rad=pad.width*.42;
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
   const read=()=>p.evaluate(()=>sceneryQA.read());
   const arrival=await read();assert.ok(distance(arrival,plan.start)<220,JSON.stringify({arrival,plan}));
   let previous=arrival,total=0;
   for(const point of plan.route){
    await touch('touchStart',cx,cy);let reached=false;
    try{
     for(let i=0;i<170;i++){
      const a=await read(),d=distance(a,point);total+=distance(previous,a);previous=a;
      if(d<18){reached=true;break;}
      const gain=Math.min(.94,Math.max(.32,d/48));
      await touch('touchMove',cx+rad*gain*(point.x-a.x)/d,cy+rad*gain*(point.y-a.y)/d);await delay(35);
     }
    }finally{await touch('touchEnd');}
    assert.ok(reached,JSON.stringify({point,previous,plan})); 
   }
   assert.ok(total>400);console.log(JSON.stringify({width,height,place:'touch route',total,legs:plan.route.length}));
   await measure('wreck approach',['base','fixtures','people','wildlife','unclassified','base']);
   if(process.env.OUT_DIR)await p.screenshot({path:path.join(process.env.OUT_DIR,'wreck-'+width+'.jpg'),quality:70});
   assert.deepEqual(errs,[]);await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
