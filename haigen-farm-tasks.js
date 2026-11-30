'use strict';
window.HaigenFarmTasks={};
window.HaigenFarmTasks.harvestGarden=function(d,crop,k,inca=false){
const {gardenCrops,gardenCropRipe,gardenCapacity,gatheringPose,state,save}=d;
function harvestGarden(crop,k,inca=false){
 crop=crop||gardenCrops.find(c=>gardenCropRipe(c));if(!gardenCrops.includes(crop))return false;
 if(k===undefined)k=Array.from({length:gardenCapacity()},(_,i)=>i).find(i=>gardenCropRipe(crop,i));
 if(!gardenCropRipe(crop,k))return false;
 gatheringPose(inca);state.vegetables++;state.gardenSeeds[crop]=(state.gardenSeeds[crop]||0)+1;state.gardenSlots[crop][k]={ready:0,picked:Date.now()};save();return true;
}

return harvestGarden(crop,k,inca);
};
window.HaigenFarmTasks.gardenPlant=function(d,crop,k){
const {state,gardenCrops,gardenEmptySlot,gardenCapacity,farmOccupied,gardenCropGrowth,save}=d;
function gardenPlant(crop,k){
 if(!state.gardenTier||!gardenCrops.includes(crop)||!(state.gardenSeeds[crop]>0))return false;
 if(k===undefined)k=gardenEmptySlot(crop);
 if(!Number.isInteger(k)||k<0||k>=gardenCapacity()||farmOccupied(k))return false;
 state.gardenSeeds[crop]--;state.gardenSlots[crop][k]={ready:Date.now()+gardenCropGrowth(crop),picked:0};save();return true;
}

return gardenPlant(crop,k);
};
window.HaigenFarmTasks.farmTask=function(d){
const {state,gardenCrops,gardenCapacity,gardenCropRipe,gardenEmptySlot,farmCropPoint}=d;
function farmTask(){if(!state.gardenTier)return null;for(const pick of [true,false])for(const crop of gardenCrops){const k=pick?Array.from({length:gardenCapacity()},(_,i)=>i).find(i=>gardenCropRipe(crop,i)):state.gardenSeeds[crop]>0?gardenEmptySlot(crop):undefined;if(k!==undefined)return {crop,k,pick,goal:farmCropPoint(crop,k)};}return null;}

return farmTask();
};
window.HaigenFarmTasks.farmWork=function(d,actor,dt,inca=false){
const {time,state,farmPlans,dist,gardenPlot,upgradeFarm,notify,farmTask,incaWalkTo,farmDimensions,autoResetNav,independentAgenda,autoPlan,autoTravel,harvestGarden,gardenPlant,incaRemember,save}=d;
function farmWork(actor,dt,inca=false){if(!inca&&time<d.farmRouteCooldown)return false;if(!inca&&state.gardenTier>0&&state.gardenTier<5&&farmPlans()[state.gardenTier+1]&&dist(actor,gardenPlot)<100&&upgradeFarm()){notify('Haigen expanded the farm using his blueprint.');return true;}const task=farmTask();if(!task||state.vegetables>=30)return false;const {crop,k,pick,goal}=task;const label=(pick?'Harvest ':'Plant ')+crop;if(inca){state.incaMind.thought=label;if(!incaWalkTo(goal,dt,28))return true;}else{const {w,h}=farmDimensions();const inside=Math.abs(actor.x-gardenPlot.x)<w*.40&&Math.abs(actor.y-gardenPlot.y)<h*.35;const gate={x:gardenPlot.x,y:gardenPlot.y+(actor.y<gardenPlot.y?-1:1)*h*.49};const entry={x:gardenPlot.x,y:gardenPlot.y+(actor.y<gardenPlot.y?-1:1)*h*.28};const id=crop+':'+k+':'+pick;if(!d.farmRouteAttempt||d.farmRouteAttempt.id!==id)d.farmRouteAttempt={id,at:time,gate,entry,stage:inside?2:0};const a=d.farmRouteAttempt;if(time-a.at>22000){d.farmRouteCooldown=time+90000;d.farmRouteAttempt=null;autoResetNav();d.autoDestination=null;state.autoFreeJob=null;independentAgenda.remaining=0;return false;}autoPlan(label,'farm-bed');if(a.stage<2){if(autoTravel(a.stage===0?a.gate:a.entry,dt,12))a.stage++;return true;}if(!autoTravel(goal,dt,28))return true;d.farmRouteAttempt=null;}if(pick?harvestGarden(crop,k,inca):gardenPlant(crop,k)){if(inca){actor.foodPause=1400;actor.moving=false;incaRemember(state.incaMind,label,'farming');}else{state.autoSteps++;d.autoPause=1000;}save();}return true;}

return farmWork(actor,dt,inca);
};
