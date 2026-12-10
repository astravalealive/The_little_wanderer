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
    let kevQaFrames=[],kevQaHooks=false,kevQaRoute;
    window.kevQA={
     ready(){return !!grandparents.sites&&!!grandArt.walk.naturalWidth&&!!grandArt.rest.naturalWidth;},
     route(){
      routes: for(let x=1290;x<=1870;x+=20)for(let y=1570;y<=1800;y+=22){
       if(!Array.from({length:24},(_,i)=>y+i*10).every(py=>grandStand(x,py)&&!campDanger(x,py)&&rebirthWoodlandWeight(x,py)>.4))continue;
       kevQaRoute={x,y,y1:y+230};break routes;
      }
      if(!kevQaRoute)throw Error('No safe southbound walk');
      const {x,y,y1}=kevQaRoute;
      Object.assign(state,{x:x-55,y:(y+y1)/2,autonomy:false,resting:false,daytime:52});focusGameSiblingCamera(state);
      if(!kevQaHooks){
       const old=ctx.drawImage;
       ctx.drawImage=function(img,...args){
        if(img===rebirthKevFrontArt&&img?.naturalWidth){
         const r=grandparents.runtime.kev,a=grandBook.actors.kev;
         kevQaFrames.push([args[0]/192,r.dir,a.x,a.y,ctx.getTransform().a<0,args[1],args[6],args[7],args[5]]);
        }
        return old.call(this,img,...args);
       };
       kevQaHooks=true;
      }
      return kevQaRoute;
     },
     start(){
      const {x,y,y1}=kevQaRoute,a=grandBook.actors.kev,r=grandparents.runtime.kev;
      Object.assign(a,{x,y,food:90,energy:85});
      const goal={x,y:y1};
      Object.assign(r,{pose:'walk',dir:'down',anim:0,retry:0,task:{kind:'visit',goal,elapsed:0}});
      kevQaFrames=[];return {y:a.y,goal};
     },
     result(){
      const a=grandBook.actors.kev,r=grandparents.runtime.kev;
      return {x:a.x,y:a.y,pose:r.pose,dir:r.dir,frames:kevQaFrames.slice(),dry:grandStand(a.x,a.y)};
     },
     defaultPoses(){
      const a=grandBook.actors.kev,art=grandArt.walk;const cases=[['kev','down','idle',2],['kev','right','walk',0],['kev','up','walk',1],['nanny','down','walk',5],['kev','down','rest',0]];
      return cases.every(([id,dir,pose,row])=>rebirthKevFrontWalk(id,{dir,pose},a,art,row)===art);
     },
     classic(){const mode=rebirthWoodlandMode;rebirthWoodlandMode=false;try{return rebirthKevFrontWalk('kev',{dir:'down',pose:'walk'},grandBook.actors.kev,grandArt.walk,2)===grandArt.walk;}finally{rebirthWoodlandMode=mode;}}
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&kevQA?.ready(),undefined,{timeout:65000});
  await page.evaluate(()=>kevQA.route());assert.ok(await page.evaluate(()=>kevQA.defaultPoses()&&kevQA.classic()));
  const from=await page.evaluate(()=>kevQA.start());
  await page.waitForFunction(y=>{const r=kevQA.result();return new Set(r.frames.map(f=>f[0])).size===4&&r.y-y>85;},from.y,{timeout:13000});
  if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-front.png')});
  await page.waitForFunction(p=>Math.abs(kevQA.result().y-p)<12,from.goal.y,{timeout:13000});
  const r=await page.evaluate(()=>kevQA.result());
  assert.ok(r.dry&&r.y-from.y>210&&Math.abs(r.x-from.goal.x)<1);
  assert.ok(r.frames.every(f=>f[1]==='down'&&!f[4]&&f[5]===0&&f[6]===176&&f[7]===176&&Math.abs(f[8]+176*184/192)<.001));
  console.log('PASS all four Kev front frames during southbound walk',width,height,Math.round(r.y-from.y));
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
