'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const fixture=require('../fixtures/sibling-camp-save.json');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:9784/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const harvestAt=Date.now()-60000,sowAt=Date.now()+5000000;
const oldFire={kind:'campfire',x:1488,y:1768,fuel:321,loaded:true,lit:false};
const spare={kind:'campfire',x:1668,y:1518,fuel:121,loaded:true,lit:false};
const saved={...fixture,x:1541,y:1707,autonomy:false,campTier:2,campClearingDone:true,
 structures:[spare,oldFire],grandparents:{version:1,chair:true,chairAt:{x:1631,y:1841},house:{x:852,y:2202,stage:3},actors:{kev:{x:1356,y:1870,food:80,energy:90},nanny:{x:1631,y:1841,food:81,energy:92}},garden:{paid:2,purse:0}},gardenTier:5,farmSharedGrid:true,gardenSeeds:{cabbage:3},vegetables:8,
 fishRoast:{x:oldFire.x,y:oldFire.y,elapsed:21450},
 gardenSlots:{cabbage:[{ready:harvestAt,picked:0}],onions:[null,{ready:sowAt,picked:0}]},daytime:38,lastSavedAt:Date.now()};
const hook=`
window.clearingQA={
 frame(x,y){Object.assign(state,{x,y,autonomy:false});focusGameSiblingCamera(state);cam.x=x;cam.y=y;},
 aim(x,y){const r=gameCanvas.getBoundingClientRect(),z=worldZoom();return [r.left+r.width*(.5+(x-cam.x)*z/W),r.top+r.height*(.5+(y-cam.y)*z/H)];},
 roam(){
  state.daytime=48;state.autonomy=false;state.wood=0;
  const ids=['kev','nanny'],sp=grandparents.sites,stats=ids.map(()=>({walk:0,return:false,dry:true,spans:0,last:null}));
  for(let i=0;i<2400;i++){
   state.residentClock+=50;time+=50;grandparents.tick(50,state.residentClock);
   ids.forEach((id,j)=>{const a=grandBook.actors[id],r=grandparents.runtime[id],q=stats[j],p={x:a.x,y:a.y};
    if(r.task?.kind==='roam'){if(q.last)q.walk+=dist(p,q.last);q.dry&&=grandStand(p.x,p.y);q.spans+=r.pose==='walk';}
    if(q.walk>65&&dist(p,sp[id==='kev'?'kevSeat':'chair'])<13)q.return=true;
    q.last=p;
   });
  }
  return stats;
 },
 layout(){const sites=grandparents.sites||grandSites(),f=campsiteFire();
  const ring=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
   .map(([dx,dy])=>({x:firstFire.x+dx*132,y:firstFire.y+dy*132}));
  return {fire:f?{...f}:null,anchors:[firstFire,gardenPlot],spare:state.structures.find(o=>o.x===1668&&o.y===1518),
   slots:[gardenSlot('cabbage',0),gardenSlot('onions',1)],seed:state.gardenSeeds.cabbage,
   roast:state.fishRoast,vegetables:state.vegetables,basket:vegetableBasket(),tier:state.gardenTier,crop: farmCropPoint('cabbage',0),
   box:nannyBoxPoint(),chair:grandBook.chairAt,spots:sites&&[sites.chair,sites.cook,sites.kevSeat,...Object.values(sites.dinnerSeats)],
   brianSpot:sites?.dinnerSeats?.brian||null,brianDry:!!sites?.dinnerSeats?.brian&&autoStand(sites.dinnerSeats.brian.x,sites.dinnerSeats.brian.y),
   ring:ring.filter(q=>autoStand(q.x,q.y)&&!farmProtected(q.x,q.y)).length,
   lane:[1950,1980,2010,2040,2070,2100,2130,2160,2190,2220,2240].every(y=>autoStand(gardenPlot.x,y)),
   point:{x:state.x,y:state.y}};
 }
};
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try {for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 const original=width===1024?{...oldFire,x:1391,y:1607}:oldFire;
 await p.addInitScript(s=>{if(!sessionStorage.camp169){localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s));sessionStorage.camp169=1;}},{...saved,structures:[spare,original],fishRoast:{...saved.fishRoast,x:original.x,y:original.y}});
 if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),raw=await res.text(),anchor=' window.__v127Bridge={';assert.equal(raw.split(anchor).length,2);await r.fulfill({response:res,body:raw.replace(anchor,hook+anchor)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.clearingQA,undefined,{timeout:65000});
 const read=()=>p.evaluate(()=>clearingQA.layout());
 const tapWorld=async(x,y)=>{const xy=await p.evaluate(([x,y])=>clearingQA.aim(x,y),[x,y]);assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,xy),'game',JSON.stringify(xy));await p.touchscreen.tap(...xy);};
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 await p.waitForFunction(()=>clearingQA.layout().roast?.y===1833);
 const q=await read();console.log('layout',width,JSON.stringify(q));
 assert.deepEqual(q.point,{x:1541,y:1707});
 assert.deepEqual(q.anchors.map(({x,y})=>[x,y]),[[1522,1833],[1550,2240]]);
 assert.deepEqual(q.fire,{...oldFire,x:1522,y:1833});
 assert.deepEqual(q.spare,spare);assert.equal(q.roast.elapsed,21450);
 assert.equal(q.tier,5);assert.equal(q.seed,3);assert.deepEqual(q.slots,[saved.gardenSlots.cabbage[0],saved.gardenSlots.onions[1]]);
 assert.ok(q.ring>=14&&q.lane,JSON.stringify(q));
 assert.equal(q.spots?.filter(Boolean).length,7,JSON.stringify(q.spots));
 assert.equal(new Set(q.spots.map(({x,y})=>x+','+y)).size,7);
 assert.ok(q.brianSpot&&q.brianDry&&q.spots.slice(0,-1).every(p=>Math.hypot(p.x-q.brianSpot.x,p.y-q.brianSpot.y)>=56),'Brian gets one dry place without displacing earlier family seating');
 assert.ok(q.box&&Math.hypot(q.box.x-1522,q.box.y-1833)>180,JSON.stringify(q));
 assert.deepEqual(q.spots[2],{x:1380,y:1879});assert.ok(q.chair.x<1522&&q.chair.y<1733,JSON.stringify(q));
 await p.evaluate(()=>clearingQA.frame(1522,1777));
 if(process.env.CAMP_LAYOUT_OUT)await p.screenshot({path:process.env.CAMP_LAYOUT_OUT+'/fire-'+width+'.png'});
 await tapWorld(1522,1833);
 await p.waitForFunction(()=>clearingQA.layout().fire?.lit);
 await p.evaluate(()=>clearingQA.frame(1550,1950));
 const j=await p.locator('#joy').boundingBox(),c=await p.context().newCDPSession(p);
 const jx=j.x+j.width/2,jy=j.y+j.height/2;
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:jx,y:jy,id:1}]});
 await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:jx,y:jy+j.height*.42,id:1}]});
 try{await p.waitForFunction(()=>clearingQA.layout().point.y>2170,undefined,{timeout:17000});}
 finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 if(process.env.CAMP_LAYOUT_OUT)await p.screenshot({path:process.env.CAMP_LAYOUT_OUT+'/garden-'+width+'.png'});
 await tapWorld(1550,2240);
 await p.getByRole('button',{name:'Plant or harvest crops',exact:true}).tap();
 await p.locator('[data-pick="cabbage:0"]').tap();
 const h=await read();assert.equal(h.vegetables,8);assert.equal(h.basket,1);assert.equal(h.seed,4);assert.equal(h.slots[0].ready,0);assert.equal(h.slots[1].ready,sowAt);
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const recovered=await read();
 assert.equal(recovered.fire.x,1522);assert.equal(recovered.fire.y,1833);assert.equal(recovered.fire.lit,true);
 assert.deepEqual(recovered.spare,spare);assert.equal(recovered.vegetables,8);assert.equal(recovered.basket,1);assert.equal(recovered.slots[0].ready,0);assert.equal(recovered.slots[1].ready,sowAt);
 const roam=await p.evaluate(()=>clearingQA.roam());
 console.log('roam',width,JSON.stringify(roam));
 assert.ok(roam.every(r=>r.walk>65&&r.spans>5&&r.dry&&r.return),JSON.stringify(roam));
 assert.deepEqual(errors,[]);
 console.log('PASS relocated pre-existing fire, cooking and spare; dry gathering and garden; harvest/reload',width,height);
 await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
