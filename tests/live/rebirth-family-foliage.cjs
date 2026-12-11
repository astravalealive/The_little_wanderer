'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const hook=`
 window.familyFoliageQA={
  ready:()=>!!(grandparents.sites&&woodlandLeafSprites.length),
  run(){
   const saved={cam:{...cam},zoom:cameraZoom, detached:cameraDetached,survey:chartSurvey,clock:time,tufts:rebirthMeadowTufts,camp:rebirthCampTufts,all:rebirthAllMeadowTufts,paint:rebirthMeadowPaintList,last:rebirthMeadowLast,pockets:rebirthLooseLeafPockets,tracks:rebirthLooseLeafTracks.map(x=>({...x}))};
   const people=[state,incaActor,amyActor,brianActor,grandBook.actors.kev,grandBook.actors.nanny];
   const positions=people.map(a=>({x:a.x,y:a.y,moving:a.moving,ready:a.ready}));
   const poses=['kev','nanny'].map(id=>grandparents.runtime[id].pose);
   const z=()=>worldZoom(),out=[];
   try{
    cameraZoom=1.14;cameraDetached=false;chartSurvey=false;
    for(const a of people)Object.assign(a,{x:4000,y:4000});
    for(const [i,id] of ['brian','kev','nanny'].entries()){
     const a=people[3+i],rt=grandparents.runtime[id];
     const move=v=>{if(rt)rt.pose=v?'walk':'sit';else Object.assign(a,{ready:true,moving:v});};
     for(const walk of [false,true]){
      a.x=4000;a.y=4000;move(walk);time+=1000;
      rebirthMeadowTufts=rebirthCampTufts=rebirthAllMeadowTufts=rebirthMeadowPaintList=null;rebirthMeadowLast=null;rebirthLooseLeafPockets=rebirthBuildLooseLeaves();
      for(const tr of rebirthLooseLeafTracks)tr.at=null;
      const root=rebirthMeadowRoots.find(t=>t[2]>=23&&t[1]>=1170&&t[1]<=1420&&autoStand(t[0],t[1]+4));
      if(!root)throw Error('no dry grass fixture');
      Object.assign(cam,{x:root[0],y:root[1]});
      if(!rebirthMeadowStep(z(),time)&&rebirthWoodlandMode)throw Error(JSON.stringify({root,cam,z:z(),W,H,chartSurvey,cameraDetached}));
      a.x=root[0];a.y=root[1]-2;time+=60;
      rebirthMeadowStep(z(),time);
      const t=rebirthMeadowTufts?.find(p=>p.x===root[0]&&p.y===root[1]);
      let grass=0,front=false,recovered=0;
      if(t){grass=t.pressure;front=t.front;}
      a.x=4000;a.y=4000;
      for(let j=0;j<12;j++){time+=50;rebirthMeadowStep(z(),time);}
      if(t)recovered=t.pressure;
      const p=rebirthLooseLeafPockets.find(p=>p.leaves.some(l=>[-14,14].every(dx=>rebirthLeafGround(l.x+dx,l.y))));
      if(!p)throw Error('no dry leaf crossing');
      const leaf=p.leaves.find(l=>[-14,14].every(dx=>rebirthLeafGround(l.x+dx,l.y)));
      Object.assign(cam,{x:p.x,y:p.y});
      a.x=leaf.x-14;a.y=leaf.y;time+=100;rebirthLooseLeafAdvance(z(),time);
      a.x=leaf.x+14;time+=55;rebirthLooseLeafAdvance(z(),time);
      const flew=!!leaf.flight;
      time+=700;rebirthLooseLeafAdvance(z(),time);
      out.push({id,walk,grass,front,recovered,flew,settled:!leaf.flight,dry:rebirthLeafGround(leaf.x,leaf.y),baseCount:rebirthMeadowTufts?.length||0});
      a.x=4000;a.y=4000;move(false);
     }
    }
   }finally{
    Object.assign(cam,saved.cam);cameraZoom=saved.zoom;cameraDetached=saved.detached;chartSurvey=saved.survey;time=saved.clock;
    rebirthMeadowTufts=saved.tufts;rebirthCampTufts=saved.camp;rebirthAllMeadowTufts=saved.all;rebirthMeadowPaintList=saved.paint;rebirthMeadowLast=saved.last;rebirthLooseLeafPockets=saved.pockets;
    for(const [i,a] of people.entries()){
     a.x=positions[i].x;a.y=positions[i].y;
     for(const k of ['moving','ready'])if(positions[i][k]!==undefined)a[k]=positions[i][k];
    }
    for(const [i,id] of ['kev','nanny'].entries())grandparents.runtime[id].pose=poses[i];
    for(const [i,t] of rebirthLooseLeafTracks.entries()){for(const k of Object.keys(t))delete t[k];Object.assign(t,saved.tracks[i]);}
   }
   return out;
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,mode] of [[390,844,'woodland'],[844,390,'woodland'],[1024,768,'woodland'],[844,390,'reduce'],[844,390,'classic']]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:mode==='reduce'?'reduce':'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response:a,body:s.replace(mark,hook+mark)});});
  const u=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(u.hostname,'127.0.0.1');u.searchParams.set('rebirth',mode==='classic'?'classic':'woodland');
  await p.goto(u.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.familyFoliageQA?.ready(),null,{timeout:65000});
  const out=await p.evaluate(()=>familyFoliageQA.run());
  console.log(JSON.stringify({width,height,mode,out}));
  assert.equal(out.length,6);
  for(const r of out){
   const active=mode==='woodland'&&r.walk;
   assert.equal(r.front,active);assert.equal(r.flew,active);assert.ok(r.settled&&r.dry);
   if(active){assert.ok(r.grass>.2&&r.recovered<r.grass*.1);assert.ok(r.baseCount>=110&&r.baseCount<=120);}
   else assert.equal(r.grass,0);
  }
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
