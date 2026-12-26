'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,established] of [[390,844,true],[1024,768,false]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=process.env.INCEY_BASE_ENGINE?fs.readFileSync(process.env.INCEY_BASE_ENGINE,'utf8'):await response.text(),anchor=' window.__v127Bridge={';
   assert.equal(src.split(anchor).length,2);
   await r.fulfill({response,body:src.replace(anchor,`
   window.inceyQA={
    art:()=>inceyArt.complete&&inceyArt.naturalWidth===481&&grandArt.rest.naturalWidth>0,
    stage(established,playerRequest=false,requireTap=false){
     pageSuspended=true;state.daytime=established?395*180+35:35;
     if(established){state.campTier=5;prepareHomeInteriors();}state.weather.mode='clear';state.weather.rain=0;state.campClearingDone=true;state.autonomy=false;
     state.food=10;state.berries=0;state.vegetables=0;state.fish=0;state.rawMeat=0;state.eggs=0;state.emberCookset='';
     grandparents.tick(0,state.residentClock);
     const r=grandparents.runtime.nanny,a=grandBook.actors.nanny,c=grandparents.sites.nannySeat;
     const p=[[50,32],[-50,32],[0,55],[55,0]].map(([dx,dy])=>({x:c.x+dx,y:c.y+dy})).find(p=>grandStand(p.x,p.y));
     if(!p)throw Error('No dry ground beside Mam’s chair');
     Object.assign(a,c,{energy:100,food:100});Object.assign(r,{pose:'sit',task:null,dir:'down',retry:0});
     delete residentLoreRuns.nanny;delete residentLoreRuns.niko;incey.nextTry=0;incey.autoProbe=0;
     const far=[{x:2660,y:2370},{x:2350,y:1950}].find(nikoLand);
     const near=[230,285,350,410].flatMap(radius=>Array.from({length:12},(_,i)=>({x:c.x+radius*Math.cos(i*Math.PI/6),y:c.y+radius*Math.sin(i*Math.PI/6)}))).find(n=>nikoLand(n)&&grandStand(n.x,n.y)&&!campDanger(n.x,n.y));
     const spot=playerRequest&&established?far:near;
     if(!spot)throw Error('No dry Niko fixture');
     Object.assign(nico,spot,{ready:true,goal:null,search:null,route:null,magic:null,wait:0});nicoAction('idle');

     controlledSibling='haigen';Object.assign(state,p);cameraDetached=false;cam.x=c.x;cam.y=c.y-42;
     if(playerRequest){const n=[[0,50],[50,0],[-50,0],[0,-50]].map(([x,y])=>({x:nico.x+x,y:nico.y+y})).find(nikoLand);if(!n)throw Error('No dry approach to Niko');Object.assign(state,n);cam.x=n.x;cam.y=n.y;}
     // The actual tap trial deliberately stages a clear view of Mam. Amy's
     // unrelated daytime walk must not make her the target of this tap.
     if(requireTap){
      const h=amyHome();
      if(!h||!amyCanStand(h.x,h.y)||dist(h,a)<115)throw Error('No dry separate lodging for tap fixture');
      Object.assign(amyActor,h,{ready:true,room:null,moving:false});
     }
     draw();
     const hit=campCheckInHits.find(h=>h.name==='Big Nanny');
     const g=gameCanvas.getBoundingClientRect(),z=worldZoom();
     // Use exposed painted Nanny, not a different resident walking in
     // front of her. Check-in deliberately gives foreground people priority.
     const front=(x,y)=>[...campCheckInHits].reverse().find(h=>Math.abs(x-h.x)<=h.halfW&&y>=h.y-h.height&&y<=h.y+4);
     const target=[70,96,100,55,40].flatMap(d=>[0,-12,12,-22,22].map(dx=>({x:hit.x+dx,y:hit.y-d}))).find(q=>front(q.x,q.y)===hit);
     if(!target&&requireTap)throw Error('No exposed Nanny check-in point');
     const q=target||{x:hit.x,y:hit.y-70};
     const tap={x:g.left+(W/2+(q.x-cam.x)*z)*g.width/W,y:g.top+(H/2+(q.y-cam.y)*z)*g.height/H};
     return {tap,small:campCheckInHits.some(h=>h.name==='Incey Wincey'),path:inceyFindLoop(a),ready:inceyCanRequest(playerRequest?'player':'mam'),niko:{x:nico.x,y:nico.y}};
    },
    speak:()=>speakToNico(),
    info(){const a=grandBook.actors.nanny;return {phase:incey.run?.phase??null,asked:campRequestPending('nanny'),point:{x:a.x,y:a.y},memories:a.memories,position:{x:state.x,y:state.y},camera:{x:cam.x,y:cam.y}};},
    play(leaveMounted=false){
     const a=grandBook.actors.nanny,r=grandparents.runtime.nanny,before=this.info();
     let taps=0,walked=0,rideDistance=0,onlyDry=true,nikoDry=true,nikoWalked=0,cast=false,mamAsked=false,firstGrowth=null,largest=0,steps=0,seen=new Set();
     const runeProof=[];
     const sampleRunes=v=>{
      if(!v||typeof inceyRuneFrame!=='function')return;
      const phase=v.phase,age=v.age;
      const tag=phase==='spell'&&v.channeling?(age>=570?'spell-late':age>=200?'spell-early':null):
       phase==='grow'?(age>=1000?'grow-fade':age>=540?'grow-wide':age>=180?'grow-small':null):
       phase==='shrink'?(age>=720?'shrink-end':age>=200?'shrink-wide':null):phase==='ride'?'ride':null;
      if(!tag||runeProof.some(p=>p.tag===tag))return;
      const oldCam={...cam},original=drawInceyRunes,layout=inceyMountedPhases.has(phase)?inceyMountLayout(v,a,false,r.anim):null;
      let result=null;
      try{
       cam.x=a.x;cam.y=a.y-65;
       drawInceyRunes=frame=>{
        const transform=ctx.getTransform().toString(),alpha=ctx.globalAlpha,color=ctx.strokeStyle,width=ctx.lineWidth;
        const before=new Uint32Array(ctx.getImageData(0,0,cv.width,cv.height).data.buffer);
        original(frame);
        const after=new Uint32Array(ctx.getImageData(0,0,cv.width,cv.height).data.buffer);
        let changed=0;for(let i=0;i<before.length;i++)if(before[i]!==after[i])changed++;
        result={tag,frame,changed,quiet:inceyRuneFrame(v,a,layout,true),stateRestored:transform===ctx.getTransform().toString()&&alpha===ctx.globalAlpha&&color===ctx.strokeStyle&&width===ctx.lineWidth,
         anchor:layout?layout.spider:{x:a.x+22,y:a.y+15},q:layout?{size:layout.size,fraction:layout.fraction}:null};
       };
       draw();
      }finally{drawInceyRunes=original;Object.assign(cam,oldCam);}
      if(result)runeProof.push(result);
     };

     for(;incey.run&&steps<2350;steps++){
      const old={x:a.x,y:a.y},oldNiko={x:nico.x,y:nico.y},mounted=incey.run.phase==='ride';
      state.residentClock+=40;time+=40;
      grandparents.tick(40,state.residentClock);tickInceyNiko(40);
      const v=incey.run,nd=dist(oldNiko,nico);
      if(nd>.001){nikoWalked+=nd;nikoDry&&=nikoLand(nico)&&nd<3;}
      cast||=!!nico.magic?.incey&&nico.action==='cast';
      mamAsked||=v?.phase==='ask'&&dist(a,nico)<103;
      if(!firstGrowth&&v?.phase==='grow')firstGrowth={cast,action:nico.action,from:{x:nico.x,y:nico.y},to:nico.magic&&{x:nico.magic.x,y:nico.magic.y}};

      const d=dist(old,a);largest=Math.max(largest,d);walked+=d;
      if(mounted&&d>0){rideDistance+=d;onlyDry&&=inceyGround(a);}
      if(incey.run){seen.add(incey.run.phase);taps=Math.max(taps,incey.run.taps);}
      sampleRunes(v);
      if(leaveMounted&&incey.run?.phase==='ride'&&rideDistance>45){
       cam.x=a.x;cam.y=a.y-100;draw();break;
      }
     }
     const after=this.info();
     return {before,after,steps,taps,walked,rideDistance,onlyDry,largest,firstGrowth,nikoWalked,nikoDry,mamAsked,magicGone:!nico.magic?.incey,seen:[...seen],runeProof};
    },
    poseArt(){return typeof inceyMountPortrait!=='function'||inceyMountPortrait()?.row===0;},
    poseFrame(phase,age,side){
     const v=incey.run,a=grandBook.actors.nanny,r=grandparents.runtime.nanny;
     if(!v||v.phase!=='ride')throw Error('Must physically reach the real mount before requesting comparison frames');
     const prev={phase:v.phase,age:v.age,rideFacing:v.rideFacing},prevDir=r.dir;
     try{
      Object.assign(v,{phase,age,rideFacing:side});r.dir=side;
      cam.x=a.x;cam.y=a.y-110;draw();
      const hits=campCheckInHits.filter(h=>h.name==='Big Nanny').map(h=>({x:h.x,y:h.y,height:h.height,activity:h.activity}));
      const q=typeof inceyMountLayout==='function'?inceyMountLayout(v,a,false,r.anim):null;
      const quiet=typeof inceyMountLayout==='function'?inceyMountLayout(v,a,true,r.anim):null;
      const rect=gameCanvas.getBoundingClientRect();
      const screen={x:rect.left+rect.width/2,y:rect.top+rect.height/2,z:worldZoom()*rect.width/W};
      return {anchor:{x:a.x,y:a.y},hits,q,quiet,screen,glyph:typeof inceyRuneFrame==='function'?inceyRuneFrame(v,a,q):null,reduced:!!haigenReducedMotion?.matches};
     }finally{Object.assign(v,prev);r.dir=prevDir;}
    },
    busy(){grandBook.actors.nanny.food=54;},
    free(){
     grandBook.actors.nanny.food=100;grandparents.runtime.nanny.task=null;
     // This synthetic scenario is after an ordinary family meal. Real saved
     // ingredients may still be in the box, but a closed meal is not a cooking
     // obligation. Keep the stock, and make the 'free' fixture truly free.
     Object.assign(grandBook.meal,{phase:'closed',slot:Math.floor(state.daytime/180)*2,portions:0,served:[],left:0,batch:null});
     const fire=campsiteFire();
     if(fire)fire.lit=true;
     else state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:20});
    },
    wait(ms){
     for(let i=0;i<ms;i+=40){time+=40;state.residentClock+=40;grandparents.tick(40,state.residentClock);}
     const a=grandBook.actors.nanny,r=grandparents.runtime.nanny;
     return {...this.info(),check:{can:inceyCanRequest('mam'),ride:inceyCanRide(a),magic:inceyMagicSafe(),food:a.food,energy:a.energy,
      pose:r.pose,task:r.task?.kind,probe:incey.requestProbe,clock:state.residentClock,next:incey.nextTry,
      phase:kevGroundPhase(),indoors:grandIsIndoors('nanny'),chart:chartIndoors(),guard:!!nannyGuard.move,
      lore:!!residentLoreRuns.nanny,wx:a.x,wy:a.y,nico:[nico.x,nico.y],danger:campDanger(a.x,a.y)}};
    },
    rideTap(){
     const a=grandBook.actors.nanny;
     const neighbor=Array.from({length:12},(_,i)=>({x:a.x+75*Math.cos(i*Math.PI/6),y:a.y+75*Math.sin(i*Math.PI/6)})).find(p=>grandStand(p.x,p.y));
     if(!neighbor)throw Error('No dry viewpoint near the spider');
     Object.assign(state,neighbor);cam.x=a.x;cam.y=a.y-65;draw();
     const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
     return {x:r.left+W/2,y:r.top+(H/2-52*z)};
    },
    continueCall(){
     const a=grandBook.actors.nanny;
     incey.nextTry=0;state.x=a.x+38;state.y=a.y;
     grandparents.runtime.nanny.task=null;
     return startInceyRide('mamPrompt');
    },
    natural(){
     state.daytime=180+41;incey.nextTry=0;
     state.residentClock+=40;grandparents.tick(40,state.residentClock);
     return incey.run?.phase??null;
    },
    danger(){
     const a=grandBook.actors.nanny,d={id:418055,type:'wolf',x:a.x+115,y:a.y};
     regionalWildlife.push(d);try{state.residentClock+=40;grandparents.tick(40,state.residentClock);}
     finally{regionalWildlife.pop();}
     return {phase:incey.run?.phase||null,dry:grandStand(a.x,a.y)};
    }
   };`+anchor)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.inceyQA?.art(),null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const setup=await p.evaluate(({value,player})=>inceyQA.stage(value,player),{value:established,player:true});
  assert.ok(setup.small&&setup.path?.path.length&&setup.ready,JSON.stringify(setup));
  assert.equal(await p.evaluate(()=>inceyQA.speak()),true);
  await p.getByRole('button',{name:'Ask Niko to grow Incey Wincey',exact:true}).tap({timeout:9000});
  const first=await p.evaluate(()=>inceyQA.play(true));
  assert.equal(first.after.phase,'ride',JSON.stringify(first));assert.equal(first.taps,2);
  assert.ok(first.firstGrowth?.cast&&first.firstGrowth.action==='cast'&&first.firstGrowth.to&&first.nikoWalked>60&&first.nikoDry&&first.magicGone,JSON.stringify(first));
  assert.ok(first.onlyDry&&first.rideDistance>45&&first.largest<6,JSON.stringify(first));
  assert.deepEqual(first.before.position,first.after.position);
  if(!process.env.INCEY_BASE_ENGINE)await p.waitForFunction(()=>inceyQA.poseArt(),null,{timeout:10000});
  const labels=['grow-early','board-up','ride-right','ride-left','step-down','shrink-end'];
  const specs=[['grow',170,'right'],['grow',860,'right'],['ride',10,'right'],['ride',10,'left'],['shrink',280,'left'],['shrink',815,'left']];
  const proofs=[];
  for(const [i,spec] of specs.entries()){
   const v=await p.evaluate(spec=>inceyQA.poseFrame(...spec),spec);proofs.push(v);
   if(process.env.INCEY_QA_CAPTURE&&width===390)
    await p.screenshot({path:process.env.INCEY_QA_CAPTURE+'/'+width+'-incey-'+labels[i]+'.png'});
  }
  if(!process.env.INCEY_BASE_ENGINE){
   const [early,boarding,right,left,down,ending]=proofs;
   const eps=(a,b)=>Math.abs(a-b)<.001;
   for(const v of proofs){assert.equal(v.hits.length,1,'one selectable Nanny on every transition frame');assert.equal(v.quiet.lean,0);}
   assert.ok(early.q.fraction<.35&&early.q.boarding===0&&early.q.seated===0);
   assert.ok(boarding.q.fraction===1&&boarding.q.boarding>.4&&boarding.q.boarding<.75&&boarding.q.reach.y<early.q.reach.y-15);
   assert.ok(right.q.size===210&&left.q.size===210&&right.q.seated===1&&left.q.seated===1);
   assert.ok(eps(right.q.seat.x+left.q.seat.x,right.anchor.x*2)&&eps(right.q.seat.y,left.q.seat.y));
   assert.ok(eps(right.q.reach.x,right.q.seat.x)&&eps(left.q.reach.x,left.q.seat.x)&&left.q.reach.y<left.anchor.y-40);
   assert.ok(down.q.fraction===1&&down.q.boarding<.6&&down.q.reach.y>left.q.reach.y+16);
   assert.ok(ending.q.fraction<.07&&ending.q.seated===0&&Math.hypot(ending.q.reach.x-ending.anchor.x,ending.q.reach.y-ending.anchor.y)<3);
   assert.ok(right.hits[0].activity.includes('riding')&&down.hits[0].activity.includes('Climbing down'));
   console.log('Incey mount art '+width+'×'+height,JSON.stringify(proofs.map((v,i)=>({frame:labels[i],facing:v.q.facing,seat:[v.q.seat.x,v.q.seat.y].map(Math.round),rider:[v.q.reach.x,v.q.reach.y].map(Math.round),size:Math.round(v.q.size)}))));
  }
  if(!process.env.INCEY_BASE_ENGINE){
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.waitForFunction(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
   const quiet=await p.evaluate(()=>inceyQA.poseFrame('grow',540,'right'));
   assert.ok(quiet.reduced&&quiet.glyph===null&&quiet.q.size===210&&quiet.hits.length===1,'Actual reduced-motion preference hides only extra runes');
   await p.emulateMedia({reducedMotion:'no-preference'});
   await p.waitForFunction(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  await p.evaluate(()=>inceyQA.poseFrame('ride',10,'right'));
  if(process.env.INCEY_QA_CAPTURE)await p.screenshot({path:process.env.INCEY_QA_CAPTURE+'/'+width+'-incey-ride.png'});
  const end=await p.evaluate(()=>inceyQA.play());
  assert.equal(end.after.phase,null);assert.ok(end.onlyDry&&end.rideDistance+first.rideDistance>190);
  if(!process.env.INCEY_BASE_ENGINE){
   const proof=[...first.runeProof,...end.runeProof],by=tag=>proof.find(r=>r.tag===tag);
   for(const tag of ['spell-early','spell-late','grow-small','grow-wide','grow-fade','ride','shrink-wide','shrink-end'])assert.ok(by(tag),JSON.stringify(proof));
   assert.ok(proof.every(r=>r.quiet===null&&r.stateRestored));
   for(const r of proof.filter(r=>r.tag!=='ride')){assert.ok(r.changed>0&&r.frame.alpha>0,JSON.stringify(r));assert.deepEqual({x:r.frame.x,y:r.frame.y},r.anchor);}
   assert.ok(proof.filter(r=>r.tag==='ride').every(r=>r.frame===null&&r.changed===0));
   assert.ok(by('spell-late').frame.radius>by('spell-early').frame.radius&&by('spell-late').frame.alpha>by('spell-early').frame.alpha);
   assert.ok(by('grow-wide').frame.radius>by('grow-small').frame.radius&&by('grow-wide').q.fraction===1);
   assert.ok(by('grow-fade').frame.alpha<by('grow-wide').frame.alpha);
   assert.ok(by('shrink-end').frame.radius<by('shrink-wide').frame.radius&&by('shrink-end').frame.alpha<by('shrink-wide').frame.alpha);
   console.log('Actual spell, growth, fading and shrink rune pixels',width,JSON.stringify(proof));
  }

  assert.equal(end.after.memories.filter(x=>x.includes('Took Incey Wincey')).length,1);
  assert.deepEqual(first.before.position,end.after.position);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(()=>inceyQA.info().phase),null,'reload is not an unowned mount');
  assert.equal(await p.evaluate(()=>inceyQA.info().memories.filter(x=>x.includes('Took Incey Wincey')).length),1);
  await p.evaluate(value=>inceyQA.stage(value),established);
  assert.equal(await p.evaluate(()=>inceyQA.natural()),'seek','Mam chooses to walk to Niko herself');
  const mounted=await p.evaluate(()=>inceyQA.play(true));assert.equal(mounted.after.phase,'ride',JSON.stringify(mounted));
  assert.ok(mounted.mamAsked&&mounted.firstGrowth?.cast&&mounted.nikoDry&&mounted.walked>100,JSON.stringify(mounted));
  const safe=await p.evaluate(()=>inceyQA.danger());assert.equal(safe.phase,null);assert.ok(safe.dry);assert.deepEqual(errors,[]);
  const tap=await p.evaluate(value=>inceyQA.stage(value,false,true),established);
  await p.evaluate(()=>inceyQA.busy());
  await p.touchscreen.tap(tap.tap.x,tap.tap.y);
  const askRide=p.getByRole('button',{name:'Ask Nanny to ride',exact:true});
  await askRide.waitFor({state:'visible'});
  if(process.env.INCEY_QA_CAPTURE)await p.screenshot({path:process.env.INCEY_QA_CAPTURE+'/'+width+'-ask-nanny.png'});
  await askRide.tap();
  const waiting=await p.evaluate(()=>inceyQA.wait(360));
  assert.equal(waiting.phase,null,'request must wait while Nanny attends to her own needs');
  assert.equal(waiting.asked,true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(()=>inceyQA.info().asked),true,'pending Nanny request survives reload');
  await p.evaluate(value=>inceyQA.stage(value),established);
  await p.evaluate(()=>inceyQA.free());
  const starts=await p.evaluate(()=>inceyQA.wait(1400));
  assert.equal(starts.asked,false,'accepted when Nanny is free and the real route exists '+JSON.stringify(starts));
  assert.ok(['seek','ask','approach'].includes(starts.phase),JSON.stringify(starts));
  const requested=await p.evaluate(()=>inceyQA.play(true));
  assert.equal(requested.after.phase,'ride');assert.ok(requested.mamAsked&&requested.onlyDry&&requested.rideDistance>45);
  const rideTap=await p.evaluate(()=>inceyQA.rideTap());
  await p.touchscreen.tap(rideTap.x,rideTap.y);
  await p.getByRole('button',{name:'Ask Nanny to get down',exact:true}).tap();
  const dismount=await p.evaluate(()=>inceyQA.wait(40));
  assert.equal(dismount.phase,'shrink','the next safe tick starts dismounting');
  assert.deepEqual(dismount.point,requested.after.point,'no mounted movement or teleport on that tick');
  const stopped=await p.evaluate(()=>inceyQA.wait(1000));
  assert.equal(stopped.phase,null,'Nanny finishes dismounting');
  assert.deepEqual(stopped.position,dismount.position,'the sibling stays the player character');
  assert.deepEqual(errors,[]);
  console.log(width,height,JSON.stringify({established,tapCount:first.taps,actualRide:Math.round(first.rideDistance+end.rideDistance),safe,phases:first.seen.concat(end.seen)}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
