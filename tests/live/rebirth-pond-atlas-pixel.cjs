'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`
 window.pondPaintQA={
  ready:()=>mallardHenReady&&mallardLandReady&&mallardAirReady&&ducklingReady,
  compare(){
   const cases=[[1455,1555,.91],[1260,1650,1.18],[1026,1312,1.18],[960,821,1.18],[-398,-608,1],[863,1105,1.28]];
   const old={...cam},zoom=cameraZoom,clock=time;
   const out=[];
   try{
    time=43663.875;
    for(const [x,y,s] of cases){
     Object.assign(cam,{x,y});cameraZoom=s;
     const z=worldZoom(),hw=W/2/z,hh=H/2/z;
     const brood=state.pondFamilies.flatMap(f=>f.chicks).filter(c=>Math.abs(c.x-x)<1100&&Math.abs(c.y-y)<900);
     const real=ducks.filter(d=>Math.abs(d.x-x)<1100&&Math.abs(d.y-y)<900).map(d=>[drawDuck,d]).concat(brood.map(c=>[drawDuckling,c]));
     const adult=(kind,x,y,flight,heading)=>({kind,x,y,heading,size:1,air:flight?.75:0,activity:'dabble',phase:0,flight:flight?{at:time-42}:null,flightProgress:.4});
     const baby=(x,y)=>({x,y,age:.5,phase:0,face:-1});
     const edges=[
      [drawDuck,adult('female',x-hw-8,y-hh*.22,false,Math.PI)],
      [drawDuck,adult('mallard',x+hw+8,y+hh*.22,false,0)],
      [drawDuck,adult('female',x+hw*.32,y-hh+48,true,0)],
      [drawDuckling,baby(x-hw*.32,y+hh+12)]
     ];
     const far=[
      [drawDuck,adult('mallard',x-hw-400,y,false,Math.PI)],
      [drawDuck,adult('female',x,y-hh-400,true,Math.PI)],
      [drawDuckling,baby(x+hw+400,y)]
     ];
     const render=(actors,cull)=>{
      ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);
      ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-x,-y);
      const view=cull?rebirthRenderBounds(ctx,2):null;
      let calls=0;const raw=ctx.drawImage;
      ctx.drawImage=function(img,...args){
       if(img===mallardAirAtlas||img===mallardHenAtlas||img===mallardLandAtlas||img===ducklingAtlas)calls++;
       return raw.call(this,img,...args);
      };
      let end;
      try{
       for(const [f,actor] of actors)f(actor,view);
       end=JSON.stringify([ctx.getTransform().toString(),ctx.imageSmoothingEnabled,ctx.globalAlpha,ctx.globalCompositeOperation,ctx.fillStyle,ctx.strokeStyle,ctx.lineWidth]);
      }finally{ctx.drawImage=raw;ctx.restore();}
      const rgba=ctx.getImageData(0,0,cv.width,cv.height).data;
      return {rgba,calls,end,painted:rgba.some((v,i)=>i%4===3&&v>0)};
     };
     for(const [key,actors] of [['real',real],['off',far],...edges.map((d,i)=>['edge'+i,[d]])]){
      const a=render(actors,false),b=render(actors,true);
      out.push({view:[x,y,s],key,pixels:a.rgba.every((v,i)=>v===b.rgba[i]),state:a.end===b.end,painted:a.painted,from:a.calls,to:b.calls});
     }
    }
   }finally{Object.assign(cam,old);cameraZoom=zoom;time=clock;}
   return out;
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,probe+mark)});});
  const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');
  assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.pondPaintQA?.ready(),null,{timeout:65000});
  const results=await page.evaluate(()=>pondPaintQA.compare());
  console.log(JSON.stringify({width,height,results}));
  assert.ok(results.every(x=>x.pixels&&x.state&&x.to<=x.from),'changed a pixel, Canvas state or draw budget');
  for(let i=0;i<4;i++)assert.ok(results.some(x=>x.key==='edge'+i&&x.painted&&x.to===1),'partial sprite at edge '+i+' not exercised');
  assert.ok(results.filter(x=>x.key==='off').every(x=>x.from===3&&x.to===0&&!x.painted),'offscreen batch submitted to Canvas');
  assert.ok(results.some(x=>x.key==='real'&&x.painted&&x.to<x.from), 'real route does not exercise this optimization');
  assert.deepEqual(errors,[]);
  await page.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
