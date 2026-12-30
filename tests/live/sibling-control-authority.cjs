'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const pad={id:'handoff test',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[pad];window.setHandoffPad=(x)=>pad.axes[0]=x;});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v*.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.equal(raw.split(mark).length,2);
 await r.fulfill({response,body:raw.replace(mark,`
 window.handoffQA={
   snapshot:()=>({selected:controlledSibling,haigenAuto:state.autonomy,keys:Object.keys(keys).filter(k=>keys[k]),joy:{...joy},padNeedsNeutral,pad:controllerMove(),haigen:[state.x,state.y],inca:[incaActor.x,incaActor.y]}),
   prep(){close();releaseMovement();state.daytime=40;state.resting=false;state.autonomy=false;idleTime=0;homeInside=false;cameraDetached=false;chartSurvey=false;const a=incaActor;a.ready=true;a.room=null;a.napping=false;a.nightRest=false;state.x=firstFire.x+65;state.y=firstFire.y+95;a.x=firstFire.x-65;a.y=firstFire.y+95;focusGameSiblingCamera(state);},
   motionPrep(who){
    pageSuspended=true;close();releaseMovement();state.daytime=40;state.resting=false;state.hunger=85;state.energy=85;state.health=100;idleTime=0;
    state.autonomy=who==='inca';autoPause=1000;controlledSibling=who;haigenKnock=null;
    let spot=null;
    for(let y=1050;y<2400&&!spot;y+=80)for(let x=1800;x<3250&&!spot;x+=80){
     if(campDistance(x,y)<450||dist({x,y},ruins)<220)continue;
     if(![[0,0],[8,0],[16,0],[0,4],[0,12],[-80,0],[-72,0],[-64,0]].every(([dx,dy])=>!blockedBySolid(x+dx,y+dy,true)&&familyWadeDepth(x+dx,y+dy)===0&&incaLand(x+dx,y+dy)&&!campDanger(x+dx,y+dy)))continue;
     spot={x,y};
    }
    if(!spot)throw Error('No dry movement fixture');
    Object.assign(state,spot);
    Object.assign(incaActor,{x:spot.x-80,y:spot.y,ready:true,room:null,napping:false,nightRest:false});
    if(who==='haigen')haigenKnock={dx:0,dy:1,remaining:8,started:performance.now()};
    sampleGamepad();return this.snapshot();
   },
   motionTick(who){update(40);if(who==='inca')tickInca(40);return {...this.snapshot(),recoil:!!haigenKnock};}
 };
 `+mark)});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.handoffQA,undefined,{timeout:65000});
 await p.evaluate(()=>handoffQA.prep());
 const snap=()=>p.evaluate(()=>handoffQA.snapshot());
 const h=p.getByRole('button',{name:'Control Haigen',exact:true}),i=p.getByRole('button',{name:'Control Inca',exact:true});
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(150);
 assert.ok((await snap()).keys.includes('ArrowRight'),'trusted key actually down');
 await i.tap();const a=await snap();
 assert.equal(a.selected,'inca');assert.ok(a.haigenAuto);
 assert.deepEqual(a.keys,[],'old selection must release held keys');
 await p.keyboard.up('ArrowRight');
 await p.waitForFunction(()=>!handoffQA.snapshot().padNeedsNeutral,null,{timeout:30000});
 await p.evaluate(()=>setHandoffPad(.9));await p.waitForFunction(()=>handoffQA.snapshot().pad.x>.8,null,{timeout:30000});
 assert.ok((await snap()).pad.x>.8,'pad actually held');
 await h.tap();const c=await snap();assert.equal(c.selected,'haigen');
 assert.equal(c.pad.x,0,'old selection must ignore held pad until neutral');
 await p.evaluate(()=>setHandoffPad(0));await p.waitForFunction(()=>!handoffQA.snapshot().padNeedsNeutral,null,{timeout:30000});
 await p.evaluate(()=>setHandoffPad(-.9));await p.waitForFunction(()=>handoffQA.snapshot().pad.x<-.8,null,{timeout:30000});
 assert.ok((await snap()).pad.x<-.8,'fresh input after neutral is accepted');
 await p.evaluate(()=>setHandoffPad(0));await p.waitForTimeout(100);
 const start=await p.evaluate(()=>handoffQA.motionPrep('haigen'));
 await p.keyboard.down('ArrowRight');assert.ok((await snap()).keys.includes('ArrowRight'));
 const recoil=await p.evaluate(()=>handoffQA.motionTick('haigen'));
 const expected=.38*(.45+.55*8/310)*8;
 assert.equal(recoil.recoil,false,'final recoil exhausted');
 assert.ok(Math.abs(recoil.haigen[0]-start.haigen[0])<.01,'manual cannot also move on the final recoil tick');
 assert.ok(Math.abs(recoil.haigen[1]-start.haigen[1]-expected)<.01,'actual recoil displacement retained');
 const manual=await p.evaluate(()=>handoffQA.motionTick('haigen'));
 assert.ok(Math.abs(manual.haigen[0]-recoil.haigen[0]-7.6)<.01,'fresh next tick manual movement is one step');
 assert.ok(Math.abs(manual.haigen[1]-recoil.haigen[1])<.01);
 await p.keyboard.up('ArrowRight');
 const is=await p.evaluate(()=>handoffQA.motionPrep('inca'));
 await p.keyboard.down('ArrowRight');
 const im=await p.evaluate(()=>handoffQA.motionTick('inca'));
 assert.ok(im.haigenAuto,'Inca input does not take over Haigen');
 assert.deepEqual(im.haigen,is.haigen,'Haigen in autonomous pause is not manually moved');
 assert.ok(Math.abs(im.inca[0]-is.inca[0]-7.6)<.01,'selected Inca moves once at manual pace');
 assert.ok(Math.abs(im.inca[1]-is.inca[1])<.01);
 await p.keyboard.up('ArrowRight');
 console.log('PASS exclusive actual movement authority',width,height,JSON.stringify({start,recoil,manual,is,im}));
 assert.deepEqual(errors,[]);
 console.log('PASS actual sibling portrait handoff',width,height,JSON.stringify({a,c}));
 await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
