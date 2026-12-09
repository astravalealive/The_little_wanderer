const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`window.gardenFrontQA={
 run(){
  state.daytime=52;state.autonomy=false;state.campClearingDone=true;state.gardenTier=5;
  grandBook.house={x:852,y:2202,stage:3};grandRelocationChecked=false;
  const h=grandBook.house,g=grandBook.garden,r=grandparents.runtime.kev;
  const fresh=kevGardenPlot(),oldPlot={x:h.x+205,y:h.y+60};
  const saved={purse:1,paid:2,seeds:1,bundle:1,stage:2,day:1,lastRitual:0};
  Object.assign(g,saved,{plot:oldPlot});r.task={kind:'harvest',goal:oldPlot};grandEnabled();
  const migrated={...g,plot:{...g.plot}},fields=Object.fromEntries(Object.keys(saved).map(k=>[k,g[k]]));
  const stable=JSON.stringify(g.plot)===JSON.stringify(kevGardenPlot()),dry=kevGardenPlotFits(h,g.plot),outside=g.plot.y>h.y+98&&incaLand(h.x,h.y+37),taskCleared=!r.task;
  const a=grandBook.actors.kev;Object.assign(a,{x:h.x,y:h.y+37,energy:99,food:99});
  const start={x:a.x,y:a.y};g.stage=3;state.daytime=185;
  let walked=0,harvested=false;for(let i=0;i<500;i++){
   time+=100;state.residentClock+=100;grandparents.tick(100,state.residentClock);
   walked=Math.max(walked,dist(start,a));if(g.bundle===2){harvested=true;break;}
  }
  Object.assign(g,saved);save();return {fresh,oldPlot,migrated,fields,saved,stable,dry,outside,taskCleared,walked,harvested};
 },
 read(){return grandBook.garden;}
};`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response,body:s.replace(k,probe+k)});});
  await p.goto((process.env.TEST_ORIGIN||'http://127.0.0.1:8765')+'/haigen.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.gardenFrontQA,null,{timeout:65000});
  const x=await p.evaluate(()=>gardenFrontQA.run());console.log(width,height,x);
  assert.ok(x.fresh&&x.stable&&x.dry&&x.outside&&x.taskCleared&&x.harvested&&x.walked>120);
  assert.notDeepEqual(x.fresh,x.oldPlot);assert.deepEqual(x.migrated.plot,x.fresh);assert.deepEqual(x.fields,x.saved);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.gardenFrontQA,null,{timeout:65000});
  assert.deepEqual(await p.evaluate(()=>gardenFrontQA.read()),x.migrated);assert.deepEqual(errors,[]);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
