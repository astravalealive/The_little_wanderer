/* Grandparents' camp life: persistent independent routines, separate furniture. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenGrandparents=api;})(globalThis,function(){
'use strict';
const ids=['kev','nanny'],finite=Number.isFinite,clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const houseStages=Object.freeze([
 Object.freeze({wood:2,stone:2,label:'I laid the stone footings for our cottage.'}),
 Object.freeze({wood:4,stone:0,label:'I raised the timber frame for our cottage.'}),
 Object.freeze({wood:4,stone:2,label:'I finished our cottage. We can sleep inside now.'})
]);
const defaults={kev:{food:85,energy:88},nanny:{food:87,energy:83}};
// A real serving ledger; shared backpack meals remain independent.
const diners=['haigen','inca','amy','kev','nanny','brian'], mealNames=['breakfast','supper'], ingredientKeys=['vegetables','eggs','mushrooms','berries','rawMeat','fish'];
const baseTaste={
 haigen:{berries:2,fish:1,vegetables:-1},inca:{berries:2,mushrooms:1,rawMeat:-2},
 amy:{vegetables:2,mushrooms:2,eggs:1},kev:{rawMeat:2,fish:2,berries:-1},
 nanny:{vegetables:2,eggs:1,fish:1},brian:{rawMeat:2,eggs:1,fish:1}
};
const foodNames={berries:'berries',vegetables:'vegetables',eggs:'eggs',mushrooms:'mushrooms',fish:'fish',rawMeat:'meat'};
function loadTastes(raw){
 return Object.fromEntries(diners.map(id=>[id,Object.fromEntries(ingredientKeys.flatMap(k=>{
  const v=raw?.[id]?.[k],count=clamp(Math.floor(Number(v?.count)||0),0,99);
  return count?[[k,{count,score:clamp(Number(v?.score)||0,-2,2)}]]:[];
 }))]));
}
const recipeLimit=16;
function cleanCounts(raw){
 return Object.fromEntries(ingredientKeys.flatMap(k=>Number.isSafeInteger(raw?.[k])&&raw[k]>0&&raw[k]<=48?[[k,raw[k]]]:[]));
}
const recipeKey=uses=>ingredientKeys.map(k=>uses.reduce((n,u)=>n+(u.key===k?u.count:0),0)).join(':');
function loadRecipes(raw){
 const out=new Map();
 if(!Array.isArray(raw))return [];
 for(const e of raw.slice(-recipeLimit)){
  if(!e||!Number.isSafeInteger(e.slot)||e.slot<0||typeof e.name!=='string'||typeof e.key!=='string'||!/^\d{1,2}(:\d{1,2}){5}$/.test(e.key))continue;
  const counts=cleanCounts(e.counts);
  if(!Object.keys(counts).length)continue;
  const ratings=Object.fromEntries(diners.flatMap(id=>Number.isInteger(e.ratings?.[id])&&e.ratings[id]>=1&&e.ratings[id]<=5?[[id,e.ratings[id]]]:[]));
  out.set(e.slot,{slot:e.slot,name:e.name.slice(0,70),key:e.key,counts,ratings});
 }
 return [...out.values()].sort((a,b)=>a.slot-b.slot);
}
function selectMix(stash,tastes,bias=()=>0,collect=null){

 const minimum={vegetables:2,mushrooms:2,fish:1,eggs:1,rawMeat:1,berries:3};
 const ready=ingredientKeys.filter(k=>stash[k]>=minimum[k]);
 let best=null,rank=-Infinity;
 for(let i=0;i<ready.length;i++)for(let j=i+1;j<ready.length;j++){
  const pair=[ready[i],ready[j]],berry=pair.includes('berries'),fish=pair.includes('fish'),meat=pair.includes('rawMeat');
  const consent=diners.reduce((sum,id)=>sum+pair.reduce((n,k)=>n+(tastes?.[id]?.[k]?.score||0),0),0);
  const uses=pair.map(key=>({source:stash,key,count:minimum[key]}));
  const score=consent+(berry&&(fish||meat)?-1:1)+bias(uses);
  const candidate={uses,
   label:berry&&fish?'The Fish That Fell in the Jam':berry&&meat?'Jam and a Leg':berry?'What the Brambles Left Us':
    fish&&pair.includes('eggs')?'The Fish and the Hen':pair.includes('mushrooms')?'What the Woods Gave Us':'Nanny’s Two-Things Stew'};
  collect?.(candidate);
  if(score>rank){rank=score;best=candidate;}
 }
 return best;
}
function loadMeal(raw){
 const p=raw&&typeof raw==='object'?raw:{};
 return {slot:Number.isSafeInteger(p.slot)&&p.slot>=0?p.slot:-1,
  phase:['waiting','cooking','ready'].includes(p.phase)?p.phase:'waiting',
  portions:clamp(Math.floor(Number(p.portions)||0),0,6),stash:Object.fromEntries(ingredientKeys.map(k=>[k,clamp(Math.floor(Number(p.stash?.[k])||0),0,24)])),
  served:Array.isArray(p.served)?[...new Set(p.served.filter(id=>diners.includes(id)))]:[],
  left:clamp(Number(p.left)||0,0,7000),
  carry:{vegetables:clamp(Math.floor(Number(p.carry?.vegetables)||0),0,3),berries:clamp(Math.floor(Number(p.carry?.berries)||0),0,3)},
  dish:typeof p.dish==='string'?p.dish.slice(0,70):'',requested:p.requested===true,
  ingredients:Array.isArray(p.ingredients)?[...new Set(p.ingredients.filter(k=>ingredientKeys.includes(k)))]:[],
  batch:p.phase==='cooking'&&typeof p.batch?.key==='string'&&/^\d{1,2}(:\d{1,2}){5}$/.test(p.batch.key)?{key:p.batch.key,counts:cleanCounts(p.batch.counts)}:null,
  recipes:loadRecipes(p.recipes),
  tastes:loadTastes(p.tastes),feedback:Array.isArray(p.feedback)?p.feedback.filter(e=>diners.includes(e?.id)&&typeof e?.text==='string').slice(-12).map(e=>({id:e.id,text:e.text.slice(0,120)})):[],
  contributions:Array.isArray(p.contributions)?p.contributions.filter(e=>diners.includes(e?.id)&&ingredientKeys.includes(e?.key)&&Number.isSafeInteger(e?.count)&&e.count>0&&e.count<=24).slice(-12):[]};
}
function mealWindow(daytime){
 if(!finite(daytime)||daytime<0)return null;
 const day=Math.floor(daytime/180),p=daytime%180,index=p>=18&&p<38?0:p>=64&&p<88?1:-1;
 return index<0?null:{slot:day*2+index,name:mealNames[index]};
}
function mealService(book,h){
 const m=book.meal;
 const window=()=>mealWindow(h.daytime());
 const active=()=>{const w=window();return !!w&&w.slot===m.slot;};
 function tick(){
  const w=window();
  if(!w||w.slot<=m.slot||m.phase==='cooking')return;
  if(m.phase==='ready'&&m.portions>0)h.leftovers(m.portions);
  Object.assign(m,{slot:w.slot,phase:'waiting',portions:0,served:[],left:0,dish:'',ingredients:[],batch:null,requested:false});h.save();
 }
 function wants(){return m.phase==='cooking'||active()&&m.phase==='waiting';}
 function offer(id,key){return m.phase!=='cooking'&&ingredientKeys.includes(key)&&m.stash[key]<24&&diners.includes(id);}
 function deliver(id,key,source,max=6){
  const count=offer(id,key)?Math.min(24-m.stash[key],Math.floor(Number(source?.[key])||0),max):0;
  if(count<=0)return 0;h.beforeDeliver?.(id,key,source,m.stash,count);source[key]-=count;m.stash[key]+=count;m.contributions=[...m.contributions,{id,key,count}].slice(-12);h.save();return count;
 }
 function learned(candidate){
  const key=recipeKey(candidate.uses||[candidate]),all=m.recipes.filter(e=>e.key===key).slice(-4);
  const ratings=all.flatMap(e=>Object.values(e.ratings));
  // A single bowl is a note, not a reliable opinion of the whole table.
  return ratings.length<2?0:ratings.reduce((sum,v)=>sum+v-3,0)/(ratings.length+2);
 }
 function recipe(){
  if(!h.mixes?.())return h.recipe(m.stash);
  const mixes=[];
  const firstMix=selectMix(m.stash,m.tastes,undefined,r=>mixes.push(r));
  const singles=h.recipes?.(m.stash)||[h.recipe(m.stash)].filter(Boolean);
  const first=firstMix||singles[0];
  if(!first||m.recipes.length===0)return first||null;
  let best=first,bestScore=learned(first);
  for(const r of [...mixes,...singles]){
   const score=learned(r);
   if(score>bestScore){best=r;bestScore=score;}
  }
  return best;
 }
 function canCook(){return wants()&&h.warm()&&(m.phase==='cooking'||!!recipe());}
 function needsIngredients(){return active()&&m.phase==='waiting'&&!recipe();}
 function request(){if(active()&&m.phase==='waiting'&&!m.requested&&!recipe()){m.requested=true;h.say('Big Nanny: Bring me some berries, eggs or vegetables for '+window().name+'.');h.save();}}
 function cook(dt){
  if(!canCook())return;
  if(m.phase==='waiting'){
   let count=0,label=null,key=null;const ingredients=new Set(),toss=[],used={};
   for(let i=0;i<2;i++){
    const r=recipe();if(!r)break;
    const uses=r.uses||[r],signature=recipeKey(uses);
    if(key&&key!==signature)break;
    for(const use of uses){
     use.source[use.key]-=use.count;ingredients.add(use.key);
     used[use.key]=(used[use.key]||0)+use.count;
     for(let n=0;n<use.count&&toss.length<12;n++)toss.push(use.key);
    }
    count+=3;label=r.label;key=signature;
   }
   Object.assign(m,{phase:'cooking',portions:count,left:7000,dish:label||'camp food',ingredients:[...ingredients],batch:{key,counts:used}});h.toss?.(toss);h.save();
  }
  m.left=Math.max(0,m.left-dt);
  if(m.left>0)return;
  m.phase='ready';
  const name=h.nameDish?.(m.dish,m.ingredients,m.slot);
  if(name)m.dish=name;
  if(m.batch&&Object.keys(m.batch.counts).length&&!m.recipes.some(e=>e.slot===m.slot)){
   m.recipes=[...m.recipes,{slot:m.slot,name:m.dish,key:m.batch.key,counts:m.batch.counts,ratings:{}}].slice(-recipeLimit);
  }
  m.batch=null;
  if(h.ready)h.ready(m.dish,m.slot);
  else h.say(name?'Big Nanny: ‘'+m.dish+'’ is ready!':('Big Nanny: '+(m.slot%2===0?'Breakfast':'Supper')+' is ready! Help yourselves.'));
  h.save();
 }
 function available(id){return m.phase==='ready'&&m.portions>0&&diners.includes(id)&&!m.served.includes(id);}
 function serve(id){if(!available(id))return false;m.portions--;m.served.push(id);
  if(m.ingredients.length){
   let best=m.ingredients[0],worst=best,sum=0;
   for(const k of m.ingredients){
    const score=baseTaste[id][k]??0,old=m.tastes[id][k];
    m.tastes[id][k]={count:Math.min(99,(old?.count||0)+1),score:old?(old.score*old.count+score)/(old.count+1):score};
    if(score>(baseTaste[id][best]??0))best=k;if(score<(baseTaste[id][worst]??0))worst=k;sum+=score;
   }
   const entry=m.recipes.find(e=>e.slot===m.slot);
   if(entry)entry.ratings[id]=clamp(Math.round(3+sum/m.ingredients.length),1,5);
   const low=(baseTaste[id][worst]??0)<0,high=(baseTaste[id][best]??0)>0;
   const text=low&&high?'Loved the '+foodNames[best]+', but I’d leave out the '+foodNames[worst]+'.':low?'I’m not keen on the '+foodNames[worst]+' in this one.':sum>0?'More '+foodNames[best]+' next time, please!':'That filled a corner. I’d try it again.';
   m.feedback=[...m.feedback,{id,text}].slice(-12);
  }
  return true;}
 return {m,tick,wants,offer,deliver,canCook,cook,request,available,serve,needsIngredients};
}
function loadGarden(raw){const p=raw||{},n=(v,max)=>clamp(Math.floor(Number(v)||0),0,max);return {purse:p.purse===undefined?3:n(p.purse,99),paid:n(p.paid,99),seeds:n(p.seeds,3),bundle:n(p.bundle,3),stage:n(p.stage,4),day:finite(p.day)?Math.max(0,p.day):0,plot:finite(p.plot?.x)&&finite(p.plot?.y)?{x:p.plot.x,y:p.plot.y}:null,lastRitual:Number.isSafeInteger(p.lastRitual)?p.lastRitual:-1};}
function load(raw){const old=raw?.version===1?raw:{},out={version:1,chair:old.chair===true,chairAt:null,house:null,garden:loadGarden(old.garden),meal:loadMeal(old.meal),actors:{}};
 if(out.chair&&finite(old.chairAt?.x)&&finite(old.chairAt?.y))out.chairAt={x:old.chairAt.x,y:old.chairAt.y};
 const h=old.house;
 if(h&&finite(h.x)&&finite(h.y)&&Number.isInteger(h.stage)&&h.stage>=0&&h.stage<=houseStages.length)out.house={x:h.x,y:h.y,stage:h.stage};
 out.supplies={wood:clamp(Math.floor(Number(old.supplies?.wood)||0),0,12),stone:clamp(Math.floor(Number(old.supplies?.stone)||0),0,6)};
 for(const id of ids){const p=old.actors?.[id]||{},d=defaults[id];out.actors[id]={x:finite(p.x)?p.x:null,y:finite(p.y)?p.y:null,food:finite(p.food)?clamp(p.food,0,100):d.food,energy:finite(p.energy)?clamp(p.energy,0,100):d.energy,memories:Array.isArray(p.memories)?p.memories.filter(v=>typeof v==='string').slice(-16):[],lastStory:finite(p.lastStory)?p.lastStory:0};}
 return out;
}
function create(book,host){const runtime=Object.fromEntries(ids.map(id=>[id,{id,dir:'down',anim:0,pose:'idle',task:null,retry:0,roamAfter:null,roamLeg:0}]));let sites=null,coverDay=null,coverAnnounced=false;const meal=host.meals?mealService(book,host.meals):null;
 const remember=(a,text)=>{if(a.memories.at(-1)!==text)a.memories=[...a.memories,text].slice(-16);};
 function tick(dt,now){if(!host.enabled())return;sites=sites||host.sites();if(!sites)return;dt=clamp(dt,0,100);meal?.tick();host.groundWear?.();
 let kevNeedsCover=false;
 for(const id of ids){const a=book.actors[id],r=runtime[id],home=sites[id];r.hearth=null;
 if(host.shoreOuting?.(id,dt)){
  if(id==='nanny'&&r.task?.cover)r.task=null;
  if(id==='kev')kevNeedsCover=true;
  continue;
 }if(!finite(a.x)||!finite(a.y)||!host.stand(a.x,a.y)){Object.assign(a,home);r.task=null;}
 a.food=clamp(a.food-dt*.000025,0,100);a.energy=clamp(a.energy-dt*.000024,0,100);
 host.mindTick?.(id,a,dt,now);
 const garden=book.garden,day=host.gardenDay?.()??0;
 if(id==='kev'&&garden.stage>0&&garden.stage<3&&day>garden.day){garden.stage=Math.min(3,garden.stage+Math.floor(day-garden.day));garden.day=day;host.save();}
 if(id==='kev'&&r.task?.kind==='seed'){const goal=host.seedGoal?.(a);if(goal)r.task.goal=goal;else{r.task=null;r.pose='idle';}}
 const night=host.night(),safe=host.safe(a),child=host.child(a),indoor=host.indoorSleep?.(id),warm=host.warm?.()===true,sleepGoal=indoor||(warm?(Object.hasOwn(sites,id+'Sleep')?sites[id+'Sleep']:home):null);
 const hearth=host.eveningHearth?.(id,a,sites)||null;

 // Kev leads, unless Mam has claimed one actual post while he is busy.
 // Cooking, eating, travel and rest outrank cover, including mid-walk.
 const kind=r.task?.kind,duskRound=host.groundDusk?.()===true,beforeBed=host.groundBeforeBed?.()===true;
 const lightLeisure=!kind||['sit','carve','roam','social','wait'].includes(kind);
 // Optional shopping has no payment until arrival. A carried repair kit can
 // finish its known local return first, then normal gardening re-evaluates.
 const kitReturn=id==='kev'&&kind==='seed'&&!night&&!duskRound&&!(meal?.available(id)&&a.food<94)&&host.groundKitReturn?.(a,now)===true;
 const kevCanSwitch=r.pose!=='rest'&&(lightLeisure||kitReturn||
  duskRound&&['story','ritual','plant','harvest'].includes(kind)||kind==='sleep'&&beforeBed);
 const kevLead=id==='kev'&&safe&&a.food>=48&&a.energy>27;
 if(id==='kev')kevNeedsCover=!(kevLead&&(kind==='grounds'||kevCanSwitch));
 const kev=book.actors.kev,covering=kind==='grounds'&&r.task.cover===true;
 const selfCover=id==='nanny'&&host.groundSelfCover?.(a)===true;
 const nannyFree=id==='nanny'&&duskRound&&(beforeBed||selfCover)&&safe&&r.pose!=='rest'&&r.pose!=='stir'&&
  a.food>=52&&a.energy>40&&(covering||lightLeisure||kind==='story')&&
  !(meal?.available(id)&&a.food<94)&&!meal?.canCook()&&!(!meal&&host.canCook?.())&&
  !(!warm&&host.canFire?.());
 const heard=runtime.kev.pose!=='rest'&&finite(kev.x)&&finite(kev.y)&&dist(a,kev)<=280&&host.safe(kev);
 const canAccept=nannyFree&&kevNeedsCover&&(selfCover||heard||coverDay===day&&coverAnnounced);
 if(covering&&!nannyFree){r.task=null;r.pose='idle';} // Yield without locking Kev out of this post.
 if((kevLead&&!runtime.nanny.task?.cover)||nannyFree&&(covering||canAccept)){
  let existing=r.task?.kind==='grounds'?r.task.ground:null,cancelled=false;
  if(existing&&(host.groundOrderValid?.(existing)===false||r.task.lampRound&&host.groundStillValid?.(existing)===false)){
   existing=null;r.task=null;r.pose='idle';cancelled=true;
  }
  const canSwitch=id==='kev'?(kevCanSwitch||cancelled):canAccept;
  if(existing&&r.task.lampRound&&typeof host.groundDusk==='function'&&!duskRound){r.task=null;r.pose='idle';}
  const job=r.task?.kind==='grounds'?existing:canSwitch?host.grounds?.(a,now,id):null;
  const urgent=job?.kind==='light'||job?.kind==='repair'&&host.groundDusk?.();
  if(job&&(id==='kev'||urgent)&&(r.task?.kind==='grounds'||canSwitch&&(urgent||!night&&(!r.task||!['sleep','wait'].includes(r.task.kind))))){
   if(r.task?.kind!=='grounds'){
    r.task={kind:'grounds',ground:job,goal:job.goal,elapsed:0,started:now,groundTrip:job.planned===true||job.kind==='markedRock'||job.kind==='placeRoute'||dist(a,job.goal)>950,lampRound:urgent,cover:id==='nanny'};
    if(id==='nanny'){
     if(coverDay!==day){coverDay=day;coverAnnounced=false;}
     if(!coverAnnounced){
      coverAnnounced=true;
      if(heard){
       remember(kev,'I asked Big Nanny to cover the torch posts while I was busy.');
       remember(a,'Kev asked me to look after the torch posts this evening.');
       host.groundCoverAsked?.(a,kev);
      }else{
       remember(a,'I noticed the camp torch posts were dark and took the round.');
       host.groundCoverNoticed?.(a);
      }
      host.save();
     }
    }
   }
   const t=r.task;
   if(now-t.started>(t.groundTrip?60000:18500)){host.groundRetry?.(job,now);r.task=null;r.pose='idle';}
   else if(dist(a,job.goal)>9){
    const p=host.step(a,{...job.goal,kevRound:urgent},dt);
    if(!p){host.groundRetry?.(job,now);r.task=null;r.pose='idle';}
    else{const dx=p.x-a.x,dy=p.y-a.y;
     if(Math.hypot(dx,dy)>.04)r.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
     Object.assign(a,p);r.pose='walk';r.anim+=dt;continue;}
   }else {
    r.pose='idle';t.elapsed+=dt;
    if(t.elapsed<(urgent?420:1400))continue;
    const result=host.doGrounds?.(a,job,now);
    if(result){remember(a,result);host.mindOutcome?.(id,a,'grounds',job);host.save();}
    if(host.repeatGroundWork?.(job)){t.elapsed=0;continue;}
    r.task=null;r.pose='idle';continue;
   }
  }
 }
 if(r.task?.kind==='grounds'){host.groundRetry?.(r.task.ground,now);r.task=null;r.pose='idle';}
 // Written tasks can interrupt only optional daylight activities. Existing
 // meals, cooking, rest, torch cover, hazards and local needs still win.
 if(id==='nanny'){
  const own=r.task?.kind==='familyInstruction',free=!r.task||['sit','story','roam','carve'].includes(r.task.kind),
   can=safe&&!night&&!duskRound&&r.pose!=='rest'&&r.pose!=='stir'&&a.food>=62&&a.energy>=58&&!meal?.canCook()&&!meal?.needsIngredients()&&!(meal?.available(id)&&a.food<94)&&(warm||!host.canFire?.());
  if(own&&(!can||host.familyInstructionValid?.(a,r.task.instruction)!==true)){r.task=null;r.pose='idle';r.retry=now+900;}
  if(can&&(own||free)&&!r.task?.instruction&&now>=r.retry){const j=host.familyInstructionJob?.(a,now);if(j&&host.familyInstructionValid?.(a,j)){r.task={kind:'familyInstruction',instruction:j,goal:j.goal,elapsed:0,started:now};r.pose='idle';}}
  const t=r.task?.kind==='familyInstruction'?r.task:null;
  if(t){if(now-t.started>60000){r.task=null;r.pose='idle';r.retry=now+3000;}
   else if(dist(a,t.goal)>9){const p=host.step(a,t.goal,dt);if(p){const dx=p.x-a.x,dy=p.y-a.y;if(Math.hypot(dx,dy)>.04)r.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';Object.assign(a,p);r.pose='walk';r.anim+=dt;continue;}r.task=null;r.pose='idle';r.retry=now+3000;}
   else{r.pose='idle';t.elapsed+=dt;if(t.elapsed<1400)continue;const result=host.familyInstructionDo?.(a,t.instruction);if(result)host.mindOutcome?.(id,a,'familyInstruction',t.instruction);r.task=null;r.pose='idle';r.retry=now+900;continue;}
  }
 }
 if(id==='nanny'&&safe&&!night&&r.pose!=='rest')host.requestCookset?.(a);
 const offer=typeof host.eveningHearth==='function'?hearth:host.gathering?.(id,a)===true;
 const social=night&&safe&&warm&&a.food>=36&&a.energy>32&&(r.pose!=='rest'||r.task?.kind==='social')&&!!offer;
 // A porch conversation or daylight stroll cannot keep a willing guest from the circle.
 if(hearth&&social&&r.task&&['roam','story','visit','sit','ritual','carve'].includes(r.task.kind)){
  r.task=null;r.pose='idle';r.retry=0;
 }
 if(hearth&&social&&a.food<46&&host.food()>0&&r.task?.kind==='social'){
  r.task=null;r.pose='idle';r.retry=0;
 }
 if(r.task&&(!safe&&r.task.kind!=='shelter'||r.task.kind==='sleep'&&(!night||social||!sleepGoal||dist(r.task.goal,sleepGoal)>8)||r.task.kind==='wait'&&(!night||sleepGoal)||night&&!['sleep','eat','shelter','fire','wait'].includes(r.task.kind)&&!(id==='nanny'&&host.potRoutine?.()&&host.potTime?.()&&['cook','potWatch','ingredients'].includes(r.task.kind))&&!(social&&['social','story','visit','sit','dinner','cook','ritual','carve'].includes(r.task.kind))||r.task.kind==='social'&&!social)){r.task=null;r.pose='idle';r.retry=0;}
 // Leisure never blocks supper, urgent needs, or Nanny starting her cooking.
 if(r.task?.kind==='roam'&&(now>=r.task.until||!host.safe(r.task.goal)||
   a.food<48&&host.food()>0||a.energy<38||a.food<94&&meal?.available(id)||
   id==='nanny'&&((meal?meal.canCook():host.canCook())||!warm&&host.canFire?.()))){
  r.task=null;r.pose='idle';r.retry=0;
 }
 if(r.pose==='rest'&&(!night||!sleepGoal))r.pose='idle';
 if(id==='nanny'&&host.potRoutine?.()&&host.potTime?.()&&meal?.needsIngredients()&&
    ['sit','story','roam','wait'].includes(r.task?.kind)&&safe&&a.food>=48&&a.energy>=44&&host.potIngredientJob?.(a,meal)){
  r.task=null;r.retry=0;r.pose='idle';
 }
 if(r.task?.kind==='social'&&hearth&&(meal?.available(id)&&a.food<94||id==='nanny'&&meal?.canCook())){r.task=null;r.pose='idle';r.retry=0;}
 const atPot=id==='nanny'&&host.potRoutine?.()===true;
 if(['cook','potWatch'].includes(r.task?.kind)&&meal&&!meal.canCook()){r.task=null;r.pose='idle';r.retry=0;}
 if(r.task?.kind==='ingredients'&&(!atPot||!host.potTime?.()||!meal?.needsIngredients()&&!Object.values(meal?.m.carry||{}).some(Boolean))){
  r.task=null;r.pose='idle';r.retry=0;
 }
 if(r.task?.kind==='dryMushrooms'&&(!host.dryingJob?.(a)||meal?.canCook()||meal?.available(id)&&a.food<94)){r.task=null;r.pose='idle';r.retry=now+900;}
 // A visiting trader is a short-lived opportunity, never an assignment that
 // overrides meals, danger, torch cover or another resident's necessities.
 const trade=id==='nanny'&&!night&&safe&&a.food>=62&&a.energy>=58&&(!meal?.canCook())&&!(meal?.available(id)&&a.food<94)&&(warm||!host.canFire?.())?host.tradeJob?.(a):null;
 if(r.task?.kind==='trade'&&(!trade||trade.resource!==r.task.resource||trade.site!==r.task.site||dist(trade.goal,r.task.goal)>2)){r.task=null;r.pose='idle';r.retry=now+900;}
 if(trade&&['sit','story','roam'].includes(r.task?.kind)){r.task=null;r.pose='idle';r.retry=0;}
 if(!r.task&&now>=r.retry){let kind='sit',goal=sites[id+'Seat']||home,homeJob;
 if(!safe){kind='shelter';goal=home;}
 else if((!night||social)&&a.food<94&&meal?.available(id)){kind='dinner';goal=sites[id==='nanny'?'cook':'kevSeat']||sites.cook;}
 else if(atPot&&host.potTime?.()&&a.food>=48&&a.energy>=44&&(homeJob=host.potIngredientJob?.(a,meal))){
  kind='ingredients';goal=homeJob.goal;
 }
 else if(id==='nanny'&&meal?.canCook()&&(social||atPot&&host.potTime?.())){kind='cook';goal=sites.stirAt||sites.cook;}
 else if(social&&a.food<46&&host.food()>0){kind='eat';goal=home;}
 else if(social){kind='social';goal=hearth?.seat||sites[id+'Seat']||home;}
 else if(night&&sleepGoal){kind='sleep';goal=sleepGoal;}
 else if(a.food<48&&host.food()>0){kind='eat';goal=home;}
 else if((night||id==='nanny')&&!warm&&host.canFire?.()&&(sites.fireWork||sites.cook)){kind='fire';goal=sites.fireWork||sites.cook;}
 else if(night){kind='wait';goal=sites[id+'Seat']||home;}
 else if(id==='kev'&&!book.chair&&host.canBuild()&&sites.chair){kind='build';goal=sites.chair;}
 else if(id==='kev'&&!night&&(homeJob=host.homeWork?.(a))){kind=homeJob.kind||'house';goal=homeJob.goal;}
 else if(id==='kev'&&book.house?.stage===3&&garden.paid===0&&garden.purse>=2&&(homeJob=host.seedGoal?.(a))){kind='seed';goal=homeJob;homeJob=null;}
 else if(id==='kev'&&book.house?.stage===3&&garden.seeds>0&&(garden.stage===0||garden.stage===4)&&(homeJob=host.gardenPlot?.())){kind='plant';goal=homeJob;homeJob=null;}
 else if(id==='kev'&&garden.stage===3&&garden.plot&&garden.bundle<3){kind='harvest';goal=garden.plot;}
 else if(id==='kev'&&garden.bundle>0&&garden.lastRitual!==day&&warm&&host.evening?.()){kind='ritual';goal=sites.kevSeat||home;}
 else if(id==='nanny'&&(meal?meal.canCook():host.canCook())){kind='cook';goal=sites.stirAt||sites.cook;}
 else if(trade){homeJob=trade;kind='trade';goal=trade.goal;}
 else if(id==='nanny'&&!night&&(homeJob=host.dryingJob?.(a))){kind='dryMushrooms';goal=homeJob.goal;}
 else if(id==='nanny'&&book.chair&&book.chairAt&&host.stand(book.chairAt.x,book.chairAt.y)){kind=child&&now-a.lastStory>30000?'story':'sit';goal=book.chairAt;}
 else if(id==='kev'&&child&&now-a.lastStory>30000){kind='visit';goal=child.approach||child.goal;}
 else if(id==='kev'){kind='carve';goal=sites.kevSeat||home;}
 // Seat activities are a home base, not the only free-time choices.
 // This clock is transient; saved positions and actual navigation still govern movement.
 if(!night&&safe&&(kind==='sit'||kind==='carve')&&host.roamGoal&&a.energy>=48){
  if(r.roamAfter===null)r.roamAfter=now+(id==='nanny'?9000:13000);
  if(now>=r.roamAfter){
   const p=host.roamGoal(id,a,r.roamLeg++),base=sites[id+'Seat']||home;
   if(p&&finite(p.x)&&finite(p.y)&&dist(a,p)>=48&&dist(a,p)<=420&&
      dist(base,p)<=500&&host.stand(p.x,p.y)&&host.safe(p)){
    kind='roam';goal={x:p.x,y:p.y,...(p.mindPurpose?{mindPurpose:p.mindPurpose}:{})};
    r.roamAfter=now+(id==='nanny'?27000:35000);
   }else r.roamAfter=now+5000;
  }
 }
 if(id==='nanny'&&kind!=='cook'&&safe&&!night)meal?.request();
 r.task={kind,goal,elapsed:0};if(kind==='roam')r.task.until=now+15500;if(homeJob){r.task.site=homeJob.site;r.task.resource=homeJob.resource;}r.pose='idle';}
 const t=r.task;if(!t)continue;
 if(dist(a,t.goal)>10){const dx=t.goal.x-a.x,dy=t.goal.y-a.y;r.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';let p=host.step(a,t.goal,dt);if(!p){r.task=null;r.pose='idle';r.retry=now+3000;continue;}
  if(t.kind==='roam'&&dist(a,p)<.05){
   t.stall=(t.stall||0)+dt;r.pose='idle';
   if(t.stall>=1200){r.task=null;r.retry=now+1800;}
   continue;
  }
  t.stall=0;const sx=p.x-a.x,sy=p.y-a.y;if(Math.hypot(sx,sy)>.04)r.dir=Math.abs(sx)>Math.abs(sy)?sx>0?'right':'left':sy>0?'down':'up';Object.assign(a,p);r.pose='walk';r.anim+=dt;continue;}
 if(t.kind!=='roam')Object.assign(a,t.goal);r.pose=({sleep:'rest',social:'story',sit:'sit',carve:'carve',ritual:'ritual',story:'story',dinner:'eat',potWatch:'sit',cook:meal?'stir':'idle'})[t.kind]||'idle';t.elapsed+=dt;
 // In a scheduled circle they stay put until the fire goes out or bedtime.
 // The transient pose is only exposed on a seat they have physically reached.
 if(t.kind==='social'&&hearth){
  const beat=t.elapsed%22000, first=t.elapsed<22000;
  const teller=hearth.day%2===0?'nanny':'kev';
  const mode=hearth.nap&&first&&beat>=12000&&beat<17200?'nap':
   hearth.drink&&beat>=7500&&beat<11500?'drink':
    id===teller&&beat<6800?'story':'listen';
  r.pose=mode==='nap'?'rest':mode==='story'?'story':'sit';
  r.hearth={mode,day:hearth.day,age:mode==='drink'?beat-7500:mode==='nap'?beat-12000:beat};
  if(mode==='nap')a.energy=clamp(a.energy+dt*.0011,0,100);
  continue;
 }
 if(['cook','potWatch'].includes(t.kind)&&meal){
  meal.cook(dt);
  if(meal.m.phase==='ready'){remember(a,'I called everyone for '+meal.m.dish+'.');host.mindOutcome?.(id,a,'cook',t);r.task=null;r.retry=now+500;host.save();continue;}
  if(atPot&&t.kind==='cook'&&meal.m.phase==='cooking'&&meal.m.left<=5200&&meal.m.left>=3150&&
     r.watchedPot!==meal.m.slot&&sites.nannySeat&&host.stand(sites.nannySeat.x,sites.nannySeat.y)&&host.safe(sites.nannySeat)){
   r.watchedPot=meal.m.slot;r.task={kind:'potWatch',goal:sites.nannySeat,elapsed:0};
  }else if(t.kind==='potWatch'&&t.elapsed>=2100){
   r.task={kind:'cook',goal:sites.stirAt||sites.cook,elapsed:0};
  }
  continue;
 }
 const duration=({sleep:9000,social:4500,sit:4500,carve:5000,seed:500,plant:1500,harvest:1800,ritual:5500,story:3500,build:4500,house:5000,mark:2000,gatherHome:2200,cook:3500,ingredients:900,dryMushrooms:3600,trade:900,visit:2000,eat:1800,shelter:3000,roam:1600})[t.kind]||2000;
 if(t.elapsed<duration)continue;
 if(t.kind==='seed'&&garden.paid===0&&garden.purse>=2&&host.buySeeds?.(a)){garden.purse-=2;garden.paid=2;garden.seeds=3;remember(a,'I bought a mysterious pouch from the travelling trader.');}
 if(t.kind==='plant'&&garden.seeds>0&&(garden.stage===0||garden.stage===4)){garden.plot={...t.goal};garden.seeds--;garden.stage=1;garden.day=day;remember(a,'I planted the mysterious moonleaf beside our cottage.');}
 if(t.kind==='harvest'&&garden.stage===3&&garden.bundle<3){garden.bundle++;garden.stage=4;remember(a,'I gathered a bundle of moonleaf.');}
 if(t.kind==='ritual'&&warm&&garden.bundle>0&&garden.lastRitual!==day){garden.bundle--;garden.lastRitual=day;remember(a,'I enjoyed a quiet evening hearth ritual.');}
 if(t.kind==='build'&&!book.chair&&host.canBuild()&&host.build()){book.chair=true;book.chairAt={...sites.chair};remember(a,'I built Big Nanny a chair beside the hearth.');}
 if(t.kind==='mark'&&host.markHome?.(t.site))remember(a,'I marked out the cottage footprint.');
 if(t.kind==='gatherHome'&&host.gatherHome?.(a,t.resource))remember(a,'I gathered materials for our cottage.');
 if(t.kind==='house'&&host.buildHome?.(t.site)){remember(a,houseStages[book.house.stage-1].label);}
 if(t.kind==='cook'&&host.canCook()){const meal=host.cook();if(meal){remember(a,'I cooked '+meal+' for the family.');host.mindOutcome?.(id,a,'cook',t);}}
 if(t.kind==='dryMushrooms'){const cured=host.dryMushrooms?.(a,t);if(cured){t.preserved=cured;remember(a,'I hung some older '+(cured==='rawMeat'?'meat':cured==='fish'?'fish':'mushrooms')+' to dry at the food store.');host.mindOutcome?.(id,a,'dryMushrooms',t);}}
 if(t.kind==='trade'){const sale=host.sellNannyGoods?.(a,t);if(sale){remember(a,'I sold a spare '+sale+' to a visiting dwarf for the family.');host.mindOutcome?.(id,a,'trade',t);}}
 if(t.kind==='ingredients'&&host.takePotIngredients?.(a,t,meal)){
  remember(a,t.site==='deliver'?'I took what I’d gathered to the ingredient box.':'I fetched ingredients for the pot.');host.mindOutcome?.(id,a,'ingredients',t);}
 if(t.kind==='dinner'&&meal?.serve(id)){a.food=clamp(a.food+32,0,100);host.mindOutcome?.(id,a,'eat',t);}
 if(t.kind==='eat'&&host.eat()){a.food=clamp(a.food+40,0,100);host.mindOutcome?.(id,a,'eat',t);}
 if(t.kind==='sleep'&&night&&sleepGoal){a.energy=clamp(a.energy+38,0,100);host.mindOutcome?.(id,a,'rest',t);}
 if(t.kind==='fire'&&host.canFire?.()&&host.fire?.(a))remember(a,'I prepared a warm fire for the family.');
 if(t.kind==='sit'||t.kind==='carve'){a.energy=clamp(a.energy+12,0,100);host.mindOutcome?.(id,a,'rest',t);}
 if(t.kind==='social'){remember(a,'I stayed up to enjoy the company at the hearth.');a.energy=clamp(a.energy-4,0,100);}
 if(t.kind==='story'&&child&&dist(a,child.goal)<65){a.lastStory=now;remember(a,'I spent time telling the children stories at the hearth.');}
 if(t.kind==='visit'&&child&&dist(a,child.goal)<65){a.lastStory=now;remember(a,'I spent time with the children at camp.');}
 if(t.kind==='roam')host.mindOutcome?.(id,a,'roam',t);
 r.task=null;r.retry=now+900;host.save();
 }}
 return {tick,book,runtime,meal,get sites(){return sites}};
}
return {load,loadMeal,mealWindow,mealService,foodNames,selectMix,create,ids,houseStages};
});
