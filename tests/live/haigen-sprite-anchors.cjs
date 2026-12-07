'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.ok(s.includes(m));
   await r.fulfill({response,body:s.replace(m,`
   window.auditHaigenArt=async()=>{
    const tools={axe:'axe',pickaxe:'pickaxe',shovel:'shovel',torch:'torch',net:'net',spear:'spear',slingshot:'slingshot'};
    const actions={axe:'axe_chop',pickaxe:'pickaxe_mine',shovel:'shovel_dig_v2',net:'net_swing',spear:'spear_attack',slingshot:'slingshot_fire'};
    const cases=[...['woodland','beach','snow','jungle','desert'].map(outfit=>({outfit,level:1,name:haigenWardrobeSheet(outfit,1),walk:true})),
     ...[2,3,4].map(level=>({outfit:'woodland',level,name:haigenWardrobeSheet('woodland',level),walk:true})),
     ...Object.keys(tools).map(equip=>({outfit:'woodland',level:1,equip,name:'haigen_level_01_'+equip+'_walk_idle',walk:true})),
     ...Object.entries(actions).map(([kind,name])=>({outfit:'woodland',level:1,equip:kind,kind,name:'haigen_level_01_'+name})),
     ...['cast','reel','land'].map(kind=>({outfit:'woodland',level:3,equip:'rod',kind,name:'haigen_level_03_sprite_sheet',rod:true})),
     {outfit:'woodland',level:1,equip:'rod',name:'haigen_green_eyes',walk:true,rod:true},
     {outfit:'woodland',level:1,knock:true,name:'haigen_level_01_damage_final'}];
    await Promise.all([...cases.map(c=>haigenSheet(c.name)),gatheringArt,haigenSleepFinal,siblingLeisureArt,haigenMovementAtlas].map(im=>im.decode()));
    const out=[],dirs=['down','left','right','up'], sheet=document.createElement('canvas');
    sheet.width=16*50;sheet.height=cases.length*65;const g=sheet.getContext('2d');g.fillStyle='#253435';g.fillRect(0,0,sheet.width,sheet.height);
    const med=a=>{a.sort((x,y)=>x-y);return (a[a.length>>1]+a[(a.length-1)>>1])/2;};
    // Independently locate the main head/core silhouette in the decoded cell,
    // not the measured pivot data or the changing foot-contact midpoint.
    function core(pixels,n){
     const mids=[];
     for(let yy=Math.round(n*.138);yy<Math.round(n*.375);yy++){
      const groups=[];let last=-20;
      for(let xx=Math.round(n*.256);xx<=Math.round(n*.744);xx++)if(pixels[(yy*n+xx)*4+3]>140){
       if(xx-last>4)groups.push([]);
       groups.at(-1).push(xx);last=xx;
      }
      const score=a=>a.length-Math.abs(med([...a])-n/2)*.18;
      groups.sort((a,b)=>score(b)-score(a));const a=groups[0];
      if(a?.length>=n*.10)mids.push((a[0]+a.at(-1)+1)/2);
     }
     return mids.length?med(mids)/n:null;
    }
    ctx.save();ctx.resetTransform();
    try{
     const x=120,y=135;
     for(const [i,c] of cases.entries()){
      g.fillStyle='#eff2d9';g.font='10px sans-serif';g.fillText(c.name,3,i*65+10);
      for(let r=0;r<4;r++)for(let f=0;f<4;f++){
       if(c.knock&&f===0)continue;
       const status={outfit:c.outfit,clothingLevel:c.level,equip:c.equip||'',action:c.kind?{kind:c.kind,progress:(f+.2)/4}:null,knock:c.knock?{started:performance.now()-(f-1)*85-15}:null};
       const actor={dir:dirs[r],moving:c.walk&&f>0,anim:Math.max(0,(f-1)*150+25)};
       ctx.clearRect(0,0,240,150);
       window.__haigenRodProbe=null;window.__haigenSpriteProbe=null;
       if(!drawHaigenLevelOne(x,y,actor,status,false))throw Error('Missing sprite '+c.name);
       const q=window.__haigenSpriteProbe,drawFrame=c.rod&&c.kind?0:f;
       const sprite=haigenApprovedSheets.get(q.source+':'+r+':'+q.frame),n=sprite.width,pixels=sprite.getContext('2d').getImageData(0,0,n,n).data;
       const center=core(pixels,n);
       const baseline=q.drawTop+120-(sprite.footOffset||0)*120/n;
       out.push({name:c.name,source:q.source,dir:q.dir,frame:q.frame,drawFrame,walk:!!c.walk,rod:c.rod?window.__haigenRodProbe?.stage:null,
        core:center===null?null:q.drawLeft+center*120-x,
        oldCore:center===null?null:siblingGroundedLeft(x,120,siblingFrameFeet(sprite,0,0,n,n))+center*120-x,
        pivot:q.drawLeft,baseline,ground:q.ground,workingBoots:q.groundedBoots});
       const at=(r*4+f)*50;
       g.drawImage(ctx.canvas,65,22,110,124,at,i*65+13,50,49);
       g.fillStyle='#77866c';g.fillRect(at+25,i*65+59,1,5);
      }
     }
     const separate={
      crouch:(gatheringPose(false,1000),drawGathering(120,135,'down',false,120)),
      sleep:drawApprovedRestingHaigen(120,135),
      pause:drawSiblingLeisure(120,135,0,{pose:0},106),
      seated:drawSiblingLeisure(120,135,0,{pose:1},106),
      sketch:drawSiblingLeisure(120,135,0,{pose:2},106)
     };
     return {out,separate,preview:${process.env.HAIGEN_ANCHOR_PREVIEW?'sheet.toDataURL()':'null'}};
    }finally{ctx.restore();}
   };
   `+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.auditHaigenArt,null,{timeout:60000});
  const {out,separate,preview}=await p.evaluate(()=>auditHaigenArt());
  if(preview)fs.writeFileSync(process.env.HAIGEN_ANCHOR_PREVIEW,Buffer.from(preview.split(',')[1],'base64'));
  if(process.env.HAIGEN_ANCHOR_DATA)fs.writeFileSync(process.env.HAIGEN_ANCHOR_DATA,JSON.stringify(out,null,2));
  for(const a of out){
   assert.equal(a.source,a.name,JSON.stringify(a));
   assert.equal(a.frame,a.drawFrame,JSON.stringify(a));
   assert.equal(a.ground,142,JSON.stringify(a));
   if(a.walk){
    assert.ok(a.core!==null&&Math.abs(a.core)<4,JSON.stringify(a));
    assert.ok(Math.abs(a.baseline-a.ground)<.02,JSON.stringify(a));
   }
   if(a.rod)assert.ok(['ready','cast','reel','land'].includes(a.rod));
  }
  const span=a=>Math.max(...a)-Math.min(...a);
  const beach=out.filter(a=>a.name==='haigen_beach_gear_sprite_sheet'&&a.dir==='down');
  assert.ok(span(beach.map(a=>a.oldCore))>20);
  assert.ok(span(beach.map(a=>a.core))<2.5);
  assert.deepEqual(separate,{crouch:true,sleep:true,pause:true,seated:true,sketch:true});
  assert.deepEqual(errors,[]);
  console.log(out.length+' rendered frame cases, '+out.filter(a=>a.walk).length+' aligned walk/idle frames; beach side swing '+span(beach.map(a=>a.oldCore)).toFixed(1)+' → '+span(beach.map(a=>a.core)).toFixed(1)+' world px; separate crouch, sleeping, seated, pause and sketch art loads');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
