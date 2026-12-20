'use strict';
// Local-only read-only survey of the current world's actual walking masks.
const a=require('node:assert/strict');
const {chromium}=require('playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8933/haigen.html');
a.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),mark=' window.__v127Bridge={';a.equal(src.split(mark).length,2);
   const injected=`
    window.surveyCrossing=()=>{
     const pathLength=ps=>ps.slice(1).reduce((n,p,i)=>n+dist(p,ps[i]),0);
     const dry=(x,y)=>familyFordDry(x,y)&&!campDanger(x,y);
     const clear=(p,q)=>dry(p.x,p.y)&&familyFordLine(p,q,dry);
     const center=easternRiverX(4016),bank=(y,s)=>({x:easternRiverX(y)+s*(easternRiverWidth(y)+28),y});
     const west=bank(4016,-1),east=bank(4016,1),mid={x:center,y:4016};
     const routes=stonewardRoutes;
     const [leftDock,,rightDock]=routes[1];
     // Independently find a dry bank-side path from each test bank to
     // Stoneward. Keep the existing bridge itself out of these searches.
     const bankRoute=(start,end,side)=>{
      const stride=20,grid=new Map(),front=[],seen=new Set(),prev=new Map();
      const solid=(x,y)=>Math.sign(x-easternRiverX(y))===side&&dry(x,y);
      const leg=(p,q)=>solid(p.x,p.y)&&familyFordLine(p,q,solid);
      for(let y=3930;y<=4620;y+=stride)for(let x=3930;x<=4800;x+=stride){
       if(!solid(x,y))continue;
       const p={x,y,k:x+','+y};grid.set(p.k,p);
       if(dist(start,p)<=38&&leg(start,p)){front.push(p);seen.add(p.k);prev.set(p.k,start);}
      }
      for(let i=0;i<front.length;i++){
       const p=front[i];
       if(dist(p,end)<=38&&leg(p,end)){
        const chain=[end,p];let cursor=p;
        while(cursor!==start){cursor=prev.get(cursor.k);chain.push(cursor);}
        return {length:Number(pathLength(chain).toFixed(1)),segments:chain.length-1};
       }
       for(const dx of [-stride,0,stride])for(const dy of [-stride,0,stride]){
        const q=grid.get((p.x+dx)+','+(p.y+dy));
        if(!q||seen.has(q.k)||!leg(p,q))continue;
        seen.add(q.k);prev.set(q.k,p);front.push(q);
       }
      }
      return null;
     };
     // Check individual authored Stoneward approaches separately from the two
     // uncommissioned banks: ending a painted road nearby is not route proof.
     const authored=routes.map(ps=>ps.slice(1).map((p,i)=>clear(ps[i],p)));
     const validAccess=[west,east].map(p=>[-1,0,1].every(dx=>[-1,0,1].every(dy=>dry(p.x+dx*8,p.y+dy*8))));
     return {west,east,mid,channelWidth:Number((2*easternRiverWidth(4016)).toFixed(1)),
      bankClearance:validAccess,directDry:clear(west,east),centerDry:dry(mid.x,mid.y),
      authored,proposedSpan:Number(dist(west,east).toFixed(1)),
      stonewardCrossingLength:Number(pathLength(routes[1]).toFixed(1)),
      dryFallback:[bankRoute(west,leftDock,-1),bankRoute(east,rightDock,1)],
      existingCrossings:easternBridges.map(b=>b.y)};
    };
   `;
   await r.fulfill({response,body:src.replace(mark,injected+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.surveyCrossing,{},{timeout:65000});
  const s=await page.evaluate(()=>window.surveyCrossing());console.log(JSON.stringify(s,null,2));
  a.deepEqual(s.existingCrossings,[2670,4520,5530]);
  a.equal(s.centerDry,false,'the old painted ford is still not a walkable deck');
  a.equal(s.directDry,false,'there is no hidden collision shortcut');
  a.ok(s.authored[1].every(Boolean),'existing Stoneward deck is traversable');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
