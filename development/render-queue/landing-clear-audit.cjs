'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const address=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8964/haigen.html');
assert.equal(address.hostname,'127.0.0.1');
const out=process.env.OUT_DIR;if(out)fs.mkdirSync(out,{recursive:true});

// A far-away object cannot fall within 65 of the small landing path. The
// straight interpolation is bounded by its ends, and the sine adds at most
// 65 to x. Use padding so float rounding is not a boundary decision.
const experiment=`
 function qaBoundedLandingClear(o){
  const p=landingSite();if(!p)return false;
  if(Math.abs(o.x-p.x)<390&&Math.abs(o.y-p.y)<275)return true;
  const l=state.haigenLookout||p, ax=p.x,bx=l.x-140, ay=p.y+195,by=l.y+125;
  if(o.x<Math.min(ax,bx)-66||o.x>Math.max(ax,bx)+131||o.y<Math.min(ay,by)-66||o.y>Math.max(ay,by)+66)return false;
  for(let t=0;t<=1;t+=.1){const q=landingPath(p,t);if(Math.hypot(o.x-q.x,o.y-q.y)<65)return true}
  return false;
 }
 window.qaLandingBounds=()=>{
  const p=landingSite(),l=state.haigenLookout||p;
  const list=[...objects,...woodlandDetails,...state.fallen];
  for(let x=-550;x<=550;x+=6)for(let y=-420;y<=580;y+=6)
     list.push({x:p.x+x,y:p.y+y});
  for(let t=0;t<=1;t+=.1){
   const q=landingPath(p,t);
   for(let angle=0;angle<Math.PI*2;angle+=.025)for(const r of [64.999,65,65.001])
     list.push({x:q.x+r*Math.cos(angle),y:q.y+r*Math.sin(angle)});
  }
  for(const o of list)if(landingClear(o)!==qaBoundedLandingClear(o))throw Error('Mismatch '+JSON.stringify(o));
  const sample=[...objects,...woodlandDetails];
  const run=fn=>{let hit=0;const start=performance.now();
   for(let n=0;n<30;n++)for(const o of sample)if(fn(o))hit++;
   return {ms:performance.now()-start,hit};
  };
  run(landingClear);run(qaBoundedLandingClear);
  const pairs=[];for(let i=0;i<6;i++){
   let a,b;if(i%2){b=run(qaBoundedLandingClear);a=run(landingClear);}else{a=run(landingClear);b=run(qaBoundedLandingClear);}
   if(a.hit!==b.hit)throw Error('Benchmark mismatch');pairs.push([a.ms,b.ms]);
  }
  return {points:list.length,batchCalls:sample.length*30,pairs};
 };`;

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 try{
  const results=[];
  for(const [width,height] of [[390,844],[1024,768]]){
   const pg=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
   await pg.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await pg.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),src=await response.text(),mark=' window.__v127Bridge={';assert.equal(src.split(mark).length,2);await r.fulfill({response,body:src.replace(mark,experiment+mark)});});
   await pg.goto(address.href,{waitUntil:'domcontentloaded'});
   await pg.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.qaLandingBounds,{},{timeout:65000});
   const stats=await pg.evaluate(()=>window.qaLandingBounds());
   results.push({width,height,...stats});await pg.close();
  }
  console.log(JSON.stringify(results,null,2));
  if(out)fs.writeFileSync(path.join(out,'landing-clear.json'),JSON.stringify(results,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
