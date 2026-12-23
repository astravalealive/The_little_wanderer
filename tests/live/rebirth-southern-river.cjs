/* Original southern river; disposable localhost browser, never a player save. */
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const gameURL=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(gameURL.hostname,'127.0.0.1');gameURL.searchParams.set('coords','1');
const src=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8'),marker='requestAnimationFrame(frame);/* Clean Slate';
const hooks=`window.__riverMigration=southernRiverStatus;
window.__riverWalk={
 stage(who,i,off=false){
  releaseMovement();state.autonomy=false;state.resting=false;state.health=100;state.energy=100;state.hunger=100;state.daytime=42;close();
  const b=southernRiver.bridges[i],q=off?southernRiver.centreAt(b.y+160):b;
  const a=who==='inca'?incaActor:state;
  const p={x:q.x-q.ux*((off?q.w+30:b.half)+13),y:q.y-q.uy*((off?q.w+30:b.half)+13)};
  Object.assign(a,p,{ready:true,room:null,resting:false,nightRest:false,napping:false,route:null});controlledSibling=who;autoResetNav();
  if(who==='inca'){incaMindRestored=true;incaMind().position={...p,room:null};Object.assign(incaMind().needs,{energy:100,hunger:100,health:100});}
  focusGameSiblingCamera(a);pageSuspended=false;return {b:q,p};
 },
 read(who,q){const a=who==='inca'?incaActor:state;return {x:a.x,y:a.y,along:(a.x-q.x)*q.ux+(a.y-q.y)*q.uy,across:-(a.x-q.x)*q.uy+(a.y-q.y)*q.ux,wet:southernRiver.depth(a.x,a.y),deck:southernRiver.onBridge(a.x,a.y)};},
 view(y){const q=southernRiver.centreAt(y);pageSuspended=true;setCameraZoom(.65);cam.x=q.x;cam.y=q.y;cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();draw();},
 map(){pageSuspended=true;showMap();}
};`;
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [i,who,width,height] of [[0,'haigen',390,844],[1,'inca',1024,768]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',r=>r.fulfill({body:src.replace(marker,hooks+'\n'+marker),contentType:'application/javascript'}));
 await p.goto(gameURL.href,{waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__riverWalk,undefined,{timeout:85000});await p.locator('#woodlandOpening').waitFor({state:'hidden',timeout:60000});
 assert(await p.evaluate(()=>window.__riverMigration.ok));
 const joy=await p.locator('#joy').boundingBox(),cx=joy.x+joy.width/2,cy=joy.y+joy.height/2,cdp=await p.context().newCDPSession(p);
 const input=async (type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 for(const off of [false,true]){
 const s=await p.evaluate(([who,i,off])=>window.__riverWalk.stage(who,i,off),[who,i,off]);
 const d=s.b;await input('touchStart',[{x:cx,y:cy}]);await input('touchMove',[{x:cx+44*d.ux,y:cy+44*d.uy}]);
 let last=null,trace=[],start=Date.now();
 while(Date.now()-start<12000){
  await p.waitForTimeout(110);
  last=await p.evaluate(([who,d])=>window.__riverWalk.read(who,d),[who,d]);trace.push(last);
  if(!off&&last.along>d.half+4)break;
  if(off&&trace.length>24&&Math.abs(last.along-trace.at(-20).along)<.1)break;
 }
 await input('touchEnd',[]);console.log(who,off?'off-deck':'crossing',JSON.stringify({initial:s.p,last,samples:trace.length,minWet:Math.min(...trace.map(p=>p.wet)),onDeck:trace.filter(p=>p.deck).length}));
 if(off){assert(last.along<0);assert(trace.every(p=>p.wet>=-5.1||p.deck));}
 else {assert(last.along>d.half+4);assert(trace.some(p=>p.deck&&p.wet<0));assert(trace.every(p=>p.wet>=-5.1||p.deck));}
 }
 if(process.env.RIVER_QA_OUT)for(const y of (i===0?[2024,3550]:[6010,8223])){await p.evaluate(y=>window.__riverWalk.view(y),y);await p.waitForTimeout(700);await p.evaluate(y=>window.__riverWalk.view(y),y);await p.screenshot({path:require('node:path').join(process.env.RIVER_QA_OUT,'river-revised-'+y+'.png')});}
 await p.evaluate(()=>window.__riverWalk.map());if(process.env.RIVER_QA_OUT)await p.screenshot({path:require('node:path').join(process.env.RIVER_QA_OUT,'river-chart-'+width+'.png')});assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
