'use strict';
// Execute the actual shared module and production route planner/travel code;
// the only substitutes are a deterministic bounded collision grid and clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('haigen-engine-v588.js','utf8');
const slice=(a,b)=>{const i=code.indexOf(a),j=code.indexOf(b,i+1);assert(i>=0&&j>i);return code.slice(i,j);};
const c=vm.createContext({});c.window=c;
vm.runInContext(fs.readFileSync('inca-navigation.js','utf8'),c);
vm.runInContext(fs.readFileSync('experiments/engine-foundations/navigation-watchdog.js','utf8'),c);
vm.runInContext(`
const state={x:0,y:0,autonomy:true,daytime:10,autoFreeJob:null};
const haigenMind={routeMemory:{}},im={routeMemory:{}},incaActor={x:0,y:0};
const incaMind=()=>im,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let block='none',dynamic=null;const stand=(x,y)=>!(dynamic&&Math.hypot(x-dynamic.x,y-dynamic.y)<dynamic.radius)&&Math.abs(x)<750&&Math.abs(y)<750&&
 !(x>24&&x<312&&Math.abs(y)<28)&&
 !(block==='upper'&&x>24&&x<312&&y>=0)&&!(block==='lower'&&x>24&&x<312&&y<=0)&&
 block!=='all';
const autoStand=stand,incaLand=stand;
const fieldBook=()=>[],siblingRouteMemory={route:()=>null}, southernBridgeRoute=()=>null;
const awakeningRoutes=new Map(),loopAvoid=new Map(),incaRouteAvoid=new Map(),incaBlockedGoals=new Map();
let time=0,learnedJourney=null,awakeningPath=[],awakeningPathKey='',autoWaypoint=null,autoDestination=null,autoPause=0,autoJobId='',autoRouteRetryAt=0,navProgressWindow=0,navProgressStart=null;
const autoNav={key:'',failures:0},blockedAutoGoals=new Map(),autoIgnore=new Map(),independentAgenda={remaining:0};
const haigenBlockedSteps={reset(){},bump(){return false;}},optionalAutoNav={detour(){return null;}},autoWatchdog=null,mindWrite=()=>{};
function autoResetNav(waypoint=null){autoNav.key='';autoNav.failures=0;awakeningPath=[];awakeningPathKey='';autoWaypoint=waypoint;navProgressWindow=0;navProgressStart=null;}
`,c);
vm.runInContext(slice('function awakeningRoute(target,reach,actor=state){','// V208: temporary travel camp'),c);
vm.runInContext(`
const R=window.HaigenRouteRecovery,goal={x:336,y:0};
function reset(who){const a=who==='inca'?incaActor:state;Object.assign(a,{x:0,y:0});autoResetNav();learnedJourney=null;autoRouteRetryAt=0;awakeningRoutes.clear();blockedAutoGoals.clear();incaBlockedGoals.clear();loopAvoid.clear();incaRouteAvoid.clear();Object.assign(incaActor,{route:null,routeKey:null,journeyCells:null,routeJourney:null,retry:0,navSamples:[],navFailures:0,routePlanFailures:0,navSampleAt:0,activity:{directed:true}});return a;}
function resetCacheOnly(){awakeningRoutes.clear();}
function step(who,a,g=goal){time+=40;return who==='inca'?window.HaigenIncaWalkTo(g,40,8,{incaActor,incaMind,dist,incaBlockedGoals,time,incaRouteAvoid,awakeningRoutes,awakeningRoute,incaLand,preserveGoal:true,speed:.14,moveIncaOutside:(dx,dy)=>{if(!stand(a.x+dx,a.y+dy))return false;a.x+=dx;a.y+=dy;return true;}}):autoTravel(g,40,8,.14);}
function pathSafe(start,path){let p=start;for(const q of path){let n=Math.max(1,Math.ceil(dist(p,q)/8));for(let k=1;k<=n;k++)if(!stand(p.x+(q.x-p.x)*k/n,p.y+(q.y-p.y)*k/n))return false;p=q;}return true;}
function testCache(who){dynamic=null;block='none';const a=reset(who),p=awakeningRoute(goal,8,a);if(!p.length)throw Error('no original route');const c=p.find(x=>Math.abs(x.y)>=28);if(!c)throw Error('expected corridor');
  // An actual previously cached segment now intersects a new obstacle, with
  // the same cache key/origin/reach. The unrelated resident entry survives.
  awakeningRoutes.set('amy:unrelated',{at:time,path:[{x:1,y:1}]});
  dynamic={x:c.x,y:c.y,radius:45};const alternate=awakeningRoute(goal,8,a);
  if(!pathSafe(a,alternate)||JSON.stringify(p)===JSON.stringify(alternate))throw Error('stale cache retained blocked segment');
  if(!awakeningRoutes.has('amy:unrelated'))throw Error('unrelated cache lost');
  dynamic=null;return {original:p.length,alternative:alternate.length,unrelated:true};
}
function testMover(who){dynamic=null;block='none';const a=reset(who),other=who==='inca'?state:incaActor;const mm=who==='inca'?im:haigenMind;mm.routeMemory={};
 const p=awakeningRoute(goal,8,a);const waypoint=p[0];if(!waypoint)throw Error('missing initial route');
 step(who,a);const current=who==='inca'?a.route?.[0]:awakeningPath[0];if(!current)throw Error('missing assigned path');
 const dx=current.x-a.x,dy=current.y-a.y,len=Math.hypot(dx,dy);
 dynamic={x:a.x+dx/len*10,y:a.y+dy/len*10,radius:6};
 if(!stand(a.x,a.y)||stand(dynamic.x,dynamic.y))throw Error('fixture blocker invalid');
 let observed=null,blockedFrame=null;
 for(let k=0;k<40;k++){const old={x:a.x,y:a.y};step(who,a);if(!stand(a.x,a.y))throw Error('entered blocker');let records=R.inspect(a).cells;if(records.length){observed=records;blockedFrame=k;break;}}
 if(!observed||!observed.some(([k,r])=>!stand(r.x,r.y)))throw Error('no genuine blocked-step evidence '+who);
 if(R.inspect(other).cells.length)throw Error('cross sibling blocker');
 const retryGoal=who==='inca'?Math.round(goal.x/56)+','+Math.round(goal.y/56):'place:'+Math.round(goal.x/56)+':'+Math.round(goal.y/56),map=who==='inca'?incaBlockedGoals:blockedAutoGoals,pre=who==='inca'?'inca:':'haigen:';
 R.blockGoal(a,retryGoal,time,map,awakeningRoutes,pre);
 if(!R.goalBlocked(a,retryGoal,time,stand,map,awakeningRoutes,pre))throw Error('not blocked');
 if(who==='inca'){a.activity={directed:true};step(who,a);if(!a.activity?.directed)throw Error('directed activity cancelled');}
 const expiry=map.get(retryGoal);dynamic=null;
 if(R.goalBlocked(a,retryGoal,time,stand,map,awakeningRoutes,pre))throw Error('cleared blocker still bars goal');
 R.refresh(a,time,stand,awakeningRoutes,pre,true);
 if(R.inspect(a).cells.length)throw Error('cleared cell remains');
 let done=false,steps=0;for(let k=0;k<600;k++){const old={x:a.x,y:a.y};done=step(who,a);if(!stand(a.x,a.y))throw Error('new route unsafe');steps+=dist(old,a)>.001;if(done)break;}
 if(!done||steps<20)throw Error('failed fresh recovered route');
 if(!(Object.keys(mm.routeMemory).length>0))throw Error('successful recovered walk not recorded');
 return {blockedFrame,observed:observed.length,expiry:expiry-time,steps,done};
}
function testPartialSlide(){dynamic=null;block='none';const a=reset('inca'),m=im;m.routeMemory={};Object.assign(a,{x:0,y:56});const target={x:168,y:224};step('inca',a,target);const q=a.route?.[0];if(!q)throw Error('no assigned route');const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy);if(!dx||!dy)throw Error('fixture needs diagonal step');const stepSize=Math.min(d,5.6),expected={x:a.x+dx/d*stepSize,y:a.y+dy/d*stepSize};
 dynamic={x:expected.x,y:expected.y,radius:1.1};const before={x:a.x,y:a.y};time+=40;window.HaigenIncaWalkTo(target,40,8,{incaActor,incaMind,dist,incaBlockedGoals,time,incaRouteAvoid,awakeningRoutes,awakeningRoute,incaLand,preserveGoal:true,speed:.14,moveIncaOutside:(dx,dy)=>{if(stand(a.x+dx,a.y))a.x+=dx;if(stand(a.x,a.y+dy))a.y+=dy;return dist(a,before)>.001;}});
 if(dist(a,before)<.1||!stand(a.x,a.y)||!R.inspect(a).cells.some(([k,r])=>!stand(r.x,r.y)))throw Error('actual partial safe slide not recognized');
 const partial=dist(a,before);dynamic=null;R.refresh(a,time,stand,awakeningRoutes,'inca:',true);if(R.inspect(a).cells.length)throw Error('temporary partial-slide blocker did not clear');return {partial,reported:true};
}
function testNoRoute(who){dynamic=null;block='none';const a=reset(who),map=who==='inca'?incaBlockedGoals:blockedAutoGoals,key=who==='inca'?'6,0':'place:6:0',mm=who==='inca'?im:haigenMind;mm.routeMemory={};block='all';let hit=false;
 for(let i=0;i<250;i++){if(step(who,a))throw Error('unreachable route falsely completed');if(map.get(key)>time){hit=true;break;}}
 if(!hit||Object.keys(mm.routeMemory).length)throw Error('no bounded actual failure or false route learning '+who);
 const remaining=map.get(key)-time;if(!(remaining<=15000&&remaining>0))throw Error('invalid cooldown');
 if(who==='inca'&&!a.activity?.directed)throw Error('preserved request cancelled');
 block='none';let done=false,walked=0;for(let i=0;i<700;i++){const old={x:a.x,y:a.y};done=step(who,a);walked+=dist(old,a);if(done)break;}
 if(!done||walked<100||map.has(key))throw Error('actual bounded failure never retried '+who);return {remaining,done,walked};
}
function testExpiry(){const a={},cache=new Map([['haigen:x',1],['inca:y',2]]),map=new Map();const blocked=()=>false;for(let i=0;i<90;i++)R.remember(a,{x:i*56,y:0},time,blocked,cache,'haigen:','g');if(R.inspect(a).cells.length!==64)throw Error('unbounded cells');if(R.remember(a,{x:100,y:100},time,()=>true,cache,'haigen:','g'))throw Error('false obstruction');R.blockGoal(a,'g',time,map,cache,'haigen:');if(!R.goalBlocked(a,'g',time,blocked,map,cache,'haigen:'))throw Error('goal not blocked');R.refresh(a,time+8001,blocked,cache,'haigen:',true);if(R.inspect(a).cells.length)throw Error('cells not expired');if(R.goalBlocked(a,'g',time+15001,blocked,map,cache,'haigen:'))throw Error('goal permanently blacklisted');if(!cache.has('inca:y'))throw Error('other cache cleared');return true;}
`,c);
const ev=x=>vm.runInContext(x,c);const out={cacheHaigen:ev("testCache('haigen')"),cacheInca:ev("testCache('inca')"),haigen:ev("testMover('haigen')"),inca:ev("testMover('inca')"),partialInca:ev('testPartialSlide()'),noRouteHaigen:ev("testNoRoute('haigen')"),noRouteInca:ev("testNoRoute('inca')"),expiry:ev('testExpiry()')};console.log('PASS actual planner/movers temporary real blockage, fresh route cache, independent cleared evidence and bounded retry',JSON.stringify(out));
