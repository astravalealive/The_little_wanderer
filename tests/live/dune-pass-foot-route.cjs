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
    window.saltglassRouteQA={check(who){
     const points=dunePassTrail.map(([x,y])=>({x,y})),first=points[0],a=who==='inca'?incaActor:state;
     controlledSibling=who;state.autonomy=false;state.resting=false;state.daytime=53;
     state.skiffAtSea=false;state.raftAfloat=false;
     Object.assign(a,first,who==='inca'?{ready:true,room:null,target:null,route:null,napping:false}:{});
     Object.assign(cam,first);cameraDetached=false;
     let dryChecks=0,minDepth=Infinity,travel=0,legs=0;
     const clear=(x,y)=>{
      for(const [dx,dy] of [[0,0],[12,0],[-12,0],[0,12],[0,-12]]){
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
     return {outward,entered,leave,back,legs,expected:2*(points.length-1),dryChecks,minDepth,travel,finish:{x:a.x,y:a.y},first};
    }}; `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.saltglassRouteQA,null,{timeout:70000});
  const result=await page.evaluate(w=>saltglassRouteQA.check(w),who);
  assert.ok(result.entered&&result.leave&&result.outward===null&&result.back===null&&result.legs===result.expected
   &&result.dryChecks>900&&result.minDepth>75&&result.travel>3500
   &&Math.hypot(result.finish.x-result.first.x,result.finish.y-result.first.y)<6,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS dry Saltglass Pass approaches in both directions',width,height,who,result);
  if(process.env.DUNE_AUDIT_SCREEN)await page.screenshot({path:process.env.DUNE_AUDIT_SCREEN+'/'+width+'.png'});
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
