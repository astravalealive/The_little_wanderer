/* Haigen autonomous job selection. */
window.HaigenSelectJob=function(now,{state,haigenMind,gardenRipe,nextHaigenTrailProject,haigenAIPlan,livingJobScore,haigenAI}){
  const choices=[];
  const add=(kind,weight)=>{if(weight>0)choices.push({kind,weight})};
  if(state.stone<8)add('mine',3);
  if(state.tools.shovel&&state.energy>52&&state.health>70&&state.hunger>42&&now>state.digNextAt)add('dig',.95+haigenMind.curiosity/130);
  if(!state.tools.pickaxe)add('forge',2);
  if(state.food<4&&(state.fish||state.rawMeat||state.eggs>=2||state.mushrooms>=3||state.berries>=3))add('cook',3);
  if(state.fishingRod&&state.fish<4)add('fish',2.7);
  if(state.gardenTier&&gardenRipe())add('garden',2.1);
  if(state.wood<8&&state.tools.axe)add('wood',2.5);
  if(nextHaigenTrailProject()&&state.wood>=3&&state.stone>=2&&state.twigs>=1)add('build',2.6);
  if(state.tools.net&&state.carriedFrogId>=0)add('net',4);
  else if(state.tools.net&&state.frogsReleased<4&&state.energy>65)add('net',1.4);
  if(Object.values(state.tools).some(q=>!q))add('craft',1.9);
  if(state.story?.stage<6&&state.energy>47)add('story',1.6+haigenMind.curiosity/65);
  if(state.energy>45)add('observe',1.8+haigenMind.curiosity/65);
  add('friends',1.6+haigenMind.kindness/70);
  add('explore',2.4+haigenMind.curiosity/46);
  const history=Array.isArray(haigenMind.recentJobs)?haigenMind.recentJobs:[];
  const failed=haigenMind.failedJobs||{};
  const available=choices.filter(choice=>!(failed[choice.kind]>now));
  const pool=available.length?available:choices;
  haigenAIPlan(pool);
  const weighted=pool.map(choice=>({...choice,weight:livingJobScore(choice)*(history.includes(choice.kind)?.25:1)}));
  let pick=Math.random()*weighted.reduce((total,choice)=>total+choice.weight,0);
  let selected=weighted[weighted.length-1]?.kind||'explore';
  for(const choice of weighted){pick-=choice.weight;if(pick<=0){selected=choice.kind;break}}
  const proposal=haigenAI.proposal;
  if(proposal&&proposal.expires>Date.now()&&state.health>=75&&state.energy>=65&&state.hunger>=70&&pool.some(c=>c.kind===proposal.job)){selected=proposal.job;haigenAI.proposal=null;haigenMind.lastModelReason=proposal.reason;}
  haigenMind.recentJobs=[selected,...history].slice(0,3);
 return selected;
};
