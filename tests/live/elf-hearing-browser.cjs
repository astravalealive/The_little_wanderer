'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
   await r.fulfill({response:a,body:s.replace(k,`
    const savedNoise=residentBook.actors['elf-male'].memory.filter(m=>m.tag==='heardNoise');
    window.hearingQA={
     saved:()=>({memory:savedNoise,events:residentSenses.size()}),
     persist:()=>writeGameSave(true),
     init(){
      pageSuspended=true;state.daytime=434*180+22;state.autonomy=false;state.weather.rain=0;
      const e=elfResidents[0],m=residentBook.actors['elf-'+e.name],home=abandonedTrollStump;
      const pool=objects.filter(o=>o.type==='rock'&&!state.removed.includes(o.id)&&dist(o,home)<700&&!campDanger(o.x,o.y));
      for(const rock of pool)for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100],[70,70],[-70,-70]]){
       const at={x:rock.x+dx,y:rock.y+dy};
       if(!autoStand(at.x,at.y)||campDanger(at.x,at.y)||[.2,.4,.6,.8].some(f=>blockedBySolid(at.x+(rock.x-at.x)*f,at.y+(rock.y-at.y)*f)))continue;
       const player=[{x:rock.x+36,y:rock.y},{x:rock.x-36,y:rock.y},{x:rock.x,y:rock.y+36},{x:rock.x,y:rock.y-36}].find(q=>autoStand(q.x,q.y));
       if(!player)continue;
       Object.assign(e,at,{room:'woods',activity:'heading out',goal:null,route:null,wait:0,chatFor:0,clueMiss:2,worked:0,checked:[],lastHeard:null,heardAfter:0,nextHearing:0,soundRetry:0});
       Object.assign(m.needs,{knowledge:15,food:90,energy:90,health:98});
       Object.assign(state,player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);
       delete state.boulderHits[rock.id];soundMode=0;
       this.rock=rock;this.e=e;this.m=m;
       return {ok:true,distance:dist(e,rock),dry:autoStand(e.x,e.y),feeling:residentAI.feeling(residentBook,'elf-male',{now:state.residentClock,location:e})};
      }return {ok:false};
     },
     impact(){
      const {e,m,rock}=this,before=state.boulderHits[rock.id]||0;
      const hit=breakBoulder(rock,'haigen'),after=state.boulderHits[rock.id]||0;
      const direct=elfHear(e,0)[0],far=residentSenses.hear({listener:'elf-finder',space:'midgard',x:rock.x+800,y:rock.y,now:state.residentClock});
      const otherRealm=residentSenses.hear({listener:'elf-finder',space:'alfheim',x:e.x,y:e.y,now:state.residentClock});
      let goal=null,walk=0,done=false,dry=true;
      for(let i=0;i<700;i++){
       const prev={x:e.x,y:e.y};time+=50;state.residentClock+=50;updatePeacefulElves(50);walk+=dist(prev,e);
       dry&&=e.room==='woods'&&autoStand(e.x,e.y);
       if(e.goal?.sound)goal={x:e.goal.x,y:e.goal.y};
       if(m.memory.some(m=>m.tag==='dryPath'&&m.location&&goal&&dist(m.location,goal)<3)){done=true;break;}
      }
      return {hit,before,after,soundMode,direct:direct&&{kind:direct.kind,actor:direct.actor,point:direct.investigate},far:far.length,otherRealm:otherRealm.length,goal,walk,done,dry,
       heard:m.memory.filter(q=>q.tag==='heardNoise'),verified:m.memory.filter(q=>q.tag==='dryPath'),oneHitOnly:state.boulderHits[rock.id]===after,rock:{x:rock.x,y:rock.y}};
     }
    };
   `+k)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.hearingQA,null,{timeout:65000});
  const init=await p.evaluate(()=>hearingQA.init());assert.ok(init.ok&&init.dry&&init.feeling==='Curious');
  const r=await p.evaluate(()=>hearingQA.impact());
  assert.ok(r.hit&&r.before===0&&r.after===1&&r.soundMode===0&&r.oneHitOnly,JSON.stringify(r));
  assert.equal(r.direct.kind,'mining');assert.equal(r.direct.actor,undefined);assert.equal(r.far,0);assert.equal(r.otherRealm,0);
  assert.ok(r.goal&&r.walk>10&&r.dry&&r.done&&r.heard.length===1&&r.verified.length>=1,JSON.stringify(r));
  assert.ok(r.heard.every(h=>h.author==='elf-male'&&h.via==='firsthand'));
  assert.ok(await p.evaluate(()=>hearingQA.persist()));
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.hearingQA,null,{timeout:65000});
  const saved=await p.evaluate(()=>hearingQA.saved());
  assert.deepEqual(saved.memory,r.heard);assert.equal(saved.events,0,'old sound does not replay after reload');
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'actual muted pickaxe impact, approximate sound, bounded local investigation, no phantom source or extra strikes',JSON.stringify(r));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
