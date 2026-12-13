'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace(mark,`
    window.saltglassRouteQA={frame(who){
     const [x,y]=dunesLandingFootpath[3],a=who==='inca'?incaActor:state;
     Object.assign(a,{x,y});
     Object.assign(cam,{x,y});cameraDetached=false;focusGameSiblingCamera(a);
    },check(who){
     const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
     if(gap(dunesLandingFootpath.at(-1),dunePassTrail[0])!==0)throw Error('Landing route no longer joins Saltglass trail');
     const points=[...dunesLandingFootpath,...dunePassTrail.slice(1)].map(([x,y])=>({x,y})),first=points[0],a=who==='inca'?incaActor:state;
     if(gap(dunesLandingFootpath[0],[dunesFerryPorts.dunes.x,dunesFerryPorts.dunes.y])!==0)throw Error('Trail must start at the actual pier');
     controlledSibling=who;state.autonomy=false;state.resting=false;state.daytime=53;
     state.skiffAtSea=false;state.raftAfloat=false;
     Object.assign(a,first,who==='inca'?{ready:true,room:null,target:null,route:null,napping:false}:{});
     Object.assign(cam,first);cameraDetached=false;
     let dryChecks=0,minDepth=Infinity,travel=0,legs=0;
     const clear=(x,y)=>{
      const width=dist({x,y},first)<45?5:12;
      for(const [dx,dy] of [[0,0],[width,0],[-width,0],[0,width],[0,-width]]){
       dryChecks++;if(!dunePassFoot(x+dx,y+dy))return false;
      }return true;
     };
     for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],n=Math.ceil(dist(a,b)/8);
      for(let j=0;j<=n;j++)if(!clear(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n))return {blocked:i,at:j,points};
     }
     const go=list=>{
      try{for(const p of list){
       let reached=false;
       for(let i=0;i<340;i++){
        const d=dist(a,p);if(d<6){reached=true;break;}
        const scale=Math.min(1,d/7),dx=(p.x-a.x)/d*scale,dy=(p.y-a.y)/d*scale;
        const before={x:a.x,y:a.y};
        if(who==='inca'){moveIncaOutside(dx*5.5,dy*5.5,32);}
        else{joy.x=dx;joy.y=dy;update(32);}
        travel+=dist(before,a);minDepth=Math.min(minDepth,islandDepth(a.x,a.y));
        if(!dunePassFoot(a.x,a.y))throw Error('Undry or obstructed foot at '+a.x+','+a.y);
        if(duneBasinVisit?.who===who&&dist(a,p)<25&&dist(p,duneBasinAPI.PASS)<1){reached=true;break;}
       }
       if(!reached)return {want:p,at:{x:a.x,y:a.y}};
       legs++;
      }}finally{joy.x=joy.y=0;}
      return null;
     };
     let landed=true;
     if(who==='haigen'){
      const {x,y}=dunesFerryPorts.saltwick;
      Object.assign(state,{x,y,dunesFerryBerth:'saltwick'});
      landed=dunesFerryInteract()&&dunesFerryTrip?.to==='dunes';
      for(let i=0;i<450&&dunesFerryTrip;i++)tickDunesFerry(50);
      landed=landed&&!dunesFerryTrip&&state.dunesFerryBerth==='dunes'&&dist(state,first)<1;
     }
     const outward=go(points.slice(1));
     const entered=duneBasinVisit?.who===who||(!outward&&dunePassNear()&&enterDuneBasin()&&duneBasinVisit?.who===who);
     if(entered&&!duneBasinAPI.nearExit(duneBasinVisit)){
      const v=duneBasinVisit,roomRoute=duneBasinAPI.route(v,duneBasinAPI.ARCH)||[];
      for(const target of roomRoute){
       for(let i=0;i<220&&dist(v,target)>5&&!duneBasinAPI.nearExit(v);i++){
        const d=dist(v,target),n=Math.min(5,d);
        Object.assign(v,duneBasinAPI.move(v,(target.x-v.x)*n/d,(target.y-v.y)*n/d));
       }
       if(duneBasinAPI.nearExit(v))break;
      }
     }
     const leave=entered&&duneBasinAPI.nearExit(duneBasinVisit)&&leaveDuneBasin(),back=leave?go(points.slice(0,-1).reverse()):null;
     const finish={x:a.x,y:a.y};let sailedHome=true;
     if(who==='haigen'){
      sailedHome=dunesFerryInteract()&&dunesFerryTrip?.to==='saltwick';
      for(let i=0;i<450&&dunesFerryTrip;i++)tickDunesFerry(50);
      sailedHome=sailedHome&&!dunesFerryTrip&&dist(state,dunesFerryPorts.saltwick)<1;
     }
     return {outward,entered,leave,back,landed,sailedHome,legs,expected:2*(points.length-1),dryChecks,minDepth,travel,finish,first};
    }}; `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:100000});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.saltglassRouteQA,null,{timeout:70000});
  const result=await page.evaluate(w=>saltglassRouteQA.check(w),who);
  assert.ok(result.landed&&result.sailedHome&&result.entered&&result.leave&&result.outward===null&&result.back===null&&result.legs===result.expected
   &&result.dryChecks>1800&&result.minDepth>75&&result.travel>5900
   &&Math.hypot(result.finish.x-result.first.x,result.finish.y-result.first.y)<6,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS dry ferry landing to Saltglass Pass, with Basin and ferry round trips',width,height,who,result);
  if(process.env.DUNE_AUDIT_SCREEN){
   await page.evaluate(w=>saltglassRouteQA.frame(w),who);
   await page.waitForTimeout(500);
   await page.screenshot({path:process.env.DUNE_AUDIT_SCREEN+'/'+width+'.png'});
  }
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
