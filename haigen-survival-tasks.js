'use strict';
window.HaigenSurvivalTasks={};
window.HaigenSurvivalTasks.applyPoison=function(d){
const {collapseRemaining,state,notify,save}=d;
function applyPoison(){
 if(collapseRemaining>0)return;
 state.poisonMs=Math.max(state.poisonMs,85000);
 notify('🟢 Poisoned! Prepare an antidote at camp.');save();
}

return applyPoison();
};
window.HaigenSurvivalTasks.rescueHaigen=function(d){
const {state,notify,save}=d;
function rescueHaigen(){
 if(d.collapseRemaining>0)return;
 state.health=0;state.poisonMs=0;d.poisonTick=0;d.collapseRemaining=1900;
 state.rescuePending=true;
 state.autonomy=false;state.resting=false;d.autoDestination=null;
 notify('💤 Haigen passed out! Skölli is coming to help…');save();
}

return rescueHaigen();
};
window.HaigenSurvivalTasks.updateSurvival=function(d,dt){
const {leaveSkiffBehind,state,cottage,time,beasts,mindEvent,notify,memory,save,rescueHaigen}=d;
function updateSurvival(dt){
 if(d.collapseRemaining>0){
  d.collapseRemaining=Math.max(0,d.collapseRemaining-dt);
  if(d.collapseRemaining===0){
   leaveSkiffBehind();state.x=cottage.x;state.y=cottage.y+85;state.health=22;state.rescuePending=false;
   state.energy=Math.min(state.energy,30);state.poisonMs=0;
   state.hunger=Math.max(20,state.hunger);state.lastHitAt=time;
   for(const b of beasts){b.mode='retreating';b.cooldown=15000}
   mindEvent('rescue');notify('🦊 Skölli dragged Haigen back to camp! Be more cautious out there.');
   memory('🦊 Skölli rescued Haigen after he collapsed and brought him safely home.');save();
  }
  return;
 }
 if(state.health<=0){rescueHaigen();return}
 if(state.poisonMs>0){
  state.poisonMs=Math.max(0,state.poisonMs-dt);d.poisonTick+=dt;
  while(d.poisonTick>=2500&&state.poisonMs>0){
   d.poisonTick-=2500;d.damageFlashUntil=Math.max(d.damageFlashUntil,time+420);state.health=Math.max(0,state.health-2);
   if(state.health<=0){rescueHaigen();return}
  }
  if(state.poisonMs===0){d.poisonTick=0;notify('🌿 The poison has worn off.')}
 }
}

return updateSurvival(dt);
};
window.HaigenSurvivalTasks.curePoison=function(d){
const {state,startHaigenAction,notify,save}=d;
function curePoison(){
 if(state.poisonMs<=0)return false;
 if(state.antidotes>0){state.antidotes--;state.poisonMs=0;d.poisonTick=0;startHaigenAction('medicine',880);notify('🧪 Antidote used! Poison cured.');save();return true}
 notify('🟢 Craft an antidote from herbs and medicinal mushrooms at camp.');return false;
}

return curePoison();
};
window.HaigenSurvivalTasks.eatFood=function(d){
const {state,notify,startHaigenAction,save}=d;
function eatFood(){if(state.hunger>=100){notify('🍲 Haigen is already full!');return}let gain=0;if(state.food>0){state.food--;gain=42}else if(state.eggs>=2){state.eggs-=2;gain=24}else if(state.vegetables>=2){state.vegetables-=2;gain=22}else if(state.berries>=3){state.berries-=3;gain=16}else{notify('🥕 Gather berries, eggs or vegetables, or prepare a meal.');return}state.hunger=Math.min(100,state.hunger+gain);startHaigenAction('eat',820);notify('🍲 Tummy filled! +'+gain+' hunger.');save()}

return eatFood();
};
window.HaigenSurvivalTasks.healSelf=function(d){
const {curePoison,state,notify,startHaigenAction,save}=d;
function healSelf(){if(curePoison())return true;if(state.poisonMs>0&&state.potions<=0)return false;if(state.health>=100){notify('❤️ No healing needed.');return false}if(state.potions>0){state.potions--;state.health=Math.min(100,state.health+45);startHaigenAction('medicine',880);notify('🌿 Applied woodland salve! +45 health.');save();return true}notify('🌿 Make a woodland salve at the cooking station to treat injuries.');return false}

return healSelf();
};
window.HaigenSurvivalTasks.toggleRest=function(d){
const {state,campDanger,notify,save,homeInside,dist,cottage,mindEvent}=d;
function toggleRest(){if(!state.resting&&campDanger(state.x,state.y)){notify('⚠️ Enemies nearby! Find somewhere safe before sleeping.');return}if(state.resting){state.resting=false;notify('🌤️ Haigen wakes up. Apparently the ground is still there.');save();return}if(state.campTier>=2?!homeInside:dist(state,cottage)>125){notify('💤 Return to your home to sleep.');return}state.resting=true;mindEvent('rest');state.autonomy=false;d.autoDestination=null;notify('💤 Haigen settles down at home.');save()}

return toggleRest();
};
