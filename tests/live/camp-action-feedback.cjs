'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=user-gesture-required'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['phone',390,844],['iPad',1024,768],['landscape',844,390]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
   if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'text/javascript'}));
   await p.route('**/camp-action-audio.js?*',async r=>{
    const rs=await r.fetch();const src=await rs.text();
    await r.fulfill({response:rs,body:src+`
     window.campSoundCalls=[];
     {const factory=window.HaigenCampActionAudio;
      window.HaigenCampActionAudio={...factory,create(){const snd=factory.create();return {...snd,play(c,m,k){const ok=snd.play(c,m,k);if(ok)window.campSoundCalls.push(k);return ok;}};}};
     }
    `});
   });
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const rs=await r.fetch(),src=await rs.text(),marker=' window.__v127Bridge={';assert.ok(src.includes(marker));
    await r.fulfill({response:rs,body:src.replace(marker,`
      let testFire;
      window.campUIQA={
       setup(){
        state.autonomy=false;state.resting=false;state.daytime=74;state.wood=12;state.woodStored=0;state.tools.axe=1;state.berries=4;
        state.hunger=100;state.health=100;state.energy=100;state.fish=0;state.fishRoast=null;
        const x=firstFire.x,y=firstFire.y;Object.assign(amyActor,{x:1100,y:1320,ready:true,target:null,wait:1e6});
        state.structures=state.structures.filter(f=>f.kind!=='campfire');
        testFire={id:'test-campfire',kind:'campfire',x,y,loaded:false,lit:false,fuel:0};
        state.structures.push(testFire);state.x=cam.x=x;state.y=cam.y=y+48;
        cameraDetached=true;cameraLastPanAt=performance.now();equipTool('axe');silenceWorldToast();
       },
       walk(){
        for(let dx=0;dx<240;dx+=8)for(let dy=0;dy<220;dy+=8){
         const x=firstFire.x+155+dx,y=firstFire.y-158+dy;
         let legal=true;for(let a=0;a<86;a+=5)if(blockedBySolid(x+a,y)||!drySceneryGround(x+a,y,4)){legal=false;break;}
         if(legal){
          state.x=cam.x=x;state.y=cam.y=y;state.autonomy=false;state.resting=false;cameraLastPanAt=performance.now();
          campActionAudio.reset();
          return {x,y};
         }
        }
        throw Error('No dry test path in camp.');
       },
       state(){return {wood:state.wood,fire:testFire,food:state.food,playing:soundCtx?.state,mode:soundMode,x:state.x,uiError:window.__v127UIError};}
      };
    `+marker)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.campUIQA,null,{timeout:75000});
   await p.evaluate(()=>campUIQA.setup());
   const act=p.locator('#interactBtn'),tool=p.locator('#useBtn');
   await p.waitForFunction(()=>document.querySelector('#interactBtn').getAttribute('aria-label')==='Fuel fire');
   assert.equal(await tool.getAttribute('aria-label'),'Chop');
   assert.equal(await tool.locator('svg').count(),1);
   assert.equal(await act.locator('kbd').isVisible(),false,'do not show unexplained controller letters on a touch-only screen');
   for(const button of [act,tool]){
    const area=await button.boundingBox();assert.ok(area.height>=44&&area.width>=88&&area.x+area.width<=width&&area.y+area.height<=height,JSON.stringify(area));
   }
   for(const id of ['#joy','.hotbar','.v127-utilities','#v127Gear']){
    const near=await p.locator(id).first().boundingBox();
    if(!near)continue;
    for(const button of [act,tool]){const a=await button.boundingBox();
     assert.ok(a.x+a.width<=near.x||a.x>=near.x+near.width||a.y+a.height<=near.y||a.y>=near.y+near.height,id+' overlaps action dock '+JSON.stringify({a,near}));
    }
   }
   if(process.env.CAMP_FEEDBACK_QA_OUT){fs.mkdirSync(process.env.CAMP_FEEDBACK_QA_OUT,{recursive:true});await p.screenshot({path:process.env.CAMP_FEEDBACK_QA_OUT+'/'+profile+'-camp.png'});}
   await act.tap();
   await p.waitForFunction(()=>campUIQA.state().fire.loaded&&document.querySelector('#interactBtn').getAttribute('aria-label')==='Light fire',null,{timeout:8000}).catch(async e=>{console.log(await p.evaluate(()=>({snap:campUIQA.state(),label:document.querySelector('#interactBtn').textContent,modal:document.querySelector('#modalBody').textContent})));throw e});
   assert.equal((await p.evaluate(()=>campUIQA.state())).wood,9);
   await act.tap();await p.waitForFunction(()=>campUIQA.state().fire.lit);
   await p.locator('#v127Gear').tap();
   const sound=p.locator('#v127Sound');assert.equal(await sound.textContent(),'Sound: off');
   await sound.tap();await p.waitForFunction(()=>campUIQA.state().playing==='running'&&campUIQA.state().mode===1);
   await p.locator('#v127CloseSettings').tap();
   const coords=await p.evaluate(()=>campUIQA.walk());
   await p.keyboard.down('ArrowRight');await p.waitForFunction(x=>campUIQA.state().x>=x+52,coords.x);await p.keyboard.up('ArrowRight');
   await p.waitForFunction(()=>campSoundCalls.some(x=>['grass','trail','shallow','plank'].includes(x)));
   const walked=await p.evaluate(()=>campSoundCalls.length);
   await p.locator('#v127Gear').tap();await sound.tap();await sound.tap();
   await p.waitForFunction(()=>campUIQA.state().mode===0&&campUIQA.state().playing!=='running');
   await p.locator('#v127CloseSettings').tap();
   const muted=await p.evaluate(()=>campUIQA.walk());
   await p.keyboard.down('ArrowRight');await p.waitForFunction(x=>campUIQA.state().x>=x+52,muted.x);await p.keyboard.up('ArrowRight');
   assert.equal(await p.evaluate(()=>campSoundCalls.length),walked,'mute prevents further surface sounds');
   assert.equal((await p.evaluate(()=>campUIQA.state())).uiError,undefined);
   assert.deepEqual(errors,[]);
   console.log(profile+': contextual real fire input, thumb layout, gesture audio, walking footsteps and mute pass');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
