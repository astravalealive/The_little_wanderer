/* Incey Wincey: bounded dry-day roaming, native woodland flocks and inspectable webs. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenInceyWoodland=api;
})(globalThis,function(){
'use strict';
const MAX_WEBS=5,SWEEP_AT=3,SWEEP_STOP=1,MIN_FLOCK=2,MIN_LOCAL=2,MIN_WORLD=10;
const RANGE=415,STEP=.043,EPS=.8,RETURN_GRID=28,RETURN_LIMIT=180,RETURN_BATCH=4,RETURN_RETRY=1800;
const points=Object.freeze([[1,0],[.707,.707],[0,1],[-.707,.707],[-1,0],[-.707,-.707],[0,-1],[.707,-.707]]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pos=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const token=v=>typeof v==='string'&&/^[A-Za-z0-9_.:-]{1,68}$/.test(v)?v:null;
function dayValue(v){return Number.isFinite(v)&&v>=0&&v<=1000000?v:0;}
function load(raw){
 const unique=new Set(),webs=[];
 for(const w of Array.isArray(raw?.webs)?raw.webs.slice(0,MAX_WEBS):[]){
  const id=token(w?.id);
  if(!id||unique.has(id))continue;
  webs.push({id,made:dayValue(w.made)});unique.add(id);
 }
 const bird=token(raw?.catch?.id),until=dayValue(raw?.catch?.until);
 return {version:1,webs,lastWeb:raw?.lastWeb==null?null:dayValue(raw.lastWeb),lastCatch:raw?.lastCatch==null?null:dayValue(raw.lastCatch),
  catch:bird&&until>0?{id:bird,until}:null};
}
function create(saved,host={}){
 const rec=load(saved),rng=host.random||Math.random;
 const day0=dayValue(host.day?.());
 if(rec.catch&&(rec.catch.until<=day0||rec.catch.until>day0+1.001))rec.catch=null;
 if(rec.lastCatch!=null&&rec.lastCatch>day0)rec.lastCatch=null;
 if(rec.lastWeb!=null&&rec.lastWeb>day0)rec.lastWeb=null;
 let p=null,goal=null,face='right',gait=0,mode='hide',age=0,nap=0,probe=0;
 let climb=null,sweep=null,cleaning=false,retrySweep=0,tucked=false,pruneAfter=0,elapsed=0;
 let returnRoute=[],returnSearch=null,returnRetryAt=0,returnHome=null;
 const siteCache=Object.create(null),sweepBlocked=new Map();
 const nowDay=()=>dayValue(host.day?.());
 const emit=(kind,point)=>host.onEvent?.(kind,point);
 const save=()=>host.save?.();
 const dry=q=>pos(q)&&!!host.dry?.(q);
 const rain=()=>!!host.raining?.();
 const ride=()=>!!host.riding?.();
 function siteList(source){
  const old=siteCache[source];
  if(old&&elapsed-old.at<240)return old.sites;
  const sites=(host[source]?.()||[]).filter(s=>pos(s)&&token(s.id)&&dry(s)).slice(0,24);
  siteCache[source]={at:elapsed,sites};return sites;
 }
 function line(a,b){
  if(!pos(a)||!dry(b))return false;
  const n=Math.max(1,Math.ceil(distance(a,b)/6));
  for(let i=1;i<=n;i++)if(!dry({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;
  return true;
 }
 function pick(list){return list.length?list[Math.floor(clamp(rng(),0,.999999)*list.length)]:null;}
 function move(target,dt){
  if(!target||!dry(target))return false;
  const d=distance(p,target);
  if(d<=EPS)return true;
  const t=Math.min(d,STEP*dt)/d,dx=(target.x-p.x)*t,dy=(target.y-p.y)*t;
  const q={x:p.x+dx,y:p.y+dy};
  if(!line(p,q))return false;
  if(Math.abs(dx)>.05)face=dx<0?'left':'right';
  p=q;gait+=Math.max(.1,Math.hypot(dx,dy)*.54);
  return distance(p,target)<=EPS;
 }
 function startGoal(q,m){goal=q;mode=m;age=0;}
 function webSites(){return siteList('webSites');}
 function webs(){
  const byId=new Map(webSites().map(s=>[s.id,s]));
  return rec.webs.flatMap(w=>{
   const s=byId.get(w.id);
   return s?[{...s,id:w.id,made:w.made,webRise:clamp(Number(s.webRise)||12,0,75)}]:[];
  });
 }
 function leaveWeb(site){
  if(rec.webs.length>=MAX_WEBS||rec.webs.some(w=>w.id===site.id)||
   rec.lastWeb!=null&&Math.floor(rec.lastWeb)===Math.floor(nowDay())||
   webs().some(w=>distance(w,site)<36))return false;
  const day=nowDay();
  rec.webs.push({id:site.id,made:day});rec.lastWeb=day;save();emit('web',site);return true;
 }
 function chooseGoal(home){
  const kind=rng(),far=90+Math.round(clamp(rng(),0,1)*160);
  if(kind<.24){
   const s=pick(siteList('climbingSites').filter(q=>q.rise>0&&distance(q,home)<RANGE&&distance(p,q)>16&&line(p,q)));
   if(s){startGoal(s,'climb-walk');return;}
  }
  if(kind<.51&&rec.webs.length<MAX_WEBS&&(rec.lastWeb==null||Math.floor(rec.lastWeb)<Math.floor(nowDay()))){
   const s=pick(webSites().filter(q=>distance(q,home)<RANGE&&line(p,q)&&!rec.webs.some(w=>w.id===q.id)&&!webs().some(w=>distance(w,q)<36)));
   if(s){startGoal(s,'web-walk');return;}
  }
  const turn=Math.floor(clamp(rng(),0,.999999)*points.length);
  for(const r of [far,68,34])for(let i=0;i<points.length;i++){
   const [x,y]=points[(turn+i)%points.length],q={x:p.x+x*r,y:p.y+y*r};
   if(distance(q,home)<=RANGE&&line(p,q)){startGoal(q,'roam');return;}
  }
  if(distance(p,home)>4&&line(p,home)){startGoal(home,'roam');return;}
  mode='idle';nap=1100;
 }
 function birdId(b){return token(host.birdId?.(b));}
 function birdAbsent(b){
  return !!rec.catch&&nowDay()<rec.catch.until&&birdId(b)===rec.catch.id;
 }
 function tryCatch(){
  const day=nowDay();
  // One short absence per three days, never from a tiny flock or quiet patch.
  if(rec.lastCatch!=null&&day-rec.lastCatch<3||!p||!dry(p))return;
  const living=(host.birds?.()||[]).filter(b=>pos(b)&&birdId(b)&&!birdAbsent(b)&&host.availableBird?.(b)!==false);
  if(living.length<=MIN_WORLD)return;
  const local=living.filter(b=>distance(b,p)<295);
  if(local.length<=MIN_LOCAL)return;
  const near=local.filter(b=>b.birdReady===true&&b.air<=.03&&b.pecking&&distance(b,p)<=17&&dry(b)&&
   living.filter(m=>m!==b&&m.flock===b.flock).length>=MIN_FLOCK);
  if(!near.length)return;
  // Roll only when actual eligible prey is close enough, and only twice/sec.
  if(rng()>.21)return;
  const bird=near.reduce((a,b)=>distance(b,p)<distance(a,p)?b:a);
  rec.catch={id:birdId(bird),until:day+1};rec.lastCatch=day;
  mode='eat';nap=1200;goal=null;save();emit('eat',p);
 }
 function clearReturn(){returnRoute=[];returnSearch=null;returnRetryAt=0;returnHome=null;}
 function findReturn(home){
  if(!returnSearch){
   if(elapsed<returnRetryAt)return;
   const origin={x:p.x,y:p.y};returnSearch={origin,queue:[{...origin,i:0,j:0,parent:null}],seen:new Set(['0,0']),read:0};
  }
  const s=returnSearch;
  // The old greedy retreat could stand in the rain forever behind a house or
  // boulder. Survey a bounded dry grid over several ticks, including detours
  // that initially increase distance to home. Never jump to a waypoint.
  for(let batch=0;batch<RETURN_BATCH&&s.read<s.queue.length&&s.read<RETURN_LIMIT;batch++){
   const q=s.queue[s.read++];
   if(line(q,home)){
    const path=[{x:home.x,y:home.y}];for(let n=q;n.parent;n=n.parent)path.push({x:n.x,y:n.y});
    returnRoute=path.reverse();returnSearch=null;return;
   }
   for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]]){
    const ix=q.i+i,iy=q.j+j,key=ix+','+iy;if(s.seen.has(key))continue;
    const next={x:s.origin.x+ix*RETURN_GRID,y:s.origin.y+iy*RETURN_GRID,i:ix,j:iy,parent:q};
    if(distance(next,home)>RANGE||!line(q,next))continue;
    s.seen.add(key);s.queue.push(next);
   }
  }
  if(s.read>=s.queue.length||s.read>=RETURN_LIMIT){returnSearch=null;returnRetryAt=elapsed+RETURN_RETRY;}
 }
 function retreat(home,dt){
  if(!returnHome||distance(home,returnHome)>8){clearReturn();returnHome={x:home.x,y:home.y};}
  if(distance(p,home)<=EPS){mode='hide';clearReturn();return;}
  if(returnRoute.length){
   const next=returnRoute[0];
   if(line(p,next)){mode='return';goal=null;if(move(next,dt))returnRoute.shift();return;}
   returnRoute=[];returnSearch=null;returnRetryAt=elapsed+400;
  }
  if(line(p,home)){returnSearch=null;startGoal(home,'return');move(home,dt);return;}
  if(mode==='return'&&goal&&line(p,goal)){if(move(goal,dt))goal=null;return;}
  if(returnSearch){mode='shelter';goal=null;findReturn(home);return;}
  const d=distance(p,home);
  const steps=points.map(([x,y])=>({x:p.x+x*38,y:p.y+y*38}))
   .filter(q=>distance(q,home)<d-4&&line(p,q)).sort((a,b)=>distance(a,home)-distance(b,home));
  if(steps.length){startGoal(steps[0],'return');move(goal,dt);}
  else{mode='shelter';goal=null;findReturn(home);}
 }
 function tick(dt){
  dt=clamp(Number(dt)||0,0,75);elapsed+=dt;
  const home=host.home?.();
  pruneAfter-=dt;
  if(pruneAfter<=0&&rec.webs.length&&dry(home)){
   pruneAfter=5000;
   const actual=new Set((host.webSites?.()||[]).filter(s=>pos(s)&&token(s.id)).map(s=>s.id));
   if(actual.size>0&&rec.webs.some(w=>!actual.has(w.id))){
    rec.webs=rec.webs.filter(w=>actual.has(w.id));save();
   }
  }
  if(!dry(home)){p=null;goal=null;climb=null;clearReturn();mode='hide';return;}
  if(!p||!dry(p)||distance(p,home)>RANGE+50){p={x:home.x,y:home.y};goal=null;climb=null;clearReturn();mode='hide';nap=500;}
  if(ride()){tucked=true;mode='tucked';climb=null;goal=null;clearReturn();return;}
  if(tucked){tucked=false;p={x:home.x,y:home.y};mode='hide';nap=650;}
  if(climb){
   const s=siteList('climbingSites').find(q=>q.id===climb.id);
   if(!s||distance(p,s)>3||!line(p,s)){climb=null;mode='idle';nap=400;}
   else{
    if(rain()){climb.down=true;mode='descend';}
    if(climb.down)climb.progress=Math.max(0,climb.progress-dt/520);
    else if(climb.progress<1)climb.progress=Math.min(1,climb.progress+dt/700);
    else if((climb.hold-=dt)<=0){climb.down=true;mode='descend';}
    if(climb.progress>0||!climb.down)return;
    climb=null;mode='idle';nap=300;
   }
  }
  if(rain()){retreat(home,dt);return;}
  if(returnHome)clearReturn();
  if(mode==='return'||mode==='shelter'){mode='idle';goal=null;}
  age+=dt;probe+=dt;
  if(nap>0){nap-=dt;if(mode==='eat')return;}
  if(probe>=500){probe=0;tryCatch();if(mode==='eat')return;}
  if(nap>0)return;
  if(!goal){chooseGoal(home);return;}
  const modeAtStart=mode,before={...p},arrived=move(goal,dt);
  if(arrived){
   const at=goal;goal=null;
   if(modeAtStart==='climb-walk'){
    const s=siteList('climbingSites').find(q=>q.id===at.id);
    if(s&&distance(s,p)<=3){mode='climb';climb={id:s.id,rise:clamp(Number(s.rise)||0,0,80),progress:0,down:false,hold:750};return;}
   }
   if(modeAtStart==='web-walk'){
    const s=webSites().find(q=>q.id===at.id);
    if(s&&distance(s,p)<=3&&leaveWeb(s)){mode='spin';nap=1050;return;}
   }
   mode='idle';nap=400+Math.round(clamp(rng(),0,1)*900);
  }else if(age>12000||distance(before,p)<.005){goal=null;mode='idle';nap=400;}
 }
 function pose(){
  if(!p||mode==='tucked')return null;
  const t=climb?.progress||0,rise=climb?climb.rise*t*t*(3-2*t):0;
  return {x:p.x,y:p.y,rise,dir:face,gait:mode==='climb'||mode==='descend'?gait+t*17:gait,
   walking:['roam','climb-walk','web-walk','return'].includes(mode),mode};
 }
 function tickSweep(dt,mam,runtime){
  dt=clamp(Number(dt)||0,0,75);
  retrySweep=Math.max(0,retrySweep-dt);
  const list=webs();
  if(!pos(mam)||rain()||ride()||!host.mamAvailable?.(mam,runtime)||list.length<=SWEEP_STOP){
   sweep=null;cleaning=false;return null;
  }
  if(list.length>=SWEEP_AT)cleaning=true;
  if(!cleaning||retrySweep>0)return null;
  if(!sweep){
   const q=list.filter(w=>(sweepBlocked.get(w.id)||0)<=elapsed).sort((a,b)=>distance(a,mam)-distance(b,mam)||a.id.localeCompare(b.id))[0];
   if(!q)return null;
   sweep={id:q.id,age:0,walk:0};
  }
  const target=list.find(w=>w.id===sweep.id);
  if(!target){sweep=null;return null;}
  if(distance(mam,target)>26){
   sweep.walk+=dt;
   if(sweep.walk>13500){sweepBlocked.set(target.id,elapsed+15000);sweep=null;retrySweep=1100;return null;}
   const step=host.mamStep?.(mam,target,dt);
   if(!pos(step)||!dry(step)||distance(step,mam)>12){sweepBlocked.set(target.id,elapsed+12000);sweep=null;retrySweep=800;return null;}
   return {mode:'walk',target,next:step};
  }
  sweep.age+=dt;
  if(sweep.age>=960){
   rec.webs=rec.webs.filter(w=>w.id!==target.id);sweepBlocked.delete(target.id);
   sweep=null;save();emit('sweep',target);
  }
  return {mode:'sweep',target,progress:sweep?sweep.age/960:1};
 }
 const tuck=point=>{
  // Called only when the ride hands back the same spider near the hide.
  if(!dry(point))return;
  p={x:point.x,y:point.y};goal=null;climb=null;clearReturn();tucked=false;mode='idle';nap=700;
 };
 return {tick,tickSweep,pose,record:rec,tuck,webs,birdAbsent};
}
// Short corner web, not a circular ground decal. Each approved prop provides
// an invisible dry footing and an optional non-solid, visual attachment rise.
function drawWeb(ctx,w){
 const anchor=w.webAnchor&&pos(w.webAnchor)?w.webAnchor:{x:w.x,y:w.y-(Number(w.webRise)||0)};
 const side=w.side===-1?-1:1;
 ctx.save();ctx.translate(anchor.x,anchor.y);ctx.scale(side,1);
 ctx.lineWidth=1;ctx.strokeStyle='#b9c9c5';ctx.globalAlpha=.65;
 const axes=[[19,-17],[24,-5],[20,7],[11,17],[-1,19]];
 ctx.beginPath();
 for(const [x,y] of axes){ctx.moveTo(0,0);ctx.lineTo(x,y);}
 for(const r of [.32,.55,.78,1]){
  ctx.moveTo(axes[0][0]*r,axes[0][1]*r);
  for(let i=1;i<axes.length;i++)ctx.lineTo(axes[i][0]*r,axes[i][1]*r);
 }
 ctx.stroke();ctx.restore();
}
return Object.freeze({create,load,drawWeb,MAX_WEBS,SWEEP_AT,SWEEP_STOP,MIN_WORLD,MIN_FLOCK,MIN_LOCAL});
});
