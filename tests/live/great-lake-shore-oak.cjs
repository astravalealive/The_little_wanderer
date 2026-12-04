'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
   ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:960,height:800},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.shoreOakQA={
     focus(){state.autonomy=false;state.campClearingDone=true;state.coopTier=1;state.daytime=48;
      cameraDetached=true;cam.x=815;cam.y=1050;setCameraZoom(1);},
     snapshot(){
      const tree=objects.find(o=>o.id===136),c=forestVarietySprites[2].canvas;
      if(!c||!sceneryTidied)return null;
      const h=136*tree.size*(.88+seeded(tree.id*37+5)*.27),w=h*c.width/c.height;
      const alpha=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let checked=0,wet=0;
      for(let y=Math.floor(c.height*.77);y<c.height;y+=2)for(let x=0;x<c.width;x+=2){
       if(alpha[(y*c.width+x)*4+3]<=180)continue;
       const wx=tree.x+w*(x/c.width-.5),wy=tree.y+h*(y/c.height-1)+4;
       checked++;if(lakeLevel(wx,wy)<1.012)wet++;
      }
      return {x:tree.x,y:tree.y,art:forestVarietyIndex(tree),checked,wet,
       trees:sceneryInView(850,990,210,160).filter(o=>o.id===136).length,
       legal:canPlaceScenery(tree)&&!campsiteProtected(tree),
       collision:blockedBySolid(tree.x,tree.y),
       clearRoad:roadDistance(tree.x,tree.y)>(solidRadius(tree)+10)/.92};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.shoreOakQA?.snapshot(),null,{timeout:45000});
  await page.evaluate(()=>shoreOakQA.focus());
  const check=await page.evaluate(()=>shoreOakQA.snapshot());
  assert.deepEqual([check.x,check.y,check.art,check.trees],[865,1015,2,1]);
  assert.ok(check.legal&&check.collision&&check.clearRoad,JSON.stringify(check));
  assert.ok(check.checked>2000&&check.wet===0,JSON.stringify(check));
  if(process.env.SHORE_OAK_IMAGE)await page.screenshot({path:process.env.SHORE_OAK_IMAGE});
  assert.deepEqual(errors,[]);
  console.log('PASS: same oak and resource ID, dry root pixels at the actual shore, collision on land and the trail clear.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
