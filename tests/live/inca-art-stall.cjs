'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const fixture=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});page.on('console', m=>{if(m.type()==='error')console.error(m.text());});
  await page.addInitScript(({key,fixture})=>{
   if(!sessionStorage.getItem('seeded')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('seeded','1');}
  },{key,fixture:{...fixture,autonomy:false,daytime:15,atelier:{works:[{id:1,seed:29,kind:0,title:'Old woods',price:3,day:1}],draft:null,stash:25,purse:11,next:2}}});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async route=>{
   const response=await route.fetch(),source=await response.text(),anchor=' window.__v127Bridge={';
   assert.ok(source.includes(anchor));
   await route.fulfill({response,body:source.replace(anchor,`
   window.artQA={
    stage(){
     const p=Array.from({length:36},(_,i)=>({x:artSeat.x+180*Math.cos(i*Math.PI/18),y:artSeat.y+180*Math.sin(i*Math.PI/18)}))
      .find(p=>incaLand(p.x,p.y)&&!campDanger(p.x,p.y)&&awakeningRoute(artSeat,9,p)?.length);
     if(!p)throw Error('No walkable start near art easel');
     Object.assign(incaActor,{...p,dir:'left',ready:true,room:null,napping:false,moving:false,target:null,activity:null});
     const m=incaMind();Object.assign(m.needs,{health:99,hunger:98,energy:90});m.coins=7;
     delete m.artView;delete m.lastPaintedView;
     state.daytime=15;controlledSibling='inca';focusGameSiblingCamera(incaActor);incaArtNextLook=0;return p;
    },
    observed(){return incaMind().artView;},
    paint(){
     const a=incaActor,m=incaMind();controlledSibling='haigen';let travel=0,previous={x:a.x,y:a.y},largest=0,shown=false;
     for(let i=0;i<1200;i++){time+=40;incaArtTick(40,a,m,m.needs);const d=dist(a,previous);travel+=d;largest=Math.max(largest,d);previous={x:a.x,y:a.y};
      if(incaArtPose&&atelier.incaProgress>700)shown=true;
      if(atelier.works.some(w=>w.artist==='inca'&&w.advertised))break;}
     return {travel,largest,shown,works:atelier.works,coins:m.coins,purse:atelier.purse,stash:atelier.stash};
    },
    trade(){
     const w=atelier.works.find(w=>w.artist==='inca'),old=atelier.works[0];
     const a=sellPainting(w,'Bram'),again=sellPainting(w,'Pip'),b=sellPainting(old,'Orla');
     return {a,again,b,coins:incaMind().coins,purse:atelier.purse,stash:atelier.stash};
    },
    stall(){
     const p={x:artCart.x,y:artCart.y+43};
     state.autonomy=false;controlledSibling='haigen';cameraDetached=false;Object.assign(state,p);focusGameSiblingCamera(state);
    },
    hall(){artGallery(null,true);return document.getElementById('modalBody').querySelector('h2')?.textContent;},
    read(){return {works:atelier.works,coins:incaMind().coins,purse:atelier.purse,stash:atelier.stash};}
   };
   `+anchor)});
  });
  const ready=()=>page.waitForFunction(()=>!!(window.__haigenWorldReady&&window.artQA),null,{polling:250,timeout:65000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready().catch(async e=>{console.error(await page.evaluate(()=>[typeof window.artQA,window.__haigenWorldReady,window.__v127UIReady,document.title]));throw e;});
  const from=await page.evaluate(()=>artQA.stage());console.log('At art observation point',from);
  await page.waitForFunction(()=>artQA.observed()?.source==='rendered view',null,{polling:250,timeout:30000});
  const observed=await page.evaluate(()=>artQA.observed());
  assert.ok(Math.hypot(observed.x-from.x,observed.y-from.y)<12);assert.match(observed.colours,/^[a-f0-9]{288}$/);
  assert.ok(new Set(observed.colours.match(/.../g)).size>10);
  const painted=await page.evaluate(()=>artQA.paint());console.log('Art walk',Math.round(painted.travel),painted.shown);
  assert.ok(painted.travel>=155,JSON.stringify(painted));assert.ok(painted.largest<=4);assert.equal(painted.shown,true);
  const art=painted.works.find(w=>w.artist==='inca');
  assert.ok(art?.advertised,JSON.stringify(painted));assert.equal(art.colours,observed.colours);
  assert.equal(painted.coins,7);assert.equal(painted.purse,11);
  await page.evaluate(()=>artQA.stall());
  await page.getByRole('button',{name:'View paintings',exact:true}).tap();
  await page.getByRole('heading',{name:'Inca’s Art Stall'}).waitFor();
  assert.equal(await page.getByText(/By Inca · Day/).count(),1);
  assert.equal(await page.getByText(/By Haigen · Day/).count(),1);
  if(process.env.ART_QA_CAPTURE)await page.screenshot({path:process.env.ART_QA_CAPTURE+'/'+width+'-inca-art.png'});
  const t=await page.evaluate(()=>artQA.trade());
  assert.deepEqual(t,{a:true,again:false,b:true,coins:7+art.price,purse:14,stash:22-art.price});
  await page.reload({waitUntil:'commit',timeout:90000});await ready().catch(async e=>{console.error(await page.evaluate(()=>[typeof window.artQA,window.__haigenWorldReady,window.__v127UIReady,document.title]));throw e;});
  const after=await page.evaluate(()=>artQA.read());assert.equal(after.coins,t.coins);assert.equal(after.purse,t.purse);
  assert.equal(after.works.find(w=>w.id===art.id).buyer,'Bram');assert.equal(after.works[0].buyer,'Orla');
  assert.equal(await page.evaluate(()=>artQA.hall()),'Inca’s Hall of Visions');
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+' art: observed '+observed.subject+', walked '+Math.round(painted.travel)+', displayed and separately credited both artists, verified reload');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
