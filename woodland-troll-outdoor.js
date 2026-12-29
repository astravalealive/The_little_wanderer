/* Outdoor troll routines. Live world dependencies supplied per tick. */
window.HaigenTrollOutdoor=function({farmDimensions,gardenPlot,trollStumpHome,state,caveTrolls,farmTask,frogs,time,blockedBySolid,walkingLakeLevel,dist,atelier,artCart,nicoGround,objects,trollInterests,gardenCropRipe,notify,save,sellPainting,artForSale,trollHabitats,trollFacing,islandDepth,localClue=()=>null,finishLocalClue=()=>false,mind=()=>null,foodSites=()=>[],eatFood=()=>false,meal=()=>{},outcome=()=>{},chooseSite=()=>null,hear=()=>null,decide=()=>null,socialPeer=()=>null,share=()=>false}){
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
 const m=mind(t),n=m?.needs;
 if(t.frogMeal||t.headingHome||n&&n.energy<30&&n.food>=22){return {x:home.x,y:home.y+45,to:'home'};}
 if(n&&n.food<55){
  const sites=foodSites(t),pick=chooseSite(t,sites,'eat');
  if(pick){t.reason=pick.site.fungi!=null?'I’m hungry. I found edible fungi nearby.':pick.reason==='An elf taught me where these berries grow.'?pick.reason:'I’m hungry. I know where there are ripe berries.';return pick.site;}
  // Only locally seen frogs, with the existing ecosystem population floors.
  if(frogs.length>26&&frogs.filter(f=>f.habitat==='pond').length>18&&Date.now()>(state.nextTrollFrogHuntAt||0)&&time>(t.nextFrogHunt||0)&&!caveTrolls.some(q=>q!==t&&(q.goal?.frogId!=null||q.frogMeal))){
   const prey=frogs.filter(f=>f.id!==state.carriedFrogId&&dist(t,f)<260&&[.25,.5,.75].every(k=>!blockedBySolid(t.x+(f.x-t.x)*k,t.y+(f.y-t.y)*k))&&!blockedBySolid(f.x,f.y)&&walkingLakeLevel(f.x,f.y)>=1).sort((a,b)=>dist(t,a)-dist(t,b))[0];
   if(prey){t.reason='I’m hungry and can see a frog.';return {x:prey.x,y:prey.y,frogId:prey.id};}
  }
  // A crop theft is a desperate choice, never arbitrary racial hostility.
  if(n.food<25&&state.gardenTier&&dist(t,gardenPlot)<480&&Date.now()>(state.nextTrollVegRaidAt||0)&&!caveTrolls.some(q=>q.goal?.raid)){
   const task=farmTask();if(task?.pick){state.nextTrollVegRaidAt=Date.now()+600000;t.reason='No wild food nearby. I am desperate enough to risk the garden.';return {...task.goal,raid:{crop:task.crop,k:task.k}};}
  }
 }
 if(n&&n.food>=55&&n.energy>=45&&n.knowledge<65&&time>=(t.soundRetry||0)){
  const p=hear(t);if(p){t.soundRetry=time+24000;t.reason='I heard something unusual.';return {...p,sound:true};}
 }
 if(!t.headingHome&&(!n||n.food>=52&&n.energy>=40)&&(t.stops||0)>0&&Math.random()<.25&&atelier.works.some(artForSale))return {x:artCart.x,y:artCart.y+45,market:true};
 if(t.headingHome||time>(t.outingUntil||Infinity)){
  
  return {x:home.x,y:home.y+45,to:'home'};
 }
 if(time>(t.clueRetry||0)){const clue=localClue(t);if(clue)return clue;}
 const peer=n&&n.company<60&&n.food>=55&&n.energy>=48&&time>=(t.socialRetry||0)?socialPeer(t):null;
 const decision=m?decide(t,!!peer):'scout',sites=[];
 if(peer&&decision==='socialize'){t.reason='I want to hear what a neighbour discovered.';return {x:peer.x,y:peer.y,social:peer.sprite};}
 if(decision==='patrol'&&dist(t,home)<750){
  for(const [dx,dy] of [[150,120],[-100,160],[215,10],[-170,-30],[30,230]]){
   const p={x:home.x+dx,y:home.y+dy,rank:sites.length};
   if(dist(t,p)>45&&nicoGround(p.x,p.y))sites.push(p);
  }
 }
 // Account for local interests, not hidden resources somewhere across the map.
 const items=objects.filter(o=>trollInterests[t.sprite].includes(o.type)&&
  Math.hypot(o.x-t.x,o.y-t.y)<260&&!state.removed.includes(o.id)).sort((a,b)=>dist(t,a)-dist(t,b)).slice(0,8);
 for(const item of items){
  const angle=Math.atan2(t.y-item.y,t.x-item.x);
  const p={x:item.x+Math.cos(angle)*55,y:item.y+Math.sin(angle)*55,item,rank:sites.length};
  if(dist(t,p)>45&&nicoGround(p.x,p.y))sites.push(p);
 }
 for(let i=0;i<8;i++){
  const angle=(i+t.sprite)*Math.PI/4,r=170+(i%2)*50;
  const p={x:t.x+Math.cos(angle)*r,y:t.y+Math.sin(angle)*r,rank:sites.length};
  if(nicoGround(p.x,p.y))sites.push(p);
 }
 const selected=chooseSite(t,sites,decision||'scout');
 if(selected){t.reason=decision==='patrol'?'I’m checking the approaches.':selected.reason;return selected.site;}
 if(sites.length&&!m)return sites[0];
 t.wait=1700;return {x:t.x,y:t.y};
}
function stepWoodlandResident(t,dt){
 const n=mind(t)?.needs;
 if(n&&t.goal&&!t.headingHome&&!t.frogMeal&&!t.goal.food&&!t.goal.raid&&t.goal.frogId==null&&!t.goal.to&&
   (n.food<25||n.energy<30&&n.food>=22)&&time>=(t.urgentRetry||0)){
  t.goal=null;t.leg=null;t.farmRoute=[];t.urgentRetry=time+9000;
 }
 if(!t.goal){t.goal=outdoorGoal(t);t.leg=null;t.goalStarted=time;t.farmRoute=state.gardenTier?trollFarmRoute(t,t.goal):[];}
 const goal=t.goal;if(goal.frogId!=null){if(!goal.huntStarted)goal.huntStarted=time;if(time-goal.huntStarted>45000){t.goal=null;t.leg=null;t.nextFrogHunt=time+120000;return;}const f=frogs.find(q=>q.id===goal.frogId);if(!f||f.id===state.carriedFrogId||(frogs.length<=26||frogs.filter(q=>q.habitat==='pond').length<=18)){t.goal=null;t.nextFrogHunt=time+30000;return;}if(!blockedBySolid(f.x,f.y)&&walkingLakeLevel(f.x,f.y)>=1){goal.x=f.x;goal.y=f.y;}if(!f.hopUntil&&dist(t,f)<9&&!blockedBySolid(f.x,f.y)&&walkingLakeLevel(f.x,f.y)>=1){state.nextTrollFrogHuntAt=Date.now()+600000+Math.random()*900000;frogs.splice(frogs.indexOf(f),1);t.caughtFrog={id:f.id,sex:f.sex,colour:f.colour};t.frogMeal=true;t.headingHome=true;t.goal=null;t.leg=null;return;}}
 if(time-(t.goalStarted??time)>60000){outcome(t,'scout','blocked','woodland-route',goal,'blockedRoute');if(goal.yardClue)t.clueRetry=time+12000;t.goal=null;t.leg=null;t.farmRoute=[];t.detour=-(t.detour||1);return;}
 while(t.farmRoute?.length&&dist(t,t.farmRoute[0])<12){t.farmRoute.shift();t.leg=null;}
 const target=t.farmRoute?.[0]||goal;
 const dx=target.x-t.x,dy=target.y-t.y,range=Math.hypot(dx,dy);
 if(!t.farmRoute?.length&&range<(goal.social?65:goal.to?24:9)){
  if(goal.food){
   t.walking=false;goal.work=(goal.work||0)+dt;if(goal.work<1800)return;
   const eaten=eatFood(t,goal);
   if(eaten==='shared-fungi')t.reason='I ate one mushroom and shared the other with my hungry neighbour.';
   else if(eaten==='fungi')t.reason='I found two edible mushrooms and ate them.';
   else if(eaten){outcome(t,'gather','done','wild-berries',goal,'goodGathering');meal(t,'wild-berries',goal);t.reason='I found ripe berries and ate.';}
   else outcome(t,'gather','blocked',goal.fungi!=null?'woodland-fungi':'wild-berries',goal);
   t.goal=null;t.leg=null;t.wait=700;return;
  }
  if(goal.sound){outcome(t,'scout','observed','sound-area',goal,'dryPath');t.goal=null;t.leg=null;t.wait=1000;return;}
  if(goal.social){
   const q=caveTrolls.find(q=>q.sprite===goal.social);
   if(q&&share(t,q)){t.reason='We exchanged what we found.';t.wait=3800;if(!q.goal?.food&&!q.goal?.raid&&!q.frogMeal)q.wait=Math.max(q.wait||0,3800);}
   else t.wait=800;
   t.socialRetry=time+14000;t.goal=null;t.leg=null;return;
  }
  if(goal.yardClue){
   t.walking=false;goal.work=(goal.work||0)+dt;
   if(goal.work<1400)return;
   finishLocalClue(t,goal);t.goal=null;t.leg=null;t.wait=800;t.clueRetry=time+12000;return;
  }
 if(goal.raid){const {crop,k}=goal.raid;if(gardenCropRipe(crop,k)){state.gardenSlots[crop][k]={ready:0,picked:Date.now()};meal(t,'stolen-vegetable',goal);notify('A hungry troll pinched a vegetable!');save();}t.goal=null;t.leg=null;t.headingHome=true;return;}
  if(goal.to==='home'){t.headingHome=false;t.room='mountain-return';t.goal=null;return;}
  if(goal.market){const work=atelier.works.find(artForSale);if(work&&Math.random()<.7)sellPainting(work,['','','Bram','Pip','Orla','Tor'][t.sprite]);t.wait=4500;t.stops=(t.stops||0)+1;t.goal=null;return;}
  if(goal.to==='habitat'){
   t.room='habitat';const native=trollHabitats[t.sprite];native.pos={x:t.x,y:t.y};native.scuttle=null;
   t.wait=30000+Math.random()*60000;
  }else{
   if(goal.item)t.dir=trollFacing(goal.item.x-t.x,goal.item.y-t.y);
   if(goal.item||goal.rank!==undefined)outcome(t,'scout','observed','woodland-stop',goal,'dryPath');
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
  if(!t.leg){outcome(t,'scout','blocked','woodland-route',goal,'blockedRoute');if(goal.yardClue)t.clueRetry=time+12000;t.goal=null;t.wait=1000;t.detour=-side;return;}
 }
 const lx=t.leg.x-t.x,ly=t.leg.y-t.y,d=Math.hypot(lx,ly),step=Math.min(d,dt*t.speed*.003);
 const nx=t.x+lx/d*step,ny=t.y+ly/d*step;
 if(blockedBySolid(nx,ny)||walkingLakeLevel(nx,ny)<1||islandDepth(nx,ny)<0){outcome(t,'scout','blocked','woodland-route',goal,'blockedRoute');t.leg=null;t.goal=null;t.wait=600;return;}
 t.x=nx;t.y=ny;t.dir=trollFacing(lx,ly);t.walking=true;t.clock+=step*16;
}

return {trollFarmRoute,outdoorGoal,stepWoodlandResident};
};
