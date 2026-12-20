'use strict';

// Development only. Feed from real resident movement after each footing update,
// never from a route plan, collision survey, player camera, or debug teleport.
const site=require('./site-survey.json');
const width=24;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const key=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(v);
const safeDay=v=>Number.isSafeInteger(v)&&v>=0;
const finitePosition=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const pad=p=>distance(p,site.west)<=width?'west':distance(p,site.east)<=width?'east':null;
const crossing=site.existingCrossings[1];
const finishSide={west:'east',east:'west'};
const minDistance=900, maxGapMs=1000, maxStep=40, freshness=6;

function observeDetour(prior,p,checks){
 if(!finitePosition(p)||!key(p.resident)||!key(p.task)||!safeDay(p.day)||!Number.isFinite(p.t)||
    p.t<0||p.autonomous!==true||p.outdoors!==true||!checks.dry(p.x,p.y))return {track:null};
 const snapshot={x:p.x,y:p.y,t:p.t,day:p.day};
 const side=pad(p);
 const start=()=>({track:side?{resident:p.resident,task:p.task,startSide:side,
   position:snapshot,metDeck:false,distance:0}:null});
 if(!prior||prior.resident!==p.resident||prior.task!==p.task)return start();
 const old=prior.position,dt=p.t-old.t,step=distance(old,p);
 if(dt<=0||dt>maxGapMs||step>maxStep||p.day<old.day||p.day-old.day>1||
    !checks.drySegment(old,p))return start();
 const metDeck=prior.metDeck||(Math.abs(p.y-crossing)<=18&&checks.stonewardDeck(p.x,p.y));
 const walked=prior.distance+step;
 if(side===finishSide[prior.startSide]){
  if(metDeck&&walked>=minDistance){
   return {track:null,receipt:{resident:p.resident,day:p.day,from:prior.startSide,to:side,
    via:'stoneward',distance:Math.round(walked)}};
  }
  return start();
 }
 return {track:{...prior,position:snapshot,metDeck,distance:walked}};
}

function recentNeed(rows,resident,day){
 if(!key(resident)||!safeDay(day)||!Array.isArray(rows))return null;
 const days=new Set(rows.filter(r=>r&&r.resident===resident&&safeDay(r.day)&&r.day<=day&&
   day-r.day<=freshness&&r.via==='stoneward'&&['west','east'].includes(r.from)&&finishSide[r.from]===r.to&&
   Number.isFinite(r.distance)&&r.distance>=minDistance).map(r=>r.day));
 return days.size>=2?'long-detour':null;
}

module.exports={observeDetour,recentNeed};
