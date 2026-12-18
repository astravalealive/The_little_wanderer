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
