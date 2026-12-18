'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8955/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});page.setDefaultTimeout(10000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response,body:s.replace(mark,`
    window.studioQA={
     setup(){
      state.autonomy=false;state.daytime=45;state.wood=2;
      for(const b of [...beasts,...regionalWildlife])if(hostileWildlife(b))b.residentRepelledUntil=time+600000;
      const p=landingSite();p.restored=true;p.repairStage=3;finishSharedHome();prepareLandingHall(p);
      const f=campDoorFoot(campDoorAdapters().find(d=>d.id==='hall'));if(!f)throw Error('No dry studio steps');
      controlledSibling='inca';Object.assign(incaActor,f,{ready:true,room:null,napping:false,moving:false});incaMind().position={...f,room:null};incaMindRestored=true;
      Object.assign(cam,f);cameraReleaseAt=Infinity;cameraDetached=false;
      incaMind().needs.energy=44;delete incaMind().artView;
      atelier.works=[
       {id:11,seed:290,kind:1,title:'River study',artist:'inca',price:5,day:1},
       {id:12,seed:235,kind:0,title:'At the oak',artist:'inca',price:4,day:1},
       {id:13,seed:123,kind:2,title:'Mushroom glade',artist:'inca',price:6,day:1},
       {id:14,seed:142,kind:3,title:'Twilight sketch',artist:'inca',price:4,day:1},
       {id:15,seed:205,kind:3,title:'Sold piece',artist:'inca',price:4,day:1,buyer:'Orla'},
       {id:16,seed:112,kind:0,title:'Haigen’s work',artist:'haigen',price:4,day:1}];
      atelier.next=25;delete atelier.incaDraft;atelier.incaProgress=0;delete atelier.studio;
      const b=shipStairBounds(p),r=gameCanvas.getBoundingClientRect(),z=worldZoom(),x=(b.left+b.right)/2,y=(b.top+b.bottom)/2;
      return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];
     },
     view(){return {room:campDoorRoom?.kind||null,pose:campDoorRoom?.studioPose||null,who:campDoorRoom?.who||null,
      width:incaStudioFrame?.w||0,stage:longshipStage(landingSite()),works:atelier.works.map(w=>[w.id,w.title,w.artist,w.buyer||null]),
      walls:incaStudioShown().map(w=>w?.id||null),layout:incaStudioData(),draft:atelier.incaDraft?.id||null,
      stock:state.wood,gold:incaMind().coins,energy:incaMind().needs.energy,lit:incaStudioFireLit(),
      memory:incaMind().memories.slice(-4),other:[state.x,state.y]};},
     near(id){
      const p=incaStudioSpot(id),v=campDoorRoom;
      const q=[.058,.067,.053,.074,.032,.041].map(d=>({x:p.x,y:p.y+d})).find(q=>incaStudioClear(q.x,q.y));
      if(!q||v?.kind!=='hall')throw Error('No standing spot at '+id);
      Object.assign(v,q);Object.assign(state.campDoorVisit,q);return incaStudioNearest();
     },
     ticks(n){for(let i=0;i<n;i++){time+=50;incaStudioTick(campDoorRoom,50,false);}return this.view();},
     save(){save();}
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.studioQA,null,{timeout:60000});
  const by=(n)=>page.getByRole('button',{name:n,exact:true}),read=()=>page.evaluate(()=>studioQA.view()),near=id=>page.evaluate(id=>studioQA.near(id),id),interact=()=>page.locator('#interactBtn').tap(),close=()=>page.locator('#closeBtn').tap();
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const door=await page.evaluate(()=>studioQA.setup());
  const before=await read();
  await page.touchscreen.tap(...door);
  await page.waitForFunction(()=>studioQA.view().room==='hall'&&studioQA.view().width>100);
  const entered=await read();assert.equal(entered.who,'inca');assert.equal(entered.stage,3);assert.deepEqual(entered.other,before.other);
  assert.deepEqual(entered.walls,[14,13,12]);
  assert.equal(await near('shelf'),'shelf');await interact();
  await page.getByRole('heading',{name:'Arrange Inca’s studio',exact:true}).waitFor();
  await by('Move hay bed · Spot 1').tap();
  await page.locator('[data-studio-wall="0"]').selectOption('11');
  assert.equal((await read()).layout.bed,1);
  assert.equal((await read()).walls[0],11);
  await close();

  assert.equal(await near('fire'),'fire');await interact();
  await by('Light hearth · 1 wood').tap();
  assert.equal((await read()).stock,1);assert.equal((await read()).lit,true);
  assert.equal(await near('bed'),'bed');await interact();
  assert.equal((await read()).pose,'rest');
  const e=(await read()).energy;assert.ok((await page.evaluate(()=>studioQA.ticks(120))).energy>e+5);
  await interact();assert.equal((await read()).pose,null);

  assert.equal(await near('stool'),'stool');await interact();
  const study=await read();assert.equal(study.pose,'paint');assert.equal(study.draft,25);
  const painted=await page.evaluate(()=>studioQA.ticks(230));
  assert.equal(painted.pose,'sit');assert.equal(painted.draft,null);
  assert.ok(painted.works.some(w=>w[0]===25&&w[2]==='inca'));
  assert.ok(painted.walls.includes(25));
  await interact();

  assert.equal(await near('fire'),'fire');await interact();
  const candidates=page.locator('[data-studio-discard]');
  assert.ok(await candidates.count()>0);
  assert.equal(await candidates.filter({hasText:'Sold piece'}).count(),0);
  assert.equal(await candidates.filter({hasText:'Haigen’s work'}).count(),0);
  const chosen=(await candidates.first().innerText()).match(/“(.*)”/)[1];
  const kept=await read();await candidates.first().tap();await by('Keep it').tap();
  assert.deepEqual((await read()).works,kept.works);
  await candidates.first().tap();await by('Burn this study').tap();
  const burned=await read();
  assert.equal(burned.works.length,kept.works.length-1);assert.ok(!burned.works.some(w=>w[1]===chosen));
  assert.equal(burned.gold,kept.gold);assert.equal(burned.stock,kept.stock);
  assert.ok(burned.energy>kept.energy);assert.ok(burned.memory.some(m=>m.thought.includes(chosen)&&m.thought.includes('Next time')));
  if(process.env.STUDIO_EVIDENCE)await page.screenshot({path:process.env.STUDIO_EVIDENCE+'/inca-studio-'+width+'.png'});
  await page.evaluate(()=>studioQA.save());await page.reload({waitUntil:'domcontentloaded'});await ready();
  const saved=await read();assert.equal(saved.room,'hall');assert.equal(saved.who,'inca');
  assert.deepEqual(saved.layout,burned.layout);assert.deepEqual(saved.works,burned.works);
  assert.deepEqual(saved.walls,burned.walls);assert.equal(saved.stock,burned.stock);
  assert.deepEqual(errors,[]);
  console.log('PASS Inca’s real studio entry, placement, walls, paint, sleep, fire, deliberate discard and reload',width,height);
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
