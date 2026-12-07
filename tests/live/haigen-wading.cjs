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
      lakeLimit:haigenLakeWadeLimit,seaLimit:haigenSeaWadeFloor,ordinary:blockedBySolid(state.x,state.y),foot:blockedBySolid(state.x,state.y,true),frogs:frogs.length,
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
      for(let x=pond.x-340;x<pond.x+340;x+=12)for(let y=pond.y-420;y<pond.y-190;y+=3){
       const d=walkingLakeLevel(x,y);if(d<1.05||d>1.1||blockedBySolid(x,y))continue;
       if(Math.abs(walkingLakeLevel(x,y+43)-.94)>.04||walkingLakeLevel(x,y+76)>.9)continue;
       let reached=false,prior=d;
       for(let j=4;j<660;j+=2){
        const d=walkingLakeLevel(x,y+j);
        if(onJetty(x,y+j)||onLakeIsland(x,y+j)||islandDepth(x,y+j)<0)break;
        if(d<haigenLakeWadeLimit){reached=prior<.411&&d>.38;break;}
        if(blockedBySolid(x,y+j,true))break;
        prior=d;
       }
       if(!reached)continue;
       if(expandedRegion(x,y))continue;
       return this.moveTo(x,y);
      }
      throw Error('No open woodland lake transect');
     },
     lakeAudit(){
      const points=[];
      for(let i=0;i<64;i++){
       const a=i*Math.PI/32,band=[.28,.35,.45,.54].map(d=>{
        const p=lakeEdgePoint(a,d);
        if(onJetty(p.x,p.y)||onLakeIsland(p.x,p.y)||islandDepth(p.x,p.y)<0)return null;
        const b=lakeBankArt.depthBounds,c=lakeBankArt.depthWash;
        const x=Math.floor((p.x-b.left)/(b.right-b.left)*c.width),y=Math.floor((p.y-b.top)/(b.bottom-b.top)*c.height);
        const rgb=c.getContext('2d').getImageData(x,y,1,1).data;
        return {d,color:[...rgb],nav:blockedBySolid(p.x,p.y,true),ordinary:blockedBySolid(p.x,p.y)};
       });
       if(band.every(Boolean))points.push(band);
      }
      return points;
     },
     debug(){return {keys:Object.keys(keys).filter(k=>keys[k]),autonomy:state.autonomy,track:window.__haigenMotionQA,near:Array.from({length:18},(_,i)=>[i,walkingLakeLevel(state.x,state.y+i),blockedBySolid(state.x,state.y+i,true)])};},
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
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+joy.height*.4,id:1}]});
  try{
   await page.waitForFunction(()=>wadingQA.read().lake<.87&&wadingQA.read().source==='haigen_beach_gear_sprite_sheet',null,{timeout:7500});
  }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-lake.png'});
  const lake=await read();assert.ok(lake.lake<.87&&lake.lake>.475&&lake.frogs===start.frogs,JSON.stringify(lake));
  await page.keyboard.down('ArrowDown');
  try{await page.waitForFunction(()=>wadingQA.read().lake<.412,null,{timeout:17000});}catch(e){console.log(await read(),await page.evaluate(()=>wadingQA.debug()));throw e;}
  await page.waitForTimeout(550);await page.keyboard.up('ArrowDown');
  const lakeEdge=await read();
  assert.ok(lakeEdge.lake>=lakeEdge.lakeLimit&&lakeEdge.lake<.414&&!lakeEdge.foot&&lakeEdge.ordinary&&!lakeEdge.boat,JSON.stringify(lakeEdge));
  if(process.env.WADING_OUT)await page.screenshot({path:process.env.WADING_OUT+'/'+width+'-lake-edge.png'});
  await page.waitForFunction(()=>wadingQA.auditReady());
  const bands=await page.evaluate(()=>wadingQA.lakeAudit());
  assert.ok(bands.length>35);
  for(const [deep,inside,newShallower,oldShallower] of bands){
   assert.ok(deep.nav&&inside.nav,'inside the blue basin is boat-only');
   assert.ok(inside.color[1]+11<oldShallower.color[1],'blue basin visibly darker than the wadeable water');
   assert.ok(newShallower.color[1]>=130,'newly reachable .45 contour not navy');
  }
  assert.ok(bands.some(([, ,p])=>!p.nav&&p.ordinary),'new lake band only extends Haigen’s reach');
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(()=>wadingQA.read().lake>=1,null,{timeout:17000});await page.keyboard.up('ArrowUp');
  await page.waitForFunction(()=>wadingQA.read().source==='haigen_green_eyes',null,{timeout:4500});
  await page.waitForFunction(()=>!wadingQA.read().flash,null,{timeout:1500});
  await page.evaluate(()=>window.__setHaigenClothingLevel(2));
  await page.waitForFunction(()=>{const w=wadingQA.read();return w.flash&&w.source==='haigen_level_02_sprite_sheet'&&w.flash.changed;},null,{timeout:4500});
  assert.deepEqual(await page.evaluate(()=>wadingQA.wardrobeTimeline()),expected);
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+' sea limit '+wet.sea.toFixed(1)+', real shore movement, lake boundary '+lakeEdge.lake.toFixed(3)+' and '+bands.length+' depth contour checks, beach/dry sprites, unchanged save coordinates and wardrobe midpoint/boundary timing passed');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
