'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8925/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace(mark,`
    const nannyChairQAFrames=[];
    window.nannyChairQA={
     ready(){return !!grandparents.sites?.chair&&[nannyChairArt,grandArt.walk,grandArt.rest,nannyCookArt].every(a=>a.naturalWidth);},
     stage(){
      const chair=grandparents.sites.chair,a=grandBook.actors.nanny,r=grandparents.runtime.nanny;
      // Start outside the arrival radius; use the existing chair's authored anchor.
      let from;
      for(const dx of [-220,220,-180,180,-148,148,-112,112]){
       const line=Array.from({length:24},(_,i)=>({x:chair.x+dx*(1-i/24),y:chair.y}));
       if(line.every(p=>grandStand(p.x,p.y)&&!campDanger(p.x,p.y)&&rebirthWoodlandWeight(p.x,p.y)>.32)){from=line[0];break;}
      }
      if(!from)throw Error('No dry horizontal approach to the existing chair');
      Object.assign(state,{x:(from.x+chair.x)/2,y:chair.y+15,autonomy:false,resting:false,daytime:52});
      // Use a warm hearth to test the seat walk, not the legitimate fire-tending
      // job that otherwise takes priority over the chair walk.
      const fire=campsiteFire();
      if(fire)Object.assign(fire,{loaded:true,lit:true,fuel:900});
      else state.structures.push({...firstFire,kind:'campfire',loaded:true,lit:true,fuel:900});
      focusGameSiblingCamera(state);
      grandBook.chair=true;grandBook.chairAt={...chair};
      Object.assign(a,from,{food:100,energy:95,lastStory:state.residentClock});
      Object.assign(r,{task:null,retry:0,pose:'idle',anim:0,dir:'down',roamAfter:state.residentClock+15000});
      const draw=ctx.drawImage;let chairDraw=null;
      ctx.drawImage=function(img,...args){
       const t=this.getTransform();
       if(img===nannyChairArt)chairDraw={x:t.e,y:t.f};
       if(r.task?.kind==='sit'&&(img===nannyNordicWalkArt&&r.pose==='walk'||img===grandArt.rest&&args[1]===192)){
        nannyChairQAFrames.push({sprite:img===grandArt.rest?'seated':'side',pose:r.pose,dir:r.dir,
         x:a.x,y:a.y,w:args[6],h:args[7],offset:args[5],frame:args[0]/192,row:args[1],
         screen:{x:t.e,y:t.f},chairDraw,dry:grandStand(a.x,a.y)});
       }
       return draw.call(this,img,...args);
      };
      return {from,chair};
     },
     result(){return nannyChairQAFrames.slice();},
     wardrobe(){
      const r=grandparents.runtime.nanny,a=grandBook.actors.nanny;
      const prior={pose:r.pose,dir:r.dir},before={x:a.x,y:a.y};
      const old=ctx.drawImage,used=[];
      ctx.drawImage=function(img,...args){
       if(img===nannyNordicWalkArt||img===nannyCookArt||img===grandArt.rest)
        used.push([new URL(img.src).pathname.split('/').at(-1),args[1]]);
       return old.call(this,img,...args);
      };
      try{
       for(const pose of ['idle','sit','rest','stir']){r.pose=pose;r.dir='down';drawGrand('nanny');}
       return {used,unchanged:before.x===a.x&&before.y===a.y};
      }finally{ctx.drawImage=old;Object.assign(r,prior);}
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&nannyChairQA?.ready(),undefined,{timeout:65000});
  const {from,chair}=await page.evaluate(()=>nannyChairQA.stage());
  await page.waitForFunction(()=>nannyChairQA.result().some(f=>f.sprite==='side'),undefined,{timeout:12000});
  if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-approach.png')});
  await page.waitForFunction(()=>nannyChairQA.result().some(f=>f.sprite==='seated'),undefined,{timeout:12000});
  if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-seated.png')});
  const frames=await page.evaluate(()=>nannyChairQA.result());
  const firstSeat=frames.findIndex(f=>f.sprite==='seated');assert.ok(firstSeat>0);
  const walking=frames.slice(0,firstSeat),lastWalk=walking.at(-1),seat=frames[firstSeat];
  const dir=from.x<chair.x?'right':'left';
  assert.ok(walking.every(f=>f.pose==='walk'&&f.dir===dir&&f.row===192));
  assert.equal(new Set(walking.map(f=>f.frame)).size,4,'all four actual new side frames precede the sit');
  assert.ok(Math.abs(seat.x-from.x)>100,'real movement to the chair');
  assert.ok(Math.abs(seat.x-lastWalk.x)<=10.1,'sit transition within normal arrival tolerance');
  assert.equal(seat.pose,'sit');assert.equal(seat.frame,0);assert.equal(seat.row,192);
  assert.deepEqual([seat.x,seat.y],[chair.x,chair.y]);
  assert.ok(seat.chairDraw&&Math.hypot(seat.screen.x-seat.chairDraw.x,seat.screen.y-seat.chairDraw.y)<.1,'separate chair and sitter share anchor');
  assert.ok(frames.every(f=>f.dry&&f.w===166&&f.h===166&&Math.abs(f.offset+166*184/192)<.001),'size and draw offset stay fixed');
  const wardrobe=await page.evaluate(()=>nannyChairQA.wardrobe());
  assert.deepEqual(wardrobe.used,[['nanny-nordic-walk.png',0],['rest-nordic.png',192],['rest-nordic.png',192],['nanny-cook-nordic.png',0]]);
  assert.equal(wardrobe.unchanged,true);
  assert.deepEqual(errors,[]);
  console.log('PASS natural side-walk to front-facing separate chair',width,height,JSON.stringify({distance:Math.abs(seat.x-from.x),lastStep:Number(Math.abs(seat.x-lastWalk.x).toFixed(2)),frames:new Set(walking.map(f=>f.frame)).size}));
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
