/* Woodland elf residents: sprite loading, rendering and routines. */
const elfSeedExchange=Object.freeze({
 price:3, limit:2, capacity:12,
 names:Object.freeze(['male','female','elder','blonde']),
 food(state,name){const n=state.elfTradeFood?.[name]?.berries;return this.names.includes(name)&&Number.isSafeInteger(n)?Math.max(0,Math.min(this.capacity,n)):0;},
 restoreFood(raw){
  const result={};for(const name of this.names){const bag=raw?.[name];if(!bag||typeof bag!=='object')continue;
   const berries=Number.isSafeInteger(bag.berries)?Math.max(0,Math.min(this.capacity,bag.berries)):0,last=bag.lastSnackAt;
   result[name]={berries,lastSnackAt:Number.isFinite(last)&&last>=0&&last<=1e14?last:-1};}
  return result;
 },
 offer(state,crops,elf){
  const day=Math.max(0,Math.floor(state.daytime/180));
  const key=day+':'+elf.name;
  const ledger=state.elfSeedTrades;
  const used=ledger&&Number.isSafeInteger(ledger[key])?Math.max(0,ledger[key]):0;
  return {day,key,used,name:elf.name,crops:[crops[(day+elf.i)%crops.length],crops[(day+elf.i+2)%crops.length]]};
 },
 canBuy(state,offer,crop){
  const seeds=state.gardenSeeds?.[crop];
  return this.names.includes(offer.name)&&this.food(state,offer.name)+this.price<=this.capacity&&offer.crops.includes(crop)&&offer.used<this.limit&&Number.isSafeInteger(state.berries)&&
    state.berries>=this.price&&Number.isSafeInteger(seeds)&&seeds>=0&&seeds<Number.MAX_SAFE_INTEGER;
 },
 commit(state,crops,elf,quote,crop,beforeCommit=null){
  const current=this.offer(state,crops,elf);
  if(current.key!==quote.key||current.used!==quote.used||!this.canBuy(state,current,crop))return false;
  // Trade three berries for one seed in the same synchronous state update.
  const old=state.elfSeedTrades;
  const ledger={};
  for(const [key,used] of Object.entries(old&&typeof old==='object'?old:{})){
   const day=Number(key.split(':')[0]);
   if(Number.isSafeInteger(day)&&day>=current.day-1&&day<=current.day&&Number.isSafeInteger(used)&&used>=0)ledger[key]=used;
  }
  // Real payment is carried by this actual vendor, never credited to the
  // player twice or replaced with an invented settlement ration.
  const stock=state.elfTradeFood??=(this.restoreFood(null));
  const bag=stock[elf.name]??={berries:0,lastSnackAt:-1};bag.berries=this.food(state,elf.name);
  beforeCommit?.(bag);
  state.berries-=this.price;bag.berries+=this.price;
  state.gardenSeeds[crop]++;
  state.elfSeedTrades={...ledger,[current.key]:current.used+1};
  return true;
 }
});
window.HaigenElfSeedExchange=elfSeedExchange;
window.HaigenElves=function({ctx,cleanCharacterMatte,getStump,getDaytime,trollRoomWalkable,trollFacing,stand,woodland,awakeningRoute,exchanging=()=>false,guardAway=()=>false,onDeposit=()=>{},delivered=()=>false,clueJob=()=>null,finishClue=()=>false,mind=()=>null,mindAPI=()=>null,clock=()=>0,saveMind=()=>{},foodSites=()=>[],eatFood=()=>false,eatTradeFood=()=>false,threat=()=>null,hear=()=>[],investigate=()=>null,visitLoad=()=>null,visitStore=()=>{},visitSite=()=>null,visitStand=stand,visitShare=()=>false,roadsideExchange=()=>false}){
// Trait differences affect pace, attention and destination, not only dialogue.
const temperaments=[
 {role:'Trail scout',trait:'curious',verb:'checking the trail',pause:3900,pace:.076,order:[0,2,1],bundle:1},
 {role:'Seed gatherer',trait:'methodical',verb:'sorting ripe seeds',pause:7600,pace:.062,order:[0,1,2],bundle:2},
 {role:'Grove keeper',trait:'patient',verb:'checking the plants',pause:8800,pace:.056,order:[0,1,2],bundle:1},
 {role:'Patch finder',trait:'sociable',verb:'looking for a fresh patch',pause:4900,pace:.070,order:[0,2,1],bundle:1}
];
const elfResidents=['male','female','elder','blonde'].map((name,i)=>({name,i,residentRouteKey:'elf:'+i,x:[.26,.34,.76,.79][i],y:[.70,.78,.77,.68][i],room:'stump',activity:'home',outingDay:-1,dir:'up',clock:0,wait:2500+i*4000,walking:false,goal:null,frames:[],profile:temperaments[i],satchel:0,clueMaterials:0,worked:0,checked:[],gatherFor:0,chatFor:0,lastMeet:-1,report:null,shared:null}));
for(const e of elfResidents){
 const img=new Image();
 img.onload=()=>{
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
  const cols=e.i<2?3:4;
  const xs=e.i===0?[.27,.42,.57,.73]:e.i===1?[.19,.36,.55,.73]:e.i===2?[.20,.34,.49,.64,.78]:[.19,.34,.49,.65,.80];
  const ys=e.i<2?[0,.25,.474,.70,1]:[0,.26,.505,.747,1];
  for(let row=0;row<4;row++){
   const frames=[];
   for(let col=0;col<cols;col++){
    const x=Math.round(xs[col]*c.width),y=Math.round(ys[row]*c.height),w=Math.round(xs[col+1]*c.width)-x,h=Math.round(ys[row+1]*c.height)-y;
    const p=g.getImageData(x,y,w,h),d=p.data;cleanCharacterMatte(p,w,h);let l=w,t=h,b=-1,rr=-1;
    for(let j=0;j<h;j++)for(let k=0;k<w;k++){const n=(j*w+k)*4;if(d[n+3]>32){l=Math.min(l,k);rr=Math.max(rr,k);t=Math.min(t,j);b=Math.max(b,j);}}
    if(b<t){frames.push(null);continue;}
    const f=document.createElement('canvas');f.width=rr-l+1;f.height=b-t+1;f.getContext('2d').putImageData(p,-l,-t);frames.push(f);
   }e.frames.push(frames);
  }
 };img.src='./elf_'+e.name+'.png';
}
function drawElf(e,x,y,h){
 const row={down:0,right:1,left:2,up:3}[e.dir]??0,frames=e.frames[row];if(!frames)return;
 const phase=e.walking?Math.floor(e.clock/160)%4:0;
 const vertical=row===0||row===3;
 const index=phase===0||phase===2?0:vertical?1:phase===1?1:frames.length-1;
 const f=frames[index];if(!f)return;
 const w=h*f.width/f.height;ctx.save();ctx.translate(x,y);if(vertical&&phase===3)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(f,-w/2,-h,w,h);ctx.restore();
}
// Bring loose woodland seeds back to the stump. Work stations are among
// authored clearing offsets west/south of the stump, never across the river.
const workOffsets=[
 [[-340,383],[-340,433],[-385,433]],
 [[-25,433],[-70,433],[-25,483]],
 [[-460,240],[-411,355],[-485,412]],
 [[-322,490],[-238,502],[-378,448]]
];
const aisle=[{x:.26,y:.70},{x:.34,y:.78},{x:.50,y:.82},{x:.76,y:.77},{x:.79,y:.68},{x:.50,y:.94},{x:.50,y:.88},{x:.50,y:.79},{x:.65,y:.78},{x:.74,y:.75}];
const doorPoints=[0,-26,26].map(dx=>({dx,dy:125})).concat([{dx:0,dy:155}]);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function isClear(p,q,test,spacing){
 const steps=Math.max(1,Math.ceil(dist(p,q)/spacing));
 for(let k=1;k<=steps;k++)if(!test(p.x+(q.x-p.x)*k/steps,p.y+(q.y-p.y)*k/steps))return false;
 return true;
}
function indoorRoute(e){
 const nodes=[{x:e.x,y:e.y},...aisle,e.goal],end=nodes.length-1,queue=[0],prev=new Map([[0,-1]]);
 const walk=(x,y)=>trollRoomWalkable(x,y,false);
 while(queue.length&&!prev.has(end)){
  const n=queue.shift();
  for(let k=1;k<nodes.length;k++)if(!prev.has(k)&&isClear(nodes[n],nodes[k],walk,.018)){prev.set(k,n);queue.push(k);}
 }
 if(!prev.has(end))return null;
 const route=[];for(let n=end;n>0;n=prev.get(n))route.unshift(nodes[n]);
 return route;
}
function stepTo(e,p,dt,speed){
 const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
 if(d===0)return true;
 const fraction=Math.min(1,dt*speed/d),next={x:e.x+dx*fraction,y:e.y+dy*fraction};
 if(e.room==='woods'&&!isClear(e,next,stand,7))return false;
 e.x=next.x;e.y=next.y;e.dir=trollFacing(dx,dy);e.walking=true;e.clock+=dt;
 return true;
}
function clearGoal(e){e.goal=null;e.route=null;e.routeAge=0;e.clueWork=0;}
const elfId=e=>'elf-'+e.name;
const thinking=e=>mind()?.actors?.[elfId(e)];
function remember(e,o){
 const b=mind(),api=mindAPI();if(!b||!api)return false;
 return api.record(b,elfId(e),{...o,now:clock()});
}
function shareThoughts(from,to){
 const b=mind(),api=mindAPI();
 if(!b||!api||from.room!==to.room)return false;
 const outside=from.room==='woods',reach=outside?116:.13,walk=outside?stand:(x,y)=>trollRoomWalkable(x,y,false);
 if(dist(from,to)>reach||!isClear(from,to,walk,outside?12:.018))return false;
 const opts={now:clock(),inReach:true,firsthand:true};
 return api.share(b,elfId(from),elfId(to),{...opts,tag:'danger'})||api.share(b,elfId(from),elfId(to),opts);
}
// Only the trail scout currently knows the way to the neighbouring troll settlement.
// A visit consumes time, needs, a real route and an opportunity to speak; no remote trades.
const scout=elfResidents[0];
let visitHydrated=false;
function visitSnapshot(e,v){
 // Store a single bounded itinerary, not the path cache or any other resident's inventory.
 visitStore({day:v.day,stage:v.stage,x:e.x,y:e.y,satchel:e.satchel,checked:e.checked.slice(0,3),
  goal:{x:v.goal.x,y:v.goal.y},elapsed:Math.min(160000,v.elapsed||0),wait:Math.min(20000,v.wait||0)});
}
function finishVisit(e,v,day,home){
 visitStore({day:v.day,stage:'done'});
 if(home){
  if(e.satchel>0)onDeposit(e,e.satchel,day);
  e.satchel=0;
  const b=mind(),api=mindAPI();
  if(api?.writeDiary(b,elfId(e),{now:clock(),atHome:true,home:'elf-stump',location:getStump()}))saveMind();
  Object.assign(e,aisle[5],{room:'stump',activity:'home',wait:2200,walking:false});
 }
 delete e.visit;clearGoal(e);saveMind();
}
function hydrateVisit(e,day){
 visitHydrated=true;
 const v=visitLoad();
 if(!v||v.stage==='done')return;
 const ok=v.day===day||v.day===day-1;
 const point=Number.isFinite(v.x)&&Number.isFinite(v.y)&&visitStand(v.x,v.y)&&
  dist(v,getStump())<2100,goal=v.goal&&Number.isFinite(v.goal.x)&&Number.isFinite(v.goal.y)&&dist(v.goal,getStump())<1900;
 if(!ok||!point||!goal||!['out','meet','back'].includes(v.stage)||!Number.isSafeInteger(v.satchel)||v.satchel<1||v.satchel>6){
  // Corrupt/stale itinerary is never interpreted as a completed delivery.
  visitStore({day,stage:'done'});return;
 }
 const checked=Array.isArray(v.checked)?[...new Set(v.checked.filter(n=>Number.isInteger(n)&&n>=0&&n<3))].slice(0,3):[];
 if(!checked.length){visitStore({day,stage:'done'});return;}
 Object.assign(e,{x:v.x,y:v.y,room:'woods',outingDay:v.day,activity:'visiting neighbours',satchel:v.satchel,checked,worked:checked.length,wait:0,route:null,goal:null,walking:false,clueMaterials:0});
 e.visit={day:v.day,stage:v.day===day&&visitStand(v.goal.x,v.goal.y)?v.stage:'back',goal:{x:v.goal.x,y:v.goal.y},elapsed:Math.max(0,Math.min(160000,Number(v.elapsed)||0)),wait:Math.max(0,Math.min(20000,Number(v.wait)||0))};
}
function startVisit(e,day,phase,m){
 const last=visitLoad();
 if(e!==scout||e.worked<2||e.checked.length<2||e.satchel<1||phase>42||!m||
  m.needs.food<65||m.needs.energy<65||m.needs.health<72||
  (m.needs.knowledge>=68&&m.needs.company>=55)||Number.isSafeInteger(last?.day)&&day-last.day<2)return false;
 const target=visitSite();
 if(!target||!visitStand(target.x,target.y))return false;
 clearGoal(e);e.visit={day,stage:'out',goal:{x:target.x,y:target.y},elapsed:0,wait:0};
 e.activity='visiting neighbours';e.reason='I want to learn what is happening at our neighbours’ camp.';
 visitSnapshot(e,e.visit);saveMind();return true;
}
function runVisit(e,dt,day,phase,doors,m){
 const v=e.visit;if(!v)return false;
 v.elapsed+=dt;
 if(v.stage!=='back'&&(day!==v.day||phase>=56||v.elapsed>90000||m?.needs.food<32||m?.needs.energy<35||threat(e))){
  v.stage='back';clearGoal(e);e.wait=0;
 }
 e.activity=v.stage==='back'?'returning from a visit':'visiting neighbours';
 e.walking=false;
 if(e.wait>0){visitSnapshot(e,v);return true;}
 if(v.stage==='meet'){
  e.reason='I’m looking for someone to exchange news with.';
  const result=visitShare(e);
  if(result){v.stage='back';e.wait=4200;clearGoal(e);e.reason=result==='food'?'I shared some of my own berries with a hungry neighbour.':'I exchanged what we actually know.';visitSnapshot(e,v);saveMind();}
  else {v.wait+=dt;if(v.wait>=16000){v.stage='back';clearGoal(e);e.reason='Nobody is free to talk; I’m going home.';}}
  visitSnapshot(e,v);return true;
 }
 const home=v.stage==='back';
 const safeDoors=home?doors.filter(p=>visitStand(p.x,p.y)):[];
 const goal=home?(e.goal?.homeVisit?e.goal:safeDoors[(v.fail||0)%safeDoors.length]):v.goal;
 if(!goal){e.wait=2000;visitSnapshot(e,v);return true;}
 if(!e.goal)e.goal={...goal,homeVisit:home};
 const reach=home?12:18;
 if(dist(e,e.goal)<=reach&&isClear(e,e.goal,visitStand,7)){
  if(home){finishVisit(e,v,day,true);return true;}
  // A route fact is earned only on physical arrival, before any local exchange.
  if(remember(e,{action:'scout',outcome:'observed',tag:'dryPath',target:'troll-apron',location:{x:e.x,y:e.y}}))saveMind();
  v.stage='meet';v.wait=0;clearGoal(e);visitSnapshot(e,v);return true;
 }
 // The shared router may return only an intermediate bounded leg. Replan from
 // the current physical coordinate; never treat a partial route as an arrival.
 if(e.route?.length===0)e.route=null;
 if(!e.route){
  e.route=isClear(e,e.goal,visitStand,12)?[e.goal]:awakeningRoute(e.goal,reach-2,e)||[];
  e.routeAge=0;
 }
 const p=e.route[0];
 if(p&&dist(e,p)<4){e.route.shift();visitSnapshot(e,v);return true;}
 e.routeAge+=dt;
 if(p&&e.routeAge<14000&&isClear(e,p,visitStand,14)&&stepTo(e,p,dt,e.profile.pace)){
  v.fail=0;visitSnapshot(e,v);return true;
 }
 if(remember(e,{action:'scout',outcome:'blocked',tag:'blockedRoute',target:'neighbour-trail',location:p&&dist(e,p)<90?p:e}))saveMind();
 v.fail=(v.fail||0)+1;clearGoal(e);e.wait=Math.min(4500,800+v.fail*600);
 if(!home&&v.fail>=3){v.stage='back';v.fail=0;}
 // A blocked return keeps the resident physically outdoors, rather than
 // fabricating a successful home arrival or suddenly teleporting to the stump.
 visitSnapshot(e,v);return true;
}
function updateElves(dt){
 if(!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(65,dt);
 const a=getStump(),daytime=getDaytime(),phase=(daytime%180+180)%180,day=Math.floor(daytime/180);
 const doors=doorPoints.map(({dx,dy})=>({x:a.x+dx,y:a.y+dy}));
 if(!visitHydrated)hydrateVisit(scout,day);
 // Conversation is an actual local handoff: the listener remembers the visited
 // ground and won't route back there while the report is fresh.
 for(const e of elfResidents){
  e.chatFor=Math.max(0,e.chatFor-dt);
  if(e.chatFor&&(!e.partner||e.partner.room!=='woods'||dist(e,e.partner)>125))e.chatFor=0;
 }
 const anchor=elfResidents[3]; // The sociable finder initiates, not all four at once.
 const other=anchor.room==='woods'&&anchor.activity==='collecting seeds'&&anchor.lastMeet!==day&&!exchanging(anchor)&&
  elfResidents.find(q=>q!==anchor&&q.room==='woods'&&q.activity==='collecting seeds'&&q.lastMeet!==day&&q.report&&dist(anchor,q)<=116&&!exchanging(q)&&isClear(anchor,q,stand,12));
 if(other){
  anchor.lastMeet=other.lastMeet=day;anchor.shared=other.report;
  if(anchor.report)other.shared=anchor.report;
  anchor.partner=other;other.partner=anchor;
  anchor.chatFor=other.chatFor=5200;
  const sharedA=shareThoughts(other,anchor),sharedB=shareThoughts(anchor,other);
  if(sharedA||sharedB)saveMind();
  anchor.dir=trollFacing(other.x-anchor.x,other.y-anchor.y);other.dir=trollFacing(anchor.x-other.x,anchor.y-other.y);
 }
 // Share firsthand discoveries over a short exchange when physically together.
 // A resident who heard a report doesn't claim it was their own discovery.
 for(const e of elfResidents){
  if(e.room!=='stump'||clock()<(e.nextHomeChat||0))continue;
  e.nextHomeChat=clock()+10000;
  const q=elfResidents.find(q=>q!==e&&q.room==='stump'&&dist(e,q)<=.13);
  if(q&&shareThoughts(e,q)){e.reason='I told a neighbour what I found.';saveMind();}
 }
 for(const e of elfResidents){
  if(e.room==='woods'&&guardAway(e,dt))continue;
  const start=3+e.i*5,end=59+e.i*3,workWindow=phase>=start&&phase<end;
  const book=mind(),api=mindAPI(),m=thinking(e),now=clock();
  e.mindElapsed=(e.mindElapsed||0)+dt;
  if(m&&api){
   api.advance(book,elfId(e),dt,{activity:e.walking?'moving':e.activity==='collecting seeds'?'working':'idle'});
   if(e.room==='stump'){
    e.restElapsed=(e.restElapsed||0)+dt;
    if(e.restElapsed>=12000){
     e.restElapsed=0;
     if(m.needs.energy<93&&remember(e,{action:'rest',outcome:'done',target:'elf-stump',gain:23}))saveMind();
     if(m.needs.health<95&&m.needs.food>=35&&remember(e,{action:'recover',outcome:'done',target:'elf-stump',gain:7}))saveMind();
    }
   }else{
    e.restElapsed=0;
    // Sample a bounded, real in-world auditory event; hearing doesn't identify
    // an exact source, and a curious mind may investigate only dry safe ground.
    if(workWindow&&now>=(e.nextHearing||0)){
     e.nextHearing=now+450;
     const sounds=hear(e,e.heardAfter||0);
     if(sounds.length){
      const heard=sounds[0];e.heardAfter=Math.max(...sounds.map(x=>x.id));
      const p=investigate(heard.investigate); // Approximate location (not source).
      e.lastHeard={kind:heard.kind,at:heard.at,point:p};
      if(p&&remember(e,{action:'scout',outcome:'observed',tag:'heardNoise',target:'unidentified-noise',location:p}))saveMind();
     }
    }
    const seen=threat(e);
    if(seen){
     e.reason='I see danger. I need to get away.';
     if(now>=(e.nextThreatMemory||0)){
      e.nextThreatMemory=now+12000;
      if(remember(e,{action:'scout',outcome:'observed',tag:'danger',target:'woodland-threat',location:seen}))saveMind();
     }
     e.chatFor=0;e.stockSnackLeft=0;clearGoal(e);e.activity='returning';e.wait=0;if(e.visit){e.visit.stage='back';visitSnapshot(e,e.visit);}
     // Existing physical defence handles the actual retreat, not this planner.
     continue;
    }
   }
  }
  e.walking=false;e.wait=Math.max(0,e.wait-dt);
  if(e.stockSnackLeft>0){e.stockSnackLeft=Math.max(0,e.stockSnackLeft-dt);continue;}
  // Own portable berries are genuine paid stock, so a hungry elf can stop
  // briefly to eat instead of needing to discover an extra berry bush.
  if(m&&m.needs.food<55&&!exchanging(e)&&!e.chatFor&&eatTradeFood(e,now)){
   if(e.goal?.food){clearGoal(e);e.activity='heading out';}
   e.reason='I stopped to eat berries I received in trade.';e.stockSnackLeft=1200;continue;
  }
  if(e.visit&&runVisit(e,dt,day,phase,doors,m))continue;
  if(e.room==='stump'){
   const shouldLeave=workWindow&&e.outingDay!==day&&!delivered(e,day)&&(!m||m.needs.energy>=42);
   if(m&&!shouldLeave)e.reason=m.needs.energy<42?'I need to rest before going out.':'I’m resting at home.';
   if(!shouldLeave&&e.goal?.exit)clearGoal(e);
   if(e.wait>0)continue;
   if(!e.goal){
    const target=shouldLeave?aisle[5]:aisle[Math.floor(Math.random()*5)];
    e.goal={...target,exit:shouldLeave};
   }
   if(!e.route)e.route=indoorRoute(e);
   if(!e.route){clearGoal(e);e.wait=1500;continue;}
   if(e.route.length){
    if(dist(e,e.route[0])<.002)e.route.shift();else stepTo(e,e.route[0],dt,.00010);
    continue;
   }
   if(e.goal.exit){
    const door=doors.find(p=>stand(p.x,p.y));
    if(!door){clearGoal(e);e.wait=2500;continue;}
    Object.assign(e,door,{room:'woods',activity:'heading out',outingDay:day,failed:0,workIndex:0,returnIndex:0,satchel:0,clueMaterials:0,worked:0,checked:[],gatherFor:0,report:null,shared:null,chatFor:0,clueMiss:0,blockedUntil:{}});
    e.wait=260+e.i*300;
   }else e.wait=4000;
   clearGoal(e);continue;
  }
  if(!workWindow&&e.activity!=='returning'){
   e.activity='returning';e.wait=0;e.failed=0;e.chatFor=0;clearGoal(e);
  }
  if(e.wait>0||e.chatFor>0)continue;
  if(m&&workWindow&&!exchanging(e)&&!e.chatFor&&e.activity!=='returning'){
   const n=m.needs;
   if(n.energy<30||n.health<24&&n.food>=35){
    e.reason='I need to rest before I can work.';e.activity='returning';clearGoal(e);
   }else if(n.food<55&&!e.goal?.food&&(!e.goal||n.food<30)&&now>=(e.foodRetry||0)){
    const candidates=foodSites(e),choice=api.chooseSite(book,elfId(e),candidates,{now,location:e,goal:'eat'});
    if(choice){clearGoal(e);e.goal=choice.site;e.activity='finding food';e.reason='I’m hungry. I’m heading to a berry bush.';}
    else {e.foodRetry=now+8000;e.reason='I cannot see ripe berries nearby.';}
   }
  }
  // The meeting is incidental to actual productive journeys, not a new
  // scripted destination. Preserve the current route and gathering progress.
  if(m&&workWindow&&!exchanging(e)&&!e.visit&&['heading out','collecting seeds','returning'].includes(e.activity)&&
     !e.goal?.food&&!e.goal?.clue&&!e.goal?.sound&&m.needs.food>=55&&m.needs.energy>=45&&
     now>=(e.roadsideRetry||0)){
   e.roadsideRetry=now+650;
   if(roadsideExchange(e)){e.wait=2800;e.roadsideRetry=now+14000;
    e.reason='I spoke with a traveller from the Forge.';saveMind();continue;}
  }
  if(m&&e.activity==='heading out'&&e.goal&&!e.goal.food&&!e.goal.clue&&!e.goal.social&&!e.goal.sound&&
   e.lastHeard?.point&&now-e.lastHeard.at<=3500&&m.needs.knowledge<58&&m.needs.food>=55&&m.needs.energy>=48&&now>=(e.soundRetry||0)){
   const p=investigate(e.lastHeard.point);
   if(p){clearGoal(e);e.goal={...p,sound:true};e.reason='I heard something. I want to find out what it was.';e.soundBubbleUntil=now+5200;}
   e.lastHeard=null;e.soundRetry=now+22000;
  }
  if(e.activity==='collecting seeds'){
   if(e.goal&&dist(e,e.goal)<=40){
    if(e.chatFor>0||exchanging(e))continue;
    e.gatherFor-=dt;
    if(e.gatherFor>0)continue;
    // A short real visit credits one patch per outing, never a stationary farm.
    const newPatch=!e.checked.includes(e.goal.patch);
    if(newPatch){
     e.checked.push(e.goal.patch);e.satchel=Math.min(6,e.satchel+e.profile.bundle);
     // A first completed stop yields one small packet of usable offcuts;
     // revisits cannot replenish it. Keep this separate from seed and player stock.
     if(e.checked.length===1)e.clueMaterials=1;
    }
    e.report={x:e.goal.x,y:e.goal.y};e.worked++;
    if(newPatch&&remember(e,{action:'gather',outcome:'done',tag:'goodGathering',target:'patch-'+e.goal.patch,location:e.goal}))saveMind();
   }
   e.activity='heading out';clearGoal(e); // also replans after a threat moves the elf
  }
  const home=e.activity==='returning';
  if(!home&&!e.goal&&workWindow&&!exchanging(e)&&startVisit(e,day,phase,m))continue;
  if(!home&&!e.goal&&m&&e.lastHeard&&e.lastHeard.point&&now-e.lastHeard.at<=3500&&
   now>=(e.soundRetry||0)&&m.needs.knowledge<75&&m.needs.food>=55&&m.needs.energy>=48){
   const p=investigate(e.lastHeard.point);
   if(p){e.goal={...p,sound:true};e.reason='I heard something. I want to find out what it was.';e.soundBubbleUntil=now+5200;}
   e.lastHeard=null;e.soundRetry=now+22000;
  }
  if(!home&&!e.goal&&e.worked>0&&m&&m.needs.company<65&&e.lastMeet!==day&&now>=(e.socialRetry||0)){
   const q=elfResidents.find(q=>q!==e&&q.room==='woods'&&q.report&&q.lastMeet!==day&&!exchanging(q)&&dist(e,q)<230&&isClear(e,q,stand,12));
   if(q){
    e.goal={x:q.x,y:q.y,social:q.name};e.reason='I want to hear what a neighbour discovered.';
   }
  }
  if(!e.goal&&e.worked>0&&e.clueMiss<2)e.goal=clueJob(e,day,home);
  const reach=e.goal?.social?65:e.goal?.food?10:e.goal?.clue?11:home?12:18;
  if(!e.goal){
   const candidates=home?doors:e.profile.order.map(patch=>{
    const [dx,dy]=workOffsets[e.i][patch];return {x:a.x+dx,y:a.y+dy,patch};
   });
   const index=home?'returnIndex':'workIndex';
   if(!home&&m&&api){
    const action=api.decide(book,elfId(e),{enabled:true,now,location:e,available:['scout','gather'],safe:true});
    const sites=candidates.map((p,i)=>({...p,rank:(i-(e.workIndex||0)%candidates.length+candidates.length)%candidates.length,checked:e.checked.includes(p.patch),available:stand(p.x,p.y)&&woodland(p.x,p.y)&&(e.blockedUntil?.[p.patch]||0)<=e.mindElapsed}));
    const pick=api.chooseSite(book,elfId(e),sites,{now,location:e,goal:action});
    if(pick){e.goal=pick.site;e.reason=pick.reason;e.workIndex=(candidates.findIndex(p=>p.patch===pick.site.patch)+1)%candidates.length;}
    else if(sites.some(p=>p.available)){e.activity='returning';e.reason='I remember danger in the available patches. I’m going home.';}
    else {e.reason='I could not find a route. I’ll try again.';}
   }else for(let pass=0;pass<(home?1:2)&&!e.goal;pass++)for(let k=0;k<candidates.length;k++){
    const p=candidates[e[index]++%candidates.length];
    if(!home&&!pass&&e.shared&&dist(p,e.shared)<72)continue;
    if(stand(p.x,p.y)&&(home||woodland(p.x,p.y))){e.goal=p;break;}
   }
   if(!e.goal){e.wait=2500;continue;}
  }
  if(dist(e,e.goal)<=reach&&isClear(e,e.goal,stand,7)){
   if(e.goal.sound){
    // We reached the area, but never claim the cause was seen unless the separate
    // sight system actually observes it. The fact is that this patch is reachable.
    if(remember(e,{action:'scout',outcome:'observed',tag:'dryPath',target:'sound-area',location:e.goal}))saveMind();
    clearGoal(e);e.reason='I checked the area. I still don’t know what made the sound.';e.wait=1200;continue;
   }
   if(e.goal.social){
    const q=elfResidents.find(q=>q.name===e.goal.social);
    if(q&&q.room==='woods'&&dist(e,q)<=116&&isClear(e,q,stand,12)&&!exchanging(q)){
     const one=shareThoughts(e,q),two=shareThoughts(q,e);
     if(one||two){e.lastMeet=q.lastMeet=day;e.shared=q.report;if(e.report)q.shared=e.report;
      e.partner=q;q.partner=e;e.chatFor=q.chatFor=5200;e.reason='We exchanged what we found.';saveMind();}
    }
    clearGoal(e);e.socialRetry=now+10000;e.wait=700;continue;
   }
   if(e.goal.food){
    e.clueWork=(e.clueWork||0)+dt;
    if(e.clueWork<1800)continue;
    if(eatFood(e,e.goal)){
     remember(e,{action:'eat',outcome:'done',target:'wild-berries',gain:38});
     e.reason='I found ripe berries and ate.';saveMind();
    }else{remember(e,{action:'gather',outcome:'blocked',target:'wild-berries'});e.foodRetry=now+8000;}
    clearGoal(e);e.activity='heading out';e.wait=550;continue;
   }
   if(e.goal.clue){
    e.clueWork=(e.clueWork||0)+dt;
    if(e.clueWork<1350)continue;
    if(!finishClue(e,e.goal,day))e.clueMiss++;
    clearGoal(e);e.wait=700;continue;
   }
   if(home){
    if(e.satchel>0){onDeposit(e,e.satchel,day);e.satchel=0;}
    if(api?.writeDiary(book,elfId(e),{now,atHome:true,home:'elf-stump',location:a}))saveMind();
    Object.assign(e,aisle[5],{room:'stump',activity:'home',wait:2200});clearGoal(e);
   }else{
    e.activity='collecting seeds';e.route=null;e.failed=0;
    e.gatherFor=e.profile.pause+(e.worked%3)*360;
    if(dist(e,e.goal)>3)e.dir=trollFacing(e.goal.x-e.x,e.goal.y-e.y);
   }
   continue;
  }
  if(!e.route){
   e.route=isClear(e,e.goal,stand,12)?[e.goal]:awakeningRoute(e.goal,reach-2,e)||[];
   e.routeAge=0;
  }
  const p=e.route[0];
  if(p&&dist(e,p)<4){e.route.shift();continue;}
  e.routeAge+=dt;
  if(p&&e.routeAge<14000&&stepTo(e,p,dt,e.profile.pace))continue;
  if(e.goal.clue)e.clueMiss++;
  if(Number.isInteger(e.goal.patch)){e.blockedUntil??={};e.blockedUntil[e.goal.patch]=e.mindElapsed+12000;}
  if(e.goal.social)e.socialRetry=now+10000;
  if(e.goal.food){e.foodRetry=now+8000;e.activity='heading out';}
  if(remember(e,{action:'scout',outcome:'blocked',tag:'blockedRoute',target:'woodland-route',location:e.goal}))saveMind();
  clearGoal(e);e.failed++;e.wait=Math.min(4500,600+e.failed*500);
  if(!home&&e.failed>=6){e.activity='returning';e.failed=0;}
 }
}


return {elfResidents,drawElf,updateElves};
};
