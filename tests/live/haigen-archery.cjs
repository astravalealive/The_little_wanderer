'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:9644/haigen.html';
assert.equal(new URL(url).hostname,'127.0.0.1');
const cardinal=['down','left','right','up'];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.ok(s.includes(m));
   await r.fulfill({response,body:s.replace(m,`
   window.archeryFixture=(dir)=>{
    state.autonomy=false;state.resting=false;controlledSibling='haigen';
    state.x=1585;state.y=1081;cam.x=state.x;cam.y=state.y;
    playerMotion.dir=dir;playerMotion.moving=false;releaseMovement();
    state.tools.bow=3;state.tools.crossbow=3;state.arrows=24;renderHotbar();
    window.__gloamPort.animalAlive=()=>false; // Known no-target lane to test each heading.
    window.archeryChecks=[];
    window.archeryBodyCentre=()=>[state.x,haigenHeightY(state.y-36,state.y+7)];
   };
   window.archeryContactSheet=async()=>{
    await haigenSheet('haigen_green_eyes').decode();
    const result=document.createElement('canvas');result.width=4*124;result.height=8*136;
    const g=result.getContext('2d');g.fillStyle='#44513a';g.fillRect(0,0,result.width,result.height);
    ctx.save();ctx.resetTransform();
    try{
     for(const [row,dir] of ['down','left','right','up'].entries()){
      ctx.clearRect(0,0,245,165);
      const actor={dir,moving:false},status={outfit:'woodland',clothingLevel:1,action:null,knock:null,equip:''};
      drawHaigenLevelOne(122,135,actor,status,false);
      const q=window.__haigenSpriteProbe,body=haigenApprovedSheets.get(q.source+':'+row+':0');
      for(const [i,kind] of ['bow','crossbow'].entries()){
       for(const [j,[phase,released]] of [[.13,false],[.48,false],[1,false],[.22,true]].entries()){
        ctx.clearRect(0,0,245,165);
        drawHaigenArcheryCel(body,122,135,q.drawLeft,q.drawTop,row,q.source,status,{kind,dir,phase,released});
        g.drawImage(ctx.canvas,60,15,124,136,124*row,136*(4*i+j),124,136);
       }
      }
     }
    }finally{ctx.restore();}
    return result.toDataURL();
   };
   `+m)});
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.archeryFixture&&window.__gloamFXQA?.().loaded,null,{timeout:60000});
  await page.evaluate(()=>{
   const m=window.__gloamAddon, u=m.update;
   m.update=function(dt){
    u(dt);
    const p=m.archeryPose(),fx=window.__gloamFxInput,r=m.snapshot().lastArcheryRelease;
    if(!p)return;
    const k=window.__haigenToolProbe,a=r&&fx.combat.arrows.find(a=>a.x===r.x&&a.y===r.y);
    const record={pose:p,stage:k?.stage,previousTip:k?.tip,x:r?.x,y:r?.y,
     fresh:a?{x:a.x,y:a.y,vx:a.vx,vy:a.vy,bolt:a.bolt}:null,arrows:fx.state.arrows};
    if(a)requestAnimationFrame(()=>{record.paintTip=window.__haigenToolProbe?.tip;record.paintStage=window.__haigenToolProbe?.stage;});
    window.archeryChecks?.push(record);
   };
  });
  if(process.env.ARCHERY_QA_DIR){
   const data=await page.evaluate(()=>archeryContactSheet());
   fs.writeFileSync(path.join(process.env.ARCHERY_QA_DIR,width+'.png'),Buffer.from(data.split(',')[1],'base64'));
  }
  for(const kind of ['bow','crossbow'])for(const dir of cardinal){
   await page.evaluate(dir=>archeryFixture(dir),dir);
   await page.locator(`#hotbar [data-equip="${kind}"]`).tap();
   await page.locator('#useBtn').tap();
   await page.waitForFunction(()=>window.archeryChecks?.some(x=>x.fresh&&x.paintTip),null,{timeout:18000});
   const t=await page.evaluate(()=>{
    const c=archeryChecks,shot=c.find(x=>x.fresh),p=window.__gloamPort,s=p.state;
    const at=p.archeryOrigin(shot.pose.kind,shot.pose.dir,s.x,s.y);
    return {shot,at,centre:archeryBodyCentre(),stages:[...new Set(c.map(x=>x.stage).filter(Boolean))],pre:c.filter(x=>!x.pose.released),arrows:s.arrows};
   });
   assert.equal(t.shot.pose.dir,dir,JSON.stringify(t));assert.equal(t.shot.pose.kind,kind);
   assert.deepEqual([t.shot.fresh.x,t.shot.fresh.y],[t.at.x,t.at.y]);
   assert.deepEqual([t.shot.fresh.x,t.shot.fresh.y],t.shot.paintTip);
   assert.equal(t.shot.paintStage,'release');
   assert.ok(Math.hypot(t.at.x-t.centre[0],t.at.y-t.centre[1])>12);
   assert.equal(t.shot.fresh.bolt,kind==='crossbow');assert.equal(t.arrows,23);
   assert.ok(t.pre.length>=3&&t.pre.every(x=>x.arrows===24));
   assert.ok(t.stages.includes('raise')&&t.stages.includes('draw')&&(kind==='bow'||t.stages.includes('aim')),t.stages.join(','));
   const v=t.shot.fresh;
   assert.ok(dir==='up'?v.vy<0:dir==='down'?v.vy>0:dir==='left'?v.vx<0:v.vx>0);
   await page.waitForFunction(()=>!window.__gloamAddon.archeryPose());
   if(kind==='bow'&&dir==='up'&&process.env.ARCHERY_QA_DIR)
    await page.screenshot({path:path.join(process.env.ARCHERY_QA_DIR,width+'-touch.png')});
  }
  await page.evaluate(()=>archeryFixture('right'));
  await page.locator('#hotbar [data-equip="bow"]').tap();
  assert.ok(await page.evaluate(()=>{
   const m=window.__gloamAddon;
   m.useTool();if(!m.archeryPose())return false;
   document.querySelector('#hotbar [data-equip="hands"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'}));
   return !m.archeryPose();
  }), 'hotbar cancels the pending draw');
  await page.waitForFunction(()=>!window.__gloamAddon.archeryPose());
  assert.equal(await page.evaluate(()=>window.__gloamPort.state.arrows),24,'stowing during draw must not spend ammo');
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+'×'+height+': 8 real touch shots, four distinct directions, raise/draw or aim, exact visible release marker, ammo and cancel');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
