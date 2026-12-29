/* Sibling route learning and Inca anti-loop navigation.
 * Only physically completed, contiguous walking earns familiarity. The
 * existing saved cell/count/time format stays unchanged.
 */
window.HaigenRouteLearning=(()=>{
 const close=(a,b)=>!!a&&!!b&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&Math.hypot(a.x-b.x,a.y-b.y)<.001;
 const cell=p=>Math.round(p.x/56)+','+Math.round(p.y/56);
 const begin=(key,target,p)=>({key,target:{x:target.x,y:target.y},last:{x:p.x,y:p.y},cells:new Set(),distance:0});
 const matches=(j,key,target,p)=>!!j&&j.key===key&&Math.hypot(j.target.x-target.x,j.target.y-target.y)<30&&close(j.last,p);
 const step=(j,before,after)=>{
  if(!j||!close(j.last,before)||![after.x,after.y].every(Number.isFinite))return false;
  const d=Math.hypot(after.x-before.x,after.y-before.y);
  if(d<=.001)return false;
  // The actual ground mover advances at most a small step. Discontinuities,
  // manual relocation and teleport jumps never become walked route evidence.
  if(d>24){j.cells.clear();j.distance=0;j.last={x:after.x,y:after.y};return false;}
  for(const p of [before,after])if(j.cells.size<240)j.cells.add(cell(p));
  j.distance+=d;j.last={x:after.x,y:after.y};return true;
 };
 const validCount=r=>Number.isFinite(r?.success)?Math.max(0,Math.min(20,Math.floor(r.success))):0;
 const preference=(memory,key)=>Math.min(.22,validCount(memory?.[key])*.035);
 const normalize=memory=>{
  const good={};
  if(!memory||typeof memory!=='object'||Array.isArray(memory))return good;
  for(const [k,r] of Object.entries(memory)){
   const count=validCount(r);if(!/^-?\d{1,6},-?\d{1,6}$/.test(k)||!count)continue;
   good[k]={success:count,at:Number.isFinite(r.at)?r.at:0};
  }
  const keys=Object.keys(good);if(keys.length>1200)keys.sort((a,b)=>good[a].at-good[b].at).slice(0,keys.length-1200).forEach(k=>delete good[k]);
  return good;
 };
 const finish=(mind,j,key,target,p,cache,prefix)=>{
  if(!matches(j,key,target,p)||j.distance<1||!j.cells.size)return false;
  const memory=normalize(mind.routeMemory),at=Date.now();
  for(const k of j.cells){const r=memory[k];memory[k]={success:Math.min(20,validCount(r)+1),at};}
  const keys=Object.keys(memory);if(keys.length>1200)keys.sort((a,b)=>memory[a].at-memory[b].at).slice(0,keys.length-1200).forEach(k=>delete memory[k]);
  mind.routeMemory=memory;
  // The next route should use the new evidence, without discarding another
  // resident's valid path or ever bypassing current terrain/collisions.
  for(const k of cache.keys())if(k.startsWith(prefix))cache.delete(k);
  return true;
 };
 return {begin,matches,step,finish,normalize,preference};
})();
/* Short-lived firsthand route recovery. Runtime-only books are separate by
 * actual actor object. Success memory and the save format remain untouched.
 * Avoidance is a soft cost, and fresh terrain/collision always wins. */
window.HaigenRouteRecovery=(()=>{
 const books=new WeakMap(),CELL_TTL=8000,GOAL_TTL=15000,LIMIT=64;
 const book=a=>{let b=books.get(a);if(!b){b={cells:new Map(),goals:new Map(),lastRefresh:-Infinity};books.set(a,b);}return b;};
 const cell=p=>Math.round(p.x/56)+','+Math.round(p.y/56);
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
 const invalidate=(cache,key)=>{for(const k of cache.keys())if(k.startsWith(key))cache.delete(k);};
 const trim=map=>{while(map.size>LIMIT)map.delete(map.keys().next().value);};
 function refresh(actor,now,stand,cache,key,force=false){
  const b=book(actor);if(!b.cells.size)return false;if(!force&&now-b.lastRefresh<180)return false;b.lastRefresh=now;let changed=false;
  for(const [k,r] of b.cells)if(r.until<=now||stand(r.x,r.y)){b.cells.delete(k);changed=true;}
  if(changed)invalidate(cache,key);
  return changed;
 }
 function remember(actor,p,now,stand,cache,key,goalKey){
  // No inferred or stationary failure: a checked firsthand point must fail.
  if(!valid(p)||stand(p.x,p.y))return false;
  const b=book(actor),k=cell(p);b.cells.delete(k);b.cells.set(k,{x:p.x,y:p.y,until:now+CELL_TTL,goalKey});trim(b.cells);invalidate(cache,key);return true;
 }
 function penalty(actor,k,now){const r=book(actor).cells.get(k);return r&&r.until>now?8:0;}
 function blockGoal(actor,k,now,blocked,cache,key,ttl=GOAL_TTL){
  const b=book(actor),last=[...b.cells.values()].filter(r=>r.until>now&&r.goalKey===k).at(-1),until=now+Math.max(1000,Math.min(GOAL_TTL,Number.isFinite(ttl)?ttl:GOAL_TTL));
  b.goals.delete(k);b.goals.set(k,{until,point:last?{x:last.x,y:last.y}:null});trim(b.goals);
  for(const [g,t] of blocked)if(t<=now)blocked.delete(g);blocked.set(k,until);while(blocked.size>256)blocked.delete(blocked.keys().next().value);invalidate(cache,key);
  return until;
 }
 function goalBlocked(actor,k,now,stand,blocked,cache,key){
  const b=book(actor),until=blocked.get(k)||0,r=b.goals.get(k);
  if(until<=now||(r&&r.until===until&&valid(r.point)&&stand(r.point.x,r.point.y))){
   if(until){blocked.delete(k);invalidate(cache,key);}b.goals.delete(k);return false;
  }
  return true;
 }
 function arrived(actor,k,blocked,cache,key){const b=book(actor);b.goals.delete(k);if(blocked.delete(k))invalidate(cache,key);}
 function inspect(actor){const b=book(actor);return {cells:[...b.cells].map(([k,v])=>[k,{...v}]),goals:[...b.goals].map(([k,v])=>[k,{...v,point:v.point&&{...v.point}}])};}
 return {refresh,remember,penalty,blockGoal,goalBlocked,arrived,invalidate,inspect};
})();
window.HaigenIncaWalkTo=function(goal,dt,reach,{incaActor,incaMind,dist,incaBlockedGoals,time,incaRouteAvoid,awakeningRoutes,awakeningRoute,moveIncaOutside,incaLand,preserveGoal=false,speed=.09}){
const a=incaActor,m=incaMind(),learning=window.HaigenRouteLearning,recovery=window.HaigenRouteRecovery;
 const key=Math.round(goal.x/56)+','+Math.round(goal.y/56);
 if(dist(a,goal)<=reach){
  if(a.routeKey===key&&a.journeyCells===a.routeJourney?.cells)learning.finish(m,a.routeJourney,key,goal,a,awakeningRoutes,'inca:');
  recovery.arrived(a,key,incaBlockedGoals,awakeningRoutes,'inca:');a.routeJourney=null;a.journeyCells=null;a.route=null;a.moving=false;a.navSamples=[];a.blockedSteps?.reset();return true;
 }
 if(a.routeKey!==key){a.route=null;a.routeKey=key;a.retry=0;a.journeyCells=new Set();a.navSamples=[];a.navFailures=0;a.routePlanFailures=0;a.navSampleAt=0;a.blockedSteps?.reset();}
 recovery.refresh(a,time,incaLand,awakeningRoutes,'inca:');
 if(recovery.goalBlocked(a,key,time,incaLand,incaBlockedGoals,awakeningRoutes,'inca:')){
  a.routeJourney=null;a.journeyCells=null;a.route=null;a.moving=false;
  if(!preserveGoal){a.activity=null;a.activityPause=1000;}
  return false;
 }
 if(a.journeyCells!==a.routeJourney?.cells||!learning.matches(a.routeJourney,key,goal,a)){a.routeJourney=learning.begin(key,goal,a);a.journeyCells=a.routeJourney.cells;}
 if(time>=(a.navSampleAt||0)){
  a.navSampleAt=time+250;(a.navSamples??=[]).push({x:a.x,y:a.y});
  if(a.navSamples.length>=24){const p=a.navSamples[0],q=a.navSamples.at(-1);let travel=0;for(let k=1;k<a.navSamples.length;k++)travel+=dist(a.navSamples[k-1],a.navSamples[k]);
   if(travel>45&&dist(p,q)<Math.max(15,travel*.22)&&Math.max(...a.navSamples.map(v=>dist(p,v)))<125){
    for(const v of a.navSamples)incaRouteAvoid.set(Math.round(v.x/56)+','+Math.round(v.y/56),time+15000);
    for(const [k,v] of incaRouteAvoid)if(v<=time)incaRouteAvoid.delete(k);
    recovery.invalidate(awakeningRoutes,'inca:');a.route=null;a.retry=0;a.routeJourney=learning.begin(key,goal,a);a.journeyCells=a.routeJourney.cells;a.navFailures=(a.navFailures||0)+1;
    if(a.navFailures>=2&&preserveGoal){a.navFailures=0;a.retry=300;a.moving=false;a.navSamples=[];return false;}
    if(a.navFailures>=2){recovery.blockGoal(a,key,time,incaBlockedGoals,awakeningRoutes,'inca:',preserveGoal?3000:15000);a.routeJourney=null;a.journeyCells=null;for(const [k,v] of incaBlockedGoals)if(v<=time)incaBlockedGoals.delete(k);a.activity=null;a.activityPause=1000;a.moving=false;a.navSamples=[];return false;}
   }else a.navFailures=0;
   a.navSamples=[];
  }
 }
 if(!a.route?.length){
  if(a.retry>0){a.retry-=dt;return false}
  a.route=awakeningRoute(goal,reach,a);a.retry=900;
  if(!a.route.length){
   a.routePlanFailures=(a.routePlanFailures||0)+1;
   if(a.routePlanFailures>=3){
    recovery.blockGoal(a,key,time,incaBlockedGoals,awakeningRoutes,'inca:',preserveGoal?3000:15000);a.routePlanFailures=0;a.routeJourney=null;a.journeyCells=null;
    if(!preserveGoal){a.activity=null;a.activityPause=1000;}
   }
  }else a.routePlanFailures=0;
 }
 const q=a.route[0];if(!q){a.moving=false;return false;}
 const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy),step=Math.min(d,Math.min(dt,50)*speed);
 if(d<1){a.route.shift();return false;}
 const before={x:a.x,y:a.y},attempted={x:before.x+dx/d*step,y:before.y+dy/d*step};
 if(!moveIncaOutside(dx/d*step,dy/d*step,dt)){
  for(const p of [attempted,{x:attempted.x,y:before.y},{x:before.x,y:attempted.y}])if(recovery.remember(a,p,time,incaLand,awakeningRoutes,'inca:',key))break;
  recovery.invalidate(awakeningRoutes,'inca:');a.route=null;a.retry=80;
  const nav=window.HaigenNavigationWatchdog;
  const tracker=a.blockedSteps??(typeof nav?.BlockedStepTracker==='function'?(a.blockedSteps=new nav.BlockedStepTracker()):null);
  if(tracker?.bump(key,time)){
   const detour=typeof nav?.detourAroundBlockedStep==='function'?nav.detourAroundBlockedStep(a,Math.atan2(dy,dx),goal,incaLand):null;
   if(detour){a.route=[detour];a.retry=0;a.navFailures=0;}
   else {recovery.blockGoal(a,key,time,incaBlockedGoals,awakeningRoutes,'inca:',preserveGoal?3000:15000);a.routeJourney=null;a.journeyCells=null;if(!preserveGoal){a.activity=null;a.activityPause=1000;}}
  }
 }else{
  learning.step(a.routeJourney,before,a);a.blockedSteps?.reset();a.routePlanFailures=0;
  // The actual axis-separated mover can partly slide along a rock. It did
  // move, but the intended segment was obstructed; remember the checked
  // blocked point and replan instead of repeatedly pushing into that wall.
  if(dist(a,attempted)>Math.max(.25,step*.15)&&recovery.remember(a,attempted,time,incaLand,awakeningRoutes,'inca:',key)){a.route=null;a.retry=80;}
 }
 return false;

};
