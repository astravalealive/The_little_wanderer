'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8988/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(s.split(mark).length,2);
   const init='b.x=p.x;b.y=p.y;b.companionReady=true;wolfFangSave.x=p.x;wolfFangSave.y=p.y;';
   assert.equal(s.split(init).length,2);
   const hook=`
   window.wolfStoneQA={
    prepare(){
     pageSuspended=true;state.autonomy=false;
     const wolf=beasts.find(isWolfFang),post=wolfFangStonePost();
     return {wolf:{x:wolf.x,y:wolf.y},post,stone:{...ruins},saved:{...wolfFangSave},
      count:beasts.filter(isWolfFang).length,ally:campAnimalAlly(wolf),name:wolf.name};
    },
    run(){
     const wolf=beasts.find(isWolfFang),post=wolfFangStonePost(),home=amyHome();
     const x=home.x,y=home.y;
     const start=[[-74,49],[74,49],[0,90],[0,-90],[-90,0],[90,0]]
      .map(([dx,dy])=>({x:x+dx,y:y+dy})).find(p=>wolfFangLand(p.x,p.y));
     if(!start)throw Error('No dry legacy starting location near Amy’s home');
     Object.assign(wolfFangSave,start);wolf.companionReady=false;
     Object.assign(amyActor,{x,y,ready:true});
     let moved=0,max=0,dry=true;
     updateWolfFang(wolf,0);
     const restored=dist(wolf,start)===0;
     for(let i=0;i<1100&&dist(wolf,post)>19;i++){
      const prior={x:wolf.x,y:wolf.y};time+=50;updateWolfFang(wolf,50);
      const d=dist(wolf,prior);moved+=d;max=Math.max(max,d);if(d>.01)dry&&=wolfFangLand(wolf.x,wolf.y);
     }
     const gap=dist(wolf,post);
     const test=Array.from({length:12},(_,i)=>({x:wolf.x+Math.cos(i*Math.PI/6)*36,y:wolf.y+Math.sin(i*Math.PI/6)*36}))
      .find(p=>wolfFangLand(p.x,p.y)&&dist(p,ruins)<=205);
     if(!test)throw Error('No dry approach for a hostile wolf');
     const was=wolf.cooldown;
     const intruder={...test,type:'wolf',id:987321,windupMs:50,lungeMs:20,residentRepelledUntil:0};
     regionalWildlife.push(intruder);wolf.guardScanAt=0;wolf.cooldown=0;
     try{time+=50;updateWolfFang(wolf,50);}finally{regionalWildlife.pop();}
     const deterred=intruder.residentRepelledUntil>time&&intruder.windupMs===0&&intruder.lungeMs===0&&wolf.mode==='confronting';
     const pos={x:wolf.x,y:wolf.y};save();
     return {gap,moved,max,dry,restored,deterred,pos,start};
    },
    panel(who){
     controlledSibling=who;const a=who==='inca'?incaActor:state;
     Object.assign(a,{x:ruins.x+88,y:ruins.y+77,ready:true,room:null,moving:false});
     runeResearchPanel();
    }
   };
   `;
   await r.fulfill({response,body:s.replace(init,init+'window.wolfInitQA={x:b.x,y:b.y};').replace(mark,hook+mark)});
  });
  const ready=()=>page.waitForFunction(()=>window.wolfStoneQA&&window.__haigenWorldReady&&window.__v127UIReady&&window.wolfInitQA,null,{timeout:100000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const first=await page.evaluate(()=>wolfStoneQA.prepare());
  assert.ok(first.ally&&first.count===1&&first.name==='Wolf Fang');assert.ok(first.post&&Math.hypot(first.wolf.x-first.post.x,first.wolf.y-first.post.y)<20);
  const ret=await page.evaluate(()=>wolfStoneQA.run());console.log(width,JSON.stringify({first,ret}));
  assert.ok(ret.restored&&ret.dry&&ret.max<=8.76&&ret.moved>450&&ret.gap<20&&ret.deterred);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await page.evaluate(()=>window.wolfInitQA),ret.pos);
  await page.evaluate(()=>wolfStoneQA.prepare());
  for(const who of ['haigen','inca']){
   await page.evaluate(w=>wolfStoneQA.panel(w),who);
   await page.getByText('Wolf Fang was Grandad’s companion.',{exact:false}).waitFor();
   await page.getByRole('button',{name:'Pay respects to Grandad'}).tap();
   await page.getByText('I took some time to remember him today.').waitFor();
  }
  await page.getByText('Ask about the Nine Realms').tap();
  await page.getByRole('button',{name:'Helheim (Hel)',exact:true}).tap();
  await page.getByText('The stone names no road or person there.',{exact:false}).waitFor();
  assert.deepEqual(errors,[]);await page.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
