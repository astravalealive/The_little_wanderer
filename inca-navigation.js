/* Inca route learning and anti-loop navigation. */
window.HaigenIncaWalkTo=function(goal,dt,reach,{incaActor,incaMind,dist,incaBlockedGoals,time,incaRouteAvoid,awakeningRoutes,awakeningRoute,moveIncaOutside,incaLand,preserveGoal=false,speed=.09}){
const a=incaActor,m=incaMind();m.routeMemory??={};
 const key=Math.round(goal.x/56)+','+Math.round(goal.y/56);
 if(dist(a,goal)<=reach){
  if(a.routeKey===key&&a.journeyCells){for(const k of a.journeyCells){const r=m.routeMemory[k];m.routeMemory[k]={success:Math.min(20,(r?.success||0)+1),at:Date.now()};}const keys=Object.keys(m.routeMemory);if(keys.length>1200)keys.sort((x,y)=>m.routeMemory[x].at-m.routeMemory[y].at).slice(0,keys.length-1200).forEach(k=>delete m.routeMemory[k]);}
  a.journeyCells=null;a.route=null;a.moving=false;a.navSamples=[];a.blockedSteps?.reset();return true;
 }
 if(a.routeKey!==key){a.route=null;a.routeKey=key;a.retry=0;a.journeyCells=new Set();a.navSamples=[];a.navFailures=0;a.navSampleAt=0;a.blockedSteps?.reset();}
 if((incaBlockedGoals.get(key)||0)>time){if(!preserveGoal){a.activity=null;a.moving=false;return false;}incaBlockedGoals.delete(key);}
 if(!a.journeyCells)a.journeyCells=new Set();
 if(a.journeyCells.size<240)a.journeyCells.add(Math.round(a.x/56)+','+Math.round(a.y/56));
 if(time>=(a.navSampleAt||0)){
  a.navSampleAt=time+250;(a.navSamples??=[]).push({x:a.x,y:a.y});
  if(a.navSamples.length>=24){const p=a.navSamples[0],q=a.navSamples.at(-1);let travel=0;for(let k=1;k<a.navSamples.length;k++)travel+=dist(a.navSamples[k-1],a.navSamples[k]);
   if(dist(p,q)<Math.max(15,travel*.22)&&Math.max(...a.navSamples.map(v=>dist(p,v)))<125){
    for(const v of a.navSamples)incaRouteAvoid.set(Math.round(v.x/56)+','+Math.round(v.y/56),time+90000);
    for(const [k,v] of incaRouteAvoid)if(v<=time)incaRouteAvoid.delete(k);
    awakeningRoutes.clear();a.route=null;a.retry=0;a.journeyCells.clear();a.navFailures=(a.navFailures||0)+1;
    if(a.navFailures>=2&&preserveGoal){a.navFailures=0;a.retry=300;a.moving=false;a.navSamples=[];return false;}
    if(a.navFailures>=2){incaBlockedGoals.set(key,time+90000);for(const [k,v] of incaBlockedGoals)if(v<=time)incaBlockedGoals.delete(k);a.activity=null;a.activityPause=1000;a.moving=false;a.navSamples=[];return false;}
   }else a.navFailures=0;
   a.navSamples=[];
  }
 }
 if(!a.route?.length){if(a.retry>0){a.retry-=dt;return false}a.route=awakeningRoute(goal,reach,a);a.retry=900;}
 const q=a.route[0];if(!q){a.moving=false;return false;}
 const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy),step=Math.min(d,Math.min(dt,50)*speed);
 if(d<1){a.route.shift();return false;}
 if(!moveIncaOutside(dx/d*step,dy/d*step,dt)){
  a.route=null;a.retry=80;
  const nav=window.HaigenNavigationWatchdog;
  const tracker=a.blockedSteps??=new nav.BlockedStepTracker();
  if(tracker.bump(key,time)){
   awakeningRoutes.clear();
   const detour=nav.detourAroundBlockedStep(a,Math.atan2(dy,dx),goal,incaLand);
   if(detour){a.route=[detour];a.retry=0;a.navFailures=0;}
  }
 }else a.blockedSteps?.reset();
 return false;

};
