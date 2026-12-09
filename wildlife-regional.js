/* Regional wildlife movement and encounters. */
window.HaigenUpdateRegionalWildlife=function(frameDt,{updateWoodlandDeer,regionalWildlife,animalAlive,wildlifeBudget,hostileTypes,time,dist,state,cottage,safeRadius,collapseRemaining,regionalLandPoint,wildlifeLandMove,wildlifeFacing,takeDamage,seeded}){
updateWoodlandDeer(frameDt);
 const freeMovement=a=>a.type==='frog'||a.type==='raven'||a.type==='gull'||a.type==='heron';
 for(const a of regionalWildlife){
  if(!animalAlive(a)){a.walking=false;continue}
  const dt=wildlifeBudget(a,frameDt,hostileTypes.has(a.type)||time<a.scaredUntil);
  if(!dt)continue;
  const step=dt/1000;
  const pd=dist(state,a);
  if(time<(a.residentRepelledUntil||0)&&a.guardRetreat){
   a.windupMs=0;a.lungeMs=0;
   const q=a.guardRetreat,dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy);
   if(d>4){
    const hop=Math.min(d,dt*.16),p=wildlifeLandMove(a,a.x+dx/d*hop,a.y+dy/d*hop);
    a.walking=Math.hypot(p.x-a.x,p.y-a.y)>.01;a.heading=wildlifeFacing(p.x-a.x,p.y-a.y,a.heading);
    a.x=p.x;a.y=p.y;a.gait+=dt*.014;
   }else a.walking=false;
   continue;
  }
  a.attackCooldown=Math.max(0,(a.attackCooldown||0)-dt);
  const hostile=hostileTypes.has(a.type);
  const campSafe=Math.hypot(a.x-cottage.x,a.y-cottage.y)<safeRadius+65;
  const playerSafe=Math.hypot(state.x-cottage.x,state.y-cottage.y)<safeRadius+65;
  if(hostile&&collapseRemaining===0&&!state.resting&&pd<155&&!campSafe&&!playerSafe){
   // Telegraph a quick lunge, then back off; enemies can't chase beyond their habitat.
   if(a.attackCooldown===0&&!a.windupMs&&!a.lungeMs&&pd<100){
    a.windupMs=a.type==='scorpion'?380:550;a.pause=0;a.walking=false;
   }
   if(a.windupMs>0){
    a.windupMs=Math.max(0,a.windupMs-dt);
    if(a.windupMs===0)a.lungeMs=420;
    a.walking=false;continue;
   }
   if(a.lungeMs>0){
    a.lungeMs=Math.max(0,a.lungeMs-dt);
    const dx=state.x-a.x,dy=state.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
    const target=regionalLandPoint(a,a.x+dx/d*210*step,a.y+dy/d*210*step);
    const p=wildlifeLandMove(a,target.x,target.y);
    a.walking=p.x!==a.x||p.y!==a.y;a.heading=wildlifeFacing(p.x-a.x,p.y-a.y,a.heading);a.x=p.x;a.y=p.y;a.face=dx>=0?1:-1;a.gait+=dt*.018;
    if(dist(state,a)<35&&a.attackCooldown===0){
     takeDamage(a.type==='snake'?9:7,a.type==='snake'?'Snake':'Scorpion',true,a);
     a.attackCooldown=4600;a.lungeMs=0;a.pause=1000;
    }else if(a.lungeMs===0){a.attackCooldown=3100;a.pause=650}
    continue;
   }
   if(a.attackCooldown===0&&pd>85){
    const dx=state.x-a.x,dy=state.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
    const target=regionalLandPoint(a,a.x+dx/d*48*step,a.y+dy/d*48*step);
    const p=wildlifeLandMove(a,target.x,target.y);
    a.walking=p.x!==a.x||p.y!==a.y;a.heading=wildlifeFacing(p.x-a.x,p.y-a.y,a.heading);a.x=p.x;a.y=p.y;a.face=dx>=0?1:-1;a.gait+=dt*.006;
    continue;
   }
  }else{a.windupMs=0;a.lungeMs=0}
  const skittish=!hostile&&a.type!=='raven';
  if(skittish&&pd<130&&time>a.scaredUntil-600){
   const angle=Math.atan2(a.y-state.y,a.x-state.x);
   const p=regionalLandPoint(a,a.x+Math.cos(angle)*130,a.y+Math.sin(angle)*130);
   a.targetX=p.x;a.targetY=p.y;a.pause=0;a.scaredUntil=time+2300;
  }
  if(a.pause>0){a.pause-=dt;a.walking=false;continue}
  const dx=a.targetX-a.x,dy=a.targetY-a.y,d=Math.hypot(dx,dy);
  if(d<5){
   const turn=seeded(a.id*311+Math.floor(time/3000)*7)*Math.PI*2;
   const travel=35+seeded(a.id*191+Math.floor(time/2800))*85;
   const target=regionalLandPoint(a,a.homeX+Math.cos(turn)*travel,a.homeY+Math.sin(turn)*travel);
   a.targetX=target.x;a.targetY=target.y;a.pause=1400+seeded(a.id*29+Math.floor(time/4200))*4100;a.walking=false;continue;
  }
  const move=Math.min(d,a.speed*(time<a.scaredUntil?2.4:1)*step);
  if(freeMovement(a)){
   a.x+=dx/d*move;a.y+=dy/d*move;a.face=dx>=0?1:-1;a.heading=wildlifeFacing(dx,dy,a.heading);a.gait+=move*.18;a.walking=move>.06;
   continue;
  }
  const p=wildlifeLandMove(a,a.x+dx/d*move,a.y+dy/d*move),travel=Math.hypot(p.x-a.x,p.y-a.y);
  a.heading=wildlifeFacing(p.x-a.x,p.y-a.y,a.heading);a.x=p.x;a.y=p.y;a.face=dx>=0?1:-1;a.gait+=travel*.18;a.walking=travel>.06;
  if(!a.walking&&move>.06){a.targetX=a.x;a.targetY=a.y;a.pause=500;}
 }

};
