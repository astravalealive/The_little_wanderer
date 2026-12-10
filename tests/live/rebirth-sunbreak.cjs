'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8977/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
  const p=await b.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace('const sunbreak=rebirthWoodlandMode&&planRebirthSunbreaks','const sunbreak=!window.qaNoSun&&rebirthWoodlandMode&&planRebirthSunbreaks').replace(mark,`
    window.sunbreakQA={
     position(n){
      const p=rebirthSunbreaks[n];if(!incaLand(p.x,p.y))throw Error('Not a dry trail anchor: '+n);
      state.autonomy=false;state.resting=false;state.daytime=54;
      Object.assign(state,{x:p.x,y:p.y,collapsed:false});focusGameSiblingCamera(state);
      cameraLastPanAt=performance.now();return [p.x,p.y,worldZoom()];
     },
     sample(n){
      const p=rebirthSunbreaks[n],v={mode:rebirthWoodlandMode,t:time,x:cam.x,y:cam.y,weather:state.weather?.mode};
      cam.x=p.x;cam.y=p.y;
      const snap=(stage,t,night,rain,classic)=>{
       const z=.91;time=t;rebirthWoodlandMode=!classic;
       if(state.weather)state.weather.mode=rain?'rain':'clear';
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
       ctx.translate(W*.5,H*.5);ctx.scale(z,z);ctx.translate(-p.x,-p.y);
       const sampleW=Math.floor(W),sampleH=Math.floor(H);
       lakeShape();ctx.fillStyle='#fff';ctx.fill();
       const water=ctx.getImageData(0,0,sampleW,sampleH).data;
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.restore();
       ctx.globalAlpha=.95;ctx.imageSmoothingEnabled=false;
       if(planRebirthSunbreaks(z,night))drawRebirthSunbreaks(stage==='ray');
       const intact=ctx.globalAlpha===.95&&!ctx.imageSmoothingEnabled;
       const data=ctx.getImageData(0,0,sampleW,sampleH).data;
       let colored=0,energy=0,wet=0;
       for(let i=3;i<data.length;i+=4)if(data[i]){
        const k=(i-3)/4,x=p.x+((k%sampleW)+.5-W/2)/z,y=p.y+(Math.floor(k/sampleW)+.5-H/2)/z;
        colored++;energy+=data[i];
        if(stage==='ground'&&(water[i]>3||islandDepth(x,y)<36))wet++;
       }
       ctx.restore();return {data,colored,energy,wet,intact,W,H};
      };
      try{
       const a=snap('ground',1000,0,false,false),b=snap('ray',1000,0,false,false),c=snap('ray',2300,0,false,false);
       const rain=snap('ground',1000,0,true,false),night=snap('ground',1000,1,false,false),classic=snap('ground',1000,0,false,true);
       const info=({data,...out})=>out;
       return {a:info(a),b:info(b),rain:info(rain),night:night.colored,classic:classic.colored,changed:b.data.some((x,i)=>x!==c.data[i]),reduced:!!haigenReducedMotion?.matches};
      }finally{
       cam.x=v.x;cam.y=v.y;time=v.t;rebirthWoodlandMode=v.mode;
       if(state.weather)state.weather.mode=v.weather;
      }
     }
    };
   `+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.sunbreakQA,undefined,{timeout:65000});
  for(let n=0;n<3;n++){
   assert.ok((await p.evaluate(n=>sunbreakQA.position(n),n)).every(Number.isFinite));
   const a=await p.evaluate(n=>sunbreakQA.sample(n),n);
   console.log(viewport.width,n,JSON.stringify(a));
   assert.ok(a.a.colored>1200&&a.b.colored>900,'readable footprint and air shafts');
   assert.equal(a.a.wet,0,'ground pattern only on dry land');
   assert.equal(a.night+a.classic,0);assert.ok(a.changed&&a.a.intact&&a.b.intact);
   assert.ok(a.rain.energy<a.a.energy*.32,'overcast and rain mute the direct sunlight');
  }
  if(process.env.SUNBREAK_QA_OUT&&viewport.width===844){
   const out=process.env.SUNBREAK_QA_OUT;fs.mkdirSync(out,{recursive:true});
   await p.evaluate(()=>sunbreakQA.position(1));await p.waitForTimeout(3400);
   await p.screenshot({path:out+'/sunbreak-on.jpg',quality:90});
   await p.evaluate(()=>{window.qaNoSun=true;});await p.waitForTimeout(240);
   await p.screenshot({path:out+'/sunbreak-off.jpg',quality:90});
   await p.evaluate(()=>{window.qaNoSun=false;});
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  const still=await p.evaluate(()=>sunbreakQA.sample(1));
  assert.ok(still.reduced&&still.b.colored>900&&!still.changed,'visible lighting without particle motion');
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
