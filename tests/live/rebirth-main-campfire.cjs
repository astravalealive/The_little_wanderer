'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8925/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace(mark,`
    window.mainFireQA={
     ready:()=>campfireArt.every(i=>i.complete&&i.naturalWidth),
     setup(night=false){
      const f=campsiteFire()||{...firstFire,kind:'campfire'};
      if(!state.structures.includes(f))state.structures.push(f);
      Object.assign(f,{loaded:false,lit:false,fuel:0});
      Object.assign(state,{x:f.x,y:f.y+82,wood:10,woodStored:0,autonomy:false,resting:false,daytime:night?122:54,emberCookset:'installed'});
      focusGameSiblingCamera(state);cam.x=f.x;cam.y=f.y-12;
     },
     target(){
      const f=campsiteFire(),r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return {x:r.left+(W/2+(f.x-cam.x)*z)*r.width/W,y:r.top+(H/2+(f.y-cam.y-7)*z)*r.height/H};
     },
     status(){const f=campsiteFire();return {wood:state.wood,loaded:fireLoaded(f),lit:f.lit,x:f.x,y:f.y};},
     measure(){
      const f=campsiteFire(),origin={x:f.x,y:f.y},other={...f,x:f.x+210};
      const poses=[{loaded:false,lit:false},{loaded:true,lit:false},{loaded:true,lit:true}];
      const draw=ctx.drawImage,report=[];
      for(const fire of [f,other]){
       const old={...fire};
       const all=[];
       for(const pose of poses){
        const slots=[];Object.assign(fire,pose);
        ctx.drawImage=function(i,...a){if(campfireArt.includes(i)){const [x,y,w,h]=a.slice(-4);slots.push([campfireArt.indexOf(i),x-fire.x,y-fire.y,w,h]);}};
        try{drawLayeredCampfire(fire);}finally{ctx.drawImage=draw;}
        all.push(slots);
       }
       Object.assign(fire,old);
       report.push({frames:all,light:campfireNightLight(fire,0).slice(1,3).map((v,i)=>i?v:v-fire.y)});
      }
      const s={...state};
      try{
       state.x=f.x+65;state.y=f.y-75;
       report.push(campfireArtOpacity(f,true),campfireArtOpacity(f,false),origin);
      }finally{state.x=s.x;state.y=s.y;}
      return report;
     }
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&mainFireQA.ready(),undefined,{timeout:65000});
  await p.evaluate(()=>mainFireQA.setup());
  const [main,other,near,normal,xy]=await p.evaluate(()=>mainFireQA.measure());
  assert.deepEqual(main.frames,[[[0,-57,-83,114,83]],[[0,-57,-83,114,83],[1,-31,-66,62,41]],[[0,-57,-83,114,83],[2,-36,-103,72,78]]]);
  assert.deepEqual(other.frames,[[[0,-45,-74.5,90,74.5]],[[0,-45,-74.5,90,74.5],[1,-25,-61,50,36]],[[0,-45,-74.5,90,74.5],[2,-26.5,-83,53,58]]]);
  assert.deepEqual(main.light,[-24,289]);assert.deepEqual(other.light,[-18,245]);assert.equal(near,.58);assert.equal(normal,1);
  async function tap(){const q=await p.evaluate(()=>mainFireQA.target());await p.touchscreen.tap(q.x,q.y);}
  if(out)await p.screenshot({path:path.join(out,`fire-cold-${width}.png`)});
  await tap();assert.deepEqual(await p.evaluate(()=>mainFireQA.status()),{wood:7,loaded:true,lit:false,...xy});
  await tap();assert.deepEqual(await p.evaluate(()=>mainFireQA.status()),{wood:7,loaded:true,lit:true,...xy});
  if(out)await p.screenshot({path:path.join(out,`fire-day-${width}.png`)});
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&mainFireQA.ready());
  assert.deepEqual(await p.evaluate(()=>mainFireQA.status()),{wood:7,loaded:true,lit:true,...xy});
  if(out){
   await p.evaluate(()=>{mainFireQA.setup(true);});
   await tap();await tap();
   await p.screenshot({path:path.join(out,`fire-night-${width}.png`)});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS main hearth scales, unchanged portable fire, overlap fade, touch fuel/light and reload',width,height);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
