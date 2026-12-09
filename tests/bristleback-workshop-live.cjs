const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`window.bristleQA=()=>{
 const b=beasts.find(isBristleback),w=workshopPlan(),wolf=beasts.find(x=>x.kind==='wolf');
 state.story.stage=6;state.story.oldStreamQuestRetired=true;w.departed=false;
 const step=n=>{for(let i=0;i<n;i++){time+=50;updateBeasts(50);}};
 step(1);const post={...b.yard},before={x:b.x,y:b.y};
 const options=[[95,75],[-95,75],[95,-10],[-95,-10],[0,100]];
 const point=(from,guard=false)=>options.map(([x,y])=>({x:from.x+x,y:from.y+y})).find(p=>bristlebackGround(p.x,p.y)&&(!guard||dist(p,{x:w.x,y:w.y+108})<315)&&nikoDryLine(from,p));
 Object.assign(einar,point(post));step(55);const follows=dist(b,before)>20&&dist(b,einar)<90;
 w.departed=true;step(300);
 const [dylan,skolli]=companions,stays=dist(b,post)<325,dry=bristlebackGround(b.x,b.y);
 const alliances=[dylan,skolli,b,wolf,bluePet].every(campAnimalAlly)&&!animalMayTarget(wolf,dylan)&&!animalMayTarget(bluePet,dylan)&&!animalMayTarget(skolli,b)&&!animalMayTarget(b,wolf)&&animalMayTarget(skolli,{kind:'wildRabbit'})&&hostileWildlife({type:'boar'});
 const playerHp=state.health,noFriendlyDamage=!takeDamage(20,wolf.name,false,wolf)&&state.health===playerHp;
 const hostile=regionalWildlife.find(a=>a.type==='snake'&&animalAlive(a));
 const dropCount=state.meatDrops.length,deaths=JSON.stringify(state.defeatedWildlife),hp=animalHp(hostile),intruder=point(b,true);
 Object.assign(wolf,intruder);const ignoresAlly=bristlebackThreat(b,{x:w.x,y:w.y+108})!==wolf;
 Object.assign(hostile,{...intruder,attackCooldown:0,bristleRepelledUntil:0});b.cooldown=0;
 let pursued=false;for(let i=0;i<80&&!hostile.bristleRepelledUntil;i++){time+=50;tickBristleback(b,50);pursued||=b.mode==='charging';}
 return {follows,stays,dry,alliances,noFriendlyDamage,ignoresAlly,guard:pursued&&hostile.bristleRepelledUntil>time&&hostile.attackCooldown>=6500,
         harmless:!hurtAnimal(b,1),noSpoils:state.meatDrops.length===dropCount&&JSON.stringify(state.defeatedWildlife)===deaths&&animalHp(hostile)===hp,onlyOne:beasts.filter(isBristleback).length===1};
};`;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response,body:s.replace(k,probe+k)});});
  await p.goto((process.env.TEST_ORIGIN||'http://127.0.0.1:8765')+'/haigen.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.bristleQA,null,{timeout:65000});
  const x=await p.evaluate(()=>bristleQA());console.log(width,height,x);for(const [k,v] of Object.entries(x))assert.equal(v,true,k);
  assert.deepEqual(errors,[]);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
