'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9830/haigen.html');assert.equal(root.hostname,'127.0.0.1');
const hook=`
const kevLiveFrames=new Set(),kevMainDraw=ctx.drawImage;
ctx.drawImage=function(asset,x,...rest){
 if(asset===kevWhittleArt&&asset?.naturalWidth===1152)kevLiveFrames.add(x/192);
 return kevMainDraw.call(this,asset,x,...rest);
};
window.whittleQA={
 ready(){return grandArt.rest.naturalWidth===768&&!!grandparents.sites;},
 warm(){drawKevWhittle(document.createElement('canvas').getContext('2d'),176,0,false);},
 hasArt(){return kevWhittleArt?.complete&&kevWhittleArt.naturalWidth===1152;},
 frames(){return [...kevLiveFrames];},
 snapshot(){const a=grandBook.actors.kev,r=grandparents.runtime.kev;return {x:a.x,y:a.y,pose:r.pose,task:r.task?.kind,elapsed:r.task?.elapsed};},
 frame(){const a=grandBook.actors.kev;cam.x=a.x+77;cam.y=a.y-38;cameraDetached=true;cameraLastPanAt=performance.now();},
 gameplay(){
  const n=192,c=document.createElement('canvas');c.width=c.height=n;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(kevWhittleArt,0,0,n,n,0,0,n,n);
  const orig=g.getImageData(0,0,n,n).data,hashes=[],blade=[];
  let head=0,feet=0,outside=0,firstDiff=0;
  for(let f=0;f<6;f++){
   g.clearRect(0,0,n,n);g.drawImage(kevWhittleArt,f*n,0,n,n,0,0,n,n);
   const test=g.getImageData(0,0,n,n).data;let hash=0,ySum=0,xSum=0,count=0;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const q=(y*n+x)*4;hash=(Math.imul(hash,131)+test[q])|0;
    if(y>=65&&y<115&&x>=51&&x<113&&test[q+3]>120&&test[q]>=146&&
       Math.abs(test[q]-test[q+1])<12&&Math.abs(test[q+1]-test[q+2])<18){
     ySum+=y;xSum+=x;count++;
    }
    if(![0,1,2,3].some(j=>test[q+j]!==orig[q+j]))continue;
    if(!f)firstDiff++;if(y>=123)feet++;if(y<65)head++;if((x<32||x>156)&&Math.max(test[q+3],orig[q+3])>120)outside++;
   }
   hashes.push(hash);blade.push({x:xSum/count,y:ySum/count,count});
  }
  const timing=[100,234,363,460,605,755,900].map(kevWhittleFrameAt);
  const origins=[];
  const fill=g.fill,stroke=g.stroke,tt=g.translate;
  let particles=0;
  g.fill=function(){particles++;return fill.call(this);};g.stroke=function(){particles++;return stroke.call(this);};
  g.translate=function(x,y){origins.push([x,y]);return tt.call(this,x,y);};
  g.globalAlpha=.71;g.translate(4,9);const before=g.getTransform().toString();
  const cold=drawKevWhittle(g,176,489,true),disabled=particles;
  const idle=drawKevWhittle(g,176,351,false),noChips=particles;
  drawKevWhittle(g,176,418,false);const firstChips=particles,firstOrigin=origins.at(-1);
  origins.length=0;
  const cut=drawKevWhittle(g,176,610,false),active=particles-firstChips,travel=origins.slice(1);
  const tail=drawKevWhittle(g,176,961,false),ending=particles-firstChips;
  return {hashes,head,feet,outside,firstDiff,blade,timing,cold,idle,cut,tail,disabled,noChips,firstChips,firstOrigin,active,ending,travel,
   keep:before===g.getTransform().toString()&&g.globalAlpha===.71};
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
 await p.evaluate(()=>{whittleQA.frame();whittleQA.warm();});
 await p.waitForFunction(()=>whittleQA.hasArt(),undefined,{timeout:30000});
 const a=await p.evaluate(()=>whittleQA.gameplay());console.log(width,height,reduce,a);
 assert.ok(new Set(a.hashes).size===6&&a.head===0&&a.feet===0&&a.outside===0&&a.firstDiff===0);
 assert.ok(a.blade[1].y+15<a.blade[2].y&&a.blade[3].x+9<a.blade[2].x,
  'The raised blade meets the wood then moves left away from the holding hand');
 assert.ok(a.blade.slice(0,4).every(z=>z.count>20&&z.x<104),'Steel stays well left of the supporting fist');
 assert.deepEqual(a.timing,[0,1,2,3,4,5,0]);
 assert.deepEqual([a.cold,a.idle,a.cut,a.tail,a.disabled,a.noChips,a.firstChips,a.active,a.ending,a.keep],[true,true,true,true,0,0,3,15,15,true]);
 assert.ok(a.firstOrigin[0]>82&&a.firstOrigin[0]<92&&a.firstOrigin[1]>100&&a.firstOrigin[1]<110);
 assert.equal(a.travel.length,5);assert.ok(a.travel.every(([x])=>x<a.firstOrigin[0]-5));
 await p.waitForFunction(()=>{const k=whittleQA.snapshot();return k.pose==='carve'&&k.task==='carve'&&k.elapsed>1100;},undefined,{timeout:45000});
 if(reduce)assert.deepEqual(await p.evaluate(()=>whittleQA.frames()),[0]);
 else await p.waitForFunction(()=>whittleQA.frames().length===6,undefined,{timeout:30000});
 if(process.env.WHITTLE_OUT)await p.screenshot({path:process.env.WHITTLE_OUT+'/kev-'+width+(reduce?'-reduce':'')+'.png'});
 assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
