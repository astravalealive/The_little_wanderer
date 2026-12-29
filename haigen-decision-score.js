/* Haigen learned job preferences and decision scoring. */
window.HaigenLivingJobScore=function(choice,{livingBrain,state,nightStrength,livingInner,livingAmbitionTable}){
const b=livingBrain(),k=choice.kind,skill=b.skills[k]||{},experience=(skill.success||0)+(skill.failure||0);
 let weight=choice.weight*(1+(Number(b.preferences[k])||0)*.14);
 weight*=experience?(.75+.65*((skill.success||0)+1)/(experience+2)):1.12;
 const risky=['explore','story','observe','net','fish'].includes(k);
 if(risky){
  const readiness=Math.min(state.health,state.energy,state.hunger)/100;
  weight*=Math.max(.15,readiness*(state.food>0?1.2:.7));
  if(nightStrength()>.5)weight*=.45;
 }
 if(k==='cook'&&state.food<2)weight*=2;
 if(k==='friends'&&state.fun<50)weight*=1.8;
 if(k==='wood'&&state.wood<4)weight*=1.6;
 const inner=livingInner(),e=inner.emotions,a=inner.ambition;
 if(a&&livingAmbitionTable()[a.kind]?.steps.includes(k))weight*=a.progress[k]?1.25:2.2;
 if(k==='friends')weight*=1+e.loneliness/65;
 const advice=(inner.advice||[]).find(x=>x.kind===k&&Date.now()-x.at<86400000);if(advice)weight*=advice.caution?.55:1.45;
 if(risky)weight*=Math.max(.25,1-e.fear/120);
 if(k==='observe'||k==='friends')weight*=1+e.frustration/100;
 return Math.max(0,weight);

};

// Session-local display evidence from the existing planner, not a second planner.
// No saved fields, external logging, new random draws or action side effects.
window.HaigenDecisionTrace=(()=>{
 let current=null,last=null;
 const needNames={recover:'Recover',rest:'Rest',eat:'Eat',heal:'Heal',explore:'Explore',observe:'Observe'};
 const planNames={build:'Build',chores:'Camp chores',adventure:'Adventure',forage:'Gather food for camp'};
 const modes={weighted:'Weighted choice',food:'Food preparation takes priority',survival:'Survival takes priority over adventure',directed:'Player request'};
 const finitePercent=n=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(100,n)):null;
 const evidence=s=>({health:finitePercent(s.health),energy:finitePercent(s.energy),food:finitePercent(s.hunger),poisoned:Number.isFinite(s.poisonMs)&&s.poisonMs>0});
 const regionName=v=>typeof v==='string'?v.slice(0,64):'woodland';
 const need=(kind,region,s)=>({kind,region:regionName(region),urgency:['recover','rest','eat','heal'].includes(kind)?'urgent':'ordinary',evidence:evidence(s)});
 function observe(kind,region,s){if(!Object.hasOwn(needNames,kind))return;if(!current||current.kind!==kind||current.region!==regionName(region))current=need(kind,region,s);}
 function plan(kind,region,s,weights,drawn,chosen,reason){
  if(!Object.hasOwn(needNames,kind)||!Object.hasOwn(planNames,drawn)||!Object.hasOwn(planNames,chosen)||!Object.hasOwn(modes,reason))return;
  const candidates=Array.isArray(weights)?weights.slice(0,weights[3]?.kind==='forage'?4:3).filter(w=>w&&Object.hasOwn(planNames,w.kind)&&typeof w.weight==='number'&&Number.isFinite(w.weight)&&w.weight>=0).map(w=>({kind:w.kind,weight:w.weight})):[];
  last={need:need(kind,region,s),candidates,drawn,chosen,reason};
 }
 function directed(chosen){if(Object.hasOwn(planNames,chosen))last={need:null,candidates:[],drawn:null,chosen,reason:'directed'};}
 function snapshot(){return {current:current?{...current,evidence:{...current.evidence}}:null,last:last?{...last,need:last.need?{...last.need,evidence:{...last.need.evidence}}:null,candidates:last.candidates.map(x=>({...x}))}:null};}
 function labels(){return {needs:{...needNames},plans:{...planNames},reasons:{...modes}};}
 return Object.freeze({observe,plan,directed,snapshot,labels});
})();
