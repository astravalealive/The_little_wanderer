'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8918/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   const observed=source.replace('const rebirthWoodlandMode=', 'let rebirthWoodlandMode=')
    .replace('function drawGrand(id){','function drawGrand(id){window.qaGrandPose?.(id,grandparents.runtime[id].pose);')
    .replace('function drawGrandFurniture(id,p,kind){','function drawGrandFurniture(id,p,kind){window.qaGrandFurniture?.(id,p,kind);');
   await r.fulfill({response,body:observed.replace(mark,`
    window.campQA={
     ready(){return !!nannyChairArt.naturalWidth&&!!grandArt.rest.naturalWidth&&!!grandparents.sites&&!!landingWreck.naturalWidth;},
     place(){
      const p={x:cottage.x+90,y:cottage.y+150};if(!autoStand(p.x,p.y)||!incaLand(p.x,p.y))throw Error('Camp start blocked');
      const sibling={x:cottage.x+170,y:cottage.y+150};
      Object.assign(state,{...sibling,autonomy:false,resting:false,daytime:79});
      Object.assign(incaActor,{...p,ready:true,room:null,napping:false,moving:false,target:null,route:null});
      incaMind().position={...p,room:null};controlledSibling='inca';
      focusGameSiblingCamera(incaActor);return p;
     },
     match(clock){
      state.daytime=clock;draw();return gameCanvas.toDataURL('image/png').split(',')[1];
     },
     route(){
      const d=campDoorAdapters().find(d=>d.id==='ship'),foot=campDoorFoot(d);
      const start={x:incaActor.x,y:incaActor.y},end={x:foot.x,y:foot.y+89};
      const is=(x,y)=>autoStand(x,y)&&incaLand(x,y);
      const safe=(x,y)=>is(x,y)&&is(x+10,y)&&is(x-10,y)&&is(x,y+10)&&is(x,y-10);
      const line=(a,b)=>{const s=Math.max(1,Math.ceil(dist(a,b)/11));for(let i=1;i<=s;i++)if(!safe(a.x+(b.x-a.x)*i/s,a.y+(b.y-a.y)*i/s))return false;return true;};
      const pts=[start,end],stride=34,by=new Map();
      for(let y=870;y<=1770;y+=stride)for(let x=788;x<=1940;x+=stride)if(safe(x,y)){by.set(x+','+y,pts.length);pts.push({x,y});}
      const q=[0],parent=new Map([[0,-1]]);
      for(let j=0;j<q.length&&!parent.has(1);j++){
       const i=q[j],a=pts[i],near=i===0?pts.map((b,k)=>dist(a,b)<110?k:-1).filter(k=>k>=0):[1,...[-stride,0,stride].flatMap(dy=>[-stride,0,stride].map(dx=>by.get((a.x+dx)+','+(a.y+dy))))];
       for(const k of near)if(k!==undefined&&!parent.has(k)&&dist(a,pts[k])<110&&line(a,pts[k])){parent.set(k,i);q.push(k);}
      }
      if(!parent.has(1))throw Error('No dry walkthrough route: '+q.length);
      const chain=[];for(let i=1;i>=0;i=parent.get(i))chain.unshift(pts[i]);
      const route=[];let i=0;
      while(i<chain.length-1){let j=chain.length-1;while(j>i+1&&(!line(chain[i],chain[j])||dist(chain[i],chain[j])>255))j--;route.push(chain[j]);i=j;}
      return {start,end,foot,route};
     },
     read(){return {x:incaActor.x,y:incaActor.y,indoors:campDoorRoom?.kind||null,who:campDoorRoom?.who||null,
      controlling:controlledSibling,dry:incaLand(incaActor.x,incaActor.y),haigen:[state.x,state.y],haigenOutside:!homeInside,
      saved:state.campDoorVisit?.who||null,dusk:nightStrength()};},
     tap(where){
      const rr=gameCanvas.getBoundingClientRect(),p=landingSite(),z=worldZoom();
      if(where==='exit'){const d=visitorDoor;return d?[rr.left+(d.x+d.w/2)*rr.width/gameCanvas.width,rr.top+(d.y+d.h/2)*rr.height/gameCanvas.height]:null;}
      return [rr.left+(W/2+(p.x-11-cam.x)*z)*rr.width/W,rr.top+(H/2+(p.y+173-cam.y)*z)*rr.height/H];
     }
    };
   `+mark)});
  });
  const address=new URL(url);address.searchParams.set('rebirth','woodland');
  await page.goto(address.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&campQA?.ready(),undefined,{timeout:65000});
  await ready();await page.evaluate(()=>campQA.place());
  const snap=async(t)=>{if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-'+t+'.png')});};
  if(out){
   const pair=await page.evaluate(()=>[campQA.match(55),campQA.match(79)]);
   for(const [i,tag] of ['camp-matched-day','camp-matched-dusk'].entries())fs.writeFileSync(path.join(out,width+'x'+height+'-'+tag+'.png'),Buffer.from(pair[i],'base64'));
  }
  await snap('inca-camp-dusk');
  const plan=await page.evaluate(()=>campQA.route());assert.ok(dist(plan.start,plan.end)>370&&plan.route.length>=2,JSON.stringify(plan));
  const cdp=await page.context().newCDPSession(page),box=await page.locator('#joy').boundingBox();
  const j={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.42};
  const contact=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
  const read=()=>page.evaluate(()=>campQA.read());
  const first=await read();assert.equal(first.controlling,'inca');assert.ok(first.dusk>.2&&first.dusk<.95);
  let previous=plan.start,travel=0;
  for(const [leg,target] of plan.route.entries()){
   await contact('touchStart',j.x,j.y);
   let ok=false;
   try{
    for(let tries=0;tries<160;tries++){
     const p=await read(),err=dist(p,target);assert.ok(p.dry&&!p.indoors&&p.controlling==='inca'&&p.haigenOutside,JSON.stringify(p));
     travel+=dist(p,previous);assert.ok(dist(p,previous)<105,JSON.stringify({p,previous}));previous=p;
     if(err<16){ok=true;break;}
     const a=Math.min(.95,Math.max(.32,err/47));
     await contact('touchMove',j.x+(target.x-p.x)/err*j.r*a,j.y+(target.y-p.y)/err*j.r*a);
     await page.waitForTimeout(40);
    }
   }finally{await contact('touchEnd');}
   assert.ok(ok,JSON.stringify({leg,target,previous,plan}));
   if(leg===Math.floor(plan.route.length/2))await snap('woodland-trail');
  }
  assert.ok(travel>700);const before=await read();assert.ok(before.dusk>.2);
  await snap('wreck-approach');
  const tap=async name=>{const pos=await page.evaluate(k=>campQA.tap(k),name);assert.ok(pos?.every(Number.isFinite));assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game');await page.touchscreen.tap(...pos);};
  await tap('entry');
  await page.waitForFunction(()=>campQA.read().indoors==='ship',undefined,{timeout:9000});const inShip=await read();assert.equal(inShip.who,'inca');assert.equal(inShip.saved,'inca');
  assert.equal(inShip.controlling,'inca');assert.ok(inShip.haigenOutside&&dist({x:inShip.haigen[0],y:inShip.haigen[1]},plan.foot)>300);await snap('wreck-inside');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const restored=await read();assert.equal(restored.indoors,'ship');assert.equal(restored.controlling,'inca');
  assert.equal(restored.who,'inca'); assert.ok(restored.haigenOutside&&dist({x:restored.haigen[0],y:restored.haigen[1]},plan.foot)>300);
  await page.waitForFunction(()=>campQA.tap('exit'));
  await tap('exit');const back=await read();assert.ok(back.dry&&!back.indoors&&back.controlling==='inca'&&!back.saved);await snap('wreck-return');
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'Inca remained selected through dusk walk',Math.round(travel),'world units',plan.route.length,'legs; exclusive wreck room, reload and dry return; Haigen stayed outside');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
