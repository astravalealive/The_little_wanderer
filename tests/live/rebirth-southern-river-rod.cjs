/* Original southern river; disposable localhost browser, never a player save. */
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const gameURL=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(gameURL.hostname,'127.0.0.1');gameURL.searchParams.set('coords','1');
const src=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8'),marker='requestAnimationFrame(frame);/* Clean Slate';
const hooks=`window.__riverRod=()=>{
 pageSuspended=true;state.autonomy=false;state.fishingRod=true;state.resting=false;clearFishingLine();
 const point=southernRiver.centreAt(4300);let loc;
 for(const side of [-1,1])for(let d=point.w+10;d<=point.w+58&&!loc;d+=3){
  const p={x:point.x+point.ux*d*side,y:point.y+point.uy*d*side};
  if(autoStand(p.x,p.y)&&fishingSpot(p.x,p.y,false)?.water==='southern-river')loc=p;
 }
 if(!loc)return {error:'no fishing bank'};
 Object.assign(state,loc);const before=state.fish,stock=lakeWildlifeAPI.totalFish(draw.lakeFishSchools||[]);
 const cast=haigenUseRod(),line={...state.rodCast};state.biteAt=Date.now()-1;const reel=haigenUseRod();
 return {cast,reel,line,cleared:!state.rodCast,delta:state.fish-before,stock,afterStock:lakeWildlifeAPI.totalFish(draw.lakeFishSchools||[]),lake:fishableWaterAt(-650,1600),sea:fishableWaterAt(-1820,8500)};
};`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',r=>r.fulfill({body:src.replace(marker,hooks+'\n'+marker),contentType:'application/javascript'}));
 await p.goto(gameURL.href,{waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__riverRod,undefined,{timeout:85000});
 const r=await p.evaluate(()=>window.__riverRod());console.log(JSON.stringify(r));assert(r.cast&&r.reel&&r.cleared&&r.line.water==='southern-river');assert(r.delta>=1&&r.delta<=2);assert.equal(r.stock,r.afterStock);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
