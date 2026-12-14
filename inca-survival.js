/* Inca survival priorities and daily needs decisions. */
window.HaigenIncaSurvival=function(dt,a,m,n,{siblingTalk,sharedEncounter,campDanger,campsiteFire,dist,incaLand,incaWalkTo,incaRemember,save,berryReady,state,objects,gatheringPose,gardenPlot,farmWork,siblingLeisureTick,incaChooseActivity,nightStrength,campMealRecipe,cookCampMeal,incaArtTick,nightForage=false,finishNightForage=()=>{},sleepCycle}){
const dark=nightStrength(),directed=!!a.activity?.directed||nightForage;
 if(a.room||!a.ready)return false;
 if(dark>.60&&(!directed||!sleepCycle.canContinue(n.energy,n.health,n.hunger))){
  if(!a.activity?.directed)a.activity=null;
  if(n.hunger<23&&m.inventory.berries>0){m.inventory.berries--;n.hunger=Math.min(100,n.hunger+15);save();return true;}
  return false;
 }
 if(dark>.60&&a.activity?.directed&&!campDanger(a.x,a.y))return incaChooseActivity(dt,a,m);
 if(siblingTalk&&sharedEncounter(dt,a,m))return true;
 if(a.foodPause>0){a.foodPause-=dt;a.moving=false;return true;}
 if(a.napping||n.energy<32){if(campDanger(a.x,a.y)){a.napping=false;a.napGoal=null;}else{a.activity=null;if(!a.napping){const f=campsiteFire();if(!a.napGoal&&f?.lit&&dist(a,f)<650&&n.energy>12){for(const ang of [Math.PI/2,Math.PI,0,Math.PI*1.5]){const p={x:f.x+Math.cos(ang)*105,y:f.y+Math.sin(ang)*105};if(incaLand(p.x,p.y)&&!campDanger(p.x,p.y)){a.napGoal=p;break;}}}if(a.napGoal&&n.energy>12&&(a.napTravel=(a.napTravel||0)+dt)<18000&&!incaWalkTo(a.napGoal,dt,18))return true;a.napping=true;a.napGoal=null;a.napTravel=0;}a.moving=false;m.thought='A little nap will do me good.';if(n.energy>=78){a.napping=false;m.thought='I feel refreshed.';}return true;}}
 if(n.hunger<85&&m.inventory.berries>0){m.inventory.berries--;n.hunger=Math.min(100,n.hunger+15);incaRemember(m,'Sweet berries! Just what I needed.','food');a.foodPause=1200;a.moving=false;save();return true;}
 if(n.hunger<65&&!campDanger(a.x,a.y)&&dist(a,gardenPlot)<450){const meals=[['food',1,42],['eggs',2,24],['vegetables',2,22],['berries',3,16]];const meal=meals.find(([k,c])=>Number.isFinite(state[k])&&state[k]>=c);if(meal){const [k,c,gain]=meal;state[k]-=c;n.hunger=Math.min(100,n.hunger+gain);incaRemember(m,'Had something to eat from our camp supplies.','food');a.foodPause=1200;a.moving=false;save();return true;}}
 if(n.energy>40&&n.hunger>65&&state.food<3&&!campDanger(a.x,a.y)){const fire=campsiteFire();const recipe=campMealRecipe(true);if(fire?.lit&&recipe&&dist(a,fire)<650&&performance.now()>=(a.nextCookAttempt||0)){if(dist(a,fire)>105){a.cookTravel=(a.cookTravel||0)+dt;if(a.cookTravel<15000){m.thought='I should prepare a meal for camp.';incaWalkTo(fire,dt,95);return true;}a.cookTravel=0;a.nextCookAttempt=performance.now()+30000;}else{const label=cookCampMeal(true);a.cookTravel=0;if(!label)return false;a.nextCookAttempt=performance.now()+15000;a.foodPause=1500;a.moving=false;gatheringPose(true,1200);incaRemember(m,'I cooked '+label+' for our camp.','food');save();return true;}}else a.cookTravel=0;}
 if(n.energy>40&&n.hunger>65&&!campDanger(a.x,a.y)&&dist(a,gardenPlot)<1800&&farmWork(a,dt,true))return true;
 if(n.hunger<80||m.inventory.berries<2||nightForage){
  if(!a.berryGoal||!berryReady(a.berryGoal)||state.removed.includes(a.berryGoal.id)){
   a.berryGoal=null;
   const now=performance.now();
   if(now>=(a.nextBerrySearch||0)){
    a.nextBerrySearch=now+750;
    let nearest=700;
    for(const o of objects){
     if(o.type!=='bush')continue;
     const distance=dist(a,o);
     if(distance>=nearest||!berryReady(o)||state.removed.includes(o.id)||m.harvested[o.id]>state.daytime)continue;
     nearest=distance;a.berryGoal=o;
    }
   }
  }
  if(a.berryGoal){
   const o=a.berryGoal;
   if(incaWalkTo(o,dt,65)){if(!berryReady(o)||state.removed.includes(o.id)){a.berryGoal=null;a.berryTime=0;return true;}state.harvestedAt[o.id]=Date.now();gatheringPose(true);m.inventory.berries+=2;m.harvested[o.id]=state.daytime+30;incaRemember(m,'Found a lovely patch of berries.','foraging');a.berryGoal=null;a.berryTime=0;a.foodPause=1600;if(nightForage)finishNightForage();save();}
   else {a.berryTime=(a.berryTime||0)+dt;if(a.berryTime>18000){m.harvested[o.id]=state.daytime+10;a.berryGoal=null;a.berryTime=0;}}
   return true;
  }
 }

 if(dark>.60)return false;
 if(incaArtTick?.(dt,a,m,n))return true;
 if(siblingLeisureTick(dt,true))return true;
 if(sharedEncounter(dt,a,m))return true;
 return incaChooseActivity(dt,a,m);

};
