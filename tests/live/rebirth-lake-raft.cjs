'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.ok(s.includes(m));
   const injected=s.replace('function character(x,y,type,actor,deepWater=false){','function character(x,y,type,actor,deepWater=false){if(type===\'boy\'&&state.raftAfloat)window.raftWalks=(window.raftWalks||0)+1;');
   await r.fulfill({response,body:injected.replace(m,`
    window.raftRowQA={
     stage(){
      const r=raftEnds();if(!r.ready)throw Error('Raft mooring missing');
      Object.assign(state,{x:r.a.x+32,y:r.a.y,raftBuilt:true,raftBerth:'shore',raftDock:null,raftAfloat:false,autonomy:false,resting:false,daytime:63});
      cam.x=state.x;cam.y=state.y;save();return this.read();
     },
     read(){const r=raftEnds();return {x:state.x,y:state.y,afloat:state.raftAfloat,
      dock:r.a,berth:state.raftBerth,depth:lakeLevel(state.x,state.y),walks:window.raftWalks||0,
      pose:window.__haigenRaftPose,look:window.__haigenSpriteProbe,skiff:state.skiffAtSea};},
     save(){save();}
    };
   `+m)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.raftRowQA,null,{timeout:60000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const read=()=>page.evaluate(()=>raftRowQA.read());
  const start=await page.evaluate(()=>raftRowQA.stage());
  const box=await page.locator('#joy').boundingBox(),j={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.44};
  const cdp=await page.context().newCDPSession(page);
  const move=async (x,y)=>cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:j.x+x*j.r,y:j.y+y*j.r,id:1}]});
  const down=async ()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:j.x,y:j.y,id:1}]});
  const up=async ()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const snap=async tag=>{if(process.env.RAFT_ROW_OUT){
   fs.mkdirSync(process.env.RAFT_ROW_OUT,{recursive:true});
   await page.screenshot({path:process.env.RAFT_ROW_OUT+'/'+width+'-'+tag+'.png'});
  }};
  const proof=p=>{assert.ok(p.afloat&&p.pose?.seated&&p.pose?.art&&!p.skiff,JSON.stringify(p));assert.equal(p.pose.angle,0);assert.equal(p.walks,0);assert.ok(Math.abs(p.pose.bob)<1.3);};
  await down();await move(-1,0);
  await page.waitForFunction(dock=>{const p=raftRowQA.read();return p.afloat&&p.pose?.art&&p.x<dock-185&&p.pose.dip>.6;},start.dock.x,{timeout:14000});
  const first=await read();proof(first);assert.equal(first.pose.side,-1);assert.ok(first.pose.tip.x<-41);
  await snap('pull-west');
  const phases=await page.evaluate(()=>new Promise(resolve=>{
   const poses=[],begin=performance.now();function sample(now){const t=raftRowQA.read();poses.push([t.x,t.y,t.pose?.phase,t.pose?.tip.x,t.pose?.tip.y,t.pose?.dip,t.pose?.angle,t.walks]);
    if(now-begin>1100)resolve(poses);else requestAnimationFrame(sample);}
   requestAnimationFrame(sample);
  }));
  assert.ok(phases.every(p=>p[6]===0&&p[7]===0));
  assert.ok(new Set(phases.map(p=>Math.round((p[2]||0)*12))).size>6);
  assert.ok(Math.max(...phases.map(p=>p[4]))-Math.min(...phases.map(p=>p[4]))>12);
  assert.ok(Math.max(...phases.map(p=>p[5]))>.6);
  await up();await page.waitForFunction(()=>{const p=raftRowQA.read();return p.pose&&!p.pose.rowing&&p.pose.dip<.08;});
  const idle=await read();proof(idle);await snap('seated-idle');
  const turns=[{dx:0,dy:1,side:-1,name:'south'},{dx:1,dy:0,side:1,name:'east'},{dx:0,dy:-1,side:1,name:'north'},{dx:-1,dy:0,side:-1,name:'west'}];
  await down();
  for(const turn of turns){
   const before=await read();await move(turn.dx,turn.dy);
   await page.waitForFunction(({before,turn})=>{const p=raftRowQA.read();return p.afloat&&p.pose?.side===turn.side&&((p.x-before.x)*turn.dx+(p.y-before.y)*turn.dy)>42;},{before,turn},{timeout:7000});
   const got=await read();proof(got);assert.ok(got.pose.rowing);
   if(turn.name==='east')await snap('pull-east');
  }
  await up();
  assert.ok((await read()).depth<1);
  // An ordinary bank exit restores the walking renderer, then we board
  // again to check interrupted-sail reload on a genuine moving save.
  await down();await move(1,0);
  try{await page.waitForFunction(()=>{const p=raftRowQA.read();return !p.afloat&&p.depth>1.02&&p.pose===null&&!!p.look;},null,{timeout:18000});}
  finally{await up();}
  assert.equal((await read()).berth,'shore');
  await down();await move(-1,0);
  try{await page.waitForFunction(()=>{const p=raftRowQA.read();return p.afloat&&p.pose?.art&&p.depth<.97;},null,{timeout:10000});}
  finally{await up();}
  await page.evaluate(()=>raftRowQA.save());
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const recovered=await read();assert.ok(!recovered.afloat&&recovered.depth>1.02&&recovered.berth==='shore',JSON.stringify(recovered));
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+' touch walk-on, real four-way steering, seated idle, phased paddle with fixed hull, no walking render aboard, normal landing and dry-berth reload');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
