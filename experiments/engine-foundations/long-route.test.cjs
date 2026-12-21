'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const watchdog=require('./navigation-watchdog');
const {readCanonicalEntry}=require('../../tests/live/canonical-entry.cjs');

const {engineFile,engine}=readCanonicalEntry(path.resolve(__dirname,'../..'));
const start=engine.indexOf('const autoNav=');
const end=engine.indexOf('// V208: temporary travel camp',start);
assert(start>=0&&end>start,'missing canonical navigation block in '+engineFile);
const source=engine.slice(start,end);

function walk(target,standable){
 const state={x:0,y:0,autonomy:true},notices=[];
 const context=vm.createContext({
  state,target,window:{HaigenNavigationWatchdog:watchdog},
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),time:0,
  islandDepth:()=>500,walkingLakeLevel:()=>2,
  blockedBySolid:(x,y)=>!standable(x,y),homeExteriorBlocked:()=>false,
  incaActor:{},siblingRouteMemory:{route:()=>null},fieldBook:()=>[],haigenMind:{routeMemory:{}},
  mindWrite(text){notices.push(text);},autoIgnore:new Map(),autoDestination:null,autoPause:0
 });
 new vm.Script(source,{filename:engineFile+':navigation'}).runInContext(context);
 const tick=new vm.Script('autoTravel(target,40,25)');
 let leftOriginLine=false;
 for(let step=0;step<1500;step++){
  const {x,y}=state;
  context.time+=40;
  const arrived=tick.runInContext(context);
  const dx=state.x-x,dy=state.y-y;
  const distance=Math.hypot(dx,dy);
  assert(distance<=5.6001,'navigation made an unbounded step');
  for(let f=0;f<=1;f+=.25)
   assert(standable(x+dx*f,y+dy*f),'crossed a blocked cell');
  leftOriginLine||=Math.abs(state.y)>80;
  if(arrived){
   assert(Math.hypot(state.x-target.x,state.y-target.y)<=26,'reported arrival away from the goal');
   return {arrived:true,leftOriginLine,state,notices};
  }
  if(context.autoPause)return {arrived:false,leftOriginLine,state,notices};
 }
 assert.fail('navigation did not arrive or abandon within the test budget');
}

const detour=walk({x:3000,y:0},(x,y)=>x<590||x>650||Math.abs(y)>80);
assert(detour.arrived&&detour.leftOriginLine,'long route did not detour around the obstacle');
assert(walk({x:-1800,y:-1700},()=>true).arrived);
const blocked=walk({x:3000,y:0},(x,y)=>Math.hypot(x,y)<5);
assert.equal(blocked.arrived,false);
assert.deepEqual([blocked.state.x,blocked.state.y],[0,0]);
assert(blocked.notices.some(line=>line.includes('route is blocked')),'no explicit blocked-route abandonment');
console.log('PASS '+engineFile+': long detour, negative-coordinate route, bounded steps and safe blocked departure');
