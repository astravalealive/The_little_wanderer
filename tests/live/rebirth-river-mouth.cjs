'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9007/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height,mode] of [[390,844,'portrait'],[844,390,'landscape'],[1024,768,'tablet'],[390,844,'reduced'],...(process.env.RIVER_BASE?[ [390,844,'before'] ]:[])]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errs.push(m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=mode==='before'?fs.readFileSync(process.env.RIVER_BASE,'utf8'):await response.text();
   const mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response,body:s.replace(mark,`
    let bakeMs=0,riverBakes=0,longestSlice=0;
    if(typeof buildMountainRiverArt==='function'){
     const bake=buildMountainRiverArt;
     buildMountainRiverArt=function*(...args){
      const it=bake(...args);
      if(args.length) return yield* it;
      riverBakes++;
      for(;;){
       const t=performance.now(),r=it.next(),cost=performance.now()-t;
       bakeMs+=cost;longestSlice=Math.max(longestSlice,cost);
       if(r.done)return r.value;
       yield;
      }
     };
    }
    window.riverQA={
     ready:()=>typeof mountainRiverArt==='undefined'||!!mountainRiverArt,
     frame(x=-398,y=-608){
      Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
      Object.assign(state,{autonomy:false,resting:false,daytime:46});
      Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
      return {x:cam.x,y:cam.y,z:worldZoom(),mouth:mountainRiverMouth};
     },
     geometry(){
      const out=[],m=mountainRiverMouth;
      for(let j=-14;j<17;j++)for(let i=-22;i<23;i++){
       const x=m.x+i*21,y=m.y+j*21;
       out.push([Math.round(mountainRiverDistance(x,y)*1000),Math.round(lakeLevel(x,y)*10000),fishableWaterAt(x,y),blockedBySolid(x,y),autoStand(x,y)]);
      }
      return out;
     },
     inspect(){
      const art=mountainRiverArt;if(!art)return null;
      const {c,left,top,width,height}=art,g=c.getContext('2d'),px=g.getImageData(0,0,c.width,c.height).data;
      const sample=(x,y)=>{
       const i=Math.floor((x-left)/width*c.width),j=Math.floor((y-top)/height*c.height);
       if(i<0||i>=c.width||j<0||j>=c.height)return [0,0,0,0];
       return [...px.slice((j*c.width+i)*4,(j*c.width+i+1)*4)];
      };
      const mid=mountainRiverPoints[32],m=mountainRiverMouth;
      const ups=Array.from({length:23},(_,i)=>sample(mid.x+(i-11)*4,mid.y));
      const near=Array.from({length:17},(_,i)=>{
       const x=m.x+i*6,y=m.y+i*32;
       return {a:sample(x,y)[3],level:Number(lakeLevel(x,y).toFixed(3)),river:Math.round(mountainRiverDistance(x,y))};
      });
      return {width:c.width,height:c.height,bakeMs,longestSlice,riverBakes,ups,near,wet:sample(mid.x,mid.y)[3],dry:sample(mid.x+mid.w+55,mid.y)[3]};
     },
     inlet(){
      const art=inletArt(),list=[],saved=time;
      queueRebirthInlet(worldZoom(),list);
      const evaluate=(effect,t)=>{
       time=t;
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,gameCanvas.width,gameCanvas.height);
       const z=worldZoom();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-cam.x,-cam.y);
       try{if(effect==='flow')drawRebirthInletCurrent(z);
        else if(effect==='reflection')drawRebirthInletReflections(z);
        else list.forEach(v=>v.draw());
       }finally{ctx.restore();}
       const pixels=ctx.getImageData(0,0,gameCanvas.width,gameCanvas.height).data;
       let count=0,check=0;
       for(let i=3;i<pixels.length;i+=4)if(pixels[i]){count++;check=(Math.imul(check,31)+i+pixels[i])|0;}
       return {count,check};
      };
      try{
       const original=Array.from({length:12},(_,n)=>inletFlowPoint(art,art.total*.63+n*28,.48,0));
       return {pockets:art.pockets.length,visible:list.length,total:art.total,water:art.pockets.flatMap(b=>b.strands.flatMap(p=>p.ref)).every(([x,y])=>inletWater(x,y)),
        motion:['flow','reflection','reeds'].map(e=>[e,[evaluate(e,4200),evaluate(e,6720)]]),
        forward:original.at(-1).y-original[0].y,points:art.points.length};
      }finally{time=saved;}
     },
     motion(){
      const t=time,old=mountainRiverArt;
      try{
       return [200,1900].map(n=>{
        time=n;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,gameCanvas.width,gameCanvas.height);
        const z=worldZoom();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-cam.x,-cam.y);
        drawMountainRiver(0);ctx.restore();
        const d=ctx.getImageData(0,0,gameCanvas.width,gameCanvas.height).data;
        let hash=0;for(let i=0;i<d.length;i++)hash=(Math.imul(hash,31)+d[i])|0;return hash;
       });
      }finally{time=t;mountainRiverArt=old;}
     }
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.riverQA,null,{timeout:65000});
  const view=await p.evaluate(()=>riverQA.frame());
  if(mode!=='before')await p.waitForFunction(()=>riverQA.ready(),null,{timeout:10000});
  await p.waitForTimeout(320);
  const folder=process.env.RIVER_QA_OUT;
  if(folder){fs.mkdirSync(folder,{recursive:true});await p.screenshot({path:path.join(folder,mode+'.png')});}
  if(mode==='before'){
   const geo=await p.evaluate(()=>riverQA.geometry());
   if(process.env.RIVER_GEO_FILE)fs.writeFileSync(process.env.RIVER_GEO_FILE,JSON.stringify(geo));
  }else{
   const motion=await p.evaluate(()=>riverQA.motion()),art=await p.evaluate(()=>riverQA.inspect());
   assert.ok(art&&art.wet>=247&&art.dry===0,JSON.stringify(art));
   assert.ok(new Set(art.ups.map(x=>x.slice(0,3).join(','))).size>=12,'shallow and deep water are a continuous, textured colour field');
   assert.ok(art.near.some(x=>x.a>=225)&&art.near.some(x=>x.a>30&&x.a<215)&&art.near.some(x=>x.level<.86&&x.a<25),JSON.stringify(art.near));
   assert.ok(art.width*art.height<550000);assert.equal(art.riverBakes,1);
   assert.equal(motion[0]!==motion[1],mode!=='reduced',JSON.stringify(motion));
   const inlet=await p.evaluate(()=>riverQA.inlet()),pics=Object.fromEntries(inlet.motion),moving=mode!=='reduced';
   assert.ok(inlet.pockets>=15&&inlet.pockets<=44&&inlet.visible>=3&&inlet.points<=180&&inlet.water&&inlet.forward>170,JSON.stringify(inlet));
   assert.ok(pics.reeds[0].count>230&&pics.reflection[0].count>40,JSON.stringify(inlet));
   assert.equal(pics.reeds[0].check!==pics.reeds[1].check,moving,JSON.stringify(inlet));
   assert.equal(pics.reflection[0].check!==pics.reflection[1].check,moving,JSON.stringify(inlet));
   assert.equal(pics.flow[0].count>40,moving,JSON.stringify(inlet));
   assert.equal(pics.flow[0].check!==pics.flow[1].check,moving,JSON.stringify(inlet));
   console.log('inlet layers',mode,JSON.stringify(inlet));
   if(mode==='portrait'&&process.env.RIVER_OUT_GEO)fs.writeFileSync(process.env.RIVER_OUT_GEO,JSON.stringify(await p.evaluate(()=>riverQA.geometry())));
   console.log('river entry and flow',mode,JSON.stringify({view,width:art.width,height:art.height,bakeMs:Math.round(art.bakeMs),longestSlice:Math.round(art.longestSlice),near:art.near.map(x=>x.a),motion:motion[0]!==motion[1]}));
  }
  assert.deepEqual(errs,[]);
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
