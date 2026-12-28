'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),text=fs.readFileSync(path.join(root,'haigen-engine-v588.js'),'utf8'),from=text.indexOf('function optionalHaigenNavigation(api){'),to=text.indexOf('const optionalAutoNav=',from);assert(from>=0&&to>from);
const make=vm.runInNewContext(text.slice(from,to)+';optionalHaigenNavigation');
for(const api of [undefined,null,{}, {BlockedStepTracker:35,NavigationWatchdog:[]}, {NavigationWatchdog:function(){throw Error('unavailable')},BlockedStepTracker:function(){throw Error('unavailable')}}, {NavigationWatchdog:function(){},BlockedStepTracker:function(){}}]){
 const h=make(api);assert.equal(h.watchdog,null);h.blocked.reset();for(let i=0;i<12;i++)assert.equal(h.blocked.bump('route',i*100),false);assert.equal(h.detour({x:0,y:0},0,{x:1,y:1},()=>true),null);
}
const actual=require('../experiments/engine-foundations/navigation-watchdog.js'),enabled=make(actual),direct=new actual.NavigationWatchdog({minProgress:.2,stuckAfterMs:1300,retargetCooldownMs:1800,maxFailures:3});
assert(enabled.watchdog instanceof actual.NavigationWatchdog);assert(enabled.blocked instanceof actual.BlockedStepTracker);
for(let t=0;t<6200;t+=100){const input={position:{x:0,y:0},target:{x:60,y:60},now:t,autonomous:true,moving:true};assert.deepEqual(enabled.watchdog.update(input),direct.update(input));}
const stand=(x,y)=>x!==0||y!==0;assert.deepEqual(enabled.detour({x:0,y:0},0,{x:120,y:120},stand),actual.detourAroundBlockedStep({x:0,y:0},0,{x:120,y:120},stand));
const partial=make({BlockedStepTracker:actual.BlockedStepTracker,detourAroundBlockedStep(){throw Error('unavailable')}});assert(partial.blocked instanceof actual.BlockedStepTracker);assert.equal(partial.detour({x:0,y:0},0,{x:10,y:10},()=>true),null);
assert(!text.includes('new window.HaigenNavigationWatchdog.BlockedStepTracker'));
console.log('PASS six disabled/malformed optional module shapes, safe no-detour fallback, exact enabled watchdog and blocked-step behavior.');
