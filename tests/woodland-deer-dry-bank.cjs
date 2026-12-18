'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../wildlife-deer.js'),'utf8'),ctx);
const newDeer=(props={})=>({x:601,y:863,homeX:601,homeY:863,targetX:601,targetY:863,phase:0,gait:0,pause:0,scaredUntil:0,alertUntil:0,...props});
const tick=ctx.window.HaigenUpdateWoodlandDeer, dryGround=(x,y)=>x>=700;
const deer=newDeer(),world={woodlandDailyPhase:()=>1,companions:[],woodlandDeer:[deer],wildlifeBudget:(_,dt)=>dt,time:5000,
 blockedBySolid:(x,y)=>!dryGround(x,y),dryGround,rbWoodland:()=>true,deerThreat:()=>({x:6000,y:6000}),
 dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp:(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),seeded:()=>.5,
 campDistance:()=>10000,campProtectionRadius:750,cottage:{x:10000,y:10000},deerEscape:()=>assert.fail('camp remains distant'),
 birds:[],wildlifeCampStep:()=>true,resolveSolidMovement:(_,y,x)=>({x,y})}; // ordinary actor resolver misleadingly accepts wet ground
tick(50,world);assert.ok(deer.placed&&dryGround(deer.x,deer.y),'new deer finds a dry bank');
Object.assign(deer,{x:601,y:863});world.time+=50;
tick(50,world);assert.ok(dryGround(deer.x,deer.y),'already placed deer returns to dry bank');
Object.assign(deer,{x:701,y:863,targetX:660,targetY:863,pause:0,scaredUntil:7000});world.time+=50;
tick(50,world);assert.equal(deer.x,701,'ordinary movement slide cannot bypass dry footprint');
const blocked=newDeer();world.woodlandDeer=[blocked];world.rbWoodland=()=>false;world.time+=50;
tick(50,world);assert.equal(blocked.placed,false,'no valid spawn is not drawn');assert.ok(blocked.placementRetryAt>world.time);
console.log('Woodland deer: dry spawn, stranded recovery, shore slide rejection and unavailable placement passed.');

function runRetreat(threat,passable,frames=75){
 const a=newDeer({x:701,y:863,homeX:701,homeY:863,targetX:716,targetY:863,placed:true});
 const fixture={...world,woodlandDeer:[a],time:5000,dryGround:passable,rbWoodland:()=>true,
  blockedBySolid:(x,y)=>!passable(x,y),deerThreat:()=>threat};
 let closest=Infinity,furthest=0,spookedPause=false,largest=0;
 for(let i=0;i<frames;i++){
  fixture.time+=50;const before={x:a.x,y:a.y};tick(50,fixture);
  assert.ok(passable(a.x,a.y),'never takes a wet or solid step');
  const gap=fixture.dist(a,threat);closest=Math.min(closest,gap);furthest=Math.max(furthest,gap);
  largest=Math.max(largest,fixture.dist(a,before));
  spookedPause||=fixture.time<a.scaredUntil&&gap<180&&a.pause>=1000;
 }
 return {a,closest,furthest,spookedPause,largest};
}
const bank=runRetreat({x:820,y:863},(x,y)=>x>=700);
assert.ok(bank.furthest>=180&&bank.closest>=114&&!bank.spookedPause&&bank.largest<3,JSON.stringify(bank));
const straight=runRetreat({x:595,y:863},(x,y)=>x>=700);
assert.ok(straight.furthest>220&&Math.abs(straight.a.y-863)<1,'an open path keeps the original straight retreat');
const pocket=runRetreat({x:820,y:863},(x,y)=>Math.hypot(x-701,y-863)<9);
assert.ok(pocket.a.placed&&pocket.a.x===701&&pocket.a.y===863&&!pocket.spookedPause,'no dry escape does not cause a teleport or grazing pause');
console.log('Woodland deer: useful sideways retreat, unchanged straight run and safe blocked-bank hold passed.');
