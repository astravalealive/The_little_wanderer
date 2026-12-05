'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
const out=process.env.FORGE_QA_OUT,painted=process.env.EMBER_CHAMBERS_QA==='1';
assert.equal(base.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844]]){
   const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
   const p=await context.newPage(),errors=[];
   await p.bringToFront();p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
    path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const rp=await r.fetch(),body=await rp.text(),mark=' window.__v127Bridge={';
    assert.ok(body.includes(mark));
    await r.fulfill({response:rp,body:body.replace(mark,`
     window.magmaQA={
      state(){return {room:[emberRoom?.x,emberRoom?.y],area:emberRoom&&emberInteriorAPI.area(emberRoom.x,emberRoom.y),
       width:emberInteriorAPI.WIDTH,backdrop:window.__emberVaultBackdrop?.naturalWidth??null,
       view:emberRoom&&emberView(),floor:emberInteriorAPI.floor};},
      probe(points){return points.map(p=>emberInteriorAPI.walkable(...p));},
      air(clock){
       const c=document.createElement('canvas');c.width=908;c.height=766;
       const g=c.getContext('2d');g.translate(-1032,0);
       emberInteriorAPI.paintVaultAir(g,clock);return c.toDataURL();
      },
      walk(points){
       try{
        for(const [x,y] of points){
         for(let i=0;i<700;i++){
          const dx=x-emberRoom.x,dy=y-emberRoom.y,d=Math.hypot(dx,dy);
          if(d<2)break;
          joy.x=dx/d;joy.y=dy/d;updateEmberInterior(Math.min(32,d*4.54));
         }
         if(Math.hypot(x-emberRoom.x,y-emberRoom.y)>3)return {at:[emberRoom.x,emberRoom.y],target:[x,y]};
        }
        return emberInteriorAPI.area(emberRoom.x,emberRoom.y);
       }finally{joy.x=joy.y=0;}
      }
     };
     `+mark)});
   });
   const play=new URL('/forge-review.html?forge='+(painted?'chambers':'vault'),base);
   await p.goto(play.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.magmaQA?.state().room[0],null,{timeout:65000});
   assert.equal(await p.evaluate(()=>magmaQA.state().width),1940);
   assert.equal(await p.evaluate(()=>magmaQA.state().backdrop),1040);
   assert.deepEqual(await p.evaluate(()=>magmaQA.probe([[1120,344],[1505,344],[1520,265],[1560,448],[1798,432],[1810,101],[1526,551],[1370,550],[1908,436],[625,190]])),
    [true,true,false,false,true,true,true,false,false,false]);
   const look=await p.evaluate(()=>[magmaQA.air(1200),magmaQA.air(7200)]);
   assert.notEqual(...look);
   const at=await p.evaluate(()=>magmaQA.state());
   assert.ok(at.room[0]>1032&&at.room[0]<1080);
   const walk=async(ps,expected)=>{const r=await p.evaluate(q=>magmaQA.walk(q),ps);assert.equal(r,expected,JSON.stringify(r));};
   await walk([[1150,344],[1300,344],[1490,344]],'Magma Vault');
   const camera=await p.evaluate(()=>magmaQA.state());
   assert.ok(camera.view.z<at.view.z,'the view should reveal scale rather than crop the chasm');
   if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,'vault-crossing-'+profile+'.png')});}
   await walk([[1780,344],[1810,350],[1810,218],[1810,105]],'Magma Vault');
   if(out)await p.screenshot({path:path.join(out,'vault-crown-'+profile+'.png')});
   await walk([[1810,350],[1790,552],[1660,552],[1526,552]],'Magma Vault');
   if(out)await p.screenshot({path:path.join(out,'vault-overlook-'+profile+'.png')});
   await walk([[1660,552],[1790,552],[1790,345],[1260,345],[1002,345],[650,375]],'Great Forge');
   if(painted){
    assert.equal(await p.evaluate(()=>window.__emberChamberArchitecture?.naturalWidth),680);
    await walk([[638,455],[638,755],[790,755],[954,755],[954,870],[1014,870]],'Mess Hall');
   }
   assert.deepEqual(errors,[]);
   console.log(profile,'loaded 1040px cavern; crossed new 745-unit crossing, both overlooks and returned; lava stays blocked');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
