'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
  assert.equal(source.split(mark).length,2);
  await r.fulfill({response,body:source.replace(mark,`
   window.bankQA={
    find(){
     // Select independently of the behavior being tested: a player can stand
     // inland, a straight escape enters water, and a useful dry side path exists.
     const bank=(x,y)=>rbWoodland(x,y)&&!woodlandDeerBlocked(x,y)&&campDistance(x,y)>campProtectionRadius+110;
     const vec=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));
     const spots=[];
     for(let x=285;x<=920;x+=8)for(let y=610;y<=1070;y+=8)if(bank(x,y))spots.push({x,y});
     spots.sort((a,b)=>Math.hypot(a.x-601,a.y-863)-Math.hypot(b.x-601,b.y-863));
     for(const start of spots)for(const v of vec){
      if(![14,22,31].some(l=>!woodlandDeerDry(start.x-v.x*l,start.y-v.y*l)))continue;
      const threat={x:start.x+v.x*116,y:start.y+v.y*116};
      if(!autoStand(threat.x,threat.y))continue;
      for(const turn of vec){
       const end={x:start.x+turn.x*145,y:start.y+turn.y*145};
       if(dist(end,threat)<188||!Array.from({length:15},(_,i)=>bank(start.x+turn.x*(i+1)*9.6,start.y+turn.y*(i+1)*9.6)).every(Boolean))continue;
       return {start,threat,end};
      }
     }
     return null;
    },
    play(f,wet=false,calm=false){
     pageSuspended=true;time=5000;state.daytime=54;state.autonomy=false;
     Object.assign(state,calm?{x:2500,y:2500}:f.threat);incaActor.ready=false;workshopPlan().departed=true;
     Object.assign(companions[1],{x:2400,y:2100});cam.x=601;cam.y=863;
     const start=wet?this.wet(f.start):f.start,d={...start,homeX:start.x,homeY:start.y,targetX:start.x,targetY:start.y,
      gait:0,walking:false,face:1,placed:true,phase:0,pause:0,scaredUntil:0,alertUntil:0};
     woodlandDeer.splice(0,woodlandDeer.length,d);
     let wetSteps=0,flatFright=0,maxStep=0,maxGap=0,first=null,graze=false,min=Infinity,overlaps=0;
     for(let i=0;i<79;i++){const old={x:d.x,y:d.y};time+=50;updateWoodlandDeer(50);
      first??={x:d.x,y:d.y};wetSteps+=d.placed&&!woodlandDeerDry(d.x,d.y)?1:0;
      const gap=dist(d,state);min=Math.min(min,gap);maxGap=Math.max(maxGap,gap);graze||=d.pause>=1200;
      if(time<d.scaredUntil&&gap<175&&d.pause>=1000)flatFright++;
      if(campDistance(d.x,d.y)<campProtectionRadius+100)overlaps++;
      if(i||!wet)maxStep=Math.max(maxStep,dist(old,d));
     }
     draw();
     return {first,wetSteps,flatFright,maxStep,maxGap,graze,overlaps,placed:d.placed,end:{x:d.x,y:d.y}};
    },
    wet(start){
     for(let r=10;r<=64;r+=2)for(let i=0;i<16;i++){
      const t=i*Math.PI/8,p={x:start.x+Math.cos(t)*r,y:start.y+Math.sin(t)*r};
      if(rbWoodland(p.x,p.y)&&!woodlandDeerDry(p.x,p.y))return p;
     }
     return start;
    }
   };
  `+mark)});
 });
 const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8890/haigen.html';
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.bankQA,null,{timeout:70000});
 const f=await p.evaluate(()=>bankQA.find());assert.ok(f,'real dry escape along wreck bank');
 const result=await p.evaluate(f=>({bank:bankQA.play(f),wet:bankQA.play(f,true),calm:bankQA.play(f,false,true)}),f);
 if(process.env.DEER_CAPTURE){await p.evaluate(f=>bankQA.play(f),f);await p.screenshot({path:process.env.DEER_CAPTURE+'/'+width+'-real-bank.png'});}
 console.log(JSON.stringify({width,height,f,...result}));
 for(const row of Object.values(result)){assert.ok(row.placed);assert.equal(row.wetSteps,0);assert.equal(row.overlaps,0);assert.ok(row.maxStep<8);}
 assert.ok(result.calm.graze,'calm woodland grazing remains');
 if(!process.env.BASELINE){assert.equal(result.bank.flatFright,0);assert.ok(result.bank.maxGap>=180,JSON.stringify(result.bank));}
 assert.deepEqual(errors,[]);await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
