'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:9695/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const out=process.env.CARRY_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const items=['axe','pickaxe','shovel','torch','net','rod','hammer','spear','slingshot','bow','crossbow'];
const probe=`
 window.carryQA={
  async compare(items){
   await haigenSheet('haigen_green_eyes').decode();
   haigenPaintedCarryGrip('axe',0,0,0);await haigenPaintedCarryAtlas.decode();
   const r=[],poses=['down','left','right','up'];
   const canvas=document.createElement('canvas');canvas.width=960;canvas.height=items.length*72;
   const cv=canvas.getContext('2d');cv.fillStyle='#222d29';cv.fillRect(0,0,960,canvas.height);
   const capture=(motion,equip)=>{
    ctx.clearRect(0,0,310,220);window.__haigenToolProbe=null;window.__haigenRodProbe=null;
    if(!drawHaigenLevelOne(155,165,motion,{outfit:'woodland',clothingLevel:1,equip,action:null},false))throw Error('missing body');
    const p=window.__haigenSpriteProbe;
    return {p,t:window.__haigenToolProbe||window.__haigenRodProbe,rgba:ctx.getImageData(0,0,310,220).data};
   };
   ctx.save();ctx.resetTransform();
   try{for(let row=0;row<4;row++)for(let frame=0;frame<4;frame++){
    const motion={dir:poses[row],moving:frame>0,anim:Math.max(0,(frame-1)*150+25)};
    const hand=capture(motion,'');
    for(const [i,id] of items.entries()){
     const carried=capture(motion,id);let bodyDiff=0,added=0,handDiff=0;
     for(let k=0;k<hand.rgba.length;k+=4){
      const a=hand.rgba[k+3],b=carried.rgba[k+3];
      if(a===255&&(b!==255||[0,1,2].some(c=>hand.rgba[k+c]!==carried.rgba[k+c]))){
       const gx=carried.t?.grip?.[0]??-999,gy=carried.t?.grip?.[1]??-999;
       const dist=Math.hypot(k/4%310-gx,Math.floor(k/4/310)-gy);
       if(dist<3)handDiff++;
       if(!carried.t?.painted||dist>(id==='spear'?28:18))bodyDiff++;
      }
      if(a===0&&b>125)added++;
     }
     r.push({id,row,frame,p:carried.p,hand:hand.p,tool:carried.t,bodyDiff,handDiff,added});
     cv.drawImage(ctx.canvas,94,49,126,127,(row*4+frame)*60,i*72,60,67);
    }
   }}finally{ctx.restore();}
   return {r,sheet:canvas.toDataURL()};
  },
  stage(){
   state.autonomy=false;state.resting=false;state.clothingLevel=1;state.daytime=68;
   Object.assign(state.tools,{axe:1,shovel:1,pickaxe:1,torch:1,net:1,hammer:1});
   state.fishingRod=true;state.equipped='hands';renderHotbar();
   return {x:state.x,y:state.y};
  },
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   await r.fulfill({response,body:s.replace(m,probe+m)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.carryQA,null,{timeout:65000});
  await page.evaluate(()=>carryQA.stage());
  for(const id of ['hands','axe','torch','shovel','pickaxe','rod','net','hands']){
   const button=page.locator('#hotbar [data-equip="'+id+'"]');
   await button.tap();
   await page.waitForFunction(id=>window.__haigenSpriteProbe?.source==='haigen_green_eyes'&&window.__haigenSpriteProbe.gripOverlay===(id==='hands'?null:id)&&(id==='hands'||window.__haigenToolProbe?.kind===id&&window.__haigenToolProbe.painted),id,{timeout:12000});
   if(out&&['hands','axe','torch'].includes(id))await page.screenshot({path:path.join(out,width+'-'+id+'.png')});
  }
  // Draw each exact in-game idle and walking phase with no movement fixture drift.
  const {r,sheet}=await page.evaluate(items=>carryQA.compare(items),items);
  if(out)fs.writeFileSync(path.join(out,width+'-compare.png'),Buffer.from(sheet.split(',')[1],'base64'));
  assert.equal(r.length,176);
  for(const v of r){
   assert.equal(v.p.source,v.hand.source,JSON.stringify(v));
   assert.deepEqual([v.p.frame,v.p.ground,v.p.drawLeft,v.p.drawTop],[v.hand.frame,v.hand.ground,v.hand.drawLeft,v.hand.drawTop],JSON.stringify(v));
   assert.equal(v.bodyDiff,0,JSON.stringify(v));
   assert.equal(v.handDiff,0,JSON.stringify(v));
   assert.equal(!!v.tool?.painted,['axe','pickaxe','shovel','torch','rod','net','spear','slingshot'].includes(v.id),JSON.stringify(v));
   assert.equal(v.p.gripOverlay,v.id,JSON.stringify(v));
   assert.ok(v.added>=10,JSON.stringify(v));
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,height,exactBodyMatches:r.length,minVisiblePixels:Math.min(...r.map(v=>v.added))}));
  await page.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
