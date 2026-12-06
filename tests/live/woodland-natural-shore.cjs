'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['phone',390,844],['tablet',1024,768]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const rs=await r.fetch(),src=await rs.text(),mark=' window.__v127Bridge={';assert.ok(src.includes(mark));
    await r.fulfill({response:rs,body:src.replace(mark,`
     function stageLake(x,y,dir){
      Object.assign(state,{x,y,resting:false,autonomy:false,clothingLevel:3,energy:100,health:100,hunger:100,daytime:76});
      playerMotion.dir=dir;playerMotion.moving=false;
      cam.x=x;cam.y=y;cameraDetached=true;cameraLastPanAt=performance.now();look.x=0;look.y=0;
     }
     window.lakePolishQA={
      shore(a,t){
       const focus=lakeEdgePoint(a,1.0),land=lakeEdgePoint(a,1.08);
       stageLake(land.x,land.y,'left');state.daytime=t;
       cam.x=focus.x;cam.y=focus.y;
       return {a,t,focus,angle:t>=100?'night':'day',zoom:worldZoom(),bounds:[W,H],profile:[.97,.99,1,1.02,1.05].map(r=>{
        const p=lakeEdgePoint(a,r);return {p,water:fishableWaterAt(p.x,p.y),nav:walkingLakeLevel(p.x,p.y),solid:blockedBySolid(p.x,p.y)};
       })};
      },
      stats(){
       const a=lakeBankArt;
       if(!a)return null;
       const dry=a.widths.map(x=>x[0]),wet=a.widths.map(x=>x[1]),frogIds=frogs.map(f=>f.id);
       return {rim:a.rim.length,dry:[Math.min(...dry),Math.max(...dry)],wet:[Math.min(...wet),Math.max(...wet)],
        details:a.seeds.length,frogs:frogIds,paths:a.bank.every(x=>x instanceof Path2D)&&a.shallows.every(x=>x instanceof Path2D)};
      }
     };
    `+mark)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.lakePolishQA?.stats(),null,{timeout:75000});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   const snap=async name=>{if(process.env.LAKE_ACTION_OUT){fs.mkdirSync(process.env.LAKE_ACTION_OUT,{recursive:true});await p.screenshot({path:process.env.LAKE_ACTION_OUT+'/'+profile+'-'+name+'.png'});}};
   for(const [loc,a] of [['east',.06],['north',-1.4],['west',3.2]]){
    for(const [clock,t] of [['day',75],['night',146]]){
     const sample=await p.evaluate(([a,t])=>lakePolishQA.shore(a,t),[a,t]);
     await p.waitForFunction(()=>lakePolishQA.stats());
     const bank=await p.evaluate(()=>lakePolishQA.stats());
     assert.equal(bank.rim,192);
     assert.ok(bank.paths&&bank.details>40&&bank.details<=768&&bank.dry[0]>12&&bank.dry[1]<43&&bank.wet[1]<29);
     assert.equal(bank.frogs.length,new Set(bank.frogs).size);assert.ok(bank.frogs.length>=22);
     assert.deepEqual(sample.profile.map(x=>x.water),['lake','lake',null,null,null]);
     assert.equal(sample.profile.some(x=>x.solid),false);
     assert.ok(sample.profile[0].nav<1&&sample.profile[4].nav>1);
     await p.waitForTimeout(300);await snap(loc+'-'+clock);
     console.log([profile,loc,clock,'bank art only; identical critical water, land and navigation'].join(' '));
    }
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
