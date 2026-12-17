'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8988/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const wk=process.env.BROWSER==='webkit';
 const browser=await (wk?webkit:chromium).launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:wk?{}:{channel:'chrome'}),...(wk?{}:{args:['--no-sandbox']})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),marker=' window.__v127Bridge={';assert.equal(source.split(marker).length,2);
   const hook=`
    window.guardianAnimQA={
     ready(){return wolfFangGuardianReady&&beasts.find(isWolfFang)?.companionReady;},
     sample(){
      const wolf=beasts.find(isWolfFang),c=document.createElement('canvas');c.width=768;c.height=1728;
      const g=c.getContext('2d');g.drawImage(wolfFangGuardianAtlas,0,0);
      const counts=[];for(let row=0;row<9;row++)for(let col=0;col<4;col++){
       const a=g.getImageData(col*192,row*192,192,192).data;let n=0,edge=0,base=0;
       for(let i=3;i<a.length;i+=4)if(a[i]>48){n++;const j=(i-3)/4,x=j%192,y=j/192|0;if(x<3||y<3||x>188||y>188)edge++;base=Math.max(y,base);}
       counts.push({n,edge,base,row,col,hash:a.reduce((h,v)=>((h^v)*16777619)>>>0,2166136261)});
      }
      const mock={...wolf,guardStrikeAt:undefined,guardFastWalk:false};
      const states={};
      for(const dir of ['right','left','down','up']){
       states[dir]={};
       for(const mode of ['watching','patrol','guardianCharge','eating','sleeping']){
        states[dir][mode]=[0,110,180,220,295,330,500,700].map(anim=>wolfFangGuardianFrame({...mock,dir,mode,anim,guardMealMs:3400-anim}));
       }
       states[dir].strikes=[30,165,330,510].map(age=>wolfFangGuardianFrame({...mock,mode:'confronting',dir,guardStrikeAt:time-age}));
      }
      return {counts,states,count:beasts.filter(isWolfFang).length,friendly:campAnimalAlly(wolf)};
     },
     arm(who,noPersonalMeat=false){
      pageSuspended=true;state.autonomy=false;controlledSibling=who;
      const w=beasts.find(isWolfFang),a=who==='inca'?incaActor:state;
      const d=[[-65,30],[8,66],[52,37],[0,-68]].map(([x,y])=>({x:w.x+x,y:w.y+y})).find(p=>wolfFangLand(p.x,p.y)&&dist(p,ruins)<210);
      Object.assign(a,d,{ready:true,room:null});w.cooldown=0;w.guardTarget=null;w.guardMealMs=0;w.guardScanAt=time+20000;w.guardStrikeAt=undefined;w.mode='watching';
      state.rawMeat=5;incaMind().inventory.rawMeat=noPersonalMeat?0:4;
      runeResearchPanel();
     },
     meal(){const w=beasts.find(isWolfFang);return {wolf:w.mode,haigen:state.rawMeat,inca:incaMind().inventory.rawMeat,ms:w.guardMealMs,show:wolfFangGuardianFrame(w).pose};},
     restAndWake(){
      const w=beasts.find(isWolfFang);time+=25000;state.daytime=126;
      w.guardMealMs=0;w.guardStrikeAt=undefined;w.cooldown=0;w.guardTarget=null;w.guardScanAt=time+10000;
      w.guardRoutine=null;
      for(let i=0;i<320&&w.mode!=='sleeping';i++){time+=50;w.anim+=50;updateWolfFang(w,50);}
      const rest=wolfFangGuardianFrame(w).pose;
      const q=[[-37,0],[36,0],[0,40],[0,-34]].map(([x,y])=>({x:w.x+x,y:w.y+y})).find(p=>wolfFangLand(p.x,p.y)&&dist(p,ruins)<=205);
      const attacker={...q,type:'wolf',id:921992,windupMs:50,lungeMs:30};
      regionalWildlife.push(attacker);w.guardScanAt=0;
      try{updateWolfFang(w,50);}finally{regionalWildlife.pop();}
      const wake=wolfFangGuardianFrame(w).pose,repelled=attacker.residentRepelledUntil>time&&attacker.windupMs===0&&attacker.lungeMs===0;
      time+=710;w.guardScanAt=time+20000;state.daytime=25;updateWolfFang(w,50);
      const after=wolfFangGuardianFrame(w).pose;
      return {rest,wake,repelled,after};
     },
     focus(){const w=beasts.find(isWolfFang);state.autonomy=false;state.daytime=22;w.dir='right';cam.x=w.x+32;cam.y=w.y+16;cameraDetached=true;chartSurvey=true;}
    };
   `;
   await r.fulfill({response,body:source.replace(marker,hook+marker)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.guardianAnimQA?.ready(),null,{timeout:65000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const sample=await page.evaluate(()=>guardianAnimQA.sample());
  const unique=a=>new Set(a.map(x=>x.row*4+x.col)).size;
  assert.equal(sample.count,1);assert.equal(sample.friendly,true);
  assert.equal(sample.counts.length,36);
  assert.equal(new Set(sample.counts.map(p=>p.hash)).size,36);
  assert.ok(sample.counts.every(p=>p.n>2000&&p.edge===0&&p.base>=168&&p.base<=181),JSON.stringify(sample.counts));
  for(const [d,f] of Object.entries(sample.states)){
   assert.ok(unique(f.patrol)>=2&&unique(f.guardianCharge)>=4&&unique(f.eating)===2&&unique(f.sleeping)===2&&unique(f.strikes)>=3,JSON.stringify({d,f}));
   assert.ok(f.guardianCharge.every(p=>p.flip===(d==='left')));
  }
  await page.evaluate(()=>guardianAnimQA.focus());if(process.env.WOLF_EVIDENCE)await page.screenshot({path:process.env.WOLF_EVIDENCE+'/'+width+'-guardian.png'});
  await page.evaluate(()=>guardianAnimQA.arm('haigen'));
  await page.getByRole('button',{name:'Feed Wolf Fang · 1 raw meat'}).tap();
  assert.deepEqual(await page.evaluate(()=>guardianAnimQA.meal()),{wolf:'eating',haigen:4,inca:4,ms:3400,show:'eat'});
  await page.evaluate(()=>guardianAnimQA.arm('inca'));
  await page.getByRole('button',{name:'Feed Wolf Fang · 1 raw meat'}).tap();
  assert.deepEqual(await page.evaluate(()=>guardianAnimQA.meal()),{wolf:'eating',haigen:5,inca:3,ms:3400,show:'eat'});
  await page.evaluate(()=>guardianAnimQA.arm('inca',true));
  await page.getByRole('button',{name:'Feed Wolf Fang · 1 raw meat from Haigen’s pack',exact:true}).tap();
  assert.deepEqual(await page.evaluate(()=>guardianAnimQA.meal()),{wolf:'eating',haigen:4,inca:0,ms:3400,show:'eat'});
  const sleep=await page.evaluate(()=>guardianAnimQA.restAndWake());
  assert.deepEqual(sleep,{rest:'sleep',wake:'strike',repelled:true,after:'watch'});
  await page.reload({waitUntil:'domcontentloaded'});await ready();const reloaded=await page.evaluate(()=>guardianAnimQA.meal());
  assert.equal(reloaded.haigen,4);assert.equal(reloaded.inca,0);assert.notEqual(reloaded.show,'eat');
  assert.deepEqual(errors,[]);
  console.log('PASS Wolf Fang',width,height,'36 distinct padded poses; four-way motion, real feed/debit and reload, doze, wake and repel.');
  await page.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
