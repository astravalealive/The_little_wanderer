(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenSleepCycle=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
 const blend=(a,b,t)=>a+(b-a)*t;
 function applyEnergy(energy,dt,dark,{inca=false,sleeping=false,active=false}={}){
  const light=bound(Number.isFinite(dark)?dark:0,0,1);
  const dayLoss=inca?.000047:.000068,nightLoss=inca?.000123:.000168;
  const effort=active?1.28:1;
  const rate=sleeping?blend(inca?.0028:.006,inca?.00080:.00135,light):-blend(dayLoss,nightLoss,light)*effort;
  return bound((Number.isFinite(energy)?energy:100)+bound(Number.isFinite(dt)?dt:0,0,250)*rate,0,100);
 }
 function windDown(dark,{directed=false,busy=false,safe=true}={}){
  return dark>=.60&&safe&&!directed&&!busy;
 }
 function holdAtNight(dark,{directed=false,busy=false,safe=true}={}){
  return dark>.27&&safe&&!directed&&!busy;
 }
 function canContinue(energy,health,hunger){return energy>17&&health>=58&&hunger>19;}
 return {applyEnergy,windDown,holdAtNight,canContinue};
});
