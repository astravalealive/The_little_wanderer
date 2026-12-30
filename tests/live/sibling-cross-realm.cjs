'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const contextHandoff=process.argv.includes('--context-handoff');const xy=a=>[a.x,a.y];
const moved=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [who,kind,width,height] of [['inca','vale',390,844],['haigen','alfheim',1024,768],['haigen','vale',844,390],['inca','alfheim',390,844]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),m=' window.__v127Bridge={';assert.equal(body.split(m).length,2);
   await r.fulfill({response,body:body.replace(m,`
    const xy=a=>({x:a.x,y:a.y}),realBackground=backgroundPortal;
    // Freeze only the automatic browser-frame tick for exact reload observations.
    // exercise() drives the unmodified simulation with bounded 50ms steps.
    backgroundPortal=()=>{};
    window.portalQA={
     setup(who,kind){
      controlledSibling=who;state.autonomy=false;state.resting=false;state.daytime=30;
      const other=who==='inca'?'haigen':'inca',a=nikoActor(who),o=nikoActor(other);
      const foot=[...Array(8)].map((_,n)=>({x:cottage.x+80+12*n,y:cottage.y+190})).find(x=>nikoLand(x)&&!campDanger(x.x,x.y));if(!foot)throw Error('No Midgard fixture');
      Object.assign(o,foot,{ready:true,room:null,napping:false,nightRest:false});if(other==='inca'){incaMind().position={...foot,room:null};incaMindRestored=true;}
      const g=kind==='alfheim'?ELF_BRANCH_GATE:[...Array(11)].flatMap((_,j)=>[...Array(11)].map((_,i)=>({x:2420+i*46,y:2070+j*46}))).find(x=>nikoClearPad(x)&&!campDanger(x.x,x.y));
      if(!g)throw Error('No valid portal pad');
      const approach=[[0,41],[41,0],[-41,0],[0,-41]].map(([dx,dy])=>({x:g.x+dx,y:g.y+dy})).find(x=>nikoLand(x)&&nikoGateUsable(x));if(!approach)throw Error('No prompt-ring feet');
      Object.assign(a,approach,{ready:true,room:null,napping:false,nightRest:false});
      const entry=nikoReturnSpot({x:g.x,y:g.y+34});if(!entry)throw Error('No valid portal landing');
      nikoOrder={phase:'cast',realm:kind,who,age:800,gate:g,entry};
      Object.assign(nico,{x:g.x,y:g.y,ready:true});tickNikoOrder(0);
      const opened=!!nikoExteriorGate();
      return {opened,other:xy(o),gate:g};
     },
     snap(){return {kind:nikoVisit?'vale':alfheimVisit?'alfheim':'midgard',who:controlledSibling,
      here:(nikoVisit||alfheimVisit)?xy(nikoVisit||alfheimVisit):null, a:xy(state),i:xy(incaActor),anchor:awayPortal?.visit.entry,
      toast:$('toast')?.textContent,readyInca:incaActor.ready,away:awayPortal?{...xy(awayPortal.visit),who:awayPortal.visit.who,elapsed:awayPortal.visit.awayTime||0}:null,
      dry:nikoLand(nikoActor()),hasStump:!!alfheimStumpVisit,error:$('worldError').textContent,cam:{x:cam.x,y:cam.y},detached:cameraDetached,held:Object.keys(keys).filter(k=>keys[k]),padNeedsNeutral,pressed:{haigen:document.querySelector('[aria-label=\"Control Haigen\"]')?.getAttribute('aria-pressed'),inca:document.querySelector('[aria-label=\"Control Inca\"]')?.getAttribute('aria-pressed')}};},
     sync(){if(!writeGameSave(true))throw Error(window.__haigenLastSaveError);},
     exercise(){let n=0,m=0,dry=true,max=0;for(;n<1200&&awayPortal;n++){
      const {kind,visit:v}=awayPortal,at=xy(v);time+=50;realBackground(50);
      const d=dist(at,v);if(d>0){m++;max=Math.max(max,d);dry=dry&&(kind==='vale'?nikoValeGround(v.x,v.y):alfheimAPI.walkable(v.x,v.y));}
     }return {n,m,dry,max,result:this.snap()};}
    }; `+m)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.portalQA,null,{timeout:60000});
  const snap=()=>p.evaluate(()=>portalQA.snap());
  const select=w=>p.getByRole('button',{name:w==='inca'?'Control Inca':'Control Haigen',exact:true}).tap();
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const other=who==='inca'?'haigen':'inca',setup=await p.evaluate(([w,k])=>portalQA.setup(w,k),[who,kind]);assert.ok(setup.opened,JSON.stringify(setup));
  await p.getByRole('button',{name:kind==='vale'?'Enter Mothlight Vale':'Enter Álfheim',exact:true}).tap({timeout:12000});
  await p.waitForFunction(k=>portalQA.snap().kind===k,kind);
  const before=await snap();
  await select(other);const switched=await snap();assert.equal(switched.kind,'midgard');assert.equal(switched.who,other);assert.equal(switched.away.who,who);assert.deepEqual(switched.held,[]);assert.equal(switched.detached,false);assert.ok(moved(switched.cam,switched[other==='inca'?'i':'a'])<180,'actual Midgard camera follows selected sibling');console.log('ACTUAL realm boundary handoff',kind,who,width,height,JSON.stringify({before,switched}));
  assert.ok(moved(switched.away,before.here)<8);assert.ok(moved(switched[other==='inca'?'i':'a'],before[other==='inca'?'i':'a'])<15,JSON.stringify({before,switched}));
  await p.evaluate(()=>portalQA.sync());await p.reload({waitUntil:'domcontentloaded'});await ready();
  const reloaded=await snap();assert.equal(reloaded.who,other);assert.equal(reloaded.away.who,who);assert.ok(moved(reloaded.away,switched.away)<12);
  await select(who);const revisit=await snap();assert.equal(revisit.kind,kind,JSON.stringify(revisit));assert.equal(revisit.who,who);assert.ok(moved(revisit.here,reloaded.away)<12);assert.deepEqual(revisit.held,[]);assert.equal(revisit.detached,false);assert.equal(revisit.pressed[who],'true');
  let left;if(contextHandoff){await p.keyboard.down('w');const held=await snap();assert.ok(held.held.includes('w'),'actual keyboard was held');
  const button=p.getByRole('button',{name:other==='inca'?'Control Inca':'Control Haigen',exact:true}),r=await button.boundingBox();assert.ok(r);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);left=await snap();await p.keyboard.up('w');assert.deepEqual(left.held,[]);assert.equal(left.kind,'midgard');assert.equal(left.who,other);assert.equal(left.away.who,who);assert.ok(moved(left.cam,left[other==='inca'?'i':'a'])<180);assert.ok(moved(left.away,held.here)<80,'bounded real movement before actual trusted handoff, no remote jump');console.log('PASS realm held-key handoff',kind,who,width,height,JSON.stringify({held:held.held,away:left.away,selected:left.who,cam:left.cam}));}else{await select(other);left=await snap();}
  const motion=await p.evaluate(()=>portalQA.exercise());
  assert.ok(motion.dry&&motion.m>10&&motion.max<=7.3,JSON.stringify(motion));
  assert.equal(motion.result.away,null,JSON.stringify(motion));assert.equal(motion.result.who,other);assert.equal(motion.result.kind,'midgard');
  assert.deepEqual(xy(motion.result[other==='inca'?'i':'a']),xy(left[other==='inca'?'i':'a']),'offscreen return never changes the sibling being controlled');
  assert.ok(moved(motion.result[who==='inca'?'i':'a'],left.anchor)<115);
  await select(who);const final=await snap();assert.equal(final.kind,'midgard');assert.equal(final.who,who);assert.ok(moved(final.cam,final[who==='inca'?'i':'a'])<180);assert.deepEqual(final.held,[]);assert.equal(final.detached,false);assert.deepEqual(errors,[]);
  console.log('PASS',kind,who,width,height,motion.m,'dry autonomous steps; touch swap and reload');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
