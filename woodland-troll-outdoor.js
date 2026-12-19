/* Outdoor troll routines. Live world dependencies supplied per tick. */
window.HaigenTrollOutdoor=function({farmDimensions,gardenPlot,trollStumpHome,state,caveTrolls,farmTask,frogs,time,blockedBySolid,walkingLakeLevel,dist,atelier,artCart,nicoGround,objects,trollInterests,gardenCropRipe,notify,save,sellPainting,artForSale,trollHabitats,trollFacing,islandDepth,localClue=()=>null,finishLocalClue=()=>false}){
function trollFarmRoute(t,goal){
 const {w,h}=farmDimensions(),x=gardenPlot.x,y=gardenPlot.y,inside=p=>Math.abs(p.x-x)<w*.40&&Math.abs(p.y-y)<h*.35;
 const gate=sign=>({x,y:y+sign*h*.51}),inner=sign=>({x,y:y+sign*h*.28});
 const sign=t.y<y?-1:1;
 if(inside(t)&&!inside(goal))return [inner(sign),gate(sign)];
 if(!inside(t)&&inside(goal))return [gate(sign),inner(sign)];
 return [];
}
function outdoorGoal(t){
 const home=trollStumpHome;
 if(state.gardenTier&&!t.headingHome&&!t.frogMeal&&Date.now()>(state.nextTrollVegRaidAt||0)&&!caveTrolls.some(q=>q.goal?.raid)&&Math.random()<.08){
 const task=farmTask();if(task?.pick){state.nextTrollVegRaidAt=Date.now()+600000+Math.random()*900000;return {...task.goal,raid:{crop:task.crop,k:task.k}};}
 }
 if(t.frogMeal)return {x:home.x,y:home.y+45,to:'home'};
 if(frogs.length>26&&frogs.filter(f=>f.habitat==='pond').length>18&&Date.now()>(state.nextTrollFrogHuntAt||0)&&time>(t.nextFrogHunt||0)&&!caveTrolls.some(q=>q!==t&&(q.goal?.frogId!=null||q.frogMeal))){const prey=frogs.filter(f=>f.id!==state.carriedFrogId&&!blockedBySolid(f.x,f.y)&&walkingLakeLevel(f.x,f.y)>=1).sort((a,b)=>dist(t,a)-dist(t,b))[0];if(prey)return {x:prey.x,y:prey.y,frogId:prey.id};}
 if(!t.headingHome&&(t.stops||0)>0&&Math.random()<.25&&atelier.works.some(artForSale))return {x:artCart.x,y:artCart.y+45,market:true};
 if(t.headingHome||time>(t.outingUntil||Infinity)){
  
  return {x:home.x,y:home.y+45,to:'home'};
 }
 if(time>(t.clueRetry||0)){const clue=localClue(t);if(clue)return clue;}
 if(Math.random()<.35){for(let i=0;i<24;i++){const x=100+Math.random()*3650,y=100+Math.random()*2900;if(nicoGround(x,y))return {x,y};}}
 const items=objects.filter(o=>trollInterests[t.sprite].includes(o.type)&&
  Math.hypot(o.x-t.x,o.y-t.y)<480&&!state.removed.includes(o.id));
 const item=items[Math.floor(Math.random()*items.length)];
 const angle=Math.random()*Math.PI*2,r=item?55:160+Math.random()*320;
 const x=(item?.x??t.x)+Math.cos(angle)*r,y=(item?.y??t.y)+Math.sin(angle)*r;return nicoGround(x,y)?{x,y,item}:{x:t.x,y:t.y};
}
function stepWoodlandResident(t,dt){
 if(!t.goal){t.goal=outdoorGoal(t);t.leg=null;t.goalStarted=time;t.farmRoute=state.gardenTier?trollFarmRoute(t,t.goal):[];}
 const goal=t.goal;if(goal.frogId!=null){if(!goal.huntStarted)goal.huntStarted=time;if(time-goal.huntStarted>45000){t.goal=null;t.leg=null;t.nextFrogHunt=time+120000;return;}const f=frogs.find(q=>q.id===goal.frogId);if(!f||f.id===state.carriedFrogId||(frogs.length<=26||frogs.filter(q=>q.habitat==='pond').length<=18)){t.goal=null;t.nextFrogHunt=time+30000;return;}if(!blockedBySolid(f.x,f.y)&&walkingLakeLevel(f.x,f.y)>=1){goal.x=f.x;goal.y=f.y;}if(!f.hopUntil&&dist(t,f)<9&&!blockedBySolid(f.x,f.y)&&walkingLakeLevel(f.x,f.y)>=1){state.nextTrollFrogHuntAt=Date.now()+600000+Math.random()*900000;frogs.splice(frogs.indexOf(f),1);t.caughtFrog={id:f.id,sex:f.sex,colour:f.colour};t.frogMeal=true;t.headingHome=true;t.goal=null;t.leg=null;return;}}
 if(time-(t.goalStarted??time)>60000){if(goal.yardClue)t.clueRetry=time+12000;t.goal=null;t.leg=null;t.farmRoute=[];t.detour=-(t.detour||1);return;}
 while(t.farmRoute?.length&&dist(t,t.farmRoute[0])<12){t.farmRoute.shift();t.leg=null;}
 const target=t.farmRoute?.[0]||goal;
 const dx=target.x-t.x,dy=target.y-t.y,range=Math.hypot(dx,dy);
 if(!t.farmRoute?.length&&range<(goal.to?24:9)){
  if(goal.yardClue){
   t.walking=false;goal.work=(goal.work||0)+dt;
   if(goal.work<1400)return;
   finishLocalClue(t,goal);t.goal=null;t.leg=null;t.wait=800;t.clueRetry=time+12000;return;
  }
 if(goal.raid){const {crop,k}=goal.raid;if(gardenCropRipe(crop,k)){state.gardenSlots[crop][k]={ready:0,picked:Date.now()};notify('A troll pinched a vegetable!');save();}t.goal=null;t.leg=null;t.headingHome=true;return;}
  if(goal.to==='home'){t.headingHome=false;t.room='mountain-return';t.goal=null;return;}
  if(goal.market){const work=atelier.works.find(artForSale);if(work&&Math.random()<.7)sellPainting(work,['','','Bram','Pip','Orla','Tor'][t.sprite]);t.wait=4500;t.stops=(t.stops||0)+1;t.goal=null;return;}
  if(goal.to==='habitat'){
   t.room='habitat';const native=trollHabitats[t.sprite];native.pos={x:t.x,y:t.y};native.scuttle=null;
   t.wait=30000+Math.random()*60000;
  }else{
   if(goal.item)t.dir=trollFacing(goal.item.x-t.x,goal.item.y-t.y);
   t.stops=(t.stops||0)+1;t.wait=1500+Math.random()*5500;
  }
  t.goal=null;return;
 }
 if(!t.leg||Math.hypot(t.leg.x-t.x,t.leg.y-t.y)<1){
  const angle=Math.atan2(dy,dx),side=t.detour||1;
  t.leg=null;
  for(const offset of [0,.55,-.55,1.10,-1.10,1.57,-1.57,2.2,-2.2]){
   const a=angle+offset*side,r=Math.min(range,34);
   if([.25,.5,.75,1].every(f=>!blockedBySolid(t.x+Math.cos(a)*r*f,t.y+Math.sin(a)*r*f))){
    t.leg={x:t.x+Math.cos(a)*r,y:t.y+Math.sin(a)*r};break;
   }
  }
  if(!t.leg){if(goal.yardClue)t.clueRetry=time+12000;t.goal=null;t.wait=1000;t.detour=-side;return;}
 }
 const lx=t.leg.x-t.x,ly=t.leg.y-t.y,d=Math.hypot(lx,ly),step=Math.min(d,dt*t.speed*.003);
 const nx=t.x+lx/d*step,ny=t.y+ly/d*step;
 if(blockedBySolid(nx,ny)||walkingLakeLevel(nx,ny)<1||islandDepth(nx,ny)<0){t.leg=null;t.goal=null;t.wait=600;return;}
 t.x=nx;t.y=ny;t.dir=trollFacing(lx,ly);t.walking=true;t.clock+=step*16;
}

return {trollFarmRoute,outdoorGoal,stepWoodlandResident};
};
