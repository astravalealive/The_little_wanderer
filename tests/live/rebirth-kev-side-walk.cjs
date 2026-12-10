'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8924/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace('const rebirthWoodlandMode=', 'let rebirthWoodlandMode=').replace(mark,`
    let kevQaFrames=[],kevQaHooks=false,kevQaRoute;
    window.kevQA={
     ready(){return !!grandparents.sites&&!!grandArt.walk.naturalWidth&&!!grandArt.rest.naturalWidth;},
     route(){
      for(let y=1640;y<=1900;y+=22)for(let x=1300;x<=1720;x+=20){
       if(!Array.from({length:26},(_,i)=>x+i*10).every(px=>grandStand(px,y)&&!campDanger(px,y)&&rebirthWoodlandWeight(px,y)>.4))continue;
       kevQaRoute={y,x,x1:x+250};break;
      }
      if(!kevQaRoute)throw Error('No safe flat walkway');
      const {x,x1,y}=kevQaRoute;
      Object.assign(state,{x:(x+x1)/2,y:y-30,autonomy:false,resting:false,daytime:52});focusGameSiblingCamera(state);
      if(!kevQaHooks){
       const old=ctx.drawImage;
       ctx.drawImage=function(img,...args){
        if(img===rebirthKevSideArt&&img?.naturalWidth){
         const r=grandparents.runtime.kev,a=grandBook.actors.kev;
         kevQaFrames.push([args[0]/192,r.dir,a.x,a.y,ctx.getTransform().a<0]);
        }
        return old.call(this,img,...args);
       };
       kevQaHooks=true;
      }
      return kevQaRoute;
     },
     start(dir){
      const {x,x1,y}=kevQaRoute,a=grandBook.actors.kev,r=grandparents.runtime.kev;
      Object.assign(a,{x:dir==='right'?x:x1,y,food:90,energy:85});
      const goal={x:dir==='right'?x1:x,y};
      Object.assign(r,{pose:'walk',dir,anim:0,retry:0,task:{kind:'visit',goal,elapsed:0}});
      kevQaFrames=[];return {x:a.x,goal};
     },
     result(){
      const a=grandBook.actors.kev,r=grandparents.runtime.kev;
      return {x:a.x,y:a.y,pose:r.pose,dir:r.dir,frames:kevQaFrames.slice(),dry:grandStand(a.x,a.y)};
     },
     defaultPoses(){
      const a=grandBook.actors.kev,art=grandArt.walk;const cases=[['kev','right','idle',0],['kev','down','walk',2],['kev','up','walk',1],['nanny','right','walk',3],['kev','right','rest',0]];
      return cases.every(([id,dir,pose,row])=>rebirthKevSideWalk(id,{dir,pose},a,art,row)===art);
     },
     classic(){const mode=rebirthWoodlandMode;rebirthWoodlandMode=false;try{return rebirthKevSideWalk('kev',{dir:'right',pose:'walk'},grandBook.actors.kev,grandArt.walk,0)===grandArt.walk;}finally{rebirthWoodlandMode=mode;}}
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&kevQA?.ready(),undefined,{timeout:65000});
  await page.evaluate(()=>kevQA.route());assert.ok(await page.evaluate(()=>kevQA.defaultPoses()&&kevQA.classic()));
  for(const dir of ['right','left']){
   const from=await page.evaluate(dir=>kevQA.start(dir),dir);
   await page.waitForFunction(k=>{const r=kevQA.result();return new Set(r.frames.map(f=>f[0])).size===4&&Math.abs(r.x-k)>85;},from.x,{timeout:13000});
   if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-'+dir+'.png')});
   await page.waitForFunction(p=>Math.abs(kevQA.result().x-p)<12,from.goal.x,{timeout:13000});
   const r=await page.evaluate(()=>kevQA.result());assert.ok(r.dry&&Math.abs(r.x-from.x)>230);
   assert.ok(r.frames.every(f=>f[1]===dir&&f[4]===(dir==='left')));
   console.log('PASS all four Kev frames during real '+dir+' walk',width,height,Math.round(Math.abs(r.x-from.x)));
  }
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
