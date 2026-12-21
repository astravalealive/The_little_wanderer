const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8846/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const src=process.env.MOSSFEN_ENGINE?fs.readFileSync(process.env.MOSSFEN_ENGINE,'utf8'):null,mark=' window.__v127Bridge={';
(async()=>{
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{
const runs=[];
for(const [width,height] of [[390,844],[1024,768]]){
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:width>400?'reduce':'no-preference'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await page.route('**/haigen-engine-v588.js?*',async r=>{
 const response=await r.fetch(),source=src||await response.text();
 assert.equal(source.split(mark).length,2);
 await r.fulfill({response,body:source.replace(mark,`
 window.mossfenQA={
  setup(){
   pageSuspended=true;time=7000;state.campClearingDone=true;state.resting=false;state.autonomy=false;
   state.structures=[];const seed=kevRouteSites.find(p=>p.id==='kev-route-marsh'),positions=[];
   for(const r of [56,78,100])for(let i=0;i<12;i++){
     const a=i*Math.PI/6,p={x:Math.round(seed.x+Math.cos(a)*r),y:Math.round(seed.y+Math.sin(a)*r),id:seed.id};
     if(kevRoutePostFits(seed,p))positions.push(p);
   }
   const surveys=positions.map(p=>({p,s:mossfenSurvey(p)})).filter(q=>q.s);
   if(!surveys.length)return {positions,pools:mossfenPools};
   const {p,s}=surveys[0],day=Array.from({length:100},(_,i)=>420+i).find(d=>seeded(d*137+26217)<.28&&seeded(d*197+13307)<.13);
   state.daytime=day*180+148;
   const post={...p,kind:'trailLantern',kevPost:true,lit:true,kevLitUntil:day*180+173};state.structures.push(post);
   const far=Array.from({length:12},(_,i)=>({x:post.x+170*Math.cos(i*Math.PI/6),y:post.y+170*Math.sin(i*Math.PI/6)})).find(p=>mossfenDry(p)&&dist(p,s.bank)>90);
   Object.assign(state,far);Object.assign(cam,s.pool);
   cameraDetached=true;cameraLastPanAt=performance.now();cameraZoom=1;
   return {positions,s,post,day,covered:surveys.length,pools:mossfenPools.length};
  },
  weather(wet){Object.assign(state.weather,{mode:'clear',rain:0,wetness:wet});},
  tick(dt){time+=dt;tickMossfenLantern(dt);return mossfenLantern?{age:mossfenLantern.age,frame:mossfenLampFrame(mossfenLantern),noticed:mossfenLantern.noticed,fog:mossfenLantern.fog,investigation:mossfenLantern.investigation}:null;},
  setPhase(phase){state.daytime=Math.floor(state.daytime/180)*180+phase;},
  setActor(p){Object.assign(state,p);},
  draw(){draw();drawMoonlight();drawMossfenNight();},
  getState(){return {x:state.x,y:state.y,health:state.health,energy:state.energy,day:state.daytime};},
  savedNight(){
   const raw=localStorage.getItem('wandererV127PreviewSave');
   return raw?JSON.parse(raw).mossfenLastNight??null:null;
  },
  reloadProof(){
   pageSuspended=true;time+=2000;
   if(!mossfenPost())throw Error('Expected the actual saved lit post');
   this.weather(0);
   return {saved:this.savedNight(),loaded:state.mossfenLastNight,nightsStillHere:Math.floor(state.daytime/180),still: this.tick(1600)};
  },
  poolParity(){
   const p=mossfenPools[0],z=worldZoom(),w=ctx.canvas.width/W,h=ctx.canvas.height/H;
   Object.assign(cam,p);
   const cx=ctx.canvas.width/2,cy=ctx.canvas.height/2;
   const area=()=>ctx.getImageData(cx-51,cy-25,102,50).data;
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
   ctx.setTransform(z*w,0,0,z*h,cx-p.x*z*w,cy-p.y*z*h);
   for(const q of mossfenPools){
    const g=ctx.createRadialGradient(0,0,1,0,0,39);
    g.addColorStop(0,'#436f65d9');g.addColorStop(.69,'#55786ad2');g.addColorStop(.89,'#756e4e88');g.addColorStop(1,'#786f4b00');
    ctx.save();ctx.translate(q.x,q.y);ctx.scale(1,.5);ctx.fillStyle=g;ctx.fillRect(-39,-39,78,78);ctx.restore();
    ctx.save();ctx.strokeStyle='#a3b9a237';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.ellipse(q.x,q.y,23,7,0,.04,2.1);ctx.stroke();
    ctx.beginPath();ctx.ellipse(q.x-5,q.y-4,17,5,0,3.38,5.48);ctx.stroke();ctx.restore();
   }
   const old=area();
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
   ctx.setTransform(z*w,0,0,z*h,cx-p.x*z*w,cy-p.y*z*h);drawMossfenPools();const next=area();
   const cached=mossfenPoolTile;drawMossfenPools();
   ctx.restore();
   let sum=0,max=0,n=0;
   for(let i=0;i<old.length;i+=4)for(let j=0;j<4;j++){
    const a=old[i+j]*(j<3?old[i+3]/255:1),b=next[i+j]*(j<3?next[i+3]/255:1),d=Math.abs(a-b);
    sum+=d;max=Math.max(max,d);n++;
   }
   return {max,mean:sum/n,reused:cached===mossfenPoolTile,size:[cached.width,cached.height]};
  },
  fogProof(){
   mossfenLantern=null;delete state.mossfenLastNight;mossfenVisit=null;mossfenCheckAt=0;
   const post=mossfenPost(),site=mossfenSurvey(post);
   Object.assign(state.weather,{mode:'rain',rain:1,wetness:1,elapsed:3000,until:3010});
   const raining=mossfenFog();updateWeather(60);
   const droplets=mossfenFog();for(let i=0;i<81;i++)updateWeather(60);
   const afterRain=mossfenFog();
   return {raining,droplets,afterRain};
  },
  rescueAttempt(kind){
   mossfenLantern=null;delete state.mossfenLastNight;mossfenVisit=null;mossfenCheckAt=0;
   const post=mossfenPost(),site=mossfenSurvey(post);
   Object.assign(state,{x:site.home.x,y:site.home.y,autonomy:kind!=='manual',energy:kind==='exhausted'?24:44,
    hunger:72,health:98,poisonMs:0,playerInstruction:null});
   Object.assign(incaActor,site.bank,{ready:true});controlledSibling='inca';
   this.weather(kind==='clear'?0:.80);
   this.tick(50);this.tick(1200);const lit=this.tick(1000);
   const starting={x:state.x,y:state.y},travel=[],incaStart={x:incaActor.x,y:incaActor.y};
   for(let i=0;i<35;i++){
    const moved=tickMossfenHaigen(50);
    if(moved)travel.push({x:state.x,y:state.y,dry:mossfenDry(state)});
   }
   const paused=mossfenVisit?.stage||null,nearBank=dist(state,site.bank);
   const fog=lit?.fog,active=!!lit?.investigation;
   if(kind==='cancel'){
    state.autonomy=false;
    const at={x:state.x,y:state.y};const moved=tickMossfenHaigen(50);
    return {paused,moved,cancel:!mossfenVisit,unchanged:dist(state,at)===0};
   }
   if(kind==='guide'&&paused==='wait'){
    for(let i=1;i<=48;i++){
     const t=i/48;
     // This is Inca's real movement integration, not snapping Haigen to a waypoint.
     const tx=incaStart.x+(site.home.x-incaStart.x)*t,ty=incaStart.y+(site.home.y-incaStart.y)*t;
     moveIncaOutside(tx-incaActor.x,ty-incaActor.y,50);
     if(!tickMossfenHaigen(50))break;
     travel.push({x:state.x,y:state.y,dry:mossfenDry(state)});
    }
   }
   return {fog,active,paused,nearBank,reached:dist(state,site.home),incaReached:dist(incaActor,site.home),
    unchanged:dist(starting,state)===0,allDry:travel.every(p=>p.dry),steps:travel.length,health:state.health};
  },
  extinct(){
   const post=mossfenPost();delete state.mossfenLastNight;mossfenLantern=null;mossfenCheckAt=0;
   state.structures=state.structures.filter(p=>p!==post);
   const without=this.tick(2000);
   post.kevLitUntil=state.daytime-1;state.structures.push(post);
   const out=this.tick(2000);
   post.kevLitUntil=state.daytime+25;
   return {without,out};
  },
  visual(){
   Object.assign(cam,{x:2100,y:2440}); draw();drawMoonlight();const before=[...ctx.getImageData(ctx.canvas.width/2,ctx.canvas.height/2,1,1).data];
   drawMossfenNight();const after=[...ctx.getImageData(ctx.canvas.width/2,ctx.canvas.height/2,1,1).data];
   return {before,after};
  },
  pixels(){
   const s=mossfenLantern,p=mossfenLampFrame(s),w=ctx.canvas.width/W,h=ctx.canvas.height/H,z=worldZoom();
   const x=Math.round(w*(W/2+(p.x-cam.x)*z)),y=Math.round(h*(H/2+(p.y-cam.y)*z));
   const l=()=>[...ctx.getImageData(x-4,y-4,9,9).data].filter((_,i)=>i%4!==3);
   draw();drawMoonlight();const base=l();drawMossfenNight();const withLamp=l();
   return withLamp.reduce((a,b,i)=>a+b-base[i],0)/withLamp.length;
  },
 };
`+mark),contentType:'application/javascript'});});
await page.goto(url.href,{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>!!window.mossfenQA&&!!window.__haigenWorldReady);await page.waitForTimeout(1800);
const seq=await page.evaluate(()=>{
 const q=window.mossfenQA,setup=q.setup();if(!setup.s)return {setup};
 q.weather(0);q.setPhase(36);const day=q.tick(16);q.setPhase(65);const dusk=q.tick(1500);
 q.setPhase(148);const before=q.getState(),preMarker=q.savedNight(),first=q.tick(1500),savedOnStart=q.savedNight(),held=q.tick(1100),pulse=q.tick(2900),brightness=q.pixels(),after=q.getState();
 const ignored=q.tick(3000),noReplay=q.tick(3000);
 const poolParity=q.poolParity(),fog=q.fogProof();const attempts=Object.fromEntries(['manual','exhausted','clear','cancel','guide'].map(k=>[k,q.rescueAttempt(k)]));
 const fogPixels=q.visual(),extinct=q.extinct();return {poolParity,preMarker,savedOnStart,extinct,setup,day,dusk,before,first,held,pulse,brightness,after,ignored,noReplay,fog,attempts,fogPixels};
});
console.log(JSON.stringify({width,seq,errors}));
if(!seq.setup.s)throw Error('No safe route/pool found');
assert.equal(seq.day,null);assert.equal(seq.dusk,null);assert.equal(seq.pulse.noticed,false);
assert.ok(seq.brightness>10);
assert.deepEqual(seq.before,seq.after);
assert.equal(seq.ignored,null);assert.equal(seq.noReplay,null);
assert.deepEqual(errors,[]);
assert.equal(seq.preMarker,null);assert.equal(seq.savedOnStart,seq.setup.day);
assert.ok(seq.poolParity.reused&&seq.poolParity.mean<1.4);
assert.deepEqual(seq.extinct,{without:null,out:null});
assert.deepEqual(seq.fog,{raining:false,droplets:false,afterRain:true});
for(const b of ['manual','exhausted','clear'])assert.ok(seq.attempts[b].unchanged,b+' moved Haigen');
assert.deepEqual(seq.attempts.cancel,{paused:'wait',moved:false,cancel:true,unchanged:true});
assert.ok(seq.attempts.guide.active&&seq.attempts.guide.paused==='wait'&&seq.attempts.guide.nearBank<6&&seq.attempts.guide.reached<8&&seq.attempts.guide.allDry&&seq.attempts.guide.health===98);
assert.ok(seq.fogPixels.after[0]>seq.fogPixels.before[0]);
assert.equal(seq.held.frame.x===seq.pulse.frame.x,width>400);
await page.evaluate(()=>{window.mossfenQA.rescueAttempt('guide');window.mossfenQA.visual();});
if(process.env.MOSSFEN_EVIDENCE)await page.screenshot({path:process.env.MOSSFEN_EVIDENCE+'/fog-'+width+'.png'});
await page.reload({waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>!!window.mossfenQA&&!!window.__haigenWorldReady);
const afterReload=await page.evaluate(()=>window.mossfenQA.reloadProof());
assert.deepEqual(afterReload,{saved:seq.setup.day,loaded:seq.setup.day,nightsStillHere:seq.setup.day,still:null});
console.log(JSON.stringify({width,afterReload}));
runs.push({width,seq,afterReload});
await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
