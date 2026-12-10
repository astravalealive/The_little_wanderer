'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8980/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,mode,reduced] of [[390,844,true,false],[844,390,true,false],[1024,768,true,true],[390,844,false,false]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:reduced?'reduce':'no-preference'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(s.split(mark).length,2);
   const body=s.replace("rebirthFootContacts.push({...material,x:px,y:py,ux,uy,side:sign,born:now,shape:spec?.shape||'boot',size:spec?.size||1});",
    "rebirthFootContacts.push({...material,x:px,y:py,ux,uy,side:sign,born:now,shape:spec?.shape||'boot',size:spec?.size||1});if(actor===state){rebirthFootContacts.at(-1).qaPlayer=true;window.wetStepEvents?.push({...rebirthFootContacts.at(-1)});}");
   assert.notEqual(body,s);
   await r.fulfill({response,body:body.replace(mark,`
    window.wetStepEvents=[];
    window.wetStepQA={
     stage(){
      for(let y=1485;y<=1650;y+=6){
       const bank=eastLakeShoreAtY(y);if(!bank)continue;
       const start={x:bank.x+118,y};
       if(rebirthFootSurface(start.x,start.y))continue;
       let mud=0,splash=0,ok=true;
       for(let i=0;i<=265;i+=5){
        const x=start.x-i;
        if(blockedBySolid(x,y-7,true)||blockedBySolid(x,y+7,true)||onJetty(x,y)){ok=false;break}
        const f=rebirthFootSurface(x,y);
        if(f?.kind==='mud')mud++;
        if(f?.kind==='splash')splash++;
       }
       if(!ok||mud<11||splash<10)continue;
       window.wetStepEvents.length=0;rebirthFootContacts.length=0;
       Object.assign(state,{...start,autonomy:false,resting:false,daytime:52,raftAfloat:false,skiffAtSea:false});
       state.weather.wetness=0;
       Object.assign(incaActor,{x:1415,y:1535,ready:true,moving:false,room:null});
       idleTime=0;controlledSibling='haigen';cameraDetached=false;focusGameSiblingCamera(state);
       cameraLastPanAt=performance.now();
       return {...start,mud,splash};
      }
      throw Error('No continuous shore transect');
     },
     read(){
      return {x:state.x,y:state.y,time,moving:playerMotion.moving,level:walkingLakeLevel(state.x,state.y),
       effects:rebirthFootContacts.filter(p=>p.qaPlayer).map(p=>[p.kind,p.born]),events:window.wetStepEvents.map(p=>[p.kind,p.x,p.y,p.side,p.born,rebirthFootSurface(p.x,p.y)?.kind]),
       hasSaveFields:Object.keys(state).some(k=>k.startsWith('rebirthFoot')),tracks:rebirthFootTracks};
     },
     pixels(){
      const w=gameCanvas.width,h=gameCanvas.height;
      const p=rebirthFootContacts.find(x=>x.qaPlayer&&x.kind==='splash');
      if(!p)return [0,0];
      const before=time;time=p.born+140;
      try{return [false,true].map(front=>{
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
       ctx.translate(w*.5-p.x,h*.5-p.y);
       drawRebirthFootContacts(1,front);
       const data=ctx.getImageData(0,0,w,h).data;ctx.restore();
       let n=0;for(let i=3;i<data.length;i+=4)if(data[i])n++;
       return n;
      });}finally{time=before;}
     }
    };
   `+mark)});
  });
  const pageUrl=new URL(url);pageUrl.searchParams.set('rebirth',mode?'woodland':'classic');
  await p.goto(pageUrl.href,{waitUntil:'domcontentloaded'});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.wetStepQA,null,{timeout:65000});
  await ready();
  const start=await p.evaluate(()=>wetStepQA.stage());
  const joy=await p.locator('#joy').boundingBox(),x=joy.x+joy.width/2,y=joy.y+joy.height/2;
  const c=await p.context().newCDPSession(p);
  const touch=(type,px)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:px===undefined?[]:[{x:px,y,id:1}]});
  const file=process.env.WET_STEP_QA_OUT;
  const read=()=>p.evaluate(()=>wetStepQA.read());
  const idle=await read();
  await p.waitForTimeout(200);
  assert.equal((await read()).events.length,idle.events.length);
  await touch('touchStart',x);await touch('touchMove',x-joy.width*.44);
  let footprints,water,pixels;
  try{
   await p.waitForFunction(x=>wetStepQA.read().x<x-52,start.x,{timeout:7000});
   if(mode)await p.waitForFunction(()=>wetStepQA.read().events.filter(x=>x[0]==='mud').length>=2,null,{timeout:5000}).catch(async e=>{console.error(JSON.stringify({start,now:await read(),errors}));throw e;});
   footprints=await read();
   if(file&&mode&&width===844){fs.mkdirSync(file,{recursive:true});await p.screenshot({path:file+'/prints.png'});}
   await p.waitForFunction(()=>wetStepQA.read().level<.86,null,{timeout:7000});
   water=await read();
   if(mode){
    await p.waitForFunction(()=>wetStepQA.read().effects.some(x=>x[0]==='splash'),null,{timeout:3500});
    if(file&&!reduced&&width===844)await p.screenshot({path:file+'/splash.png'});
    pixels=await p.evaluate(()=>wetStepQA.pixels());
    water=await read();
   }
  }finally{await touch('touchEnd');}
  const final=await read();
  assert.ok(start.x-final.x>100&&final.level<1);
  if(mode){
   const marks=footprints.events.filter(x=>x[0]==='mud'),splashes=water.events.filter(x=>x[0]==='splash');
   assert.ok(marks.length>=2&&splashes.length>=1);
   assert.notEqual(marks[0][3],marks[1][3],'alternating muddy prints');
   assert.ok(water.events.every(x=>x[0]===x[5]),'each contact matches the underlying material');
   assert.ok(pixels[0]>0&&((!reduced&&pixels[1]>0)||(reduced&&pixels[1]===0)),JSON.stringify(pixels));
  }else assert.equal(final.events.length,0,'Classic is not painted by the new effect');
  assert.ok(!final.hasSaveFields);
  await p.waitForFunction(()=>!wetStepQA.read().moving);
  const total=(await read()).events.length;
  await p.waitForFunction(()=>wetStepQA.read().effects.length===0,null,{timeout:36000});
  assert.equal((await read()).events.length,total,'no idle splashes');
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await read()).effects,[],'marks are never persisted');
  assert.deepEqual(errors,[]);
  console.log(width,height,mode?'Rebirth':'Classic',reduced?'reduced motion':'motion',JSON.stringify({movement:Math.round(start.x-final.x),mud:footprints.events.filter(x=>x[0]==='mud').length,splashes:water.events.filter(x=>x[0]==='splash').length,pixels,finalLevel:final.level}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
