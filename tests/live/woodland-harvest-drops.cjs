'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8997/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().includes('woodland-harvest-drops.webp'))requests.push(r.url());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),marker=' window.__v127Bridge={';
   assert.equal(source.split(marker).length,2);
   await r.fulfill({response,body:source.replace(marker,`
   window.harvestQA={
    prep(type){
     pageSuspended=true;controlledSibling='haigen';state.autonomy=false;state.resting=false;state.campClearingDone=true;state.wood=1;state.stone=0;state.twigs=0;
     state.weather.mode='clear';state.weather.rain=0;state.daytime=31;state.tools.axe=state.tools.pickaxe=1;
     state.equipped=type==='rock'?'pickaxe':'axe';
     state.treeHits={};state.boulderHits={};
     for(const b of [...beasts,...regionalWildlife])if(hostileWildlife(b))b.residentRepelledUntil=time+600000;
     const dry=q=>grandStand(q.x,q.y)&&walkingLakeLevel(q.x,q.y)>1&&!campDanger(q.x,q.y);
     const lookup=o=>Array.from({length:12},(_,i)=>({x:o.x+91*Math.cos(i*Math.PI/6),y:o.y+91*Math.sin(i*Math.PI/6)}))
      .find(q=>dry(q)&&objects.filter(z=>z.type===type&&!state.removed.includes(z.id)&&!campsiteProtected(z)&&dist(q,z)<130).sort((a,b)=>dist(q,a)-dist(q,b))[0]===o);
     const clutter=o=>objects.filter(q=>q!==o&&['tree','fir','bareTree','rock','bush'].includes(q.type)&&
      Math.abs(q.x-o.x)<118&&q.y>o.y+26&&q.y<o.y+192&&teamSceneryOK(q)).length;
     const source=objects.filter(o=>o.type===type&&teamSceneryOK(o)&&rbWoodland(o.x,o.y)&&dist(o,firstFire)>260&&dist(o,firstFire)<1000&&
       islandDepth(o.x,o.y)>130&&!landingClear(o)&&dist(o,nico)>185&&dist(o,ruins)>240&&lookup(o))
      .map(o=>({o,count:clutter(o)})).sort((a,b)=>a.count-b.count||dist(a.o,firstFire)-dist(b.o,firstFire))[0]?.o;
     if(!source)throw Error('No eligible '+type);
     const at=lookup(source);
     Object.assign(state,at);cameraDetached=false;setCameraZoom(1);
     cam.x=source.x;cam.y=source.y-40;
     draw();
     return {id:source.id,hits:type==='rock'?3+Math.abs(source.id)%3:3};
    },
    clean(region){
     pageSuspended=true;
     state.daytime=region||31;state.weather.mode='clear';state.weather.rain=0;
     controlledSibling='haigen';state.autonomy=false;state.resting=false;state.equipped='hands';
    },
    info(id){
     return {removed:state.removed.includes(id),wood:state.wood,twigs:state.twigs,stone:state.stone,
      tree:state.fallen.filter(o=>o.id.split('-').at(-2)===String(id)),pieces:state.stoneDrops.filter(o=>o.source===id)};
    },
    render(id,kind,night=false){
     this.clean(night?110:31);
     const info=this.info(id),focus=kind==='stone'?info.pieces[0]:info.tree.find(o=>o.kind===kind);
     if(!focus)return [];
     cam.x=focus.x;cam.y=focus.y-26;setCameraZoom(1);
     const cells=[],drawImage=ctx.drawImage;
     ctx.drawImage=function(im,...args){if(im===harvestDropArt)cells.push(args[0]);return drawImage.call(this,im,...args);};
     try{draw();}finally{ctx.drawImage=drawImage;}
     return cells;
    },
    near(id,kind){
     this.clean(0);
     const available=this.info(id)[kind==='stone'?'pieces':'tree'].filter(o=>kind==='stone'||o.kind===kind);
     if(!available.length)throw Error('No '+kind+' to collect');
     // A dry spot alone is insufficient: another fragment may be closer.
     // Survey the real interaction target before the trusted touch, rather
     // than allowing an arbitrary first fragment to define success afterward.
     for(const o of available){
     // Isolate the pickup from ambient interact priorities, not from its
     // real chop/mining output, saved location or inventory behaviour.
     if(kind==='twig'){
      for(const q of objects)if(['mushroom','bush'].includes(q.type)&&dist(o,q)<140&&!state.removed.includes(q.id))state.removed.push(q.id);
      for(let i=woodlandDetails.length-1;i>=0;i--)if(woodlandDetails[i].kind==='fungi'&&dist(o,woodlandDetails[i])<140)woodlandDetails.splice(i,1);
      for(const q of [...frogs,...woodlandCritters])if(dist(o,q)<135)Object.assign(q,{x:WORLD_MIN+200,y:WORLD_MIN+200});
     }
     const q=[{x:o.x,y:o.y},...[16,27,43].flatMap(r=>Array.from({length:12},(_,i)=>({x:o.x+r*Math.cos(i*Math.PI/6),y:o.y+r*Math.sin(i*Math.PI/6)})))]
      .find(q=>{
       if(!grandStand(q.x,q.y)||campDanger(q.x,q.y))return false;
       Object.assign(state,q);
       const seen=closest();
       if(kind==='stone'){
        const ordered=state.stoneDrops.filter(d=>dist(state,d)<99).sort((a,b)=>dist(state,a)-dist(state,b));
        // Match the real nearest-pickup rule and avoid near-tied footings.
        return ordered[0]===o&&(!ordered[1]||dist(state,ordered[1])-dist(state,o)>5);
       }
       return seen?.o===o;
      });
     if(q){Object.assign(state,q);return o.id;}
     }
     throw Error('No exact pickup footing: '+kind);
    },
    art:()=>!!harvestDropArt?.complete&&harvestDropArt.naturalWidth===384
   };
   `+marker)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.harvestQA,null,{timeout:80000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(requests,[],'unused pickup atlas does not load at startup');
  const tree=await p.evaluate(()=>harvestQA.prep('tree'));
  const use=p.locator('#useBtn');
  for(let i=0;i<tree.hits;i++)await use.tap();
  const wood=await p.evaluate(id=>harvestQA.info(id),tree.id);
  assert.equal(wood.removed,true);assert.deepEqual(wood.tree.map(o=>o.kind),['log','log','twig','leaves']);assert.equal(wood.wood,1);
  await p.evaluate(id=>harvestQA.render(id,'log'),tree.id);
  await p.waitForFunction(()=>harvestQA.art());
  const cells=await p.evaluate(id=>harvestQA.render(id,'log'),tree.id);
  assert.ok(cells.filter(x=>x===0).length>=2&&cells.includes(128));
  if(process.env.HARVEST_OUTPUT)await p.screenshot({path:process.env.HARVEST_OUTPUT+'/'+width+'-timber.png'});
  if(process.env.HARVEST_OUTPUT){
   await p.evaluate(id=>harvestQA.render(id,'twig',true),tree.id);
   await p.screenshot({path:process.env.HARVEST_OUTPUT+'/'+width+'-timber-night.png'});
  }
  const aimed=await p.evaluate(id=>harvestQA.near(id,'twig'),tree.id);
  await p.locator('#interactBtn').tap();
  const take=await p.evaluate(id=>harvestQA.info(id),tree.id);
  assert.equal(take.twigs,2);assert.ok(!take.tree.some(o=>o.id===aimed));

  const rock=await p.evaluate(()=>harvestQA.prep('rock'));
  for(let i=0;i<rock.hits;i++)await use.tap();
  const broken=await p.evaluate(id=>harvestQA.info(id),rock.id);
  assert.equal(broken.removed,true);
  assert.equal(broken.stone,0);assert.equal(broken.pieces.length,3+Math.abs(rock.id)%4);
  assert.equal(new Set(broken.pieces.map(o=>o.id)).size,broken.pieces.length);
  const facets=await p.evaluate(id=>harvestQA.render(id,'stone'),rock.id);
  assert.equal(facets.filter(x=>x===256).length,broken.pieces.length);
  if(process.env.HARVEST_OUTPUT)await p.screenshot({path:process.env.HARVEST_OUTPUT+'/'+width+'-stone.png'});
  assert.equal(requests.length,1,'one shared atlas request');
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual((await p.evaluate(id=>harvestQA.info(id),rock.id)).pieces,broken.pieces);
  const lifted=await p.evaluate(id=>harvestQA.near(id,'stone'),rock.id);
  await p.locator('#interactBtn').tap();
  const kept=await p.evaluate(id=>harvestQA.info(id),rock.id);
  assert.equal(kept.stone,1);assert.equal(kept.pieces.length,broken.pieces.length-1);
  assert.ok(!kept.pieces.some(o=>o.id===lifted));
  assert.deepEqual(kept.pieces,broken.pieces.filter(o=>o.id!==lifted),'one exact selected fragment, all other fragments kept');
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const keptReload=await p.evaluate(id=>harvestQA.info(id),rock.id);
  assert.equal(keptReload.stone,1);assert.deepEqual(keptReload.pieces,kept.pieces);
  const second=await p.evaluate(id=>harvestQA.near(id,'stone'),rock.id);assert.notEqual(second,lifted);
  await p.locator('#interactBtn').tap();
  const afterSecond=await p.evaluate(id=>harvestQA.info(id),rock.id);
  assert.equal(afterSecond.stone,2);assert.deepEqual(afterSecond.pieces,kept.pieces.filter(o=>o.id!==second));
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const final=await p.evaluate(id=>harvestQA.info(id),rock.id);
  assert.equal(final.stone,2);assert.deepEqual(final.pieces,afterSecond.pieces);
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': real axe/pick strikes, three painted frames, late-loaded atlas, preserved drops and pickups after reload.');
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
