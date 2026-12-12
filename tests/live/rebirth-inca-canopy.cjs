'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const fs=require('node:fs');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9688/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use a disposable loopback checkout');
const hook=`
  window.canopyQA={
   ready:()=>incaActor.ready&&woodlandSceneryArt.naturalWidth&&Object.keys(incaFrames.idle).length>0&&forestVarietySprites.some(f=>f.canvas),
   prepare(front){
    if(!this.plan){
     const list=objects.filter(o=>o.type==='tree'&&rbWoodland(o.x,o.y)&&forestVarietyIndex(o)>=0&&forestVarietySprites[forestVarietyIndex(o)].canvas&&!state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&canPlaceScenery(o)&&flowerHasHabitat(o)&&!campsiteProtected(o)&&!landingClear(o)&&dist(o,cottage)>200&&dist(o,cottage)<850&&(o.size||1)>=1);
     for(const o of list){
      const cy=o.y-87*(o.size||1)*(.76+seeded(o.id*29+11)*.9), back=Math.min(o.y-58,cy+46), front=o.y+64;
      const valid=(y)=>Array.from({length:y===back?59:47},(_,i)=>o.x-115+i*5).every(x=>incaLand(x,y)&&incaLand(x,y+8)&&incaLand(x,y-8));
      if(valid(back)&&valid(front)){this.plan={id:o.id,x:o.x,y:o.y,back,front};break;}
     }
    }
    if(!this.plan)throw Error('No dry foreground tree crossing');
    Object.assign(state,{x:3300,y:2850,daytime:75});
    const {id,x,back,front:fy}=this.plan;
    Object.assign(incaActor,{x:x-110,y:front?fy:back,dir:'right',moving:false});
    obscuringTreeAlpha.clear();focusGameSiblingCamera(incaActor);
    return this.plan;
   },
   read(){
    const {id}=this.plan,a=incaActor;
    return {x:a.x,y:a.y,who:controlledSibling,dry:incaLand(a.x,a.y),alpha:this.alpha,treeAlpha:obscuringTreeAlpha.get(id)?.alpha??1,haigenGap:dist(a,state)};
   }
  };
`;
const alphaHook="if(window.canopyQA?.plan?.id===o.id)window.canopyQA.alpha=next;\n return next;\n}\n\n// V114";
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
 for(const [width,height,mode] of [[390,844,'woodland'],[1024,768,'woodland'],[390,844,'classic']]){
  for(const version of (process.env.BASE_ENGINE&&mode!=='classic'?['base','candidate']:['candidate'])){
   const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const a=await r.fetch(),body=version==='base'?fs.readFileSync(process.env.BASE_ENGINE,'utf8'):await a.text();
    const mark=' window.__v127Bridge={',lookup='return next;\n}\n\n// V114';assert.equal(body.split(mark).length,2);assert.equal(body.split(lookup).length,2);
    await r.fulfill({response:a,body:body.replace(mark,hook+mark).replace(lookup,alphaHook)});
   });
   url.searchParams.set('rebirth',mode);
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.canopyQA?.ready(),null,{timeout:65000});
   await p.getByLabel('Control Inca',{exact:true}).tap();
   const cdp=await p.context().newCDPSession(p), box=await p.locator('#joy').boundingBox(), x=box.x+box.width/2,y=box.y+box.height/2;
   const input=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
   const samples=[];
   for(const front of (mode==='classic'||version==='base'?[false]:[false,true])){
    const plan=await p.evaluate(f=>canopyQA.prepare(f),front);let low=1;let behind;
    await input('touchStart',x,y);
    try{
     await input('touchMove',x+box.width*.41,y);
     for(let tries=0;tries<160;tries++){
      await p.waitForTimeout(40);const a=await p.evaluate(()=>canopyQA.read());
      assert.ok(a.who==='inca'&&a.dry&&a.haigenGap>500,JSON.stringify(a));
      low=Math.min(a.alpha??1,low);
      if(!behind&&a.x>=plan.x-6){
       behind=a;
       if(process.env.SHOTS&&!front)await p.screenshot({path:`${process.env.SHOTS}/${width}-${mode}-${version}.png`});
      }
      if(a.x>=plan.x+(front?95:175))break;
     }
    }finally{await input('touchEnd');}
    const end=await p.evaluate(()=>canopyQA.read());console.log(JSON.stringify({width,height,mode,version,plan,front,low,behind,end}));assert.ok(Number.isFinite(behind?.alpha)&&end.x-plan.x>=(front?90:170)&&Math.abs(end.y-(front?plan.front:plan.back))<3&&behind,JSON.stringify({plan,end,behind}));
    if(version==='candidate'&&mode==='woodland'&&!front)assert.ok(low<.68&&low>=.475,JSON.stringify({low,behind,plan}));
    else assert.ok(low>.99,JSON.stringify({low,plan,front,version,mode}));
    if(version==='candidate'&&mode==='woodland'&&!front)await p.waitForFunction(()=>canopyQA.read().treeAlpha>.97,null,{timeout:8500});
    samples.push({front,low,x:Math.round(end.x),behind,plan});
   }
   console.log(JSON.stringify({width,height,mode,version,samples}));
   assert.deepEqual(errors,[]);await p.close();
  }
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
