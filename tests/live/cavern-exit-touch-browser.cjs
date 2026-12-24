'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8968/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height,deviceScaleFactor] of [[390,844,3],[1024,768,2],[844,390,3]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
   await r.fulfill({response:a,body:s.replace(k,`
   window.caveExitQA={
    ready:()=>mountainArt.complete&&!!mountainArt.naturalWidth,
    near(who){
     pageSuspended=true;state.autonomy=false;state.resting=false;close();controlledSibling=who;cameraDetached=false;chartSurvey=false;trollDoorCooldown=0;
     if(who==='inca')Object.assign(incaActor,{ready:true,room:null,doorWait:0,moving:false});
     const a=who==='inca'?incaActor:state,p=trollStumpHome;Object.assign(a,{x:p.x,y:p.y+38});
     if(!autoStand(a.x,a.y)||!incaLand(a.x,a.y))throw Error('unsafe threshold');
     requestMountainArt();const door={x:p.x,y:p.y-65},targetY=Math.min(H/2,H-225);
     Object.assign(cam,{x:door.x,y:door.y+(H/2-targetY)/worldZoom()});
     const r=gameCanvas.getBoundingClientRect(),point=[r.left+r.width/2,r.top+targetY*r.height/H];
     return {point,hit:document.elementFromPoint(...point)===gameCanvas,position:[a.x,a.y]};
    },
    proof(){
     const w=ctx.canvas.width,h=ctx.canvas.height,sc=Math.min(w/1536,h/1024)*3.2,original={x:mountainPlayer.x,y:mountainPlayer.y},rows=[];
     for(const [x,y] of [[140,280],[1400,925],[790,800],[790,850],[790,900],[790,960],[790,975]]){
      Object.assign(mountainPlayer,{x,y});const old={sc,x:Math.min(0,Math.max(w-1536*sc,w/2-x*sc)),y:Math.min(0,Math.max(h-1024*sc,h/2-y*sc))},next=mountainView();rows.push({x,y,old,next});
     }
     Object.assign(mountainPlayer,original);return rows;
    },
    exit(){
     Object.assign(mountainPlayer,{x:790,y:975});mountainTransition=0;
     if(!mountainWalkable(mountainPlayer.x,mountainPlayer.y))throw Error('exit apron not walkable');
     drawMountain();
     const r=gameCanvas.getBoundingClientRect(),v=mountainView(),bw=gameCanvas.width,bh=gameCanvas.height,point=[r.left+(v.x+790*v.sc)*r.width/bw,r.top+(v.y+995*v.sc)*r.height/bh],el=document.elementFromPoint(...point);
     return {point,element:el?.id||el?.className||el?.tagName,hit:el===gameCanvas,prompt:mountainPrompt(),view:v,dimensions:[r.width,r.height]};
    },
    info(){
     const a=controlledSibling==='inca'?incaActor:state;
     return {inside:mountainInside,who:controlledSibling,visit:incaVisit?.kind||null,dry:autoStand(a.x,a.y)&&incaLand(a.x,a.y),position:[a.x,a.y]};
    }
   };
   `+k)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.caveExitQA,null,{timeout:65000});
  const result=[];
  for(const who of ['haigen','inca']){
   const entry=await p.evaluate(w=>caveExitQA.near(w),who);assert.ok(entry.hit,JSON.stringify({width,height,entry}));
   await p.waitForFunction(()=>caveExitQA.ready(),null,{timeout:25000});await p.touchscreen.tap(...entry.point);
   const inside=await p.evaluate(()=>caveExitQA.info());assert.equal(inside.inside,true,JSON.stringify({who,entry,inside}));if(who==='inca')assert.equal(inside.visit,'mountain');
   const camera=await p.evaluate(()=>caveExitQA.proof());
   for(const v of camera){assert.equal(v.old.sc,v.next.sc);assert.equal(v.old.x,v.next.x);assert.ok(v.next.y<=v.old.y+1e-6);if(v.y<=840||v.x===1400||v.x===140)assert.equal(v.old.y,v.next.y);}
   const exit=await p.evaluate(()=>caveExitQA.exit());assert.equal(exit.prompt,'Leave the cavern');assert.ok(exit.hit,JSON.stringify({width,height,who,exit}));
   if(process.env.CAPTURE_DIR){fs.mkdirSync(process.env.CAPTURE_DIR,{recursive:true});await p.screenshot({path:path.join(process.env.CAPTURE_DIR,width+'x'+height+'-'+who+'.png'),scale:'css'});}
   await p.touchscreen.tap(...exit.point);const after=await p.evaluate(()=>caveExitQA.info());assert.equal(after.inside,false,JSON.stringify({exit,after}));assert.equal(after.visit,null);assert.equal(after.dry,true);
   result.push({who,entry,exit,after,unchangedOutsideApproach:true});
  }
  assert.deepEqual(errors,[]);console.log('PASS',width,height,deviceScaleFactor,JSON.stringify(result));await p.close();
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
