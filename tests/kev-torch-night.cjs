'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const GP=require('../grandparents.js');
const code=fs.readFileSync(require('node:path').join(__dirname,'../haigen-engine-v588.js'),'utf8');
const start=code.indexOf('const kevCampLamp='),end=code.indexOf('const grandHost=',start);
assert.ok(start>=0&&end>start);
function setup(phase){
 const cottage={x:1500,y:1500},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const posts=[{kind:'trailLantern',x:1600,y:1650,lit:false},{kind:'trailLantern',x:1700,y:1650,lit:false}];
 const state={daytime:phase,campClearingDone:true,structures:posts,wood:15,twigs:4,stone:5};
 let unsafe=false,steps=0,saves=0;
 const ctx=vm.createContext({state,cottage,dist,objects:[],hearthPostSpots:[],campDistance:(x,y)=>dist(cottage,{x,y}),
  grandHomeObject:()=>null,grandStand:()=>true,campDanger:()=>unsafe,save:()=>saves++});
 vm.runInContext(code.slice(start,end)+';globalThis.lampWindow=kevLampRound;',ctx);
 const book=GP.load({version:1,chair:true,actors:{kev:{x:1580,y:1665,food:84,energy:84}}});
 const bed={x:1300,y:1665},sites={kev:{x:1580,y:1665},nanny:{x:1450,y:1750},kevSeat:{x:1575,y:1700}};
 const host={enabled:()=>true,sites:()=>sites,stand:()=>true,night:()=>state.daytime>=90,
  child:()=>null,warm:()=>true,safe:()=>!unsafe,food:()=>0,canFire:()=>false,canCook:()=>false,canBuild:()=>false,
  indoorSleep:id=>id==='kev'?bed:null,eveningHearth:id=>id==='kev'&&state.daytime<119?{seat:sites.kevSeat,day:0,drink:true}:null,
  grounds:ctx.kevGroundJob,doGrounds:ctx.kevDoGroundJob,groundDusk:()=>ctx.lampWindow(state.daytime),
  groundBeforeBed:()=>state.daytime>=72&&state.daytime<119,
  step:(a,g,dt)=>{steps++;const d=dist(a,g);const n=d?Math.min(d,dt*.11)/d:0;return {x:a.x+(g.x-a.x)*n,y:a.y+(g.y-a.y)*n}},
  save:()=>saves++};
 const routine=GP.create(book,host);
 return {posts,routine,ctx,book,bed,state,run:(from,to)=>{for(let now=from;now<=to;now+=50)routine.tick(50,now)},unsafe:v=>{unsafe=v;},stats:()=>({steps,saves})};
}
const late=setup(109);
late.routine.runtime.kev.task={kind:'sleep',goal:late.bed};
late.routine.runtime.kev.pose='walk';
late.run(0,9000);
assert.ok(late.stats().steps>8,'walks to the posts instead of lighting them from home');
assert.ok(late.posts.every(p=>p.lit&&p.kevLitUntil===173),'both old anonymous posts get lit after the old cutoff');
assert.equal(late.state.wood,15,'ordinary lighting does not invent or charge repairs');
assert.equal(late.posts[0].kevBurns,1);
late.state.daytime=173;
late.ctx.kevTorchWear();
assert.ok(late.posts.every(p=>!p.lit),'posts still go out at dawn');
const protectedSleep=setup(110);
Object.assign(protectedSleep.book.actors.kev,protectedSleep.bed);
protectedSleep.routine.runtime.kev.task={kind:'sleep',goal:protectedSleep.bed};
protectedSleep.routine.runtime.kev.pose='rest';
protectedSleep.run(0,3000);
assert.deepEqual([protectedSleep.book.actors.kev.x,protectedSleep.book.actors.kev.y],[protectedSleep.bed.x,protectedSleep.bed.y]);
assert.ok(protectedSleep.posts.every(p=>!p.lit),'does not wake Kev from bed');
const blocked=setup(110);blocked.unsafe(true);blocked.run(0,3000);
assert.ok(blocked.posts.every(p=>!p.lit),'danger takes precedence');
const tooLate=setup(130);tooLate.run(0,3000);
assert.ok(tooLate.posts.every(p=>!p.lit),'does not start a late-night round');
const distant=setup(109);const trail={kind:'trailLantern',x:2700,y:1850,lit:false};distant.state.structures.push(trail);distant.run(0,4000);
assert.equal(trail.lit,false,'does not alter remote player lights');
console.log('Kev: missed dusk recovery, two independent posts, safe walking, sleep, danger, late cutoff and dawn passed.');
