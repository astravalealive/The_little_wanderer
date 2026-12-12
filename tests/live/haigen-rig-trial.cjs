'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html');
assert.equal(base.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];let rigRequests=0;
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(r.url().includes('/assets/haigen-rigged-walk.webp'))rigRequests++;});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(s.includes(mark));
    await r.fulfill({response,body:s.replace(mark,`
     window.rigWalkQA={
      state(){return {x:state.x,y:state.y,dir:playerMotion.dir,rig:window.__haigenSpriteProbe,tool:state.equipped};},
      prepare(){
       state.autonomy=false;state.clothingLevel=1;state.tools.torch=1;state.equipped='hands';state.resting=false;
       for(let x=945;x<=2135;x+=28)for(let y=1100;y<=1980;y+=28){
        if(expandedRegion(x,y)||![-120,-60,0,60,120].every(u=>[-120,-60,0,60,120].every(v=>autoStand(x+u,y+v)&&familyWadeDepth(x+u,y+v)===0)))continue;
        Object.assign(state,{x,y});cam.x=x;cam.y=y;look.x=look.y=0;cameraDetached=false;chartSurvey=false;
        renderHotbar();return [x,y];
       }
       throw Error('No test clearing found');
      }
     };
    `+mark)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rigWalkQA,null,{timeout:45000});
   await p.goto(base.href,{waitUntil:'domcontentloaded'});await ready();
   await p.evaluate(()=>rigWalkQA.prepare());
   await p.waitForTimeout(300);
   assert.equal(rigRequests,0,'ordinary game does not request the atlas');
   const url=new URL(base);url.searchParams.set('haigenRig','1');
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   const center=await p.evaluate(()=>rigWalkQA.prepare());
   await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen-rigged-walk',null,{timeout:12000});
   const stick=await p.locator('#joy').boundingBox();assert.ok(stick,'central touch stick');
   const cd=await p.context().newCDPSession(p);
   const x=stick.x+stick.width/2,y=stick.y+stick.height/2,r=stick.width*.36;
   const touch=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
   const used={};
   for(const [dir,dx,dy] of [['right',1,0],['down',0,1],['left',-1,0],['up',0,-1]]){
    const start=await p.evaluate(()=>rigWalkQA.state());
    await touch('touchStart',[{x,y,id:1}]);
    await touch('touchMove',[{x:x+r*dx,y:y+r*dy,id:1}]);
    const seen=new Set();
    try{
     for(let i=0;i<22;i++){
      await p.waitForTimeout(28);
      const v=await p.evaluate(()=>rigWalkQA.state());
      if(v.rig.source==='haigen-rigged-walk'&&v.rig.dir===dir&&v.rig.frame>0){
       assert.equal(v.rig.mirrored,false);
       assert.ok(Math.abs(v.rig.ground-v.y-7)<1,'same sole anchor');
       seen.add(v.rig.frame);
      }
      if(seen.size>=4&&((v.x-start.x)*dx+(v.y-start.y)*dy)>35)break;
     }
    }finally{await touch('touchEnd',[]);}
    const after=await p.evaluate(()=>rigWalkQA.state());
    assert.ok(((after.x-start.x)*dx+(after.y-start.y)*dy)>35,JSON.stringify({dir,start,after,center}));
    assert.ok(seen.size>=4,JSON.stringify({dir,seen:[...seen],after}));
    used[dir]=[...seen];
    await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen-rigged-walk'&&window.__haigenSpriteProbe.frame===0,null,{timeout:10000});
   }
   await p.locator('#hotbar [data-equip="torch"]').tap();
   await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen_green_eyes'&&window.__haigenSpriteProbe.gripOverlay==='torch',null,{timeout:10000});
   await p.locator('#hotbar [data-equip="hands"]').tap();
   await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen-rigged-walk',null,{timeout:10000});
   assert.equal(rigRequests,1);
   assert.deepEqual(errors,[]);
   if(process.env.RIG_QA_OUT){fs.mkdirSync(process.env.RIG_QA_OUT,{recursive:true});await p.screenshot({path:process.env.RIG_QA_OUT+'/'+width+'-game.jpg',quality:87});}
   console.log(width,height,'real joystick travel, anchored feet, eight-phase atlas and normal torch fallback',JSON.stringify(used));
   await p.close();
  }
 }finally{await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
