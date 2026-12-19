'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','fixtures use a disposable origin');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const artSamples=[];
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),requests=[],errors=[];
  p.on('request',r=>{if(/foodstore-weathered|food_storage_atlas/.test(r.url()))requests.push(new URL(r.url()).pathname)});
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  if(width===1024)await p.route('**/assets/foodstore-weathered.webp',r=>r.abort());
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),s=await res.text(),key=' window.__v127Bridge={';
   assert.equal(s.split(key).length,2);
   await r.fulfill({response:res,body:s.replace(key,`
    const loadedFood=[state.vegetables,vegetableBasket(false)];
    window.foodArtQA={
     loaded:()=>loadedFood,
     seeds(){
      state.vegetables=4;setVegetableBasket(false,2);state.autonomy=false;
      for(const a of campRodents)a.nextTheft=Infinity;
     },
     view(phase){
      pageSuspended=true;state.daytime=phase;state.autonomy=false;state.resting=false;
      state.weather.rain=0;controlledSibling='haigen';initFoodStore();
      Object.assign(state,{x:foodStore.x,y:foodStore.y+75});Object.assign(cam,{x:foodStore.x,y:foodStore.y-64});
      cameraDetached=true;cameraLastPanAt=performance.now();
      const original=ctx.drawImage,calls=[];
      ctx.drawImage=function(src,...a){
       if(foodStorageArt&&(src===foodStorageArt||src===campPropGrades.get(foodStorageArt)))calls.push(a);
       return original.call(this,src,...a);
      };
      try{draw();}finally{ctx.drawImage=original;}
      const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {calls,art:foodStorageArt?.naturalWidth||0,point:{x:r.left+W/2*r.width/W,y:r.top+(H/2+4*z)*r.height/H},
       front:foodStoreBlocked(foodStore.x,foodStore.y-25),apron:foodStoreBlocked(state.x,state.y),
       target:[foodStore.x-195,foodStore.y-230,390,230],reach:foodStoreReach(state)};
     },
     pixels(){
      const c=document.createElement('canvas');c.width=312;c.height=184;
      const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      if(foodStorageArchived)g.drawImage(gradedCampProp(foodStorageArt,'food'),1284,128,312,184,0,0,312,184);
      else g.drawImage(foodStorageArt,0,0);
      const a=g.getImageData(0,0,c.width,c.height).data,parts=[];
      for(let i=0;i<a.length;i+=8192)parts.push(String.fromCharCode(...a.subarray(i,i+8192)));
      return btoa(parts.join(''));
     },
     save(){save();return [state.vegetables,vegetableBasket(false)];}
    };
   `+key)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.foodArtQA,null,{timeout:65000,polling:200});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  console.log('Fresh entry requests before approaching:',width,requests);
  await p.evaluate(()=>foodArtQA.seeds());
  await p.waitForFunction(()=>foodArtQA.view(55).calls.length===1,null,{timeout:20000,polling:120});
  for(const phase of [55,161]){
   const q=await p.evaluate(phase=>foodArtQA.view(phase),phase);
   assert.equal(q.art,width===1024?1600:312);
   assert.equal(q.front,true);assert.equal(q.apron,false);assert.equal(q.reach,true);
   assert.deepEqual(q.calls[0].slice(-4),q.target);
   if(width===1024)assert.deepEqual(q.calls[0].slice(0,4),[1284,128,312,184]);
   if(process.env.FOOD_ART_OUT)await p.screenshot({path:process.env.FOOD_ART_OUT+'/pantry-'+width+'-'+phase+'.png'});
  }
  assert.deepEqual(requests,width===1024?['/assets/foodstore-weathered.webp','/food_storage_atlas.png']:['/assets/foodstore-weathered.webp']);
  artSamples.push(Buffer.from(await p.evaluate(()=>foodArtQA.pixels()),'base64'));
  await p.evaluate(()=>foodArtQA.view(55));
  await p.locator('#interactBtn').tap();
  await p.getByRole('heading',{name:'Camp food store'}).waitFor();
  const value=()=>p.locator('[data-pantry=vegetables] strong').innerText();
  assert.equal(await value(),'4');
  await p.getByRole('button',{name:'Put vegetables away'}).tap();
  assert.equal(await value(),'6');
  await p.getByRole('button',{name:'Fill basket from store'}).tap();
  const ledger=await p.evaluate(()=>foodArtQA.save());
  assert.equal(ledger[0]+ledger[1],6);assert.ok(ledger[1]>0);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>foodArtQA.loaded()),ledger);
  assert.deepEqual(errors,[]);
  console.log('PASS existing painted cell, day/night anchor, physical touch transfer, reload',width,height);
  await p.close();
 }
 const [compact,archived]=artSamples;
 assert.equal(compact.length,312*184*4);assert.equal(archived.length,compact.length);
 let alphaChanged=0,opaqueChanges=0,opaque=0;
 for(let i=0;i<compact.length;i+=4){
  if(compact[i+3]!==archived[i+3])alphaChanged++;
  if(archived[i+3]>240){
   opaque++;
   if([0,1,2].some(c=>Math.abs(archived[i+c]-compact[i+c])>2))opaqueChanges++;
  }
 }
 assert.equal(alphaChanged,0,'the painted shelter silhouette and edge alpha must match');
 assert.ok(opaque>15000&&opaqueChanges<opaque*.005,JSON.stringify({opaque,opaqueChanges}));
 console.log('Exact alpha and nearly identical opaque palette:',JSON.stringify({alphaChanged,opaqueChanges,opaque}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
