/* Player-directed camp companion. Deliberately transient; saves hold only real actor positions. */
window.HaigenCampCompanion=function(){
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), point=a=>({x:a.x,y:a.y});
 let phase='idle', cue=null, cueUntil=0, trail=[], target=null, progress=null, lastProgress=0, started=0;
 function reset(move){
  trail=[];target=null;progress=null;started=0;lastProgress=0;cue=null;cueUntil=0;phase='idle';move.reset();
 }
 function unavailable(f){
  if(!f.outside||f.manualInca)return 'Choose a companion while controlling Haigen outdoors on land.';
  if(!f.follower.ready||f.follower.room||f.follower.napping||distance(f.follower,f.leader)>140||
     distance(f.leader,f.camp)>575||distance(f.follower,f.camp)>575)return 'Ask Inca when you are both together at camp.';
  if(f.busy)return 'Inca is busy with another request right now.';
  if(!f.fit)return 'Inca needs food, rest or healing first.';
  if(!f.safe(f.follower)||!f.safe(f.leader))return 'It is not safe to leave together right now.';
  if(phase==='returning')return 'Inca is already heading back to camp.';
  return '';
 }
 function invite(f,move){
  if(phase!=='idle'||unavailable(f))return false;
  reset(move);phase='following';trail=[point(f.leader)];progress=point(f.follower);lastProgress=f.now;
  return true;
 }
 function dismiss(f,move,message='Inca is heading back to camp.'){
  if(phase!=='following')return false;
  reset(move);phase='returning';started=f.now;progress=point(f.follower);lastProgress=f.now;
  move.say(message);return true;
 }
 function clearCue(f,move,message=''){
  if(!cue)return;
  cue=null;cueUntil=0;target=null;progress=point(f.follower);lastProgress=f.now;move.reset();if(message)move.say(message);
 }
 // Explain only facts already known to this exact cue validator.
 // No notification, thought, memory or save is written by the refusal itself.
 function cueRefusal(f,kind){
  if(phase!=='following')return phase==='returning'?'Inca is already heading back to camp.':'Inca is not travelling with Haigen.';
  if(f.manualInca)return 'You are controlling Inca now.';
  if(!f.follower.ready)return 'Inca is not ready yet.';
  if(f.follower.room)return 'Inca is indoors.';
  // Retreat keeps its existing safe-return semantics; the returning tick
  // decides whether current danger or needs require Inca to seek safety.
  if(kind==='retreat')return '';
  if(kind!=='wait'&&kind!=='regroup')return 'That cue is not available.';
  if(!f.outside)return 'Meet Inca outdoors on land first.';
  if(f.follower.napping)return 'Inca is resting.';
  if(!f.fit){
   const n=f.needs;
   if(n?.health<=62)return 'Inca needs healing first.';
   if(n?.energy<=40)return 'Inca needs rest first.';
   if(n?.hunger<=48)return 'Inca needs food first.';
   return 'Inca needs food, rest or healing first.';
  }
  if(f.busy)return 'Inca is busy with another request.';
  if(!f.safe(f.follower)||!f.safe(f.leader))return 'It is not safe for Inca to do that right now.';
  const gap=distance(f.follower,f.leader);
  if(kind==='wait'){
   if(gap>140)return 'Come closer to Inca before asking her to wait.';
   if(!f.walkable(f.follower))return 'Inca needs a safe place to wait.';
  }else{
   if(gap>320)return 'Inca is too far away to regroup.';
   if(!f.walkable(f.leader))return 'Haigen needs a walkable spot to regroup.';
  }
  return '';
 }
 function cueAvailable(f,kind){return !cueRefusal(f,kind);}
 function command(f,move,kind){
  if(cueRefusal(f,kind))return false;
  if(kind==='retreat')return dismiss(f,move,'Inca is retreating to camp.');
  if(cue)clearCue(f,move);else move.reset();target=null;progress=point(f.follower);lastProgress=f.now;
  cue=kind;cueUntil=f.now+(kind==='wait'?15000:10000);
  move.say(kind==='wait'?'Inca will wait here for a moment.':'Inca is regrouping with Haigen.');return true;
 }
 function tick(f,move){
  if(phase==='idle')return false;
  const a=f.follower,p=f.leader;
  if(f.manualInca){reset(move);move.say('You are controlling Inca now. The outing has ended.');return false;}
  if(!a.ready||a.room||a.napping){reset(move);return false;}
  if(phase==='following'){
   if(!f.outside)dismiss(f,move,'Inca stays on land and heads back to camp.');
   else if(!f.safe(a)||!f.safe(p)||!f.fit||f.busy||distance(a,p)>490){
    dismiss(f,move,'Inca has called off the outing and is heading back to camp.');
   }
  }
  if(phase==='returning'){
   // Do not force an injured or threatened companion to walk through danger.
   if(!f.safe(a)||!f.canReturn){reset(move);move.say('Inca will find safety before heading back.');return false;}
   if(f.now-started>45000||f.now-lastProgress>14000){
    reset(move);move.say('Inca couldn’t find a clear way back and will make her own plans.');return false;
   }
   if(!target||!f.walkable(target)||!f.safe(target))target=f.campSpot();
   if(!target){reset(move);move.say('Inca couldn’t find a safe spot at camp.');return false;}
   if(distance(a,target)<=28){
    reset(move);move.say('Inca is back at camp.');return false;
   }
  }else{
   if(f.walkable(p)&&distance(p,trail.at(-1))>=28){trail.push(point(p));if(trail.length>24)trail.shift();}
   const gap=distance(a,p);
   if(cue&&(f.now>=cueUntil||gap>320||!f.walkable(cue==='wait'?a:p))){
    clearCue(f,move,'Inca is following Haigen again.');move.stop();return true;
   }
   if(cue==='wait'){progress=point(a);lastProgress=f.now;move.stop();return true;}
   if(cue==='regroup'&&gap<=75){clearCue(f,move,'Inca has regrouped with Haigen.');move.stop();return true;}
   // A bounded field detour is subordinate to the outing’s safety, cues and trail.
   if(!cue&&move.fieldWork?.()){target=null;progress=point(a);lastProgress=f.now;return true;}
   // Leave room for normal turns and doors; regroup closes only to a safe gap.
   if(!cue&&gap<112){target=null;progress=point(a);lastProgress=f.now;move.stop();return true;}
   if(cue==='regroup'){
    // The existing real navigator checks obstacles; pursue the fresh dry leader point,
    // never a stale waiting point or a new teleport destination.
    if(!target||distance(target,p)>24){target=point(p);}
    move.walk(target,65);
    if(!progress||distance(a,progress)>=16){progress=point(a);lastProgress=f.now;}
    return true;
   }
   if(target&&(distance(a,target)<=25||distance(target,p)<75))target=null;
   if(!target){
    // Follow an actual point the leader stood on, not a straight-line offset through scenery.
    for(let i=trail.length-1;i>=0;i--){
     const q=trail[i];
     if(distance(q,p)>=82&&distance(a,q)>28&&f.walkable(q)&&f.safe(q)){target=q;break;}
    }
   }
   if(f.now-lastProgress>16000){dismiss(f,move,'Inca lost the trail and is heading back to camp.');return true;}
   if(!target){move.stop();return true;}
  }
  move.walk(target,24);
  if(!progress||distance(a,progress)>=16){progress=point(a);lastProgress=f.now;}
  return true;
 }
 return {get phase(){return phase;},get cue(){return cue;},cueAvailable,cueRefusal,command,unavailable,invite,dismiss,tick};
};
