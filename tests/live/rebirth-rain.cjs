'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8996/haigen.html');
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
   const body=s.replace('rebirthFootContacts.push({...material,x:px,y:py,ux,uy,side:sign,born:now});',
    'rebirthFootContacts.push({...material,x:px,y:py,ux,uy,side:sign,born:now});window.rainQA?.events.push({...rebirthFootContacts.at(-1)});');
   assert.notEqual(body,s);
   await r.fulfill({response,body:body.replace(mark,`
    window.rainQA={
     events:[],
     weather(mode,elapsed,wetness){Object.assign(state.weather,{mode,elapsed,wetness,rain:mode==='rain'?.84:0,until:90000});},
     survey(){return rebirthRainHollows.map(([x,y,rx,ry])=>{
      const good=(xx,yy)=>drySceneryGround(xx,yy,10)&&autoStand(xx,yy)&&lakeLevel(xx,yy)>1.008;
      return {x,y,good:[[0,0],[.82,0],[-.82,0],[0,.72],[0,-.72]].every(([a,b])=>good(x+a*rx,y+b*ry)),
        road:roadDistance(x,y),weight:rebirthWoodlandWeight(x,y),
        span:[...Array(31)].every((_,i)=>good(x-85+i*5,y))};
     });},
     stage(){
      const p=this.survey().find(p=>p.good&&p.span);
      if(!p)throw Error(JSON.stringify(this.survey()));
      const start={x:p.x-85,y:p.y};
      Object.assign(state,{...start,autonomy:false,resting:false,daytime:53,raftAfloat:false,skiffAtSea:false});
      this.events.length=0;rebirthFootContacts.length=0;
      Object.assign(incaActor,{x:p.x-48,y:p.y+35,ready:true,moving:false,room:null});
      idleTime=0;controlledSibling='haigen';cameraDetached=false;focusGameSiblingCamera(state);
      cameraLastPanAt=performance.now();return {...start,px:p.x};
     },
     read(){return {x:state.x,y:state.y,moving:playerMotion.moving,keys:Object.keys(state).filter(k=>/^rebirth(Puddle|Rain|Foot)/.test(k)),
       marks:rebirthFootContacts.length,markAges:rebirthFootContacts.map(p=>Math.round(time-p.born)),time,scene:rebirthRainOutdoor(),events:this.events,wetness:state.weather.wetness};},
     pixels(what,wet,elapsed){
      const before={...state.weather},t=time,z=worldZoom();
      const [x,y]=rebirthRainHollows[0];const a={x:state.x,y:state.y};
      try{
       this.weather(what==='drying'?'clear':'rain',elapsed,wet);time=40;
       const w=gameCanvas.width,h=gameCanvas.height;
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
       if(what==='crown'){ctx.translate(w*.5-a.x,h*.5-a.y);drawRebirthRainCrown(a,105,0);}
       else{ctx.translate(w*.5-x,h*.5-y);drawRebirthRainGround(z);}
       const d=ctx.getImageData(0,0,w,h).data;ctx.restore();
       let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;
      }finally{Object.assign(state.weather,before);time=t;}
     },
     contacts(){
      const {x,y}=this.survey().find(p=>p.good&&p.span),track={};
      const keep=rebirthFootContacts.slice(),start=this.events.length;
      try{
       for(let i=0;i<=18;i++)rebirthFootTrack(track,{x:x-67+i*8,y},true,22,1000+i*70);
       const before=this.events.length;
       rebirthFootTrack(track,{x:x+300,y},true,22,2300);
       return {marks:this.events.slice(start,before).map(p=>p.kind),snap:this.events.length-before};
      }finally{rebirthFootContacts.splice(0,rebirthFootContacts.length,...keep);this.events.length=start;}
     }
    };
   `+mark)});
  });
  const pageUrl=new URL(url);if(!mode)pageUrl.searchParams.set('rebirth','classic');
  await p.goto(pageUrl.href,{waitUntil:'domcontentloaded'});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.rainQA,null,{timeout:65000});
  await ready();
  const survey=await p.evaluate(()=>rainQA.survey());assert.ok(survey.every(x=>x.good&&x.weight>.22),JSON.stringify(survey));
  const start=await p.evaluate(()=>rainQA.stage());
  const pixels=await p.evaluate(()=>({first:rainQA.pixels('wet',1,0),growing:rainQA.pixels('wet',1,15500),full:rainQA.pixels('wet',1,33000),drying:rainQA.pixels('drying',.71,0),dry:rainQA.pixels('drying',0,0),crown:rainQA.pixels('crown',1,33000)}));
  assert.ok(pixels.first===0&&pixels.growing>0&&pixels.full>pixels.growing&&pixels.drying>0&&pixels.drying<pixels.full&&pixels.dry===0,JSON.stringify(pixels));
  assert.equal(pixels.crown>0,mode&&!reduced,JSON.stringify(pixels));
  await p.evaluate(()=>rainQA.weather('rain',36000,1));
  const contacts=await p.evaluate(()=>rainQA.contacts());
  assert.ok(contacts.marks.includes('splash')&&contacts.marks.includes('damp')&&contacts.snap===0,JSON.stringify(contacts));
  const joy=await p.locator('#joy').boundingBox(),x=joy.x+joy.width/2,y=joy.y+joy.height/2;
  const c=await p.context().newCDPSession(p);
  const touch=(type,px)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:px===undefined?[]:[{x:px,y,id:1}]});
  const out=process.env.RAIN_QA_OUT;
  if(out&&mode&&width===844){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:out+'/approach.png'});}
  await touch('touchStart',x);await touch('touchMove',x+joy.width*.44);
  try{
   await p.waitForFunction(x=>rainQA.read().x>x+42,start.px,{timeout:11000});
   if(out&&mode&&width===844)await p.screenshot({path:out+'/crossing.png'});
  }finally{await touch('touchEnd');}
  const f=await p.evaluate(()=>rainQA.read());
  if(mode){assert.ok(f.events.some(x=>x.puddle)&&f.events.some(x=>x.kind==='damp'),JSON.stringify(f));}
  else assert.deepEqual(f.events,[]);
  assert.deepEqual(f.keys,[]);
  await p.waitForFunction(()=>!rainQA.read().moving);
  await p.evaluate(()=>rainQA.weather('clear',12000,.71));
  await p.waitForFunction(()=>rainQA.read().marks===0,null,{timeout:16000}).catch(async e=>{console.error(JSON.stringify(await p.evaluate(()=>rainQA.read())));throw e;});
  if(out&&mode&&width===844)await p.screenshot({path:out+'/drying.png'});
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await p.evaluate(()=>rainQA.read())).events,[]);
  assert.deepEqual(errors,[]);
  console.log(width,height,mode?'Rebirth':'Classic',reduced?'reduced motion':'motion',JSON.stringify({movement:Math.round(f.x-start.x),contacts:f.events.map(x=>x.kind),pixels}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
