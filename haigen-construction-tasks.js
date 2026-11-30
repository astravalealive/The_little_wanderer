'use strict';
window.HaigenConstructionTasks={};
window.HaigenConstructionTasks.autoBuildTrailProject=function(d,dt){
const {nextHaigenTrailProject,placementAllowed,state,autoPlan,autoStand,dist,autoTravel,startHaigenAction,mindWrite,think,save}=d;
function autoBuildTrailProject(dt){
 const project=nextHaigenTrailProject();
 if(!project||!placementAllowed(project.x,project.y))return false;
 const cost=project.kind==='trailLantern'?{wood:3,stone:2,twigs:1}:{wood:3,stone:1,twigs:1};
 if(state.wood<cost.wood||state.stone<cost.stone||state.twigs<cost.twigs)return false;
 autoPlan('build the '+project.name.toLowerCase(),'build-trail:'+project.name);
 const approach=[{x:project.x+90,y:project.y+55},{x:project.x-85,y:project.y+38},{x:project.x,y:project.y+102}].find(p=>autoStand(p.x,p.y))||project;
 if(dist(state,approach)>84){autoTravel(approach,dt,84,.11);return 'travelling'}
 startHaigenAction('craft',1100);
 state.wood-=cost.wood;state.stone-=cost.stone;state.twigs-=cost.twigs;
 state.structures.push({id:'haigen-'+Date.now()+'-'+project.kind,kind:project.kind,
  x:project.x,y:project.y,lit:true,haigenProject:project.name});
 state.autoSteps++;
 mindWrite('I built the '+project.name.toLowerCase()+'. Travellers will have a safer path now.','achievement');
 think('I made something that will stay here!',4500,true);
 save();return 'built';
}



return autoBuildTrailProject(dt);
};
window.HaigenConstructionTasks.build=function(d,i){
const {recipes,campsiteFire,interactFishRoast,close,dist,state,cottage,notify,campStages,availableCampWood,firstFire,clamp,rand,WORLD_MIN,WORLD,placementAllowed,spendCampWood,save,startHaigenAction,equipTool,mindEvent,memory}=d;
function build(i){let r=recipes[i];if(!r)return;if(r.kind==='fishMeal'){const f=campsiteFire();if(interactFishRoast(f))close();return}if(window.__gloamAddon?.craftLocked(r))return;if(['salve','tea','mushroomMeal','meal','eggMeal','fishMeal','meatMeal','antidote','vegetableMeal'].includes(r.kind)&&dist(state,cottage)>270&&!state.structures.some(f=>f.kind==='campfire'&&dist(state,f)<160)){notify('🔥 Return to camp or a campfire to prepare this.');return}if(campStages.some(t=>t.kind===r.kind)&&campStages[state.campTier]?.kind!==r.kind){notify('🔒 Finish the current home upgrade first.');return}const herbTotal=Object.values(state.herbs).reduce((a,b)=>a+b,0);if(availableCampWood()<r.wood||state.stone<r.stone||state.berries<(r.berries||0)||state.mushrooms<(r.mushrooms||0)||state.eggs<(r.eggs||0)||state.fish<(r.fish||0)||state.rawMeat<(r.rawMeat||0)||state.vegetables<(r.vegetables||0)||state.medicinalMushrooms<(r.medicinalMushrooms||0)||herbTotal<(r.herbs||0)||state.twigs<(r.twigs||0)||state.leaves<(r.leaves||0)){notify('Not enough materials yet!');return}let firstBuild;const portable=['salve','tea','mushroomMeal','eggMeal','fishMeal','meatMeal','antidote','vegetableMeal','axe','torch','shovel','pickaxe','net','meal'].includes(r.kind)||campStages.some(t=>t.kind===r.kind);if(!portable){firstBuild=r.kind==='shelter'&&!state.structures.some(q=>q.kind==='shelter')?{x:cottage.x+35,y:cottage.y-10}:r.kind==='campfire'&&!state.structures.some(q=>q.kind==='campfire')?firstFire:{x:clamp(state.x+rand(70,125),WORLD_MIN+100,WORLD-100),y:clamp(state.y+rand(55,105),WORLD_MIN+100,WORLD-100)};if(!placementAllowed(firstBuild.x,firstBuild.y)){notify('Choose clear ground away from farms and paths.');return;}}spendCampWood(r.wood);state.stone-=r.stone;state.berries-=r.berries||0;state.mushrooms-=r.mushrooms||0;state.eggs-=r.eggs||0;state.fish-=r.fish||0;state.rawMeat-=r.rawMeat||0;state.vegetables-=r.vegetables||0;state.medicinalMushrooms-=r.medicinalMushrooms||0;state.twigs-=r.twigs||0;state.leaves-=r.leaves||0;let need=r.herbs||0;for(const k of Object.keys(state.herbs)){const used=Math.min(need,state.herbs[k]);state.herbs[k]-=used;need-=used;if(!need)break}if(window.__gloamAddon?.crafted(r)){close();save();return}if(['salve','tea','mushroomMeal','eggMeal','fishMeal','meatMeal','antidote','vegetableMeal'].includes(r.kind)){startHaigenAction('cook',1100);if(r.kind==='salve')state.potions++;else if(r.kind==='antidote')state.antidotes++;else state.food++;close();notify(r.name+' prepared!');save();return}if(['axe','torch','shovel','pickaxe','net'].includes(r.kind)){state.tools[r.kind]++;equipTool(r.kind);close();notify(r.name+' crafted!');save();return}if(r.kind==='meal'){state.food++;startHaigenAction('cook',1100);close();notify('🍲 Meal prepared!');save();return}if(campStages.some(t=>t.kind===r.kind)){state.campTier++;d.previewTier=0;mindEvent('build',r.name);state.structures=state.structures.filter(q=>!campStages.some(t=>t.kind===q.kind));memory('🏡 Haigen upgraded the campsite: '+r.name+'!');close();notify('✨ New home built! Another plan has been unlocked.');save();return}state.structures.push({kind:r.kind,x:firstBuild.x,y:firstBuild.y,...(r.kind==='campfire'?{lit:false,loaded:false,fuel:0}:{})});if(r.kind==='shelter')memory('🏕️ Haigen built his first woodland shelter in the clearing!');if(r.kind==='campfire')memory('🔥 Haigen laid a stone-ring fire pit for his first camp!');mindEvent('build',r.name);if(!state.quests.home){state.quests.home=true;memory('Haigen built his first woodland structure!')}close();notify(`${r.name} built!`);save()}
return build(i);
};
window.HaigenConstructionTasks.upgradeFarm=function(d,...unused){
const {state,farmPlans,homesteadCost,relocateFarmStructures,gardenGrowthMs,save}=d;
function upgradeFarm(){const t=state.gardenTier+1;if(t<2||t>5||!farmPlans()[t])return false;const i=t-1;if(!homesteadCost([0,10,16,24,32][i],[0,4,7,10,14][i],[0,2,4,6,8][i]))return false;state.gardenTier=t;relocateFarmStructures();state.gardenReadyAt=Math.min(state.gardenReadyAt,Date.now()+gardenGrowthMs());save();return true;}

return upgradeFarm();
};
