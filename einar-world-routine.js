(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenEinarRoutine=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const points=Object.freeze({home:[800,2280],yard:[864,2286],west:[780,2258],east:[915,2245],rest:[864,2332],tools:[937,2320]});
 const MAX=1000000000, examine=1400, retry=700, memoryDays=3;
 const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 const side=s=>s==='west'||s==='east'?s:'';
 const mode=s=>['inspect','yard','rest'].includes(s)?s:'';
 const usage=s=>['via','approach','at','waiting'].includes(s)?s:'via';
 const day=n=>int(n,0,MAX)?n:-1;
 const number=(n,min,max,fallback)=>Number.isFinite(n)&&n>=min&&n<=max?n:fallback;
 const across=s=>s==='west'?'east':'west';
 const ordinaryMode=t=>t>=34&&t<118?'inspect':t>=118&&t<141?'yard':'rest';
 function restore(raw){
  const q=raw?.version===1?raw:{},m=mode(q.mode);
  return {version:1,x:number(q.x,500,1220,points.home[0]),y:number(q.y,1965,2660,points.home[1]),dir:int(q.dir,0,3)?q.dir:0,
   day:day(q.day),mode:m,stage:usage(q.stage),side:side(q.side),flipped:q.flipped===true,
   wait:number(q.wait,0,examine,0),blockedSide:side(q.blockedSide),blockedDay:day(q.blockedDay),
   lastSide:side(q.lastSide),lastDay:day(q.lastDay),inspections:int(q.inspections,0,MAX)?q.inspections:0};
 }
 function remembered(s,d){return !!(s.blockedSide&&s.blockedDay>=0&&d>=s.blockedDay&&d-s.blockedDay<=memoryDays);}
 function tick(s,t,ms,dry,departed=false,override=''){
  if(departed||!Number.isFinite(t)||t<0||!Number.isFinite(ms)||ms<=0)return false;
  const dt=Math.min(50,ms),d=Math.floor(t/180),m=mode(override)||ordinaryMode(t%180);
  if(s.day!==d||s.mode!==m||m==='inspect'&&!s.side){
   s.day=d;s.mode=m;s.stage=m==='inspect'?'via':'approach';s.flipped=false;s.wait=0;
   s.side=m==='inspect'?(remembered(s,d)?across(s.blockedSide):'west'):'';
  }
  if(s.stage==='waiting')return false;
  if(s.stage==='at'){
   if(m==='inspect'&&s.lastDay!==d){
    s.wait=Math.min(examine,s.wait+dt);
    if(s.wait===examine){s.inspections=Math.min(MAX,s.inspections+1);s.lastDay=d;s.lastSide=s.side;}
   }
   return false;
  }
  const target=m==='inspect'?(s.stage==='via'?'yard':s.side):m==='yard'?'tools':'rest';
  const [x,y]=points[target],dx=x-s.x,dy=y-s.y,len=Math.hypot(dx,dy);
  if(len<.01){s.stage=m==='inspect'&&s.stage==='via'?'approach':'at';s.wait=0;return false;}
  const step=Math.min(len,dt*.055),nx=s.x+dx/len*step,ny=s.y+dy/len*step;
  if(!dry(nx,ny)){
   s.wait=Math.min(retry,s.wait+dt);
   if(s.wait===retry){
    if(m==='inspect'&&s.stage==='approach'){
     s.blockedSide=s.side;s.blockedDay=d;
     if(!s.flipped){s.flipped=true;s.side=across(s.side);s.stage='via';s.wait=0;return false;}
    }
    s.stage='waiting';s.wait=0;
   }
   return false;
  }
  s.wait=0;
  s.x=step===len?x:nx;s.y=step===len?y:ny;
  s.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?0:2);
  return true;
 }
 function line(s,t){
  if(remembered(s,Math.floor(t/180)))return s.blockedSide==='west'
   ?'I met a blockage on the west approach. I’m favouring the east path for now.'
   :'I met a blockage on the east approach. I’m favouring the west path for now.';
  if(s.mode==='yard')return 'I keep an eye on the yard, even with the workshop shut.';
  if(s.mode==='rest')return 'I sit out here when the day quietens down.';
  if(s.lastSide)return s.lastSide==='west'?'I walked the west edge to check the yard.':'I walked the east edge to check the yard.';
  return '';
 }
 return {restore,tick,line,points};
});
