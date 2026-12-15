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
  const blocked=qaMode==='all'&&kind!=='people'||qaMode==='people'&&kind==='people'||qaMode==='plants'&&(kind==='plant'||kind==='detail')||qaMode==='structures'&&(kind==='structure'||kind==='prop');
  if(blocked)return;
  const t=performance.now();try{drawIt();}finally{r.ms+=performance.now()-t;}
 }
 const qaOrigDraw=draw;
 draw=()=>{const t=performance.now();try{qaOrigDraw();}finally{qaDrawMs+=performance.now()-t;qaFrames++;}};
 function qaPerson(fn){return function(...args){return qaPlace('people',()=>fn.apply(this,args));};}
 drawInca=qaPerson(drawInca);drawAmy=qaPerson(drawAmy);drawGrand=qaPerson(drawGrand);
 window.sceneryQA={`+route+`
  reset(mode){qaMode=mode;qaDrawMs=qaQueueMs=qaFrames=0;qaRows={};state.autonomy=false;idleTime=0;},
  read(){return {frames:qaFrames,draw:qaDrawMs,queue:qaQueueMs,rows:qaRows,x:state.x,y:state.y};}
 };
`;
function replaceOne(str,a,b){assert.equal(str.split(a).length,2,a);return str.replace(a,b);}
let wrapped=replaceOne(source,'draw:()=>drawSceneryNearHaigen(o)','draw:()=>qaPlace(o.type===\'tree\'||o.type===\'bush\'||o.type===\'brush\'?\'plant\':\'prop\',()=>drawSceneryNearHaigen(o))');
wrapped=replaceOne(wrapped,'draw:()=>drawWoodlandDetail(o)','draw:()=>qaPlace(\'detail\',()=>drawWoodlandDetail(o))');
for(const call of ['drawHomesteadPlotForeground(p)','worldEditorSprite(o)','drawHamletScenery(o)','drawRegrowingSapling(o)']){
 wrapped=replaceOne(wrapped,'draw:()=>'+call,"draw:()=>qaPlace('"+(call.startsWith('drawRegrowing')?'plant':'structure')+"',()=>"+call+")");
}
wrapped=replaceOne(wrapped,'draw:drawCampHome','draw:()=>qaPlace(\'structure\',drawCampHome)');
const instrumented=replaceOne(replaceOne(original.slice(0,start)+wrapped+original.slice(stop),queue,'{const t=performance.now();if(qaMode==="depth"){qaRows.depthOff={calls:drawables.length,ms:0};}else{'+queue+'}qaQueueMs+=performance.now()-t;}'),gate,hook+gate);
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
   if(process.env.DEPTH_CONTROL){
    await measure('camp depth control',['base','people','depth','base','depth','people','base','depth']);await p.close();continue;
   }
   await measure('camp',['base','plants','structures','all','all','structures','plants','base']);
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
   await measure('wreck approach',['base','all','all','base']);
   if(process.env.OUT_DIR)await p.screenshot({path:path.join(process.env.OUT_DIR,'wreck-'+width+'.jpg'),quality:70});
   assert.deepEqual(errs,[]);await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
