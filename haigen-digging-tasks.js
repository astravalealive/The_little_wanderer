'use strict';
window.HaigenDiggingTasks=function(d){
const {state,homeInside,trollStumpInside,seeded,validDigSpot,autoResetNav,autoPlan,dist,autoTravel,renderHotbar,playerMotion,startHaigenAction,recordDigPatch,findEinarPouch,terrainAt,soundEffect,notify,memory,diggingArtifactFind,think,save}=d;
function autoDiggingTick(dt,job,finish){
 const now=Date.now();
 if(!state.tools.shovel||state.energy<48||state.health<64||state.hunger<36||homeInside||trollStumpInside)
  return finish('Digging can wait until I have the energy and a safe spot.');
 if(!job.target){
  let chosen=null;
  for(let i=0;i<28;i++){
   const a=seeded(state.autoSteps*17+i*23+Math.floor(now/60000))*Math.PI*2;
   const r=115+seeded(state.autoSteps*61+i*47+7)*340;
   const x=state.x+Math.cos(a)*r,y=state.y+Math.sin(a)*r;
   if(validDigSpot(x,y)){chosen={x,y};break}
  }
  if(!chosen)return finish('I looked for a good digging site, but the ground was not suitable.');
  job.target=chosen;autoResetNav();
 }
 autoPlan('investigate the soil with my shovel','dig-site');
 if(dist(state,job.target)>39){
  autoTravel(job.target,dt,35,.13);return true;
 }
 if(!job.startedDigging){job.startedDigging=now;job.lastScoop=0;job.scoops=0}
 if(now-job.startedDigging>10000)return finish('I finished examining this patch of ground.');
 if(now-job.lastScoop>920&&job.scoops<3){
  if(!job.lastScoop||now-job.lastScoop>920){
   job.lastScoop=now;job.scoops++;
   state.equipped='shovel';renderHotbar();
   playerMotion.dir='down';playerMotion.moving=false;
   startHaigenAction('shovel',800);
   if(job.scoops===1)recordDigPatch(state.x,state.y+15);
  }
 }
 if(job.scoops>=3&&now-job.lastScoop>880){
  digGround('shovel',true);
  state.autoSteps++;
  state.digNextAt=now+180000+Math.random()*240000;
  return finish('I turned over some earth to see what the woodland was hiding.');
 }
 return true;
}

function digGround(tool,autonomous=false){if(tool==='shovel'&&findEinarPouch())return;const ground=terrainAt(state.x,state.y),rocky=ground==='highlands',wet=ground==='marsh'||ground==='shore';if(tool==='shovel'&&rocky){soundEffect('swing');notify('⛏️ The highland stone is too hard for a shovel.');return}if(tool==='pickaxe'&&!rocky&&ground!=='grove'){soundEffect('swing');notify('🥄 This soil is soft. Try the shovel here.');return}
const cell=Math.floor(state.x/75)+':'+Math.floor(state.y/75),key=tool+':'+cell,last=Number(state.excavations[key])||0;if(Date.now()-last<45000){notify('🕳️ This patch was just worked. Try another spot!');return}
state.excavations[key]=Date.now();
if(tool==='shovel')recordDigPatch(state.x,state.y+15);
soundEffect(tool==='pickaxe'?'metal':'dig');const roll=Math.random();let found,qty=1;
if(tool==='shovel'){if(wet){found=roll<.70?'clay':roll<.92?'stone':'quartz';qty=found==='clay'?2:1}else{found=roll<.55?'stone':roll<.78?'flint':roll<.96?'clay':'quartz';qty=found==='stone'?2:1}}
else if(rocky){found=roll<.36?'stone':roll<.58?'iron':roll<.78?'copper':roll<.94?'quartz':'crystal';qty=found==='stone'?3:1}
else{found=roll<.50?'stone':roll<.73?'flint':roll<.88?'copper':roll<.98?'quartz':'crystal';qty=found==='stone'?2:1}
if(found==='stone')state.stone=(state.stone||0)+qty;
else state.minerals[found]=(state.minerals[found]||0)+qty;
const label={stone:'🪨 Stone',clay:'🧱 Clay',flint:'🔹 Flint',iron:'⚙️ Iron ore',copper:'🟠 Copper ore',quartz:'💎 Quartz',crystal:'✨ Strange crystal'}[found];notify((tool==='shovel'?'🥄 Dug up ':'⛏️ Mined ')+qty+' '+label+'!');if(found==='crystal'&&!state.discoveries.includes('Strange crystal')){state.discoveries.push('Strange crystal');memory('✨ Haigen unearthed a mysterious crystal in the '+ground+'.')}
if(tool==='shovel'){
 const relic=diggingArtifactFind(state.x,state.y);
 if(relic){notify('🏺 Rare find: '+relic+'!');think('I found something old! I wonder who left it here.',4500,true)}
}
save()}

return {autoDiggingTick,digGround};
};
