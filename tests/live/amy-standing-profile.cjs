'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8937/haigen.html');
assert.equal(u.hostname,'127.0.0.1');
const out=process.env.AMY_PROFILE_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const baseline=process.env.AMY_BEFORE;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const captures={};
  for(const variant of baseline?['before','after']:['after']){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),src=variant==='before'?fs.readFileSync(baseline,'utf8'):await response.text(),mark=' window.__v127Bridge={';
    assert.equal(src.split(mark).length,2);
    await r.fulfill({response,body:src.replace(mark,`
     window.amyProfileQA={
      ready:()=>amySideIdle.complete&&amySideIdle.naturalWidth>0&&['left','right','up','down'].every(d=>amyFrames.idle[d]&&amyFrames.walk[d]?.length>2),
      pose(dir,moving){
       pageSuspended=true;state.autonomy=false;state.daytime=42;headSeatSession=null;
       const p=amyHome(),a=amyActor;
       if(!p)throw Error('Amy home unavailable');
       Object.assign(a,p,{ready:true,dir,moving,anim:182,room:null});
       cam.x=p.x;cam.y=p.y-74;cameraDetached=true;cameraLastPanAt=performance.now();
       const f=moving?amyFrames.walk[dir][1]:amyFrames.idle[dir];
       const art=rebirthDrawApparel;let call=null;
       rebirthDrawApparel=function(...args){
        if(args[0]===f.c&&args[1]===f.x&&args[2]===f.y&&args[9]===a.x&&args[10]===a.y)
         call=args.slice(1,9);
        return art.apply(this,args);
       };
       try{draw();}finally{rebirthDrawApparel=art;}
       if(!call)throw Error('The real game renderer did not draw Amy');
       const [sx,sy,sw,sh,dx,dy,dw,dh]=call;
       const feet=siblingFrameFeet(f.c,f.x,f.y,f.w,f.h);
       return {sw,sh,dx,dy,dw,dh,x:a.x,y:a.y,anchor:siblingGroundedLeft(a.x,dw,feet)};
      }
     };
    `+mark)});
   });
   await p.goto(u.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.amyProfileQA?.ready(),{},{timeout:65000});
   const rows=[];
   for(const [dir,moving] of [['left',false],['right',false],['left',true],['right',true],['up',false],['down',false]]){
    const row=await p.evaluate(([dir,moving])=>amyProfileQA.pose(dir,moving),[dir,moving]);
    assert.equal(row.dh,178);assert.equal(row.dy+row.dh,row.y);assert.equal(row.dx,row.anchor);
    const stretch=row.dw/(row.dh*row.sw/row.sh);
    if(variant==='after'||moving||dir==='up'||dir==='down')assert.ok(Math.abs(stretch-1)<1e-9,JSON.stringify({dir,moving,variant,stretch}));
    else assert.ok(stretch>=1.15&&stretch<=1.52,{dir,stretch});
    if(out&&!moving&&['left','right'].includes(dir))await p.screenshot({path:path.join(out,`${width}-${dir}-${variant}.png`)});
    rows.push({dir,moving,...row});
   }
   captures[variant]=rows;
   assert.deepEqual(errors,[]);await p.close();
  }
  if(baseline)assert.deepEqual(captures.after.slice(2),captures.before.slice(2),'walking and front/back poses retain their exact placement');
  console.log(width+'×'+height+' '+JSON.stringify({before:captures.before?.slice(0,2).map(r=>r.dw),after:captures.after.slice(0,2).map(r=>r.dw)}));
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
