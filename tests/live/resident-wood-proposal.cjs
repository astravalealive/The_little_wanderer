'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {mkdir}=require('node:fs/promises');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8873/haigen.html');
assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/haigen.html');
const saveKey='wandererV127PreviewSave';
const capture=process.env.PROPOSAL_CAPTURE;
const fixture={worldLayout:3000,x:2310,y:1800,daytime:47,autonomy:false,campTier:2,campClearingDone:true,coopTier:1,woodStorageTier:0,woodStored:0,wood:21,stone:40,twigs:4,hunger:98,health:100,energy:99,food:15,egg:0,lastSavedAt:Date.now(),structures:[{kind:'campfire',x:1522,y:1833,lit:true,loaded:true,fuel:1200}]};
const hook=`
window.woodProposalQA={
 outcome(){return {record:state.residentWoodProposal,project:state.lifeProject?{...state.lifeProject}:null,
  wood:state.wood,stone:state.stone,tier:state.woodStorageTier,stored:state.woodStored,steps:state.autoSteps};},
 site(){
  const p=residentWoodPile(),r=[];
  for(const dx of [-86,0,86])for(const dy of [-60,-20,6])r.push([dx,dy,incaLand(woodPlot.x+dx,woodPlot.y+dy)]);
  return {p,plot:woodPlot,site:residentWoodSiteSafe(),r};
 },
 drawPile(which='pile'){
  const p=which==='shed'?woodPlot:residentWoodPile();
  state.autonomy=false;Object.assign(state,{x:p.x-(which==='shed'?0:48),y:p.y+27});focusGameSiblingCamera(state);
  cameraDetached=true;cam.x=p.x;cam.y=p.y;cameraLastPanAt=performance.now();draw();
  const b=gameCanvas.getBoundingClientRect();
  return {x:b.left+b.width/2,y:b.top+b.height/2};
 },
 batch(kind,approach=false){
  daynightFixture();
  const p=residentWoodPile();
  if(approach){const starts=[[p.x,p.y+133],[p.x+120,p.y+70],[p.x-100,p.y+45]];
   const r=starts.find(([x,y])=>incaLand(x,y)&&campDoorDryLine({x,y},p));
   if(!r)throw Error('Missing dry physical approach: '+JSON.stringify(this.site()));
   [state.x,state.y]=r;autoResetNav();}
  const initial={x:state.x,y:state.y};let walked=0,ticks=0;
  for(let i=0;i<240;i++){
   const at={x:state.x,y:state.y};
   const active=lifeProjectTick(50);
   ticks++;walked+=dist(at,state);
   if(!active||kind==='offer'&&state.residentWoodProposal==='offered'||
        kind==='stage'&&(state.lifeProject?.stage??9)>=1||state.woodStorageTier)break;
  }
  state.autonomy=false;const o=this.outcome();return {initial,now:{x:state.x,y:state.y},walked,ticks,...o};
 },
 stock(n){state.wood=n;},
 age(){time+=3600000;},
 writeDenied(flag){
  if(flag){window.actualSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='wandererV127PreviewSave')throw Error('test save failure');return window.actualSetItem.call(this,k,v);};}
  else{Storage.prototype.setItem=window.actualSetItem;}
 }
};
function daynightFixture(){controlledSibling='haigen';state.autonomy=true;state.playerInstruction=null;state.daytime=47;state.hunger=98;state.health=100;state.energy=99;}
`;
(async()=>{
 if(capture)await mkdir(capture,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.PROPOSAL_WIDTH||w===+process.env.PROPOSAL_WIDTH)){
  for(const mode of ['approve','decline'].filter(m=>!process.env.PROPOSAL_DECISION||m===process.env.PROPOSAL_DECISION)){
   const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(({key,fixture,origin})=>{
    if(location.origin===origin&&!sessionStorage.getItem('woodProposalFixture')){
     localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('woodProposalFixture','1');
    }
   },{origin:url.origin,key:saveKey,fixture});
   if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
   await p.route(/\/haigen-engine-v588\.js\?/,async r=>{
    const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
    assert.equal(body.split(mark).length,2);
    await r.fulfill({response,body:body.replace(mark,hook+mark)});
   });
   const ready=async()=>{
    try{await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.woodProposalQA,null,{timeout:65000});}
    catch(e){throw Error('Canonical boot did not complete: '+JSON.stringify({errors,readiness:await p.evaluate(()=>({world:!!window.__haigenWorldReady,ui:!!window.__v127UIReady,hook:!!window.woodProposalQA,notice:document.querySelector('#bootScreen')?.innerText}))}),{cause:e});}
   };
   const reload=async()=>{await p.reload({waitUntil:'domcontentloaded'});await ready();};
   const values=()=>p.evaluate(()=>woodProposalQA.outcome());
   const chosen=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
   const tap=async phase=>{const a=await p.evaluate(phase=>woodProposalQA.drawPile(phase),phase);await p.touchscreen.tap(a.x,a.y);};
   const note=p.getByRole('heading',{name:'Haigen’s wood shed proposal',exact:true});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   const site=await p.evaluate(()=>woodProposalQA.site());assert.equal(site.site,true,JSON.stringify(site));
   await p.evaluate(()=>woodProposalQA.stock(13));
   assert.equal((await p.evaluate(()=>woodProposalQA.batch('offer',true))).record,null,'No phantom plan without a working camp surplus');
   await p.evaluate(()=>woodProposalQA.stock(21));
   const offered=await p.evaluate(()=>woodProposalQA.batch('offer',true));
   assert.equal(offered.record,'offered',JSON.stringify(offered));assert.ok(offered.walked>55,'Haigen must physically reach the approved spot');
   assert.deepEqual([offered.wood,offered.stone,offered.tier,offered.project],[21,40,0,null]);
   await reload();
   assert.equal((await values()).record,'offered');
   if(capture){await p.evaluate(()=>woodProposalQA.drawPile());await p.screenshot({path:capture+'/'+width+'-supplies.png'});}
   await tap();await note.waitFor({timeout:6000});
   await p.waitForFunction(()=>document.querySelector('#modalBody img')?.naturalWidth>0);
   if(capture)await p.screenshot({path:capture+'/'+width+'-preview.png'});
   await p.evaluate(()=>woodProposalQA.age());
   assert.equal(await note.isVisible(),true);assert.equal((await values()).wood,21);
   await p.getByRole('button',{name:'Close preview'}).tap();
   assert.equal(await note.isVisible(),false);assert.equal((await values()).record,'offered');
   await tap();await note.waitFor();
   if(mode==='decline'){
    await p.getByRole('button',{name:'Decline',exact:true}).tap();await reload();
    const a=await values();assert.deepEqual([a.record,a.tier,a.wood,a.stone,a.project],['declined',0,21,40,null]);
    assert.equal((await p.evaluate(()=>woodProposalQA.batch('offer'))).record,'declined');
    await tap('shed');await p.getByRole('heading',{name:'Wood Storage',exact:true}).waitFor();
    await p.getByRole('button',{name:'Build wood shed · 7 wood, 3 stone'}).tap();
    assert.deepEqual([(await values()).tier,(await values()).wood,(await values()).stone],[1,14,37]); // still manually available
   }else{
    await p.evaluate(()=>woodProposalQA.stock(13));
    await p.getByRole('button',{name:'Approve build'}).tap();
    assert.ok((await p.getByRole('status').allTextContents()).some(s=>/Haigen needs/.test(s)));
    assert.deepEqual([(await values()).record,(await values()).wood],['offered',13]);
    await p.evaluate(()=>woodProposalQA.stock(21));
    await p.evaluate(()=>woodProposalQA.writeDenied(true));
    await p.getByRole('button',{name:'Approve build'}).tap();assert.ok((await p.getByRole('status').allTextContents()).some(s=>/No materials/.test(s)));
    assert.deepEqual([(await values()).record,(await values()).wood],['offered',21]);
    await p.evaluate(()=>{woodProposalQA.writeDenied(false);window.testStaleApprove=document.querySelector('#residentWoodApprove').onclick;});
    await p.getByRole('button',{name:'Approve build'}).tap();
    await p.evaluate(()=>window.testStaleApprove());
    let a=await chosen();assert.deepEqual([a.residentWoodProposal,a.wood,a.stone,a.woodStorageTier],['approved',14,37,0]);
    await tap('shed');assert.equal(await p.getByRole('button',{name:'Build wood shed · 7 wood, 3 stone'}).count(),0);
    await p.getByRole('button',{name:'Close panel'}).tap();
    const work=await p.evaluate(()=>woodProposalQA.batch('stage',true));
    assert.ok(work.walked>55&&work.ticks>=48,JSON.stringify(work));
    assert.deepEqual([work.project?.stage,work.wood,work.stone,work.tier],[1,14,37,0]);
    await reload();assert.equal((await values()).project.stage,1);
    const done=await p.evaluate(()=>woodProposalQA.batch('done'));
    assert.deepEqual([done.record,done.project,done.wood,done.stone,done.tier,done.stored],['built',null,14,37,1,0]);
    await reload();a=await chosen();assert.deepEqual([a.residentWoodProposal,a.wood,a.stone,a.woodStorageTier,a.woodStored],['built',14,37,1,0]);
    if(capture){await p.evaluate(()=>woodProposalQA.drawPile('shed'));await p.screenshot({path:capture+'/'+width+'-finished.png'});}
   }
   assert.deepEqual(errors,[]);console.log(width+'×'+height+' '+mode+' passed');await p.close();
  }
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
