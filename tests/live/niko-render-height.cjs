'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const hook=`
 window.nikoRenderQA=async function(){
  await Promise.all([nicoArt.decode(),nicoRevealArt.decode(),haigenSheet('haigen_green_eyes').decode()]);
  const ground=142, x=85, width=170, height=157;
  const paint=(scale,fn)=>{
   ctx.save();ctx.resetTransform();ctx.clearRect(0,0,width,height);
   ctx.translate(x,ground);ctx.scale(scale,scale);fn();
   const d=ctx.getImageData(0,0,width,height).data;
   ctx.restore();
   let top=height,bottom=-1;
   for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(d[(x+y*width)*4+3]>128){top=Math.min(top,y);bottom=Math.max(bottom,y);}
   return {height:bottom-top+1,sole:bottom-ground};
  };
  return ['down','left','right','up'].flatMap(dir=>[
   ['idle',0,0],['idle',1800,0],['walk',30,0],['walk',310,0],
   ['wave',200,0],['cast',40,0],['cast',240,0],['cast',510,0],
   ['idle',0,10],['idle',0,300],['idle',0,500],['cast',240,500]
  ].map(([action,elapsed,hoodTime])=>{
   const actor={x:0,y:0,ready:true,dir,action,elapsed,hoodTime};
   const haigen=()=>drawHaigenLevelOne(0,0,{dir,moving:action==='walk',anim:elapsed},
      {outfit:'woodland',clothingLevel:1,knock:null,action:null,equip:''},false);
   const n=paint(1,()=>drawNico(actor)), nv=paint(nikoValeCharacterScale,()=>drawNico(actor));
   const h=paint(1,haigen),hv=paint(nikoValeCharacterScale,haigen);
   return {dir,action,elapsed,hoodTime,n,nv,h,hv};
  }));
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';
   assert.equal(s.split(m).length,2);
   assert.ok(s.includes('ctx.translate(mage.x,mage.y);ctx.scale(nikoValeCharacterScale,nikoValeCharacterScale);'));
   assert.ok(s.includes('const scale=v.boating?.41:nikoValeCharacterScale;ctx.scale(scale,scale);'));
   await r.fulfill({response,body:s.replace(m,hook+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.nikoRenderQA,null,{timeout:65000});
  const results=await p.evaluate(()=>nikoRenderQA());
  assert.equal(results.length,48);
  for(const row of results){
   const {n,nv,h,hv}=row,info=JSON.stringify(row);
   assert.ok(n.height>=91&&n.height<h.height,info);
   assert.ok(nv.height>=47&&nv.height<hv.height,info);
   assert.ok(Math.abs(nv.height-n.height*.52)<=1.6,info);
   assert.ok(Math.abs(n.sole)<=2&&Math.abs(nv.sole)<=1,info);
   if(row.action==='idle'&&!row.hoodTime)assert.ok(h.height-n.height<=14&&hv.height-nv.height<=8,info);
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,height,frames:results.length,standing:results.filter(r=>r.action==='idle'&&!r.elapsed&&!r.hoodTime)}));await p.close();
 }}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
