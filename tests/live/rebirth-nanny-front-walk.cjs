'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8925/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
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
    let nannyQaFrames=[],nannyQaHooks=false,nannyQaRoute;
    window.nannyQA={
     ready(){return !!grandparents.sites&&!!grandArt.walk.naturalWidth&&!!grandArt.rest.naturalWidth;},
     route(){
      routes: for(let x=1290;x<=1870;x+=20)for(let y=1570;y<=1800;y+=22){
       if(!Array.from({length:24},(_,i)=>y+i*10).every(py=>grandStand(x,py)&&!campDanger(x,py)&&rebirthWoodlandWeight(x,py)>.4))continue;
       nannyQaRoute={x,y,y1:y+230};break routes;
      }
      if(!nannyQaRoute)throw Error('No safe southbound walk');
      const {x,y,y1}=nannyQaRoute;
      Object.assign(state,{x:x-55,y:(y+y1)/2,autonomy:false,resting:false,daytime:52});focusGameSiblingCamera(state);
      if(!nannyQaHooks){
       const old=ctx.drawImage;
       ctx.drawImage=function(img,...args){
        if(img===nannyNordicWalkArt&&img?.naturalWidth){
         const r=grandparents.runtime.nanny,a=grandBook.actors.nanny;
         nannyQaFrames.push([args[0]/192,r.dir,a.x,a.y,ctx.getTransform().a<0,args[1],args[6],args[7],args[5]]);
        }
        return old.call(this,img,...args);
       };
       nannyQaHooks=true;
      }
      return nannyQaRoute;
     },
     start(dir='down'){
      const {x,y:bottom,y1:top}=nannyQaRoute,y=dir==='up'?top:bottom,y1=dir==='up'?bottom:top,a=grandBook.actors.nanny,r=grandparents.runtime.nanny;
      Object.assign(a,{x,y,food:90,energy:85});
      const goal={x,y:y1};
      Object.assign(r,{pose:'walk',dir,anim:0,retry:0,task:{kind:'visit',goal,elapsed:0}});
      nannyQaFrames=[];return {y:a.y,goal};
     },
     result(){
      const a=grandBook.actors.nanny,r=grandparents.runtime.nanny;
      return {x:a.x,y:a.y,pose:r.pose,dir:r.dir,frames:nannyQaFrames.slice(),dry:grandStand(a.x,a.y)};
     },
     defaultPoses(){
      const a=grandBook.actors.nanny,art=grandArt.walk;const cases=[['nanny','down','idle',5],['nanny','right','walk',3],['nanny','up','walk',4],['kev','down','walk',2],['nanny','down','rest',1],['nanny','down','sit',1]];
      return cases.every(([id,dir,pose,row])=>rebirthNannyFrontWalk(id,{dir,pose},a,art,row)===art);
     },
     classic(){const mode=rebirthWoodlandMode;rebirthWoodlandMode=false;try{return rebirthNannyFrontWalk('nanny',{dir:'down',pose:'walk'},grandBook.actors.nanny,grandArt.walk,5)===grandArt.walk;}finally{rebirthWoodlandMode=mode;}}
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&nannyQA?.ready(),undefined,{timeout:65000});
  await page.evaluate(()=>nannyQA.route());assert.ok(await page.evaluate(()=>nannyQA.defaultPoses()&&nannyQA.classic()));
  for(const dir of ['down','up']){
  const from=await page.evaluate(d=>nannyQA.start(d),dir);
  await page.waitForFunction(y=>{const r=nannyQA.result();return new Set(r.frames.map(f=>f[0])).size===4&&Math.abs(r.y-y)>85;},from.y,{timeout:13000});
  if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-'+dir+'.png')});
  await page.waitForFunction(p=>Math.abs(nannyQA.result().y-p)<12,from.goal.y,{timeout:13000});
  const r=await page.evaluate(()=>nannyQA.result());
  assert.ok(r.dry&&Math.abs(r.y-from.y)>210&&Math.abs(r.x-from.goal.x)<1);
  assert.ok(r.frames.every(f=>f[1]===dir&&!f[4]&&f[5]===(dir==='down'?0:384)&&f[6]===166&&f[7]===166&&Math.abs(f[8]+166*184/192)<.001));
  console.log('PASS all four Nordic Nanny frames during '+dir+' walk',width,height,Math.round(r.y-from.y));
  }
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
