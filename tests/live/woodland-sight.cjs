'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8927/haigen.html');
assert.equal(u.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=process.env.SIGHT_ENGINE?fs.readFileSync(process.env.SIGHT_ENGINE,'utf8'):await response.text(),marker=' window.__v127Bridge={';
    assert.equal(s.split(marker).length,2);
    await r.fulfill({response,body:s.replace(marker,`
     window.sightQA={
      setup(){
       state.autonomy=false;state.campTier=2;state.daytime=45;
       const home=amyHome(),a=amyActor,predator={id:123456789,type:'wolf'};
       const {x:cx,y:cy}=cottage;
       const isTree=o=>['tree','fir','bareTree','palm'].includes(o.type);
       const fixture=objects.filter(o=>isTree(o)&&dist(o,home)<650&&dist(o,home)>260&&canPlaceScenery(o)&&
           !state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&!landingClear(o)&&!campsiteProtected(o))
        .flatMap(tree=>[1,-1].map(side=>{
         const point={x:tree.x-side*58,y:tree.y},hidden={x:tree.x+side*84,y:tree.y},open={x:tree.x+side*42,y:tree.y+115};
         return {tree,point,hidden,open,dir:side>0?'right':'left'};
        })).find(q=>[q.point,q.hidden,q.open].every(o=>amyCanStand(o.x,o.y))&&
        ![q.point,q.hidden,q.open].some(o=>Math.abs(o.x-cx)<180&&Math.abs(o.y-cy)<235)&&
        !objects.some(o=>o!==q.tree&&isTree(o)&&dist(o,q.point)<68&&canPlaceScenery(o)));
       if(!fixture)throw Error('No real tree with dry ground on both sides');
       const {tree,point,hidden,open,dir}=fixture;
       Object.assign(state,{x:point.x,y:point.y+230});cam.x=tree.x;cam.y=tree.y;
       Object.assign(a,point,{ready:true,room:null,dir,moving:false,wait:0});
       state.amyLodging.position=point;
       for(const other of [...beasts,...regionalWildlife])if(hostileWildlife(other))state.defeatedWildlife[animalId(other)]=Date.now();
       regionalWildlife.push(predator);
       const mem=()=>residentBook.actors.amy.memory.filter(m=>m.tag==='wolfTrail');
       const verify=(p,phase,facing=dir)=>{
        Object.assign(a,point,{dir:facing,wait:0});Object.assign(predator,p);
        state.daytime=phase;state.residentClock+=4000;
        amyTrip.observeAt=0;amyTrip.holdUntil=0;
        residentBook.actors.amy.memory=[];
        const before=campDanger(a.x,a.y);
        tickAmy(0);
        return {before,records:mem(),shelter:!!amyRefuge.goal||!amyTrip.action};
       };
       const treeBlocked=verify(hidden,45),facingAway=verify(open,45,dir==='right'?'left':'right');
       const night=verify(open,121),spotted=verify(open,45);
       const role=residentBook.actors.amy;
       residentAI.writeDiary(residentBook,'amy',{now:state.residentClock,atHome:true,home:'amy-lodging',location:home});
       const loaded=residentAI.load(JSON.parse(JSON.stringify(residentBook)),residentRoster).actors.amy;
       const oldActor={...point,dir,room:'home'};
       const indoors=haigenPerception(oldActor).nearby.length;
       const farView=haigenPerception({...point,dir}).nearby;
       const cameraBefore=JSON.stringify(farView);cam.x-=1300;cam.y+=1200;
       const cameraAfter=JSON.stringify(haigenPerception({...point,dir}).nearby);
       const sightOn=typeof woodlandSightFrom==='function';
       let geometry={};
       if(sightOn){
        const g=homeExteriorGeometry(2);
        const wallA={x:g.x-g.w*.4,y:g.baseY-90,dir:'right'},wallB={x:g.x+g.w*.38,y:g.baseY-90};
        geometry={wall:woodlandSightFrom(wallA,{day:750,night:170}).sees(wallB),
          open:woodlandSightFrom({...point,dir},{day:195,night:113}).sees(open)};
       }
       cam.x=tree.x;cam.y=tree.y;
       return {tree:tree.id,point,open,nearby:farView.length,treeBlocked,facingAway,night,spotted,indoors,cameraStable:cameraBefore===cameraAfter,diary:loaded.diary.filter(m=>m.tag==='wolfTrail'),geometry};
      }
     };
    `+marker)});
   });
   await p.goto(u.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.sightQA,null,{timeout:60000});
   const v=await p.evaluate(()=>window.sightQA.setup());
   console.log(width,JSON.stringify(v));
   assert.ok(v.treeBlocked.before&&v.spotted.before,'the same real danger stays present independently of visual memory');
   assert.equal(v.treeBlocked.records.length,0,'a wolf behind a real tree must not be reported as seen');
   assert.equal(v.facingAway.records.length,0,'no firsthand report outside the field of view');
   assert.equal(v.night.records.length,0,'the unlit distant animal is outside night sight');
   assert.equal(v.spotted.records.length,1,'facing a clear daytime wolf records one observation');
   assert.equal(v.spotted.records[0].via,'firsthand');
   assert.deepEqual(v.spotted.records[0].location,{x:Math.round(v.open.x),y:Math.round(v.open.y)});
   assert.equal(v.diary.length,1,'the actual observation survives the existing diary save format');
   assert.equal(v.indoors,0);
   assert.ok(v.cameraStable&&v.nearby>0,'outdoor perceptions are independent of camera position');
   assert.deepEqual(v.geometry,{wall:false,open:true});
   assert.deepEqual(errors,[]);
   if(process.env.SIGHT_EVIDENCE)await p.screenshot({path:process.env.SIGHT_EVIDENCE+'/woodland-sight-'+width+'.png'});
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
