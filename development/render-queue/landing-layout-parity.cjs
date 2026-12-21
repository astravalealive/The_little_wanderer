'use strict';
// Exact P293 / localhost only. Instrumented ephemeral browser contexts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('playwright-core');
const url=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8964/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.OUT_DIR;if(out)fs.mkdirSync(out,{recursive:true});
const cachedEngine='5e8bf57b9d9a745a643a4b6af4a5e29ae040d15a';
const override=`
function qaBoundedLandingClear(o){
 const p=landingSite();if(!p)return false;
 if(Math.abs(o.x-p.x)<390&&Math.abs(o.y-p.y)<275)return true;
 const l=state.haigenLookout||p,px=p.x,py=p.y,lx=l.x,ly=l.y;
 // Only cull ordinary map coordinates: retained legacy values can coerce
 // differently in landingPath, so leave those on the old exact path.
 if(Number.isFinite(px)&&Number.isFinite(py)&&Number.isFinite(lx)&&Number.isFinite(ly)&&
    Math.max(Math.abs(px),Math.abs(py),Math.abs(lx),Math.abs(ly))<=2*WORLD){
  const bx=lx-140,ay=py+195,by=ly+125;
  if(o.x<Math.min(px,bx)-66||o.x>Math.max(px,bx)+131||
     o.y<Math.min(ay,by)-66||o.y>Math.max(ay,by)+66)return false;
 }
 for(let t=0;t<=1;t+=.1){const q=landingPath(p,t);if(Math.hypot(o.x-q.x,o.y-q.y)<65)return true}
 return false;
}
window.qaLanding={
 measure(){
  const original=landingClear,p=landingSite(),l=state.haigenLookout||p;
  if(!p)throw Error('fixture has no site');
  const points=[...objects,...woodlandDetails,...state.fallen];
  for(let t=0;t<=1;t+=.035){
   const q=landingPath(p,t);
   for(let x=-200;x<=200;x+=16)for(let y=-200;y<=200;y+=16)points.push({x:+q.x+x,y:+q.y+y});
  }
  const exact=points.map(o=>original(o)===(qaBoundedLandingClear(o)));
  if(exact.includes(false))throw Error('Predicate mismatch: '+JSON.stringify(points[exact.indexOf(false)]));
  const frames=[];
  const oldNow=performance.now,oldDate=Date.now,oldRandom=Math.random;
  try{
   performance.now=()=>22200;Date.now=()=>1766312280000;
   for(const [x,y] of [[+p.x,+p.y],[+p.x,+p.y+215],[+l.x,+l.y+125]]){
    cam.x=x;cam.y=y;
    for(const daytime of [38,122]){
     state.daytime=daytime;
     const render=fn=>{
      landingClear=fn;let seed=47109;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      draw();return cv.toDataURL();
     };
     // Render once before comparing so synchronous paint caches are warm.
     let a=render(original),settled=false;
     for(let i=0;i<8;i++){
      const again=render(original);
      if(a===again){settled=true;break}
      a=again;
     }
     if(!settled)throw Error('Baseline render is not deterministic at '+JSON.stringify({x,y,daytime}));
     const b=render(qaBoundedLandingClear), aa=render(original);
     if(a!==aa)throw Error('Baseline render drifted at '+JSON.stringify({x,y,daytime}));
     if(a!==b)throw Error('Pixel mismatch at '+JSON.stringify({x,y,daytime}));
     frames.push({x,y,daytime,data:b});
    }
   }
  }finally{landingClear=original;performance.now=oldNow;Date.now=oldDate;Math.random=oldRandom;}
  return {site:{...p},lookout:{...l},points:points.length,frames};
 }
};
`;
const fixtures=[
 ['current',null,null],
 ['legacy','wandererV126PreviewSave',{x:1540,y:1406,worldLayout:3000,daytime:35,forgottenLanding:{x:960,y:565,restored:false},haigenLookout:{x:1100,y:1070}}],
 ['custom','wandererV127PreviewSave',{x:1540,y:1406,worldLayout:3000,daytime:35,forgottenLanding:{layout:2,x:1070,y:620,restored:false},haigenLookout:{x:610,y:1040}}]
];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE||'/tmp/chromium',args:['--no-sandbox']});
 try{
  for(const [width,height] of [[390,844],[1024,768]])for(const [name,key,seed] of fixtures){
   const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   if(key)await p.addInitScript(([k,value])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(value))},[key,seed]);
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const res=await r.fetch(), src=await res.body(), mark=' window.__v127Bridge={';
    assert.equal(crypto.createHash('sha1').update('blob '+src.length+'\0').update(src).digest('hex'),cachedEngine);
    const s=src.toString();assert.equal(s.split(mark).length,2);await r.fulfill({response:res,body:s.replace(mark,override+mark)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.qaLanding,null,{timeout:65000});
   // Ask the real art pipeline for the current wreck before comparison.
   await p.waitForTimeout(850);
   const data=await p.evaluate(()=>qaLanding.measure());
   assert.equal(data.site.layout,2);
   if(name==='custom')Object.entries(seed.forgottenLanding).forEach(([k,v])=>assert.equal(data.site[k],v));
   if(name==='legacy')assert.deepEqual(data.lookout,seed.haigenLookout);
   assert.equal(data.frames.length,6);assert.deepEqual(errors,[]);
   if(out)for(const [i,f] of data.frames.entries())fs.writeFileSync(path.join(out,`${width}-${name}-${i}.png`),Buffer.from(f.data.split(',')[1],'base64'));
   console.log(JSON.stringify({width,height,fixture:name,site:data.site,lookout:data.lookout,points:data.points,exactFrames:data.frames.length}));
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
