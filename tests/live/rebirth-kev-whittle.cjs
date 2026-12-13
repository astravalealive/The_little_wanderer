'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9830/haigen.html');assert.equal(root.hostname,'127.0.0.1');
const hook=`
window.whittleQA={
 ready(){return grandArt.rest.naturalWidth===768&&!!grandparents.sites;},
 snapshot(){const a=grandBook.actors.kev,r=grandparents.runtime.kev;return {x:a.x,y:a.y,pose:r.pose,task:r.task?.kind,elapsed:r.task?.elapsed};},
 frame(){const a=grandBook.actors.kev;cam.x=a.x+77;cam.y=a.y-38;cameraDetached=true;},
 gameplay(){
  const i=grandArt.rest,c=kevWhittleFrames(i);let changes=0,feet=0,head=0,outside=0;
  const check=document.createElement('canvas');check.width=192;check.height=192;
  const g=check.getContext('2d',{willReadFrequently:true});g.drawImage(i,192,0,192,192,0,0,192,192);
  const orig=g.getImageData(0,0,192,192).data,h=c.getContext('2d');
  const first=h.getImageData(0,0,192,192).data;
  let firstDiff=0;for(let i=0;i<first.length;i++)if(first[i]!==orig[i])firstDiff++;
  for(const f of [2,3,4,7,11]){
   const test=h.getImageData(f*192,0,192,192).data;
   for(let y=0;y<192;y++)for(let x=0;x<192;x++){
    const q=(y*192+x)*4;
    if(![0,1,2,3].some(a=>orig[q+a]!==test[q+a]))continue;
    changes++;if(y>=121)feet++;if(y<64)head++;if(y<64||y>109||x<64||x>134)outside++;
   }
  }
  let particles=0;
  const fill=g.fill,stroke=g.stroke;
  g.fill=function(){particles++;return fill.call(this);};g.stroke=function(){particles++;return stroke.call(this);};
  g.globalAlpha=.71;g.translate(4,9);const before=g.getTransform().toString();
  const cold=drawKevWhittle(g,i,176,332,true);const disabled=particles;
  const idle=drawKevWhittle(g,i,176,110,false);const noChips=particles;
  const cut=drawKevWhittle(g,i,176,332,false),active=particles;
  const tail=drawKevWhittle(g,i,176,746,false),ending=particles;
  return {changes,feet,head,outside,firstDiff,cold,idle,cut,tail,disabled,noChips,active,ending,keep:before===g.getTransform().toString()&&g.globalAlpha===.71};
 }
};`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height,reduce] of [[390,844,false],[1024,768,false],[390,844,true]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'});const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 await p.addInitScript(s=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s)),{worldLayout:3000,x:1600,y:2020,daytime:154*180+43,autonomy:false,campTier:2,campClearingDone:true,wood:12,food:4,health:95,energy:92,hunger:83,structures:[{kind:'campfire',x:1522,y:1833,lit:true,loaded:true,fuel:1200}],lastSavedAt:Date.now(),
 grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879},house:{x:852,y:2202,stage:3},garden:{paid:2,purse:0},actors:{kev:{x:1380,y:1879,food:83,energy:92},nanny:{x:1664,y:1879,food:80,energy:88}}}});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),key=' window.__v127Bridge={';assert.equal(s.split(key).length,2);await r.fulfill({response:a,body:s.replace(key,hook+key)});});
 await p.goto(root.href,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.whittleQA?.ready(),undefined,{timeout:65000});
 await p.evaluate(()=>whittleQA.frame());
 const a=await p.evaluate(()=>whittleQA.gameplay());console.log(width,height,reduce,a);
 assert.ok(a.changes>550&&a.head===0&&a.feet===0&&a.outside===0&&a.firstDiff===0);
 assert.deepEqual([a.cold,a.idle,a.cut,a.tail,a.disabled,a.noChips,a.active,a.ending,a.keep],[false,true,true,true,0,0,6,6,true]);
 await p.waitForFunction(()=>{const k=whittleQA.snapshot();return k.pose==='carve'&&k.task==='carve'&&k.elapsed>270&&k.elapsed%820<620;},undefined,{timeout:45000});
 if(process.env.WHITTLE_OUT)await p.screenshot({path:process.env.WHITTLE_OUT+'/kev-'+width+(reduce?'-reduce':'')+'.png'});
 assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
