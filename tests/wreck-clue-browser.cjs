'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8766';
const source=fs.readFileSync(require('node:path').join(__dirname,'../haigen-engine-v588.js'),'utf8');
const marker=' window.__v127Bridge={';
assert.equal(source.split(marker).length,2);
const hooks=`
window.wreckClueTest={
 set(mode){
  const p=landingSite();
  state.autonomy=false;state.resting=false;state.returnReport=[];state.campClearingDone=true;
  close();cameraDetached=false;chartSurvey=false;cameraReleaseAt=-Infinity;
  const a=mode==='inca'?incaActor:state;controlledSibling=mode==='inca'?'inca':'haigen';
  if(mode==='inca')Object.assign(incaActor,{ready:true,napping:false,room:null});
  const x=p.x+10,y=p.y+(mode==='far'?680:280);
  Object.assign(a,{x,y});Object.assign(cam,{x,y});setCameraZoom(1);
  return {p:{x:p.x,y:p.y},x,y};
 },
 snap(){
  const a=controlledSibling==='inca'?incaActor:state;
  const p=state.forgottenLanding,q=rebirthSalvageArt?.art;
  return {x:a.x,y:a.y,cx:cam.x,cy:cam.y,zoom:cameraZoom,scene:!!chartIndoors(),
   detached:cameraDetached,active:!!landingClueLook,clue:!!landingClueContext(),
   stairs:{x:W/2+(p.x-cam.x)*worldZoom(),y:H/2+(p.y+184-cam.y)*worldZoom()},
   seen:landingClueSeen,shore:q?.shore,shoreY:p?.y+270,dry:walkingLakeLevel(a.x,a.y),danger:campDanger(a.x,a.y)};
 }
};
`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXE, headless:true,args:['--no-sandbox']});
 try {
  for(const [layout,v,mode,action,reducedMotion] of [
   ['phone',{width:390,height:844},'haigen','peek','no-preference'],
   ['tablet',{width:1024,height:768},'inca','peek','reduce'],
   ['landscape',{width:844,height:390},'haigen','dismiss','no-preference']
  ]){
   const p=await b.newPage({viewport:v,isMobile:true,hasTouch:true,reducedMotion});
   const faults=[];
   p.on('pageerror',e=>faults.push(e.message));
   await p.route('**/haigen-engine-v588.js?*',r=>r.fulfill({contentType:'application/javascript',body:source.replace(marker,hooks+marker)}));
   if(process.env.JSZIP_FILE)await p.route('**/jszip@*/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE}));
   await p.goto(base+'/haigen.html',{waitUntil:'domcontentloaded',timeout:90000});
   await p.waitForFunction(()=>window.wreckClueTest&&window.__haigenWorldReady,null,{timeout:90000});
   const card=p.locator('#landingClue'),read=()=>p.evaluate(()=>wreckClueTest.snap());
   await p.evaluate(()=>wreckClueTest.set('far'));
   await p.waitForTimeout(350);assert.equal(await card.isVisible(),false);
   await p.evaluate(w=>wreckClueTest.set(w),mode);
   try{await card.waitFor({state:'visible',timeout:20000});}
   catch(e){console.error(layout,await read(),await p.locator('#worldError').textContent(),faults);throw e;}
   const before=await read();
   await p.waitForFunction(()=>{
  const e=document.getElementById('landingClue');
  if(!e)return false;
  const b=e.getBoundingClientRect();return b.width>0&&b.height>0;
 });
 const box=await card.boundingBox();
   assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=v.width+1&&box.y+box.height<=v.height+1,JSON.stringify({layout,box}));
   const stairsHit=await p.evaluate(()=>{
    const q=wreckClueTest.snap().stairs;
    return document.elementFromPoint(q.x,q.y)?.closest('#landingClue')?.id;
   });
   assert.equal(stairsHit,undefined,'clue must never catch the stairs tap');
   if(process.env.QA_SCREENSHOTS)await p.screenshot({path:process.env.QA_SCREENSHOTS+'/'+layout+'.png',timeout:12000});
   const press=card.getByRole('button',{name:action==='peek'?'Check it out':'Not now'});
   assert.ok((await press.boundingBox()).height>=44);
   await press.tap({timeout:5000});
   await card.waitFor({state:'hidden'});
   if(action==='peek'){
    await p.waitForFunction(()=>{const q=wreckClueTest.snap();return q.active&&Math.hypot(q.cx-(q.shore+15),q.cy-q.shoreY)<60;},null,{timeout:1700});
    const looking=await read();
    assert.equal(looking.x,before.x);assert.equal(looking.y,before.y);
    assert.equal(looking.zoom,before.zoom);assert.equal(looking.detached,false);
    if(layout==='phone'){
     await p.keyboard.down('ArrowRight');await p.waitForTimeout(100);await p.keyboard.up('ArrowRight');
     assert.equal((await read()).active,false);
    }else await p.waitForFunction(()=>!wreckClueTest.snap().active);
    await p.waitForFunction(()=>{const q=wreckClueTest.snap();return Math.abs(q.cx-q.x)<155;});
   }else assert.equal((await read()).active,false);
   await p.evaluate(()=>wreckClueTest.set('far'));
   await p.evaluate(w=>wreckClueTest.set(w),mode);await p.waitForTimeout(350);
   assert.equal(await card.isVisible(),false);
   assert.deepEqual(faults,[]);
   console.log(JSON.stringify({layout,mode,action,box,before,after:await read()}));
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
