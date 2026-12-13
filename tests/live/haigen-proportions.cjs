'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const dest=process.env.PROPORTIONS_OUT;if(dest)fs.mkdirSync(dest,{recursive:true});
const hook=`
 window.ageQA={
  async cells(){
   await haigenSheet('haigen_green_eyes').decode();
   const result=[],o=haigenHeightLift, x=130,y=141,w=260,h=160,g=148;
   const px=(a,x,y)=>Array.from(a.slice((x+y*w)*4,(x+y*w)*4+4)).join(',');
   const paint=(actor,lift,equip='')=>{
    haigenHeightLift=lift;ctx.clearRect(0,0,w,h);
    const ok=drawHaigenLevelOne(x,y,actor,{outfit:'woodland',clothingLevel:1,knock:null,action:null,equip},false);
    if(!ok)throw Error('Failed to load an approved cel');
    return ctx.getImageData(0,0,w,h).data;
   };
   const top=(a)=>{for(let j=0;j<h-15;j++)for(let x=0;x<w;x++)if(a[(x+j*w)*4+3]>120)return j;return null};
   ctx.save();ctx.resetTransform();ctx.imageSmoothingEnabled=false;
   try{
    for(const dir of ['down','left','right','up'])for(let f=0;f<4;f++){
     const a={dir,moving:!!f,anim:f?(f-1)*150+10:0};
     const old=paint(a,0),now=paint(a,o);let head=0,boots=0,compare=0;
     for(let j=top(old);j<g-haigenGrowthTop-1;j++)for(let x=0;x<w;x++){
      if(old[(x+j*w)*4+3])compare++;
      if(px(old,x,j)!==px(now,x,j-o))head++;
     }
     for(let j=g-haigenGrowthBottom+1;j<h;j++)for(let x=0;x<w;x++)if(px(old,x,j)!==px(now,x,j))boots++;
     paint(a,o,'bow');const newGrip=window.__haigenToolProbe?.grip;
     paint(a,0,'bow');const oldGrip=window.__haigenToolProbe?.grip;
     result.push({dir,f,compare,head,boots,gain:top(old)-top(now),grip:[oldGrip[0]-newGrip[0],oldGrip[1]-newGrip[1]],ground:window.__haigenSpriteProbe.ground});
    }
   }finally{haigenHeightLift=o;ctx.restore();}
   return result;
  },
  scene(which,lift){
   state.autonomy=false;state.resting=false;state.equipped='hands';state.daytime=58;controlledSibling='haigen';
   const spec=which==='inca'?{x:1254,y:1398,offset:92,dir:'down',rain:false}:{x:1833,y:1669,offset:99,dir:'right',rain:true};
   const {x,y,offset,dir,rain}=spec;
   state.x=x;state.y=y;cam.x=x-25;cam.y=y-40;
   cameraZoom=.95;
   playerMotion.dir=dir;playerMotion.moving=false;
   Object.assign(incaActor,{x:x-offset,y,dir:'right',moving:false,napping:false,room:null,ready:true});
   if(which==='amy')Object.assign(amyActor,{x:x-offset,y,dir:'right',moving:false,ready:true});
   state.weather.mode=rain?'rain':'clear';state.weather.rain=rain?.65:0;
   state.weather.until=time+200000;
   window.freezeAge=true;
   const saved=haigenHeightLift;haigenHeightLift=lift;
   try{draw();}finally{haigenHeightLift=saved;}
   return {ground:window.__haigenSpriteProbe?.ground,top:window.__haigenSpriteProbe?.visualTop,expected:y+7,rev:document.querySelector('meta[name=haigen-revision]').content};
  },
  async start(){
   state.autonomy=false;state.resting=false;controlledSibling='haigen';state.equipped='hands';
   Object.assign(state,{x:1254,y:1398});
   cam.x=state.x;cam.y=state.y;playerMotion.moving=false;
   return {x:state.x,y:state.y};
  },
  read(){return {x:state.x,y:state.y,probe:window.__haigenSpriteProbe};}
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.text().includes('Haigen world rendering error')) errs.push(e.text());});
  await p.addInitScript(()=>{const r=window.requestAnimationFrame;window.requestAnimationFrame=f=>r.call(window,(...a)=>{if(!window.freezeAge)f(...a);});});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   const ins=s.replace('const haigenHeightLift=9,haigenGrowthTop=59','let haigenHeightLift=9;const haigenGrowthTop=59')
   .replace('function drawHaigenHeightCel(source,sx,sy,sw,sh,x,y,w,h,ground){',
   'function drawHaigenHeightCel(source,sx,sy,sw,sh,x,y,w,h,ground){if(!haigenHeightLift){ctx.drawImage(source,sx,sy,sw,sh,x,y,w,h);return;}')
   .replace(m,hook+m);
   assert.notEqual(ins,s);await r.fulfill({response,body:ins});
  });
  const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:9674/haigen.html';assert.equal(new URL(url).hostname,'127.0.0.1');
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.ageQA,null,{timeout:65000});
  await p.goto(url,{waitUntil:'domcontentloaded'});await ready();
  const cells=await p.evaluate(()=>ageQA.cells());
  console.log(JSON.stringify({width,cells}));
  for(const c of cells){assert.ok(c.compare>250&&c.gain===9&&c.head===0&&c.boots===0&&c.ground===148,JSON.stringify(c));assert.ok(c.grip[0]===0&&c.grip[1]>2&&c.grip[1]<=9,JSON.stringify(c));}
  for(const which of ['inca','amy'])for(const [tag,lift] of [['before',0],['after',9]]){
   const a=await p.evaluate(([who,h])=>ageQA.scene(who,h),[which,lift]);assert.ok(Number(a.rev)>=164);assert.equal(a.ground,a.expected);
   if(dest)await p.screenshot({path:path.join(dest,`${width}-${which}-${tag}.png`)});
  }
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const start=await p.evaluate(()=>ageQA.start()),j=await p.locator('#joy').boundingBox(),c=await p.context().newCDPSession(p);
  const mid={x:j.x+j.width/2,y:j.y+j.height/2,id:1};
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[mid]});
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...mid,x:mid.x+j.width*.39}]});
  await p.waitForFunction(x=>ageQA.read().x>x+36,start.x,{timeout:18000});
  const moved=await p.evaluate(()=>ageQA.read());assert.equal(moved.probe.dir,'right');assert.equal(moved.probe.drawTop-moved.probe.visualTop,9);
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.deepEqual(errs,[]);await p.close();
 }}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
