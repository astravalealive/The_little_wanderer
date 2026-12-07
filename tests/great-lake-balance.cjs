'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const lakeWildlifeAPI=require('../great-lake-wildlife.js');
const repo=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(repo,'haigen.html'),'utf8');
const engine=html.match(/<script src="\.\/(haigen-engine-[^"?]+)\?/)[1];
const source=fs.readFileSync(path.join(repo,engine),'utf8');
function block(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+start.length);
 assert.ok(i>=0&&j>i,'canonical lake simulation boundaries moved: '+start);
 return source.slice(i,j);
}
const seed=source.match(/seeded=n=>\{[^}]+\}/)[0];
// Replay the canonical executable nursery, stock initialization, and osprey
// clocks, not a second model. Use compact wet habitat so the actual otter
// hunting logic remains active and we can run several days in seconds.
const code=`
const ${seed};
const lakeIsland={x:500,y:0},pond={x:130,y:0,rx:100,ry:60};
const lakeRadius=()=>1,lakeLevel=(x,y)=>.35+Math.min(.52,Math.abs(x-116)*.012+Math.abs(y)*.009);
const onLakeIsland=()=>false;
const eastReedSamples=Array.from({length:61},(_,i)=>({x:75+i,y:12}));
const safeLakeShallows=(x,y)=>x>=75&&x<=135&&y===12&&lakeLevel(x,y)>.73;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
${block('const lakeFishSpeciesCatalog=', '// Fish breeding is part of the actual population')}
${block('let ospreyHunt=null;', 'function ospreyBeat(')}
let state,draw,lakeOtter,hunts;
function rehydrate(input){
 state=JSON.parse(JSON.stringify(input)); draw={};ospreyHunt=null;lakeOtter=lakeWildlifeAPI.createOtter({x:40,y:0});hunts=0;
}
function tick(time,withPredators){
 ${block('// Fish breeding is part of the actual population','// Water surface, lily pads')}
 if(withPredators){
  const before=lakeWildlifeAPI.totalFish(draw.lakeFishSchools);
  ${block(' if(!state.ospreyFamily||',' // Raised nesting platform')}
  const after=lakeWildlifeAPI.totalFish(draw.lakeFishSchools);
  if(after!==before&&after!==before-1)throw new Error('osprey deleted more than one fish');
  if(after!==before&&after<52)throw new Error('osprey breached the reserve');
  const next=lakeOtter.advance(time,draw.lakeFishSchools,(x,y)=>x>=0&&x<500&&Math.abs(y)<140);
  if(next.catches>hunts){fishLife.otterFish+=next.catches-hunts;hunts=next.catches;}
  const left=lakeWildlifeAPI.totalFish(draw.lakeFishSchools);
  if(left!==after&&left!==after-1)throw new Error('otter deleted more than one fish');
  if(left!==after&&left<52)throw new Error('otter breached the reserve');
 }
}
function save(time){
 state.fishLifecycle.stock=lakeWildlifeAPI.saveFishSchools(draw.lakeFishSchools);
 state.fishLifecycle.otterCooldown=lakeOtter.cooldown(time);
 return JSON.parse(JSON.stringify(state));
}
function rod(){
 const quantity=lakeWildlifeAPI.takeRodFish(draw.lakeFishSchools,2,{x:125,y:10});
 state.fishLifecycle.rodFish+=quantity;
 return quantity;
}
function read(){
 const s=state.fishLifecycle;
 return {stock:lakeWildlifeAPI.totalFish(draw.lakeFishSchools),matured:s.hatchedFish,otter:s.otterFish,
  osprey:s.ospreyFish,rod:s.rodFish,broods:s.clutches.filter(c=>!c.recruited).length,
  schools:draw.lakeFishSchools.length,ages:s.clutches.map(c=>c.age),spawnIn:s.spawnIn};
}
this.replay={rehydrate,tick,save,rod,read};
`;
const replay=new vm.Script(code,{filename:'canonical-lake-replay.js'});
const day=1200000,step=80;
function run(label,{start,days,rodEvery,predators=true,reloadAt=2}){
 const context=vm.createContext({lakeWildlifeAPI}); replay.runInContext(context);
 const sim=context.replay;
 sim.rehydrate(start??{});
 let t=0;sim.tick(t,predators);
 const initial=sim.read().stock,checkpoints=[],counts={minimum:initial,maximum:initial,closed:0};
 for(let elapsed=step;elapsed<=days*day;elapsed+=step){
  t+=step;
  sim.tick(t,predators);
  if(rodEvery&&elapsed%rodEvery===0){
   const before=sim.read().stock,landed=sim.rod();
   assert.equal(sim.read().stock,before-landed,label+' rod conservation');
   if(landed)assert.ok(before-landed>=24,label+' reserve');
   else counts.closed++;
  }
  const p=sim.read();
  assert.equal(p.stock,initial+p.matured-p.otter-p.osprey-p.rod,label+' census does not drift');
  assert.ok(p.stock>=0&&p.stock<=128&&p.schools<=24&&p.broods<=6,label+' population limits');
  counts.minimum=Math.min(counts.minimum,p.stock);counts.maximum=Math.max(counts.maximum,p.stock);
  if(elapsed%day===0)checkpoints.push(p.stock);
  if(elapsed===reloadAt*day){
   // A new page has its own elapsed-time origin. Keep ages and cooldowns
   // but do not advance by offline time or reset the recorded catch totals.
   sim.rehydrate(sim.save(t)); t=0;sim.tick(t,predators);
   const loaded=JSON.parse(JSON.stringify(sim.read())),prior=JSON.parse(JSON.stringify(p));
   assert.deepEqual(loaded,prior,label+' stock, totals and nursery clock survive reload');
  }
 }
 return {...counts,initial,checkpoints,final:sim.read()};
}
function stock(n){
 const schools=[];
 for(let left=n;left>0;left-=8)schools.push({x:100+schools.length,y:8,heading:0,wander:0,species:'char',sizes:Array(Math.min(8,left)).fill(.8)});
 return {fishLifecycle:{stock:schools,spawnIn:75000}};
}
const ordinary=run('ordinary',{days:5,rodEvery:600000});
const recovery=run('depleted',{start:stock(24),days:5});
const heavy=run('heavy fishing',{days:4,rodEvery:6000});
const nearCap=run('near cap, no predators',{start:stock(127),days:3,predators:false});
const empty=run('empty save',{start:stock(0),days:3});
assert.ok(ordinary.final.otter>0&&ordinary.final.osprey>0&&ordinary.final.rod>0&&ordinary.final.matured>0);
assert.ok(ordinary.minimum>=52,'standard visits do not push the lake below the predators’ reserve');
assert.ok(recovery.final.matured>=28&&recovery.final.stock>=50,'rod reserve supports recovery after fishing stops');
assert.ok(heavy.closed>0&&heavy.minimum===24&&heavy.final.matured>0);
assert.equal(nearCap.maximum,128);assert.equal(nearCap.final.stock,128);
assert.equal(empty.final.stock,0);assert.equal(empty.final.matured,0);
for(const [label,s] of Object.entries({ordinary,recovery,heavy,nearCap,empty})){
 console.log('Lake replay '+label+': '+JSON.stringify({initial:s.initial,min:s.minimum,max:s.maximum,
  byDay:s.checkpoints,matured:s.final.matured,otter:s.final.otter,osprey:s.final.osprey,rod:s.final.rod,closed:s.closed}));
}
