const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8778/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),body=await response.text();
    const mark=' window.__v127Bridge={';assert.ok(body.includes(mark));
    await r.fulfill({response,body:body.replace(mark,`
    window.inviteQA={
     setup(){
      const best=[];
      for(let iy=3;iy<=10;iy++)for(let ix=-10;ix<=10;ix++){
       const x=cottage.x+ix*28,y=cottage.y+iy*28;
       const p={x,y},q={x:x+63,y:y+5};
       if(![p,q].every(o=>incaLand(o.x,o.y)&&!campDanger(o.x,o.y))||campfireAt(x,y,130)||dist(p,firstFire)<130||foodStore?.ready&&dist(p,foodStore)<145||dist(p,artCart)<125)continue;
       if(!best.length||Math.hypot(ix,iy)<best[0].r)best[0]={p,q,r:Math.hypot(ix,iy)};
      }
      const {p,q}=best[0];
      // Isolate the sibling invitation from another genuine resident's
      // higher-priority Ask Brian prompt as he moves across camp.
      // Exact P466 also intermittently opened Brian's real invitation.
      if(dist(p,brianHomeFoot)<300)throw Error('Brian fixture not far enough');
      Object.assign(brianActor,{...brianHomeFoot,inside:true,ready:true,wait:90000,path:[],moving:false});
      Object.assign(state,{...p,autonomy:false,daytime:30,resting:false,health:100,energy:95,hunger:95,playerInstruction:null,divineGoals:{}});
      Object.assign(incaActor,{...q,ready:true,room:null,napping:false,nightRest:false,activity:null,route:null,target:null,petSearchAge:0,foodPause:100000});
      Object.assign(incaMind().needs,{energy:95,hunger:95,health:100});
      incaMindRestored=true;incaStudy=null;siblingTalk=null;siblingExpedition=null;incaLeisure=null;haigenLeisure=null;
      campChoreClaims.clear();controlledSibling='haigen';cam.x=p.x;cam.y=p.y;
     },
     busy(v){incaActor.activity=v?{directed:true}:null;},
     tired(v){incaMind().needs.energy=v?20:95;},
     screen(){const b=gameCanvas.getBoundingClientRect(),z=worldZoom();return {x:b.x+(W/2+(incaActor.x-cam.x)*z)*b.width/W,y:b.y+(H/2+(incaActor.y-45-cam.y)*z)*b.height/H};},
     phase(){return chosenCampCompanion.phase;},
     wantsParty(){
      state.autonomy=true;nextSiblingInvite=0;let calls=0,seed=311;const old=Math.random;
      Math.random=()=>{calls++;if(calls<=2)return .75;seed=seed*16807%2147483647;return .05+.68*seed/2147483647;};
      try{const m=incaMind(),ok=siblingExpeditionTick(50,incaActor,m,m.needs);return {ok,leader:siblingExpedition?.leader||null};}
      finally{Math.random=old;state.autonomy=false;}
     },
     invitedWhileBusy(){this.busy(true);const result=this.wantsParty();this.busy(false);return result;}
    }; window.__v127Bridge={`)});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.inviteQA,{},{timeout:60000});
   await page.evaluate(()=>inviteQA.setup());
   await page.evaluate(()=>inviteQA.tired(true));
   if(width<500){
    await page.getByRole('button',{name:'Ask Inca',exact:true}).tap();
   }else{
    const target=await page.evaluate(()=>inviteQA.screen());await page.touchscreen.tap(target.x,target.y);
   }
   await page.locator('#modalBody').getByText('Inca needs food, rest or healing first.',{exact:true}).waitFor();
   assert.equal(await page.locator('#companionInvite').count(),0);
   await page.locator('#closeBtn').tap();
   await page.evaluate(()=>{inviteQA.tired(false);inviteQA.busy(true);});
   await page.getByRole('button',{name:'Ask Inca',exact:true}).tap();
   await page.locator('#modalBody').getByText('Inca is busy with another request right now.',{exact:true}).waitFor();
   await page.locator('#closeBtn').tap();
   await page.evaluate(()=>inviteQA.busy(false));
   await page.getByRole('button',{name:'Ask Inca',exact:true}).tap();
   await page.locator('#companionInvite').tap();
   assert.equal(await page.evaluate(()=>inviteQA.phase()),'following');
   await page.getByRole('button',{name:'Ask Inca',exact:true}).tap();
   await page.locator('#companionDismiss').tap();
   assert.equal(await page.evaluate(()=>inviteQA.phase()),'returning');
   await page.waitForFunction(()=>inviteQA.phase()==='idle',{}, {timeout:12000});
   await page.evaluate(()=>inviteQA.setup());
   assert.deepEqual(await page.evaluate(()=>inviteQA.invitedWhileBusy()),{ok:false,leader:null});
   assert.deepEqual(await page.evaluate(()=>inviteQA.wantsParty()),{ok:true,leader:'haigen'});
   assert.deepEqual(errors,[]);
   console.log('PASS nearby touch and autonomous Haigen invitations',width,height);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
