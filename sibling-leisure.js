/* Shared sibling leisure and reflection. */
const siblingSeatSpacing=118;
function siblingSeatsApart(a,b){return !a||!b||Math.hypot(a.x-b.x,a.y-b.y)>=siblingSeatSpacing;}
function siblingRestClear(p,autoStand,campDanger){
 return !campDanger(p.x,p.y)&&[[0,0],[-18,0],[18,0],[0,-12],[0,12]].every(([dx,dy])=>autoStand(p.x+dx,p.y+dy));
}
function chooseSiblingRestSpot(a,other,fire,daytime,{dist,walkingLakeLevel,autoStand,campDanger}){
 const phase=((daytime%180)+180)%180,dark=phase>=82&&phase<169;
 const candidates=[],add=(x,y,kind,focus,priority=0)=>candidates.push({x,y,kind,focus,score:priority-dist(a,{x,y})*.75});
 const reserved=other?.seat??other?.goal;
 if(other?.seated&&reserved&&dist(a,reserved)<500){
  const preferred=a.x<reserved.x?-1:1;
  for(const side of [preferred,-preferred])for(const dy of [0,28,-28]){
   add(reserved.x+side*128,reserved.y+dy,other.goal.kind,reserved,650-Math.abs(dy)*.45-(side===preferred?0:20));
  }
 }
 if(fire?.lit===true&&dist(a,fire)<850){
  for(const [dx,dy] of [[-105,80],[105,80],[-125,28],[125,28],[-86,121],[86,121]]){
   add(fire.x+dx,fire.y+dy,'fireside',fire,dark?440:200);
  }
 }
 // Survey nearby banks instead of treating wet land and dry paths alike.
 const angle=Math.atan2(a.y-(fire?.y??a.y),a.x-(fire?.x??a.x));
 for(const r of [72,135,210,300,420])for(let i=0;i<12;i++){
  const t=angle+i*Math.PI/6,x=a.x+Math.cos(t)*r,y=a.y+Math.sin(t)*r;
  if(walkingLakeLevel(x,y)<=1.045)continue;
  let shore=null;
  for(let k=0;k<8;k++){
   const d=k*Math.PI/4,px=x+Math.cos(d)*83,py=y+Math.sin(d)*83;
   if(walkingLakeLevel(px,py)<.88){shore={x:px,y:py};break;}
  }
  if(shore)add(x,y,'waterside',shore,dark?165:330);
  else if(r<=210)add(x,y,'woodland',null,0);
 }
 candidates.sort((u,v)=>v.score-u.score);
 for(const p of candidates){
  const social=!!other?.seated&&p.focus===reserved;
  if(siblingSeatsApart(p,reserved)&&siblingRestClear(p,autoStand,campDanger))return {x:p.x,y:p.y,kind:p.kind,social,left:!!p.focus&&p.x>p.focus.x};
 }
 return null;
}
window.HaigenSiblingLeisure=function(dt,isInca,{incaActor,state,incaMind,dist,controlledSibling,campDanger,incaVisit,homeInside,paintingNow,campsiteFire,walkingLakeLevel,autoStand,incaWalkTo,autoTravel,autoResetNav,think,playerMotion,incaRemember,mindWrite,haigenMind,save},live){
const a=isInca?incaActor:state,m=isInca?incaMind():null,n=isInca?m.needs:state,now=performance.now();
 let t=isInca?live.incaLeisure:live.haigenLeisure,other=isInca?live.haigenLeisure:live.incaLeisure;
 const set=v=>{if(isInca)live.incaLeisure=v;else live.haigenLeisure=v;};
 const finish=()=>{set(null);if(isInca)live.incaLeisureNext=now+90000+Math.random()*90000;else live.haigenLeisureNext=now+90000+Math.random()*90000;};
 if(t?.seated&&(!t.seat||dist(a,t.seat)>8||!siblingSeatsApart(t.seat,other?.seat))){finish();return false;}
 if(t&&!t.seated&&!siblingSeatsApart(t.goal,other?.seat??other?.goal)){set(null);t=null;}
 if(!state.autonomy||controlledSibling===(isInca?'inca':'haigen')&&!state.autonomy||n.energy<40||n.hunger<55||n.health<65||campDanger(a.x,a.y)||(isInca?a.room||incaVisit:homeInside||state.playerInstruction||state.resting||paintingNow)){if(t)finish();return false;}
 if(t&&now>=(t.checkAt||0)){
  t.checkAt=now+1500;
  const fire=t.goal.kind==='fireside'?campsiteFire():null;
  if((t.goal.kind==='fireside'&&(!fire?.lit||dist(t.goal,fire)>235))||!siblingRestClear(t.goal,autoStand,campDanger)){finish();return false;}
 }
 if(!t){
  if(now<(isInca?live.incaLeisureNext:live.haigenLeisureNext))return false;
  const goal=chooseSiblingRestSpot(a,other,campsiteFire(),state.daytime,{dist,walkingLakeLevel,autoStand,campDanger});
  if(!goal){finish();return false;}
  t={goal,pose:goal.social?0:Math.random()<.25?2:1,left:goal.left,seated:false,age:0,remaining:20000+Math.random()*25000,checkAt:now+1500};set(t);
 }
 t.age+=dt;if(!t.seated){
  if(t.age>35000){finish();return false;}
  if(!(isInca?incaWalkTo(t.goal,dt,8):autoTravel(t.goal,dt,8)))return true;
  if(dist(a,t.goal)>10||!siblingSeatsApart(a,other?.seat??other?.goal)||!siblingRestClear(a,autoStand,campDanger)){finish();return false;}
  t.seat={x:a.x,y:a.y};t.seated=true;
  if(isInca){a.activity=null;a.route=null;a.target=null;a.moving=false;m.thought='A peaceful place to think.';}
  else{autoResetNav();live.autoDestination=null;playerMotion.moving=false;think('A peaceful place to think.',4000,true);}
  return true;
 }
 if(isInca)a.moving=false;else playerMotion.moving=false;
 t.remaining-=dt;n.energy=Math.min(100,n.energy+dt*.00035);if(isInca)m.enjoyment=Math.min(100,(m.enjoyment??65)+dt*.0003);else state.fun=Math.min(100,state.fun+dt*.0003);
 if(other?.seat&&dist(t.seat,other.seat)<165){t.pose=0;t.left=t.seat.x>other.seat.x;if(!t.socialRecorded){t.socialRecorded=true;if(isInca)incaRemember(m,'I enjoyed sitting with Haigen.','social');else mindWrite('I enjoyed sitting with Inca.','social');}}
 if(t.remaining<=0){const line='I watched the '+t.goal.kind+' and found an idea for a painting.';if(isInca){incaRemember(m,line,'reflection');m.lastScenicInspiration={...t.goal,day:state.daytime};}else{mindWrite(line,'reflection');haigenMind.lastScenicInspiration={...t.goal,day:state.daytime};}finish();save();}return true;

};
