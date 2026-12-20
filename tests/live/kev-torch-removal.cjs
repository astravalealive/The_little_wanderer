'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8989/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response,body:s.replace(marker,`
    window.kevRemoveQA={
     choose(who){
      pageSuspended=true;controlledSibling=who;state.autonomy=false;state.daytime=20;state.campClearingDone=true;
      state.wood=30;state.stone=30;state.twigs=20;state.structures=state.structures.filter(p=>p.kind!=='trailLantern');
      delete state.kevRetiredTorchSites;
      for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;
      const a=grandBook.actors.kev,site=kevRouteSites[0];
      Object.assign(a,{x:site.x+115,y:site.y+30});
      const task=kevRouteBuild(a,(kind,p)=>p.id===site.id?{kind,p,key:'placeRoute:'+p.id}:null);
      if(!task)throw Error('No approved dry roadside post for fixture');
      Object.assign(a,task.p);
      if(!kevDoGroundJob(a,task,time))throw Error('Real placement did not debit and finish');
      const post=state.structures.find(p=>p.id===site.id);
      state.daytime=100;
      this.at=post;
      if(!kevDoGroundJob(a,{kind:'light',p:post,key:'light:'+post.id},time))throw Error('Could not light installed torch');
      const other={x:post.x+160,y:post.y+88,lit:true,kind:'trailLantern',id:'fixture-player-lantern'};
      state.structures.push(other);
      const actor=nikoActor(who);Object.assign(actor,{x:post.x,y:post.y+94,ready:true,room:null});cameraDetached=false;
      setCameraZoom(1);look.x=look.y=0;cam.x=(other.x+post.x)*.5;cam.y=post.y-38;draw();save();
      return {key:site.id,pos:this.point(post),other:this.point(other),...this.counts()};
     },
     point(post){
      const z=worldZoom(),r=gameCanvas.getBoundingClientRect();
      return {x:r.left+(W*.5+(post.x-cam.x)*z)*r.width/W,y:r.top+(H*.5+(post.y-60-cam.y)*z)*r.height/H};
     },
     counts(){
      const lights=state.structures.filter(p=>p.kind==='trailLantern'),wanted=lights.find(p=>p.id==='kev-route-north');
      return {ids:lights.map(p=>p.id),burning:!!wanted&&torchPostBurning(wanted),kept:!!lights.find(p=>p.id==='fixture-player-lantern'),
       resources:[state.wood,state.stone,state.twigs],retired:state.kevRetiredTorchSites??[],error:document.querySelector('#worldError')?.textContent||''};
     },
     future(){
      pageSuspended=true;
      state.daytime=20;
      const site=kevRouteSites[0],kept=state.structures.find(p=>p.id==='fixture-player-lantern');
      const a=grandBook.actors.kev;Object.assign(a,this.at||{x:site.x+56,y:site.y});
      const stale=kevDoGroundJob(a,{kind:'placeRoute',p:{x:a.x,y:a.y,id:site.id},key:'old-placement'},time);
      const took=kevRouteBuild(a,(kind,p)=>p.id===site.id?{kind,p,key:'placeRoute:'+p.id}:null);
      return {stale,newAtRetired:took,remaining:!!kept,...this.counts()};
     }
    };
   `+marker)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.kevRemoveQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const v=await p.evaluate(name=>kevRemoveQA.choose(name),who);
  assert.deepEqual(v.resources,[29,28,19]);assert.equal(v.burning,true);
  assert.ok(v.kept&&v.ids.includes(v.key));
  const remove=p.getByRole('button',{name:'Remove',exact:true});
  await p.touchscreen.tap(v.other.x,v.other.y);assert.equal(await remove.isVisible(),false,'player light is not a Kev post');
  await p.touchscreen.tap(v.pos.x,v.pos.y);await remove.waitFor({state:'visible'});
  assert.equal((await p.evaluate(()=>kevRemoveQA.counts())).burning,true,'selecting the post does not remove it');
  assert.equal(await p.locator('#overlay').evaluate(el=>el.classList.contains('open')),false,'no confirmation or overlay');
  const appearance=await remove.evaluate(el=>{
   const r=el.getBoundingClientRect(),style=getComputedStyle(el);
   return {width:r.width,height:r.height,x:r.x,y:r.y,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el,bg:style.backgroundColor};
  });
  assert.ok(appearance.hit&&appearance.width>=44&&appearance.height>=44&&appearance.x>=0&&appearance.x+appearance.width<=width&&appearance.y>=0&&appearance.y+appearance.height<=height);
  assert.match(appearance.bg,/^rgba\(.*0\.[1-9]\d*\)$/,'translucent background');
  if(process.env.QA_OUTPUT)await p.screenshot({path:process.env.QA_OUTPUT+'/remove-'+width+'.png'});
  await p.touchscreen.tap(v.other.x,v.other.y);
  assert.equal(await remove.isVisible(),false,'outside tap clears selection');
  assert.equal((await p.evaluate(()=>kevRemoveQA.counts())).burning,true);
  await p.touchscreen.tap(v.pos.x,v.pos.y);await remove.waitFor({state:'visible'});
  await p.keyboard.press('Escape');assert.equal(await remove.isVisible(),false);
  await p.touchscreen.tap(v.pos.x,v.pos.y);await remove.waitFor({state:'visible'});await remove.tap();
  assert.equal(await remove.isVisible(),false,'one button tap removes without another prompt');
  const after=await p.evaluate(()=>kevRemoveQA.counts());
  assert.deepEqual(after.ids,['fixture-player-lantern']);assert.equal(after.burning,false);
  assert.deepEqual(after.retired,[v.key]);assert.deepEqual(after.resources,v.resources);
  const ignored=await p.evaluate(()=>kevRemoveQA.future());
  assert.equal(ignored.stale,'');assert.equal(ignored.newAtRetired,null);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const saved=await p.evaluate(()=>kevRemoveQA.future());
  assert.equal(saved.remaining,true);assert.equal(saved.stale,'');assert.equal(saved.newAtRetired,null);
  assert.deepEqual(saved.retired,[v.key]);assert.deepEqual(saved.resources,v.resources);
  assert.deepEqual(errors,[]);
  console.log('PASS genuine Kev placement and light, isolated tap, translucent Remove, outside/Escape dismissal, unchanged stock, retired site after reload',width,height,who);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
