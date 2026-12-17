'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const out=process.env.FLOOR_OUT;
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8777/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use an isolated save');
const scenes=[['corner',-1603.553,3181.817],['fen',-2585,2950],['downs',-1470,4120],['woodland',1510,1640],['tundra',1620,-1540],['ashen',3420,2880],['desert',6320,4660],['coast',3550,7360],['rainforest',-5490,1650],['eastern-dunes',8640,7030]];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [name,width,height] of [['phone',390,844],['tablet',1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const rs=await r.fetch(),source=process.env.FLOOR_ENGINE?fs.readFileSync(process.env.FLOOR_ENGINE,'utf8'):await rs.text(),mark=' window.__v127Bridge={';
   assert.ok(source.includes(mark));
   await r.fulfill({response:rs,body:source.replace(mark,`
    window.qaFloors={stage(x,y,t){
     Object.assign(state,{x,y,daytime:t,autonomy:false,resting:false});idleTime=0;cam.x=x;cam.y=y;cameraZoom=1.18;cameraDetached=true;cameraLastPanAt=performance.now();look.x=0;look.y=0;silenceWorldToast();
    },sample(x,y){return {x,y,region:expandedRegion(x,y)?.id||null,depth:islandDepth(x,y),fen:fenWater(x,y),lake:lakeLevel(x,y),walk:walkingLakeLevel(x,y),water:fishableWaterAt(x,y),solid:blockedBySolid(x,y),mask:woodlandMaskOpacity(x,y),rgb:islandTerrainRGB(x,y)}},
    edgeTests(){
     // Two cuts through the exact junction plus the Fen’s east edge.
     const cuts=[
      {x:-1713.553,y:3164.652,dx:0,dy:1},
      {x:-1493.553,y:3199.799,dx:0,dy:1},
      {x:-1618.274,y:3086.82,dx:1,dy:0}
     ];
     return cuts.map(({x,y,dx,dy})=>Array.from({length:21},(_,i)=>this.sample(x+(i-10)*6*dx,y+(i-10)*6*dy)));
    },
    cache(){return [islandCache.size,woodlandArtCache.size]}};
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.qaFloors,null,{timeout:75000});
  for(const [label,x,y] of scenes){
   for(const t of label==='corner'?[75,146]:[75]){
    await p.evaluate(([x,y,t])=>qaFloors.stage(x,y,t),[x,y,t]);await p.waitForTimeout(315);
    if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:out+'/'+name+'-'+label+'-'+t+'.png'});}
    const s=await p.evaluate(([x,y])=>{const points=[];for(let dy=-240;dy<=240;dy+=30)for(let dx=-240;dx<=240;dx+=30)points.push(qaFloors.sample(x+dx,y+dy));return {points,cache:qaFloors.cache()};},[x,y]);
    assert.ok(s.cache[0]<=36&&s.cache[1]<=40);console.log(JSON.stringify({name,label,t,...s}));
   }
  }
  const edges=await p.evaluate(()=>qaFloors.edgeTests());
  assert.ok(edges.slice(0,2).every(cut=>cut[0].region!==cut.at(-1).region),'covered both ends of each transition');
  for(const [ci,cut] of edges.entries()){
   for(let i=1;i<cut.length;i++){
    const a=cut[i-1],b=cut[i];
    assert.ok(Math.abs(a.mask-b.mask)<=29,JSON.stringify({ci,a,b}));
    assert.ok(a.rgb.every((v,j)=>Math.abs(v-b.rgb[j])<=22),JSON.stringify({ci,a,b}));
   }
  }
  if(process.env.FLOOR_EXPECT_WOODLAND){
   const q=await p.evaluate(()=>{
    const central=qaFloors.sample(-5490,1650);
    const shore=Array.from({length:87},(_,i)=>qaFloors.sample(-7690+i*12,1050));
    return {central,shore};
   });
   assert.equal(q.central.region,'rainforest','region identity and wildlife routing stay put');
   assert.equal(q.central.mask,255,'existing woodland artwork now covers the dry inland floor');
   assert.ok(q.shore.some(p=>p.depth<0)&&q.shore.some(p=>p.mask>0&&p.mask<255)&&q.shore.some(p=>p.mask===255));
   assert.ok(q.shore.filter(p=>p.depth<0).every(p=>p.mask===0),'woodland paint never spills into the sea');
   console.log(JSON.stringify({name,shorePass:true,wet:q.shore.filter(p=>p.depth<0).length,feather:q.shore.filter(p=>p.mask>0&&p.mask<255).length}));
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
