'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=path.resolve(__dirname,'../..'), moduleText=fs.readFileSync(path.join(root,'ember-interior.js'),'utf8');
const textures=['ember-chamber-architecture.webp','ember-rooms-fittings.webp','ember-smelter-review.webp'];
for(const name of textures){
 const h=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex').slice(0,12);
 assert.ok(moduleText.includes(name+'?v=sha-'+h));
}
const out=process.env.EMBER_QA_OUT||'/tmp/ember-live-art';fs.mkdirSync(out,{recursive:true});
const hook=`
 window.emberPaintQA={
  jump(x,y){if(!emberRoom){emberEnter(emberInteriorAPI.gates.great,false,'haigen');}if(!emberRoom)throw Error('no forge room');emberRoom.x=x;emberRoom.y=y;state.autonomy=false;return this.status();},
  status(){return {scene:emberRoom&&emberInteriorAPI.area(emberRoom.x,emberRoom.y),art:!!emberLiveArt?.ready(),frames:emberLiveArt?.frameCount()||0,isolated:!!window.__isolatedForgeReview};},
  renderDiff(){
   const a=document.createElement('canvas');a.width=1280;a.height=1190;
   const g=a.getContext('2d',{willReadFrequently:true});
   const f=(t,reduce)=>{emberLiveArt.paintFloorLayer(g);emberLiveArt.paintMotion(g,t,reduce);return g.getImageData(0,0,a.width,a.height).data;};
   const one=f(1000,false),two=f(1950,false),still=f(1000,true),still2=f(1950,true);
   let lava=0,outside=0,motionReduction=0;
   for(let i=0;i<one.length;i+=4){
    const p=i/4,x=p%a.width,y=Math.floor(p/a.width);
    if(one[i]!==two[i]||one[i+1]!==two[i+1]||one[i+2]!==two[i+2]){
     if(x>=467&&x<815&&y>=146&&y<234)lava++;
     const sluice=x>=467&&x<815&&y>=146&&y<234,heat=x>=246&&x<314&&y>=111&&y<179,duct=x>=345&&x<466&&y>=200&&y<=207;
     if(!sluice&&!heat&&!duct)outside++;
    }
    if(still[i]!==still2[i]||still[i+1]!==still2[i+1]||still[i+2]!==still2[i+2])motionReduction++;
   }
   return {lava,outside,motionReduction};
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  p.on('response',r=>{if(r.status()===200&&textures.some(t=>r.url().includes(t)))requests.push(r.url());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),marker=' window.__v127Bridge={';assert.equal(s.split(marker).length,2);const body=process.env.OLD?hook.replaceAll('emberLiveArt?', 'null?'):hook;await r.fulfill({response,body:s.replace(marker,body+marker)});});
  const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(u.hostname,'127.0.0.1');
  await p.goto(u.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.emberPaintQA,null,{timeout:65000});
  assert.equal(requests.length,0,'no interior art request while outside');
  for(const [key,name,x,y] of [['gate','Gatehall',638,480],['forge','Great Forge',642,318],['furnace','Great Forge',343,249],['ore','Ore Stores',1000,523],['stone','Stonecutters’ Hall',247,610],['rest','Pilgrims’ Rest',470,919],['mess','Mess Hall',1089,760],['beds','Bunkroom',1070,1001]]){
   const s=await p.evaluate(([x,y])=>emberPaintQA.jump(x,y),[x,y]);assert.equal(s.scene,name);assert.equal(s.isolated,false);
   if(!process.env.OLD)await p.waitForFunction(()=>emberPaintQA.status().art&&emberPaintQA.status().frames>2,null,{timeout:10000});
   await p.waitForTimeout(100);
   await p.screenshot({path:path.join(out,width+'x'+height+'-'+key+'.jpg'),quality:88});
  }
  if(!process.env.OLD){
   assert.equal(new Set(requests).size,3,'all painted assets loaded');
   const diff=await p.evaluate(()=>emberPaintQA.renderDiff());
   assert.ok(diff.lava>900,'the lava surface must actually advance');
   assert.equal(diff.outside,0);assert.equal(diff.motionReduction,0);
   console.log(JSON.stringify({width,height,assets:requests.length,diff}));
  }
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
