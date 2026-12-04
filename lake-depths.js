/* Great Lake guardian: local, optional, with only finished milestones saved. */
(function(root,build){
 const api=build();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.HaigenLakeDepths=api;
})(typeof window==='object'?window:null,function(){
 'use strict';
 const levels={ring:56,approach:132,retreat:340,windup:1750,crest:640,rest:1050};
 const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const saved=state=>({
  won:state.lakeDepths?.won===true,
  claimed:state.lakeDepths?.won===true&&state.lakeDepths?.claimed===true
 });
 // Match the centre of the painted deepest basin, not the older pond origin.
 const centre=pond=>({x:pond.x-610,y:pond.y-160});
 function create({state,point,afloat,active,notify,memory,save}){
  let phase='quiet',elapsed=0,round=0,spot=null,hinted=false;
  const stage=(name)=>{phase=name;elapsed=0;};
  const eligible=()=>afloat()&&active();
  const range=()=>gap(state,point);
  function start(){
   spot={x:state.x,y:state.y};stage('windup');
   notify('The water pulls inward. Row clear of the widening ring.');
  }
  function reset(){round=0;spot=null;stage('quiet');}
  function advance(dt){
   if(!eligible()||range()>levels.retreat){reset();hinted=false;return;}
   if(saved(state).won)return;
   if(phase==='quiet'){
    if(!hinted&&range()<=levels.approach){
     hinted=true;notify('A shadow circles below. Collect to investigate, or paddle on.');
    }
    return;
   }
   elapsed+=Math.max(0,Math.min(50,Number(dt)||0));
   if(phase==='windup'&&elapsed>=levels.windup){
    if(gap(state,spot)>levels.ring){
     round++;
     notify(round===3?'The guardian sinks. Something has come loose at the wreck.':(round+' of 3 strikes avoided. Watch for the next ring.'));
    }else{
     round=0;
     notify('The surge rocks the raft. Paddle clear or leave the basin to retreat.');
    }
    stage('crest');
   }else if(phase==='crest'&&elapsed>=levels.crest){
    if(round===3){state.lakeDepths={won:true,claimed:false};reset();save();}
    else stage('rest');
   }else if(phase==='rest'&&elapsed>=levels.rest)start();
  }
  function interact(){
   if(!eligible()||range()>levels.approach)return false;
   const flags=saved(state);
   if(flags.claimed||phase!=='quiet')return false;
   if(flags.won){
    state.lakeDepths={won:true,claimed:true};
    memory('At the drowned wreck, Haigen recovered a bronze sounding line.');
    save();
    return true;
   }
   round=0;start();return true;
  }
  function sounding(level){
   if(!eligible()||!saved(state).claimed||!Number.isFinite(level))return false;
   const depth=level<.40?'a deep basin':level<.73?'the sloping lake bed':'a shallow shelf';
   notify('The sounding line touches '+depth+'.');
   return true;
  }
  function snapshot(){return {phase,elapsed,round,spot:spot?{...spot}:null,...saved(state)};}
  return {advance,interact,sounding,snapshot};
 }
 function paint(ctx,point,info,time,near){
  if(info.claimed||(!near&&info.phase==='quiet'))return;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ripple=(x,y,r,alpha,colour,flat=.64)=>{
   ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=2.25;
   ctx.beginPath();ctx.ellipse(x,y,r,r*flat,0,0,Math.PI*2);ctx.stroke();
  };
  ctx.save();
  if(info.won){
   ctx.translate(point.x,point.y);
   ctx.rotate(-.20);ctx.globalAlpha=.8;
   ctx.fillStyle='#233e40';ctx.fillRect(-25,-8,48,16);
   for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#536558':'#596951';ctx.fillRect(-25+i*7,-7+i%2,5,13);}
   ctx.fillStyle='#cba965';ctx.fillRect(-6,-7,13,10);
   ctx.fillStyle='#ecd395';ctx.fillRect(1,-5,2,7);
   ctx.restore();return;
  }
  const spot=info.spot||point;
  if(info.phase!=='crest'){
   const drift=Math.sin(time*.0013);
   ctx.globalAlpha=info.phase==='windup'?.49:.24;ctx.fillStyle='#123643';
   ctx.beginPath();ctx.moveTo(spot.x-66,spot.y+13);
   ctx.bezierCurveTo(spot.x-26,spot.y+4+drift*13,spot.x-18,spot.y-33,spot.x+31,spot.y-13);
   ctx.bezierCurveTo(spot.x+64,spot.y+7,spot.x+36,spot.y+26,spot.x+1,spot.y+17);
   ctx.bezierCurveTo(spot.x-28,spot.y+19,spot.x-50,spot.y+32,spot.x-66,spot.y+13);ctx.fill();
  }
  if(info.phase==='windup'){
   const t=info.elapsed/levels.windup;
   ripple(spot.x,spot.y,levels.ring,.88,'#9cc8bf',1);
   ripple(spot.x,spot.y,lerp(12,levels.ring,t),.40+t*.38,'#d0e4cc',1);
  }else if(info.phase==='crest'){
   const t=Math.min(1,info.elapsed/levels.crest),lift=Math.sin(Math.PI*t);
   ripple(spot.x,spot.y,lerp(22,106,t),.8*(1-t),'#d2ece2');
   ripple(spot.x,spot.y,lerp(12,82,t),.5*(1-t),'#deeee3');
   if(lift>.02){
    ctx.translate(spot.x,spot.y);ctx.scale(.84+lift*.16,Math.max(.05,lift));
    ctx.globalAlpha=1;
    const trace=(colour,coords)=>{
     ctx.fillStyle=colour;ctx.beginPath();ctx.moveTo(coords[0],coords[1]);
     for(let i=2;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);
     ctx.closePath();ctx.fill();
    };
    // Chunky, broken scales and scrimshaw-like jaw, rather than a flat icon.
    trace('#152b2d',[-64,8,-58,-12,-46,-24,-37,-48,-36,-75,-24,-82,-27,-94,-13,-88,1,-100,6,-92,28,-91,51,-82,66,-68,55,-53,28,-48,13,-37,3,-2,-14,9]);
    trace('#38605b',[-55,4,-49,-16,-34,-31,-30,-57,-25,-77,-11,-82,3,-90,27,-85,46,-78,57,-70,44,-61,19,-58,3,-42,-10,-7,-22,7]);
    trace('#699087',[-29,-53,-22,-71,-8,-78,4,-86,25,-82,41,-76,48,-70,34,-70,14,-66,1,-68,-9,-61]);
    trace('#96a99a',[-10,-51,9,-55,26,-59,42,-64,50,-61,39,-55,23,-51,8,-43,0,-30]);
    trace('#233c3b',[-32,-16,-26,-38,-15,-47,-9,-52,-8,-43,-15,-29,-27,-10]);
    for(let j=0;j<10;j++){
     const x=-39+j%3*8+Math.floor(j/3)*4,y=-12-Math.floor(j/3)*11;
     trace(j%2?'#4c786f':'#537a70',[x,y,x+8,y-6,x+16,y-5,x+10,y+2,x+2,y+4]);
    }
    ctx.fillStyle='#dcc58a';ctx.fillRect(19,-77,5,3);
    ctx.fillStyle='#1b302b';ctx.fillRect(21,-77,2,3);ctx.fillRect(43,-71,6,2);
    ctx.fillStyle='#a6beac';ctx.fillRect(37,-59,2,4);ctx.fillRect(31,-57,2,4);
    ctx.globalAlpha=.65;
    for(let j=0;j<12;j++){
     const side=j%2?1:-1,x=side*(21+j*4),y=-lift*(7+j%4*11);
     ctx.fillStyle=j%3?'#b6dacf':'#e2ede1';ctx.fillRect(x,y,3+j%3,2+j%3);
    }
   }
  }else if(info.phase==='quiet')ripple(point.x,point.y,23+Math.sin(time*.002)*7,.30,'#a8d1c8');
  ctx.restore();
 }
 return {centre,create,paint,levels};
});
