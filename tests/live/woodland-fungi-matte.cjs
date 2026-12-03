/* Regression for scarlet-cup sprite transparency on the actual woodland floor. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const boundary='cleanForestMatte(p,w,h,y===430&&x===1050);';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  async function inspect(original){
   const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:1});
   const errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),raw=await response.text(),marker=' window.__v127Bridge={';
    assert.ok(raw.includes(marker)&&raw.includes(boundary));
    const engine=original?raw.replace(boundary,'cleanForestMatte(p,w,h);'):raw;
    await r.fulfill({response,body:engine.replace(marker,`
     window.fungiQA={
      ready:()=>fungiSprites.length===35,
      scene(){
       state.autonomy=false;state.daytime=48;state.x=3230;state.y=1370;
       cam.x=3230;cam.y=1370;cameraDetached=true;cameraReleaseAt=-Infinity;idleTime=0;
       const z=worldZoom(),w=W/z/2,h=H/z/2;
       return sceneryInView(cam.x,cam.y,w,h).filter(o=>o.type==='mushroom'&&
        Math.floor(seeded(o.id*37+19)*fungiSprites.length)===19&&
        Math.abs(o.x-cam.x)<w&&Math.abs(o.y-cam.y)<h&&
        canPlaceScenery(o)&&!state.removed.includes(o.id)&&!campsiteProtected(o)).map(o=>o.id);
      },
      tiles(){
       return fungiSprites.map(c=>{
        const {width:w,height:h}=c,d=c.getContext('2d').getImageData(0,0,w,h).data;
        let hash=2166136261,red=0,redHash=2166136261,white=0,clear=0;
        for(let i=0;i<d.length;i+=4){
         const [r,g,b,a]=d.subarray(i,i+4);
         for(const sample of [r,g,b,a])hash=Math.imul(hash^sample,16777619);
         if(!a)clear++;
         if(a>240&&Math.min(r,g,b)>=223&&Math.max(r,g,b)-Math.min(r,g,b)<=26)white++;
         if(a===255&&r>=120&&r-g>=90&&r-b>=90){red++;for(const sample of [i,r,g,b])redHash=Math.imul(redHash^sample,16777619);}
        }
        return {w,h,hash,red,redHash,white,clear,corner:d[3]};
       });
      }
     };
    `+marker)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.fungiQA?.ready(),undefined,{timeout:45000});
   const visible=await p.evaluate(()=>fungiQA.scene());
   assert.ok(visible.length>=2,'The reference view should contain the actual affected mushrooms.');
   await p.waitForTimeout(1500);
   if(process.env.FUNGI_CAPTURE)await p.screenshot({path:process.env.FUNGI_CAPTURE+'-'+(original?'before':'after')+'.png'});
   const tiles=await p.evaluate(()=>fungiQA.tiles());
   assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
   await p.close();
   return {tiles,visible};
  }
  const baseline=await inspect(true),fixed=await inspect(false);
  assert.deepEqual(fixed.visible,baseline.visible);
  const i=19,before=baseline.tiles[i],after=fixed.tiles[i];
  assert.equal(before.corner,255);assert.equal(after.corner,0);
  assert.equal(before.clear,0);
  assert.ok(before.white>20000&&after.white<before.white*.04&&after.clear>20000,JSON.stringify({before,after}));
  assert.ok(before.red>1000);assert.equal(after.red,before.red);assert.equal(after.redHash,before.redHash);
  for(let j=0;j<35;j++)if(j!==i)assert.deepEqual(fixed.tiles[j],baseline.tiles[j],`Unrelated fungus crop ${j} changed`);
  console.log('PASS: real woodland mushrooms; only crop 19 changed',JSON.stringify({before,after,visible:fixed.visible}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
