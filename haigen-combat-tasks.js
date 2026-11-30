'use strict';
window.HaigenCombatTasks={};
window.HaigenCombatTasks.hurtAnimal=function(d,a,damage){
const {animalAlive,state,notify,animalId,animalHp,soundEffect,mindEvent,time,dropMeat,save}=d;
function hurtAnimal(a,damage){
 if(!animalAlive(a))return false;
 if(a.kind==='boar'&&state.story?.stage===4){notify('🐗 Bristleback is helping with the stream quest.');return false}
 const id=animalId(a),hp=Math.max(0,animalHp(a)-damage);soundEffect('hit',a);soundEffect('animal',a);
 mindEvent('defend',a.kind||a.type);
 if(hp>0){
  state.wildlifeHp[id]=hp;a.hitFlash=time+240;
  if(!a.kind){a.scaredUntil=time+1800;a.pause=0}
  notify('💥 '+(a.name||a.type)+' · '+hp+' health remaining');
 }else{
  state.defeatedWildlife[id]=Date.now();delete state.wildlifeHp[id];
  a.hitFlash=0;if(a.kind){a.mode='retreating';a.cooldown=0}
  dropMeat(a);
 }
 save();return true;
}

return hurtAnimal(a,damage);
};
window.HaigenCombatTasks.hitWildlife=function(d){
const {state,beasts,regionalWildlife,animalAlive,dist,hurtAnimal}=d;
function hitWildlife(){
 const equipped=state.equipped;
 if(!['hands','axe','pickaxe'].includes(equipped))return false;
 const reach=equipped==='hands'?65:92;
 const targets=[...beasts,...regionalWildlife].filter(a=>animalAlive(a)&&dist(a,state)<reach).sort((a,b)=>dist(a,state)-dist(b,state));
 if(!targets.length)return false;
 return hurtAnimal(targets[0],equipped==='axe'?3:equipped==='pickaxe'?2:1);
}

return hitWildlife();
};
window.HaigenCombatTasks.autoDefendSelf=function(d){
const {state,time,beasts,regionalWildlife,hostileTypes,animalAlive,dist,renderHotbar,startToolSwing,hurtAnimal,autoPlan}=d;
function autoDefendSelf(){
 if(!state.autonomy||state.resting||state.health<30||time<d.autoDefenseNextAt)return false;
 const threat=[...beasts,...regionalWildlife].filter(a=>
  ((a.kind==='wolf'||a.kind==='boar')||hostileTypes.has(a.type))&&animalAlive(a)&&dist(a,state)<88)
  .sort((a,b)=>dist(a,state)-dist(b,state))[0];
 if(!threat)return false;
 const weapon=state.tools.axe?'axe':state.tools.pickaxe?'pickaxe':'hands';
 if(state.equipped!==weapon){state.equipped=weapon;renderHotbar()}
 if(weapon!=='hands')startToolSwing(weapon);
 hurtAnimal(threat,weapon==='axe'?3:weapon==='pickaxe'?2:1);
 d.autoDefenseNextAt=time+1000;
 autoPlan('defend myself from danger','defense');
 return true;
}

return autoDefendSelf();
};
window.HaigenCombatTasks.takeDamage=function(d,amount,name,venom=false,attacker=null){
const {collapseRemaining,time,state,startHaigenShock,mindEvent,soundEffect,notify,applyPoison,rescueHaigen,save}=d;
function takeDamage(amount,name,venom=false,attacker=null){if(collapseRemaining>0||time-state.lastHitAt<1500)return false;state.lastHitAt=time;d.damageFlashUntil=time+1050;startHaigenShock(attacker);mindEvent('hurt',name);state.health=Math.max(0,state.health-amount);soundEffect('hurt');notify('💥 '+name+' lunged! -'+amount+' health');if(venom)applyPoison();if(state.health<=0)rescueHaigen();save();return true}

return takeDamage(amount,name,venom,attacker);
};
