'use strict';
window.HaigenNavigationTasks={};
window.HaigenNavigationTasks.awakeningRoute=function(d,target,reach,actor=state){
const {state,incaActor,incaLand,autoStand,awakeningRoutes,time,incaMind,haigenMind,incaRouteAvoid,loopAvoid}=d;
function awakeningRoute(target,reach,actor=state){
 const cell=56,origin={x:Math.round(actor.x/cell),y:Math.round(actor.y/cell)};
 const stand=actor===incaActor?incaLand:autoStand;
 const cacheKey=(actor===incaActor?'inca:':'haigen:')+origin.x+','+origin.y+'>'+Math.round(target.x/cell)+','+Math.round(target.y/cell)+':'+reach;
 const cached=awakeningRoutes.get(cacheKey);
 if(cached&&time-cached.at<3000&&cached.path.length&&Math.hypot(cached.path[0].x-actor.x,cached.path[0].y-actor.y)<70)return cached.path.slice();
 const open=[],best=new Map(),closed=new Set();
 let order=0;
 const before=(a,b)=>a.g+a.h<b.g+b.h||(a.g+a.h===b.g+b.h&&a.order<b.order);
 function pushOpen(node){
  node.order=order++;let i=open.length;open.push(node);
  while(i>0){const p=(i-1)>>1;if(!before(node,open[p]))break;open[i]=open[p];i=p;}open[i]=node;
 }
 function popOpen(){
  const first=open[0],last=open.pop();if(!open.length)return first;
  let i=0;
  while(i*2+1<open.length){let c=i*2+1;if(c+1<open.length&&before(open[c+1],open[c]))c++;if(!before(open[c],last))break;open[i]=open[c];i=c;}open[i]=last;return first;
 }
 pushOpen({x:origin.x,y:origin.y,g:0,h:0});
 const id=(x,y)=>x+','+y;
 best.set(id(origin.x,origin.y),0);
 // Check the actual walking segment as trunks can sit between grid centres.
 const samples=new Map();
 function clearSegment(ax,ay,bx,by){
  const steps=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/14));
  for(let i=1;i<=steps;i++){
   const x=ax+(bx-ax)*i/steps,y=ay+(by-ay)*i/steps,k=id(x,y);
   if(!samples.has(k))samples.set(k,stand(x,y));
   if(!samples.get(k))return false;
  }
  return true;
 }
 let found=null,finish=null,iterations=0;
 const initialDistance=Math.hypot(target.x-actor.x,target.y-actor.y);
 while(open.length&&iterations++<380){
  const cur=popOpen(),k=id(cur.x,cur.y);
  if(closed.has(k))continue;
  closed.add(k);
  const px=cur.parent?cur.x*cell:actor.x,py=cur.parent?cur.y*cell:actor.y;
  const distance=Math.hypot(target.x-px,target.y-py);
  if(distance<=reach){found=cur;break}
  // Continue long journeys in bounded legs, using only a collision-checked path.
  if(Math.max(Math.abs(cur.x-origin.x),Math.abs(cur.y-origin.y))===22 &&
     initialDistance>22*cell+reach && distance<initialDistance-cell){
   found=cur;
   break;
  }
  if(distance<=reach+cell){
   const fraction=(distance-Math.max(0,reach-1))/distance;
   const x=px+(target.x-px)*fraction,y=py+(target.y-py)*fraction;
   if(clearSegment(px,py,x,y)){finish={x,y};found=cur;break}
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=cur.x+dx,y=cur.y+dy,nk=id(x,y);
   if(closed.has(nk)||Math.abs(x-origin.x)>22||Math.abs(y-origin.y)>22)continue;
   
   if(dx&&dy&&(!stand((cur.x+dx)*cell,cur.y*cell)||!stand(cur.x*cell,(cur.y+dy)*cell)))continue;
   const mem=actor===incaActor?incaMind().routeMemory:haigenMind.routeMemory;
   const familiarity=Math.min(.22,(mem?.[nk]?.success||0)*.035);
   const g=cur.g+Math.hypot(dx,dy)*(1-familiarity)+(((actor===incaActor?incaRouteAvoid:loopAvoid).get(nk)||0)>time?12:0);
   if(g>=(best.get(nk)??Infinity))continue;
   if(!clearSegment(px,py,x*cell,y*cell))continue;
   best.set(nk,g);
   pushOpen({x,y,g,h:Math.hypot(target.x/cell-x,target.y/cell-y),parent:cur});
  }
 }
 const path=finish?[finish]:[];
 while(found&&found.parent){path.unshift({x:found.x*cell,y:found.y*cell});found=found.parent}
 if(awakeningRoutes.size>20)awakeningRoutes.clear();
 awakeningRoutes.set(cacheKey,{at:time,path:path.slice()});
 return path;
}

return awakeningRoute(target,reach,actor);
};
window.HaigenNavigationTasks.autoTravel=function(d,target,dt,reach=80,speed=.14){
const {dist,state,haigenMind,autoResetNav,blockedAutoGoals,time,autoNav,awakeningRoute,awakeningRoutes,autoStand,autoWatchdog,autoIgnore,independentAgenda,mindWrite}=d;
function autoTravel(target,dt,reach=80,speed=.14){
 const d=dist(state,target);
 if(d<=reach){if(d.learnedJourney&&dist(d.learnedJourney.target,target)<30){const mem=haigenMind.routeMemory;for(const k of d.learnedJourney.cells){const r=mem[k]||{success:0};mem[k]={success:Math.min(20,r.success+1),at:Date.now()};}const keys=Object.keys(mem);if(keys.length>1200)keys.sort((a,b)=>mem[a].at-mem[b].at).slice(0,keys.length-1200).forEach(k=>delete mem[k]);d.learnedJourney=null;}autoResetNav();return true}
 const key=(target.id===undefined?'place':target.id)+':'+Math.round(target.x/56)+':'+Math.round(target.y/56);
 if(!d.learnedJourney||d.learnedJourney.key!==key)d.learnedJourney={key,target:{x:target.x,y:target.y},cells:new Set()};if(d.learnedJourney.cells.size<240)d.learnedJourney.cells.add(Math.round(state.x/56)+','+Math.round(state.y/56));
 if((blockedAutoGoals.get(key)||0)>time){d.autoDestination=null;d.autoWaypoint=null;d.autoPause=Math.max(d.autoPause,350);return false;}
 if(time<d.autoRouteRetryAt)return false;
 if(autoNav.key!==key){
  // Keep the exploration goal while starting its route.
  autoResetNav(target===d.autoWaypoint ? target : null);autoNav.key=key;d.navProgressStart={x:state.x,y:state.y,d};
 }
 // Use a persistent waypoint path, not a fresh local steering decision every frame.
 // Replanning on every grid-cell boundary was making Haigen pace between two cells.
 while(d.awakeningPath.length>1&&Math.hypot(state.x-d.awakeningPath[0].x,state.y-d.awakeningPath[0].y)<Math.max(5,Math.min(dt,50)*speed))d.awakeningPath.shift();
 if(!d.awakeningPath.length){
  d.awakeningPath=awakeningRoute(target,reach);
  if(!d.awakeningPath.length){autoNav.failures++;d.autoRouteRetryAt=time+500;}
  while(d.awakeningPath.length>1&&Math.hypot(state.x-d.awakeningPath[0].x,state.y-d.awakeningPath[0].y)<Math.max(5,Math.min(dt,50)*speed))d.awakeningPath.shift();
 }
 const waypoint=d.awakeningPath[0];
 // A terminal waypoint inside the arrival radius must finish, not oscillate on a tiny step.
 if(waypoint&&Math.hypot(state.x-waypoint.x,state.y-waypoint.y)<0.5){
  if(d.awakeningPath.length>1)d.awakeningPath.shift();
  else if(dist(state,target)<=reach+1){autoResetNav();return true}
  else d.awakeningPath.shift(); // Finished an intermediate leg.
 }

 const activeWaypoint=d.awakeningPath[0];
 if(!activeWaypoint){
  // No safe route: never fall back to direct steering into an obstacle.
  d.navProgressWindow+=dt;
  if(d.navProgressWindow>1200){d.navProgressWindow=0;autoNav.failures++;awakeningRoutes.clear()}
 }else{
  const remaining=Math.hypot(activeWaypoint.x-state.x,activeWaypoint.y-state.y);
  const step=Math.min(remaining,Math.min(dt,50)*speed);
  const ux=remaining>0.01?(activeWaypoint.x-state.x)/remaining:0,uy=remaining>0.01?(activeWaypoint.y-state.y)/remaining:0;
  const nx=state.x+ux*step,ny=state.y+uy*step;
  // Exact collision checks on each step. If blocked, invalidate this route;
  // do not bounce left/right or switch sides every frame.
  if(remaining>0.01&&autoStand(nx,ny)&&autoStand(state.x+ux*Math.min(18,remaining),state.y+uy*Math.min(18,remaining))){
   state.x=nx;state.y=ny;
  }else{
   d.rapidBumps=time-d.lastRapidBump<1200?d.rapidBumps+1:1;d.lastRapidBump=time;
   d.awakeningPath=[];awakeningRoutes.clear();d.autoRouteRetryAt=time+70;
   if(d.rapidBumps>=3){
    d.rapidBumps=0;const angle=Math.atan2(uy,ux);let best=null,bestScore=Infinity;
    for(const turn of [Math.PI/2,-Math.PI/2,Math.PI*0.75,-Math.PI*0.75,Math.PI])for(const radius of [56,84,112]){
     const a=angle+turn,p={x:state.x+Math.cos(a)*radius,y:state.y+Math.sin(a)*radius};
     let clear=true;for(let s=8;s<=radius;s+=8)if(!autoStand(state.x+Math.cos(a)*s,state.y+Math.sin(a)*s)){clear=false;break;}
     if(clear&&autoStand(p.x,p.y)){const score=dist(p,target)+radius*.35;if(score<bestScore){best=p;bestScore=score;}}
    }
    if(best){d.awakeningPath=[best];autoNav.failures=0;d.navProgressWindow=0;d.autoRouteRetryAt=0;return false;}
    autoNav.failures=3;
   }
  }
  d.navProgressWindow+=dt;
  if(d.navProgressWindow>2200){
   const progressed=d.navProgressStart&&Math.hypot(state.x-d.navProgressStart.x,state.y-d.navProgressStart.y)>8;
   if(progressed)autoNav.failures=Math.max(0,autoNav.failures-1);
   else{autoNav.failures++;d.awakeningPath=[];awakeningRoutes.clear()}
   d.navProgressStart={x:state.x,y:state.y,d};d.navProgressWindow=0;
  }
 }
 // Monitor real position progress; request a fresh route only after a sustained stall.
 // Repath is throttled by the watchdog, preventing per-frame left/right oscillation.
 if(autoWatchdog){
  const decision=autoWatchdog.update({position:{x:state.x,y:state.y},target:{x:target.x,y:target.y},now:time,autonomous:!!state.autonomy,moving:true});
  if(decision.action==='repath'){
   d.awakeningPath=[];awakeningRoutes.clear();d.navProgressWindow=0;
   d.navProgressStart={x:state.x,y:state.y,d:dist(state,target)};
  }else if(decision.action==='abandon-target'){
   autoNav.failures=3;
  }
 }
 if(autoNav.failures>=3){
  if(blockedAutoGoals.size>256)blockedAutoGoals.clear();blockedAutoGoals.set(key,time+30000);d.autoRouteRetryAt=time+1200;
  if(target.id!==undefined)autoIgnore.set(target.id,Date.now()+90000);
  if(state.autoFreeJob){
   const failed=state.autoFreeJob.kind;
   haigenMind.failedJobs=haigenMind.failedJobs||{};
   haigenMind.failedJobs[failed]=Date.now()+90000;
   haigenMind.lastFailure={job:failed,reason:'blocked route',at:Date.now()};
   state.autoFreeJob=null;independentAgenda.remaining=0;
  }
  d.autoJobId='';autoResetNav();d.autoDestination=null;d.autoPause=1700;
  mindWrite('That route is blocked. I will choose somewhere else.','memory');
  return false;
 }
 return false;
}

return autoTravel(target,dt,reach,speed);
};
window.HaigenNavigationTasks.rememberDarkRoute=function(d,dt){
const {nightStrength,homeInside,state,localTorchClarity,dist}=d;
function rememberDarkRoute(dt){
 if(nightStrength()<.45||homeInside||state.resting)return;
 d.darknessMemoryClock+=dt;if(d.darknessMemoryClock<4000)return;d.darknessMemoryClock=0;
 if(localTorchClarity(state.x,state.y)>.25)return;
 const spots=state.darkRouteNeeds||(state.darkRouteNeeds=[]);let p=spots.find(p=>dist(p,state)<180);if(p)p.visits++;else spots.push({x:state.x,y:state.y,visits:1});if(spots.length>40)spots.shift();
}

return rememberDarkRoute(dt);
};
