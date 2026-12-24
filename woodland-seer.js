/* A small, local resident routine. The save keeps bounded work, never transient paths. */
((root,factory)=>{
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenSeerGrove=api;
})(typeof window==='undefined'?globalThis:window,()=>{
 'use strict';
 const point=(x,y)=>Object.freeze({x,y});
 const home=point(-1123,4494);
 const hearth=point(-1187,4474),stone=point(-1168,4515);
 const hearthSeat=point(-1158,4478),stoneVisit=point(-1142,4522);
 const beds=Object.freeze([
  point(-1218,4416),point(-1023,4411),point(-1264,4621),
  point(-995,4610),point(-1245,4331),point(-1031,4324)
 ]);
 // Tend beside, not on top of, the sapling. South entrance stays open.
 const approaches=beds.map(p=>point(p.x+(p.x<home.x?23:-23),p.y+18));
 const between=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const boundedDay=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
 const clean=raw=>{
  const valid=raw?.v===1?raw:null,plants=beds.map((_,i)=>{
   const p=valid?.plants?.[i];
   return boundedDay(p?.day)&&Number.isInteger(p?.stage)&&p.stage>=1&&p.stage<=3?{day:p.day,stage:p.stage}:null;
  });
  const topics=['thor','freyja','freyr','frigg','njord','odin'];
  const heard={};for(const child of ['haigen','inca'])heard[child]=topics.filter(k=>Array.isArray(valid?.heard?.[child])&&valid.heard[child].includes(k));
  return {v:1,plants,heard,lastWork:boundedDay(valid?.lastWork)?valid.lastWork:-1};
 };
 function workSlot(memory,day,open){
  if(memory.lastWork===day)return -1;
  // A different bed starts on a new day before mature paths get another chance.
  const first=beds.findIndex((p,i)=>!memory.plants[i]&&open(p)&&open(approaches[i]));
  if(first>=0)return first;
  let chosen=-1;
  beds.forEach((p,i)=>{
   const q=memory.plants[i];
   if(!q||q.stage>=3||day<=q.day||!open(p)||!open(approaches[i]))return;
   if(chosen<0||q.stage<memory.plants[chosen].stage||q.stage===memory.plants[chosen].stage&&q.day<memory.plants[chosen].day)chosen=i;
  });
  return chosen;
 }
 function create({save,read,stand,danger,rain,route,face,meeting,mind={}}){
  const a={x:home.x,y:home.y,residentRouteKey:'woodland-seer',dir:'down',walking:false,seated:false,tending:false,listening:false,clock:0,task:null,carry:null,wait:0,work:0,stalled:0,acting:'watching the clearing',cycle:0};
  const line=(x,y)=>stand(x,y)&&!danger(x,y);
  function canWalk(a,b){
   const n=Math.max(1,Math.ceil(between(a,b)/9));
   for(let i=1;i<=n;i++)if(!line(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
   return true;
  }
  function reset(wait=0){
   a.task=null;a.path=null;a.work=0;a.stalled=0;a.wait=wait;a.seated=false;a.tending=false;a.listening=false;
  }
  const hearthWeather=(phase,wet)=>wet||phase>=115||phase<7;
  function choose(day,phase){
   const memories=read(),wet=rain()>.72;
   if(hearthWeather(phase,wet)){
    const stop=line(hearthSeat.x,hearthSeat.y)?hearthSeat:home;
    return {key:'rest',at:stop,hold:7400,label:wet?'sheltering by the hearth':'keeping the hearth'};
   }
   const urgent=mind.urgent?.(a,day,phase);
   if(urgent?.at&&line(urgent.at.x,urgent.at.y))return urgent;
   const slot=workSlot(memories,day,p=>line(p.x,p.y));
   if(slot>=0&&mind.canTend?.()!==false)return {key:'tend',slot,at:approaches[slot],hold:4300,label:memories.plants[slot]?'tending a young tree':'planting a tree'};
   const optional=mind.optional?.(a,day,phase);
   if(optional?.at&&line(optional.at.x,optional.at.y))return optional;
   const opts=[{at:stoneVisit,key:'listen',hold:4300,label:'listening by the stones'},
    {at:home,key:'watch',hold:3600,label:'watching the clearing'},
    {at:point(-1123,4550),key:'patrol',hold:3800,label:'checking the approach'}];
   for(let k=0;k<opts.length;k++){const n=opts[a.cycle++%opts.length];if(line(n.at.x,n.at.y))return n;}
   return null;
  }
  function tick(dt,daytime){
   if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(daytime))return;
   dt=Math.min(dt,65);
   const day=Math.floor(daytime/180),phase=(daytime%180+180)%180;
   mind.tick?.(a,dt,day,phase);
   a.walking=false;a.tending=false;a.listening=false;
   const wet=rain()>.72;
   if(a.task?.key==='rest'&&((!hearthWeather(phase,wet)&&!mind.wantsRest?.())||!line(a.task.at.x,a.task.at.y)))reset();
   if(meeting()){a.acting='speaking with a visitor';return;}
   if(a.task&&a.task.key!=='rest'&&((['tend','listen','eat','investigate','socialize'].includes(a.task.key)&&(hearthWeather(phase,wet)||!line(a.task.at.x,a.task.at.y)))||mind.interrupt?.(a,a.task,day,phase)))reset(500);
   a.wait=Math.max(0,a.wait-dt);
   if(a.wait)return;
   if(!a.task){a.task=choose(day,phase);if(!a.task){a.acting='waiting for a safe path';a.wait=2400;return;}}
   const q=a.task;a.acting=q.label;
   if(between(a,q.at)<=8&&canWalk(a,q.at)){
    if(q.key==='rest'&&q.at===hearthSeat){
     // This is a stationary pose, not a teleport or a time advance.
     a.work=Math.min(320,a.work+dt);
     a.seated=a.work>=320;
     a.dir='left';
     if(a.seated){a.acting=wet?'waiting out the rain by the hearth':'resting by the hearth';mind.rest?.(a,dt,day,phase);}
     return;
    }
    a.work+=dt;
    if(q.key==='tend'){
     a.tending=true;
     a.dir=beds[q.slot].x<a.x?'left':'right';
    }
    if(q.key==='listen'){
     // Hold the stone pose only after reaching the real listening spot.
     a.listening=true;
     a.dir='left';
    }
    if(a.work<q.hold)return;
    if(q.key==='tend'&&boundedDay(day)){
     const memory=read(),old=memory.plants[q.slot],plant=beds[q.slot];
     if(memory.lastWork!==day&&line(plant.x,plant.y)&&(!old||old.stage<3&&day>old.day)){
      memory.plants[q.slot]={day,stage:old?old.stage+1:1};memory.lastWork=day;
      mind.complete?.(a,{...q,at:plant,stage:memory.plants[q.slot].stage},day);save(memory);
     }
    }
    if(q.key!=='tend')mind.complete?.(a,q,day);
    reset(1300);return;
   }
   if(!a.path)a.path=canWalk(a,q.at)?[q.at]:route(q.at,6,a)||[];
   while(a.path.length&&between(a,a.path[0])<3)a.path.shift();
   const p=a.path[0];
   if(p){
    const d=between(a,p),step=Math.min(d,dt*.058),x=a.x+(p.x-a.x)*step/d,y=a.y+(p.y-a.y)*step/d;
    if(line(x,y)){
     a.dir=face(x-a.x,y-a.y);a.x=x;a.y=y;a.walking=true;a.clock+=dt;a.stalled=0;return;
    }
   }
   if((a.stalled+=dt)>1100){a.acting='waiting for a safe path';mind.blocked?.(a,q);reset(2900);}
  }
  return {actor:a,tick};
 }
 // One optional round trip for an existing bird. The curve is sampled from
 // the saved resident clock, so reload never restarts the flight at its origin.
 const groveLanding=point(home.x-107,home.y+12);
 const visits=Object.freeze({leg:8400,stay:4500});
 const totalVisit=visits.leg*2+visits.stay;
 const readVisit=raw=>{
  const day=boundedDay(raw?.day)?raw.day:-1;
  const asClock=v=>Number.isFinite(v)&&v>=0&&v<=9e13?v:null;
  const start=day<0?null:asClock(raw?.start),cut=asClock(raw?.cut);
  return {day,start,cut:start!==null&&cut!==null&&cut>=start&&cut-start<visits.leg+visits.stay?cut:null};
 };
 const blend=(a,b,t)=>a+(b-a)*t;
 const clamp01=v=>Math.max(0,Math.min(1,v));
 function travelBird(from,to,t,returning=false){
  const step=clamp01(t),arc=step<.5?step*2:(1-step)*2;
  return {x:blend(from.x,to.x,step),y:blend(from.y,to.y,step),
   lift:blend(from.lift,to.lift,step)+Math.min(from.crown??135,to.crown??135)*arc,
   face:to.x>=from.x?1:-1,pose:step<.075?'takeoff':step>.925?'land':'fly',age:step*visits.leg,returning};
 }
 function groveBird(raw,now,origin){
  const visit=readVisit(raw);
  if(!Number.isFinite(now)||visit.start===null||now<visit.start)return null;
  const age=now-visit.start,land={...groveLanding,lift:14};
  if(visit.cut!==null&&now>=visit.cut){
   const cutAge=visit.cut-visit.start;
   const from=cutAge<visits.leg?travelBird(origin,land,cutAge/visits.leg):land;
   const duration=Math.max(550,between(from,origin)/.52);
   const elapsed=now-visit.cut;
   return elapsed>=duration?null:travelBird(from,origin,elapsed/duration,true);
  }
  if(age>=totalVisit)return null;
  if(age<visits.leg)return travelBird(origin,land,age/visits.leg);
  if(age<visits.leg+visits.stay)return {...land,face:-1,age:age-visits.leg,pose:age-visits.leg<1600?'idle':'preen'};
  return travelBird(land,origin,(age-visits.leg-visits.stay)/visits.leg,true);
 }
 return {home,hearth,hearthSeat,stone,beds,approaches,clean,create,readVisit,groveBird,travelBird,visits,groveLanding};
});
