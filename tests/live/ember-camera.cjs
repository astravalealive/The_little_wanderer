'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const hook=`
 window.emberCameraQA={
  start(who,guest=false){
   if(emberRoom)emberLeave(emberInteriorAPI.gates[emberRoom.gate]);
   emberGateCooldown=0;
   controlledSibling=who;state.autonomy=false;
   if(who==='inca')Object.assign(incaActor,{ready:true,room:null});
   const ok=emberEnter(emberInteriorAPI.gates.great,guest,who);
   if(!ok)throw Error('Unable to enter test room');
   return this.read();
  },
  nearAnvil(){
   Object.assign(emberRoom,{x:638,y:328});
  },
  targetScreen(){
   const r=emberRoom,t=emberInteriorAPI.target(r.x,r.y),v=emberView(),rect=gameCanvas.getBoundingClientRect();
   return [rect.left+(v.x+t.x*v.z)*rect.width/W,rect.top+(v.y+t.y*v.z)*rect.height/H];
  },
  toast:()=>$('toast').textContent,
  read(){
   const r=emberRoom,v=emberView(),rect=gameCanvas.getBoundingClientRect();
   return {actor:[r.x,r.y],who:r.who,save:state.emberVisit&&[state.emberVisit.x,state.emberVisit.y],
    view:[v.x,v.y],panned:!!emberPan,canvas:[rect.left,rect.top,rect.width,rect.height]};
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,who] of [[390,844,'haigen'],[844,390,'inca']]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);await r.fulfill({response,body:s.replace(m,hook+m)});});
   const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(u.hostname,'127.0.0.1');
   await p.goto(u.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberCameraQA,null,{timeout:65000});
   const c=await p.context().newCDPSession(p);
   const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1}]});
   const read=()=>p.evaluate(()=>emberCameraQA.read());
   const initial=await p.evaluate(who=>emberCameraQA.start(who),who);
   assert.equal(initial.who,who);
   const [l,t,w,h]=initial.canvas;
   const x=l+w*.44,y=t+h*.44;
   assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'game');
   async function drag(sign=1){
    await touch('touchStart',x,y);await touch('touchMove',x-35,y+sign*35);await touch('touchMove',x-61,y+sign*68);await touch('touchEnd');
   }
   await drag();
   const panned=await read();
   assert.ok(Math.hypot(panned.view[0]-initial.view[0],panned.view[1]-initial.view[1])>24,'one-finger drag pans');
   assert.deepEqual(panned.actor,initial.actor);assert.deepEqual(panned.save,initial.save);
   await p.keyboard.down('ArrowUp');await p.waitForFunction(y=>emberCameraQA.read().actor[1]<y-8,initial.actor[1],{timeout:2500});await p.keyboard.up('ArrowUp');
   assert.equal((await read()).panned,false,'movement recentres');
   await p.evaluate(()=>emberCameraQA.nearAnvil());
   await drag(width>height?-1:1);
   const at=await p.evaluate(()=>emberCameraQA.targetScreen());
   assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,at),'game','inspect fixture clears HUD');
   await p.touchscreen.tap(...at);
   assert.match(await p.evaluate(()=>emberCameraQA.toast()),/Brokkr: The sluice/,'inspect uses panned projection');
   const guest=await p.evaluate(who=>emberCameraQA.start(who,true),who);
   await drag();
   assert.deepEqual((await read()).view,guest.view,'old guest drag rejection remains');
   assert.deepEqual(errors,[]);await p.close();
   console.log('Ember camera passed',width,height,who,panned.view);
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
