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
let block='none';const stand=(x,y)=>Math.abs(x)<750&&Math.abs(y)<750&&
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
const goal={x:336,y:0};
const observed=(cells,before,after)=>{if(dist(before,after)>.001){for(const p of [before,after])cells.add(Math.round(p.x/56)+','+Math.round(p.y/56));}};
function reset(who,x=0,y=0){const a=who==='inca'?incaActor:state;Object.assign(a,{x,y});awakeningRoutes.clear();autoResetNav();learnedJourney=null;autoRouteRetryAt=0;blockedAutoGoals.clear();incaBlockedGoals.clear();loopAvoid.clear();incaRouteAvoid.clear();Object.assign(incaActor,{route:null,routeKey:null,journeyCells:null,routeJourney:null,retry:0,navSamples:[],navFailures:0,navSampleAt:0});return a;}
function walk(who,mode='none',goal2=goal){
 block=mode;const a=reset(who),seen=new Set();let done=false,steps=0;
 const env={incaActor,incaMind,dist,incaBlockedGoals,time:0,incaRouteAvoid,awakeningRoutes,awakeningRoute,incaLand,preserveGoal:true,speed:.14,moveIncaOutside:(dx,dy)=>{if(!stand(a.x+dx,a.y+dy))return false;a.x+=dx;a.y+=dy;return true;}};
 for(let i=0;i<600;i++){const old={x:a.x,y:a.y};time+=40;env.time=time;
 done=who==='inca'?window.HaigenIncaWalkTo(goal2,40,8,env):autoTravel(goal2,40,8,.14);
 observed(seen,old,a);if(dist(old,a)>.001)steps++;if(done)break;}
 return {done,steps,seen:[...seen].sort(),p:{x:a.x,y:a.y},mem:who==='inca'?im.routeMemory:haigenMind.routeMemory};
}
function choose(who,mode='none'){block=mode;const a=reset(who);return awakeningRoute(goal,8,a);}
function run(){
 const L=window.HaigenRouteLearning;
 const raw={'1,2':{success:4,at:1},'2,3':{success:Infinity,at:1},'3,4':{success:-999,at:5},'4,5':{success:99,at:2},malformed:{success:20,at:3},'5,6':null};
 const valid=L.normalize(raw);if(Object.keys(valid).length!==2||valid['4,5'].success!==20||L.preference(raw,'3,4')!==0||L.preference(raw,'2,3')!==0)throw Error('bad normalization');
 const j=L.begin('a',goal,state);
 if(L.finish(haigenMind,j,'a',goal,state,awakeningRoutes,'haigen:'))throw Error('stationary credited');
 L.step(j,{x:0,y:0},{x:7,y:0});if(L.finish(haigenMind,j,'a',goal,goal,awakeningRoutes,'haigen:'))throw Error('relocation credited');
 return valid;
}
`,c);
const ev=x=>vm.runInContext(x,c);
assert.deepEqual(JSON.parse(JSON.stringify(ev('run()'))),{'1,2':{success:4,at:1},'4,5':{success:20,at:2}});
const unknown=JSON.parse(JSON.stringify(ev("choose('haigen')")));
assert(unknown.length);
const unknownSign=Math.sign(unknown.find(p=>Math.abs(p.y)>20).y);
const force=unknownSign>0?'upper':'lower';
for(let n=1;n<=5;n++){
 const r=JSON.parse(JSON.stringify(ev(`walk('haigen','${force}')`)));
 assert(r.done&&r.steps>25,JSON.stringify(r));assert.deepEqual(Object.keys(r.mem).sort(),r.seen);
 assert(Object.values(r.mem).every(x=>x.success===n));
}
assert.equal(ev('Object.keys(im.routeMemory).length'),0,'unseen sibling got route credit');
const known=JSON.parse(JSON.stringify(ev("choose('haigen')")));
assert.equal(Math.sign(known.find(p=>Math.abs(p.y)>20).y),-unknownSign,'repeat familiarity did not prefer previously walked corridor');
const blocked=JSON.parse(JSON.stringify(ev(`choose('haigen','${force==='upper'?'lower':'upper'}')`)));
assert.equal(Math.sign(blocked.find(p=>Math.abs(p.y)>20).y),unknownSign,'old memory bypassed new collision');
const inca=JSON.parse(JSON.stringify(ev(`walk('inca','${force==='upper'?'lower':'upper'}')`)));
assert(inca.done&&inca.steps>25);assert.deepEqual(Object.keys(inca.mem).sort(),inca.seen);
assert(Object.values(inca.mem).every(x=>x.success===1));
assert(ev('Object.values(haigenMind.routeMemory).every(v=>v.success===5)'));
// Partial old trace plus a relocation into the arrival circle cannot count.
const old=JSON.stringify(ev('haigenMind.routeMemory'));
ev('reset("haigen");block="none";time+=40;autoTravel(goal,40,8,.14);Object.assign(state,goal);time+=40;autoTravel(goal,40,8,.14)');
assert.equal(JSON.stringify(ev('haigenMind.routeMemory')),old);
const incaOld=JSON.stringify(ev('im.routeMemory'));
ev(`reset("inca");block="none";const env2={incaActor,incaMind,dist,incaBlockedGoals,time,incaRouteAvoid,awakeningRoutes,awakeningRoute,incaLand,preserveGoal:true,moveIncaOutside:(dx,dy)=>{incaActor.x+=dx;incaActor.y+=dy;return true;}};window.HaigenIncaWalkTo(goal,40,8,env2);Object.assign(incaActor,goal);window.HaigenIncaWalkTo(goal,40,8,env2)`);
assert.equal(JSON.stringify(ev('im.routeMemory')),incaOld);
// Same cache prefix only, genuine walking, duplicate cap and persisted format.
ev(`const LL=window.HaigenRouteLearning,testMind={routeMemory:{'0,0':{success:20,at:1}}},cache=new Map([['haigen:a',1],['inca:a',2],['amy:a',3]]);const jj=LL.begin('k',{x:7,y:0},{x:0,y:0});LL.step(jj,{x:0,y:0},{x:7,y:0});LL.finish(testMind,jj,'k',{x:7,y:0},{x:7,y:0},cache,'haigen:');`);
assert.equal(ev("testMind.routeMemory['0,0'].success"),20);assert.deepEqual(Array.from(ev('cache.keys()')),['inca:a','amy:a']);
assert(ev('window.HaigenRouteLearning.normalize(JSON.parse(JSON.stringify(haigenMind.routeMemory)))["0,0"].success===5'));
console.log('Sibling successful route learning: actual planner/movers on bounded grid, real observed cells, repeat preference, fresh collision, separate Inca, relocation rejection, bounded cache and save round-trip passed.');
