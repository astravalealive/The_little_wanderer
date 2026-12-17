'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8962/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [w,h] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={';assert.equal(source.split(m).length,2);
   await r.fulfill({response,body:source.replace(m,`
    window.forgeKitchenQA={
     setup(seated=true,ingredient='rawMeat'){
      const c=emberKitchenRooms();
      const gate=emberInteriorAPI.gates.great;
      controlledSibling='haigen';emberGateCooldown=0;emberEnter(gate,false,'haigen');
      [emberRoom.x,emberRoom.y]=c.cook.at(-1);emberPan=null;
      state.campClearingDone=true;state.autonomy=false;
      state.emberTrade={...emberTrade.clean(null),active:false,gold:0};
      state.emberForgeWork=emberForge.clean(null);
      Object.assign(state.emberForgeWork,{ore:0,bars:0});
      Object.assign(emberKitchen,emberKitchenAPI.clean(null));emberCrew.provisions=0;
      for(const d of emberCrew.people)Object.assign(d,{mode:d.id===0?'work':d.id===2?(seated?'meal':'work'):'yard',elapsed:0,leg:-1,hunger:40,fatigue:3,quarters:'east-living-1'});
      emberKitchenAPI.stock(emberKitchen,emberCrew,ingredient);
      const roster=emberForge.insideCrew(emberCrew,state.emberForgeWork,c),d=roster.find(d=>d.id===2);
      return {inspect:emberShopTarget()?.label,area:emberInteriorAPI.area(emberRoom.x,emberRoom.y),
       pos:[emberRoom.x,emberRoom.y],dave:[d.x,d.y],cook:c.cook.at(-1),
       safe:c.cook.every((p,i)=>Array.from({length:12},(_,j)=>j/11).every(t=>{
        const q=c.cook[i-1]||p;return emberInteriorAPI.walkable(q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t);})),
       hearth:emberCookHearth};
     },
     run(want,holdDave=true){
      const c=emberKitchenRooms(),crew=emberCrew.people;
      let walked=0,last=null,max=0,dry=true,ticks=0,daveWalk=0,lastDave=null;
      for(;ticks<1800;ticks++){
       if(want==='cooking'&&crew[0].mode==='cook'&&emberKitchen.protest===emberKitchen.serial||want==='ready'&&emberKitchen.animal>0||want==='notices'&&emberKitchen.protest>0||want==='veg'&&emberCrew.provisions>0&&!emberKitchen.batch)break;
       tickEmberCrew(50);
       const people=emberForge.insideCrew(emberCrew,state.emberForgeWork,c),p=people.find(p=>p.id===0),dave=people.find(p=>p.id===2);
       if(dave?.moving&&lastDave)daveWalk+=dist(lastDave,dave);
       lastDave=dave;
       if(p&&p.moving&&crew[0].mode==='toCook'){
        if(last){const d=dist(last,p);walked+=d;max=Math.max(max,d);}
        dry&&=emberInteriorAPI.walkable(p.x,p.y);last=p;
       }
       // Keep the fixture's Dave at his actual dinner place throughout this short proof.
       if(holdDave){crew[2].mode='meal';crew[2].elapsed=0;}
      }
      return {ticks,walked,max,dry,daveWalk,...this.read()};
     },
     read(){
      const c=emberKitchenRooms(),people=emberForge.insideCrew(emberCrew,state.emberForgeWork,c),cook=people.find(x=>x.activity==='cooking');
      return {batch:emberKitchen.batch&&{...emberKitchen.batch},stock:{...emberKitchen.stock},provisions:emberCrew.provisions,
       animal:emberKitchen.animal,serial:emberKitchen.serial,protest:emberKitchen.protest,speech:emberKitchenSpeech,
       cook:cook&&[cook.id,cook.x,cook.y]};
     },
     addFish(){return emberKitchenAPI.stock(emberKitchen,emberCrew,'fish');}
    };`+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.forgeKitchenQA,undefined,{timeout:60000});
  await ready();
  const s=await p.evaluate(()=>forgeKitchenQA.setup());console.log('kitchen',w,s);
  assert.equal(s.inspect,'Cook hearth');assert.equal(s.area,'East Mess Hall');assert.ok(s.safe&&s.hearth);
  const meat=await p.evaluate(()=>forgeKitchenQA.run('cooking'));
  console.log('cooking',w,meat);
  assert.ok(meat.dry&&meat.walked>900&&meat.max<5);
  assert.deepEqual(meat.cook,[0,...s.cook]);
  assert.equal(meat.batch.key,'rawMeat');assert.equal(meat.stock.rawMeat,0);assert.equal(meat.serial,meat.protest);
  assert.ok(meat.speech.some(l=>l.id===2&&/Meat in the shared pot/.test(l.text)));
  assert.ok(meat.speech.some(l=>l.thought));
  if(process.env.KITCHEN_QA_OUT)await p.screenshot({path:process.env.KITCHEN_QA_OUT+'/pot-'+w+'.png'});
  const cooked=await p.evaluate(()=>forgeKitchenQA.run('ready'));
  assert.equal(cooked.animal,1);assert.equal(cooked.provisions,1);assert.equal(cooked.batch,null);
  assert.ok(await p.evaluate(()=>forgeKitchenQA.addFish()));
  await p.locator('#interactBtn').tap();
  await p.getByRole('heading',{name:'Forge cookpot'}).waitFor({timeout:8000});
  await p.getByRole('button',{name:'Cook fish stew'}).tap();
  const fish=await p.evaluate(()=>forgeKitchenQA.read());
  assert.equal(fish.batch.key,'fish');assert.equal(fish.stock.fish,0);assert.equal(fish.batch.cook,null);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const after=await p.evaluate(()=>forgeKitchenQA.read());
  assert.equal(after.batch.key,'fish');assert.equal(after.stock.fish,0);assert.equal(after.animal,1);
  if(w===1024){
   const notice=await p.evaluate(()=>{forgeKitchenQA.setup(false);return forgeKitchenQA.run('notices',false);});
   assert.ok(notice.daveWalk>900&&notice.protest===1&&notice.speech.some(l=>l.id===2&&/shared pot/.test(l.text)));
   console.log('PASS Dave really walks over before noticing meat',Math.round(notice.daveWalk));
   const veg=await p.evaluate(()=>{forgeKitchenQA.setup(true,'vegetables');return forgeKitchenQA.run('veg');});
   assert.deepEqual([veg.provisions,veg.animal,veg.protest],[1,0,0]);
   assert.ok(veg.speech.some(l=>l.id===2&&l.text==='Now you’re talking.'));
   console.log('PASS vegetable control: a real vegan serving and a friendly answer, not a complaint');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS real walk to East hearth, physical cook, Dave grumble, reusable bubbles, touch cook and reload',w,h);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
