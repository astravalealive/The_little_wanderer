/* Shared sibling leisure and reflection. */
window.HaigenSiblingLeisure=function(dt,isInca,{incaActor,state,incaMind,dist,controlledSibling,campDanger,incaVisit,homeInside,paintingNow,campsiteFire,walkingLakeLevel,autoStand,incaWalkTo,autoTravel,autoResetNav,think,playerMotion,incaRemember,mindWrite,haigenMind,save},live){
const a=isInca?incaActor:state,m=isInca?incaMind():null,n=isInca?m.needs:state,now=performance.now();
 let t=isInca?live.incaLeisure:live.haigenLeisure,other=isInca?live.haigenLeisure:live.incaLeisure;
 const set=v=>{if(isInca)live.incaLeisure=v;else live.haigenLeisure=v;};
 const finish=()=>{set(null);if(isInca)live.incaLeisureNext=now+90000+Math.random()*90000;else live.haigenLeisureNext=now+90000+Math.random()*90000;};
 if(t?.seated&&dist(a,t.goal)>24){finish();return false;}
 if(!state.autonomy||controlledSibling===(isInca?'inca':'haigen')&&!state.autonomy||n.energy<40||n.hunger<55||n.health<65||campDanger(a.x,a.y)||(isInca?a.room||incaVisit:homeInside||state.playerInstruction||state.resting||paintingNow)){if(t)finish();return false;}
 if(!t){if(now<(isInca?live.incaLeisureNext:live.haigenLeisureNext))return false;const candidates=[];const f=campsiteFire();if(f&&dist(a,f)<900)for(const dx of [-105,105])candidates.push({x:f.x+dx,y:f.y+80,kind:'fireside'});
 if(other?.seated&&dist(a,other.goal)<500)candidates.unshift({x:other.goal.x+(a.x<other.goal.x?-85:85),y:other.goal.y,kind:other.goal.kind,social:true});
 for(let i=0;i<24;i++){const ang=Math.random()*Math.PI*2,r=80+Math.random()*400,x=a.x+Math.cos(ang)*r,y=a.y+Math.sin(ang)*r;const shore=[0,1,2,3].some(k=>walkingLakeLevel(x+Math.cos(k*Math.PI/2)*100,y+Math.sin(k*Math.PI/2)*100)<1.045);candidates.push({x,y,kind:shore?'waterside':'woodland'});}
 const valid=candidates.filter(p=>autoStand(p.x,p.y)&&!campDanger(p.x,p.y));const goal=valid.find(p=>p.social)||valid.find(p=>p.kind==='fireside')||valid.find(p=>p.kind==='waterside')||valid[0];if(!goal){finish();return false;}t={goal,pose:goal.social?0:Math.random()<.25?2:1,left:goal.social&&goal.x>other.goal.x,seated:false,age:0,remaining:20000+Math.random()*25000};set(t);}
 t.age+=dt;if(!t.seated){if(t.age>35000){finish();return false;}if(!(isInca?incaWalkTo(t.goal,dt,18):autoTravel(t.goal,dt,18)))return true;t.seated=true;if(isInca){a.activity=null;m.thought='A peaceful place to think.';}else{autoResetNav();live.autoDestination=null;think('A peaceful place to think.',4000,true);}return true;}
 if(isInca)a.moving=false;else playerMotion.moving=false;
 t.remaining-=dt;n.energy=Math.min(100,n.energy+dt*.00035);if(isInca)m.enjoyment=Math.min(100,(m.enjoyment??65)+dt*.0003);else state.fun=Math.min(100,state.fun+dt*.0003);
 if(other?.seated&&dist(t.goal,other.goal)<160){t.pose=0;t.left=a.x>other.goal.x;if(!t.socialRecorded){t.socialRecorded=true;if(isInca)incaRemember(m,'I enjoyed sitting with Haigen.','social');else mindWrite('I enjoyed sitting with Inca.','social');}}
 if(t.remaining<=0){const line='I watched the '+t.goal.kind+' and found an idea for a painting.';if(isInca){incaRemember(m,line,'reflection');m.lastScenicInspiration={...t.goal,day:state.daytime};}else{mindWrite(line,'reflection');haigenMind.lastScenicInspiration={...t.goal,day:state.daytime};}finish();save();}return true;

};
