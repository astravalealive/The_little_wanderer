'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`
 window.campGrassQA={
  check(){
   const original=rebirthMeadowRoots.slice();
   const layer=document.createElement('canvas');layer.width=layer.height=2600;
   const g=layer.getContext('2d',{willReadFrequently:true});g.drawImage(paintedTrails,0,0);
   const rgba=g.getImageData(0,0,2600,2600).data;
   const roots=rebirthCampMeadowRoots;
   const dry=roots.every(([x,y])=>drySceneryGround(x,y,7)&&autoStand(x,y)&&roadDistance(x,y)>=31&&rgba[(Math.floor(y/3)*2600+Math.floor(x/3))*4+3]<42);
   cameraDetached=false;chartSurvey=false;cameraZoom=1.28;Object.assign(cam,{x:1416,y:1741});
   const reduce=haigenReducedMotion?.matches;
   const pts=[brianActor,grandBook.actors.kev,grandBook.actors.nanny],ids=['brian','kev','nanny'];
   const hit=ids.map(()=>0),samples=ids.map(()=>0),present=ids.map(()=>0);
   state.daytime=48;state.autonomy=false;
   const zoom=worldZoom();
   if(rebirthWoodlandMode&&!reduce){
    for(let i=0;i<3000;i++){
     time+=50;tickBrian(50);grandparents.tick(50,time);
     rebirthMeadowStep(zoom,time);
     if(i%4===0)for(let j=0;j<3;j++){
      const a=rebirthResidentFoliageWalk(ids[j]);if(!a)continue;samples[j]++;
      const p=rebirthCampTufts.slice(j*5,j*5+5).filter(q=>q.visible&&Math.hypot(a.x-q.x,a.y-q.y)<34);
      if(p.length)present[j]++;
      if(p.some(q=>q.pressure>.11))hit[j]++;
     }
    }
   }else{
    // Motion setting check uses boots placed by a tuft, separate from AI evidence.
    Object.assign(brianActor,{x:roots[0][0],y:roots[0][1],moving:true,ready:true});
    rebirthMeadowStep(zoom,time);rebirthMeadowStep(zoom,time+50);
   }
   const active=rebirthCampTufts?.length||0,on=rebirthMeadowPaintList?.length||0;
   const still=rebirthCampTufts?.every(p=>p.pressure===0&&p.wind===0&&p.splay===0)??true;
   Object.assign(cam,{x:3200,y:2300});rebirthMeadowStep(zoom,time+100);
   const cool=rebirthCampTufts?.every(p=>!p.visible&&p.pressure===0)??true;
   return {dry,active,on,hit,samples,present,still,cool,original:original.every((r,i)=>r===rebirthMeadowRoots[i])};
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,mode] of [[844,390,'woodland'],[390,844,'woodland'],[844,390,'reduce'],[844,390,'classic']]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:mode==='reduce'?'reduce':'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,probe+mark)});});
  const u=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(u.hostname,'127.0.0.1');u.searchParams.set('rebirth',mode==='classic'?'classic':'woodland');
  await p.goto(u.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady&&window.campGrassQA,null,{timeout:65000});
  const m=await p.evaluate(()=>campGrassQA.check());console.log(JSON.stringify({width,height,mode,m}));
  assert.ok(m.dry&&m.cool&&m.original);
  if(mode==='classic')assert.equal(m.active,0);
  else{assert.equal(m.active,15);assert.equal(m.on,134);if(mode==='reduce')assert.equal(m.still,true);else assert.ok(m.hit.every(n=>n>0),'all three resident routes contact their verge patch');}
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
