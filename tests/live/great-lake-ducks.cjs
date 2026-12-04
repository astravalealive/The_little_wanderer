'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const engine=fs.readFileSync(path.join(root,'haigen-engine-v588.js'),'utf8');
for(const name of ['mallard-flight.png','mallard-hen-ground.png']){
 const bytes=fs.readFileSync(path.join(root,'assets',name));
 const key=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12);
 assert.ok(engine.includes(name+'?v='+key),'stale atlas cache key: '+name);
}
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
assert.equal(url.pathname+url.search,'/haigen.html');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v[0-9]+\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.duckQA={
     artReady(){return mallardHenReady&&mallardLandReady&&mallardAirReady&&ducklingReady;},
     flightArt(){
      const original=ctx.drawImage,marks=[];
      ctx.drawImage=function(img,...args){
       if(img===mallardAirAtlas||img===mallardHenAtlas||img===mallardLandAtlas)marks.push({atlas:img===mallardAirAtlas?'air':img===mallardHenAtlas?'hen':'drake',args});
       return original.call(this,img,...args);
      };
      const previous=time;
      try{
       time=1000;
       const make=kind=>({kind,x:700,y:500,heading:.1,air:.4,phase:0,size:1,flight:{at:1000},flightProgress:0});
       for(const k of ['mallard','female']){
        const d=make(k);
        for(const [q,ms] of [[.03,10],[.4,4],[.4,30],[.4,55],[.4,95],[.4,132],[.87,150],[.98,170]]){
         time=1000+ms;d.flightProgress=q;drawDuck(d);
        }
        const wet=lakeEdgePoint(.62,.70);Object.assign(d,wet,{flight:null,air:0,activity:'dabble'});drawDuck(d);
       }
       drawDuckling({x:720,y:490,age:1,phase:0,departAlt:24,flying:true,face:-1});
       const d=make('female');d.flight=null;d.air=0;time=2000;
       const start={x:d.x,y:d.y},goal={x:d.x+400,y:d.y+50};duckStartFlight(d,goal);
       const trace=[];
       for(const q of [0,.09,.18,.5,.75,.89,.98,1]){
        time=d.flight.at+q*d.flight.duration+(q===1?1:0);duckFlight(d,50);
        trace.push({q,alt:d.air,x:d.x});
       }
       return {marks,trace,start,goal};
      }finally{ctx.drawImage=original;time=previous;}
     },
     run(){
      const pos={x:state.x,y:state.y,autonomy:state.autonomy},players=state.pondFamilies, initialTime=time;
      state.x=pond.x+3100;state.y=pond.y+3100;state.autonomy=false;
      const bank=duckBank(.66);
      const site=lakeEdgePoint(.66,.94);
      const f=newPondFamily(0);f.stage='rear';f.nestX=site.x;f.nestY=site.y;f.generation=4;
      for(let j=0;j<8;j++){
       const p=duckBroodPointSafe(site.x+j*11,site.y+18,nestPoint(f));
       f.chicks.push({...p,age:.25,phase:j*1.4,sex:j%2?'female':'male'});
      }
      function nestPoint(f){return {x:f.nestX,y:f.nestY};}
      state.pondFamilies=[f,newPondFamily(1)];
      let flight=0, swim=0,walk=0,north=0,west=0,east=0,south=0,unsafe=0,broodLand=0,broodWet=0;
      let minBrood=1,maxBroodDistance=0,oldX=f.chicks[0].x,oldY=f.chicks[0].y;
      const sample=()=>{
       for(const d of ducks.slice(4)){
        if(d.activity==='fly'&&d.air>.15)flight++;
        if(d.activity==='swim'&&lakeLevel(d.x,d.y)<1)swim++;
        if(d.activity==='walk'&&lakeLevel(d.x,d.y)>=1)walk++;
        if(d.air<.06&&lakeLevel(d.x,d.y)<1){
         if(d.x<pond.x-430)west++;if(d.x>pond.x+95)east++;if(d.y<pond.y-650)north++;if(d.y>pond.y+90)south++;
        }
        if(d.air<.06&&onLakeIsland(d.x,d.y))unsafe++;
       }
       for(const ch of f.chicks){
        const level=lakeLevel(ch.x,ch.y);
        if(!duckSafe(ch.x,ch.y,true)||level<duckShallow-1e-5)unsafe++;
        if(level>=1)broodLand++;else broodWet++;
        minBrood=Math.min(minBrood,level);maxBroodDistance=Math.max(maxBroodDistance,Math.hypot(ch.x-ducks[0].x,ch.y-ducks[0].y));
       }
      };
      for(let k=0;k<5200;k++){
       time+=50;updateDucks(50);
       if(k%10===0)sample();
      }
      const travelled=Math.hypot(f.chicks[0].x-oldX,f.chicks[0].y-oldY);
      Object.assign(state,pos);state.pondFamilies=players;time=initialTime;
      return {bank:!!bank,flight,swim,walk,north,west,east,south,broodLand,broodWet,unsafe,minBrood,maxBroodDistance,travelled,generation:f.generation,count:f.chicks.length};
     },
     reloadFixture(){
      const p=lakeEdgePoint(.7,.94),f=newPondFamily(0);
      Object.assign(f,{stage:'rear',generation:7,elapsed:80000,nestX:p.x,nestY:p.y,eggs:0,
       chicks:[{...p,age:.55,phase:.2,sex:'female'},{x:pond.x,y:pond.y,age:.61,phase:1.4,sex:'male'}]});
      state.pondFamilies=[f,newPondFamily(1)];
      save();
     },
     family(){
      const f=state.pondFamilies[0];return {stage:f.stage,generation:f.generation,ages:f.chicks.map(ch=>ch.age),
       distances:f.chicks.map(ch=>Math.hypot(ch.x-ducks[0].x,ch.y-ducks[0].y)),
       allSafe:f.chicks.every(ch=>duckSafe(ch.x,ch.y,true))};
     },
     view(){
      const f=state.pondFamilies[0];
      cameraDetached=true;cameraZoom=1.14;cam.x=f.nestX;cam.y=f.nestY;look.x=0;look.y=0;
     }
    };
   `+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.duckQA,null,{timeout:45000});
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
  await ready();
  await page.waitForFunction(()=>duckQA.artReady(),null,{timeout:20000});
  const art=await page.evaluate(()=>duckQA.flightArt());
  for(const [i,sex] of ['drake','hen'].entries()){
   const frames=art.marks.slice(i*9,i*9+9);
   assert.deepEqual(frames.slice(0,8).map(m=>[m.atlas,m.args[0]/144,m.args[1]/112]),
    Array.from({length:8},(_,col)=>['air',col,i]));
   assert.equal(frames[8].atlas,sex,'the surfaced head uses the correct sex-specific art');
  }
  assert.equal(art.marks[18].atlas,'air','fledglings use the authored full silhouette');
  assert.equal(art.trace.at(-1).x,art.goal.x);
  assert.equal(art.trace.at(-1).alt,0);
  assert.ok(art.trace[1].alt>.1&&art.trace[3].alt===1&&art.trace[6].alt<.05);
  assert.ok(art.trace.slice(1).every((m,i)=>m.x>art.trace[i].x));
  const m=await page.evaluate(()=>duckQA.run());
  console.log('Lake duck run:',JSON.stringify(m));
  assert.ok(m.bank&&m.flight>30&&m.swim>30&&m.walk>10,'adults fly, walk and swim');
  assert.ok(m.north>10&&m.west>10&&m.east>10&&m.south>10,'adult visits cover the traced Great Lake');
  assert.equal(m.unsafe,0,'no deep ducklings and no landing on the osprey island');
  assert.ok(m.broodWet>20&&m.broodLand>0&&m.travelled>75,'the family moves on water and ashore');
  assert.ok(m.maxBroodDistance<400&&m.generation===4&&m.count===8,'brood held together and lifecycle unchanged');
  await page.evaluate(()=>duckQA.reloadFixture());
  await page.reload({waitUntil:'domcontentloaded',timeout:45000});await ready();
  await page.waitForFunction(()=>duckQA.family().allSafe,null,{timeout:5000});
  const loaded=await page.evaluate(()=>duckQA.family());
  assert.equal(loaded.generation,7);assert.equal(loaded.stage,'rear');
  assert.equal(loaded.ages.length,2);assert.ok(loaded.ages[0]>=.55&&loaded.ages[1]>=.61);
  assert.ok(loaded.distances.every(d=>d<430),JSON.stringify(loaded));
  if(process.env.DUCK_QA_IMAGE){
   await page.evaluate(()=>duckQA.view());await page.waitForTimeout(250);
   await page.screenshot({path:process.env.DUCK_QA_IMAGE});
  }
  assert.deepEqual(errors,[]);
  console.log('Great Lake ducks: adult modes and basin coverage, safe brood routes and legacy family reload verified.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
