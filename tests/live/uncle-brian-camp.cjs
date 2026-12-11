'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(body.split(mark).length,2);
   await r.fulfill({response,body:body.replace(mark,`
    let restoredBrianAtBoot=state.uncleBrian?{...state.uncleBrian}:null;
    window.brianQA={
     watchCamp(){
      // A fresh profile can show the wreck instead of camp. Move only the
      // camera, just as a map visit would; both characters and saves stay put.
      const target=brianActor.ready?brianActor:cottage;
      cam.x=target.x;cam.y=target.y;look.x=0;look.y=0;
      cameraDetached=true;cameraLastPanAt=performance.now();
     },
     get(){const a=brianActor;
      return {x:a.x,y:a.y,dir:a.dir,moving:a.moving,steps:a.steps,ready:a.ready,clear:brianStand(a.x,a.y),
       atlas:brianAtlas?.naturalHeight||0,held:restoredBrianAtBoot,saved:state.uncleBrian};
     },
     poses(){
      const a=brianActor,restore={moving:a.moving,steps:a.steps,dir:a.dir},oldCam={...cam},original=rebirthDrawApparel,draws=[];
      try{
       cam.x=a.x;cam.y=a.y;
       // Track the canonical atlas selection before Rebirth makes a cached
       // colour-graded canvas. Still let the real renderer draw each sample.
       rebirthDrawApparel=function(sprite,sx,sy,sw,sh,x,y,w,h,...rest){
        if(sprite===brianAtlas)draws.push([sx,sy,sw,sh,x,y,w,h]);
        return original(sprite,sx,sy,sw,sh,x,y,w,h,...rest);
       };
       for(const dir of brianDirs){
        a.dir=dir;
        for(const [moving,steps] of [[false,30],[true,0],[true,16],[true,32],[true,48],[true,64]]){
         Object.assign(a,{moving,steps});const layer=[];queueBrian(layer,1);layer.forEach(v=>v.draw());
        }
       }
       return draws;
      }finally{rebirthDrawApparel=original;Object.assign(a,restore);Object.assign(cam,oldCam);}
     },
     pixelGait(){
      const sheet=document.createElement('canvas');sheet.width=704;sheet.height=1040;
      const pixels=sheet.getContext('2d',{willReadFrequently:true});pixels.drawImage(brianAtlas,0,0);
      return Array.from({length:4},(_,col)=>{
       const cell=row=>pixels.getImageData(col*176,row*208,176,208).data;
       const idle=cell(0),bounds=[];let previous=idle;
       for(let row=0;row<5;row++){
        const frame=cell(row);let upperDrift=0,legDifferences=0,top=208,sole=-1;
        for(let i=0;i<frame.length;i+=4){
         const y=Math.floor(i/(4*176)),alpha=frame[i+3],other=row>0?previous[i+3]:0;
         if(alpha){top=Math.min(top,y);sole=Math.max(sole,y);}
         if(y<117){if(frame[i]!==idle[i]||frame[i+1]!==idle[i+1]||frame[i+2]!==idle[i+2]||alpha!==idle[i+3])upperDrift++;}
         if(row>0&&y>=137&&alpha!==other)legDifferences++;
        }
        bounds.push({top,sole,upperDrift,legDifferences});previous=frame;
       }
       return bounds;
      });
     },
     run(){let walk=0,stops=0,prior={...brianActor};const dirs=new Set();
      for(let i=0;i<1000;i++){
       tickBrian(50);const a=brianActor,move=dist(a,prior);
       if(move>4.26||!brianStand(a.x,a.y))throw Error('Brian left the dry route or jumped');
       if(move>.1){walk+=move;dirs.add(a.dir);}else if(prior.moving&&!a.moving)stops++;
       prior={...a};
      }
      pageSuspended=true;save();return {walk,stops,dirs:[...dirs],saved:{...state.uncleBrian}};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=async()=>{
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.brianQA,null,{timeout:65000});
   await page.evaluate(()=>brianQA.watchCamp());
   await page.waitForFunction(()=>brianQA.get().ready,null,{timeout:15000});
   await page.evaluate(()=>brianQA.watchCamp());
   await page.waitForFunction(()=>brianQA.get().atlas===1040,null,{timeout:15000});
  };
  await ready();
  await page.waitForFunction(()=>brianQA.get().steps>6&&brianQA.get().moving,null,{timeout:26000});
  const view=await page.evaluate(()=>brianQA.get());assert.ok(view.clear&&view.ready);
  const frames=await page.evaluate(()=>brianQA.poses());
  assert.equal(frames.length,24);
  for(let dir=0;dir<4;dir++){
   const group=frames.slice(dir*6,dir*6+6);
   assert.deepEqual(group.map(f=>f[1]/208),[0,1,2,3,4,1]);
   assert.ok(group.every(f=>f[0]===dir*176&&f[2]===176&&f[3]===208&&f[4]===frames[0][4]&&f[5]===frames[0][5]&&f[6]===176&&f[7]===208),'All gait frames use one boot anchor and adult scale');
  }
  const drift=await page.evaluate(()=>brianQA.pixelGait());
  for(const facing of drift){
   assert.equal(facing.length,5);
   for(const row of facing)assert.deepEqual([row.top,row.sole,row.upperDrift],[8,197,0],
    'Brian keeps the exact approved face, shoulder span, and upper body; canvas size alone is not enough');
   assert.ok(facing.slice(1).every(row=>row.legDifferences>150),
    'Each walk frame moves the boots and legs below the unchanged tunic');
  }
  if(process.env.BRIAN_QA_OUT)await page.screenshot({path:process.env.BRIAN_QA_OUT+'/'+width+'.png'});
  const driven=await page.evaluate(()=>brianQA.run());
  assert.ok(driven.walk>310&&driven.dirs.length>=3,JSON.stringify(driven));
  const disk=await page.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')).uncleBrian);
  assert.deepEqual(disk,driven.saved);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await page.evaluate(()=>brianQA.get().held),disk);
  const reloaded=await page.evaluate(()=>brianQA.get());
  await page.waitForFunction(start=>{const a=brianQA.get();return a.clear&&a.moving&&Math.hypot(a.x-start.x,a.y-start.y)>4;},reloaded,{timeout:26000});
  assert.deepEqual(errors,[]);
  console.log('PASS Brian actually walks through camp, alternates directions, stays on safe ground, and reloads one identity',width,height,driven);
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
