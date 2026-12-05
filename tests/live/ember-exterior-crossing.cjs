// Browser regression for the entrance route across the exterior lava river.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8876/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.EMBER_CROSSING_QA_OUT,preview=process.env.EMBER_CHAMBERS_QA==='1';
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))errors.push(m.text());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const resp=await r.fetch(),js=await resp.text(),m=' window.__v127Bridge={';
    assert.ok(js.includes(m));
    await r.fulfill({response:resp,body:js.replace(m,`
     window.crossingQA={
      position(){return [state.x,state.y,!!emberRoom];},
      probe(){
       let span=0,wet=0,off=0;
       const failures=[];
       for(let y=2457;y<=2515;y++)for(let x=6090;x<=6220;x+=3){
        span++;if(emberLavaAt(x,y))wet++;
        if(blockedBySolid(x,y)||!autoStand(x,y))failures.push([x,y,'deck']);
       }
       for(let y=2424;y<=2552;y+=2){
        if(Math.abs(y-2486)<=29)continue;
        for(let x=6088;x<=6223;x+=3)if(emberLavaAt(x,y)){
         off++;if(!blockedBySolid(x,y))failures.push([x,y,'western channel']);
        }
       }
       for(let y=2440;y<=2534;y+=2){
        const x=emberLavaX(y,1);
        if(emberLavaAt(x,y)&&!blockedBySolid(x,y))failures.push([x,y,'eastern channel']);
       }
       // Generated road meets the previous raster and stays joined to the existing gate approach.
       const c=document.createElement('canvas');c.width=c.height=2600;const g=c.getContext('2d');g.drawImage(paintedTrails,0,0);
       const oldRoad=g.getImageData(Math.round(5525/3),Math.round(2480/3),1,1).data[3];
       return {span,wet,off,failures,oldRoad};
      },
      stage(x,y,name){
       controlledSibling=name;state.autonomy=false;state.resting=false;state.daytime=48;
       if(name==='inca')Object.assign(incaActor,{x,y,ready:true,room:null,napping:false});
       else Object.assign(state,{x,y});
       cam.x=x;cam.y=y;cameraLastPanAt=performance.now();cameraDetached=true;
      },
      painted(){
       const art=emberCrossingArt;
       if(!art)return null;
       function alpha(c,x,y){return c.getContext('2d').getImageData(x-art.L,y-art.T,1,1).data[3];}
       return [alpha(art.lower,6150,2486),alpha(art.lower,6250,2486),alpha(art.upper,6150,2517)];
      },
      walk(name,reverse=false,enter=false){
       const route=emberRoad.map(p=>[...p]);
       if(reverse)route.reverse();
       if(enter)route.push(...emberInteriorAPI.gates.great.approach.slice(1,-1).map(p=>emberInteriorAPI.artPoint(...p)).map(p=>[p.x,p.y]));
       this.stage(...route[0],name);
       const a=name==='inca'?incaActor:state;let steps=0;
       try{
        for(const [u,v] of route.slice(1)){
         for(let i=0;i<350&&Math.hypot(a.x-u,a.y-v)>4;i++){
          const mag=Math.hypot(a.x-u,a.y-v),s=Math.min(1,mag/9);
          joy.x=s*(u-a.x)/mag;joy.y=s*(v-a.y)/mag;
          if(name==='inca')tickInca(32);else update(32);
          if(emberRoom)return {entered:emberRoom.gate,steps};
         }
         if(Math.hypot(a.x-u,a.y-v)>4)return {at:[a.x,a.y],target:[u,v],steps};
         steps++;
        }
        return {steps,ok:true};
       }finally{joy.x=joy.y=0;controlledSibling='haigen';}
      }
     };`+m)});
   });
   await p.goto(preview?new URL('/forge-review.html?forge=chambers&room=approach',url).href:url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.crossingQA,null,{timeout:65000});
   if(preview){
    assert.deepEqual(await p.evaluate(()=>crossingQA.position()),[6085,2486,false]);
    assert.equal(await p.evaluate(()=>window.__emberChamberArchitecture?.naturalHeight),1700);
   }
   const report=await p.evaluate(()=>crossingQA.probe());
   assert.deepEqual(report.failures,[]);
   assert.equal(report.span,2596);
   assert.ok(report.wet>600&&report.off>400&&report.oldRoad>100,JSON.stringify(report));
   await p.evaluate(()=>crossingQA.stage(6085,2486,'haigen'));
   await p.waitForFunction(()=>crossingQA.painted()?.every(v=>v>0),null,{timeout:10000});
   if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,profile+'-exterior-crossing.png')});}
   const result=await p.evaluate(()=>({
    haigenWest:crossingQA.walk('haigen',true),
    incaEast:crossingQA.walk('inca'),
    incaWest:crossingQA.walk('inca',true),
    greatGate:crossingQA.walk('haigen',false,true)
   }));
   assert.deepEqual(result.haigenWest,{steps:9,ok:true});
   assert.deepEqual(result.incaEast,{steps:9,ok:true});
   assert.deepEqual(result.incaWest,{steps:9,ok:true});
   assert.deepEqual(result.greatGate,{entered:'great',steps:22});
   assert.deepEqual(errors,[]);
   console.log(profile,JSON.stringify({report,result}));
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
