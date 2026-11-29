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
