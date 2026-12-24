'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8972/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),s=await res.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   await r.fulfill({response:res,body:s.replace(m,`
    const jSaved=state.jager?{...state.jager}:null;
    const prepJager=(where,indoors,phase)=>{
     pageSuspended=true;state.autonomy=false;state.resting=false;state.daytime=phase;
     const a=brianActor;Object.assign(a,{x:where.x,y:where.y,ready:true,inside:indoors,moving:false,dir:'right'});
     const side=jagerSide(a);if(!side)throw Error('No dry Jager footmark at '+JSON.stringify(where));
     state.jager={version:1,phase:'bonded',x:side.x,y:side.y};
     Object.assign(jager,side,{ready:true,water:false,indoors:false,moving:false,guardUntil:0,appearance:-Infinity,scan:0,curiosity:0,scent:null,
      investigateAt:0,sniffUntil:0,petUntil:0,activity:'heel'});
     jagerEscortRoute=[];jagerEscortRetry=0;
    };
    const sim=(n,anchor,move)=>{
     let travel=0,max=0,dry=true,far=0,sniff=0;const activity=new Set(),sites=new Set();
     for(let i=0;i<n;i++){
      const last={x:jager.x,y:jager.y};time+=50;state.residentClock+=50;
      if(move)move(i);
      tickJager(50);const step=dist(jager,last);travel+=step;max=Math.max(step,max);far=Math.max(far,dist(jager,anchor));
      if(step>.01)dry&&=jagerLand(jager.x,jager.y);
      activity.add(jager.activity);
      if(jager.activity==='sniff'){sniff++;sites.add(jager.x.toFixed(1)+','+jager.y.toFixed(1));}
     }
     return {travel,max,dry,far,sniff,sites:sites.size,activity:[...activity]};
    };
    window.jagerOwnQA={
     camp(){
      prepJager({x:1610,y:1970},false,58);
      const a=brianActor,first=[a.x,a.y];
      const proof=sim(520,a,null);
      return {...proof,owner:[a.x,a.y],first};
     },
     lodge(){
      prepJager(brianHomeFoot,true,124);
      const proof=sim(490,brianHomeFoot,null),outside=jagerOutdoors(),before=state.jager.x;
      state.daytime=152;sim(1,brianHomeFoot,null);
      return {...proof,outside,sleptInside:jager.indoors&&!jagerOutdoors(),stayedDry:jagerLand(before,state.jager.y)};
     },
     gateGuard(){
      prepJager(brianHomeFoot,true,124);
      const hostile=regionalWildlife.find(e=>animalAlive(e)&&hostileWildlife(e));
      if(!hostile)throw Error('Missing guard target in fixture');
      Object.assign(hostile,{x:jager.x,y:jager.y+18,windupMs:280,lungeMs:515,residentRepelledUntil:0});
      tickJager(50);
      return {yard:jagerOutdoors(),repelled:hostile.residentRepelledUntil>time,blocked:hostile.windupMs===0&&hostile.lungeMs===0,
       ownerInside:brianActor.inside,greeting:jagerPetNear()};
     },
     resume(){
      prepJager({x:1570,y:1990},false,60);
      const a=brianActor,travel=sim(150,a,i=>{
       const q={x:1570+i*1.7,y:1990+i*.36};
       a.moving=jagerLand(q.x,q.y);if(a.moving)Object.assign(a,q);
      });
      return {...travel,dist:dist(jager,a)};
     },
     near(){
      prepJager({x:1610,y:1970},false,61);
      const p=[[-64,11],[56,-9],[-13,67],[48,31]].map(([dx,dy])=>({x:jager.x+dx,y:jager.y+dy})).find(v=>jagerLand(v.x,v.y)&&jagerLine(v,jager));
      if(!p)throw Error('No safe standing spot near Jager');
      Object.assign(state,p,{autonomy:false,resting:false});controlledSibling='haigen';
      tickBrian=()=>{};tickInca=()=>{};tickAmy=()=>{};grandparents.tick=()=>{};
      jager.investigateAt=time+5000;jager.enemy=null;cam.x=jager.x;cam.y=jager.y-20;cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;
      pageSuspended=false;
     },
     read(){return {name:worldNameCandidates().find(a=>a[0]==='jager')?.[1]??null,activity:jager.activity,eligible:jagerPetNear(),
      book:{...state.jager},brian:[brianActor.x,brianActor.y],incoming:jSaved};},
     tapAt(){
      const e=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return [e.left+(W/2+(jager.x-cam.x)*z)*e.width/W,e.top+(H/2+(jager.y-34-cam.y)*z)*e.height/H];
     },
     save(){pageSuspended=true;const verified=writeGameSave(true);return {verified,snapshot:structuredClone(state.jager)};}
    };
   `+m)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.jagerOwnQA,null,{timeout:60000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const camp=await p.evaluate(()=>jagerOwnQA.camp());console.log('CAMP',width,JSON.stringify(camp));
  assert.deepEqual(camp.owner,camp.first);
  assert.ok(camp.travel>145&&camp.max<=4.51&&camp.dry&&camp.far<150&&camp.sites>=2&&camp.sniff>10);
  const lodge=await p.evaluate(()=>jagerOwnQA.lodge());console.log('LODGE',width,JSON.stringify(lodge));
  assert.ok(lodge.travel>110&&lodge.dry&&lodge.sites>=2&&lodge.outside&&lodge.sleptInside&&lodge.stayedDry);
  assert.deepEqual(await p.evaluate(()=>jagerOwnQA.gateGuard()),{yard:true,repelled:true,blocked:true,ownerInside:true,greeting:false});
  const resume=await p.evaluate(()=>jagerOwnQA.resume());console.log('RESUME',width,JSON.stringify(resume));
  assert.ok(resume.travel>100&&resume.dist<205&&resume.max<10&&resume.dry&&resume.activity.includes('heel'));
  await p.evaluate(()=>jagerOwnQA.near());
  const before=await p.evaluate(()=>jagerOwnQA.read());
  assert.equal(before.name,'Jager');assert.equal(before.eligible,true);
  await p.getByRole('button',{name:'Pet Jager',exact:true}).tap();
  await p.waitForFunction(()=>jagerOwnQA.read().activity==='greeting',null,{timeout:5500});
  if(process.env.JAGER_OWN_SHOTS)await p.screenshot({path:process.env.JAGER_OWN_SHOTS+'/'+width+'-greeting.png'});
  await p.evaluate(()=>jagerOwnQA.near());
  const coords=await p.evaluate(()=>jagerOwnQA.tapAt());
  assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,coords),'game');
  await p.touchscreen.tap(...coords);
  await p.waitForFunction(()=>jagerOwnQA.read().activity==='greeting',null,{timeout:5500});
  const after=await p.evaluate(()=>jagerOwnQA.read());
  assert.deepEqual(after.brian,before.brian);assert.equal(after.book.phase,'bonded');
  // The dog has live needs now. Freeze and capture the exact verified write,
  // rather than comparing an earlier mutable animation frame to the saved state.
  const saved=await p.evaluate(()=>jagerOwnQA.save());assert.equal(saved.verified,true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const loaded=await p.evaluate(()=>jagerOwnQA.read());
  assert.deepEqual(loaded.incoming,saved.snapshot);
  assert.deepEqual(errors,[]);
  console.log('PASS independent dry sniff routes, lodge watch/night rest, catch-up, pet action and save',width,height);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
