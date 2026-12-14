'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=require('../fixtures/sibling-camp-save.json');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:9017/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height,mode] of [[393,668,'phone'],[1024,768,'tablet']]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(base=>{if(!sessionStorage.shorefixture){localStorage.setItem('wandererV127PreviewSave',JSON.stringify({...base,daytime:32}));sessionStorage.shorefixture=1;}},base);
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response,body:s.replace(mark,`
    window.wadeQA={
      frame(x,y){Object.assign(incaActor,{x,y,room:null,ready:true,napping:false});focusGameSiblingCamera(incaActor);},
      spot(x,y){return {wade:familyWadeDepth(x,y),lake:walkingLakeLevel(x,y),deep:haigenLakeBasinLevel(x,y),inca:incaWadeStand(x,y),foot:rebirthFootSurface(x,y)};},
      read(){const a=incaActor;return {x:a.x,y:a.y,wade:familyWadeDepth(a.x,a.y),kit:incaFordWardrobe.wet,contacts:rebirthFootContacts.filter(o=>o.lead&&Math.abs(o.y+354)<28).map(o=>o.kind),
       ctrl:controlledSibling,ducks:typeof lakeDucks==='undefined'?null:lakeDucks.length};},
      deepest(){
       let best=null;
       for(let j=-440;j<=440;j+=25)for(let i=-440;i<=440;i+=25){
        const x=lakeDepthPoint.x+i,y=lakeDepthPoint.y+j,q=this.spot(x,y);
        if(!best||q.deep<best.deep)best={x,y,...q};
       }return best;
      },
      stageAdult(id){
       const a=familyFordActor(id),pos={x:a.x,y:a.y},r=familyFordPose(id);
       // Keep staged Amy available while the real menu is opened. Her usual
       // stay-put window uses the resident clock, and a ford walk takes
       // precedence over it. This never changes the production scheduler.
       if(id==='amy')Object.assign(amyTrip,{action:null,completes:0,holdUntil:state.residentClock+10000});
       if(id==='brian')a.wait=2000;
       if(r!==a)Object.assign(r,{pose:'idle',task:null,retry:time+5000});
       Object.assign(incaActor,{x:pos.x+25,y:pos.y+2,ready:true,room:null});focusGameSiblingCamera(a);
       return {pos,elig:familyFordCanInvite(id,incaActor),site:familyFordFind(a)};
      },
      adultStep(id){
       const frames=[];
       let wet=false,contacts=0,highest=0,skipped=false;
       for(let i=0;i<650&&familyFordWalk;i++){
        const f=familyFordWalk,a=f.a,prev={x:a.x,y:a.y},d=familyWadeDepth(a.x,a.y);
        if(i===0)f.prevLead=rebirthFootContacts.length;
         // Follow the walker across the full approach, as a player would during an outing.
         Object.assign(cam,{x:a.x,y:a.y});
        time+=50;tickFamilyFord(id,50);stepRebirthFootContacts(time);
        if(d>.09){wet=true;highest=Math.max(highest,d);contacts=Math.max(contacts,rebirthFootContacts.filter(q=>q.kind==='splash'&&dist(q,a)<110).length);}
        if(dist(a,prev)>5)skipped=true;
        if(f.phase==='pause'&&!frames.length){focusGameSiblingCamera(a);frames.push({x:a.x,y:a.y});break;}
       }
       return {wet,contacts,highest,skipped,frames,phase:familyFordWalk?.phase||'done'};
      },
      adultReturn(id){
       if(!familyFordWalk)return null;
       const f=familyFordWalk;const snapshot=gameSaveSnapshot(),origin={...f.origin};
       for(let i=0;i<650&&familyFordWalk;i++){time+=50;tickFamilyFord(id,50);stepRebirthFootContacts(time);}
       const a=familyFordActor(id),still=familyFordWalk?.phase||null;
       const resume=id==='amy'?snapshot.amyLodging.position:id==='brian'?snapshot.uncleBrian:snapshot.grandparents.actors[id];
       return {still,delta:dist(a,origin),wade:familyWadeDepth(a.x,a.y),saveDelta:dist(resume,origin)};
      },
      pathState(){const y=-354;for(let x=400;x>=-210;x-=4){
        if(familyWadeDepth(x,y)<.01&&incaWadeStand(x,y)&&[-26,-52,-78,-104].every(d=>incaWadeStand(x+d,y))&&familyWadeDepth(x-104,y)>.33)return {x,y};
       }return null;},
      saveNow(){save();},
      artwork(){
       const f=incaFrames.idle.down;if(!f)return null;
       const art=incaFordFrame(f,'down'),a=art.getContext('2d').getImageData(0,0,f.w,f.h).data,
       b=f.c.getContext('2d').getImageData(f.x,f.y,f.w,f.h).data;
       let cloth=0,face=0,alpha=0;
       for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3])alpha++;if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue;if(i/4<f.w*f.h*.46)face++;else cloth++;}
       return {face,alpha,cloth};
      }
    };
   `+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.wadeQA&&document.querySelector('[aria-label="Control Inca"]'),null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const snap=()=>p.evaluate(()=>wadeQA.read()),sample=(x,y)=>p.evaluate(([x,y])=>wadeQA.spot(x,y),[x,y]);
  const reported=await sample(-178,-354);assert.ok(reported.lake>1&&reported.wade>.43&&reported.inca&&reported.foot?.kind==='splash',JSON.stringify(reported));
  const deep=await p.evaluate(()=>wadeQA.deepest());assert.ok(deep.deep<.44&&!deep.inca,JSON.stringify(deep)); 
  const start=await p.evaluate(()=>wadeQA.pathState());assert.ok(start,'clear route from dry bank into screenshot shallows');
  await p.locator('[aria-label="Control Inca"]').tap();
  await p.evaluate(({x,y})=>wadeQA.frame(x,y),start);
  const j=await p.locator('#joy').boundingBox(),c=await p.context().newCDPSession(p),x=j.x+j.width*.5,y=j.y+j.height*.5;
  const steer=async(sign,wait)=>{
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+sign*j.width*.42,y,id:1}]});
   try{await wait();}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  };
  await steer(-1,()=>p.waitForFunction(()=>{const q=wadeQA.read();return q.ctrl==='inca'&&q.wade>.34&&q.kit&&q.contacts.includes('splash');},null,{timeout:27000}));
  const wet=await snap(),art=await p.evaluate(()=>wadeQA.artwork());
  assert.ok(art&&art.cloth>1000&&art.face===0&&art.alpha===0,JSON.stringify(art));
  if(process.env.WADE_CAPTURE)await p.screenshot({path:process.env.WADE_CAPTURE+'-'+mode+'.png'});
  await p.evaluate(()=>wadeQA.saveNow());
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  await p.locator('[aria-label="Control Inca"]').tap();
  assert.ok(Math.hypot((await snap()).x-wet.x,(await snap()).y-wet.y)<15,JSON.stringify({wet,restored:await snap()}));
  await steer(1,()=>p.waitForFunction(()=>{const q=wadeQA.read();return q.x>=-60&&q.wade===0&&!q.kit&&q.contacts.includes('damp');},null,{timeout:27000}));
  if(mode==='tablet')for(const id of ['amy','brian','kev','nanny']){
   const staged=await p.evaluate(id=>wadeQA.stageAdult(id),id);
   console.log('adult staged',id,JSON.stringify(staged));assert.ok(staged.elig&&staged.site,'available resident has a real route: '+id);
   await p.locator('#v127Gear').tap();
   await p.getByRole('button',{name:/Family outing/}).tap();
   await p.locator('[data-ford-id="'+id+'"]').tap();
   const outing=await p.evaluate(id=>wadeQA.adultStep(id),id);
   assert.ok(outing.wet&&outing.contacts>0&&!outing.skipped&&outing.phase==='pause',JSON.stringify({id,outing}));
   if(process.env.WADE_CAPTURE)await p.screenshot({path:process.env.WADE_CAPTURE+'-'+id+'.png'});
   const back=await p.evaluate(id=>wadeQA.adultReturn(id),id);
   assert.ok(back&&!back.still&&back.delta<2&&!back.wade&&back.saveDelta<1,JSON.stringify({id,back}));
   console.log('adult complete',id,JSON.stringify({outing,back}));
  }
  assert.deepEqual(errors,[]);console.log(mode,JSON.stringify({reported,start,wet,dry:await snap(),art,deep}));
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
