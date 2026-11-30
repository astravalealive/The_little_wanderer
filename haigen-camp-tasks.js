'use strict';
window.HaigenCampTasks=function(d){
const {dist,state,cottage,fireLoaded,nightStrength,autoPlan,autoTravel,lightCampfire,loadCampfire,woodStoreLimit,woodPlot,save,notify,chickenNest,gardenSowChoice,gardenRipe,gardenPlot,gardenPlant,harvestGarden,autoCampSpot,startHaigenAction}=d;
function autoFireChore(dt){
 if(dist(state,cottage)>510)return false;
 const f=state.structures.find(f=>f.kind==='campfire'&&dist(f,cottage)<510&&f.lit!==true&&(fireLoaded(f)?(nightStrength()>.35||state.food<2):state.woodStorageTier&&state.woodStored>=3));
 if(!f)return false;
 autoPlan(fireLoaded(f)?'light the campfire':'load the campfire','fire');
 if(dist(state,f)>100){autoTravel(f,dt,100);return true}
 if(fireLoaded(f))lightCampfire(f);else loadCampfire(f);
 d.pause=1200;return true;
}
function autoCampChores(dt){
 if(dist(state,cottage)>510)return false;
 if(state.woodStorageTier&&state.wood>=9&&state.woodStored<woodStoreLimit()){
  autoPlan('store the spare firewood','store');
  if(dist(state,woodPlot)>112){autoTravel(woodPlot,dt,112);return true}
  const n=Math.min(state.wood-3,woodStoreLimit()-state.woodStored);
  if(n>0){state.wood-=n;state.woodStored+=n;state.autoSteps++;save();notify('📦 Haigen stored '+n+' wood.')}
  return true;
 }
 if(state.coopTier&&state.nestEggs>=2&&state.eggs<10){
  autoPlan('collect eggs from the chicken coop','eggs');
  if(dist(state,chickenNest)>78){autoTravel(chickenNest,dt,78);return true}
  const n=state.nestEggs;state.nestEggs=0;state.eggs+=n;state.autoSteps++;save();notify('🥚 Haigen collected '+n+' eggs.');return true;
 }
 if(state.gardenTier&&gardenSowChoice()&&!gardenRipe()){
 autoPlan('sow vegetable seeds','garden');if(dist(state,gardenPlot)>115){autoTravel(gardenPlot,dt,115);return true}if(gardenPlant(gardenSowChoice()))state.autoSteps++;return true;
 }
 if(state.gardenTier&&gardenRipe()&&state.vegetables<30){
  autoPlan('harvest the kitchen garden','garden');
  if(dist(state,gardenPlot)>115){autoTravel(gardenPlot,dt,115);return true}
  if(harvestGarden())state.autoSteps++;
  return true;
 }
 if(state.food<2&&(state.rawMeat>=1||state.vegetables>=3||state.eggs>=2||state.fish>=1||state.mushrooms>=3||state.berries>=6)){
  autoPlan('cook meals at camp','cook');
  if(dist(state,cottage)>225){autoTravel(autoCampSpot(),dt,175);return true}
  const options=[['rawMeat',1,'campfire roast'],['vegetables',3,'garden stew'],['eggs',2,'fried eggs'],['mushrooms',3,'mushroom stew'],['berries',3,'berry meal']];
  const selected=options.find(([resource,count])=>(state[resource]||0)>=count);
  if(selected){state[selected[0]]-=selected[1];state.food++;startHaigenAction('cook',900);state.autoSteps++;save();notify('🍲 Haigen cooked '+selected[2]+'.')}
  return true;
 }
 return false;
}

return {autoFireChore,autoCampChores};
};
