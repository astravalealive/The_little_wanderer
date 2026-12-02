/* Haigen's World navigation watchdog: monitors net progress, not footstep motion. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenNavigationWatchdog=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
class NavigationWatchdog{
 constructor(options={}){this.minProgress=options.minProgress??2;this.stuckAfterMs=options.stuckAfterMs??1200;this.retargetCooldownMs=options.retargetCooldownMs??1800;this.maxFailures=options.maxFailures??3;this.reset();}
 reset(){this.lastTarget=null;this.lastTimestamp=null;this.bestDistance=Infinity;this.stationaryMs=0;this.failures=0;this.lastRetargetAt=-Infinity;}
 update({position,target,now,autonomous=true,moving=true}){
  if(!finitePoint(position)||!finitePoint(target)||!Number.isFinite(now))throw new TypeError('position, target and now must be finite');
  if(!autonomous||!moving){this.reset();return {action:'none',reason:'inactive'};}
  if(this.lastTimestamp!==null&&now<this.lastTimestamp)this.reset();
  const d=distance(position,target);
  if(!this.lastTarget||distance(target,this.lastTarget)>this.minProgress*2){this.lastTarget={...target};this.lastTimestamp=now;this.bestDistance=d;this.stationaryMs=0;this.failures=0;return {action:'none',reason:'new-target'};}
  const elapsed=Math.min(Math.max(now-this.lastTimestamp,0),500);this.lastTimestamp=now;
  if(d<=this.minProgress*2){this.stationaryMs=0;this.failures=0;this.bestDistance=d;return {action:'none',reason:'arrived'};}
  if(d<=this.bestDistance-this.minProgress){this.bestDistance=d;this.stationaryMs=0;this.failures=0;}else this.stationaryMs+=elapsed;
  if(this.stationaryMs<this.stuckAfterMs||now-this.lastRetargetAt<this.retargetCooldownMs)return {action:'none',reason:'monitoring'};
  this.stationaryMs=0;this.lastRetargetAt=now;this.failures++;
  if(this.failures>=this.maxFailures){this.failures=0;return {action:'abandon-target',reason:'repeated-blockage'};}
  return {action:'repath',reason:'no-net-progress',attempt:this.failures};
 }
}
class BlockedStepTracker{
 constructor(){this.reset();}
 reset(){this.key=null;this.last=-Infinity;this.strikes=0;}
 bump(key,now){
  if(this.key!==key||now<this.last||now-this.last>=1200){this.key=key;this.strikes=0;}
  this.last=now;
  if(++this.strikes<3)return false;
  this.strikes=0;
  return true;
 }
}
function detourAroundBlockedStep(origin,heading,target,isWalkable){
 let best=null,bestScore=Infinity;
 for(const turn of [Math.PI/2,-Math.PI/2,Math.PI*.75,-Math.PI*.75,Math.PI])for(const radius of [56,84,112]){
  const angle=heading+turn,dx=Math.cos(angle),dy=Math.sin(angle);
  const point={x:origin.x+dx*radius,y:origin.y+dy*radius};
  if(!isWalkable(point.x,point.y))continue;
  let clear=true;
  for(let s=8;s<radius;s+=8){if(!isWalkable(origin.x+dx*s,origin.y+dy*s)){clear=false;break;}}
  if(!clear)continue;
  const score=distance(point,target)+radius*.35;
  if(score<bestScore){best=point;bestScore=score;}
 }
 return best;
}
return {NavigationWatchdog,BlockedStepTracker,detourAroundBlockedStep};
});
