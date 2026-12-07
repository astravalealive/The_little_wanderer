'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  if(process.env.HAIGEN_OLD_MOTION)await p.route('**/haigen-engine-v588.js?*',r=>r.fulfill({path:process.env.HAIGEN_OLD_MOTION,contentType:'application/javascript'}));
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenMotionQA&&window.__haigenSpriteProbe,null,{timeout:60000});
  const c=await p.context().newCDPSession(p),j=await p.locator('#joy').boundingBox();
  const x=j.x+j.width/2,y=j.y+j.height/2,k=j.width/72,rows={down:0,left:1,right:2,up:3},samples=[];
  const diagonal=Array.from({length:6},(_,i)=>i%2?[21,24]:[24,21]);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  try{
   for(const [dx,dy,dir] of [[27,4,'right'],...diagonal.map(a=>[...a,'right']),[5,27,'down'],...diagonal.map(a=>[...a,'down']),[27,4,'right'],[-27,4,'left'],[4,-27,'up']]){
    await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*k,y:y+dy*k,id:1}]});
    await p.waitForFunction(([dx,dy])=>{const q=window.__haigenMotionQA;return q?.moving&&Math.sign(q.inputX)===Math.sign(dx)&&Math.sign(q.inputY)===Math.sign(dy)&&((Math.abs(q.inputX)>Math.abs(q.inputY))===(Math.abs(dx)>Math.abs(dy)));},[dx,dy],{timeout:3000});
    const read=()=>p.evaluate(()=>({motion:window.__haigenMotionQA,sprite:window.__haigenSpriteProbe}));
    const proof=await read();
    samples.push({want:dir,actual:proof.sprite.dir});
    if(!process.env.HAIGEN_OLD_MOTION){
     assert.equal(proof.motion.dir,dir,JSON.stringify(proof));
     assert.equal(proof.sprite.dir,dir,JSON.stringify(proof));
     assert.equal(proof.sprite.row,rows[dir],JSON.stringify(proof));
     assert.equal(proof.sprite.source,'haigen_green_eyes',JSON.stringify(proof));
    }
   }
  }finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  if(process.env.HAIGEN_OLD_MOTION)assert.ok(samples.some(s=>s.want!==s.actual),JSON.stringify(samples));
  if(process.env.HAIGEN_WALK_LOG)fs.appendFileSync(process.env.HAIGEN_WALK_LOG,JSON.stringify({width,height,samples})+'\n');
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': '+samples.length+' real touch steering samples; '+(process.env.HAIGEN_OLD_MOTION?'reproduced old facing flicker':'diagonals hold a stable walk row and deliberate turns register'));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
