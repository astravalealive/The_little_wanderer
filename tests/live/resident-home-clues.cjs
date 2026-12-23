'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),err=[];
  p.on('pageerror',e=>err.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),raw=await res.text(),k=' window.__v127Bridge={';
   // Stop fixture simulation on the first ready frame, before slow remote sprite
   // loading can allow the real residents to finish their morning jobs.
   const boot='window.__haigenWorldReady=true;';assert.equal(raw.split(boot).length,2);
   const s=raw.replace(boot,boot+'pageSuspended=true;');assert.equal(s.split(k).length,2);
   await r.fulfill({response:res,body:s.replace(k,`
    const restoredClues=[structuredClone(state.elfGroveClues??null),structuredClone(state.residentYardClues??null)];
    window.clueQA={
     ready:()=>nordicPostFrames.length===4&&nordicFlameFrames.length===6&&elfResidents.every(e=>e.frames.length===4),
     init(){
      pageSuspended=true;state.daytime=434*180+25;state.autonomy=false;state.resting=false;state.weather.rain=0;
      Object.assign(state,{x:1540,y:1406});cameraDetached=true;
      for(const e of elfResidents)e.wait=e.i*750;
      return this.read();
     },
     read(){return {elf:elfGroveClues(),yard:yardClues(),elfData:structuredClone(state.elfGroveClues??null),
      yardData:structuredClone(state.residentYardClues??null),
      supply:[state.wood,state.stone,state.twigs,state.trollDressedStone,emberCrew.provisions],
      visited:elfResidents.map(e=>[e.room,e.worked]),materials:elfResidents.map(e=>e.clueMaterials),visible:[]};},
     noKit(){
      const e={i:0,room:'woods',worked:1,clueMaterials:0};
      const proof=elfClueJob({...e,clueMaterials:1},434,false);
      if(!proof)return null;
      Object.assign(e,{x:proof.x,y:proof.y});
      return {offered:!!elfClueJob(e,434,false),installed:finishElfClue(e,proof,434)};
     },
     live(phase,kind){
      state.daytime=434*180+phase;let steps=0,moves=0,max=0;const events=[];
      const readPos=()=>kind==='elf'?elfResidents:kind==='troll'?caveTrolls:[emberCrew.people[1]];
      const clues=()=>kind==='elf'?elfGroveClues():yardClues().filter(c=>kind==='troll'?['stoneTorch','cairn'].includes(c.kind):['ironTorch','maker'].includes(c.kind));
      const key=p=>p.kind+':'+p.x+','+p.y;
      const seen=new Set(clues().map(key)),earned=new Set();
      const n=kind==='elf'?2100:1150;
      for(let j=0;j<n;j++){
       const before=readPos().map(e=>[e.x,e.y,e.room,e.mode]);time+=50;
       if(kind==='elf'){state.residentClock+=50; /* mirror the real unpaused resident clock */ updatePeacefulElves(50);}
       if(kind==='troll')updateCaveResidents(50);
       if(kind==='dwarf')tickEmberCrew(50);
       const after=readPos();if(kind==='elf')for(const e of after)if(e.clueMaterials===1)earned.add(e.i);after.forEach((e,i)=>{
        if((kind==='dwarf'||e.room==='woods')&&e.room===before[i][2]&&e.mode===before[i][3]){
         const distance=Math.hypot(e.x-before[i][0],e.y-before[i][1]);
         if(distance>0){steps++;moves+=distance;max=Math.max(max,distance);}
        }
       });
       for(const c of clues())if(!seen.has(key(c))){
        const owner=kind==='dwarf'?after[0]:kind==='troll'?after.find(e=>e.sprite===(c.kind==='stoneTorch'?3:5)):
         after.find(e=>elfClueSaved(e.i)&&Math.hypot(c.x-e.x,c.y-e.y)<40);
        const d=owner?Math.hypot(c.x-owner.x,c.y-owner.y):99999;
        events.push({kind:c.kind,x:c.x,y:c.y,d,stand:autoStand(c.x,c.y),dry:walkingLakeLevel(c.x,c.y)>=1});seen.add(key(c));
       }
       if(kind==='troll'&&yardClues().filter(c=>['stoneTorch','cairn'].includes(c.kind)).length===2&&phase<67)break;
       if(kind==='dwarf'&&yardClues().filter(c=>['ironTorch','maker'].includes(c.kind)).length===2&&phase<67)break;
      }
      return {...this.read(),events,steps,max,moves,earned:[...earned]};
     },
     view(group,phase,rain=0){
      const q=group==='elf'?{x:3610,y:2300}:group==='troll'?{x:3710,y:676}:{x:6946,y:2585};
      Object.assign(cam,q);cameraDetached=true;cameraZoom=.91;cameraLastPanAt=performance.now();state.daytime=434*180+phase;state.weather.rain=rain;
      draw();drawMoonlight();const all=group==='elf'?elfGroveClues():yardClues().filter(p=>group==='troll'?['stoneTorch','cairn'].includes(p.kind):['ironTorch','maker'].includes(p.kind));
      return all.map(c=>({...c,lit:elfClueIsLit(c)}));
     },
     reload:()=>restoredClues
    };
   `+k)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.clueQA?.ready(),null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const initial=await p.evaluate(()=>clueQA.init());assert.deepEqual(initial.elf,[]);assert.deepEqual(initial.yard,[]);
  assert.deepEqual(await p.evaluate(()=>clueQA.noKit()),{offered:false,installed:false});
  const morning=await p.evaluate(()=>clueQA.live(25,'elf'));
  assert.equal(morning.elf.length,4,JSON.stringify(morning));assert.deepEqual(morning.earned.sort(),[0,1,2,3]);assert.deepEqual(morning.materials,[0,0,0,0]);assert.ok(morning.visited.every(v=>v[1]>=2));
  assert.ok(morning.moves>600&&morning.max<8);
  assert.equal(morning.events.length,4);assert.ok(morning.events.every(e=>e.d<39&&e.stand&&e.dry),JSON.stringify(morning.events));
  assert.ok((await p.evaluate(()=>clueQA.view('elf',55))).every(c=>!c.lit));
  if(process.env.CLUES_OUT)await p.screenshot({path:process.env.CLUES_OUT+'/elf-day-'+width+'.png'});
  const lit=await p.evaluate(()=>clueQA.live(90,'elf'));
  assert.ok(lit.visited.every(v=>v[0]==='stump'),JSON.stringify(lit)); 
  assert.equal((await p.evaluate(()=>clueQA.view('elf',106))).filter(c=>c.lit).length,2);
  if(process.env.CLUES_OUT)await p.screenshot({path:process.env.CLUES_OUT+'/elf-night-'+width+'.png'});
  assert.ok((await p.evaluate(()=>clueQA.view('elf',106,.96))).every(c=>!c.lit));
  assert.deepEqual(lit.materials,[0,0,0,0],'relighting uses no new woodworking stock');
  const trolls=await p.evaluate(()=>{clueQA.view('troll',34);return clueQA.live(34,'troll')});
  assert.deepEqual(trolls.yard.filter(q=>q.kind==='stoneTorch'||q.kind==='cairn').map(c=>c.kind).sort(),['cairn','stoneTorch'],JSON.stringify(trolls));
  assert.equal(trolls.events.length,2);assert.ok(trolls.events.every(e=>e.d<39&&e.stand&&e.dry),JSON.stringify(trolls.events));
  assert.ok(trolls.moves>30&&trolls.max<12);
  const dwarves=await p.evaluate(()=>{clueQA.view('dwarf',34);return clueQA.live(34,'dwarf')});
  assert.deepEqual(dwarves.yard.filter(q=>q.kind==='ironTorch'||q.kind==='maker').map(c=>c.kind).sort(),['ironTorch','maker'],JSON.stringify(dwarves));
  assert.equal(dwarves.events.length,2);assert.ok(dwarves.events.every(e=>e.d<39&&e.stand&&e.dry),JSON.stringify(dwarves.events));
  assert.ok(dwarves.moves>30&&dwarves.max<12);
  await p.evaluate(()=>clueQA.view('dwarf',56));
  if(process.env.CLUES_OUT)await p.screenshot({path:process.env.CLUES_OUT+'/dwarf-day-'+width+'.png'});
  await p.evaluate(()=>clueQA.view('troll',56));
  if(process.env.CLUES_OUT)await p.screenshot({path:process.env.CLUES_OUT+'/troll-day-'+width+'.png'});
  const trollNight=await p.evaluate(()=>{clueQA.view('troll',90);return clueQA.live(90,'troll')});
  assert.equal((await p.evaluate(()=>clueQA.view('troll',107))).filter(c=>c.lit).length,1,JSON.stringify(trollNight));
  if(process.env.CLUES_OUT)await p.screenshot({path:process.env.CLUES_OUT+'/troll-night-'+width+'.png'});
  const dwarfNight=await p.evaluate(()=>{clueQA.view('dwarf',90);return clueQA.live(90,'dwarf')});
  assert.equal((await p.evaluate(()=>clueQA.view('dwarf',107))).filter(c=>c.lit).length,1,JSON.stringify(dwarfNight));
  if(process.env.CLUES_OUT)await p.screenshot({path:process.env.CLUES_OUT+'/dwarf-night-'+width+'.png'});
  assert.deepEqual(dwarfNight.supply.slice(0,4),initial.supply.slice(0,4));
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>clueQA.reload()),[dwarfNight.elfData,dwarfNight.yardData]);
  assert.deepEqual(err,[]);
  console.log('Physical resident placement, varied motifs, moonlight and wet cutoff, reload',width,height,JSON.stringify({elves:morning.events,trolls:trolls.events,dwarves:dwarves.events,light:lit.elfData}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
