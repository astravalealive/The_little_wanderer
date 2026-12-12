'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL);assert.equal(url.hostname,'127.0.0.1');
const names=[['right',1,0,Math.PI/2],['down',0,1,0],['left',-1,0,-Math.PI/2],['up',0,-1,Math.PI]];
const out=process.env.MESH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[],requested=[],scene=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text())});
   p.on('request',r=>{if(r.url().includes('/assets/haigen-live3d/'))requested.push(r.url());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
    assert.equal(s.split(mark).length,2);
    await r.fulfill({response,body:s.replace(mark,`
     window.meshQA={
      read(){return {x:state.x,y:state.y,dir:playerMotion.dir,mesh:window.__haigenSpriteProbe,tool:state.equipped,loading:haigenMeshRequested,ready:!!haigenMesh,worldError:$('worldError')?.textContent};},
      pixels(){
       if(!haigenMesh)return null;const cv=document.createElement('canvas');cv.width=cv.height=256;
       const g=cv.getContext('2d');g.drawImage(haigenMesh.canvas,0,0);
       const rgba=g.getImageData(0,0,256,256).data;let alpha=0,l=256,t=256,r=0,b=0,key=2166136261;
       for(let y=0;y<256;y++)for(let x=0;x<256;x++){
        const i=(y*256+x)*4;if(rgba[i+3]<60)continue;
        alpha++;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
        key=Math.imul(key^(x+256*y)^rgba[i],16777619);
       }
       return {alpha,bounds:[l,t,r,b],key,png:cv.toDataURL('image/png').split(',')[1]};
      },
      lost(){
       const cv=haigenMesh.canvas,g=cv.getContext('webgl2'),e=g.getExtension('WEBGL_lose_context');if(!e)return false;e.loseContext();return true;
      },
      prepare(){
       state.autonomy=false;state.clothingLevel=1;state.tools.torch=1;state.equipped='hands';state.resting=false;state.daytime=53;
       for(let x=945;x<=2135;x+=28)for(let y=1100;y<=1980;y+=28){
        if(expandedRegion(x,y)||rebirthWoodlandWeight(x,y)<.18||![-120,-60,0,60,120].every(u=>[-120,-60,0,60,120].every(v=>autoStand(x+u,y+v)&&familyWadeDepth(x+u,y+v)===0)))continue;
        Object.assign(state,{x,y});cam.x=x;cam.y=y;look.x=look.y=0;cameraDetached=false;chartSurvey=false;
        renderHotbar();return [x,y];
       }
       throw Error('No test clearing found');
      }
     };
    `+mark)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.meshQA,null,{timeout:65000});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   await p.evaluate(()=>meshQA.prepare());await p.waitForTimeout(400);
   assert.equal(requested.length,0,'Default build must not download WebGL assets');
   const u=new URL(url);u.searchParams.set('haigenMesh','1');await p.goto(u.href,{waitUntil:'domcontentloaded'});await ready();
   await p.evaluate(()=>meshQA.prepare());
   const read=()=>p.evaluate(()=>meshQA.read()),pixels=()=>p.evaluate(()=>meshQA.pixels());
   try{await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen-live-mesh',null,{timeout:45000});}
   catch(e){console.error('mesh startup',await read(),requested);throw e}
   const raw=await pixels();assert.ok(raw.alpha>2200&&raw.alpha<42000,JSON.stringify({alpha:raw.alpha,bounds:raw.bounds}));
   if(out)fs.writeFileSync(out+'/'+width+'-mesh-front.png',Buffer.from(raw.png,'base64'));
   if(out)await p.screenshot({path:out+'/'+width+'-normal-world.png'});
   const stick=await p.locator('#joy').boundingBox();assert.ok(stick);
   const cd=await p.context().newCDPSession(p);
   const x=stick.x+stick.width/2,y=stick.y+stick.height/2,r=stick.width*.34;
   const touch=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
   for(const [dir,dx,dy,target] of names){
    const start=await read(),seen=new Set(),xs=[];
    await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+r*dx,y:y+r*dy,id:1}]);
    try{
     for(let i=0;i<45;i++){
      await p.waitForTimeout(29);const q=await read(),m=q.mesh;
      if(m?.source==='haigen-live-mesh'&&m.dir===dir&&m.blend>.17){
       assert.ok(m.bones>=14&&m.skinParts===2&&m.triangles>10000&&m.triangles<42000);
       assert.ok(Math.abs(m.ground-q.y-7)<1,'same sole anchor');
       seen.add(m.shin?.map(v=>v.toFixed(3)).join(','));xs.push(m.yaw);
      }
      if(seen.size>=4&&((q.x-start.x)*dx+(q.y-start.y)*dy)>60)break;
     }
    }finally{await touch('touchEnd',[]);}
    const after=await read(),distance=(after.x-start.x)*dx+(after.y-start.y)*dy;
    assert.ok(distance>55&&seen.size>=4,JSON.stringify({dir,distance,seen:[...seen],after}));
    const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
    assert.ok(xs.some(y=>delta(y,target)>.04)&&xs.some(y=>delta(y,target)<.17),JSON.stringify(xs));
    await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen-live-mesh'&&window.__haigenSpriteProbe.blend<.09,null,{timeout:14000});
    const view=await pixels();assert.ok(view.alpha>1800&&view.key!==raw.key);
    if(out)fs.writeFileSync(out+'/'+width+'-mesh-'+dir+'.png',Buffer.from(view.png,'base64'));scene.push([dir,Math.round(distance),seen.size]);
   }
   await p.locator('#hotbar [data-equip="torch"]').tap();
   await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen_green_eyes'&&window.__haigenSpriteProbe.gripOverlay==='torch',null,{timeout:12000});
   await p.locator('#hotbar [data-equip="hands"]').tap();
   await p.waitForFunction(()=>window.__haigenSpriteProbe?.source==='haigen-live-mesh',null,{timeout:12000});
   assert.equal(new Set(requested).size,2);
   if(await p.evaluate(()=>meshQA.lost()))await p.waitForFunction(()=>window.__haigenSpriteProbe?.source!=='haigen-live-mesh',null,{timeout:12000});
   assert.deepEqual(errors,[]);
   console.log(width,height,'original skin, four real touch directions, bone changes, smooth turns; normal visibility/torch and context-loss fallback',JSON.stringify(scene));
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
