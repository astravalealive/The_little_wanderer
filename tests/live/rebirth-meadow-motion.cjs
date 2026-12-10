'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8934/haigen.html');
assert.equal(base.hostname,'127.0.0.1');
const shots=process.env.REBIRTH_QA_OUT;
if(shots)fs.mkdirSync(shots,{recursive:true});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,mode] of [[390,844,'wind'],[844,390,'wind'],[1024,768,'wind'],[844,390,'reduce'],[844,390,'classic']]){
 const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:mode==='reduce'?'reduce':'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',x=>{if(x.type()==='error'&&x.text().includes('Haigen world rendering error'))errors.push(x.text());});
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
 await r.fulfill({response,body:s.replace(mark,`
 let meadowTarget;const costs=[];
 const oldStep=rebirthMeadowStep,oldPaint=drawRebirthMeadow;
 rebirthMeadowStep=function(...args){const t=performance.now(),v=oldStep(...args);if(v){costs.push(performance.now()-t);if(costs.length>500)costs.shift();}return v;};
 drawRebirthMeadow=function(...args){const t=performance.now();oldPaint(...args);if(costs.length)costs[costs.length-1]+=performance.now()-t;};
 window.meadowQA={
 valid(){if(!paintedTrailsReady)return false;const c=document.createElement('canvas');c.width=c.height=2600;const k=c.getContext('2d');k.drawImage(paintedTrails,0,0);const data=k.getImageData(0,0,2600,2600).data;return rebirthMeadowRoots.every(([x,y])=>drySceneryGround(x,y,5)&&autoStand(x,y)&&roadDistance(x,y)>=25&&data[(Math.floor(y/3)*2600+Math.floor(x/3))*4+3]<58);},
 costs:()=>costs.slice(),
 stage(){
  let from,goal;
  route:for(const t of rebirthMeadowRoots)for(const angle of [0,Math.PI,.75,2.25,1.5,4.71]){
   if(t[2]<23||t[1]<1170||t[1]>1420)continue;
   const dx=Math.cos(angle),dy=Math.sin(angle);
   if(!Array.from({length:24},(_,i)=>({x:t[0]+dx*(73-i*6),y:t[1]+dy*(73-i*6)})).every(p=>autoStand(p.x,p.y)))continue;
   meadowTarget=t;
   from={x:t[0]+dx*72,y:t[1]+dy*72};goal={x:t[0]-dx*63,y:t[1]-dy*63};break route;
  }
  if(!from)throw Error('Could not find dry route through a taller tuft');
  Object.assign(state,{...from,autonomy:false,resting:false,daytime:48});focusGameSiblingCamera(state);
  return {from,goal,target:{x:meadowTarget[0],y:meadowTarget[1]}};
 },
 sample(){
   const t=meadowTarget&&rebirthMeadowTufts?.find(p=>p.x===meadowTarget[0]&&p.y===meadowTarget[1]);
   return {x:state.x,y:state.y,actorDry:autoStand(state.x,state.y),count:rebirthMeadowTufts?.length||0,
    motion:t?[t.wind,t.pressure,t.splay,t.front,t.visible]:null};
 }
 };
 `+mark)});});
 const u=new URL(base);u.searchParams.set('rebirth',mode==='classic'?'classic':'woodland');
 await page.goto(u.href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady&&window.meadowQA,undefined,{timeout:65000});
 assert.ok(await page.evaluate(()=>meadowQA.valid()),'roots clear original terrain and road');
 const plan=await page.evaluate(()=>meadowQA.stage());
 const sample=()=>page.evaluate(()=>meadowQA.sample());
 if(mode!=='classic')await page.waitForFunction(()=>meadowQA.sample().motion?.[4],undefined,{timeout:12000});
 const before=await sample();await page.waitForTimeout(550);const idle=await sample();
 if(mode==='classic'){assert.equal(idle.count,0,'Classic never instantiates meadow');await page.close();console.log('PASS Classic unchanged by meadow');continue;}
 assert.ok(idle.count>=110&&idle.count<=120);assert.equal(idle.motion[1],0);
 if(mode==='reduce')assert.equal(idle.motion[0],0);
 else {
  // A sine wave can revisit the starting value at one fixed wall-clock
  // offset. Keep the same displacement gate and sample across live frames.
  await page.waitForFunction(initial=>{
   const s=meadowQA.sample();
   return s.motion?.[4]&&Math.abs(s.motion[0]-initial)>.025;
  },before.motion[0],{timeout:3200}).catch(()=>assert.fail('spatial breeze moves idle tufts'));
 }
 const joy=await page.locator('#joy').boundingBox(),j={x:joy.x+joy.width/2,y:joy.y+joy.height/2,r:joy.width*.37};
 const cdp=await page.context().newCDPSession(page),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
 await touch('touchStart',j.x,j.y);
 let maximum=0,near=false,arrived=false;
 try{for(let i=0;i<100;i++){
  const s=await sample();assert.ok(s.actorDry);
  maximum=Math.max(maximum,s.motion?.[1]||0);
  near ||= dist(s,plan.target)<=30;
  const distance=dist(s,plan.goal);
  if(distance<17){arrived=true;break;}
  await touch('touchMove',j.x+j.r*(plan.goal.x-s.x)/distance,j.y+j.r*(plan.goal.y-s.y)/distance);
  await page.waitForTimeout(35);
 }}finally{await touch('touchEnd');}
 assert.ok(near&&arrived,'actual controller walk passes through turf and exits');
 if(mode==='reduce')assert.equal(maximum,0);else assert.ok(maximum>.12,'player displacement registered');
 await page.waitForTimeout(750);const after=await sample();
 assert.ok(after.actorDry&&dist(plan.from,after)>105);
 assert.ok(mode==='reduce'||after.motion[1]<maximum*.45,'grass recovers after the actor leaves');
 if(shots)await page.screenshot({path:path.join(shots,width+'x'+height+'-'+mode+'.png')});
 const samples=(await page.evaluate(()=>meadowQA.costs().filter(Number.isFinite))).sort((a,b)=>a-b);const p95=samples[Math.floor(samples.length*.95)];
 assert.ok(samples.length>10);assert.deepEqual(errors,[]);await page.close();console.log('PASS dry rooted tufts, wind, touch traversal and recovery',width,height,mode,JSON.stringify({tufts:idle.count,maxPressure:Number(maximum.toFixed(3)),distance:Math.round(dist(plan.from,after)),p95GrassJsMs:Number(p95.toFixed(2))}));
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
