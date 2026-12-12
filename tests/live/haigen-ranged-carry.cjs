'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GAME_PROFILE_URL||'http://127.0.0.1:9632/haigen.html';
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
   window.auditHaigenRanged=async()=>{
    await haigenSheet('haigen_green_eyes').decode();
    const output=document.createElement('canvas');output.width=4*116;output.height=3*127;
    const g=output.getContext('2d');g.fillStyle='#45513a';g.fillRect(0,0,output.width,output.height);
    const measures=[],effects=[];
    ctx.save();ctx.resetTransform();
    const clear=()=>ctx.clearRect(0,0,320,165),read=()=>ctx.getImageData(0,0,320,165).data;
    try{
     for(const [row,dir] of ['down','left','right','up'].entries())for(let frame=0;frame<4;frame++){
      const actor={dir,moving:frame>0,anim:Math.max(0,(frame-1)*150+10)};
      const base={outfit:'woodland',clothingLevel:1,knock:null,action:null};
      clear();drawHaigenLevelOne(130,141,actor,{...base,equip:''},false);
      const body=read(),plain={...window.__haigenSpriteProbe};
      if(!frame)g.drawImage(ctx.canvas,72,24,116,127,row*116,0,116,127);
      for(const [i,equip] of ['bow','crossbow'].entries())for(const working of [false,true]){
       clear();window.__haigenToolProbe=null;
       drawHaigenLevelOne(130,141,actor,{...base,equip,action:working?{kind:"swing",progress:.6}:null},false);
       const p=window.__haigenToolProbe,q=window.__haigenSpriteProbe,b=read(),xs=[];
       let changes=0;
       for(let k=0;k<body.length;k+=4){
        if(body[k+3]===255&&[0,1,2,3].some(j=>body[k+j]!==b[k+j]))changes++;
        if(body[k+3]===0&&b[k+3]>125)xs.push((k/4)%320);
       }
       measures.push({dir,frame,equip,working,p,q,plain,changes,visible:xs.length,
        outward:xs.filter(x=>(row===1||row!==2&&p.grip[0]<130)?x<p.grip[0]:x>p.grip[0]).length});
       if(!frame&&!working)g.drawImage(ctx.canvas,72,24,116,127,row*116,(i+1)*127,116,127);
      }
     }
     const fx=window.__gloamFxInput,saved={x:state.x,y:state.y,equipped:state.equipped,arrows:fx.combat.arrows};
     try{
      state.x=130;state.y=141;
      for(const arrow of [false,true]){
       fx.combat.arrows=arrow?[{x:245,y:85,vx:1,vy:0}]:[];
       const paint=equip=>{clear();state.equipped=equip;window.__gloamAddon.drawEffects();return read().filter((_,i)=>i%4===3);};
       const bare=paint('hands');
       effects.push({arrow,nonzero:bare.filter(b=>b>0).length,
        same:['bow','crossbow'].every(k=>paint(k).every((b,i)=>b===bare[i]))});
      }
     }finally{state.x=saved.x;state.y=saved.y;state.equipped=saved.equipped;fx.combat.arrows=saved.arrows;}
    }finally{ctx.restore();}
    return {measures,effects,image:output.toDataURL()};
   };
   `+m)});
  });
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.auditHaigenRanged&&window.__gloamFXQA?.().loaded,null,{timeout:60000});
  const {measures,effects,image}=await page.evaluate(()=>auditHaigenRanged());
  assert.equal(measures.length,64);assert.deepEqual(errors,[]);
  for(const m of measures){
   assert.equal(m.changes,0,JSON.stringify(m));
   assert.ok(m.visible>=54&&m.outward>.75*m.visible,JSON.stringify(m));
   assert.equal(m.p.kind,m.equip);assert.equal(m.p.working,m.working);
   assert.equal(m.q.gripOverlay,m.equip);assert.equal(m.q.source,m.plain.source);
   assert.equal(m.q.ground,m.plain.ground);assert.equal(m.q.frame,m.plain.frame);
  }
  assert.equal(effects[0].same,true);assert.equal(effects[1].same,true);
  assert.ok(effects[1].nonzero>effects[0].nonzero,'flight effects remain visible');
  if(process.env.RANGED_QA_DIR)fs.writeFileSync(path.join(process.env.RANGED_QA_DIR,width+'.png'),Buffer.from(image.split(',')[1],'base64'));
  await page.evaluate(()=>{const p=window.__gloamPort;p.state.autonomy=false;p.state.tools.bow=3;p.state.tools.crossbow=3;p.renderHotbar();});
  for(const tool of ['bow','crossbow','hands']){
   const slot=page.locator(`#hotbar [data-equip="${tool}"]`);await slot.tap({timeout:15000});
   await page.waitForFunction(k=>window.__gloamPort.state.equipped===k&&
    window.__haigenSpriteProbe?.gripOverlay===(k==='hands'?null:k),tool,{timeout:15000});
  }
  assert.deepEqual(errors,[]); await page.close();
  console.log(width+'×'+height+': 64 carry cases; fixed body, true grip, one silhouette, visible arrow effect and real hotbar taps');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
