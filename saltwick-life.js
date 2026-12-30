(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenSaltwickLife=api;
})(typeof window==='undefined'?globalThis:window,()=>{
 'use strict';
 const DAY=180,LIMIT=1000000000, WALK=8, MAX_STEPS=DAY;
 const PEOPLE=Object.freeze([
  Object.freeze({id:'asa',name:'Åsa',job:'Fisher',home:'fisher-home',work:'fisher',start:23,end:109,activity:'Tending the catch',variant:0}),
  Object.freeze({id:'runa',name:'Runa',job:'Baker',home:'baker-home',work:'bakery',start:29,end:112,activity:'Grinding grain and baking',variant:1}),
  Object.freeze({id:'torsten',name:'Torsten',job:'Boatwright',home:'wright-home',work:'boatyard',start:35,end:119,activity:'Fitting a boat timber',variant:2}),
  Object.freeze({id:'liv',name:'Ragnhild',job:'Stockkeeper',home:'keeper-home',work:'pasture',start:38,end:123,activity:'Tending the herds',variant:3})
 ]);
 const HERDS=Object.freeze([
  Object.freeze({kind:'cattle',label:'Cattle',count:2,start:36,end:121}),
  Object.freeze({kind:'sheep',label:'Sheep',count:3,start:39,end:127}),
  Object.freeze({kind:'goats',label:'Goats',count:2,start:43,end:132})
 ]);
 const START=Object.freeze({fish:2,shoal:10,grain:12,bread:2,timber:12,fittings:0,grass:18,hay:4,milk:0});
 const CAP=Object.freeze({fish:18,shoal:18,grain:24,bread:16,timber:24,fittings:12,grass:24,hay:16,milk:12});
 const EVENTS=Object.freeze([
  [10,'renew',5,9],
  [50,'fish',2],[68,'fish',2],[87,'fish',2],
  [56,'bread',1],[77,'bread',1],[96,'bread',1],
  [61,'fittings',1],[91,'fittings',1],
  [60,'graze',2],[61,'graze',3],[62,'graze',2],
  [96,'hay',2],[101,'milk',2],
  [144,'feed',3],[145,'feed',3],[146,'feed',2],[147,'feed',2],
  [149,'supper',0],[151,'supper',1],[153,'supper',2],[155,'supper',3]
 ].map(e=>Object.freeze(e)));
 // Work windows use the same completion hours as the stock ledger, not scenery-only loops.
 // Between batches villagers put their tools down or carry the result to the store.
 const WORK=Object.freeze({
  asa:[[37,50,55,'net','Sorting fish from the net','shoal','fish'],
       [57,68,73,'rack','Hanging the catch to dry','shoal','fish'],
       [78,87,92,'net','Sorting fish from the net','shoal','fish']],
  runa:[[42,56,61,'dough','Kneading bread','grain','bread'],
        [64,77,82,'oven','Tending the bread oven','grain','bread'],
        [84,96,101,'dough','Kneading bread','grain','bread']],
  torsten:[[46,61,66,'adze','Shaping a boat timber','timber','fittings'],
           [74,91,98,'adze','Shaping a boat timber','timber','fittings']],
  liv:[[49,62,65,'check','Checking the grazing herd'],
       [87,96,99,'hay','Gathering hay','grass','hay'],
       [99,101,107,'milk','Milking at the fold',null,'milk']]
 });
 const IDLE=Object.freeze({asa:'Checking the drying racks',runa:'Cleaning the bakehouse',
  torsten:'Checking the boat ribs',liv:'Watching over the herd'});
 const NO_INPUT=Object.freeze({shoal:'Waiting for fish',grain:'Out of grain',timber:'Out of timber',grass:'Waiting for fresh grass'});
 // Slots only tell residents when it is safe to put tools down. Work actually
 // completed and meals actually missed decide whether they use one.
 const BREAKS=Object.freeze({
  asa:{start:93,end:101,effort:2,activity:'Watching the tide beside the fish racks',dir:'left',action:'tide'},
  runa:{start:108,end:112,effort:2,activity:'Taking the air after baking',dir:'right',action:'stretch'},
  torsten:{start:100,end:112,effort:2,activity:'Resting by the slipway',dir:'left',action:'rest'},
  liv:{start:66,end:78,effort:1,activity:'Taking a quiet watch over the herd',dir:'down',action:'watch'}
 });
 const EARLY=Object.freeze({asa:129,runa:133,torsten:137,liv:141});
 const progress=()=>({work:0,missed:0,started:-1,until:-1});
 const CHAT=Object.freeze({leave:102,meet:104,part:106,back:108,ids:['runa','asa']});
 // Facts, not lines of dialogue, are saved. Only known topics can affect a later decision.
 const WORDS=Object.freeze({
  fishSupper:['Grain’s gone. What’s for supper?','There’s fish on my rack. Have some.'],
  leanSupper:['The grain sacks are empty.','My rack’s bare too. We’ll have to look tomorrow.'],
  breadSupper:['There’s bread cooling at the bakehouse.','Good. Leave the fish to dry a little longer.'],
  lowGrain:['We’re down to our last sack of grain.','I’ll see what the tide brings in tomorrow.']
 });
 function meetingTopic(s){
  if(s.grain===0)return s.fish>0?'fishSupper':'leanSupper';
  if(s.grain<=2)return 'lowGrain';
  return s.bread>0?'breadSupper':null;
 }
 const FOLD=Object.freeze({depart:113,ask:116,part:118,repair:120,finish:121,back:125,reserve:1});
 // Riverwatch receives an actual single surplus fitting from the existing
 // boatwright stock. Unknown/corrupt ledgers are retained and refuse work.
 const beaconDay=n=>Number.isInteger(n)&&n>=0&&n<=LIMIT;
 function beaconRead(raw){
  if(raw===undefined||raw===null)return {phase:'unissued'};
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==1||!beaconDay(raw.issuedDay))return {phase:'invalid'};
  if(raw.phase==='carried'&&raw.completedDay===null)return {phase:'carried',issuedDay:raw.issuedDay};
  if(raw.phase==='complete'&&beaconDay(raw.completedDay)&&raw.completedDay>=raw.issuedDay)return {phase:'complete',issuedDay:raw.issuedDay,completedDay:raw.completedDay};
  return {phase:'invalid'};
 }
 const lighthouseWork=Object.freeze({
  read:beaconRead,
  issue(raw,stock,day){
   if(beaconRead(raw).phase!=='unissued'||!beaconDay(day)||!Number.isInteger(stock)||stock>CAP.fittings||stock<=FOLD.reserve)return {ok:false};
   return {ok:true,stock:stock-1,ledger:{version:1,phase:'carried',issuedDay:day,completedDay:null}};
  },
  fit(raw,day){
   const old=beaconRead(raw);
   if(old.phase!=='carried'||!beaconDay(day)||day<old.issuedDay)return {ok:false};
   return {ok:true,ledger:{version:1,phase:'complete',issuedDay:old.issuedDay,completedDay:day}};
  }
 });
 const FOLD_REPLIES=Object.freeze({
  help:'I can spare a strap. Show me where.',
  wait:'The boat needs my last strap. Can it wait?',
  empty:'None left on the bench. I’ll make another.',
  done:'I can spare a strap. Show me where.',
  missed:'I can spare a strap. Show me where.'
 });
 const FOLD_ASK='The fold brace is loose. Got a spare strap?';
 function foldState(saved,cursor){
  const request=int(saved?.request??-1,-1,cursor);
  const at=request%DAY===FOLD.depart?request:-1;
  const spentAt=int(saved?.spentAt??-1,-1,cursor);
  const outcome=at>=0&&cursor>=at+FOLD.ask-FOLD.depart&&Object.hasOwn(FOLD_REPLIES,saved?.outcome)?
   saved.outcome:null;
  const resolved=outcome==='done'||outcome==='missed';
  return {wear:int(saved?.wear??1,0,4),request:at,outcome:resolved&&cursor<at+FOLD.repair-FOLD.depart?null:outcome,
   spentAt:spentAt%DAY===FOLD.repair?spentAt:-1,count:int(saved?.count??0,0,LIMIT)};
 }
 const foldAnswer=s=>s.fittings>FOLD.reserve?'help':s.fittings?'wait':'empty';
 function foldNeedsVisit(q){
  const a=foldAnswer(q.stock);
  return q.fold.wear>=2&&(a==='help'||(q.fold.outcome!==a&&q.fold.outcome!=='missed'));
 }
 function foldTick(q,t,p){
  const task=q.fold;
  if(p===62&&q.grazedToday>=3)task.wear=Math.min(4,task.wear+1);
  const answer=foldAnswer(q.stock);
  // Remember a refusal until the situation changes.
  if(p===FOLD.depart&&!(q.aid.day===q.day&&q.aid.going)&&foldNeedsVisit(q)){task.request=t;task.outcome=null;}
  const active=task.request===t-p+FOLD.depart;
  if(active&&p===FOLD.ask){
   task.outcome=answer;
  }
  if(active&&p===FOLD.repair&&task.outcome==='help'){
   if(q.stock.fittings>FOLD.reserve){
    q.stock.fittings--;task.wear=0;task.spentAt=t;task.count=Math.min(LIMIT,task.count+1);task.outcome='done';
   }else task.outcome='missed';
  }
 }
 const MILK_TALK=Object.freeze({leave:108,meet:113,part:115,back:120,reserve:1});
 const CONTACTS=Object.freeze({asa:'Åsa',liv:'Ragnhild'});
 const WHY=Object.freeze({
  fish:'Åsa has fish on the rack.',reserve:'Ragnhild has milk to spare.',
  varied:'Runa had fish last night and wanted something different.',
  kept:'This neighbour kept their word before.',
  missed:'The other neighbour’s promised food wasn’t there last time.'
 });
 const OUTCOMES=Object.freeze({kept:'Kept their word',missed:'Promised food was unavailable',reserve:'Had none to spare'});
 function aidState(x,cursor){
  const d=int(x?.day??-1,-1,Math.floor(cursor/DAY));
  const valid=d>=0&&cursor>=d*DAY+CHAT.leave&&Object.hasOwn(CONTACTS,x?.who);
  const who=valid?x.who:null,day=valid?d:-1;
  const canGo=who==='liv'&&cursor>=d*DAY+MILK_TALK.leave;
  const canAgree=who&&cursor>=d*DAY+(who==='liv'?MILK_TALK.meet:CHAT.meet);
  const edges=Object.fromEntries(Object.keys(CONTACTS).map(id=>{
   const e=x?.edges?.[id],at=int(e?.at??-1,-1,cursor);
   return [id,at>=0&&Object.hasOwn(OUTCOMES,e?.outcome)?{at,score:int(e?.score??0,-3,3),outcome:e.outcome}:null];
  }));
  return {day,who,reason:valid&&Object.hasOwn(WHY,x?.reason)?x.reason:null,going:!!(canGo&&x?.going),
   agreed:!!(canAgree&&x?.agreed),resolved:!!(canAgree&&x?.resolved),edges,
   milkAt:int(x?.milkAt??-1,-1,cursor),milkMeals:int(x?.milkMeals??0,0,LIMIT)};
 }
 function edgeScore(e,t){
  if(!e||e.at>t||t-e.at>=DAY*8)return 0;
  return Math.sign(e.score)*Math.max(0,Math.abs(e.score)-Math.floor((t-e.at)/(DAY*3)));
 }
 function rememberAid(q,id,t,outcome){
  const e=q.aid.edges[id];
  if(e?.at>=t)return;
  // A truthful reserve refusal does not lower anyone's reliability.
  const base=edgeScore(e,t),score=base+(outcome==='kept'?1:outcome==='missed'?-2:0);
  q.aid.edges[id]={at:t,score:Math.max(-3,Math.min(3,score)),outcome};
 }
 function canAskMilk(q){return q.stock.milk>MILK_TALK.reserve&&!foldNeedsVisit(q);}
 function chooseAid(q,t){
  const a=q.aid,s=q.stock;
  if(s.grain!==0)return;
  const fish=s.fish>0,milk=s.bread<=1&&canAskMilk(q);
  if(!fish&&!milk)return;
  const varied=q.meals.runa.food==='fish'&&s.milk>=4;
  const fs=edgeScore(a.edges.asa,t),ms=edgeScore(a.edges.liv,t);
  const useMilk=milk&&(!fish||(varied?4:0)+2*ms>1+2*fs);
  Object.assign(a,{day:q.day,who:useMilk?'liv':'asa',going:false,agreed:false,resolved:false});
  const own=useMilk?ms:fs,other=useMilk?fs:ms;
  a.reason=fish&&milk&&own>other?(other<0?'missed':'kept'):
   useMilk?(varied&&fish?'varied':'reserve'):'fish';
 }
 function milkRemembered(q,t){
  return q.aid.milkAt>=0&&q.aid.milkAt<=t&&t-q.aid.milkAt<=DAY*2;
 }
 function aidView(q,time){
  const a=q.aid;
  if(!a.who||a.day<0||Math.floor(atTime(time)/DAY)-a.day>=8)return null;
  return {with:CONTACTS[a.who],why:WHY[a.reason]||'',notes:Object.entries(a.edges).flatMap(([id,e])=>
   e&&e.at<=time&&time-e.at<DAY*8?[{with:CONTACTS[id],outcome:OUTCOMES[e.outcome]}]:[])};
 }
 const DAILY=Object.freeze(['catch','bread','fittings','grazed','hayCut','milk','fodder','breadEaten','fishEaten','missedSupper']);
 const finite=(v,f=0)=>Number.isFinite(v)?v:f;
 const int=(v,lo,hi)=>(v=Math.floor(finite(v,lo)),Math.max(lo,Math.min(hi,v)));
 const atTime=t=>Math.max(0,Math.min(LIMIT,finite(t,0)));
 const phase=t=>atTime(t)%DAY;
 function create(saved,time=0){
  const q=saved?.version===1?saved:null;
  const cursor=int(q?.cursor??time,0,LIMIT);
  const stock={};
  const totals={};
  for(const k of Object.keys(START))stock[k]=int(q?.stock?.[k]??START[k],0,CAP[k]);
  for(const k of DAILY)totals[k]=int(q?.totals?.[k]??0,0,LIMIT);
  const workDone=Object.fromEntries(PEOPLE.map(p=>[p.id,int(q?.workDone?.[p.id]??-1,-1,cursor)]));
  const meals=Object.fromEntries(PEOPLE.map(p=>{
   const previous=q?.meals?.[p.id];
   return [p.id,{at:int(previous?.at??-1,-1,cursor),food:['bread','fish','milk'].includes(previous?.food)?previous.food:null}];
  }));
  const habits=Object.fromEntries(PEOPLE.map(({id})=>{
   const old=q?.habits?.[id],start=int(old?.started??-1,-1,cursor);
   const end=int(old?.until??-1,-1,LIMIT),rule=BREAKS[id],d=Math.floor(cursor/DAY);
   const valid=start===d*DAY+rule.start&&(end===d*DAY+rule.end||(id==='torsten'&&end===d*DAY+108));
   return [id,{work:int(old?.work??(id==='liv'&&q?.grazedToday>=3?1:workDone[id]>=d*DAY?1:0),0,4),
    missed:int(old?.missed??(meals[id].at>=0&&!meals[id].food?1:0),0,2),
    started:valid?start:-1,until:valid?end:-1}];
  }));
  const at=int(q?.talk?.at??-1,-1,cursor);
  const talk=at>=0&&at%DAY===CHAT.meet&&Object.hasOwn(WORDS,q?.talk?.topic)?
   {at,topic:q.talk.topic}:null;
  const outing=int(q?.outing??-1,-1,cursor);
  return {version:1,cursor,stock,totals,workDone,meals,habits,aid:aidState(q?.aid,cursor),talk,fold:foldState(q?.fold,cursor),outing:outing%DAY===CHAT.leave?outing:-1,grazedToday:int(q?.grazedToday??0,0,7),day:int(q?.day??Math.floor(cursor/DAY),0,LIMIT)};
 }
 function snapshot(state){
  return {version:1,cursor:state.cursor,day:state.day,grazedToday:state.grazedToday,talk:state.talk?{...state.talk}:null,fold:{...state.fold},outing:state.outing,stock:{...state.stock},totals:{...state.totals},workDone:{...state.workDone},aid:{...state.aid,edges:Object.fromEntries(Object.entries(state.aid.edges).map(([k,e])=>[k,e?{...e}:null]))},habits:Object.fromEntries(PEOPLE.map(({id})=>[id,{...state.habits[id]}])),meals:Object.fromEntries(PEOPLE.map(p=>[p.id,{...state.meals[p.id]}]))};
 }
 function transfer(stock,from,to,n){
  const amount=Math.min(n,stock[from],CAP[to]-stock[to]);
  stock[from]-=amount;stock[to]+=amount;return amount;
 }
 function isMealToday(q,id){
  const {at,food}=q.meals[id];
  return !!food&&Math.floor(at/DAY)===q.day;
 }
 function canTalk(q,topic){
  if(!topic)return false;
  // A lead on actual food is worth stopping for. Small talk or a
  // discussion with no food left is not, when someone is exhausted or hungry.
  const since=q.talk?.topic===topic?q.day-Math.floor(q.talk.at/DAY):Infinity;
  if(topic==='fishSupper')return since>2;
  if(since<=1)return false;
  return CHAT.ids.every(id=>{
   const h=q.habits[id];
   const unrelieved=id==='asa'&&h.work>=3&&h.started<q.day*DAY;
   return h.missed<2&&!unrelieved;
  });
 }
 function dailyBreak(q,id,t,p,mind){
  const rule=BREAKS[id],h=q.habits[id];
  if(p!==rule.start||h.missed>=2||(id==='runa'&&q.aid.day===q.day&&q.aid.going))return;
  if(h.work<rule.effort&&!h.missed&&!mind?.tired?.(id))return;
  h.started=t;
  h.until=t-p+(id==='torsten'&&foldNeedsVisit(q)?108:rule.end);
 }
 function run(state,kind,n,m,mind){
  const s=state.stock,t=state.totals;
  const done=(id,total,n)=>{t[total]+=n;if(n>0){state.workDone[id]=state.day*DAY+m;state.habits[id].work=Math.min(4,state.habits[id].work+1);}};
  switch(kind){
   case 'renew':s.shoal=Math.min(CAP.shoal,s.shoal+n);s.grass=Math.min(CAP.grass,s.grass+m);break;
   case 'fish':done('asa','catch',transfer(s,'shoal','fish',n));break;
   case 'bread':done('runa','bread',transfer(s,'grain','bread',n));break;
   case 'fittings':done('torsten','fittings',transfer(s,'timber','fittings',n));break;
   case 'graze':{
    const bite=Math.min(n,s.grass);s.grass-=bite;t.grazed+=bite;state.grazedToday+=bite;
    if(m===62&&state.grazedToday>=3)state.habits.liv.work++;
    break;
   }
   case 'hay':done('liv','hayCut',transfer(s,'grass','hay',n));break;
   case 'milk':{
    const milk=Math.min(n,Math.floor(state.grazedToday/2),CAP.milk-s.milk);
    s.milk+=milk;done('liv','milk',milk);break;
   }
   case 'feed':{
    // Hay is backup when the meadow cannot feed the herd; no fake item disappears.
    const shortfall=Math.max(0,7-state.grazedToday);
    const eaten=Math.min(n,shortfall,s.hay);s.hay-=eaten;t.fodder+=eaten;state.grazedToday+=eaten;break;
   }
   case 'supper':{
    const id=PEOPLE[n].id,early=m===EARLY[id],h=state.habits[id];
    if(isMealToday(state,id)||(early&&((h.missed<2&&!mind?.hungry?.(id))||!(s.fish||s.bread))))break;
    let food=null;
    const remembersFish=id==='runa'&&state.talk?.topic==='fishSupper'&&s.grain===0&&
     state.day-Math.floor(state.talk.at/DAY)<=2;
    const prefersFish=(id==='asa'&&s.fish>=10)||(id==='liv'&&s.fish>=6&&s.bread<=1);
    const a=state.aid,now=state.day*DAY+m,chosen=id==='runa'&&a.day===state.day;
    const wontWait=a.who==='liv'&&!(a.agreed||milkRemembered(state,now));
    if(chosen&&s.grain===0&&a.who==='liv'&&!wontWait&&s.milk>MILK_TALK.reserve){
     s.milk--;a.milkMeals=Math.min(LIMIT,a.milkMeals+1);food='milk';
    }else if((remembersFish||prefersFish)&&s.fish>0){s.fish--;t.fishEaten++;food='fish';}
    else if(s.bread>0){s.bread--;t.breadEaten++;food='bread';}
    else if(s.fish>0){s.fish--;t.fishEaten++;food='fish';}
    else t.missedSupper++;
    if(chosen&&a.agreed&&!a.resolved){
     const offered=a.who==='liv'?'milk':'fish';
     const available=a.who==='liv'?s.milk>MILK_TALK.reserve:s.fish>0;
     if(food===offered)rememberAid(state,a.who,now,'kept');
     else if(s.grain===0&&!available)rememberAid(state,a.who,now,'missed');
     a.resolved=true;
    }
    h.missed=food?0:Math.min(2,h.missed+1);
    state.meals[id]={at:state.day*DAY+m,food};break;
   }
  }
 }
 function advance(state,time,mind){
  const next=Math.floor(atTime(time));
  if(next<=state.cursor)return state;
  const from=Math.max(state.cursor,next-MAX_STEPS);
  for(let t=from+1;t<=next;t++){
   const d=Math.floor(t/DAY),p=t%DAY;
   if(d!==state.day){
    state.day=d;state.grazedToday=0;
    for(const {id} of PEOPLE)Object.assign(state.habits[id],{work:0,started:-1,until:-1});
   }
   for(const [when,kind,n,m] of EVENTS)if(when===p)run(state,kind,n,kind==='renew'?m:p,mind);
   foldTick(state,t,p);
   const a=state.aid;
   if(p===CHAT.leave){
    chooseAid(state,t);
    if(!(a.day===d&&a.who==='liv')&&canTalk(state,meetingTopic(state.stock)))state.outing=t;
   }
   if(p===MILK_TALK.leave&&a.day===d&&a.who==='liv'&&!milkRemembered(state,t)&&state.stock.grain===0&&canAskMilk(state))a.going=true;
   if(p===MILK_TALK.meet&&a.day===d&&a.going){
    a.agreed=state.stock.milk>MILK_TALK.reserve;
    if(a.agreed)a.milkAt=t;
    else rememberAid(state,'liv',t,'reserve');
   }
   for(const {id,variant} of PEOPLE){
    dailyBreak(state,id,t,p,mind);
    if(p===EARLY[id])run(state,'supper',variant,p,mind);
   }
   if(p===CHAT.meet&&state.outing===d*DAY+CHAT.leave){
    const topic=meetingTopic(state.stock);
    if(canTalk(state,topic)){
     state.talk={at:t,topic};
     if(topic==='fishSupper'&&a.day===d&&a.who==='asa')a.agreed=true;
    }
   }
   state.cursor=t;mind?.completed?.(state,t);
  }
  state.cursor=next;
  return state;
 }
 const point=p=>Array.isArray(p)&&p.length>=2&&p.slice(0,2).every(x=>Number.isFinite(x)&&Math.abs(x)<=100000);
 const route=r=>Array.isArray(r)&&r.length>=2&&r.length<=24&&r.every(point);
 const compiled=new WeakMap();
 function compile(r){
  if(!Array.isArray(r))return null;
  if(compiled.has(r))return compiled.get(r);
  if(!route(r)){compiled.set(r,null);return null;}
  const segments=[];let total=0;
  for(let i=1;i<r.length;i++){
   const a=r[i-1],b=r[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(!len)continue;
   segments.push({a,dx,dy,len});total+=len;
  }
  const result={segments,total,first:r[0],last:r[r.length-1]};
  compiled.set(r,result);return result;
 }
 function along(r,t,reverse=false){
  const {segments,total,first}=r;
  if(!segments.length)return stationary(first);
  let distance=Math.max(0,Math.min(1,reverse?1-t:t))*total;
  for(let i=0;i<segments.length;i++){
   const {a,dx,dy,len}=segments[i];
   if(distance<=len||i===segments.length-1){
    const k=distance/len,dir=Math.abs(dx)>=Math.abs(dy)?((reverse?-dx:dx)>0?'right':'left'):((reverse?-dy:dy)>0?'down':'up');
    return {x:a[0]+dx*k,y:a[1]+dy*k,dir,moving:true};
   }
   distance-=len;
  }
 }
 function stationary(p){return {x:p[0],y:p[1],dir:'down',moving:false};}
 function onRoute(r,p,start,end,activity,idle){
  if(p<start||p>=end+WALK)return {...stationary(r.first),activity:idle,inside:true};
  if(p<start+WALK)return {...along(r,(p-start)/WALK),activity:'On the way out',inside:false};
  if(p>=end)return {...along(r,(p-end)/WALK,true),activity:'On the way back',inside:false};
  return {...stationary(r.last),activity,inside:false};
 }
 function view(state,time,layout={}){
  const p=phase(time),people=[],animals=[];
  for(const person of PEOPLE){
   const r=compile(layout?.people?.[person.id]);if(!r)continue;
   const day=Math.floor(atTime(time)/DAY);
   const repairer=person.id==='torsten',keeper=person.id==='liv';
   const foldLayout=layout?.fold?.[person.id];
   const foldAsked=(keeper||repairer)&&foldLayout&&state.fold.request===day*DAY+FOLD.depart;
   const foldAccepted=foldAsked&&['help','done','missed'].includes(state.fold.outcome);
   const a=state.aid,foodGuest=person.id==='runa',milkPartner=(foodGuest||keeper)&&a.day===day&&a.who==='liv'&&a.going;
   const end=repairer&&foldAsked?(foldAccepted?FOLD.back:122):foodGuest&&milkPartner?MILK_TALK.back:person.end;
   const pose=onRoute(r,p,person.start,end,person.activity,'Resting at home');
   if(pose.inside){
    const supper=149+person.variant*2;
    const meal=state.meals[person.id];
    const served=meal.at-day*DAY;
    if(served>=0&&p>=served&&p<served+6){
     pose.homeAction=meal.food?'supper':'hungry';
     if(meal.food)pose.cargo=meal.food;
    }else pose.homeAction=p>=supper+6||p<person.start-4?'sleep':'home';
   }else if(!pose.moving){
    const window=WORK[person.id].find(([start,,end])=>p>=start&&p<end);
    pose.activity=IDLE[person.id];
    if(window){
     const [,done,,action,activity,input,output]=window;
     const blocked=(input&&state.stock[input]===0)||(output&&state.stock[output]>=CAP[output])||
      (action==='milk'&&state.grazedToday<2);
     if(p>=done){
      // Stow the batch only if the last clock edge actually produced it; a full store or
      // an empty input can leave a perfectly ordinary quiet shift.
      if(state.workDone[person.id]===Math.floor(atTime(time)/DAY)*DAY+done){
       pose.action='stow';pose.cargo=output;
       const span=window[2]-done,k=(p-done)/span;
       pose.x+=Math.sin(k*Math.PI)*9;pose.y+=Math.sin(k*Math.PI)*11;
       pose.moving=true;pose.dir=k<.5?'right':'left';
       pose.activity='Putting away '+(output==='fittings'?'boat fittings':output||'the tools');
      }
     }else if(!blocked){
      pose.action=action;pose.activity=activity;pose.dir='right';
     }else if(input&&state.stock[input]===0)pose.activity=NO_INPUT[input];
    }
   }
   const h=state.habits[person.id],rule=BREAKS[person.id];
   const absolute=atTime(time);
   const breakPath=h.started===day*DAY+rule.start&&absolute>=h.started&&absolute<h.until&&!pose.inside?
    compile(layout?.breaks?.[person.id]):null;
   if(breakPath){
    const walk=person.id==='runa'?1.3:2.2,back=absolute>=h.until-walk,out=absolute<h.started+walk;
    const pos=out||back?along(breakPath,back?(absolute-h.until+walk)/walk:(absolute-h.started)/walk,back):
     {...stationary(breakPath.last),dir:rule.dir};
    Object.assign(pose,pos,{inside:false,activity:out?'Stepping away for a break':back?'Returning from a break':rule.activity,
     action:out||back?undefined:rule.action,cargo:undefined});
   }
   const participant=CHAT.ids.indexOf(person.id);
   const socialPath=participant>=0&&p>=CHAT.leave&&p<CHAT.back&&state.outing===day*DAY+CHAT.leave?
    compile(layout?.social?.[person.id]):null;
   if(socialPath){
    const arrived=p>=CHAT.meet&&p<CHAT.part,returning=p>=CHAT.part;
    const socialPose=arrived?{...stationary(socialPath.last),dir:participant===0?'left':'right'}:
     along(socialPath,returning?(p-CHAT.part)/(CHAT.back-CHAT.part):(p-CHAT.leave)/(CHAT.meet-CHAT.leave),returning);
    Object.assign(pose,socialPose,{inside:false,activity:arrived?(state.talk?.at===day*DAY+CHAT.meet?'Catching up':'Leaving the talk for later'):returning?'Walking back to work':'Going to meet '+(participant===0?'Åsa':'Runa')});
    const words=state.talk?.at===day*DAY+CHAT.meet?WORDS[state.talk.topic]:null;
    if(arrived&&words&&participant===Math.floor(p-CHAT.meet))pose.speech=words[participant];
   }
   if(participant>=0&&state.talk&&state.talk.at<=atTime(time)){
    const rival=participant===0?'Åsa':'Runa';
    pose.lastTalk={with:rival,at:state.talk.at,line:WORDS[state.talk.topic][1-participant]};
   }
   const path=milkPartner&&p>=MILK_TALK.leave&&p<MILK_TALK.back?compile(layout?.milkTalk?.[person.id]):null;
   if(path){
    const m=MILK_TALK,meeting=p>=m.meet&&p<m.part,back=p>=m.part;
    const position=meeting?{...stationary(path.last),dir:foodGuest?'left':'right'}:
     along(path,back?(p-m.part)/(m.back-m.part):(p-m.leave)/(m.meet-m.leave),back);
    Object.assign(pose,position,{inside:false,action:undefined,cargo:undefined,
     activity:meeting?'Talking about supper':back?'Heading back from the market lane':'Going to meet '+(foodGuest?'Ragnhild':'Runa')});
    if(meeting&&(foodGuest?p<m.meet+1:p>=m.meet+1))pose.speech=foodGuest?'Any milk to spare for supper?':
     a.agreed?'There’s milk in the byre. Take a cup.':'I need to keep what’s left at the byre.';
   }
   if(foodGuest)pose.help=aidView(state,time);
   if(foldAsked&&p>=FOLD.depart&&p<end){
    const toward=compile(foldLayout.meet),through=compile(foldLayout.repair),back=compile(foldLayout.back);
    if(toward&&through&&back){
     let pos,activity,action,speech;
     if(p<FOLD.ask){
      pos=along(toward,(p-FOLD.depart)/(FOLD.ask-FOLD.depart));
      activity=keeper?'Looking for Torsten':'Meeting Ragnhild';
     }else if(p<FOLD.part){
      pos={...stationary(toward.last),dir:keeper?'right':'left'};activity='Talking about the fold';
      if(keeper&&p<FOLD.ask+1)speech=FOLD_ASK;
      if(repairer&&p>=FOLD.ask+1)speech=FOLD_REPLIES[state.fold.outcome];
     }else if(!foldAccepted){
      const until=122;
      if(p<until){pos=along(toward,(p-FOLD.part)/(until-FOLD.part),true);activity='Returning to work';}
     }else if(p<FOLD.repair){
      pos=along(through,(p-FOLD.part)/(FOLD.repair-FOLD.part));activity='Walking to the loose brace';
     }else if(p<FOLD.finish){
      pos={...stationary(through.last),dir:keeper?'left':'right'};
      if(state.fold.outcome==='done'){
       activity=keeper?'Holding the brace steady':'Fitting the new strap';
       action=repairer?'brace':'steady';
      }else{activity='No spare strap left';if(repairer)speech='The spare has gone. I’ll come back.';}
     }else{
      pos=along(back,(p-FOLD.finish)/(end-FOLD.finish));activity='Returning from the fold';
     }
     if(pos)Object.assign(pose,pos,{inside:false,activity,action,speech});
    }
   }
   if((keeper||repairer)&&state.fold.outcome&&state.fold.request+FOLD.ask-FOLD.depart<=atTime(time)){
    const reply=state.fold.outcome==='missed'?'The spare has gone. I’ll come back.':FOLD_REPLIES[state.fold.outcome];
    pose.lastTalk={with:keeper?'Torsten':'Ragnhild',at:state.fold.request+FOLD.ask-FOLD.depart,line:keeper?reply:FOLD_ASK};
   }
   people.push({...person,...pose});
  }
  for(const herd of HERDS){
   const routes=layout?.animals?.[herd.kind];
   if(!Array.isArray(routes))continue;
   for(let i=0;i<Math.min(herd.count,routes.length);i++){
    const r=compile(routes[i]);if(!r)continue;
    const draw=onRoute(r,p,herd.start+i*.55,herd.end+i*.4,'Grazing','Resting in the pen');
    const {inside,...position}=draw;
    // Short, bounded head-down shifts around each authored grazing anchor.
    if(!inside&&!draw.moving){
     const gait=p*.27+i*1.74,step=Math.sin(gait);
     position.x+=step*8;position.y+=Math.sin(gait*.5)*4;
     position.dir=Math.cos(gait)>0?'right':'left';
     position.grazing=Math.cos(gait*2)<.36;
     position.moving=!position.grazing;
     const keeper=people.find(person=>person.id==='liv');
     if(herd.kind==='cattle'&&i===1&&keeper&&p>=92&&p<113){
      const k=Math.min(1,(p-92)/7,(113-p)/10),lift=k*k*(3-2*k);
      position.x+=(keeper.x+39-position.x)*lift;
      position.y+=(keeper.y-2-position.y)*lift;
      position.dir=p<103?'right':'left';position.grazing=false;
      position.moving=k<1;position.activity=k===1?'Standing at the milking pail':'Walking by the fold';
     }
    }
    animals.push({id:herd.kind+'-'+i,name:herd.label,kind:herd.kind,variant:i,pen:inside,...position});
   }
  }
  return {people,animals,stock:{...state.stock},fold:{...state.fold}};
 }
 // Inland households have their own ledger. They do not draw from harbour supplies.
 const hamletHomes=Object.freeze({
  24000:Object.freeze({x:655,y:5510}),24003:Object.freeze({x:564,y:5910}),
  24005:Object.freeze({x:1160,y:5860}),24006:Object.freeze({x:950,y:6380})
 });
 const homeSill=(id,offset)=>[hamletHomes[id].x,hamletHomes[id].y+offset];
 const hamletHome=Object.freeze([homeSill(24000,8),homeSill(24000,42),[778,5638],[856,5755],[850,5935],[850,5999]]);
 const hamletBarn=Object.freeze([[850,5999],[828,6025],[746,6055],[723,6090],[725,6206],[680,6264],[680,6428],[938,6421]]);
 const hamletPath=Object.freeze([...hamletHome,...hamletBarn.slice(1)]);
 const hamletField=Object.freeze({x:862,y:5963,w:86,h:110});
 const hamletPlace=Object.freeze({x:938,y:6421});
 const HAMLET_MEALS=Object.freeze({sigrid:150,hallvard:154,tove:156});
 const hamletCap=Object.freeze({seed:6,grain:32,fish:3,grass:18,wool:16,fleece:3,fibre:4,yarn:6,cloth:12});
 const hamletFold=Object.freeze({left:488,right:696,top:6042,bottom:6202,gateY:6129,gateHalf:18});
 const woolPlace=Object.freeze({x:869,y:6440});
 const shepherdHome=Object.freeze([homeSill(24003,8),homeSill(24003,42),[620,5991],[720,6016],[720,6129],[690,6129],[658,6129]]);
 const shepherdBarn=Object.freeze([[658,6129],[690,6129],[724,6129],[724,6208],[677,6264],[677,6438],[869,6440]]);
 const shepherdPath=Object.freeze([...shepherdHome,...shepherdBarn.slice(1)]);
 const loomHome=Object.freeze([homeSill(24005,8),homeSill(24005,40),[1160,5965],[1205,5975]]);
 const loomBarn=Object.freeze([[1205,5975],[1164,6078],[1164,6320],[1180,6422],[1020,6440],[869,6440]]);
 const loomJourney=Object.freeze([...loomHome,...loomBarn.slice(1)]);
 const loomPlace=Object.freeze({x:1205,y:5975});
 const sheepPaths=Object.freeze([
  [[630,6138],[655,6129],[712,6129],[726,6136],[724,6163]],
  [[603,6095],[655,6129],[712,6129],[726,6145],[727,6178]]
 ]);
 const hamletPaths=Object.freeze([hamletHome,hamletBarn,shepherdHome,shepherdBarn,...sheepPaths,loomHome,loomBarn]);
 const defaultHamletLayout=Object.freeze({home:hamletHome,journey:hamletPath,paths:hamletPaths});
 function farmhouseLayout(x,y,clear,lanesClear){
  if(!Number.isFinite(x)||!Number.isFinite(y)||typeof clear!=='function'||typeof lanesClear!=='function')return null;
  const h=hamletHomes[24000],dx=x-h.x,dy=y-h.y;
  if(Math.hypot(dx,dy)>768)return null;
  if(!dx&&!dy)return defaultHamletLayout;
  const a=[x,y+8],b=[x,y+42],junction=hamletHome[2];
  const home=[a,b,...hamletHome.slice(2)],paths=[home,...hamletPaths.slice(1)];
  if(!clear(a,b)||!clear(b,junction)||!lanesClear([home.slice(2),...paths.slice(1),barleyPath]))return null;
  return {home,journey:[...home,...hamletBarn.slice(1)],paths};
 }
 function hamletFenceBlocked(x,y){
  const {left:l,right:r,top:t,bottom:b,gateY:g,gateHalf:h}=hamletFold;
  if(x<l-4||x>r+4||y<t-4||y>b+4)return false;
  return Math.abs(x-l)<=4||Math.abs(y-t)<=4||Math.abs(y-b)<=4||(Math.abs(x-r)<=4&&Math.abs(y-g)>=h);
 }
 function hamletShear(q){return !q.rawWool&&q.wool+2<=hamletCap.wool?q.fleece.findIndex(f=>f===hamletCap.fleece):-1;}
 const BARLEY=Object.freeze({leave:16,load:29,arrive:55,back:57,barn:102,leaveBarn:106,home:121,reserve:6,max:2,fishReserve:4});
 const barleyPath=Object.freeze([[938,6421],[1085,6423],[1212,6426],[1380,6440],[1480,6440],
  [1640,6670],[1785,6900],[1840,7160],[1897,7365],[1890,7429],[1785,7429],[1688,7394]].map(Object.freeze));
 function barleyState(raw,cursor){
  const day=int(raw?.day??-1,-1,Math.floor(cursor/DAY));
  const loaded=int(raw?.loaded??0,0,day>=0&&cursor>=day*DAY+BARLEY.load?BARLEY.max:0);
  const accepted=int(raw?.accepted??0,0,day>=0&&cursor>=day*DAY+BARLEY.arrive?loaded:0);
  const giftAt=int(raw?.giftAt??-1,-1,cursor),giftValid=day>=0&&giftAt===day*DAY+BARLEY.arrive&&accepted>0;
  const fishGiven=int(raw?.fishGiven??0,0,LIMIT),fishDelivered=int(raw?.fishDelivered??0,0,fishGiven),returnDay=int(raw?.fishReturnDay??-1,-1,Math.floor(cursor/DAY));
  return {day,cargo:int(raw?.cargo??0,0,loaded-accepted),loaded,
   accepted,total:int(raw?.total??0,0,LIMIT),
   giftAt:giftValid?giftAt:-1,fishCargo:giftValid?int(raw?.fishCargo??0,0,Math.min(1,fishGiven-fishDelivered)):0,
   fishGiven,fishDelivered,fishStoredAt:int(raw?.fishStoredAt??-1,-1,cursor),fishReturnDay:fishGiven&&day>=0&&returnDay>day&&cursor>=returnDay*DAY+BARLEY.leave?returnDay:-1,
   returned:int(raw?.returned??0,0,LIMIT),seenAt:int(raw?.seenAt??-1,-1,cursor),
   heardAt:int(raw?.heardAt??-1,-1,cursor),messageBarley:int(raw?.messageBarley??0,0,2),
   messageWool:int(raw?.messageWool??0,0,hamletCap.wool),messageCloth:int(raw?.messageCloth??0,0,hamletCap.cloth)};
 }
 function hamletCreate(saved,time){
  const q=saved?.version===1?saved:null;
  const cursor=int(q?.cursor??time,0,LIMIT);
  const sown=int(q?.sown??-1,-1,cursor);
  const grainUsed=int(q?.mealPot?.grainUsed??0,0,LIMIT),served=int(q?.mealPot?.served??0,0,Math.min(LIMIT,3*grainUsed));
  const supply=barleyState(q?.supply,cursor),fishEaten=int(q?.fishEaten??0,0,supply.fishDelivered);
  return {version:1,cursor,seed:int(q?.seed??6,0,hamletCap.seed),grain:int(q?.grain??0,0,hamletCap.grain),
   fish:int(q?.fish??0,0,Math.min(hamletCap.fish,supply.fishDelivered-fishEaten)),fishEaten,
   supply,mealPot:{remaining:int(q?.mealPot?.remaining??0,0,Math.min(2,Math.max(0,3*grainUsed-served))),grainUsed,served,missed:int(q?.mealPot?.missed??0,0,LIMIT)},meals:Object.fromEntries(Object.keys(HAMLET_MEALS).map(id=>{
    const at=int(q?.meals?.[id]?.at??-1,-1,cursor);
    return [id,{at:at>=0&&at%DAY===HAMLET_MEALS[id]?at:-1,food:at>=0&&at%DAY===HAMLET_MEALS[id]&&['barley','fish'].includes(q?.meals?.[id]?.food)?q.meals[id].food:null}];
   })),sown,cut:int(q?.cut??0,0,8),harvested:int(q?.harvested??0,0,LIMIT),stored:int(q?.stored??0,0,LIMIT),
   lastSheared:int(q?.lastSheared??-1,-1,cursor),shornIndex:int(q?.shornIndex??-1,-1,1),grass:int(q?.grass??10,0,hamletCap.grass),wool:int(q?.wool??0,0,hamletCap.wool),
   rawWool:int(q?.rawWool??0,0,2),woolStored:int(q?.woolStored??0,0,LIMIT),grazed:int(q?.grazed??0,0,LIMIT),
   fleece:[0,1].map(i=>int(q?.fleece?.[i]??0,0,hamletCap.fleece)),
   loomDay:int(q?.loomDay??-1,-1,Math.floor(cursor/DAY)),parcel:int(q?.parcel??0,0,2),
   fibre:int(q?.fibre??0,0,hamletCap.fibre),yarn:int(q?.yarn??0,0,hamletCap.yarn),
   cloth:int(q?.cloth??0,0,hamletCap.cloth),woven:int(q?.woven??0,0,LIMIT)};
 }
 // One meal may draw only from genuine surplus after the seed/trade reserve.
 function hamletMeal(q,id,t){
  if(!Object.hasOwn(HAMLET_MEALS,id)||q.cursor!==t||t%DAY!==HAMLET_MEALS[id]||q.meals[id].at===t)return null;
  const pot=q.mealPot;
  if(!pot.remaining&&q.grain>BARLEY.reserve){q.grain--;pot.grainUsed=Math.min(LIMIT,pot.grainUsed+1);pot.remaining=3;}
  const food=pot.remaining>0?'barley':q.fish>0?'fish':null;
  if(food==='barley'){pot.remaining--;pot.served=Math.min(LIMIT,pot.served+1);}
  else if(food==='fish'){q.fish--;q.fishEaten=Math.min(LIMIT,q.fishEaten+1);}
  else pot.missed=Math.min(LIMIT,pot.missed+1);
  q.meals[id]={at:t,food};return {...q.meals[id]};
 }
 const hamletRipe=(q,t)=>q.sown>=0&&Math.floor(t/DAY)-Math.floor(q.sown/DAY)>=2;
 const hamletSow=q=>q.sown<0&&q.seed>=3&&q.cut===0;
 const hamletReap=(q,t)=>hamletRipe(q,t)&&q.cut===0&&q.grain+8<=hamletCap.grain;
 function hamletAdvance(q,time){
  const next=Math.floor(atTime(time));
  if(next<=q.cursor)return q;
  for(let t=Math.max(q.cursor,next-DAY)+1;t<=next;t++){
   switch(t%DAY){
    case 19:q.grass=Math.min(hamletCap.grass,q.grass+5);break;
    case 30:if(!q.parcel&&q.wool>=2&&q.fibre+2<=hamletCap.fibre&&q.cloth<hamletCap.cloth)q.loomDay=Math.floor(t/DAY);break;
    case 47:if(q.loomDay===Math.floor(t/DAY)&&!q.parcel&&q.wool>=2){q.wool-=2;q.parcel=2;}break;
    case 48:if(q.supply.day!==Math.floor(t/DAY)&&hamletSow(q)){q.seed-=3;q.sown=t;}break;
    case 63:if(q.parcel&&q.fibre+q.parcel<=hamletCap.fibre){q.fibre+=q.parcel;q.parcel=0;}break;
    case 81:if(q.fibre>=2&&q.yarn+2<=hamletCap.yarn){q.fibre-=2;q.yarn+=2;}break;
    case 51:case 55:{
     const i=t%DAY===51?0:1;
     if(q.grass>=2){q.grass-=2;q.grazed=Math.min(LIMIT,q.grazed+2);q.fleece[i]=Math.min(hamletCap.fleece,q.fleece[i]+1);}break;
    }
    case 84:{
     const i=hamletShear(q);if(i>=0){q.fleece[i]=0;q.rawWool=2;q.lastSheared=t;q.shornIndex=i;}break;
    }
    case 101:{
     const amount=Math.min(q.rawWool,hamletCap.wool-q.wool);q.rawWool-=amount;q.wool+=amount;q.woolStored=Math.min(LIMIT,q.woolStored+amount);break;
    }
    case 86:if(q.supply.day!==Math.floor(t/DAY)&&hamletReap(q,t)){q.sown=-1;q.cut=8;q.harvested=Math.min(LIMIT,q.harvested+8);}break;
    case 105:{
     const delivered=Math.min(q.cut,hamletCap.grain-q.grain);
     q.cut-=delivered;q.grain+=delivered;q.stored=Math.min(LIMIT,q.stored+delivered);break;
    }
    case 112:if(q.seed<3&&q.grain>=3){q.grain-=3;q.seed+=3;}break;
    case 115:if(q.yarn>=2&&q.cloth<hamletCap.cloth){q.yarn-=2;q.cloth++;q.woven=Math.min(LIMIT,q.woven+1);}break;
   }
  }
  q.cursor=next;
  return q;
 }
 function advanceNetwork(port,farm,time,places={}){
  const next=Math.floor(atTime(time));
  if(!port||!farm)return;
  const start=Math.max(Math.min(port.cursor,farm.cursor),next-DAY);
  if(next<=start)return;
  // Clamp both before stepping so the normal one-day budgets cannot stack
  // with the shared budget after a large clock jump.
  port.cursor=Math.max(start,port.cursor);
  farm.cursor=Math.max(start,farm.cursor);
  const q=farm.supply,open=places.road!==false;
  const returnCargo=()=>{
   const n=Math.min(q.cargo,hamletCap.grain-farm.grain);
   farm.grain+=n;q.cargo-=n;q.returned=Math.min(LIMIT,q.returned+n);
  };
  const returnFish=t=>{
   if(!open||!q.fishCargo||farm.fish>=hamletCap.fish)return;
   farm.fish++;q.fishCargo--;q.fishDelivered=Math.min(LIMIT,q.fishDelivered+1);q.fishStoredAt=t;
  };
  // Two actually returned reciprocal gifts earn a little goodwill. It permits
  // an earlier neighbourly run, not taking below either settlement's reserve.
  const grainNeed=()=>q.fishDelivered>=2?5:4;
  for(let t=start+1;t<=next;t++){
   const fresh=t>Math.max(port.cursor,farm.cursor),farmFresh=t>farm.cursor;
   const before=farmFresh&&places.hamletMind?{seed:farm.seed,sown:farm.sown,cut:farm.cut,harvested:farm.harvested,stored:farm.stored,grazed:farm.grazed,rawWool:farm.rawWool,woolStored:farm.woolStored,parcel:farm.parcel,fibre:farm.fibre,yarn:farm.yarn,woven:farm.woven,total:farm.supply.total,fishDelivered:farm.supply.fishDelivered,giftAt:farm.supply.giftAt,seenAt:farm.supply.seenAt,heardAt:farm.supply.heardAt}:null;
   advance(port,t,places.mind);hamletAdvance(farm,t);
   // Older saves may have different village clocks. Align them before trading.
   if(!fresh){if(before)places.hamletMind.completed(farm,t,before);continue;}
   const day=Math.floor(t/DAY),p=t%DAY;
   if(q.cargo&&q.day<day&&p>=BARLEY.barn)returnCargo();
   // A carrier unable to store its parcel at a closed barn retains it at
   // home. On reopening, make a real short barn trip before any new trade.
   if(q.fishCargo&&q.day<day&&p===BARLEY.leave&&open)q.fishReturnDay=day;
   if(q.fishCargo&&q.fishReturnDay===day&&p===BARLEY.load)returnFish(t);
   if(p===BARLEY.leave&&q.cargo===0&&q.fishCargo===0&&open&&port.stock.grain<=grainNeed()&&farm.grain>BARLEY.reserve&&
     !farm.cut&&!hamletSow(farm)&&!hamletReap(farm,t)){
    q.day=day;q.loaded=0;q.accepted=0;q.giftAt=-1;q.fishReturnDay=-1;
   }
   if(q.day===day&&p===BARLEY.load&&open&&port.stock.grain<=grainNeed()){
    const n=Math.min(BARLEY.max,Math.max(0,farm.grain-BARLEY.reserve),CAP.grain-port.stock.grain);
    farm.grain-=n;q.cargo=n;q.loaded=n;
   }
   if(q.day===day&&p===BARLEY.arrive&&open){
    const n=Math.min(q.cargo,CAP.grain-port.stock.grain);
    port.stock.grain+=n;q.cargo-=n;q.accepted=n;q.total=Math.min(LIMIT,q.total+n);
    // At the actual hand-off, Sigrid can ask for a parcel of surplus fish
    // if her own barn is near its reserve. A refusal is not a betrayal.
    if(n>0&&farm.grain<=BARLEY.reserve+1&&farm.fish<2&&!q.fishCargo&&port.stock.fish>BARLEY.fishReserve&&places.exchange?.(port,farm,t)!==false){
     port.stock.fish--;q.fishCargo=1;q.giftAt=t;q.fishGiven=Math.min(LIMIT,q.fishGiven+1);
    }
   }
   if(q.day===day&&p===BARLEY.barn){
    if(q.cargo)returnCargo();
    if(q.fishCargo)returnFish(t);
   }
   // At the wool shelf both owners are present. Pass around the actual
   // delivery receipt and store tally; nobody invents work they didn't see.
   if(q.day===day&&p===104&&q.loaded>0&&places.fold!==false){
    q.seenAt=t;q.messageBarley=q.accepted;q.messageWool=farm.wool;q.messageCloth=farm.cloth;
   }
   // Tove reads the receipt at her next real trip to pick up wool.
   if(p===47&&places.loom!==false&&farm.loomDay===day&&farm.parcel>0&&q.seenAt>q.heardAt&&t-q.seenAt<=DAY*3)q.heardAt=t;
   if(before)places.hamletMind.completed(farm,t,before);
  }
 }
 function supplyPose(q,time,{home,journey}){
  const f=q.supply,p=phase(time),day=Math.floor(atTime(time)/DAY);
  if(f.fishReturnDay===day&&f.day<day&&p>=BARLEY.leave&&p<45){
   const returning=p>=BARLEY.load,progress=returning?(p-BARLEY.load)/(45-BARLEY.load):(p-BARLEY.leave)/(BARLEY.load-BARLEY.leave);
   const pos=along(compile(journey),progress,returning);
   return {...pos,inside:false,activity:returning?'Returning home after the barn visit':'Taking the retained fish parcel to the barn',supplyTrip:true,barleySack:f.fishCargo>0};
  }
  if(f.day!==day||p<BARLEY.leave)return null;
  if(p>=BARLEY.home)return {...stationary(home[0]),inside:true,homeAction:p>=153?'sleep':'hearth',
   activity:'At home after the barley run',supplyTrip:true};
  const range=(a,b)=>(p-a)/(b-a);
  let pos,activity;
  if(p<BARLEY.load){pos=along(compile(journey),range(BARLEY.leave,BARLEY.load));activity='Going to collect barley';}
  else if(!f.loaded&&p<45){
   pos=along(compile(journey),range(BARLEY.load,45),true);activity='Heading home without a parcel';
  }else if(!f.loaded)return {...stationary(home[0]),inside:true,homeAction:'hearth',activity:'At home after checking the barn',supplyTrip:true};
  else if(p<BARLEY.arrive){pos=along(compile(barleyPath),range(BARLEY.load,BARLEY.arrive));activity='Carrying barley to Runa';}
  else if(p<BARLEY.back){pos={...stationary(barleyPath.at(-1)),dir:'right'};
   activity=f.giftAt===day*DAY+BARLEY.arrive?'Giving barley and receiving a fish parcel':f.accepted?'Handing barley over at the bakehouse':'Bakehouse cannot take the parcel';}
  else if(p<BARLEY.barn){pos=along(compile(barleyPath),range(BARLEY.back,BARLEY.barn),true);activity=f.fishCargo?'Carrying Saltwick fish back to the barn':f.cargo?'Taking the remaining barley back':'Walking back from Saltwick';}
  else if(p<BARLEY.leaveBarn){pos=stationary(barleyPath[0]);activity='Sharing the delivery tally at the barn';}
  else{pos=along(compile(journey),range(BARLEY.leaveBarn,BARLEY.home),true);activity='Heading home from the barn';}
  return {...pos,inside:false,activity,supplyTrip:true,barleySack:f.cargo>0||f.fishCargo>0};
 }
 function hamletView(q,time,layout=defaultHamletLayout){
  const {home,journey}=layout;
  const p=phase(time);
  const field=q.sown<0?'fallow':hamletRipe(q,time)?'ripe':Math.floor(time/DAY)===Math.floor(q.sown/DAY)?'sown':'growing';
  let pose={...stationary(home[0]),inside:true,homeAction:p<19||p>=153?'sleep':'hearth',activity:'At home'};
  if(p>=25&&p<36)pose={...along(compile(home),(p-25)/11),activity:'Walking to the barley plot'};
  else if(p>=36&&p<94){
   let activity='Checking the field',action=null;
   if(p<48&&hamletSow(q)){activity='Sowing barley by hand';action='sow';}
   else if(p>=69&&p<86&&hamletReap(q,time)){activity='Cutting ripe barley';action='sickle';}
   else if(field==='ripe'&&q.grain+8>hamletCap.grain)activity='Barn is too full for the next harvest';
   else if(field==='fallow'&&q.seed<3&&!q.cut)activity='Not enough seed to sow';
   else if(q.cut){activity='Bundling the cut barley';action='sheaf';}
   pose={...stationary(home.at(-1)),activity,action};
  }else if(p>=94&&p<105)pose={...along(compile(hamletBarn),(p-94)/11),activity:q.cut?'Carrying barley to the barn':'Checking the barn',action:q.cut?'sheaf':null};
  else if(p>=105&&p<122)pose={...stationary(hamletBarn.at(-1)),activity:q.cut?'Barn is full':'Sorting barley at the barn'};
  else if(p>=122&&p<142)pose={...along(compile(journey),(p-122)/20,true),activity:'Walking home'};
  pose=supplyPose(q,time,layout)||pose;
  if(pose.inside&&q.meals.sigrid.food&&Math.floor(time)===q.meals.sigrid.at)pose={...pose,homeAction:'supper',activity:'Eating barley porridge'};
  return {field,stock:{seed:q.seed,grain:q.grain,cut:q.cut},fish:q.fish,fishEaten:q.fishEaten,supply:{...q.supply},flock:hamletFlockView(q,time),loom:hamletLoomView(q,time),person:{id:'sigrid',name:'Sigrid',job:'Barley grower',...pose}};
 }
 function hamletFlockView(q,time){
  const p=phase(time),index=hamletShear(q);
  const today=Math.floor(atTime(time)/DAY);
  const shearing=p<84?index:q.lastSheared>=0&&Math.floor(q.lastSheared/DAY)===today?q.shornIndex:-1;
  let shepherd={...stationary(shepherdHome[0]),inside:true,homeAction:p<22||p>=153?'sleep':'hearth',activity:'At home'};
  if(p>=28&&p<39)shepherd={...along(compile(shepherdHome),(p-28)/11),activity:'Checking the sheepfold'};
  else if(p>=39&&p<90){
   const anchor=shepherdHome.at(-1);
   const point=shearing>=0?[sheepPaths[shearing][0][0]+18,sheepPaths[shearing][0][1]+3]:anchor;
   const shear=shearing>=0&&p>=76&&p<84,progress=p<76?Math.max(0,(p-71)/5):p>=85?(90-p)/5:1;
   const site=[anchor[0]+(point[0]-anchor[0])*progress,anchor[1]+(point[1]-anchor[1])*progress];
   const walking=shearing>=0&&((p>71&&p<76)||p>85);
   shepherd={...stationary(site),moving:walking,dir:p<85?'left':'right',
    activity:shear?'Shearing mature fleece':q.rawWool?'Tying the fleece for storage':'Watching the flock',
    action:shear?'shears':q.rawWool?'wool':null};
  }else if(p>=90&&p<101)shepherd={...along(compile(shepherdBarn),(p-90)/11),activity:q.rawWool?'Carrying fleece to the barn':'Checking the barn',action:q.rawWool?'wool':null};
  else if(p>=101&&p<120)shepherd={...stationary(shepherdBarn.at(-1)),activity:q.rawWool?'The wool shelf is full':'Sorting the wool shelf'};
  else if(p>=120&&p<140)shepherd={...along(compile(shepherdPath),(p-120)/20,true),activity:'Walking home'};
  if(shepherd.inside&&q.meals.hallvard.food&&Math.floor(time)===q.meals.hallvard.at)shepherd={...shepherd,homeAction:'supper',activity:'Eating barley porridge'};
  const sheep=sheepPaths.map((r,i)=>{
   const route=compile(r),leave=35+i*2,turn=62+i*2;
   let a=onRoute(route,p,leave,turn,'Grazing','Resting in the fold');
   if(a.activity==='Grazing')a={...a,x:a.x+Math.sin(p*.6+i)*3,y:a.y+Math.cos(p*.4+i)*3,grazing:q.grass>=2,
    activity:q.grass>=2?'Grazing':'Looking for grass'};
   if(i===index&&p>=76&&p<84)a.activity='Standing for shearing';
   return {id:'hamlet-sheep-'+i,kind:'sheep',fleece:q.fleece[i],...a};
  });
  return {shepherd:{id:'hallvard',name:'Hallvard',job:'Shepherd',...shepherd},sheep,grass:q.grass,wool:q.wool,rawWool:q.rawWool};
 }
 function hamletLoomView(q,time){
  const p=phase(time),errand=q.loomDay===Math.floor(atTime(time)/DAY);
  let pose={...stationary(loomHome[0]),inside:true,homeAction:p<24||p>=151?'sleep':'hearth',activity:'At home'};
  if(errand&&p>=30&&p<47)pose={...along(compile(loomJourney),(p-30)/17),activity:'Walking to the wool shelf'};
  else if(errand&&p>=47&&p<63)pose={...along(compile(loomBarn),(p-47)/16,true),activity:q.parcel?'Carrying wool from the barn':'Returning to the work yard',action:q.parcel?'wool':null};
  else if(!errand&&p>=57&&p<63)pose={...along(compile(loomHome),(p-57)/6),activity:'Walking to the work yard'};
  else if(p>=63&&p<95){
   const spin=p>=70&&p<81&&q.fibre>=2&&q.yarn+2<=hamletCap.yarn;
   pose={...stationary(loomHome.at(-1)),dir:'right',activity:spin?'Spinning fleece with a drop spindle':q.fibre?'Sorting fibres':'Sorting the work yard',action:spin?'spindle':null};
  }else if(p>=95&&p<103)pose={...along(compile(loomHome),(p-95)/8,true),activity:'Returning to the loom'};
  else if(p>=103&&p<128){
   const weave=p<115&&q.yarn>=2&&q.cloth<hamletCap.cloth;
   pose={...stationary(loomHome[0]),inside:true,homeAction:weave?'weaving':'hearth',activity:weave?'Weaving at the weighted loom':'Checking the cloth shelf',action:weave?'beater':null};
  }
  if(pose.inside&&q.meals.tove.food&&Math.floor(time)===q.meals.tove.at)pose={...pose,homeAction:'supper',activity:'Eating barley porridge'};
  if(q.supply.heardAt===Math.floor(atTime(time)/DAY)*DAY+47&&p>=47&&p<48&&q.parcel)
   pose.activity='Checking the barley receipt before bringing the wool home';
  return {weaver:{id:'tove',name:'Tove',job:'Weaver',...pose},parcel:q.parcel,fibre:q.fibre,yarn:q.yarn,cloth:q.cloth};
 }
 const hamlet=Object.freeze({create:hamletCreate,advance:hamletAdvance,meal:hamletMeal,snapshot:q=>({...q,supply:{...q.supply},mealPot:{...q.mealPot},meals:Object.fromEntries(Object.entries(q.meals).map(([id,m])=>[id,{...m}])),fleece:[...q.fleece]}),view:hamletView,
  homes:hamletHomes,barleyPath,layout:defaultHamletLayout,farmhouseLayout,paths:hamletPaths,loom:loomPlace,field:hamletField,barn:hamletPlace,wool:woolPlace,fold:hamletFold,fenceBlocked:hamletFenceBlocked,cap:hamletCap});
 return Object.freeze({DAY,PEOPLE,HERDS,CAP,create,advance,advanceNetwork,snapshot,view,hamlet,lighthouseWork});
});
