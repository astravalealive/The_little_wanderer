(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenWandererRoutine=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const point=(x,y)=>Object.freeze({x,y});
 const stops=Object.freeze({stall:point(1410,930),lane:point(1570,1050),rest:point(1305,990),
  westBend:point(1290,892),westTrail:point(1190,846),
  eastBend:point(1650,1040),eastTrail:point(1780,985)});
 const journeys=Object.freeze({
  westBend:Object.freeze({side:'west',start:55,end:70}),
  westTrail:Object.freeze({side:'west',start:55,end:70}),
  eastBend:Object.freeze({side:'east',start:100,end:119}),
  eastTrail:Object.freeze({side:'east',start:100,end:119})
 });
 // These are existing clear woodland links, not new paths painted onto the world.
 const links=[point(1470,970),point(1470,1010),point(1380,1020),stops.rest,stops.stall,stops.lane,stops.westBend,stops.eastBend];
 const empty=()=>({version:1,site:'',day:-1,prior:'',priorDay:-1});
 const market=k=>k==='stall'||k==='lane',day=t=>Math.floor(t/180);
 const near=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):Infinity;
 function restore(q){
  return q?.version===1&&market(q.site)&&Number.isSafeInteger(q.day)&&q.day>=0&&q.day<=100000000
   ?{version:1,site:q.site,day:q.day,prior:market(q.prior)?q.prior:'',
      priorDay:Number.isSafeInteger(q.priorDay)&&q.priorDay>=0&&q.priorDay<q.day?q.priorDay:-1}:empty();
 }
 function remembered(s,t){
  const current=day(t),same=current===s.day,age=current-(same?s.priorDay:s.day),key=same?s.prior:s.site;
  // A same-day receipt does not drag the merchant away from the current route.
  return market(key)&&age>=1&&age<=3?key:'';
 }
 function stop(s,t){
  if(!Number.isFinite(t)||t<0)return 'stall';
  const phase=t%180;
  // At 171 the dawn fade is halfway; the market walk begins before day rollover.
  if(phase>=144&&phase<171)return 'rest';
  if(phase>=55&&phase<70)return phase<61?'westBend':'westTrail';
  if(phase>=100&&phase<119)return phase<108?'eastBend':'eastTrail';
  if(phase>=171||phase<77)return 'stall';
  return remembered(s,t)||'lane';
 }
 function record(s,t,trader,customer){
  if(!Number.isFinite(t)||t<0||!trader?.ready||near(trader,customer)>=100)return false;
  const key=near(trader,stops.stall)<26?'stall':near(trader,stops.lane)<26?'lane':'';
  if(!key||(s.site===key&&s.day===day(t)))return false;
  if(s.day!==day(t)){s.prior=s.site;s.priorDay=s.day;}
  s.site=key;s.day=day(t);return true;
 }
 // A small reachable detour, with bounded checks and no teleport from old saves.
 function target(pos,goal,dry){
  const remaining=near(pos,goal);
  if(!Number.isFinite(remaining)||remaining>620)return null;
  const clear=p=>{
   const n=Math.max(1,Math.ceil(near(pos,p)/12));
   for(let i=1;i<=n;i++)if(!dry(pos.x+(p.x-pos.x)*i/n,pos.y+(p.y-pos.y)*i/n))return false;
   return true;
  };
  if(clear(goal))return goal;
  let result=null,score=Infinity;
  for(const p of links){
   const left=near(p,goal),leg=near(p,pos),cost=left+leg;
   if(leg<12||left>remaining-16||cost>=score||!clear(p))continue;
   result=p;score=cost;
  }
  return result;
 }
 // Greeting is a stop, not a leash. Conversation can always reopen the shop.
 function greet(a,nearby,open,dt){
  if(open)return true;
  if(!nearby){a.greeting=0;if(a.greetAgain<=0)a.greeted=false;return false;}
  if(!a.greeted&&a.greetAgain<=0){a.greeted=true;a.greeting=2600;a.greetAgain=24000;}
  a.greeting=Math.max(0,(a.greeting||0)-dt);
  return a.greeting>0;
 }
 function trailNews(t,report){
  if(!Number.isFinite(t)||report?.day!==day(t))return '';
  if(report.side==='west')return 'I walked the west trail beyond the cart today.';
  if(report.side==='east')return 'I made it to the far bend in the eastern woods today.';
  return '';
 }
 function line(s,t){
  if(!Number.isFinite(t)||t<0)return '';
  const m=remembered(s,t);
  return m==='stall'?'Trade went well by Inca’s stall. I’m trying it again this afternoon.'
   :m==='lane'?'I’m coming back to the woodland lane this afternoon. We traded there last time.'
   :'Try Inca’s stall in the morning or the woodland lane later. I walk the trails between stops.';
 }
 return {stops,journeys,restore,stop,record,target,line,greet,trailNews};
});
