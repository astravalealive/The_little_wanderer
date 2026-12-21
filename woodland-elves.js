/* Woodland elf residents: sprite loading, rendering and routines. */
const elfSeedExchange=Object.freeze({
 price:3, limit:2,
 offer(state,crops,elf){
  const day=Math.max(0,Math.floor(state.daytime/180));
  const key=day+':'+elf.name;
  const ledger=state.elfSeedTrades;
  const used=ledger&&Number.isSafeInteger(ledger[key])?Math.max(0,ledger[key]):0;
  return {day,key,used,crops:[crops[(day+elf.i)%crops.length],crops[(day+elf.i+2)%crops.length]]};
 },
 canBuy(state,offer,crop){
  const seeds=state.gardenSeeds?.[crop];
  return offer.crops.includes(crop)&&offer.used<this.limit&&Number.isSafeInteger(state.berries)&&
    state.berries>=this.price&&Number.isSafeInteger(seeds)&&seeds>=0&&seeds<Number.MAX_SAFE_INTEGER;
 },
 commit(state,crops,elf,quote,crop){
  const current=this.offer(state,crops,elf);
  if(current.key!==quote.key||current.used!==quote.used||!this.canBuy(state,current,crop))return false;
  // Trade three berries for one seed in the same synchronous state update.
  const old=state.elfSeedTrades;
  const ledger={};
  for(const [key,used] of Object.entries(old&&typeof old==='object'?old:{})){
   const day=Number(key.split(':')[0]);
   if(Number.isSafeInteger(day)&&day>=current.day-1&&day<=current.day&&Number.isSafeInteger(used)&&used>=0)ledger[key]=used;
  }
  state.berries-=this.price;
  state.gardenSeeds[crop]++;
  state.elfSeedTrades={...ledger,[current.key]:current.used+1};
  return true;
 }
});
window.HaigenElfSeedExchange=elfSeedExchange;
window.HaigenElves=function({ctx,cleanCharacterMatte,getStump,getDaytime,trollRoomWalkable,trollFacing,stand,woodland,awakeningRoute,exchanging=()=>false,onDeposit=()=>{},delivered=()=>false,clueJob=()=>null,finishClue=()=>false}){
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
function updateElves(dt){
 if(!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(65,dt);
 const a=getStump(),daytime=getDaytime(),phase=(daytime%180+180)%180,day=Math.floor(daytime/180);
 const doors=doorPoints.map(({dx,dy})=>({x:a.x+dx,y:a.y+dy}));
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
  anchor.chatFor=other.chatFor=3800;
  anchor.dir=trollFacing(other.x-anchor.x,other.y-anchor.y);other.dir=trollFacing(anchor.x-other.x,anchor.y-other.y);
 }
 for(const e of elfResidents){
  const start=3+e.i*5,end=59+e.i*3,workWindow=phase>=start&&phase<end;
  e.walking=false;e.wait=Math.max(0,e.wait-dt);
  if(e.room==='stump'){
   const shouldLeave=workWindow&&e.outingDay!==day&&!delivered(e,day);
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
    Object.assign(e,door,{room:'woods',activity:'heading out',outingDay:day,failed:0,workIndex:0,returnIndex:0,satchel:0,clueMaterials:0,worked:0,checked:[],gatherFor:0,report:null,shared:null,chatFor:0,clueMiss:0});
    e.wait=260+e.i*300;
   }else e.wait=4000;
   clearGoal(e);continue;
  }
  if(!workWindow&&e.activity!=='returning'){
   e.activity='returning';e.wait=0;e.failed=0;e.chatFor=0;clearGoal(e);
  }
  if(e.wait>0)continue;
  if(e.activity==='collecting seeds'){
   if(e.goal&&dist(e,e.goal)<=40){
    if(e.chatFor>0||exchanging(e))continue;
    e.gatherFor-=dt;
    if(e.gatherFor>0)continue;
    // A short real visit credits one patch per outing, never a stationary farm.
    if(!e.checked.includes(e.goal.patch)){
     e.checked.push(e.goal.patch);e.satchel=Math.min(6,e.satchel+e.profile.bundle);
     // A first completed stop yields one small packet of usable offcuts;
     // revisits cannot replenish it. Keep this separate from seed and player stock.
     if(e.checked.length===1)e.clueMaterials=1;
    }
    e.report={x:e.goal.x,y:e.goal.y};e.worked++;
   }
   e.activity='heading out';clearGoal(e); // also replans after a threat moves the elf
  }
  const home=e.activity==='returning';
  if(!e.goal&&e.worked>0&&e.clueMiss<2)e.goal=clueJob(e,day,home);
  const reach=e.goal?.clue?11:home?12:18;
  if(!e.goal){
   const candidates=home?doors:e.profile.order.map(patch=>{
    const [dx,dy]=workOffsets[e.i][patch];return {x:a.x+dx,y:a.y+dy,patch};
   });
   const index=home?'returnIndex':'workIndex';
   // Shared observations can skip a nearby redundant visit, but never strand
   // the elf if a blocker leaves only one physically reachable option.
   for(let pass=0;pass<(home?1:2)&&!e.goal;pass++)for(let k=0;k<candidates.length;k++){
    const p=candidates[e[index]++%candidates.length];
    if(!home&&!pass&&e.shared&&dist(p,e.shared)<72)continue;
    if(stand(p.x,p.y)&&(home||woodland(p.x,p.y))){e.goal=p;break;}
   }
   if(!e.goal){e.wait=2500;continue;}
  }
  if(dist(e,e.goal)<=reach&&isClear(e,e.goal,stand,7)){
   if(e.goal.clue){
    e.clueWork=(e.clueWork||0)+dt;
    if(e.clueWork<1350)continue;
    if(!finishClue(e,e.goal,day))e.clueMiss++;
    clearGoal(e);e.wait=700;continue;
   }
   if(home){
    if(e.satchel>0){onDeposit(e,e.satchel,day);e.satchel=0;}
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
  clearGoal(e);e.failed++;e.wait=Math.min(4500,600+e.failed*500);
  if(!home&&e.failed>=6){e.activity='returning';e.failed=0;}
 }
}


return {elfResidents,drawElf,updateElves};
};
