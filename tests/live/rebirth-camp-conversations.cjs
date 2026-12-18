'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8968/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [w,h] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={';assert.equal(source.split(m).length,2);
   await r.fulfill({response,body:source.replace(m,`

 window.bubbleQA = (place)=>{
  state.campClearingDone=true;state.autonomy=false;state.resting=false;state.daytime=60;
  const {x,y}=firstFire,z=worldZoom();
  Object.assign(state,{x:x-400,y:y+240});siblingTalk=null;
  const fox=companions.find(c=>c.name==='Skölli');
  Object.assign(amyActor,{x,y,ready:true,room:null,resting:false});
  Object.assign(fox,{x:x+8,y});
  Object.assign(brianActor,{x:x+38,y:y+14,ready:true,inside:false,resting:false});
  for(const id of ['nanny','kev'])Object.assign(grandBook.actors[id],{x:x+490,y:y+350});
  incaActor.ready=false;nico.ready=false;grandBook.meal.phase='waiting';grandBook.meal.portions=0;
  Object.assign(cam,{x:x-(place[0]-W/2)/z,y:y-140-(place[1]+8-H/2)/z});
  campTalkScene=null;campTalkScan=0;campTalkAgain=0;campTalkSeen.clear();campTalkDay=-1;
  const chunks=[],words=[],base=ctx.roundRect,write=ctx.fillText;
  const raven=document.querySelector('#ravenPortraits').getBoundingClientRect();
  ctx.roundRect=function(x,y,w,h,...rest){chunks.push({x,y,w,h});return base.call(this,x,y,w,h,...rest)};
  ctx.fillText=function(s,...args){words.push(s);return write.call(this,s,...args)};
  try{
   const now=performance.now();
   drawCampResidentConversation(now);
   drawCampResidentConversation(now+1500);
   return {chunks,words,key:campTalkScene?.key,hud:[raven.left,raven.top,raven.right,raven.bottom]};
  }finally{ctx.roundRect=base;ctx.fillText=write;}
 };
    window.familyTalkQA={
     reset(){
      campTalkScene=null;campTalkSeen.clear();campTalkDay=-1;campTalkScan=0;campTalkAgain=0;
      state.daytime=81;state.campClearingDone=true;state.autonomy=false;state.resting=false;
      Object.assign(state,{x:firstFire.x+410,y:firstFire.y+125});
      amyActor.ready=false;brianActor.ready=false;incaActor.ready=false;nico.ready=false;
      const {x,y}=firstFire;
      Object.assign(grandBook.actors.nanny,{x:x-32,y:y+100});
      Object.assign(grandBook.actors.kev,{x:x+58,y:y+100});
      for(const id of ['nanny','kev'])grandparents.runtime[id].pose='idle';
      Object.assign(grandBook.meal,{slot:1,phase:'ready',portions:2,served:[]});
      cam.x=x;cam.y=y+16;
      siblingTalk=null;
     },
     sample(){
      this.reset();
      const now=performance.now();
      const fill=ctx.fillText,stroke=ctx.stroke;const words=[],panels=[];
      ctx.fillText=function(s,x,y){words.push({s,x,y});return fill.call(this,s,x,y);};
      ctx.stroke=function(...a){panels.push(this.fillStyle);return stroke.apply(this,a);};
      let count;
      try{
       drawCampResidentConversation(now);const q=campTalkScene?{...campTalkScene}:null;
       drawCampResidentConversation(now+1100);drawCampResidentConversation(now+4400);
       count=words.length;
       grandBook.actors.kev.x+=330;
       drawCampResidentConversation(now+4600);
       const afterLeave=!campTalkScene&&words.length===count;
       grandBook.actors.kev.x-=330;
       drawCampResidentConversation(now+35000);
       const notRepeated=!campTalkScene;
       this.reset();grandBook.meal.phase='waiting';grandBook.meal.portions=0;
       drawCampResidentConversation(now);const noMeal=!campTalkScene;
       const {x,y}=firstFire;
       const lamp={kind:'trailLantern',x:x+47,y:y-32,kevLitUntil:173,lit:true};
       state.structures.push(lamp);
       drawCampResidentConversation(now+1100);
       const lit=campTalkScene?{...campTalkScene}:null;
       drawCampResidentConversation(now+2200);drawCampResidentConversation(now+5500);drawCampResidentConversation(now+8800);
       lamp.damaged=true;campTalkSeen.clear();campTalkScene=null;
       campTalkScan=0;campTalkAgain=0;
       drawCampResidentConversation(now+12000);
       const dark=!campTalkScene;
       state.structures.pop();
       return {q,lit,afterLeave,notRepeated,noMeal,dark,words,panels,
        positions:{nanny:[grandBook.actors.nanny.x,grandBook.actors.nanny.y],kev:[grandBook.actors.kev.x,grandBook.actors.kev.y]},
        portions:grandBook.meal.portions};
      }finally{ctx.fillText=fill;ctx.stroke=stroke;this.reset();}
     },
     range(){
      this.reset();
      const {x,y}=firstFire;
      Object.assign(amyActor,{x,y:y+150,ready:true,room:null,resting:false});
      Object.assign(brianActor,{x:x+90,y:y+150,ready:true,inside:false,resting:false});
      Object.assign(incaActor,{x:x-66,y:y+98,ready:true,room:null,resting:false});
      Object.assign(state,{x:x+92,y:y+103});
      Object.assign(nico,{x:x+97,y:y+45,ready:true});state.metNico=true;
      const ids=campTalkRoster().map(a=>a.id);
      return ids;
     },
     preview(){this.reset();drawCampResidentConversation(performance.now());}
    };`+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.familyTalkQA,undefined,{timeout:60000});
  const result=await p.evaluate(()=>familyTalkQA.sample());
  console.log(w,result.words);
  assert.deepEqual(result.q.people,['nanny','kev']);
  assert.equal(result.q.key,'meal:1');
  assert.deepEqual(result.lit.people,['kev','nanny']);
  assert.equal(result.lit.key,'lamps');assert.ok(result.lit.turns.at(-1).thought);
  assert.ok(result.afterLeave&&result.notRepeated&&result.noMeal&&result.dark);
  assert.ok(result.words.some(x=>/Supper/.test(x.s))&&result.words.some(x=>/Thanks/.test(x.s)));
  assert.ok(result.words.every(v=>v.x>10&&v.x<w-10&&v.y>=50&&v.y<h-90));
  assert.ok(result.panels.some(x=>x.includes('0.84'))&&result.panels.some(x=>x.includes('0.8')));
  const clear=await p.evaluate(point=>bubbleQA(point),w===390?[265,163]:[868,170]);
  const [left,top,right,bottom]=clear.hud;
  assert.equal(clear.key,'skolli');
  assert.ok(clear.words.some(word=>word.startsWith('Amy:')),'a real camp line still draws');
  assert.equal(clear.chunks.length,1);
  assert.ok(clear.chunks.every(a=>a.x+a.w<=left||a.x>=right||a.y+a.h+7<=top||a.y>=bottom),
   'camp conversation body and pointer clear both Raven portraits');
  const ids=await p.evaluate(()=>familyTalkQA.range());
  assert.deepEqual([...ids].sort(),['amy','brian','haigen','inca','kev','nanny','niko']);
  if(process.env.CAMP_TALK_QA_OUT){
   await p.evaluate(()=>familyTalkQA.preview());
   await p.screenshot({path:process.env.CAMP_TALK_QA_OUT+'/camp-chat-'+w+'.png'});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS real camp speech and thought rendering, seven present friends, evidence gates, distance cancellation and no replay',w,h);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
