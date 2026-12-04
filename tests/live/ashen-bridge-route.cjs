'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use an isolated game origin');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),js=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(js.includes(mark));
   await r.fulfill({response,body:js.replace(mark,`
   window.ashenQA={
    scene(x,y){
     state.autonomy=false;state.resting=false;state.daytime=48;state.weather.rain=0;
     state.x=easternRiverWalkBlocked(x,y)?easternRiverX(y)-easternRiverWidth(y)-55:x;state.y=y;cam.x=x;cam.y=y;cameraLastPanAt=performance.now();cameraDetached=true;
    },
    audit(){
     
     const routes=ashenBridgeRoutes.map((route,k)=>{
      const blocks=[],wet=[],paintGaps=[];
      for(let i=1;i<route.length;i++){
       const a=route[i-1],b=route[i],n=Math.ceil(dist(a,b)/7);
       for(let j=0;j<=n;j++){
        const x=a.x+(b.x-a.x)*j/n,y=a.y+(b.y-a.y)*j/n;
        if(!autoStand(x,y))blocks.push([Math.round(x),Math.round(y)]);
        if(k!==2&&(easternRiverDepth(x,y)<0||emberLavaAt(x,y)||islandDepth(x,y)<15))wet.push([x,y]);
        const segs=ashenTrailSegments.get(Math.floor(x/saltwickTileSize)+','+Math.floor(y/saltwickTileSize));
        if(k!==2&&!ashenTrailPixel(x,y,segs))paintGaps.push([x,y]);
       }
      }
      return {blocks,wet,paintGaps};
     });
     const q=document.createElement('canvas');
     q.width=q.height=1;
     const source=q.getContext('2d');
     const oldRoad={x:4520,y:1272};
     source.drawImage(paintedTrails,Math.floor(oldRoad.x/3),Math.floor(oldRoad.y/3),1,1,0,0,1,1);
     const oldAlpha=source.getImageData(0,0,1,1).data[3];
     const savedCamera={x:cam.x,y:cam.y};
     let newAlpha;
     ctx.save();
     try{
      cam.x=oldRoad.x;cam.y=oldRoad.y;
      ctx.setTransform(1,0,0,1,-cam.x,-cam.y);
      ctx.clearRect(cam.x,cam.y,1,1);path();
      newAlpha=ctx.getImageData(0,0,1,1).data[3];
     }finally{Object.assign(cam,savedCamera);ctx.restore();}
     return {routes,oldAlpha,newAlpha,forbidden:easternRiverWalkBlocked(easternRiverX(1300),1300),bridge:[ashenBridgeX,ashenBridgeY],
         joined:ashenBridgeRoutes[0].at(-2).x===ashenBridgeRoutes[1].at(-1).x&&
         dist(ashenBridgeRoutes[0].at(-1),ashenBridgeRoutes[2][0])===0&&
         dist(ashenBridgeRoutes[2].at(-1),ashenBridgeRoutes[3][0])===0};
    },
    walk(name){
     const deck=ashenBridgeRoutes[2],route=name==='haigen'?
       [...ashenBridgeRoutes[0],...deck.slice(1),...ashenBridgeRoutes[3].slice(1,3)]
       :[...ashenBridgeRoutes[3].slice(0,3).reverse(),...deck.slice(0,-1).reverse(),...ashenBridgeRoutes[0].slice(-3,-1).reverse()];
     const first=route[0];this.scene(first.x,first.y);
     controlledSibling=name;
     if(name==='inca'){incaActor.ready=true;incaActor.x=first.x;incaActor.y=first.y;incaActor.autonomy=false;}
     const actor=name==='inca'?incaActor:state;
     let count=0;
     try{
      for(const target of route.slice(1)){
       for(let i=0;i<360&&dist(actor,target)>5;i++){
        const l=dist(actor,target),step=Math.min(1,l/9);
        joy.x=step*(target.x-actor.x)/l;joy.y=step*(target.y-actor.y)/l;
        if(name==='inca')tickInca(32);else update(32);
       }
       if(dist(actor,target)>5)return {name,count,target,at:[actor.x,actor.y]};
       count++;
      }
      return {name,count,total:route.length-1,at:[actor.x,actor.y]};
     }finally{joy.x=joy.y=0;controlledSibling='haigen';}
    }
   };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.ashenQA&&window.__v127UIReady,undefined,{timeout:65000});
  const a=await page.evaluate(()=>ashenQA.audit());
  console.log(JSON.stringify(a));
  if(process.env.ASHEN_QA_OUT){
   fs.mkdirSync(process.env.ASHEN_QA_OUT,{recursive:true});
   for(const [name,x,y] of [['old-crossing',4588,1300],['west-fork',4050,2480],['timber-crossing',a.bridge[0],a.bridge[1]],['east-bank',4870,2530]]){
    await page.evaluate(({x,y})=>ashenQA.scene(x,y),{x,y});
    await page.waitForTimeout(550);
    await page.screenshot({path:process.env.ASHEN_QA_OUT+'/'+name+'.png',timeout:45000});
   }
  }
  assert.ok(a.joined&&a.forbidden,'routes meet at the real deck; the old ford stays blocked');
  assert.ok(a.oldAlpha>120&&a.newAlpha===0,'old false crossing is painted in the source but not the playable world');
  assert.ok(a.routes.every(s=>!s.blocks.length&&!s.wet.length&&!s.paintGaps.length),JSON.stringify(a.routes));
  for(const sibling of ['haigen','inca']){
   const walk=await page.evaluate(name=>ashenQA.walk(name),sibling);
   assert.equal(walk.count,walk.total,JSON.stringify(walk));
   assert.ok(sibling==='haigen'?walk.at[0]>a.bridge[0]+200:walk.at[0]<a.bridge[0]-200,JSON.stringify(walk));
   console.log(walk);
  }
  assert.deepEqual(errors,[]);
  console.log('Passable, visually continuous approaches into Old Timber Crossing in both directions.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
