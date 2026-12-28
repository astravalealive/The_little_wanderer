(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenWandererRoutine=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const point=(x,y)=>Object.freeze({x,y});
 const stops=Object.freeze({stall:point(1410,930),lane:point(1570,1050),rest:point(1305,990),
  westBend:point(1290,892),westTrail:point(860,1250),
  eastBend:point(1650,1040),eastTrail:point(2050,700),campWest:point(515,2115),campEast:point(2585,1530),campWestBackup:point(425,2205),campEastBackup:point(2585,2025)});
 // Exact dry approach legs surveyed on the existing Midgard terrain.
 const settlementRoute=Object.freeze([point(3100,630),point(3855.923946,646.173256),point(3100,630),stops.eastTrail]);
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
  // Leave the stall after an early trading window, even with a recent sale.
  if(phase>=16&&phase<39)return phase<23?'westBend':'westTrail';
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
  if(!Number.isFinite(remaining)||remaining>760)return null;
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
 function settlementNews(t,report){
  if(!Number.isFinite(t)||report?.day!==day(t)||report.status!=='returned'||report.visited!==true)return '';
  const name=({'troll-bram':'Bram','troll-pip':'Pip','troll-orla':'Orla','troll-tor':'Tor'})[report.peer];
  return 'I walked the eastern trail to the troll forecourt and returned safely.'+(name?' I exchanged news with '+name+'.':' I found nobody in reach there.');
 }
 const campKey=k=>['campWest','campEast','campWestBackup','campEastBackup'].includes(k);
 const cap=(v,a,b,f)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):f;
 const int=(v,a,b,f)=>Math.floor(cap(v,a,b,f));
 const night=t=>Number.isFinite(t)&&t>=0&&t%180>=144&&t%180<171;
 function provision(raw){
  const v=raw?.version===1?raw:{},stamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000?n:-1,c=v.camp;
  return {version:1,gold:int(v.gold,0,Number.MAX_SAFE_INTEGER,24),meals:int(v.meals,0,4,2),
   berries:int(v.berries,0,6,0),wood:int(v.wood,0,4,2),food:cap(v.food,0,100,67),sleep:cap(v.sleep,0,100,72),
   litDay:stamp(v.litDay),mealDay:stamp(v.mealDay),lastCamp:campKey(v.lastCamp)?v.lastCamp:'',lastCampDay:stamp(v.lastCampDay),
   camp:campKey(c?.key)&&stamp(c.day)>=0?{key:c.key,day:c.day,until:cap(c.until,c.day*180,c.day*180+171,0),warmAt:cap(c.warmAt,0,c.day*180+171,0)}:null};
 }
 function camps(t){return day(t)%2===0?['campWest','campEast','campWestBackup','campEastBackup']:['campEast','campWest','campEastBackup','campWestBackup'];}
 function activeCamp(v,t){
  const c=v?.camp;return night(t)&&campKey(c?.key)&&c.day===day(t)?c:null;
 }
 function flame(v,t){const c=activeCamp(v,t);return !!c&&c.until>t;}
 function pay(v,n){if(!Number.isSafeInteger(n)||n<1||v.gold<n)return false;v.gold-=n;return true;}
 function earn(v,n){if(Number.isSafeInteger(n)&&n>0)v.gold=Math.min(Number.MAX_SAFE_INTEGER,v.gold+n);}
 function tend(v,t,elapsed,arrived,key,wet){
  const ms=cap(elapsed,0,150,0);
  v.food=Math.max(0,v.food-ms*.000043);
  v.sleep=arrived?Math.min(100,v.sleep+ms*.00068):Math.max(0,v.sleep-ms*.000055);
  if(!night(t)||!arrived||!campKey(key)){v.camp=null;return '';}
  const d=day(t);let c=activeCamp(v,t),event='';
  if(!c||c.key!==key){v.camp=c={key,day:d,until:0,warmAt:0};v.lastCamp=key;v.lastCampDay=d;}
  if(wet)c.until=0;
  if(!wet&&!flame(v,t)&&v.wood>0&&v.litDay!==d){
   v.wood--;v.litDay=d;c.until=Math.min(d*180+171,t+19);event='fire';
  }
  if(v.food<76&&v.mealDay!==d&&v.meals){
   if(!c.warmAt)c.warmAt=t+(flame(v,t)?.43:.20);
   if(t>=c.warmAt){
    v.meals--;v.mealDay=d;v.food=Math.min(100,v.food+(flame(v,t)?52:42));c.warmAt=0;return 'meal';
   }
   return event||'warming';
  }
  return event;
 }
 function snack(v){if(v.food>44||v.berries<3)return false;v.berries-=3;v.food=Math.min(100,v.food+27);return true;}
 function line(s,t){
  if(!Number.isFinite(t)||t<0)return '';
  const m=remembered(s,t);
  return m==='stall'?'Trade went well by Inca’s stall. I’m trying it again this afternoon.'
   :m==='lane'?'I’m coming back to the woodland lane this afternoon. We traded there last time.'
   :'Try Inca’s stall in the morning or the woodland lane later. I walk the trails between stops.';
 }
 return {stops,settlementRoute,journeys,restore,stop,record,target,line,greet,trailNews,settlementNews,provision,camps,campKey,activeCamp,flame,pay,earn,tend,snack};
});
