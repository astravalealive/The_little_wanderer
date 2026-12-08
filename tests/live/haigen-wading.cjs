'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8880/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:width===390?'no-preference':'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen_level_02_sprite_sheet.png',async r=>{
   await new Promise(resolve=>setTimeout(resolve,480));await r.continue();
  });
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.ok(s.includes(m));
   await r.fulfill({response,body:s.replace(m,`
    window.wadingQA={
     moveTo(x,y){state.x=cam.x=x;state.y=cam.y=y;state.autonomy=false;state.resting=false;controlledSibling='haigen';idleTime=0;
      cameraDetached=false;look.x=look.y=0;return this.read();},
     read(){return {x:state.x,y:state.y,lake:walkingLakeLevel(state.x,state.y),sea:islandDepth(state.x,state.y),
      worn:haigenWornOutfit?{...haigenWornOutfit}:null,flash:haigenOutfitFlash?{...haigenOutfitFlash}:null,source:window.__haigenSpriteProbe?.source,
      lakeLimit:lakeDeepArt.edge,basin:haigenLakeBasinLevel(state.x,state.y),seaLimit:haigenSeaWadeFloor,ordinary:blockedBySolid(state.x,state.y),foot:blockedBySolid(state.x,state.y,true),frogs:frogs.length,
      zone:haigenOutfit(),motion:playerMotion.moving,boat:state.raftAfloat||state.skiffAtSea};},
     stage(){
      for(let y=7800;y<8220;y+=19)for(let x=3450;x<3880;x+=5){
       if(islandDepth(x,y)>40||islandDepth(x,y)<13)continue;
       let depths=[],ok=true;
       for(let j=0;j<430;j+=5){
        const d=islandDepth(x+j,y);depths.push(d);
        if(d<haigenSeaWadeFloor)break;
        if(blockedBySolid(x+j,y,true)){ok=false;break;}
       }
       if(ok&&depths.at(-1)<haigenSeaWadeFloor)return this.moveTo(x,y);
      }
      throw Error('No open shore transect');
     },
     lakeBank(){
      // Use a straight camp-side shore-to-basin transect: prove added
      // distance across the old invisible stop, not just a new colour.
      for(let y=1450;y<1670;y+=11)for(let x=890;x<1340;x+=5){
       const d=walkingLakeLevel(x,y);if(d<1.035||d>1.08||blockedBySolid(x,y)||expandedRegion(x,y))continue;
       if(walkingLakeLevel(x-64,y)>.945)continue;
       let reached=false,oldStop=null,prior=1.1;
       for(let j=2;j<1020;j+=2){
        const px=x-j,level=walkingLakeLevel(px,y),basin=haigenLakeBasinLevel(px,y,level);
        if(onJetty(px,y)||onLakeIsland(px,y)||islandDepth(px,y)<0)break;
        if(level<ordinaryLakeFootLimit&&oldStop===null)oldStop=px;
        if(basin<lakeDeepArt.edge){reached=oldStop!==null&&oldStop-px>=80&&prior<.46&&basin>.42;break;}
        if(blockedBySolid(px,y,true))break;
        prior=basin;
       }
       if(reached)return {...this.moveTo(x,y),oldStop};
      }
      throw Error('No continuous camp-side route from shoreline to the original dark basin');
     },
     lakeAudit(){
      const points=[];
      for(let i=0;i<64;i++){
       const a=i*Math.PI/32,band=[.28,.39,.50,.61].map(d=>{
        const p=lakeEdgePoint(a,d);p.x+=lakeDeepArt.dx;p.y+=lakeDeepArt.dy;
        if(onJetty(p.x,p.y)||onLakeIsland(p.x,p.y)||islandDepth(p.x,p.y)<0||walkingLakeLevel(p.x,p.y)>=1)return null;
        const b=lakeBankArt.depthBounds,c=lakeBankArt.depthWash;
        const x=Math.floor((p.x-b.left)/(b.right-b.left)*c.width),y=Math.floor((p.y-b.top)/(b.bottom-b.top)*c.height);
        const rgb=c.getContext('2d').getImageData(x,y,1,1).data;
        return {d,color:[...rgb],nav:blockedBySolid(p.x,p.y,true),ordinary:blockedBySolid(p.x,p.y)};
       });
       if(band.every(Boolean))points.push(band);
      }
      return points;
     },
     async artProof(){
      const c=lakeBankArt.depthWash,raw=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',raw));
      const hash=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      const coast=[];
      for(let y=7800;y<=8220;y+=21)for(let x=3450;x<4100;x+=11)
       if(islandDepth(x,y)<0)coast.push(islandTerrainRGB(x,y));
      return {hash,coast};
     },
     auditReady(){return !!lakeBankArt?.depthWash;},
     saved(){save();const {x,y}=JSON.parse(localStorage.getItem("wandererV127PreviewSave"));return{x,y};},
     wardrobeTimeline(){
      const parts=[],prior=[haigenWornOutfit,haigenOutfitRequest,haigenOutfitRequestedAt,haigenOutfitFlash,state.clothingLevel];
      haigenWornOutfit=haigenOutfitRequest=haigenOutfitFlash=null;
      for(const [t,wet,level] of [[0,false,1],[100,true,1],[160,false,1],[400,false,1],[500,true,1],[630,true,1],[750,true,1],[770,true,1],[950,true,1],[1050,false,1],[1180,false,1],[1320,false,1],[1600,false,1],[1700,false,2],[1830,false,2],[1970,false,2]]){
       state.clothingLevel=level;
       const got=haigenVisualWardrobe(wet,t);
       parts.push([t,got.outfit,got.level,!!haigenOutfitFlash,!!haigenOutfitFlash?.changed]);
      }
      [haigenWornOutfit,haigenOutfitRequest,haigenOutfitRequestedAt,haigenOutfitFlash,state.clothingLevel]=prior;
      return parts;
     }
    };
   `+m)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.wadingQA,null,{timeout:55000});
  const read=()=>page.evaluate(()=>wadingQA.read());
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).flash,null,'no magic flash on initial load');
  const start=await page.evaluate(()=>wadingQA.stage());
  assert.ok(start.sea>0&&!start.ordinary&&!start.foot);
  if(process.env.WADING_OUT){fs.mkdirSync(process.env.WADING_OUT,{recursive:true});await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-dry-coast.png'});}
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>wadingQA.read().sea<-17,null,{timeout:4800});
  await page.keyboard.up('ArrowRight');
  if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-shallows.png'});
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>wadingQA.read().sea<-155,null,{timeout:6300});
  await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');
  const wet=await read();
  assert.ok(wet.sea>=wet.seaLimit-.001&&wet.sea<-169&&wet.ordinary&&!wet.foot&&!wet.boat,JSON.stringify(wet));
  assert.equal(wet.source,'haigen_beach_gear_sprite_sheet');
  if(process.env.WADING_OUT){fs.mkdirSync(process.env.WADING_OUT,{recursive:true});await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-sea.png'});}
  assert.deepEqual(await page.evaluate(()=>wadingQA.saved()),{x:wet.x,y:wet.y});
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const resumed=await read();
  assert.deepEqual([resumed.x,resumed.y],[wet.x,wet.y],'legal sea wading resumes after actual reload');
  assert.ok(resumed.sea>=resumed.seaLimit&&!resumed.foot);

  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(()=>wadingQA.read().sea>12,null,{timeout:6500});await page.keyboard.up('ArrowLeft');
  assert.ok((await read()).sea>0);
  const bank=await page.evaluate(()=>wadingQA.lakeBank());
  assert.equal(bank.zone,'woodland');
  const expected=[
   [0,'woodland',1,false,false],[100,'woodland',1,false,false],[160,'woodland',1,false,false],[400,'woodland',1,false,false],
   [500,'woodland',1,false,false],[630,'woodland',1,true,false],[750,'woodland',1,true,false],[770,'beach',1,true,true],[950,'beach',1,false,false],
   [1050,'beach',1,false,false],[1180,'beach',1,true,false],[1320,'woodland',1,true,true],[1600,'woodland',1,false,false],
   [1700,'woodland',1,false,false],[1830,'woodland',1,true,false],[1970,'woodland',2,true,true]
  ];
  await page.waitForFunction(()=>wadingQA.read().source==='haigen_green_eyes',null,{timeout:4500});
  const joy=await page.locator('#joy').boundingBox(),x=joy.x+joy.width/2,y=joy.y+joy.height/2;
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-joy.width*.4,y,id:1}]});
  try{
   await page.waitForFunction(()=>wadingQA.read().lake<.87&&wadingQA.read().source==='haigen_beach_gear_sprite_sheet',null,{timeout:7500});
  }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-lake.png'});
  const lake=await read();assert.ok(lake.lake<.87&&lake.lake>.475&&lake.frogs===start.frogs,JSON.stringify(lake));
  await page.keyboard.down('ArrowLeft');
  try{await page.waitForFunction(()=>{const p=wadingQA.read();return p.basin<p.lakeLimit+.025;},null,{timeout:29500});}
  finally{await page.waitForTimeout(800);await page.keyboard.up('ArrowLeft');}
  const lakeEdge=await read();
  assert.ok(lakeEdge.basin>=lakeEdge.lakeLimit&&lakeEdge.basin<lakeEdge.lakeLimit+.025&&!lakeEdge.foot&&lakeEdge.ordinary&&!lakeEdge.boat,JSON.stringify(lakeEdge));
  const more=bank.oldStop-lakeEdge.x;
  assert.ok(more>75,'actually walked '+more+' world pixels past the old invisible barrier');
  if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-lake-edge.png'});
  await page.waitForFunction(()=>wadingQA.auditReady());
  const bands=await page.evaluate(()=>wadingQA.lakeAudit());
  assert.ok(bands.length>30);
  for(const [deep,inside,,outside] of bands){
   assert.ok(deep.nav&&inside.nav,'inside the original blue basin is boat-only');
   assert.ok(deep.color[1]+8<Math.max(outside.color[1],142),'original deep colour before wider light shelf');
  }
  assert.ok(bands.some(([, ,p])=>!p.nav&&p.ordinary),'new lake band only extends Haigen’s reach');
  if(process.env.WADING_OUT)fs.writeFileSync(process.env.WADING_OUT+'/'+width+'-water-art.json',JSON.stringify(await page.evaluate(()=>wadingQA.artProof())));
  await page.keyboard.down('ArrowRight');
  try{await page.waitForFunction(()=>wadingQA.read().lake>=1,null,{timeout:29500});}
  finally{await page.keyboard.up('ArrowRight');}
  await page.waitForFunction(()=>wadingQA.read().source==='haigen_green_eyes',null,{timeout:4500});
  await page.waitForFunction(()=>!wadingQA.read().flash,null,{timeout:1500});
  await page.evaluate(()=>window.__setHaigenClothingLevel(2));
  await page.waitForFunction(()=>{const w=wadingQA.read();return w.flash&&w.source==='haigen_level_02_sprite_sheet'&&w.flash.changed;},null,{timeout:4500});
  assert.deepEqual(await page.evaluate(()=>wadingQA.wardrobeTimeline()),expected);
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+' sea limit '+wet.sea.toFixed(1)+', real shore movement, lake basin '+lakeEdge.basin.toFixed(3)+', '+more.toFixed(0)+' additional world px and '+bands.length+' depth contour checks, beach/dry sprites, unchanged save coordinates and wardrobe midpoint/boundary timing passed');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
