'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const game=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(game.hostname,'127.0.0.1','Use a disposable local origin');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{await Promise.all([[390,844],[1024,768]].map(async([width,height])=>{
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),m=' window.__v127Bridge={';assert.ok(src.includes(m));
   await r.fulfill({response,body:src.replace(m,`
    const osPaint={pose:{},splash:0,fish:0,notWet:0};
    const osSprite=drawOspreySprite,osSplash=drawOspreyStrike,osCarry=drawOspreyCatch;
    drawOspreySprite=(pose,...args)=>{
     const ok=osSprite(pose,...args);
     if(ok)osPaint.pose[pose]=(osPaint.pose[pose]||0)+1;
     return ok;
    };
    drawOspreyStrike=(h,a)=>{osPaint.splash++;if(!ospreyWet(h.x,h.y))osPaint.notWet++;osSplash(h,a);};
    drawOspreyCatch=(...a)=>{osPaint.fish++;osCarry(...a);};
    window.osQA={
     start(){
      const pts=[];
      for(let a=0;a<Math.PI*2;a+=.2)for(const r of [180,220,270,330]){
       const x=lakeIsland.x+Math.cos(a)*r,y=lakeIsland.y+Math.sin(a)*r;
       if(ospreyWet(x,y)&&lakeLevel(x,y)<.86)pts.push({x,y});
      }
      if(!pts.length)throw new Error('No valid lake test point');
      const point=pts.find(p=>p.y>lakeIsland.y+100)||pts[0];
      state.x=lakeIsland.x;state.y=lakeIsland.y;state.autonomy=false;state.daytime=69;
      focusGameSiblingCamera(state);
      for(const school of draw.lakeFishSchools)for(const f of school.fish)Object.assign(f,{x:point.x,y:point.y,cruise:0,nextSwim:time+22000});
      draw.lakeFishLastTime=time;
      state.ospreyFamily.nextHunt=state.ospreyFamily.age;ospreyHunt=null;
      return this.read();
     },
     read(){
      const h=ospreyHunt;
      return {ready:ospreyArt.complete&&ospreyArt.naturalWidth>0&&!!state.ospreyFamily,
       stock:draw.lakeFishSchools?lakeWildlifeAPI.totalFish(draw.lakeFishSchools):0,catches:state.ospreyFamily?.catches,
       ledger:state.fishLifecycle?.ospreyFish,paint:osPaint,aim:h?[h.x,h.y]:null,active:!!h,struck:!!h?.struck};
     }
    };
   `+m)});
  });
  await p.goto(game.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.osQA?.read().ready&&window.osQA.read().stock>60,null,{timeout:60000});
  const initial=await p.evaluate(()=>osQA.start());
  const read=()=>p.evaluate(()=>osQA.read());
  await p.waitForFunction(()=>osQA.read().active&&!osQA.read().struck);
  assert.equal((await read()).ledger,initial.ledger,'No fish debit during approach');
  await p.waitForFunction(()=>osQA.read().paint.pose[3]>0,null,{timeout:15000});
  if(process.env.OSPREY_SCREENS){fs.mkdirSync(process.env.OSPREY_SCREENS,{recursive:true});await p.screenshot({path:process.env.OSPREY_SCREENS+'/dive-'+width+'.png'});}
  await p.waitForFunction(n=>osQA.read().ledger===n+1,initial.ledger,{timeout:15000});
  const struck=await read();assert.equal(struck.catches,initial.catches+1);assert.equal(struck.stock,initial.stock-1);assert.ok(struck.struck);
  await p.waitForFunction(()=>osQA.read().paint.fish>2&&osQA.read().paint.splash>2);
  if(process.env.OSPREY_SCREENS)await p.screenshot({path:process.env.OSPREY_SCREENS+'/catch-'+width+'.png'});
  await p.waitForFunction(()=>!osQA.read().active,null,{timeout:18000});
  const done=await read();assert.equal(done.ledger,initial.ledger+1);assert.equal(done.stock,initial.stock-1);
  assert.equal(done.paint.notWet,0);for(const pose of [0,1,2,3])assert.ok(done.paint.pose[pose]>0,'authored pose '+pose+' is visible');
  assert.deepEqual(errors,[]);console.log('PASS Great Lake osprey',JSON.stringify({width,height,paint:done.paint,stockBefore:initial.stock,stockAfter:done.stock}));await p.close();
 }));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
