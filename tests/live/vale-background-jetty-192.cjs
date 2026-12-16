'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),m=' window.__v127Bridge={';
   assert.equal(createHash('sha256').update(body).digest('hex'),'c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5');
   assert.equal(body.split(m).length,2);
   await r.fulfill({response,body:body.replace(m,`
     const liveBackground=backgroundPortal;
     let natural=false;
     backgroundPortal=dt=>{if(natural)liveBackground(dt);};
     const jetty=()=>nikoSandbox.projects.find(p=>p.id==='jetty'&&p.owner==='haigen');
     const bag=()=>({wood:state.wood,stone:state.stone,fibre:state.fibre});
     const loc=a=>({x:a.x,y:a.y});
     window.jettyQA={
      stone(){
       controlledSibling='haigen';state.daytime=40;state.autonomy=false;
       Object.assign(state,{x:ruins.x+88,y:ruins.y+77,health:100,hunger:100,energy:100,resting:false});
       runeResearchPanel();
      },
      portal(){
       if(!nikoStoneLesson('haigen','ships'))throw Error('No authored Ships lesson');
       const foot=[...Array(8)].map((_,n)=>({x:cottage.x+80+12*n,y:cottage.y+190})).find(x=>nikoLand(x)&&!campDanger(x.x,x.y));
       if(!foot)throw Error('No dry Midgard anchor');
       Object.assign(incaActor,foot,{ready:true,room:null,napping:false,nightRest:false});
       incaMind().position={...foot,room:null};incaMindRestored=true;
       const g=[...Array(11)].flatMap((_,j)=>[...Array(11)].map((_,i)=>({x:2420+i*46,y:2070+j*46}))).find(x=>nikoClearPad(x)&&!campDanger(x.x,x.y));
       if(!g)throw Error('No dry portal pad');
       const approach=[[0,41],[41,0],[-41,0],[0,-41]].map(([dx,dy])=>({x:g.x+dx,y:g.y+dy})).find(x=>nikoLand(x)&&nikoGateUsable(x));
       const entry=nikoReturnSpot({x:g.x,y:g.y+34});
       if(!entry||!approach)throw Error('No valid route to Vale');
       Object.assign(state,approach);
       nikoOrder={phase:'cast',realm:'vale',who:'haigen',age:800,gate:g,entry};
       Object.assign(nico,{x:g.x,y:g.y,ready:true});tickNikoOrder(0);
       return !!nikoExteriorGate();
      },
      menu(){nikoValePanel();},
      walkable(tile){return nikoSandboxAPI.walkable(nikoSandbox,tile.x,tile.y);},
      state(){
       const v=nikoVisit||awayPortal?.visit,j=jetty();
       const footprint=j&&Array.from({length:10},(_,i)=>({x:j.x+i%5,y:j.y+Math.floor(i/5)}));
       return {here:nikoVisit?'vale':'midgard',control:controlledSibling,worker:v?.who,watch:!!v?.watching,visitor:v?loc(v):null,
        inca:loc(incaActor),anchor:v?.entry,original:bag(),j:j?JSON.parse(JSON.stringify(j)):null,
        materialState:{haigen:{...nikoSandbox.stock.haigen},inca:{...nikoSandbox.stock.inca}},
        count:nikoSandbox.projects.filter(p=>p.id==='jetty').length,
        waterFoot:footprint?.filter(t=>nikoSandboxAPI.landscape(t.x,t.y)==='water').map(t=>({...t,walk:this.walkable(t)})),
        waterElse:footprint&&Array.from({length:nikoSandboxAPI.WIDTH*nikoSandboxAPI.HEIGHT},(_,i)=>({x:i%nikoSandboxAPI.WIDTH,y:Math.floor(i/nikoSandboxAPI.WIDTH)}))
         .find(q=>nikoSandboxAPI.landscape(q.x,q.y)==='water'&&!footprint.some(t=>t.x===q.x&&t.y===q.y))};
      },
      drive(target){
       for(let i=0;i<2400&&(jetty()?.work||0)<target;i++){
        if(nikoVisit)updateNikoVale(50);else if(awayPortal){time+=50;liveBackground(50);}else throw Error('Expedition disappeared');
       }
       this.sync();return this.state();
      },
      approachDeck(){
       const v=nikoVisit,j=jetty();if(!v||j?.phase!=='complete')throw Error('Deck not ready');
       for(const t of this.state().waterFoot){
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
         const a={x:t.x-dx,y:t.y-dy};
         if(nikoSandboxAPI.landscape(a.x,a.y)==='water'||!this.walkable(a))continue;
         const start=nikoTileCenter(a);
         Object.assign(v,start,{watching:false,boating:false,care:null});
         return {start,target:nikoTileCenter(t),tile:t,dx,dy};
        }
       }
       throw Error('No dry neighbour of finished deck');
      },
      onTile(t){const v=nikoVisit,q=v&&nikoTileAt(v);return !!q&&q.x===t.x&&q.y===t.y&&!v.boating&&nikoValeGround(v.x,v.y);},
      live(active){natural=active;},
      sync(){if(!writeGameSave(true))throw Error(window.__haigenLastSaveError);}
     };
   `+m)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.jettyQA,null,{timeout:95000});
  const snap=()=>p.evaluate(()=>jettyQA.state());
  const drive=n=>p.evaluate(n=>jettyQA.drive(n),n);
  const select=w=>p.getByRole('button',{name:'Control '+w,exact:true}).tap();
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await p.evaluate(()=>jettyQA.stone());
  await p.locator('[data-niko-study="ships"]').tap();
  await p.locator('#closeBtn').tap();
  assert.ok(await p.evaluate(()=>jettyQA.portal()));
  await p.getByRole('button',{name:'Enter Mothlight Vale',exact:true}).tap();
  await p.waitForFunction(()=>jettyQA.state().here==='vale');
  await p.evaluate(()=>jettyQA.menu());
  await p.getByRole('button',{name:'Lake jetty',exact:true}).tap();
  const work=await drive(3);assert.ok(work.j.work>=3&&work.j.work<12&&work.watch);
  assert.ok(work.waterFoot.length>0&&work.waterFoot.every(t=>!t.walk));
  await select('Inca');
  const before=await snap();assert.equal(before.here,'midgard');assert.equal(before.control,'inca');assert.equal(before.worker,'haigen');
  await p.evaluate(()=>jettyQA.sync());await p.reload({waitUntil:'domcontentloaded'});await ready();
  const reload=await snap();
  assert.deepEqual(reload.j,before.j);assert.deepEqual(reload.visitor,before.visitor);
  assert.equal(reload.control,'inca');assert.equal(reload.here,'midgard');assert.ok(reload.watch);
  await p.evaluate(()=>jettyQA.live(true));
  await p.waitForFunction(old=>jettyQA.state().j?.work>old,reload.j.work,{timeout:20000});
  await p.evaluate(()=>jettyQA.live(false));const natural=await snap();
  assert.equal(natural.control,'inca');assert.equal(natural.here,'midgard');
  const built=await drive(15);
  assert.equal(built.control,'inca');assert.equal(built.here,'midgard');assert.equal(built.j.phase,'complete');assert.equal(built.count,1);
  assert.deepEqual(built.j.used,{wood:10,stone:2,fibre:4});
  assert.deepEqual(built.original,work.original);assert.deepEqual(built.materialState.inca,work.materialState.inca);
  assert.ok(built.waterFoot.every(t=>t.walk)&&!(await p.evaluate(t=>jettyQA.walkable(t),built.waterElse)));
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const done=await snap();assert.deepEqual(done.j,built.j);assert.equal(done.count,1);assert.deepEqual(done.waterFoot,built.waterFoot);
  await select('Haigen');await p.waitForFunction(()=>jettyQA.state().here==='vale');
  await p.evaluate(()=>jettyQA.menu());await p.getByText('Finished',{exact:false}).first().waitFor();
  await p.locator('#closeBtn').tap();
  const walk=await p.evaluate(()=>jettyQA.approachDeck());
  const box=await p.locator('#joy').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2,r=box.width*.44;
  const cdp=await p.context().newCDPSession(p);
  const move=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await move('touchStart',[{x,y,id:1}]);
  try{
   await move('touchMove',[{x:x+walk.dx*r,y:y+walk.dy*r,id:1}]);
   await p.waitForFunction(t=>jettyQA.onTile(t),walk.tile,{timeout:8000});
  }finally{await move('touchEnd',[]);}
  assert.ok(await p.evaluate(t=>jettyQA.onTile(t),walk.tile));
  assert.deepEqual(errors,[]);
  console.log(width,height,JSON.stringify({before:before.j.work,reloaded:reload.j.work,natural:natural.j.work,complete:built.j.work,used:built.j.used,walkableWaterTiles:built.waterFoot.length,oneProject:built.count,touchDeck:[walk.tile.x,walk.tile.y]}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
