'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8925/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=process.env.WEBKIT_EXE?await webkit.launch({executablePath:process.env.WEBKIT_EXE}):await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace(mark,`
    window.mainFireQA={
     ready:()=>campfireArt.every(i=>i.complete&&i.naturalWidth)&&woodlandHearthArt.complete&&woodlandHearthArt.naturalWidth===840&&fishRoastArt.complete&&fishRoastArt.naturalWidth,
     setup(night=false){
      const f=campsiteFire()||{...firstFire,kind:'campfire'};
      if(!state.structures.includes(f))state.structures.push(f);
      Object.assign(f,{loaded:false,lit:false,fuel:0});
      Object.assign(state,{x:f.x,y:f.y+82,wood:10,woodStored:0,autonomy:false,resting:false,daytime:night?122:54,emberCookset:'installed'});
      focusGameSiblingCamera(state);cam.x=f.x;cam.y=f.y-12;
     },
     target(dy=-7,dx=0){
      const f=campsiteFire(),r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {x:r.left+(W/2+(f.x+dx-cam.x)*z)*r.width/W,y:r.top+(H/2+(f.y-cam.y+dy)*z)*r.height/H};
     },
     overlap(){
      const f=campsiteFire(),a=grandBook.actors.kev,r=grandparents.runtime.kev;
      const q={x:f.x+25,y:f.y+20};
      if(!grandStand(q.x,q.y))throw Error('Test resident needs dry footing outside the ring');
      Object.assign(a,q,{food:100,energy:100});
      Object.assign(r,{task:null,pose:'idle',dir:'down',retry:state.residentClock+60000});
      draw();
      const h=campCheckInHits.find(h=>h.name==='Grandad Kev');
      const overlaps=(dx,dy)=>!!h&&Math.abs(f.x+dx-h.x)<=h.halfW&&f.y+dy>=h.y-h.height&&f.y+dy<=h.y+4;
      return {fire:overlaps(0,-7),flame:overlaps(0,-104),side:overlaps(40,-78),standing:!mainHearthBlocks(a.x,a.y)};
     },
     dismiss(){close();},
     upperFocus(){
      // Freeze only the test's rendered camera/actor positions to hit
      // the exact upper point already accepted by the ordinary fire hitbox.
      pageSuspended=true;silenceWorldToast();draw();
      const f=campsiteFire(),h=campCheckInHits.find(q=>q.name==='Grandad Kev');
      return {overlap:!!h&&Math.abs(f.x-h.x)<=h.halfW&&f.y-122>=h.y-h.height&&f.y-122<=h.y+4,point:this.target(-122)};
     },
     thaw(){silenceWorldToast();pageSuspended=false;},
     toastReport(){return {text:document.getElementById('toast').innerText,show:document.getElementById('toast').classList.contains('show'),panel:document.getElementById('overlay').classList.contains('open'),fire:this.status()};},
     status(){const f=campsiteFire();return {wood:state.wood,loaded:fireLoaded(f),lit:f.lit,x:f.x,y:f.y};},
     fishPrep(){
      const f=campsiteFire();
      state.fish=1;state.food=10;state.fishRoast=null;state.hunger=100;state.autonomy=false;
      Object.assign(state,{x:f.x,y:f.y+82});
      focusGameSiblingCamera(state);
     },
     fish(over){
      const f=campsiteFire(),p=state.fishRoast;
      if(over&&p){p.elapsed=over-10;fishRoastTick(25);}
      const original=ctx.drawImage,frames=[];
      ctx.drawImage=function(a,...q){if(a===fishRoastArt)frames.push(q);return original.call(this,a,...q);};
      try{drawFishRoast();}finally{ctx.drawImage=original;}
      return {frames,stage:fishRoastStage(),fish:state.fish,food:state.food,roasting:!!p,w:fishRoastArt.naturalWidth/4,h:fishRoastArt.naturalHeight,fire:[f.x,f.y]};
     },
     footing(){
      pageSuspended=true;
      const f=campsiteFire(),y=f.y-49;
      state.autonomy=false;state.resting=false;
      const start={x:f.x+111,y},goal={x:f.x-111,y};
      const props=[headSeatPoint(),nannyBoxPoint(),grandparents.sites?.cook,grandparents.sites?.nannySeat].filter(Boolean);
      const proof={centre:blockedBySolid(f.x,y),edges:[start,goal,{x:f.x,y:f.y+70}].map(q=>mainHearthBlocks(q.x,q.y)),props:props.map(q=>mainHearthBlocks(q.x,q.y))};
      Object.assign(incaActor,start,{ready:true,room:null});
      moveIncaOutside(-135,0,50,false);
      proof.incaGap=incaActor.x-f.x;proof.incaDry=incaLand(incaActor.x,incaActor.y);
      controlledSibling='haigen';Object.assign(state,start);
      autoResetNav();autoRouteRetryAt=0;blockedAutoGoals.clear();awakeningRoutes.clear();
      let visited=false,arrived=false;
      for(let i=0;i<250;i++){
       time+=32;
       if(autoTravel(goal,32,16,.14)){arrived=true;break;}
       if(mainHearthBlocks(state.x,state.y))visited=true;
      }
      proof.arrived=arrived;proof.coals=!visited;
      Object.assign(state,{x:f.x,y});mainHearthOccupantCheck=-Infinity;
      const stock=state.wood;clearMainHearthOccupants();
      proof.escaped=autoStand(state.x,state.y)&&dist(state,{x:f.x,y})<=102;
      const player={x:1476,y:1764},blue={x:f.x+78,y:f.y-16};
      proof.screenshotFoot=mainHearthBlocks(player.x,player.y);
      proof.screenshotCat=!blueHearthClear(blue.x,blue.y);
      Object.assign(state,player);Object.assign(bluePet,blue,{ready:true,sheltered:false});
      const oldPost={kind:'trailLantern',id:'kev-camp-post-2',kevPost:true,kevBurns:3,lit:false,x:1478,y:1915};
      const playerPost={kind:'trailLantern',id:'player-preserved-lamp',x:1564,y:1940,lit:true};
      state.structures.push(oldPost,playerPost);
      mainHearthPostCheck=-Infinity;mainHearthOccupantCheck=-Infinity;clearMainHearthOccupants();
      proof.playerClear=autoStand(state.x,state.y)&&!mainHearthBlocks(state.x,state.y)&&dist(state,player)<85;
      proof.catClear=blueClear(bluePet.x,bluePet.y)&&dist(bluePet,blue)<122;
      proof.warmSpots=blueFireOffsets(f).map(([x,y])=>blueHearthClear(f.x+x,f.y+y));
      proof.postClear=!kevHearthPostObscures(oldPost.x,oldPost.y)&&oldPost.kevBurns===3;
      proof.playerPostUnchanged=playerPost.x===1564&&playerPost.y===1940;
      proof.woodUnchanged=state.wood===stock;
      proof.stock=stock===state.wood;pageSuspended=false;
      return proof;
     },
     motion(){
      const f=campsiteFire(),original={lit:f.lit,clock:time},draw=ctx.drawImage,cel=[];
      try{
       f.lit=true;
       ctx.drawImage=function(i,x,y,...args){if(i===woodlandHearthArt&&y>=224)cel.push([x,y]);};
       for(const stamp of [0,112,4*112,7*112]){time=stamp;drawRealisticMainHearth(f);}
      }finally{f.lit=original.lit;time=original.clock;ctx.drawImage=draw;}
      return cel;
     },
     measure(){
      const f=campsiteFire(),origin={x:f.x,y:f.y},other={...f,x:f.x+210};
      const poses=[{loaded:false,lit:false},{loaded:true,lit:false},{loaded:true,lit:true}];
      const draw=ctx.drawImage,report=[];
      for(const fire of [f,other]){
       const old={...fire};
       const all=[];
       for(const pose of poses){
        const slots=[];Object.assign(fire,pose);
        ctx.drawImage=function(i,...a){if(campfireArt.includes(i)){const [x,y,w,h]=a.slice(-4);slots.push([campfireArt.indexOf(i),x-fire.x,y-fire.y,w,h]);}else if(i===woodlandHearthArt){const [sx,sy]=a,[x,y,w,h]=a.slice(-4);slots.push([sy>=224?'flame':sx===0?'ring':sy===112?'char':'wood',x-fire.x,y-fire.y,w,h]);}};
        try{drawLayeredCampfire(fire);}finally{ctx.drawImage=draw;}
        all.push(slots);
       }
       Object.assign(fire,old);
       report.push({frames:all,light:campfireNightLight(fire,0).slice(1,3).map((v,i)=>i?v:v-fire.y)});
      }
      const s={...state};
      try{
       state.x=f.x+65;state.y=f.y-75;
       report.push(campfireArtOpacity(f,true),campfireArtOpacity(f,false),origin);
      }finally{state.x=s.x;state.y=s.y;}
      return report;
     }
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&mainFireQA.ready(),undefined,{timeout:65000});
  await p.evaluate(()=>mainFireQA.setup());
  const [main,other,near,normal,xy]=await p.evaluate(()=>mainFireQA.measure());
  assert.deepEqual(main.frames,[[['ring',-78,-108,156,108]],[['ring',-78,-108,156,108],['wood',-42.5,-79,85,54]],[['ring',-78,-108,156,108],['char',-42.5,-79,85,54],['flame',-52,-133,104,108]]]);
  assert.deepEqual(other.frames,[[[0,-45,-74.5,90,74.5]],[[0,-45,-74.5,90,74.5],[1,-25,-61,50,36]],[[0,-45,-74.5,90,74.5],[2,-26.5,-83,53,58]]]);
  assert.deepEqual(main.light,[-24,328]);assert.deepEqual(other.light,[-18,245]);assert.equal(near,1);assert.equal(normal,1);
  assert.deepEqual(await p.evaluate(()=>mainFireQA.motion()),[[0,224],[210,224],[0,442],[630,442]]);
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await p.evaluate(()=>mainFireQA.motion()),[[0,224],[0,224],[0,224],[0,224]]);
  await p.emulateMedia({reducedMotion:'no-preference'});
  async function tap(){const q=await p.evaluate(()=>mainFireQA.target());await p.touchscreen.tap(q.x,q.y);}
  if(out)await p.screenshot({path:path.join(out,`fire-cold-${width}.png`)});
  const overlapping=await p.evaluate(()=>mainFireQA.overlap());
  assert.deepEqual(overlapping,{fire:true,flame:true,side:true,standing:true});
  await tap();assert.deepEqual(await p.evaluate(()=>mainFireQA.status()),{wood:7,loaded:true,lit:false,...xy});
  await p.evaluate(()=>mainFireQA.overlap());
  await tap();assert.deepEqual(await p.evaluate(()=>mainFireQA.status()),{wood:7,loaded:true,lit:true,...xy});
  const kev=await p.evaluate(()=>{mainFireQA.overlap();return mainFireQA.target(-78,40);});
  await p.touchscreen.tap(kev.x,kev.y);
  await p.getByRole('heading',{name:'Grandad Kev',exact:true}).waitFor({timeout:5000});
  await p.evaluate(()=>mainFireQA.dismiss());
  if(out)await p.screenshot({path:path.join(out,`fire-day-${width}.png`)});
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&mainFireQA.ready());
  assert.deepEqual(await p.evaluate(()=>mainFireQA.status()),{wood:7,loaded:true,lit:true,...xy});
  if(out){
   await p.evaluate(()=>{mainFireQA.setup(true);});
   await tap();await tap();
   await p.screenshot({path:path.join(out,`fire-night-${width}.png`)});
  }
  await p.evaluate(()=>{mainFireQA.fishPrep();mainFireQA.overlap();});
  const upper=await p.evaluate(()=>mainFireQA.upperFocus());
  assert.ok(upper.overlap,'Valid upper flame has a resident check-in behind it');
  assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,upper.point),'game');
  await p.touchscreen.tap(upper.point.x,upper.point.y);
  const report=await p.evaluate(()=>mainFireQA.toastReport());
  assert.ok(report.show&&/campfire is burning/i.test(report.text)&&!report.panel,JSON.stringify(report));
  assert.equal(report.fire.lit,true);assert.equal(report.fire.wood,7);
  await p.evaluate(()=>mainFireQA.thaw());
  // Repeat at the original point through the normal running frame.
  const flame=await p.evaluate(()=>mainFireQA.target(-104));
  assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,flame),'game');
  await p.touchscreen.tap(flame.x,flame.y);
  await p.waitForFunction(()=>/campfire is burning/i.test(document.getElementById('toast').innerText));
  const interact=p.locator('#interactBtn');
  await p.waitForFunction(()=>document.getElementById('interactBtn')?.getAttribute('aria-label')==='Cook at fire');
  await interact.tap();
  const raw=await p.evaluate(()=>mainFireQA.fish());
  const warming=await p.evaluate(()=>mainFireQA.fish(15000));
  const cooked=await p.evaluate(()=>mainFireQA.fish(30000));
  assert.equal(raw.fish,0);assert.equal(raw.food,10);
  assert.deepEqual([raw.stage,warming.stage,cooked.stage],[0,1,2]);
  for(const [stage,q] of [raw,warming,cooked].entries()){
   const [sx,sy,sw,sh,x,y,w,h]=q.frames[0];
   assert.deepEqual([sx,sy,sw,sh],[stage*raw.w,0,raw.w,raw.h]);
   assert.deepEqual([x,y,w,h],raw.frames[0].slice(4));
   assert.ok(Math.abs(x+w*.67-raw.fire[0])<.01);
   assert.ok(Math.abs(y+h*.985-raw.fire[1]-1)<.01);
  }
  if(out)await p.screenshot({path:path.join(out,`fish-aligned-${width}.png`)});
  await interact.tap();
  const collected=await p.evaluate(()=>mainFireQA.fish());
  assert.equal(collected.roasting,false);assert.equal(collected.food,11);assert.equal(collected.fish,0);
  await p.evaluate(()=>mainFireQA.fishPrep());
  await interact.tap();
  const burnt=await p.evaluate(()=>mainFireQA.fish(75000));
  assert.equal(burnt.stage,3);
  assert.deepEqual(burnt.frames[0].slice(0,4),[3*raw.w,0,raw.w,raw.h]);
  assert.deepEqual(burnt.frames[0].slice(4),raw.frames[0].slice(4));
  await interact.tap();
  const discarded=await p.evaluate(()=>mainFireQA.fish());
  assert.equal(discarded.roasting,false);assert.equal(discarded.food,10);assert.equal(discarded.fish,0);

  const footing=await p.evaluate(()=>mainFireQA.footing());
  assert.ok(footing.centre&&footing.incaGap>=86&&footing.incaDry&&footing.arrived&&footing.coals&&footing.escaped&&footing.stock,JSON.stringify(footing));
  assert.ok(footing.screenshotFoot&&footing.screenshotCat&&footing.playerClear&&footing.catClear&&footing.postClear&&
    footing.playerPostUnchanged&&footing.woodUnchanged&&footing.warmSpots.every(Boolean),JSON.stringify(footing));
  assert.ok([...footing.edges,...footing.props].every(v=>!v),JSON.stringify(footing));
  assert.deepEqual(errors,[]);
  console.log('PASS shared fish and stake anchor through cooking and exactly one collected fish',width,height);
  console.log('PASS main hearth scales, unchanged portable fire, solid stone ring, cat and authored post clearance, touch fuel/light and reload',width,height);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
