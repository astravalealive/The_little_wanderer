'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','disposable fixture origins only');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch();
    let source=await response.text();
    const mark=' window.__v127Bridge={',init=/((?:window\.)?HaigenInceyWoodland(?:\?\.|\.)create\(state\.inceyWoodland,\s*\{)/g;
    assert.equal(source.split(mark).length,2);
    assert.equal([...source.matchAll(init)].length,1,'Locate exact ecology host constructor for deterministic test-only random rolls');
    source=source.replace(init,'$1random:()=>window.__inceyQARoll??.74,');
    source=source.replace(mark,`
     const inceyQADry=p=>inceySpiderDry(p);
     const inceyQALine=(a,b)=>{const n=Math.max(1,Math.ceil(dist(a,b)/7));return Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n})).every(inceyQADry);};
     const inceyQANear=(p,min=25,max=70)=>[min,(min+max)/2,max].flatMap(r=>Array.from({length:12},(_,i)=>({x:p.x+Math.cos(i*Math.PI/6)*r,y:p.y+Math.sin(i*Math.PI/6)*r}))).find(q=>inceyQALine(q,p));
     function inceyQATicks(n){const poses=[];for(let i=0;i<n;i++){time+=50;state.residentClock+=50;inceyEcology.tick(50);const p=inceyEcology.pose();if(p)poses.push(p);}return poses;}
     window.inceyEcologyQA={
      setup(){
       pageSuspended=true;state.daytime=12*180+43;state.campClearingDone=true;state.autonomy=false;state.resting=false;
       state.weather.mode='clear';state.weather.rain=0;state.weather.wetness=0;
       state.emberCookset='';state.food=8;state.fish=state.berries=state.vegetables=state.rawMeat=state.eggs=0;
       controlledSibling='haigen';grandparents.tick(0,state.residentClock);
       const home=inceyPetHome(),a=grandBook.actors.nanny,r=grandparents.runtime.nanny,sites=inceyClimbSites();
       if(!home||!sites.length)throw Error('No authored climb surfaces at the live First Clearing');
       Object.assign(a,grandparents.sites.nannySeat,{food:100,energy:100});Object.assign(r,{task:null,pose:'idle',dir:'down',retry:0});
       const point=inceyQANear(home,35,65);
       if(!point)throw Error('No dry viewer beside Incey’s hide');
       Object.assign(state,point);focusGameSiblingCamera(state);
       const rec=inceyEcology.record;rec.webs.length=0;rec.catch=null;rec.lastWeb=null;rec.lastCatch=null;
       inceyEcology.tuck(home);draw();
       return {home,sites,patch:Number(document.querySelector('meta[name="haigen-revision"]')?.content)};
      },
      dryRun(){
       window.__inceyQARoll=.78;
       const home=inceyPetHome(),poses=inceyQATicks(150);
       return {walked:poses.some(q=>dist(q,home)>25),dry:poses.every(inceyQADry),max:Math.max(...poses.map(q=>dist(q,home)))};
      },
      climb(){
       const site=inceyClimbSites().find(s=>s.rise>0&&inceyQANear(s,23,52));
       if(!site)throw Error('No real safe surface with a dry approach');
       window.__inceyQARoll=.02;inceyEcology.tuck(inceyQANear(site,23,52));
       let peak,steps=0;
       while(steps++<350){const q=inceyQATicks(1).at(-1);if(q&&q.rise>17){peak=q;break;}}
       if(!peak)throw Error('Climbing relies on actual reachable approved surfaces');
       cam.x=peak.x;cam.y=peak.y-65;draw();
       const hit=campCheckInHits.find(x=>x.name==='Incey Wincey');
       const bounds=gameCanvas.getBoundingClientRect(),zoom=worldZoom();
       const tap=hit&&{x:bounds.left+(W/2+(hit.x-cam.x)*zoom)*bounds.width/W,y:bounds.top+(H/2+(hit.y-12-cam.y)*zoom)*bounds.height/H};
       return {peak,ground:inceyQADry(peak),near:inceyClimbSites().some(s=>dist(s,peak)<3),tap};
      },
      rain(){
       close();const before=inceyEcology.pose();
       state.weather.mode='rain';state.weather.rain=1;const trace=inceyQATicks(230);
       state.weather.mode='clear';state.weather.rain=0;
       return {before,trace:trace.filter((_,i)=>!(i%8)),after:inceyEcology.pose()};
      },
      rainDetour(){
       // Actual cottage/yard collision: look for a dry point with no legal
       // decreasing 38-unit retreat step, but a connected route around it.
       const home=inceyPetHome(),dirs=[[1,0],[.707,.707],[0,1],[-.707,.707],[-1,0],[-.707,-.707],[0,-1],[.707,-.707]];
       const dry=inceyQADry,line=(a,b)=>{const n=Math.max(1,Math.ceil(dist(a,b)/6));return Array.from({length:n},(_,i)=>({x:a.x+(b.x-a.x)*(i+1)/n,y:a.y+(b.y-a.y)*(i+1)/n})).every(dry);};
       const start=[365,325,285,245,205,165,125,95,65].flatMap(r=>Array.from({length:24},(_,i)=>({x:home.x+r*Math.cos(i*Math.PI/12),y:home.y+r*Math.sin(i*Math.PI/12)}))).find(p=>dry(p)&&!line(p,home)&&!dirs.some(([x,y])=>{const q={x:p.x+x*38,y:p.y+y*38};return dist(q,home)<dist(p,home)-4&&line(p,q);}));
       if(!start)throw Error('No actual cottage detour fixture in this disposable world');
       inceyEcology.tuck(start);state.weather.mode='rain';state.weather.rain=1;
       let last=inceyEcology.pose(),walked=0,maxStep=0,allDry=true,maxHome=dist(last,home),away=false,after=last;
       for(let i=0;i<1100;i++){const q=inceyQATicks(1).at(-1),step=dist(q,last);walked+=step;maxStep=Math.max(maxStep,step);allDry&&=dry(q);maxHome=Math.max(maxHome,dist(q,home));away||=dist(q,home)>dist(start,home)+2;last=after=q;if(q.mode==='hide')break;}
       state.weather.mode='clear';state.weather.rain=0;
       return {start,home,after,walked,maxStep,allDry,maxHome,away,remaining:dist(after,home)};
      },
      birds(){
       const home=inceyPetHome(),vectors=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[.707,-.707],[-.707,.707],[-.707,-.707]];
       const where=[55,95,145,185,225,275,330].flatMap(d=>vectors.map(([x,y])=>({x:home.x+x*d,y:home.y+y*d})))
        .find(q=>inceyQADry(q)&&birdLandingSuitable(q.x,q.y));
       if(!where)throw Error('No real legal songbird ground near camp');
       const flock=birds.find(b=>birds.filter(c=>c.flock===b.flock).length>=3)?.flock;
       const mates=birds.filter(b=>b.flock===flock);
       if(mates.length<3)throw Error('No actual canonical flock with enough members');
       mates.slice(0,3).forEach((b,i)=>Object.assign(b,where,{x:where.x+i*28,air:0,birdReady:true,pecking:i===0,hiddenUntil:0,groundedUntil:time+4000}));
       const caught=mates[0];window.__inceyQARoll=.04;inceyEcology.tuck(where);
       const recordBefore=birds.length;
       inceyQATicks(11);
       const record=inceyEcology.record.catch;
       const original=window.HaigenUpdateBirds;
       let skipped=false,included=false;
       window.HaigenUpdateBirds=function(dt,host){skipped=!host.birds.includes(caught);included=host.birds.includes(mates[1])&&host.birds.includes(mates[2]);};
       try{updateBirds(50);}finally{window.HaigenUpdateBirds=original;}
       return {record,expected:caught.flock+':'+caught.phase,absent:inceyEcology.birdAbsent(caught),remaining:mates.filter(b=>!inceyEcology.birdAbsent(b)).length,lengthUnchanged:birds.length===recordBefore,skipped,included};
      },
      webs(){
       const home=inceyPetHome(),sites=inceyClimbSites().filter(s=>inceyQANear(s,22,45));
       if(sites.length<3)throw Error('At least three actual climb/web anchors needed for cleanup fixture: '+JSON.stringify({all:inceyClimbSites(),reachable:sites,home:inceyPetHome()}));
       const rec=inceyEcology.record,first=sites[0];
       window.__inceyQARoll=.34;inceyEcology.tuck(inceyQANear(first,22,45));
       for(let i=0;i<300&&!rec.webs.length;i++)inceyQATicks(1);
       const woven=inceyEcology.webs()[0];
       if(!woven)throw Error('The real small spider did not weave at a valid anchor');
       for(const site of sites){
        if(rec.webs.length>=3)break;
        if(!rec.webs.some(w=>w.id===site.id))rec.webs.push({id:site.id,made:state.daytime/180});
       }
       const eligible=inceyEcology.webs();
       if(eligible.length!==3)throw Error('Cleanup needs three visible webs at approved anchors');
       const nearest=eligible[0],mam=grandBook.actors.nanny,r=grandparents.runtime.nanny;
       const start=inceyQANear(nearest,50,90);
       if(!start||dist(start,home)>410)throw Error('Mam needs a legal camp start');
       Object.assign(mam,start,{food:100,energy:100});Object.assign(r,{task:null,pose:'idle',dir:'down'});
       const previous={...mam};
       const motion=[];let max=0,allDry=true,cleared=0,walked=0;
       for(let i=0;i<800;i++){
        const check={...mam},n=rec.webs.length;
        time+=50;state.residentClock+=50;
        const used=tickInceySweep(50,mam,r);
        if(used){
         const d=dist(check,mam);walked+=d;max=Math.max(d,max);allDry&&=inceyQADry(mam);motion.push(r.pose);
        }
        if(rec.webs.length<n)cleared+=n-rec.webs.length;
        if(rec.webs.length<=1)break;
       }
       draw();save();
       return {woven,cleared,walked,max,allDry,motion:[...new Set(motion)],startedOutside:dist(previous,nearest)>40,ids:rec.webs.map(w=>w.id),caught:rec.catch};
      },
      retained(){return {webs:inceyEcology.record.webs.map(w=>w.id),catch:inceyEcology.record.catch};}
     };
    `+mark);
    await r.fulfill({response,body:source});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.inceyEcologyQA&&window.HaigenInceyWoodland,null,{timeout:90000});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   const fixture=await p.evaluate(()=>inceyEcologyQA.setup());assert.ok(fixture.home&&fixture.sites.length);
   const dry=await p.evaluate(()=>inceyEcologyQA.dryRun());assert.ok(dry.walked&&dry.dry&&dry.max<=420,JSON.stringify(dry));
   const climb=await p.evaluate(()=>inceyEcologyQA.climb());assert.ok(climb.peak.rise>17&&climb.ground&&climb.near,JSON.stringify(climb));
   if(process.env.INCEY_QA_CAPTURE)await p.screenshot({path:process.env.INCEY_QA_CAPTURE+'/'+width+'-incey-climb.png'});
   assert.ok(climb.tap,'the painted elevated spider still has a world touch target');
   await p.touchscreen.tap(climb.tap.x,climb.tap.y);
   await p.getByRole('heading',{name:'Incey Wincey',exact:true}).waitFor({timeout:4000});
   const rain=await p.evaluate(()=>inceyEcologyQA.rain());assert.ok(rain.trace.every(q=>['descend','return','shelter','hide'].includes(q.mode)),JSON.stringify(rain));
   assert.equal(rain.after.rise,0);
   const detour=await p.evaluate(()=>inceyEcologyQA.rainDetour());
   assert.ok(detour.after.mode==='hide'&&detour.remaining<=.81&&detour.walked>dist2(detour.start,detour.home)&&detour.maxStep<=2.151&&detour.allDry&&detour.maxHome<=415&&detour.away,JSON.stringify(detour));
   const birds=await p.evaluate(()=>inceyEcologyQA.birds());
   assert.ok(birds.record?.id===birds.expected&&birds.absent&&birds.remaining>=2&&birds.lengthUnchanged&&birds.skipped&&birds.included,JSON.stringify(birds));
   const webs=await p.evaluate(()=>inceyEcologyQA.webs());
   assert.ok(webs.woven&&webs.cleared===2&&webs.walked>20&&webs.max<=12&&webs.allDry&&webs.motion.some(s=>/sweep/.test(s))&&webs.startedOutside&&webs.ids.length===1,JSON.stringify(webs));
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   assert.deepEqual(await p.evaluate(()=>inceyEcologyQA.retained()),{webs:webs.ids,catch:webs.caught});
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,height,JSON.stringify({roam:dry.max,climb:climb.peak.rise,rain:rain.after.mode,detour:detour.walked,maxStep:detour.maxStep,songbird:birds.expected,remaining:birds.remaining,swept:webs.cleared,walked:webs.walked}));
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
