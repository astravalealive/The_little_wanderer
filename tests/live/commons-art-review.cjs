'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const canonical=require('../../ember-interior').forIsolatedReview();
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const painted=process.env.EMBER_CHAMBERS_QA==='1';
const target=new URL('/forge-review.html?forge='+(painted?'chambers':'rooms')+'&room=commons',url);
const output=process.env.COMMONS_QA_OUT;
if(output)fs.mkdirSync(output,{recursive:true});

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [label,width,height] of [['tablet',1024,768],['phone',390,844]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),js=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(js.includes(mark));
    await r.fulfill({response,body:js.replace(mark,`
    const supperDraws=new Map(),originalSupper=emberInteriorAPI.paintSupper;
    if(originalSupper)emberInteriorAPI.paintSupper=(g,d,f)=>{
     const result=originalSupper(g,d,f);
     if(result)supperDraws.set(d.id,{x:d.x,y:d.y,activity:d.activity,width:f.w,height:f.h});
     return result;
    };
    window.commonsArtQA={
     read(){return {pos:emberRoom&&[emberRoom.x,emberRoom.y],area:emberRoom&&emberInteriorAPI.area(emberRoom.x,emberRoom.y),
      approach:emberRoom&&emberInteriorAPI.target(emberRoom.x,emberRoom.y),stock:emberCrew.provisions,
      crew:emberForge.insideCrew(emberCrew,state.emberForgeWork,emberInteriorAPI.commons).map(({id,activity,x,y})=>({id,activity,x,y})),
      architecture:window.__emberChamberArchitecture?.naturalWidth??null,
      vaultWidth:emberInteriorAPI.WIDTH,floor:emberInteriorAPI.floor,fittings:window.__emberSharedRoomFittings?.naturalWidth??null};},
     hearth(clock){
      const c=document.createElement('canvas');c.width=50;c.height=50;
      const g=c.getContext('2d');g.translate(-896,-805);
      emberInteriorAPI.paintFlow(g,clock);
      return c.toDataURL();
     },
     walk(points){
      try{for(const [x,y] of points){
       for(let i=0;i<550&&Math.hypot(x-emberRoom.x,y-emberRoom.y)>2;i++){
        const dx=x-emberRoom.x,dy=y-emberRoom.y,d=Math.hypot(dx,dy);
        joy.x=dx/d;joy.y=dy/d;updateEmberInterior(Math.min(32,d*4.54));
       }
       if(Math.hypot(x-emberRoom.x,y-emberRoom.y)>3)return {target:[x,y],at:[emberRoom.x,emberRoom.y]};
      }
      return true;}finally{joy.x=joy.y=0;}
     },
     supperDraws(){return [...supperDraws].sort(([a],[b])=>a-b).map(([id,p])=>({id,...p}));},
     frameStatus(){return {visibility:document.visibilityState,suspended:pageSuspended,clock:emberClock,
      crew:emberCrew.people.map(({id,mode,elapsed})=>({id,mode,elapsed})),
      frames:emberCrew.people.map(d=>{const img=dwarfFrameSource({...d,dir:'front',moving:false}).image;
       return {loaded:img?.complete,width:img?.naturalWidth};}),
      drawn:[...supperDraws.keys()]};},
     collision(old){
      const walk=emberInteriorAPI.walkable;
      const lost=old.filter(([x,y])=>!walk(x,y));
      const blocked=[...emberInteriorAPI.commons.sleep,[806,865],[777,1096],[1100,895]].every(([x,y])=>!walk(x,y));
      const gained=[[804,839],[751,1055]].every(([x,y])=>walk(x,y));
      const misses=[];
      const groups=[];
      for(let i=0;i<4;i++){
       const q=emberForge.quartersPaths(emberInteriorAPI.commons,i);groups.push(...Object.values(q.paths));
      }
      for(const list of groups)for(let i=1;i<list.length;i++){
       const [x,y]=list[i-1],[u,v]=list[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/4));
       for(let j=0;j<=n;j++){const a=x+(u-x)*j/n,b=y+(v-y)*j/n;if(!walk(a,b))misses.push([a,b]);}
      }
      return {lost,blocked,gained,misses};
     }
    };`+mark)});
   });
   await page.bringToFront();
   await page.goto(target.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.commonsArtQA?.read().pos,null,{timeout:65000});
   const read=()=>page.evaluate(()=>commonsArtQA.read());
   const start=await read();
   assert.equal(start.area,'Mess Hall');
   assert.equal(start.fittings,704);
   assert.equal(start.architecture,painted?680:null);
   assert.equal(start.vaultWidth,painted?1940:1280);
   const fire=await page.evaluate(()=>[commonsArtQA.hearth(120),commonsArtQA.hearth(290)]);
   assert.notEqual(...fire);
   assert.equal(start.approach,null,'no approach label over the supper opening');
   assert.deepEqual(start.crew.map(x=>[x.id,x.activity]),[[0,'eating'],[1,'eating'],[2,'eating'],[3,'eating']]);
   try{
    await page.waitForFunction(()=>commonsArtQA.supperDraws().length===4,null,{timeout:9000});
   }catch(e){
    throw Error('Supper did not draw all four residents: '+JSON.stringify(await page.evaluate(()=>commonsArtQA.frameStatus())),{cause:e});
   }
   const draws=await page.evaluate(()=>commonsArtQA.supperDraws());
   assert.deepEqual(draws.map(({width,height,...p})=>p),start.crew);
   assert.ok(draws.every(p=>p.width>0&&p.height>0));
   const old=[];for(let y=680;y<=1160;y+=5)for(let x=600;x<=1270;x+=5)if(canonical.walkable(x,y))old.push([x,y]);
   const check=await page.evaluate(p=>commonsArtQA.collision(p),old);
   assert.deepEqual(check,{lost:[],blocked:true,gained:true,misses:[]});
   if(output)await page.screenshot({path:path.join(output,'supper-'+label+'.png')});
   async function walk(p){const result=await page.evaluate(p=>commonsArtQA.walk(p),p);assert.equal(result,true,JSON.stringify(result));}
   await walk([[856,875],[852,836],[802,839]]);
   assert.equal((await read()).approach.label,'Mess Hall pantry');
   await page.keyboard.press('Space');
   assert.match(await page.locator('#toast').textContent(),/Ration sacks/);
   // Movement uses the same indoor movement/fence code as normal play, in fixed joystick steps.
   await walk([[852,836],[856,875],[1220,875],[1212,930],[1205,995],[752,995],[752,1050],[777,1066]]);
   assert.equal((await read()).area,'Bunkroom');
   assert.equal((await read()).approach.label,'Mending bench');
   await page.keyboard.press('Space');assert.match(await page.locator('#toast').textContent(),/spool of linen/);
   await walk([[752,1050],[752,995],[950,995]]);
   if(output)await page.screenshot({path:path.join(output,'bunkroom-'+label+'.png')});
   assert.equal((await read()).stock,start.stock,'inspection cannot debit the pantry');
   await walk([[1205,995],[1212,930],[1220,875],[1220,755],[790,755],[638,755]]);
   assert.equal((await read()).area,'Gatehall');
   await walk([[638,706],[638,612],[470,612],[399,612],[307,598],[210,583],[171,568]]);
   const cut=await read();
   assert.equal(cut.area,'Stonecutters’ Hall');
   assert.equal(cut.approach?.label,'Half-carved keystone');
   await page.keyboard.press('Space');
   assert.match(await page.locator('#toast').textContent(),/A seam in the stone/);
   if(output)await page.screenshot({path:path.join(output,'stonecutters-'+label+'.png')});
   await walk([[210,583],[307,598],[399,612],[470,612],[638,612]]);
   assert.equal((await read()).area,'Gatehall');
   assert.deepEqual(errors,[]);
   console.log(label,old.length,'old centres retained; all resident routes clear; supper, pocket inspection and return passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
