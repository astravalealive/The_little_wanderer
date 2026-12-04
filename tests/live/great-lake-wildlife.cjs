'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
assert.equal(url.pathname+url.search,'/haigen.html');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:process.env.WILDLIFE_QA_PHONE?{width:390,height:844}:{width:1024,height:768},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v[0-9]+\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    const paints={beaver:0,otter:0,lodge:0,eating:0,diving:0,adultArt:0,kitArt:0,otterArt:0,catchArt:0,walkArt:0,swimArt:0,cartwheel:0,wrongGait:0,otterCartwheel:0,otterWalk:0,otterWrongGait:0};
    let paintingBeaver=null,paintingOtter=null;
    const originalImageDraw=ctx.drawImage.bind(ctx);
    ctx.drawImage=(img,...rest)=>{
     if(img instanceof HTMLImageElement&&img.src.includes('great-lake-swimmers.png')&&rest.length===8){
      if(rest[1]===0)paints[rest[0]===240?'kitArt':'adultArt']++;
      else if(rest[1]===58)paints[rest[0]===240?'catchArt':'otterArt']++;
     }
     if(img instanceof HTMLImageElement&&img.src.includes('great-lake-beaver-directions.png')&&rest.length===8){
      paints[rest[1]>=188?'walkArt':'swimArt']++;
      const t=ctx.getTransform();
      if(Math.abs(t.b)+Math.abs(t.c)>1e-5||t.d<=0)paints.cartwheel++;
      if(!paintingBeaver||((rest[1]>=188)!==(mountainRiverDistance(paintingBeaver.x,paintingBeaver.y)>=0)))paints.wrongGait++;
      paints[paintingBeaver?.kit?'kitArt':'adultArt']++;
     }
     if(paintingOtter&&img instanceof HTMLImageElement&&rest.length===8){
      const detailedOtter=img.src.includes('great-lake-otter-directions.png');
      if(detailedOtter||img.src.includes('great-lake-swimmers.png')){
       const t=ctx.getTransform(),walking=detailedOtter&&rest[1]>=184;
       if(Math.abs(t.b)+Math.abs(t.c)>1e-5||t.d<=0)paints.otterCartwheel++;
       if(walking)paints.otterWalk++;
       if(detailedOtter&&rest[1]===92)paints.catchArt++;
       if(walking!==lakeOtterDry(paintingOtter.x,paintingOtter.y))paints.otterWrongGait++;
      }
     }
     return originalImageDraw(img,...rest);
    };
    const animalPaint=lakeWildlifeArt.swimming, signPaint=lakeWildlifeArt.signs;
    lakeWildlifeArt.swimming=(c,a,k,t)=>{paints[k]++;if(a.mode==='eat')paints.eating++;if(a.mode==='dive')paints.diving++;paintingBeaver=k==='beaver'?a:null;paintingOtter=k==='otter'?a:null;animalPaint(c,a,k,t);paintingBeaver=paintingOtter=null;};
    lakeWildlifeArt.signs=(...args)=>{paints.lodge++;signPaint(...args);};
    const catchLog=[],otterTick=lakeOtter.advance;
    lakeOtter.advance=(tick,schools,wet,shore,navigation)=>{
     const old=lakeOtter.snapshot().catches,before=schools.reduce((n,s)=>n+s.fish.length,0);
     const actor=otterTick(tick,schools,wet,shore,navigation);
     if(actor.catches>old)catchLog.push({before,after:schools.reduce((n,s)=>n+s.fish.length,0)});
     return actor;
    };
    window.faunaQA={
     tour(){
      const home=lakeOtterHome,nav=findLakeOtterNavigation();
      const focal=lakeWildlifeAPI.createOtter(home),zones=new Set();
      let deepest=1,maxDistance=0,returned=false,wet=0,swimming=0;
      for(let tick=0;tick<200000;tick+=80){
       const a=focal.advance(tick,[],lakeWildlifeWet,null,nav);
       if(a.mode==='roam'){
        swimming++;if(lakeWildlifeWet(a.x,a.y))wet++;
        zones.add(focal.snapshot().route);deepest=Math.min(deepest,lakeLevel(a.x,a.y));
        maxDistance=Math.max(maxDistance,Math.hypot(a.x-home.x,a.y-home.y));
       }else if(maxDistance>650&&Math.hypot(a.x-home.x,a.y-home.y)<56)returned=true;
      }
      return {routes:nav.routes.map(path=>path.length),zones:[...zones],deepest,maxDistance,returned,wet,swimming};
     },
     nursery(){
      const life=state.fishLifecycle;if(!life||!draw.lakeFishSchools)return null;
      return {free:lakeWildlifeAPI.totalFish(draw.lakeFishSchools),clutches:life.clutches.map(c=>({...c})),
       spawned:life.spawned,hatched:life.hatchedFish,otter:life.otterFish,osprey:life.ospreyFish,spawnIn:life.spawnIn};
     },
     readyClutch(){state.fishLifecycle.spawnIn=0;},
     readyHatch(id){state.fishLifecycle.clutches.find(c=>c.id===id).age=509995;},
     readyOsprey(){state.ospreyFamily.nextHunt=state.ospreyFamily.age;},
     save(){save();return JSON.parse(localStorage.getItem('wandererV127PreviewSave')).fishLifecycle;},
     view(which,day){const p=which==='lodge'?beaverLodge:lakeOtterHome;state.daytime=day;state.autonomy=false;
      cameraDetached=true;cameraZoom=1.3;cam.x=p.x;cam.y=p.y;look.x=0;look.y=0;},
     status(){
      const group=lakeWildlifeAPI.beavers(mountainRiverPoints,beaverBend,state.daytime,time,mountainRiverDistance);
      const r=raftEnds();const count=draw.lakeFishSchools.reduce((n,s)=>n+s.fish.length,0);
      const otter=lakeOtter.snapshot();
      return {paints:{...paints},group,river:group.map(a=>mountainRiverDistance(a.x,a.y)),
       signs:beaverSigns.map(p=>({river:mountainRiverDistance(p.x,p.y),lake:lakeLevel(p.x,p.y)})),
       lodge:{...beaverLodge,river:mountainRiverDistance(beaverLodge.x,beaverLodge.y),raft:Math.min(dist(beaverLodge,r.a),dist(beaverLodge,r.b))},
       count,catchLog,otter,bank:!!lakeOtterBank,wet:lakeWildlifeWet(otter.x,otter.y),day:state.daytime,clock:time};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.faunaQA,null,{timeout:45000});
  // Pixel check against the shipped art: warm fur above the waterline, cooler
  // tail below it, then no exposed warm fur in a full dive. Check every facing.
  const water=await page.evaluate(async()=>{
   const load=async src=>{const img=new Image();img.src=src;await img.decode();return img;};
   const atlas=await load('./assets/great-lake-swimmers.png');
   const directions=await load('./assets/great-lake-otter-directions.png');
   const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const draw=window.HaigenLakeWildlife.paintFactory(make,atlas,null,directions);
   const headings=[0,Math.PI/2,Math.PI,-Math.PI/2];
   const image=make(600,330),result=[];
   const sheet=image.getContext('2d');
   for(const [column,heading] of headings.entries()){
    const samples=[];
    for(const [row,[mode,waterDepth,gait]] of [['surface',.16,'swim'],['dive',1,'swim'],['shore',0,'walk']].entries()){
     const c=make(150,110),g=c.getContext('2d');g.fillStyle=gait==='walk'?'#655d3b':'#69b6bd';g.fillRect(0,0,c.width,c.height);
     draw.swimming(g,{x:75,y:55,heading,mode,waterDepth,gait},'otter',1234);
     sheet.drawImage(c,column*150,row*110);
     const pixels=g.getImageData(0,0,c.width,c.height).data;let warm=0,subtle=0;
     for(let i=0;i<pixels.length;i+=4){
      const [r,green,blue]=[pixels[i],pixels[i+1],pixels[i+2]];
      if(r>green+9&&green>blue+8)warm++;
      if(green<174&&blue>green&&blue>r+35)subtle++;
     }
     samples.push({warm,subtle});
    }
    result.push(samples);
   }
   return {result,png:image.toDataURL('image/png').split(',')[1]};
  });
  for(const [surface,dive,land] of water.result){
   assert.ok(surface.warm>25&&surface.subtle>20,JSON.stringify(surface));
   assert.ok(dive.warm===0&&dive.subtle>35,JSON.stringify(dive));
   assert.ok(land.warm>0,JSON.stringify(land));
  }
  if(process.env.WILDLIFE_QA_IMAGE)require('node:fs').writeFileSync(process.env.WILDLIFE_QA_IMAGE+'-immersion.png',Buffer.from(water.png,'base64'));
  const tour=await page.evaluate(()=>faunaQA.tour());
  assert.ok(tour.routes.length>=2&&tour.zones.length>=2,JSON.stringify(tour));
  assert.ok(tour.returned&&tour.deepest<.4&&tour.maxDistance>850,JSON.stringify(tour));
  assert.equal(tour.wet,tour.swimming,'otter stays in water throughout each expedition');
  const snap=()=>page.evaluate(()=>faunaQA.status());
  await page.evaluate(()=>faunaQA.view('lodge',40));
  await page.waitForFunction(()=>faunaQA.status().paints.lodge>=2);
  const day=await snap();
  assert.equal(day.group.length,0);
  assert.equal(day.paints.beaver,0);
  assert.ok(day.signs.every(s=>s.river>0&&s.lake>=1),JSON.stringify(day));
  assert.ok(day.lodge.raft>390&&Math.abs(day.lodge.river)<38,JSON.stringify(day.lodge));
  await page.evaluate(()=>faunaQA.view('lodge',78));
  await page.waitForFunction(()=>{const a=faunaQA.status().paints;return a.beaver>=9&&a.adultArt>0&&a.kitArt>0&&a.walkArt>0&&a.swimArt>0;});
  const dusk=await snap();
  assert.equal(dusk.group.length,3);
  assert.equal(dusk.paints.cartwheel,0,'do not rotate or invert an animal sprite');
  assert.equal(dusk.paints.wrongGait,0,'only walk on the real dry bank');
  if(process.env.WILDLIFE_QA_IMAGE)await page.screenshot({path:process.env.WILDLIFE_QA_IMAGE+'-lodge.png'});
  await page.evaluate(()=>faunaQA.view('otter',38));
  await page.waitForFunction(()=>faunaQA.status().paints.otter>0);
  await page.waitForFunction(()=>{const a=faunaQA.status().paints;return a.eating>1&&a.catchArt>0;},null,{timeout:60000});
  const after=await snap();
  assert.ok(after.paints.diving>0,'the otter must visibly dive');
  assert.equal(after.otter.catches,1);
  assert.equal(after.catchLog.length,1);
  assert.equal(after.catchLog[0].before-after.catchLog[0].after,1,'one actual fish removed');
  assert.ok(after.catchLog[0].after>=52&&after.wet,JSON.stringify(after));
  if(process.env.WILDLIFE_QA_IMAGE)await page.screenshot({path:process.env.WILDLIFE_QA_IMAGE+'-otter.png'});
  assert.ok(after.bank,'a real unobstructed bank route exists');
  await page.waitForFunction(()=>faunaQA.status().paints.otterWalk>3,null,{timeout:55000});
  const shore=await snap();
  assert.equal(shore.paints.otterCartwheel,0,'otter body stays upright in dives, swim, catch and walking');
  assert.equal(shore.paints.otterWrongGait,0,'otter feet only walk on dry shore');
  assert.equal(shore.otter.catches,1);
  if(process.env.WILDLIFE_QA_IMAGE)await page.screenshot({path:process.env.WILDLIFE_QA_IMAGE+'-otter-walk.png'});
  const nursery=()=>page.evaluate(()=>faunaQA.nursery());
  const start=await nursery();
  assert.equal(start.otter,1,'one otter take is recorded');
  await page.evaluate(()=>faunaQA.readyClutch());
  await page.waitForFunction(id=>faunaQA.nursery().spawned>id,start.spawned);
  const eggs=await nursery(),id=eggs.spawned;
  assert.equal(eggs.free,start.free,'eggs do not count as free swimmers');
  await page.evaluate(id=>faunaQA.readyHatch(id),id);
  await page.waitForFunction(id=>faunaQA.nursery().clutches.some(c=>c.id===id&&c.recruited),id);
  const mature=await nursery();
  assert.ok(mature.hatched>eggs.hatched);
  assert.equal(mature.free-eggs.free,mature.hatched-eggs.hatched);
  await page.evaluate(()=>faunaQA.readyOsprey());
  await page.waitForFunction(n=>faunaQA.nursery().osprey===n+1,mature.osprey);
  const killed=await nursery();
  assert.equal(mature.free-killed.free,1,'real osprey debit');
  const serialized=await page.evaluate(()=>faunaQA.save());
  assert.equal(serialized.stock.reduce((n,s)=>n+s.sizes.length,0),killed.free);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.faunaQA?.nursery?.(),null,{timeout:45000});
  const restored=await nursery();
  assert.deepEqual([restored.free,restored.hatched,restored.osprey,restored.otter],[killed.free,killed.hatched,killed.osprey,killed.otter]);
  assert.ok(restored.spawnIn<=serialized.spawnIn&&restored.spawnIn>serialized.spawnIn-3000,'nursery countdown resumes on reload');
  await page.locator('.v127-utility[data-action=journalBtn]').tap();
  await page.locator('#greatLakeCensus summary').tap();
  assert.match(await page.locator('#greatLakeCensus').innerText(),new RegExp(restored.free+' free-swimming fish'));
  assert.deepEqual(errors,[]);
  console.log('Great Lake wildlife: real riverbank signs and dusk family, actual shoal capture, clear waterline and no exposed fur at full depth, actual spawning and stock reload, preserved moorings.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
