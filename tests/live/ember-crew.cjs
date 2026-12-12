const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
  const page=await b.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.debug(e.stack);});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route(/\/(haigen-engine-v588|ember-playtest-engine)\.js\?/,async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.ok(source.includes(mark));
   await r.fulfill({response,body:source.replace(mark,`
    window.crewQA={
     enter(guest=true){emberGateCooldown=0;return emberEnter(emberCrewGate,guest);},
     leave(){return emberLeave(emberCrewGate);},
     audit(){
      const out=emberCrew.people.filter(d=>!emberForge.inRoom(d));
      const commons=emberForge.commonsFor?.(emberInteriorAPI)||emberInteriorAPI.commons;
      const inside=emberForge.insideCrew(emberCrew,state.emberForgeWork||emberForge.clean(null),commons);
      const inQuarters=inside.filter(d=>d.activity==='eating'||d.activity==='sleeping')
       .map(d=>({id:d.id,activity:d.activity,pos:[d.x,d.y],sleepPoint:d.sleepPoint}));
      const expected=commons.layout?{meal:commons.meal,bed:commons.bed,sleep:commons.sleep}:null;
      return {expected,inQuarters,state:emberForge.snapshotCrew(emberCrew),inside:inside.map(d=>d.id),outside:out.map(d=>d.id),
       work:state.emberForgeWork&&{...state.emberForgeWork},bad:inside.filter(d=>!emberInteriorAPI.walkable(d.x,d.y)).map(d=>[d.id,d.x,d.y])};
     },
     pathAudit(){
      return emberCrewTrail.map(p=>({...p,clear:autoStand(p.x,p.y),solid:blockedBySolid(p.x,p.y),depth:islandDepth(p.x,p.y)}));
     },
     step(n=250,untilFirstBar=false){let audit=this.audit();
      const modes=new Set(),out=new Set(),bad=[],quarters=new Map();
      for(let i=0;i<n;i++){
       tickEmberCrew(50); audit=this.audit();
       const ids=audit.inside.concat(audit.outside);
       if(ids.length!==4||new Set(ids).size!==4||audit.bad.length)bad.push({ids,bad:audit.bad});
       for(const d of audit.state.people)modes.add(d.mode);
       for(const x of audit.outside)out.add(x);
       for(const q of audit.inQuarters)quarters.set(q.id+':'+q.activity,q);
       if(untilFirstBar&&audit.work?.completed>0)break;
      }
      return {audit,modes:[...modes],bad:bad.slice(0,4),out:[...out],quarters:[...quarters.values()]};
     },
     restAndHunger(){for(const d of emberCrew.people)if(d.mode==='work'){d.hunger=61;d.fatigue=64;}},
     oldSave(){
      const commons=emberForge.commonsFor(emberInteriorAPI),work=emberForge.clean({version:1,phase:'idle',ore:0});
      const roster=emberForge.cleanCrew({version:1,provisions:8,people:Array.from({length:4},(_,id)=>
       ({id,mode:'sleep',elapsed:14000,hunger:7,fatigue:75}))},work);
      let first=emberForge.insideCrew(roster,work,commons),last=first,maxJump=0,blocked=[];
      for(let t=0;t<1700;t++){
       emberForge.duty(roster,work,50,()=>false,commons);
       const next=emberForge.insideCrew(roster,work,commons);
       if(roster.people.every(d=>d.mode==='work'))break;
       for(const d of next){
        const a=last.find(p=>p.id===d.id);
        if(a&&!a.working&&!d.working)maxJump=Math.max(maxJump,Math.hypot(a.x-d.x,a.y-d.y));
        if(!emberInteriorAPI.walkable(d.x,d.y))blocked.push([d.id,d.x,d.y]);
       }
       last=next;
      }
      return {first:first.map(d=>[d.x,d.y]),west:emberInteriorAPI.commons.bed,blocked:blocked.slice(0,4),maxJump};
     },
     crewReady(){return emberForge.crewReady(emberCrew);},
     setOre(ore,bars=0){const w=emberForgeWork();w.ore=ore;w.bars=bars;},
    };
   `+mark)});
  });
  for(const html of ['haigen.html','ember-playtest.html']){
   const url=new URL(html,process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/');
   assert.equal(url.hostname,'127.0.0.1');
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.crewQA,undefined,{timeout:18000});
   const path=await page.evaluate(()=>crewQA.pathAudit());
   assert.ok(path.every(p=>p.clear),JSON.stringify(path));
   const initial=await page.evaluate(()=>crewQA.audit());
   assert.deepEqual(initial.inside,[]);assert.deepEqual(initial.outside,[0,1,2,3]);
   assert.ok(await page.evaluate(()=>crewQA.enter()));
   await page.evaluate(()=>crewQA.setOre(1));
   const a=await page.evaluate(()=>crewQA.step(670));
   assert.deepEqual(a.bad,[]);assert.equal(a.audit.work.completed,0);
   assert.ok(a.modes.includes('approach')&&a.modes.includes('arriving')&&a.modes.includes('work'));
   // Yard idle positions vary. Check the real staffed forging milestone,
   // not an exact arrival deadline for an outdoor route with obstacles.
   const b=await page.evaluate(()=>crewQA.step(1730,true));
   assert.deepEqual(b.bad,[]);
   assert.equal(b.audit.work.completed,1,JSON.stringify({html,work:b.audit.work,crew:b.audit.state.people}));
   assert.equal(b.audit.work.bars,1);
   assert.equal(b.audit.work.ore,0);

   await page.evaluate(()=>crewQA.restAndHunger());
   const c=await page.evaluate(()=>crewQA.step(2600));
   assert.deepEqual(c.bad,[]);
   assert.ok(c.modes.includes('meal')&&c.modes.includes('sleep')&&c.modes.includes('descending'));
   assert.ok(c.audit.state.provisions<8);
   if(html==='haigen.html'){
    assert.ok(c.audit.expected,'real canonical engine must use east rooms');
    const {meal,bed,sleep}=c.audit.expected;
    assert.ok(c.quarters.some(d=>d.activity==='eating')&&c.quarters.some(d=>d.activity==='sleeping'));
    for(const d of c.quarters){
     assert.deepEqual(d.pos,(d.activity==='eating'?meal:bed)[d.id]);
     if(d.activity==='sleeping')assert.deepEqual(d.sleepPoint,sleep[d.id]);
    }
    const migration=await page.evaluate(()=>crewQA.oldSave());
    assert.deepEqual(migration.first,migration.west);
    assert.deepEqual(migration.blocked,[]);
    assert.ok(migration.maxJump<7,JSON.stringify(migration));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: uniquely resident roster, true gate walks, finite meals, sleep and return in both builds');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
