(function(root,factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.HaigenEmberForge=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const ORE_LIMIT=12,BAR_LIMIT=6,HUNGER_BREAK_MS=9000,MEALS_LIMIT=1000000000;
 const phases=Object.freeze({
  fetch:{ms:1460,next:'carry',line:'Dave is collecting iron from the ore bins.'},
  carry:{ms:9200,next:'heat',line:'Dave is carrying iron to the forge.'},
  heat:{ms:3300,next:'hammer',line:'Brokkr is heating the charge.'},
  hammer:{ms:4300,next:'quench',line:'Brokkr is working the iron at the anvil.'},
  quench:{ms:5200,next:'rack',line:'Sindri is cooling the bar at the trough.'},
  rack:{ms:9200,next:'return',line:'Sindri is carrying the finished bar to the racks.'},
  return:{ms:7900,next:'idle',line:'The bar is racked. Sindri is walking back to the forge.'}
 });
 const idle={
  brokkr:[704,346],sindri:[514,351],dave:[999,596],watch:[766,632]
 };
 // Waypoints stay inside actual chamber openings. Keep the two cart lanes staggered.
 const fetch=[idle.dave,[981,562],[955,513]];
 const carry=[fetch.at(-1),[938,553],[882,553],[682,549],[638,449],[638,406],[599,351]];
 const returnDave=[carry.at(-1),[639,405],[648,445],[673,561],[882,567],[969,574],idle.dave];
 const heat=[idle.brokkr,[718,333],[716,315]];
 const hammer=[heat.at(-1),[716,342],[661,332]];
 const smithHome=[hammer.at(-1),[686,341],idle.brokkr];
 const quench=[idle.sindri,[535,371],[710,376],[823,354]];
 const rack=[quench.at(-1),[754,373],[666,396],[650,552],[881,550],[982,552],[1106,515]];
 const returnSindri=[rack.at(-1),[987,547],[884,548],[651,544],[646,456],[639,403],[620,375],[545,376],idle.sindri];
 const paths={fetch,carry,returnDave,heat,hammer,smithHome,quench,rack,returnSindri};
 function count(v,max){return Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;}
 function clean(raw){
  if(!raw||raw.version!==1)return {version:1,ore:3,bars:0,completed:0,phase:'idle',elapsed:0};
  const phase=Object.prototype.hasOwnProperty.call(phases,raw.phase)?raw.phase:'idle';
  return {version:1,ore:count(raw.ore,ORE_LIMIT),bars:count(raw.bars,BAR_LIMIT),
   completed:count(raw.completed,1000000),phase,elapsed:phase==='idle'?0:count(raw.elapsed,phases[phase].ms-1)};
 }
 function tick(work,dt){
  if(!Number.isFinite(dt)||dt<=0)return false;
  // A regular frame supplies at most 50 ms. The larger bound also lets tests fast-forward.
  let left=Math.min(dt,120000),changed=false;
  while(left>0){
   if(work.phase==='idle'){
    if(work.ore<=0||work.bars>=BAR_LIMIT)break;
    work.ore--;work.phase='fetch';work.elapsed=0;changed=true;
   }
   const stage=phases[work.phase],spend=Math.min(left,stage.ms-work.elapsed);
   work.elapsed+=spend;left-=spend;
   if(work.elapsed<stage.ms)break;
   if(work.phase==='rack'){
    work.bars=Math.min(BAR_LIMIT,work.bars+1);
    work.completed=Math.min(1000000,work.completed+1);
   }
   work.phase=stage.next;work.elapsed=0;changed=true;
  }
  return changed;
 }
 function donate(work,inventory){
  if(!work||!inventory||!Number.isSafeInteger(inventory.iron)||inventory.iron<1||!Number.isSafeInteger(work.ore)||work.ore<0||work.ore>=ORE_LIMIT)return false;
  inventory.iron--;work.ore++;return true;
 }
 function describe(work){
  return phases[work.phase]?.line||(work.bars>=BAR_LIMIT?'The rack is full. The smiths are keeping the furnace banked.':
   work.ore<=0?'The forge is waiting for iron.':'The smiths are ready for the next charge.');
 }
 function at(path,t,cargo){
  const spans=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1]));
  const distance=spans.reduce((a,b)=>a+b,0);
  let left=Math.max(0,Math.min(1,t))*distance;
  for(let i=0;i<spans.length;i++){
   if(left>spans[i]&&i+1<spans.length){left-=spans[i];continue;}
   const a=path[i],b=path[i+1],u=left/spans[i],dx=b[0]-a[0],dy=b[1]-a[1];
   return {x:a[0]+u*dx,y:a[1]+u*dy,dir:Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'front':'back',
    moving:t>0&&t<1,gait:t*distance,cargo};
  }
 }
 const still=(p,dir='front',cargo)=>({x:p[0],y:p[1],dir,moving:false,gait:0,cargo});
 function poses(work){
  const id=work.phase,e=work.elapsed,f=id==='idle'?0:e/phases[id].ms;
  let a=still(idle.brokkr,'left'),b=still(idle.sindri,'right'),c=still(idle.dave),w=still(idle.watch,'back');
  if(id==='fetch')c=at(fetch,f);
  if(id==='carry')c=at(carry,f,'ore');
  if(id==='heat'||id==='hammer'||id==='quench'){
   const homeTime=e+(id==='heat'?0:id==='hammer'?phases.heat.ms:phases.heat.ms+phases.hammer.ms);
   c=at(returnDave,Math.min(1,homeTime/9200));
  }
  if(id==='heat')a=at(heat,Math.min(1,f*2.5));
  if(id==='hammer')a=at(hammer,Math.min(1,f*4));
  if(id==='quench'||id==='rack'||id==='return')a=id==='quench'?at(smithHome,Math.min(1,f*5)):still(idle.brokkr,'left');
  if(id==='quench')b=at(quench,Math.min(1,f*1.45),'hot');
  if(id==='rack')b=at(rack,f,'bar');
  if(id==='return')b=at(returnSindri,f);
  return [a,b,c,w];
 }
 // Each portrait is one person. Only the roster, never the renderer, changes rooms.
 const crewNames=['Brokkr','Sindri','Dave Ironroot','Dwarf woman'];
 const crewHomes=[[6680,2600],[6900,2570],[6760,2780],[6860,2830]];
 const basicModes=['yard','approach','arriving','work','leaving','descending'];
 const EAST_QUARTERS='east-living-1';
 const crewModes=[...basicModes,'toMeal','meal','fromMeal','toBed','mealToBed','sleep','fromBed','supply','toCook','cook','fromCook'];
 const crewIndoorPaths=[
  [[638,785],[637,655],[637,550],[638,448],[638,406],[653,372],idle.brokkr],
  [[638,785],[638,662],[640,560],[642,452],[640,409],[609,377],[549,374],idle.sindri],
  [[638,785],[643,667],[655,568],[836,561],[940,569],idle.dave],
  [[638,785],[660,693],idle.watch]
 ];
 const yardDelay=[500,4100,7700,2700],breakDelay=[13000,16700,20200,8000];
 const inRoom=d=>d.mode!=='yard'&&d.mode!=='approach'&&d.mode!=='descending'&&d.mode!=='supply';
 function length(path){let n=0;for(let i=1;i<path.length;i++)n+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);return n;}
 const indoorMs=crewIndoorPaths.map(path=>Math.ceil(length(path)/.095));
 const watchPath=[idle.watch,[763,678],[743,715],[694,709],[722,659],idle.watch];
 function cleanCrew(raw,work){
  const source=raw?.version===1&&Array.isArray(raw?.people)?raw.people.slice(0,4):[];
  const active=work&&work.phase!=='idle';
  return {version:1,provisions:raw?.version===1?count(raw.provisions??8,24):8,
   mealsServed:raw?.version===1?count(raw.mealsServed,MEALS_LIMIT):0,
   emptyBreak:raw?.version===1?count(raw.emptyBreak,HUNGER_BREAK_MS):0,people:crewNames.map((name,i)=>{
   const q=source.find(d=>d?.id===i);
   const mode=crewModes.includes(q?.mode)?q.mode:active&&i<3?'work':'yard';
   const max=mode==='arriving'||mode==='leaving'?indoorMs[i]:120000;
   // Save only compact positions and bounded timers; routes are rebuilt on reload.
   const [homeX,homeY]=crewHomes[i];
   return {id:i,name,variant:i+1,mode,...(q?.quarters===EAST_QUARTERS?{quarters:EAST_QUARTERS}:{}),elapsed:count(q?.elapsed,max),leg:Number.isInteger(q?.leg)?Math.max(-1,Math.min(25,q.leg)):-1,
    hunger:count(q?.hunger??(13+i*6),100),fatigue:count(q?.fatigue??(7+i*5),100),
    x:Number.isFinite(q?.x)&&q.x>6300&&q.x<7550?q.x:homeX,
    y:Number.isFinite(q?.y)&&q.y>1750&&q.y<3270?q.y:homeY};
  })};
 }
 function snapshotCrew(crew){
  return {version:1,provisions:crew.provisions,mealsServed:crew.mealsServed,emptyBreak:crew.emptyBreak,people:crew.people.map(({id,mode,elapsed,x,y,leg,hunger,fatigue,quarters})=>({id,mode,elapsed,x,y,leg,hunger,fatigue,...(quarters?{quarters}:{})}))};
 }
 function crewReady(crew){return crew.people.slice(0,3).every(d=>d.mode==='work');}
 // Only the canonical scene has connected eastern quarters. Legacy saved
 // trips finish along their original paths; new trips opt into the east.
 const commonsCache=new WeakMap();
 const eastApproach=[
  [idle.brokkr,[665,356],[638,370]],
  [idle.sindri,[549,374],[609,377],[638,370]],
  [idle.dave,[940,569],[836,561],[655,568],[641,533],[638,448],[638,406],[638,370]],
  [idle.watch,[743,645],[652,650],[643,592],[641,533],[638,448],[638,406],[638,370]]
 ];
 const eastBridge=[[953,368],[1064,344],[1490,344],[1798,344]];
 function commonsFor(scene){
  const legacy=scene?.commons,east=scene?.housing?.commons;
  if(!east?.entry?.length||!east?.bunkHall?.length||east.meal?.length!==4||east.bed?.length!==4)return legacy;
  if(!commonsCache.has(scene))commonsCache.set(scene,{...east,legacy,layout:EAST_QUARTERS});
  return commonsCache.get(scene);
 }
 function actorCommons(commons,d){
  return commons?.layout===EAST_QUARTERS&&d.quarters!==EAST_QUARTERS?commons.legacy:commons;
 }
 const quartersCache=new WeakMap();
 function quartersPaths(commons,i){
  if(!commons?.meal?.[i]||!commons?.bed?.[i])return null;
  let byDwarf=quartersCache.get(commons);if(!byDwarf){byDwarf=[];quartersCache.set(commons,byDwarf);}
  if(byDwarf[i])return byDwarf[i];
  const meal=commons.meal[i],bed=commons.bed[i];
  const east=commons.layout===EAST_QUARTERS;
  const withoutDuplicates=path=>path.filter((p,j,a)=>j===0||Math.hypot(p[0]-a[j-1][0],p[1]-a[j-1][1])>.001);
  const toMeal=east?withoutDuplicates([...eastApproach[i],...eastBridge,...commons.entry,meal]):
   [...crewIndoorPaths[i].slice(1).reverse(),[640,755],...(commons.entry||[[790,755],[920,755]]),meal];
  const hall=commons.bunkHall||[[1220,755],[1220,870],[1212,930],[1205,995]];
  const mealToBed=withoutDuplicates([meal,...hall,...(east?[[hall.at(-1)[0],bed[1]]]:[[bed[0],995]]),bed]);
  const toBed=toMeal.concat(mealToBed.slice(1));
  const paths={toMeal,mealToBed,toBed,fromMeal:toMeal.slice().reverse(),fromBed:toBed.slice().reverse()};
  if(east&&commons.cook?.length){
   paths.toCook=withoutDuplicates([...toMeal.slice(0,-1),...commons.cook]);
   paths.fromCook=paths.toCook.slice().reverse();
  }
  const ms=Object.fromEntries(Object.entries(paths).map(([id,path])=>[id,Math.ceil(length(path)/.095)]));
  return byDwarf[i]={meal,bed,paths,ms};
 }
 // A real delivered ingredient creates a kitchen duty even when the metal
 // forge is cold. Only one eligible cook should return from the yard; a
 // current customer, camp supply visitor, or cook already travelling owns
 // their task. No synthetic stock, new actor or instant room transfer.
 function kitchenDuty(crew,commons,needed,watchBusy=false,supplyVisitor=null){
  const empty={lead:null,recall:null};
  if(!needed||crew.provisions>3||crew.people.some(d=>['toCook','cook','fromCook'].includes(d.mode)))return empty;
  const eligible=[0,1,3].map(id=>crew.people[id]).filter(d=>d&&d.id!==supplyVisitor&&d.fatigue<58&&
   !(d.id===3&&watchBusy)&&quartersPaths(commons,d.id)?.paths.toCook);
  const inside=eligible.find(d=>d.mode==='work');
  if(inside)return {lead:inside.id,recall:null};
  if(eligible.some(d=>['approach','arriving','fromBed','fromMeal'].includes(d.mode)))return empty;
  // Prefer a smith, keeping the watch's usual independent patrol intact.
  const outside=eligible.find(d=>d.id!==3&&d.mode==='yard');
  return outside?{lead:null,recall:outside.id}:empty;
 }
 function needsPantryBreak(crew){
  return crew.provisions===0&&crew.people.some(d=>d.id<3&&d.hunger>=68+d.id*4);
 }
 function pantryLine(crew,work,trade,trading){
  if(crew.provisions>2)return '';
  if(crew.provisions>0)return 'The pantry is low. A meal comes out of stock when a dwarf reaches the table.';
  if(work.phase!=='idle')return 'The pantry is empty. The crew will rack this charge before easing off.';
  if(trade?.reserved)return 'The pantry is empty. Brokkr is finishing the hinge set already on the bench.';
  if(trading)return 'The pantry is empty. Finished bars go to hinge sets first, so the crew has something to sell.';
  if(work.ore>0&&work.bars<BAR_LIMIT&&needsPantryBreak(crew)&&crew.emptyBreak<HUNGER_BREAK_MS)
   return 'The pantry is empty. The smiths are banking the furnace for a short break.';
  if(trade?.active&&!trade.hinges&&work.ore>0&&work.bars<BAR_LIMIT)
   return 'The pantry is empty. The crew can work a charge to make more trade stock.';
  return 'The pantry is empty. Food has to come from outside the mountain.';
 }
 function duty(crew,work,dt,outdoors,commons,extraWork=false,prioritizeTrade=false,counterClerk=null,showroomCall=false,supplyVisitor=null,kitchen=null){

  if(!Number.isFinite(dt)||dt<=0)return;
  if(!commons||!needsPantryBreak(crew))crew.emptyBreak=0;
  else if(work?.phase==='idle'&&!prioritizeTrade)
   crew.emptyBreak=Math.min(HUNGER_BREAK_MS,crew.emptyBreak+Math.min(dt,50));
  const wants=extraWork||!!work&&(work.phase!=='idle'||(work.ore>0&&work.bars<BAR_LIMIT));
  const edible=d=>crew.provisions-(d.id===2?(kitchen?.animal()||0):0);
  const scarce=commons&&crew.provisions>0&&crew.provisions<crew.people.length;
  let seats=null;
  if(scarce){
   const queued=crew.people.filter(d=>d.mode==='toMeal').length;
   const candidates=crew.people.filter(d=>d!==counterClerk&&d.mode==='work'&&quartersPaths(commons,d.id)&&edible(d)>0&&
    (d.id===3?d.elapsed+dt>=9600:!work||work.phase==='idle')&&d.hunger>=29+d.id*6);
   candidates.sort((a,b)=>b.hunger-a.hunger||a.id-b.id);
   seats=candidates.slice(0,Math.max(0,crew.provisions-queued));
  }
  for(const d of crew.people){
   if(d.mode==='supply'){d.hunger=Math.min(100,d.hunger+dt*.00021);continue;}
   if(d===counterClerk&&d.id===3&&d.mode==='work'){
    // Hold the real watch's patrol clock while serving, not his physical needs.
    d.hunger=Math.min(100,d.hunger+dt*.00063);
    d.fatigue=Math.min(100,d.fatigue+dt*.00060);
    continue;
   }
   const id=d.id,watch=id===3,q=quartersPaths(d.mode==='work'?commons:actorCommons(commons,d),id);
   const change=mode=>{
    if(d.mode==='work'&&(mode==='toMeal'||mode==='toBed'||mode==='toCook')&&commons?.layout===EAST_QUARTERS)d.quarters=EAST_QUARTERS;
    d.mode=mode;d.elapsed=0;d.nav=null;d.leg=-1;d.target=null;d.path=[];d.moving=false;};
   if(!basicModes.includes(d.mode)&&!q)change('work');
   const hungry=29+id*6,tired=40+id*5;
   d.elapsed=Math.min(120000,d.elapsed+dt);
   if(d.mode==='yard'){
    if(d.id===supplyVisitor)continue; // The outside route owns the same roster actor.
    // The fourth dwarf patrols even when the forge is cold.
    if((((wants||kitchen?.recall===id)&&!watch&&d.elapsed>=yardDelay[id])||(watch&&(showroomCall||d.elapsed>=17000)))&&
     !crew.people.some(other=>other.mode==='leaving'||other.mode==='descending'))change('approach');
    else{d.hunger=Math.min(100,d.hunger+dt*.00021);outdoors(d,'yard',dt);}
   }else if(d.mode==='approach'){
    // Old saves can contain opposing walkers on the same narrow stairs.
    // Give already-descending traffic priority; the incoming dwarf turns
    // back on the same physical path, not through the other actor or a wall.
    if(crew.people.some(other=>other!==d&&(other.mode==='leaving'||other.mode==='descending'))){
     const leg=d.leg;if(leg<0)change('yard');else{change('descending');d.leg=Math.max(0,leg-1);}
    }else if(outdoors(d,'approach',dt))change('arriving');
   }else if(d.mode==='arriving'&&d.elapsed>=indoorMs[id]){
    change('work');
   }else if(d.mode==='work'){
    // The engine handles the counter before duty. Give a waiting customer
    // the frame in which the watch actually completes her patrol, so a break
    // cannot take her away before counter routing can see her at the post.
    const atCallTurn=showroomCall&&d.elapsed-dt<9600;
    const underway=watch?d.elapsed<9600||atCallTurn:!!work&&work.phase!=='idle';
    const working=underway||watch;
    d.hunger=Math.min(100,d.hunger+dt*(working?.0011:.00038));
    d.fatigue=Math.min(100,d.fatigue+dt*(working?.0010:.00030));
    if(!underway&&q?.paths.toCook&&d.id===kitchen?.lead&&d.id!==supplyVisitor)change('toCook');
    else if(!underway&&q&&(d.hunger>=hungry&&edible(d)>0&&(!seats||seats.includes(d))||kitchen?.observe?.(d.id)))change('toMeal');
    else if(!underway&&q&&d.fatigue>=tired)change('toBed');
    else if(!underway&&d.id===supplyVisitor&&!showroomCall&&!crew.people.some(other=>other!==d&&['approach','arriving','leaving','descending'].includes(other.mode)))change('leaving');
    else if((watch?!showroomCall&&d.elapsed>=44000:!wants&&d.elapsed>=breakDelay[id])&&
     !crew.people.some(other=>other!==d&&['approach','arriving','leaving','descending'].includes(other.mode)))change('leaving');
   }else if(d.mode==='toCook'){
    if(!q.paths.toCook)change('work');
    else if(d.elapsed>=q.ms.toCook)change(kitchen?.start(d.id)?'cook':'fromCook');
   }else if(d.mode==='cook'){
    if(!kitchen?.active(d.id))change(q.paths.fromCook?'fromCook':'work');
   }else if(d.mode==='fromCook'){
    if(!q.paths.fromCook||d.elapsed>=q.ms.fromCook)change('work');
   }else if(d.mode==='toMeal'&&d.elapsed>=q.ms.toMeal){
    if(edible(d)>0){if(d.id!==2)kitchen?.takeAnimal();crew.provisions--;crew.mealsServed=Math.min(MEALS_LIMIT,crew.mealsServed+1);change('meal');}
    else change(d.fatigue>=tired?'mealToBed':'fromMeal');
   }else if(d.mode==='meal'&&d.elapsed>=7400){
    d.hunger=5;change(d.fatigue>=tired?'mealToBed':'fromMeal');
   }else if((d.mode==='mealToBed'||d.mode==='toBed')&&d.elapsed>=q.ms[d.mode]){
    change('sleep');
   }else if(d.mode==='sleep'&&d.elapsed>=14500){
    d.fatigue=4;change('fromBed');
   }else if((d.mode==='fromMeal'||d.mode==='fromBed')&&d.elapsed>=q.ms[d.mode]){
    change('work');
   }else if(d.mode==='leaving'&&d.elapsed>=indoorMs[id]){
    change('descending');
    outdoors(d,'exit',dt);
   }else if(d.mode==='descending'){
    if(outdoors(d,'descending',dt))change('yard');
   }
  }
  if(!work||!crewReady(crew))return;
  if(work.phase!=='idle'){
   // An empty pantry reassesses before another charge. Otherwise preserve the
   // normal shift cadence across phase boundaries.
   const settle=commons&&crew.provisions===0&&work.phase==='return';
   tick(work,settle?Math.min(dt,phases.return.ms-work.elapsed):dt);
  }else if(!prioritizeTrade&&(!commons||!needsPantryBreak(crew)||crew.emptyBreak>=HUNGER_BREAK_MS)){
   if(tick(work,Math.min(dt,50)))crew.emptyBreak=0;
  }
 }
 function insideCrew(crew,work,commons){
  const shift=poses(work);
  return crew.people.filter(inRoom).map(d=>{
   const i=d.id;
   let pose=shift[i];
   if(d.mode==='arriving')pose=at(crewIndoorPaths[i],d.elapsed/indoorMs[i]);
   if(d.mode==='leaving')pose=at(crewIndoorPaths[i].slice().reverse(),d.elapsed/indoorMs[i]);
   // The patrol visits the far end of the Gatehall, then waits at the bench.
   if(i===3&&d.mode==='work'&&d.elapsed<9600)pose=at(watchPath,d.elapsed/9600);
   const routeCommons=actorCommons(commons,d),q=quartersPaths(routeCommons,i);
   if(q?.paths[d.mode])pose=at(q.paths[d.mode],d.elapsed/q.ms[d.mode]);
   if(q&&d.mode==='cook'&&q.paths.toCook)pose={...still(q.paths.toCook.at(-1),'left'),activity:'cooking',anim:d.elapsed};
   if(q&&d.mode==='meal')pose={...still(q.meal),activity:'eating',anim:d.elapsed};
   if(q&&d.mode==='sleep')pose={...still(q.bed),activity:'sleeping',anim:d.elapsed,sleepPoint:routeCommons?.sleep?.[i]};
   return {...pose,id:i,variant:d.variant,name:d.name,working:d.mode==='work'};
  });
 }
 return {ORE_LIMIT,BAR_LIMIT,phases,paths,clean,tick,donate,describe,poses,
  crewHomes,crewIndoorPaths,watchPath,commonsFor,quartersPaths,cleanCrew,snapshotCrew,crewReady,duty,kitchenDuty,inRoom,insideCrew,needsPantryBreak,pantryLine,HUNGER_BREAK_MS};
});
