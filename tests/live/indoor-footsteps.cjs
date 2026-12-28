'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8847/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=user-gesture-required'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.ROOM_WIDTH||w===+process.env.ROOM_WIDTH)){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 // Observe actual buffer starts, not a success value which also covers voice suppression.
 await p.addInitScript(()=>{window.footEvidence=[];window.footKind=null;const native=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){const result=native.apply(this,a);if(window.footKind){const pcm=this.buffer?.getChannelData(0);let peak=0;for(const v of pcm||[])peak=Math.max(peak,Math.abs(v));window.footEvidence.push({kind:window.footKind,peak,length:pcm?.length||0});}return result;};});
 await p.route('**/world-effects.js?*',async r=>{const rs=await r.fetch(),raw=await rs.text();await r.fulfill({response:rs,body:raw+`\n{const api=window.HaigenWorldEffects;window.HaigenWorldEffects={...api,create(){const fx=api.create();return {...fx,play(c,m,k,l){window.footKind=k;try{return fx.play(c,m,k,l)}finally{window.footKind=null}}}}};}`});});
 await p.route('**/haigen-engine-v588.js?*',async r=>{const rs=await r.fetch(),raw=process.env.ROOM_BASE_ENGINE?fs.readFileSync(process.env.ROOM_BASE_ENGINE,'utf8'):await rs.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));await r.fulfill({response:rs,body:raw.replace(mark,`
 window.roomSoundQA={
 setup(who){if(campDoorRoom)finishCampDoor();if(incaVisit)finishIncaVisit();homeInside=false;visitorRoom=null;campDoorWalk=null;campDoorReadyAt=0;state.campTier=2;housePreviewTier=0;state.daytime=48;state.autonomy=false;state.resting=false;controlledSibling=who;
 const door=campDoorAdapters().find(d=>d.id==='home'),foot=campDoorFoot(door);if(!foot)throw Error('No dry doorstep');
 const actor=who==='inca'?incaActor:state;Object.assign(actor,foot,{ready:true,room:null,napping:false});if(who==='inca'){incaMind().position={...foot,room:null};incaMindRestored=true;}
 if(!beginCampDoor(door,who,foot))throw Error('Physical entry failed');campActionAudio.reset();window.footEvidence=[];return this.read();},
 read(){return {room:campDoorRoom&&{kind:campDoorRoom.kind,who:campDoorRoom.who,x:campDoorRoom.x,y:campDoorRoom.y,preview:!!campDoorRoom.preview},mode:soundMode,context:soundCtx?.state,steps:window.footEvidence.filter(x=>x.kind==='plank'),other:window.footEvidence.filter(x=>['grass','trail','stone','mud','leaf','snow','shallow','sand'].includes(x.kind))};},
 preview(){campDoorRoom.preview=true;campActionAudio.reset();window.footEvidence=[];},
 actual(){campDoorRoom.preview=false;campActionAudio.reset();window.footEvidence=[];}
 };
 `+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.roomSoundQA,null,{timeout:75000});
 await p.locator('#v127Gear').tap();const sound=p.locator('#v127Sound');assert.equal(await sound.textContent(),'Sound: off');await sound.tap();await p.waitForFunction(()=>roomSoundQA.read().context==='running'&&roomSoundQA.read().mode===1);await p.locator('#v127CloseSettings').tap();
 const read=()=>p.evaluate(()=>roomSoundQA.read()),count=async()=> (await read()).steps.length;
 async function walk(dir,ms){await p.keyboard.down(dir);await p.waitForTimeout(ms);await p.keyboard.up(dir);await p.waitForTimeout(250);}
 for(const who of ['haigen','inca']){
 const start=await p.evaluate(w=>roomSoundQA.setup(w),who);assert.equal(start.room.who,who);await walk('ArrowUp',650);const moved=await read();assert.ok(start.room.y-moved.room.y>.07,JSON.stringify({start,moved}));
 if(process.env.EXPECT_SILENT){assert.equal(moved.steps.length,0,JSON.stringify(moved));}else{assert.ok(moved.steps.length>=2,JSON.stringify(moved));assert.ok(moved.steps.every(s=>s.peak>.007&&s.peak<.821&&s.length>1000));}
 assert.deepEqual(moved.other,[]);const still=moved.steps.length;await p.waitForTimeout(450);assert.equal(await count(),still,'idle physical room silent');
 // Move into a wall, then hold into the blocked surface. Collision, not input, controls sound.
 await walk('ArrowLeft',900);const wall=await read();await walk('ArrowLeft',450);const blocked=await read();assert.equal(wall.room.x,blocked.room.x,'actual wall reached');assert.equal(wall.steps.length,blocked.steps.length,'no footfall into blocked wall');
 await p.evaluate(()=>roomSoundQA.preview());const pre=await read();await walk('ArrowRight',330);const after=await read();assert.ok(after.room.x>pre.room.x+.03);assert.equal(after.steps.length,0,'survey/preview movement remains silent');
 await p.evaluate(()=>roomSoundQA.actual());console.log(JSON.stringify({width,height,who,actualMove:start.room.y-moved.room.y,actualStarts:moved.steps,blockedX:blocked.room.x,previewMove:after.room.x-pre.room.x,baseline:!!process.env.EXPECT_SILENT}));
 }
 await p.locator('#v127Gear').tap();await sound.tap();await sound.tap();await p.waitForFunction(()=>roomSoundQA.read().mode===0&&roomSoundQA.read().context!=='running');await p.locator('#v127CloseSettings').tap();await p.evaluate(()=>roomSoundQA.setup('haigen'));const mutedStart=await read();await walk('ArrowUp',550);const muted=await read();assert.ok(mutedStart.room.y-muted.room.y>.06);assert.equal(muted.steps.length,0);assert.deepEqual(errors,[]);console.log(width+'x'+height+' muted real room controls pass');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
