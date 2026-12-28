'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8927/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.FAMILY_SPRITE_OUT,baseline=process.env.FAMILY_SPRITE_BASELINE==='1';
if(out)fs.mkdirSync(out,{recursive:true});
const proof=`
window.familySpriteQA={
 ready:()=>!!grandparents.sites&&!!grandArt.walk.naturalWidth&&!!grandArt.rest.naturalWidth&&!!nannyNordicWalkArt.naturalWidth&&!!wandererArt.naturalWidth&&!!wandererSleepArt.naturalWidth,
 sample(){
  pageSuspended=true;state.autonomy=false;state.daytime=48;state.weather.rain=0;
  const spot=amyHome(),a=grandBook.actors,rt=grandparents.runtime;
  if(!spot)throw Error('No home clearing');
  const p={x:spot.x,y:spot.y+60};Object.assign(state,{x:p.x-76,y:p.y+40,resting:false});
  cam.x=p.x;cam.y=p.y-65;cameraDetached=true;cameraLastPanAt=performance.now();
  const readAlpha=(img,sx,sy,sw,sh)=>{
   const can=document.createElement('canvas');can.width=sw;can.height=sh;
   const c=can.getContext('2d',{willReadFrequently:true});c.drawImage(img,sx,sy,sw,sh,0,0,sw,sh);
   const d=c.getImageData(0,0,sw,sh).data;let loX=sw,loY=sh,hiX=0,hiY=0;
   for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(d[(y*sw+x)*4+3]>=80){loX=Math.min(loX,x);loY=Math.min(loY,y);hiX=Math.max(hiX,x+1);hiY=Math.max(hiY,y+1);}
   return {loX,loY,hiX,hiY};
  };
  const capture=(fn,filter,base)=>{
   const old=ctx.drawImage,rows=[];
   ctx.drawImage=function(img,...args){
    if(filter(img,args)){
     const [sx,sy,sw,sh,dx,dy,dw,dh]=args.length===8?args:[0,0,img.naturalWidth,img.naturalHeight,...args];
     const box=readAlpha(img,sx,sy,sw,sh);
     rows.push({source:img.src.split('/').pop().split('?')[0],sx,sy,sw,sh,dx,dy,dw,dh,stretch:(dw/dh)/(sw/sh),width:(box.hiX-box.loX)*dw/sw,height:(box.hiY-box.loY)*dh/sh,bottom:dy+box.hiY*dh/sh-base});
    }
    return old.call(this,img,...args);
   };
   try{fn();}finally{ctx.drawImage=old;}
   if(!rows.length)throw Error('No actual sprite draw');
   return rows[0];
  };
  const traveller=[];
  for(const dir of ['down','left','right','up'])for(const action of ['idle','walk']){
   for(const phase of action==='walk'?[0,250]:[0]){
    Object.assign(wanderer,p,{ready:true,dir,action});time=2000+phase;
    traveller.push({dir,action,...capture(()=>drawWanderer(),img=>img===wandererArt,p.y)});
   }
  }
  Object.assign(wanderer,p,{ready:true,dir:'down',action:'sleep'});
  const sleep=capture(()=>drawWanderer(),img=>img===wandererSleepArt,p.y);
  Object.assign(wanderer,{action:'eat'});
  const eat=capture(()=>drawWanderer(),img=>img===wandererArt,p.y);
  const eatHit=campCheckInHits.at(-1);
  const grandparentsRows=[];
  for(const id of ['kev','nanny']){
   Object.assign(a[id],{x:p.x,y:p.y});Object.assign(rt[id],{task:null,anim:165,hearth:null});
   for(const pose of ['idle','walk','rest'])for(const dir of pose==='rest'?['down']:['down','left','right','up']){
    Object.assign(rt[id],{pose,dir});
    grandparentsRows.push({id,pose,dir,...capture(()=>drawGrand(id),(img,args)=>img instanceof HTMLImageElement&&args.length===8&&args[2]===192&&args[3]===192,0)});
   }
  }
  return {traveller,sleep,eat,eatHit,grandparents:grandparentsRows};
 },
 scene(action){
  const p=amyHome();Object.assign(wanderer,{x:p.x,y:p.y+60,action,dir:'down',ready:true});
  cam.x=wanderer.x;cam.y=wanderer.y-55;cameraDetached=true;cameraLastPanAt=performance.now();
  Object.assign(grandBook.actors.kev,{x:wanderer.x-125,y:wanderer.y+75});Object.assign(grandparents.runtime.kev,{pose:action==='sleep'?'rest':'idle',dir:'right'});
  Object.assign(grandBook.actors.nanny,{x:wanderer.x+125,y:wanderer.y+75});Object.assign(grandparents.runtime.nanny,{pose:action==='sleep'?'rest':'idle',dir:'left'});
  draw();
 }
};`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=baseline&&process.env.FAMILY_SPRITE_BEFORE?fs.readFileSync(process.env.FAMILY_SPRITE_BEFORE,'utf8'):await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,proof+k)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.familySpriteQA?.ready(),null,{timeout:65000});
  const q=await p.evaluate(()=>familySpriteQA.sample());console.log(width,height,JSON.stringify(q));
  for(const t of q.traveller){
   assert.equal(t.source,'merchant-complete.png');assert.equal(t.stretch,1);assert.ok(t.height>125&&t.height<145);
   assert.ok(Math.abs(t.bottom-(baseline?11.25:0))<1.1,JSON.stringify(t));
  }
  assert.equal(q.sleep.source,'merchant-sleep.webp');assert.ok(Math.abs(q.sleep.stretch-1)<1e-12&&q.sleep.width>135&&q.sleep.width<150&&q.sleep.height>55&&q.sleep.height<70);
  assert.equal(q.eat.source,'merchant-complete.png');assert.equal(q.eat.stretch,1);
  if(baseline){assert.equal(q.eat.sh,198);assert.equal(q.eatHit.height,92);}
  else{assert.equal(q.eat.sh,256);assert.ok(Math.abs(q.eat.bottom)<1.1);assert.equal(q.eat.height,q.traveller[0].height);assert.equal(q.eatHit.height,128);}
  for(const g of q.grandparents){
   assert.equal(g.stretch,1);assert.ok(g.width>35&&g.height>30&&g.height<180);
   if(g.pose==='rest'){assert.ok(Math.abs(g.bottom-(baseline?(g.id==='kev'?-35.75:-33.71875):0))<1.1,JSON.stringify(g));}
   else assert.ok(Math.abs(g.bottom)<5,JSON.stringify(g));
  }
  for(const action of ['idle','sleep','eat'])if(out){await p.evaluate(a=>familySpriteQA.scene(a),action);await p.screenshot({path:path.join(out,width+'-'+action+'.png')});}
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
