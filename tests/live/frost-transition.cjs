'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,fallback] of [[390,844,false],[1024,768,false],[390,844,true]].filter(([w,h,f])=>(!process.env.FROST_TRANSITION_WIDTH||w===+process.env.FROST_TRANSITION_WIDTH)&&(!process.env.FROST_TRANSITION_MODE||String(f)===process.env.FROST_TRANSITION_MODE))){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[],requests=[];p.setDefaultTimeout(90000);p.setDefaultNavigationTimeout(180000);
 await p.addInitScript(()=>{window.__frostBootRaw=localStorage.getItem('wandererV127PreviewSave');});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});p.on('request',r=>{if(/\/assets\/frosthold-snow-(mask|apron)-479\.png/.test(r.url()))requests.push(r.url());});
 if(fallback)await p.route('**/assets/frosthold-snow-*-479.png?*',r=>r.abort());
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));await r.fulfill({response,body:raw.replace(mark,`
 let firstVisible=null,steps=0,visualMutations=0;
 const visualState=()=>JSON.stringify([state.x,state.y,state.wood,state.stone,state.food,state.berries,state.story.stage]);
 const originalPaint=paintFrostholdExterior,originalStep=stepFrostholdSnowArt;
 paintFrostholdExterior=function(b,foreground=false){if(!foreground&&!firstVisible)firstVisible={ready:!!frostholdSnowArt,mode:frostholdSnowMode,x:state.x,y:state.y};return originalPaint(b,foreground);};
 stepFrostholdSnowArt=function(){if(!frostholdSnowArt)steps++;const before=visualState(),v=originalStep();if(visualState()!==before)visualMutations++;return v;};
 window.frostTransitionQA={
  ready:()=>frostholdArtReady(),
  plan(){
   const idx=biomePalette.findIndex(r=>r.id==='snow'),r=biomePalette[idx],cover=(x,y)=>terrainBlend(r,x,y,biomePosition(x,y),idx);
   let fixture=null;
   for(const x of [0,80,-80,160,-160,240,-240,320,-320,480,-480,640,-640,900,-900,1100,-1100]){
    for(let y=-950;y>=-2050;y-=25){if(cover(x,y)>.03&&cover(x,y)<.12){const from={x,y:y+50},to={x,y:y-400};if(fieldRouteStand(from.x,from.y)&&fieldRouteStand(to.x,to.y)&&fieldRouteLine(from,to)){fixture={from,to};break;}}}if(fixture)break;
   }
   if(!fixture)throw Error('No continuous dry snow crossing');
   return {...fixture,coverFrom:cover(fixture.from.x,fixture.from.y),coverTo:cover(fixture.to.x,fixture.to.y)};
  },
  setup(spot){close();stopFieldRoute();pageSuspended=true;controlledSibling='haigen';cameraDetached=false;chartSurvey=false;observedSibling=null;frostholdRoom=null;frostApproach=null;incaVisit=null;
   Object.assign(state,{x:spot.x,y:spot.y,daytime:180*20+60,autonomy:false,resting:false,health:100,energy:100,hunger:100,campClearingDone:true});
   Object.assign(incaActor,{x:1600,y:1900,ready:true,room:null,napping:false,resting:false,foodPause:120000,wait:120000});
   focusGameSiblingCamera(state);idleTime=0;pageSuspended=false;save();return this.read();},
  read(){const idx=biomePalette.findIndex(r=>r.id==='snow'),r=biomePalette[idx],x=state.x,y=state.y;return {x,y,cover:terrainBlend(r,x,y,biomePosition(x,y),idx),dry:fieldRouteStand(x,y),room:frostholdRoom?.id||null,marker:!state.story.oldStreamQuestRetired,ready:!!frostholdSnowArt,mode:frostholdSnowMode,maskState:frostholdSnowMasks.state,firstVisible,steps,visualMutations,stock:[state.wood,state.stone,state.food,state.berries],stage:state.story.stage};},
  route(){const a={x:state.x,y:state.y},target=frostholdWorld(frostholdRoadCentre(1360),1360);if(!fieldRouteStand(target.x,target.y))throw Error('Approach not dry');const path=awakeningRoute(target,8,a);if(!path.length||dist(path.at(-1),target)>8.01)throw Error('No physical route to approach');let last=a;for(const p of path){if(!fieldRouteLine(last,p))throw Error('Unsafe approach segment');last=p;}return {target,path};},
  compare(){if(!frostholdSnowArt)throw Error('Perimeter not ready');const t=performance.now(),it=bakeFrostholdSnowArt();let n=0,next;do{next=it.next();n++;}while(!next.done&&n<200);if(!next.done)throw Error('Original procedural proof did not complete');const original=next.value,a=original.getContext('2d').getImageData(0,0,original.width,original.height).data,b=frostholdSnowArt.getContext('2d').getImageData(0,0,original.width,original.height).data;let changed=0,peak=0,alpha=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d){changed++;peak=Math.max(peak,d);if(i%4===3)alpha++;}}return {pixels:a.length/4,changed,peak,alpha,originalSteps:n,ms:performance.now()-t};},
  save(){const current=this.read();pageSuspended=true;if(!writeGameSave(true))throw Error('Disposable save refused');return {current,raw:localStorage.getItem('wandererV127PreviewSave')};}
 };
 `+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostTransitionQA?.ready(),null,{timeout:120000});
 // Start from the ordinary camp boot, let the actual idle preload settle
 // before staging the start of the physical journey. No canvas bake far away.
 await p.waitForFunction(f=>frostTransitionQA.read().maskState===(f?'failed':'ready'),fallback,{timeout:120000});
 const idle=await p.evaluate(()=>frostTransitionQA.read());assert.equal(idle.ready,false);assert.equal(idle.steps,0);
 const plan=await p.evaluate(()=>frostTransitionQA.plan()),first=await p.evaluate(s=>frostTransitionQA.setup(s),plan.from);assert.ok(first.dry&&!first.marker&&!first.room);
 const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox(),center={x:box.x+box.width/2,y:box.y+box.height/2},trace=[];
 async function move(target){
  let start=await p.evaluate(()=>frostTransitionQA.read());if(Math.hypot(start.x-target.x,start.y-target.y)<=14)return;
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});try{
   for(let i=0;i<250;i++){const q=await p.evaluate(()=>frostTransitionQA.read());assert(q.dry&&!q.room&&!q.marker);trace.push(q);const dx=target.x-q.x,dy=target.y-q.y,d=Math.hypot(dx,dy);if(d<=14)break;const radius=Math.min(38,Math.max(8,d*.60));await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+radius*dx/d,y:center.y+radius*dy/d}]});await p.waitForTimeout(80);}
  }finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const q=await p.evaluate(()=>frostTransitionQA.read());assert.ok(Math.hypot(q.x-target.x,q.y-target.y)<=35,'Actual dry route did not reach its waypoint '+JSON.stringify({target,q}));
 }
 await move(plan.to);const tundra=await p.evaluate(()=>frostTransitionQA.read());assert.ok(first.y-tundra.y>350&&tundra.cover>first.cover);
 const route=await p.evaluate(()=>frostTransitionQA.route());for(const point of route.path)await move(point);
 const arrived=await p.evaluate(()=>frostTransitionQA.read());assert.ok(arrived.dry&&Math.hypot(arrived.x-route.target.x,arrived.y-route.target.y)<35);
 await p.waitForFunction(()=>frostTransitionQA.read().ready,null,{timeout:120000});const final=await p.evaluate(()=>frostTransitionQA.read());
 assert.equal(final.mode,fallback?'procedural':'precomputed');assert.equal(final.maskState,fallback?'failed':'ready');assert.ok(final.firstVisible,'Actual Frosthold exterior rendered');if(!fallback)assert.equal(final.firstVisible.ready,true,'Prewarm must complete before normal physical approach renders');
 const exact=await p.evaluate(()=>frostTransitionQA.compare());assert.equal(exact.changed,0);assert.equal(exact.alpha,0);assert.equal(exact.pixels,2148608);assert.ok(exact.originalSteps>30);
 assert.equal(requests.filter(x=>x.includes('mask-479.png')).length,1);assert.equal(requests.filter(x=>x.includes('apron-479.png')).length,1);
 assert.equal(final.stage,first.stage);assert.equal(final.visualMutations,0,'Visual preparation cannot change world state');
 // The autonomous camp may legitimately spend stock during a real journey.
 // Verify preparation itself is pure and preserve the actual saved snapshot.
 const saved=await p.evaluate(()=>frostTransitionQA.save()),savedData=JSON.parse(saved.raw);assert.deepEqual([savedData.wood,savedData.stone,savedData.food,savedData.berries],saved.current.stock);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostTransitionQA,null,{timeout:120000});const after=await p.evaluate(()=>frostTransitionQA.read()),bootRaw=await p.evaluate(()=>window.__frostBootRaw);const bootData=JSON.parse(bootRaw);assert.ok(bootData.lastSavedAt>=savedData.lastSavedAt&&bootData.haigenLastVisit>=savedData.haigenLastVisit);const withoutSaveTimes=raw=>{const q=JSON.parse(raw);delete q.lastSavedAt;delete q.haigenLastVisit;return q;};assert.deepEqual(withoutSaveTimes(bootRaw),withoutSaveTimes(saved.raw),'Exact progress reached reload; existing pagehide renews save and visit timestamps');assert.ok(Math.hypot(after.x-saved.current.x,after.y-saved.current.y)<4);assert.equal(after.stage,first.stage);assert.deepEqual(errors,[]);
 console.log('PASS actual Frosthold transition '+width+'x'+height+' '+(fallback?'procedural':'precomputed')+' '+JSON.stringify({idle,first,tundra,route,arrived,final,exact,saved:saved.current,savePreserved:true,after,traceSamples:trace.length,requests:requests.slice(0,2)}));await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
