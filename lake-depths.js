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
 let plates=null;
 function makePlates(){
  const poly=(g,color,points)=>{
   g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);
   for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fill();
  };
  const rect=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const shade=(x,y)=>((Math.imul(x+177,374761393)^Math.imul(y+331,668265263))>>>0)%101/100;
  const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const guardian=make(128,108),g=guardian.getContext('2d');
  g.translate(63,94);g.scale(.82,.82);
  const mask=new Path2D('M-72 8L-67 -6 -54 -17 -44 -34 -39 -61 -42 -74 -31 -71 -26 -88 -20 -80 -10 -95 -3 -88 11 -104 17 -92 33 -98 37 -89 59 -88 73 -78 74 -69 65 -64 45 -61 35 -50 17 -45 8 -21 -2 -8 -18 4 -50 13Z');
  const paint=(color,xy)=>poly(g,color,xy);
  g.save();g.clip(mask);
  const skin=g.createLinearGradient(-42,0,28,-95);
  skin.addColorStop(0,'#183736');skin.addColorStop(.45,'#395949');skin.addColorStop(.76,'#577466');skin.addColorStop(1,'#819787');
  g.fillStyle=skin;g.fillRect(-82,-111,164,130);
  // Wet flank and a paler ribbed throat, matching the atlas palette without a heavy outline.
  paint('#263f38',[[-69,11],[-49,-12],[-37,-44],[-31,-61],[-20,-52],[-20,-30],[-31,-9],[-43,11]]);
  paint('#789385',[[-6,-22],[3,-43],[13,-54],[39,-61],[69,-68],[67,-62],[42,-55],[24,-43],[13,-19],[5,-4],[-8,4],[-20,7]]);
  paint('#b3b09a',[[4,-36],[12,-48],[36,-57],[65,-65],[61,-62],[40,-54],[19,-44],[11,-31]]);
  for(let y=-97;y<9;y+=5)for(let x=-69;x<70;x+=6){
   const h=shade(x,y),sx=x+((y/5|0)&1)*3;
   if(h>.35)paint(h>.72?'#6e8b75':'#486d5d',[[sx,y],[sx+4,y-2],[sx+7,y],[sx+4,y+2],[sx+1,y+2]]);
   if(h>.67)rect(g,'#a3ab8d',sx+2,y-1,2,1);
   if(h<.22)rect(g,'#2a483f',sx,y,3,2);
  }
  for(let i=0;i<12;i++){
   const y=-39+i*4,x=6-i*1.54;
   paint(i%2?'#7e9280':'#526c61',[[x,y],[x+14,y-4],[x+12,y-2],[x+1,y+3]]);
  }
  paint('#263e3a',[[6,-80],[19,-88],[38,-85],[59,-84],[69,-77],[67,-71],[42,-74],[28,-73],[17,-65],[3,-67]]);
  paint('#92a493',[[11,-83],[24,-89],[41,-86],[61,-83],[66,-79],[48,-80],[32,-81],[21,-77],[11,-76]]);
  paint('#0f292b',[[14,-76],[23,-79],[33,-76],[28,-71],[19,-70],[13,-72]]);
  rect(g,'#c5a66a',20,-76,8,5);rect(g,'#ebd193',22,-76,4,3);rect(g,'#18302e',24,-76,2,5);
  rect(g,'#ebe7bb',22,-76,1,1);rect(g,'#a99565',19,-74,2,2);
  paint('#172e30',[[73,-70],[57,-68],[44,-65],[32,-65],[25,-62],[33,-59],[56,-64],[71,-65]]);
  for(const [x,y] of [[35,-64],[44,-65],[52,-66],[59,-67]])paint('#d0c7a6',[[x,y],[x+3,y-1],[x+1,y+3]]);
  rect(g,'#193839',64,-77,5,2);rect(g,'#59796e',64,-79,5,2);
  for(const [x,y] of [[-40,-71],[-26,-86],[-10,-94],[11,-102],[33,-96]]){
   paint('#293e35',[[x,y],[x+11,y+6],[x+6,y+11],[x-2,y+8]]);
   paint('#99a58b',[[x,y],[x+7,y+5],[x+4,y+6]]);
  }
  g.restore();g.strokeStyle='#1b3936';g.lineWidth=2;g.stroke(mask);
  // Flecks of reflected water on the lower body; cached once, no live texture filtering.
  for(let i=0;i<13;i++){
   const x=-62+i*8,y=7+Math.floor(shade(i,2)*5);
   rect(g,i%3?'#75a7a0':'#aed2be',x,y,3+i%3,1);
  }
  const wreck=make(160,82),w=wreck.getContext('2d');w.translate(79,40);
  const plank=(color,points)=>poly(w,color,points);
  plank('#153940',[[-74,3],[-59,-18],[-28,-24],[-6,-17],[-11,-6],[20,-17],[42,-15],[73,-3],[60,16],[34,27],[-4,25],[-33,23]]);
  plank('#3d4940',[[-69,4],[-56,-15],[-26,-20],[-9,-14],[-22,-6],[-7,4],[15,-13],[40,-12],[69,-2],[57,13],[32,21],[-7,23],[-36,18]]);
  for(let i=0;i<8;i++){
   const y=-15+i*4,left=-58-Math.floor(Math.sin(i*.55)*8),right=49+Math.floor(Math.sin(i*.38)*15);
   plank(i%2?'#65684a':'#576044',[[left,y],[right,y+2],[right-4,y+5],[left+3,y+4]]);
   for(let j=0;j<8;j++){
    const x=left+4+j*15;if(x+8>=right)break;
    rect(w,j%3===0?'#747757':'#3f5344',x,y+2,4+Math.floor(shade(x,y)*7),1);
   }
  }
  // Broken ribs, iron nails and split, raised gunwale.
  for(let x=-53;x<57;x+=13){
   const y=-15+Math.floor(shade(x,1)*6);
   plank('#222f2a',[[x,y],[x+3,y-2],[x+7,17],[x+3,20]]);
   plank('#85836a',[[x-1,y],[x+1,y-2],[x+5,16],[x+2,18]]);
   rect(w,'#b4ab87',x+1,y+1,2,5);rect(w,'#333b33',x+3,13,2,2);
  }
  plank('#918565',[[-72,2],[-61,-17],[-28,-23],[-7,-18],[-10,-15],[-28,-18],[-57,-13],[-66,3]]);
  plank('#8e855f',[[14,-14],[39,-14],[71,-3],[71,1],[39,-9],[14,-10]]);
  for(let i=0;i<28;i++){
   const x=-60+i*4,y=13+Math.floor(shade(x,14)*9);
   rect(w,i%4===0?'#9ba495':'#54665b',x,y,2+i%2,1+i%2);
  }
  // Bronze weight, line and slate fastenings. Reward catches the light without a floating quest icon.
  w.strokeStyle='#b89462';w.lineWidth=1.4;w.beginPath();w.ellipse(8,4,10,5,.15,0,Math.PI*2);w.stroke();
  w.beginPath();w.moveTo(10,6);w.bezierCurveTo(3,10,-2,4,-12,9);w.stroke();
  rect(w,'#694a36',-15,4,7,10);rect(w,'#d1aa6f',-15,5,4,8);rect(w,'#e3cea0',-13,4,2,2);
  return {guardian,wreck};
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
   plates??=makePlates();
   ctx.translate(point.x,point.y);ctx.rotate(-.15);
   ctx.imageSmoothingEnabled=false;ctx.globalAlpha=.84;
   ctx.drawImage(plates.wreck,-91,-48,182,93);
   ctx.globalAlpha=1;
   ripple(0,4,36+Math.sin(time*.002)*4,.16,'#bfd4bc');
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
    plates??=makePlates();
    ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;
    ctx.drawImage(plates.guardian,-83,-124,168,142);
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
