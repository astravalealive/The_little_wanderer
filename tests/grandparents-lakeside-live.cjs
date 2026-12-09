const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
  await r.fulfill({response:res,body:s.replace(k,`window.cottageQA={
   einarCheck(){const p=workshopPlan();const saved={...p};const old={x:state.x,y:state.y};
    Object.assign(p,{metEinar:true,pouch:false,departed:false,built:false,hammer:false,blueprint:false});
    const wp={x:p.x,y:p.y};const a={x:einar.x,y:einar.y};state.daytime=55;
    for(let i=0;i<160;i++)tickEinar(50);
    const moved=dist(a,einar);
    state.x=775;state.y=2300;const rejected=!findEinarPouch();
    state.x=EINAR_POUCH_SITE.x;state.y=EINAR_POUCH_SITE.y;const dry=incaLand(state.x,state.y),found=findEinarPouch(),duplicate=!findEinarPouch();
    const collision=workshopExteriorBlocked(p.x+90,p.y-35),door=incaLand(p.x,p.y+30);
    cam.x=p.x;cam.y=p.y-61;cameraDetached=true;chartSurvey=true;draw();
    Object.assign(p,saved);Object.assign(state,old);return {wp,moved,rejected,dry,found,duplicate,collision,door};},
   preview(){state.daytime=52;state.campClearingDone=true;state.gardenTier=5;state.autonomy=false;grandBook.chair=true;grandBook.house={x:1920,y:1502,stage:2};grandBook.supplies={wood:1,stone:1};grandRelocationChecked=false;repairGrandHomePlot();const h=grandBook.house;cam.x=h.x;cam.y=h.y-65;cameraDetached=true;chartSurvey=true;draw();return {house:h,art:grandConstructionArt.complete&&grandConstructionArt.naturalWidth===1200};},
   build(){state.daytime=52;state.campClearingDone=true;state.wood=0;state.stone=0;state.gardenTier=5;state.autonomy=false;const fire=campsiteFire();if(fire){fire.lit=true;fire.loaded=true;fire.fuel=1200;}else state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:1200});
    grandBook.chair=true;grandBook.house={x:1920,y:1502,stage:2};grandBook.supplies={wood:1,stone:1};grandHomePlot=null;grandHomePlotRetry=0;grandRelocationChecked=false;
    repairGrandHomePlot();const moved={...grandBook.house};const stock={...grandBook.supplies};const safe=!grandOverlapsKitchenGarden(moved)&&grandHomePlotSafe(moved);
    cam.x=moved.x;cam.y=moved.y;draw();
    Object.assign(grandBook.actors.kev,{x:1391,y:1730,energy:99,food:99});
    Object.assign(grandparents.runtime.kev,{task:null,retry:0});
    const stages=[];for(let i=0;i<4500;i++){state.residentClock+=100;time+=100;grandparents.tick(100,state.residentClock);
     const stage=grandBook.house?.stage;if(stage!==undefined&&!stages.includes(stage))stages.push(stage);if(stage===3)break;}
    state.daytime=120;for(let i=0;i<600;i++){state.residentClock+=100;time+=100;grandparents.tick(100,state.residentClock);}const indoors=['kev','nanny'].map(grandIsIndoors);const o=grandHomeObject();let block=false,entry=false,dry=false;
    if(o){block=blockedBySolid(o.x,o.y-20); dry=incaLand(o.x,o.y+39);cam.x=o.x;cam.y=o.y;draw();
     state.x=o.x;state.y=o.y+38;entry=visitTappedBuilding(o.x,o.y-25);draw();}
    return {moved,stock,safe,stages,block,entry,dry,indoors,house:grandBook.house,wood:state.wood,stone:state.stone,inside:visitorBuilding?.id,kev:grandBook.actors.kev};},
   reload(){return {house:grandBook.house,wood:state.wood,stone:state.stone};}
  };`+k)});
 });
 await p.goto('http://127.0.0.1:8768/haigen.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.cottageQA,null,{timeout:65000});
 const einar=await p.evaluate(()=>cottageQA.einarCheck());console.log('Einar',JSON.stringify(einar));assert.deepEqual(einar.wp,{x:2738,y:2006});assert.ok(einar.moved>20&&einar.rejected&&einar.dry&&einar.found&&einar.duplicate&&einar.collision&&einar.door);await p.screenshot({path:"/tmp/einar100-"+width+".png"});const preview=await p.evaluate(()=>cottageQA.preview());assert.ok(preview.art);await p.screenshot({path:"/tmp/kev99-stage-"+width+".png"});const out=await p.evaluate(()=>cottageQA.build());console.log(width,height,JSON.stringify(out));
 assert.deepEqual(out.stages,[2,3]);assert.ok(out.safe);assert.deepEqual(out.stock,{wood:1,stone:1});assert.deepEqual(out.moved,{x:852,y:2202,stage:2});assert.ok(out.block&&out.dry&&out.entry);assert.deepEqual(out.indoors,[true,true]);assert.equal(out.inside,280019);assert.equal(out.wood,0);assert.equal(out.stone,0);
 await p.screenshot({path:'/tmp/grandparents-gather-'+width+'.png'});
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.cottageQA,null,{timeout:65000});
 const loaded=await p.evaluate(()=>cottageQA.reload());assert.deepEqual(loaded.house,out.house);assert.equal(loaded.wood,out.wood);assert.equal(loaded.stone,out.stone);assert.deepEqual(errors,[]);
 await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
