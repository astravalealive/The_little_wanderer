'use strict';
window.HaigenResourceTasks=function(d){
const {state,woodCarryLimit,woodlandDetails,looseWoodReady,canPlaceScenery,campsiteProtected,dist,startHaigenAction,save,autoPlan,autoTravel,collectLooseWood,autoTarget,startToolSwing,harvest,gainWood,autoExplore,collectStonePiece,cottage,autoCampSpot,spendCampWood,mindWrite,breakBoulder}=d;
function autoGatherWood(dt){
 if(state.twigs<3&&state.wood>=5){state.wood--;state.twigs+=2;startHaigenAction('craft',500);save();return true}
 if(state.wood>=woodCarryLimit-1)return false;
 const logs=woodlandDetails.filter(o=>looseWoodReady(o)&&canPlaceScenery(o)&&!campsiteProtected(o)&&dist(o,state)<1700)
  .sort((a,b)=>dist(a,state)-dist(b,state));
 if(logs.length){
  const log=logs[0];autoPlan('collect fallen wood without cutting living trees','fallen:'+log.seed);
  if(dist(state,log)>83)autoTravel(log,dt,83,.12);
  else{collectLooseWood(log);d.pause=420}
  return true;
 }
 if(state.tools.axe){
  const tree=autoTarget('tree');
  if(tree){autoPlan('chop timber with my axe','axe-tree:'+tree.id);
   if(dist(state,tree)>115)autoTravel(tree,dt,115,.12);
   else{const n=(Number(state.treeHits[tree.id])||0)+1;state.treeHits[tree.id]=n;startToolSwing('axe');d.pause=470;
    if(n>=3){delete state.treeHits[tree.id];harvest(tree);gainWood(4);state.twigs+=2;state.autoSteps++;save()}}
   return true;
  }
 }
 autoPlan('search for fallen branches','fallen-search');
 if(!d.waypoint||dist(state,d.waypoint)<95)d.waypoint=autoExplore();
 if(d.waypoint)autoTravel(d.waypoint,dt,95,.12);
 return true;
}
function autoMineStone(dt){
 const drops=state.stoneDrops.filter(o=>dist(o,state)<1750).sort((a,b)=>dist(a,state)-dist(b,state));
 if(drops.length){
  const piece=drops[0];
  autoPlan('pick up the stone pieces I broke free','mine-pickup:'+piece.id);
  if(dist(piece,state)>67){autoTravel(piece,dt,67,.12);return true}
  collectStonePiece(piece);state.autoSteps++;d.pause=350;return true;
 }
 if(!state.tools.pickaxe){
  // The first crude flint pickaxe must NOT require stone you cannot gather yet.
  const wood=state.wood+(state.woodStorageTier?state.woodStored:0);
  if(wood<5||state.twigs<3){autoGatherWood(dt);return true}
  autoPlan('make my first pickaxe from wood and flint','craft-pickaxe');
  if(dist(state,cottage)>185){autoTravel(autoCampSpot(),dt,170,.13);return true}
  if(spendCampWood(5)){state.twigs-=3;state.tools.pickaxe=1;startHaigenAction('craft',1000);
   mindWrite('I finally made a pickaxe. Now I can break the big boulders and collect the pieces.','growth');
   state.autoSteps++;save();}
  d.pause=1000;return true;
 }
 const boulder=autoTarget('rock');
 if(boulder){
  autoPlan('mine a boulder with my pickaxe','mine:'+boulder.id);
  if(dist(state,boulder)>99){autoTravel(boulder,dt,99,.115);return true}
  breakBoulder(boulder);d.pause=460;state.autoSteps++;return true;
 }
 autoPlan('search for a safe mining place','mining-search');
 if(!d.waypoint||dist(state,d.waypoint)<100)d.waypoint=autoExplore();
 if(d.waypoint)autoTravel(d.waypoint,dt,95,.12);
 return true;
}


return {autoGatherWood,autoMineStone};
};
