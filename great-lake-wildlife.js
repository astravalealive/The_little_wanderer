(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenLakeWildlife=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const mix=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const seed=i=>{const v=Math.sin(i*13.616+7.3)*43758.5453;return v-Math.floor(v);};
 function riverPoint(river,t,side){
  const i=Math.min(river.length-2,Math.floor(t)),v=t-i,a=river[i],b=river[i+1];
  const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,w=mix(a.w,b.w,v);
  return {x:mix(a.x,b.x,v)+dy/l*w*side,y:mix(a.y,b.y,v)-dx/l*w*side};
 }
 // One continuous loop crosses the bank at two points away from the lodge.
 // The river width/normal sets each route point; the game water predicate
 // picks the gait. No terrain edits or solid collision are needed.
 const familyLoop=[
  [0,-.75,.44],[1900,-.29,.53],[4600,.62,.66],[6550,1.13,.85],
  [8650,1.20,1.24],[11300,1.02,1.47],[14500,.11,1.43],
  [16700,-.79,1.35],[18400,-1.10,1.13],[20300,-1.13,.72],
  [23000,-.75,.44]
 ];
 function familyPosition(river,index,elapsed){
  const clock=(elapsed%23000+23000)%23000;
  let i=1;while(familyLoop[i][0]<clock)i++;
  const [t0,d0,s0]=familyLoop[i-1],[t1,d1,s1]=familyLoop[i];
  const f=(clock-t0)/(t1-t0);
  const side=mix(s0,s1,f);
  return {...riverPoint(river,index+mix(d0,d1,f),side),side};
 }
 function beaverFacing(heading){
  const x=Math.cos(heading),y=Math.sin(heading);
  if(Math.abs(x)>=Math.abs(y))return x<0?'left':'right';
  return y<0?'up':'down';
 }
 function beaverFrame(a,ms){
  const face=a.facing||beaverFacing(a.heading),walking=a.gait==='walk';
  const phase=Math.floor(((a.stroke||0)+ms)/(walking?215:345))%2;
  return {column:face==='up'?2:face==='down'?0:1,row:(walking?2:0)+phase,flip:face==='left',walking};
 }
 function beavers(river,index,daytime,ms,bankDistance){
  const phase=(daytime%180+180)%180;
  const active=phase>=69&&phase<113 || phase>=155&&phase<180;
  if(!active)return [];
  return [0,1,2].map(i=>{
   const delay=i===0?0:i===1?-6550:-8250;
   const p=familyPosition(river,index,ms+delay),q=familyPosition(river,index,ms+delay+30);
   const heading=Math.atan2(q.y-p.y,q.x-p.x);
   const dry=bankDistance?bankDistance(p.x,p.y)>=0:p.side>=1;
   return {x:p.x,y:p.y,heading,facing:beaverFacing(heading),gait:dry?'walk':'swim',
    stroke:i*183,kit:i===2,twig:i===0&&p.side>.77};
  });
 }
 function otterFrame(a,now){
  const face=beaverFacing(a.heading),walking=a.gait==='walk',holding=a.mode==='eat';
  const side=face==='left'||face==='right',phase=Math.floor(now/(walking?220:285))%2;
  return {walking,holding,side,flip:face==='left',column:side?1:face==='up'?2:0,
   pose:holding?2:phase,direction:face};
 }
 const fishLimits=Object.freeze({individuals:128,schools:24,brood:6,rodReserve:24});
 const fishSpecies=new Set(['perch','char','minnow','pikelet']);
 const totalFish=schools=>schools.reduce((n,s)=>n+s.fish.length,0);
 function saveFishSchools(schools){
  return schools.filter(s=>s.fish.length).map(s=>({
   x:s.x,y:s.y,heading:s.heading,wander:s.wander,species:s.species,sizes:s.fish.map(f=>f.size)
  }));
 }
 function cleanFishSchools(raw){
  if(!Array.isArray(raw))return null; // Legacy saves have no census, not an empty lake.
  const out=[];let remaining=fishLimits.individuals;
  for(const s of raw.slice(0,fishLimits.schools)){
   if(!remaining||!s||!fishSpecies.has(s.species)||!Array.isArray(s.sizes)||
      ![s.x,s.y,s.heading,s.wander].every(v=>Number.isFinite(v)&&Math.abs(v)<30000))continue;
   const sizes=s.sizes.slice(0,remaining).filter(v=>Number.isFinite(v)&&v>=.35&&v<=1.9);
   if(sizes.length){out.push({x:s.x,y:s.y,heading:s.heading,wander:s.wander,species:s.species,sizes});remaining-=sizes.length;}
  }
  return out;
 }
 function ospreyPrey(schools,eligible,floor=52){
  if(totalFish(schools)<=floor)return null;
  let best=null;
  for(const school of schools){
   if(best&&school.fish.length<=best.school.fish.length)continue;
   const fish=school.fish.find(f=>eligible(f.x,f.y));
   if(fish)best={school,fish};
  }
  return best;
 }
 function takeOspreyFish(schools,floor=52,target=null){
  if(totalFish(schools)<=floor)return null;
  let i=target?schools.indexOf(target.school):-1;
  if(!target)for(let j=0;j<schools.length;j++)if(i<0||schools[j].fish.length>schools[i].fish.length)i=j;
  if(i<0)return null;
  const school=schools[i],index=target?school.fish.indexOf(target.fish):school.fish.length-1;
  if(index<0)return null;
  const [fish]=school.fish.splice(index,1);
  if(!school.fish.length)schools.splice(i,1);
  return fish?{fish,index:Math.min(i,schools.length-1)}:null;
 }
 function takeRodFish(schools,wanted,at,maxRange=Infinity){
  if(!at||!Number.isFinite(at.x)||!Number.isFinite(at.y)||!Number.isFinite(wanted))return 0;
  const limit=Math.max(0,Math.min(2,Math.floor(wanted),totalFish(schools)-fishLimits.rodReserve));
  let count=0;
  for(;count<limit;count++){
   let best=maxRange*maxRange,from=-1,index=-1;
   for(const [i,school] of schools.entries())for(const [j,fish] of school.fish.entries()){
    const d=(fish.x-at.x)**2+(fish.y-at.y)**2;
    if(d<best){best=d;from=i;index=j;}
   }
   if(from<0)break;
   schools[from].fish.splice(index,1);
   if(!schools[from].fish.length)schools.splice(from,1);
  }
  return count;
 }
 function createOtter(home){
  const o={...home,heading:0,mode:'surface',next:0,until:0,target:null,catches:0,gait:'swim',waterDepth:.16};
  const roamStart=12000,roamRest=13500,roamSpeed=.105;
  let nextRoam,roam=null,nextRoute=0;
  function startRoam(now,navigation,wet){
   if(now<nextRoam||distance(o,home)>80)return false;
   const routes=Array.isArray(navigation?.routes)?navigation.routes.slice(0,4):
    Array.isArray(navigation?.route)?[navigation.route]:[];
   for(let attempt=0;attempt<routes.length;attempt++){
    const routeId=(nextRoute+attempt)%routes.length,waypoints=routes[routeId];
    if(!Array.isArray(waypoints))continue;
    const route=[{x:o.x,y:o.y}];
    for(const q of waypoints.slice(0,14)){
     if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y)||distance(home,q)>3000||!wet(q.x,q.y))break;
     if(distance(q,route[route.length-1])>10)route.push({x:q.x,y:q.y});
    }
    if(route.length<2||!route.some(q=>distance(q,home)>240))continue;
    // Retrace actual water points on the way back, not a diagonal through an island.
    roam={route,routeId,index:1,returning:false,started:now,retryAt:now};
    nextRoute=(routeId+1)%routes.length;
    o.mode='roam';return true;
   }
   nextRoam=now+roamRest;return false;
  }
  function tickRoam(now,dt,wet){
   const r=roam;
   if(now<r.retryAt)return;
   const goal=r.route[r.index];
   if(distance(o,goal)<.5){
    if(r.returning&&r.index===0){roam=null;o.mode='surface';nextRoam=now+roamRest;o.next=Math.max(o.next,now+1800);}
    else if(r.returning)r.index--;
    else if(r.index===r.route.length-1){r.returning=true;r.index--;}
    else r.index++;
    return;
   }
   // A new blockage cuts an outward trip short. A return never cuts across dry land.
   if(dt>0&&!advanceToward(goal,dt*roamSpeed,wet,dt)){
    if(!r.returning){r.returning=true;r.index--;}
    else r.retryAt=now+650;
   }
  }
  function advance(now,schools,wet,shore,navigation){

   if(!Number.isFinite(now))return o;
   const dt=clamp(now-(o.last??now),0,85);o.last=now;nextRoam??=now+roamStart;
   if(o.mode==='eat'&&now>=o.until){
    o.mode='surface';o.next=now+24000;
    if(shore&&distance(o,shore.route[0])<420){
     o.mode='shore';o.shoreIndex=0;o.shoreWait=0;o.shoreDeadline=now+25000;
    }
   }
   if(o.mode==='shore'){
    const route=shore?.route,goal=route?.[o.shoreIndex];
    if(!goal){o.mode='surface';o.next=Math.max(o.next,now+3500);}
    else if(distance(o,goal)<2){
     if(o.shoreIndex===2&&!o.shoreWait)o.shoreWait=now+1200;
     if(!o.shoreWait||now>=o.shoreWait){o.shoreIndex++;o.shoreWait=0;}
    }else{
     const dry=shore.dry(o.x,o.y),moved=advanceToward(goal,dt*(dry?.048:.074),shore.allowed);
     if((dt>0&&!moved)||now>o.shoreDeadline){
      // A new obstacle need not send an otter over a wall to get to water.
      if(!dry){o.mode='surface';o.next=Math.max(o.next,now+4000);}
      else if(o.shoreIndex<3){o.shoreIndex=3;o.shoreWait=0;o.shoreDeadline=now+9500;}
     }
    }
   }
   if(o.mode==='dive'){
    const {school,fish}=o.target;
    const valid=schools.includes(school)&&school.fish.length>4&&school.fish.includes(fish)&&wet(fish.x,fish.y)&&distance(home,fish)<455;
    if(!valid||now>=o.until){o.mode='surface';o.target=null;o.next=now+4000;}
    else if(distance(o,fish)<=23){
     o.target=null;
     if(totalFish(schools)<=52){o.mode='surface';o.next=now+4000;}
     else{
      school.fish.splice(school.fish.indexOf(fish),1);
      o.mode='eat';o.catches++;o.until=now+4300;
     }
    }else advanceToward(fish,dt*.112,wet);
   }
   if(o.mode==='roam')tickRoam(now,dt,wet);
   if(o.mode==='surface'&&!startRoam(now,navigation,wet)){
    const goal={x:home.x+Math.cos(now*.00077)*34,y:home.y+Math.sin(now*.00077)*19};
    advanceToward(goal,dt*.052,wet);
    if(now>=o.next){
     o.next=now+2400;
     const total=totalFish(schools);
     let best=null,bestDistance=310;
     if(total>52)for(const school of schools){
      if(school.fish.length<=4)continue;
      for(const fish of school.fish){
       const d=distance(o,fish);
       if(d<bestDistance&&distance(home,fish)<425&&wet(fish.x,fish.y)){best={school,fish};bestDistance=d;}
      }
     }
     if(best){o.mode='dive';o.until=now+6500;o.target=best;}
    }
   }
   o.gait=shore?.dry(o.x,o.y)?'walk':'swim';
   const submergedRoam=roam&&distance(home,o)>240&&(now-roam.started)%7200>5000&&(now-roam.started)%7200<6180;
   const depth=o.mode==='dive'?1:o.mode==='eat'?0:submergedRoam?.91:.16;
   // Only presentation is eased: a visual breath or splash never delays a catch.
   const step=dt/(depth>o.waterDepth?270:210);
   o.waterDepth+=clamp(depth-o.waterDepth,-step,step);
   return o;
  }
  function advanceToward(goal,step,wet,turnTime=0){
   const d=distance(o,goal);
   if(d<.001||step<=0)return false;
   const t=Math.min(step/d,1),x=mix(o.x,goal.x,t),y=mix(o.y,goal.y,t);
   if(!wet(x,y)){if(o.mode==='dive'){o.mode='surface';o.target=null;o.next=o.last+4500;}return false;}
   const heading=Math.atan2(goal.y-o.y,goal.x-o.x);
   if(turnTime){
    const turn=Math.atan2(Math.sin(heading-o.heading),Math.cos(heading-o.heading));
    o.heading+=turn*Math.min(.75,turnTime*.012);
   }else o.heading=heading;
   o.x=x;o.y=y;return true;
  }
  function idle(){o.last=undefined;if(o.mode==='dive'){o.mode='surface';o.target=null;}}
  const cooldown=now=>clamp(Math.max(0,o.next-now,o.mode==='eat'?o.until+24000-now:0,o.mode==='dive'?3500:0),0,30000);
  function resumeCooldown(ms,now){if(Number.isFinite(ms))o.next=now+clamp(ms,0,30000);}
  return {advance,idle,cooldown,resumeCooldown,snapshot:()=>({x:o.x,y:o.y,heading:o.heading,mode:o.mode,gait:o.gait,catches:o.catches,waterDepth:o.waterDepth,route:roam?.routeId??null,returning:roam?.returning??false})};
 }
 const palette={
  outline:'#332b24',dark:'#493629',mid:'#63472f',warm:'#805b3d',gold:'#a27b51',
  pale:'#c3a479',wet:'#679b9b',foam:'#bcdbba',eye:'#211d18'
 };
 function ellipse(ctx,x,y,rx,ry,shade){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=shade;ctx.fill();}
 function poly(ctx,pts,shade){ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);ctx.closePath();ctx.fillStyle=shade;ctx.fill();}
 function stick(ctx,x,y,a,length,width,shade){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=palette.outline;ctx.fillRect(-1,-1,length+2,width+2);
  ctx.fillStyle=shade;ctx.fillRect(0,0,length,width);ctx.fillStyle=palette.pale;ctx.fillRect(length-2,0,2,width);ctx.restore();
 }
 function sprite(makeCanvas,w,h,paint){
  const c=makeCanvas(w,h),g=c.getContext('2d');g.translate(Math.floor(w/2),Math.floor(h/2));
  paint(g);return c;
 }
 function beaverArt(g,bend){
  const c={edge:'#2f2923',dark:'#493729',belly:'#624a36',fur:'#79533a',shoulder:'#936e49',light:'#af8960'};
  // The paddle is wide, blunt and nearly bare, not another furred leg.
  poly(g,[[-13,0],[-21,-2+bend],[-32,-9+bend],[-40,-8+bend],[-44,-3+bend],[-42,4+bend],[-35,8+bend],[-27,7+bend],[-19,3+bend],[-12,5]],c.edge);
  poly(g,[[-17,1],[-26,-4+bend],[-35,-7+bend],[-40,-5+bend],[-42,0+bend],[-36,5+bend],[-28,5+bend],[-20,3+bend]],'#5c554b');
  for(let i=0;i<5;i++){
   g.fillStyle=i%2?'#777063':'#47423a';
   g.fillRect(-39+i*3,-4+bend+(i%2),1,7);
   g.fillRect(-39+i*3,-2+bend+(i%2),2,1);
  }
  // Broad hunched shoulders, a low rump and small webbed hind feet.
  poly(g,[[-23,-3],[-19,-10],[-11,-15],[1,-16],[13,-13],[21,-8],[25,1],[21,9],[10,12],[-8,13],[-18,9],[-25,3]],c.edge);
  poly(g,[[-22,-3],[-17,-8],[-7,-12],[4,-13],[16,-9],[22,-3],[19,5],[10,9],[-9,10],[-18,6]],c.belly);
  poly(g,[[-20,-4],[-14,-10],[-6,-13],[3,-14],[12,-11],[17,-6],[12,-2],[3,0],[-8,1],[-16,4]],c.fur);
  poly(g,[[-14,-9],[-8,-12],[0,-13],[8,-11],[10,-8],[1,-7],[-7,-7],[-13,-4]],c.shoulder);
  poly(g,[[-19,6],[-25,9],[-26,12],[-21,13],[-15,10]],c.dark);
  poly(g,[[-18,8],[-22,10],[-23,12],[-19,11],[-16,9]],'#827261');
  poly(g,[[13,-9],[17,-13],[22,-12],[25,-8],[29,-6],[34,-2],[34,4],[29,8],[19,9],[14,5],[12,-1]],c.edge);
  poly(g,[[15,-6],[22,-10],[27,-7],[30,-4],[32,0],[30,5],[22,7],[15,3]],c.shoulder);
  poly(g,[[20,3],[26,1],[31,1],[32,4],[27,7],[21,6]],'#b98f65');
  g.fillStyle='#4a372a';g.fillRect(17,-12,4,4);g.fillStyle=c.light;g.fillRect(18,-11,2,2);
  g.fillStyle=c.edge;g.fillRect(26,-5,2,2);g.fillRect(31,-2,3,2);
  g.fillStyle='#e4c190';g.fillRect(26,-5,1,1);
  g.fillStyle='#d6ab62';g.fillRect(31,3,2,3);
  speckle(g,-15,-8,29,13,c.shoulder,c.dark,12);
 }
 function otterArt(g,bend,lift){
  const c={edge:'#292923',dark:'#403b30',fur:'#635645',light:'#8d775b',throat:'#d7c4a2'};
  // Tapered muscular tail with a wave that continues into the narrow back.
  poly(g,[[-12,-5],[-25,-5],[-36,-2+bend],[-46,3+bend],[-47,5+bend],[-41,6+bend],[-32,4+bend],[-23,4],[-12,6]],c.edge);
  poly(g,[[-14,-3],[-24,-3],[-35,0+bend],[-43,3+bend],[-42,4+bend],[-32,2+bend],[-23,2],[-14,4]],c.dark);
  poly(g,[[-28,1],[-24,-5],[-16,-9],[-6,-9],[7,-8],[18,-4],[23,0],[20,6],[10,9],[-4,10],[-16,8],[-24,6]],c.edge);
  poly(g,[[-25,0],[-20,-4],[-14,-7],[-4,-7],[8,-6],[17,-3],[20,1],[15,6],[7,7],[-5,8],[-16,6],[-23,4]],c.fur);
  poly(g,[[-21,-3],[-14,-6],[-3,-6],[7,-4],[12,-2],[4,-1],[-7,-3],[-16,-1]],c.light);
  poly(g,[[-21,5],[-25,8],[-24,10],[-19,10],[-14,7]],c.dark);
  g.save();g.translate(0,lift?-3:0);
  poly(g,[[10,-1],[15,-7],[21,-9],[26,-8],[30,-6],[35,-2],[37,2],[34,5],[28,7],[18,7],[9,5]],c.edge);
  poly(g,[[12,0],[17,-5],[22,-7],[27,-6],[32,-4],[34,-1],[32,4],[26,6],[17,5],[13,3]],c.light);
  poly(g,[[13,2],[20,2],[26,0],[32,0],[34,2],[31,5],[25,6],[17,5]],c.throat);
  g.fillStyle='#4e4132';g.fillRect(20,-8,4,3);g.fillStyle='#b29b77';g.fillRect(21,-7,2,1);
  g.fillStyle=c.edge;g.fillRect(28,-4,2,2);g.fillRect(34,-1,3,2);
  g.fillStyle='#f0dbad';g.fillRect(28,-4,1,1);g.fillRect(30,2,3,1);g.fillRect(29,4,3,1);
  g.restore();speckle(g,-22,-4,33,10,c.light,c.dark,10);
 }
 function speckle(g,x,y,w,h,light,dark,count){
  for(let i=0;i<count;i++){
   const xx=Math.floor(x+seed(i+128)*w),yy=Math.floor(y+seed(i+256)*h);
   g.fillStyle=i%3===0?light:dark;g.fillRect(xx,yy,1,i%5===0?2:1);
  }
 }
 function heldFish(g,now){
  const dy=Math.round(Math.sin(now*.013)*2);
  poly(g,[[31,0],[36,-3],[44,-2+dy],[50,-6+dy],[49,2+dy],[51,6+dy],[44,3+dy],[37,5],[32,3]],'#30423d');
  poly(g,[[33,0],[38,-2],[44,0+dy],[46,2+dy],[39,4],[34,3]],'#95b8a9');
  poly(g,[[38,2],[43,1+dy],[44,2+dy],[40,4],[35,3]],'#d9d9ad');
  g.fillStyle='#323b34';g.fillRect(34,0,1,1);
 }
 function lodgeArt(g){
  const p=palette;
  ellipse(g,0,10,42,17,'#273c36aa');
  poly(g,[[-40,11],[-35,-3],[-21,-17],[-6,-23],[12,-20],[30,-12],[40,9],[27,19],[-23,19]],p.dark);
  for(let i=0;i<68;i++){
   const x=(seed(i+400)-.5)*68,y=(seed(i+898)-.5)*36;
   if((x/37)**2+((y+2)/20)**2>1)continue;
   stick(g,x-8,y,seed(i+1002)*3.14,12+seed(i+71)*15,2+i%3,[p.mid,p.warm,'#716348',p.gold][i%4]);
  }
  poly(g,[[10,15],[12,8],[18,5],[25,8],[29,15],[23,20],[14,19]],'#2a2722');
  poly(g,[[10,17],[21,15],[29,16],[31,20],[12,22]],'#558685');
 }
 const atlasWidth=360,atlasHeight=116,frameWidth=120,frameHeight=58;
 const otterAtlasPath='./assets/great-lake-otter-directions.png?v=dded234e3977';
 const beaverAtlasPath='./assets/great-lake-beaver-directions.png?v=c7af86f7c49c';
 const atlasPath='./assets/great-lake-swimmers.png?v=170eb19b3ddb';
 function paintFactory(makeCanvas,providedAtlas=null,providedBeaverAtlas=null,providedOtterAtlas=null){
  let lodge,atlas=providedAtlas,beaverAtlas=providedBeaverAtlas,otterAtlas=providedOtterAtlas;
  if(!atlas&&typeof Image==='function'){atlas=new Image();atlas.src=atlasPath;}
  if(!beaverAtlas&&typeof Image==='function'){beaverAtlas=new Image();beaverAtlas.src=beaverAtlasPath;}
  if(!otterAtlas&&typeof Image==='function'){otterAtlas=new Image();otterAtlas.src=otterAtlasPath;}
  const atlasReady=()=>atlas?.complete&&atlas.naturalWidth===atlasWidth&&atlas.naturalHeight===atlasHeight;

  const beaver=[],otter=[];
  const blit=(ctx,art,x,y,scale=1)=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(art,x-art.width*scale/2,y-art.height*scale/2,art.width*scale,art.height*scale);ctx.restore();};
  function signs(ctx,site,stumps){
   lodge??=sprite(makeCanvas,110,64,lodgeArt);
   for(const [i,p] of stumps.entries()){
    ellipse(ctx,p.x,p.y+5,12,5,'#31362d66');
    poly(ctx,[[p.x-8,p.y+5],[p.x-5,p.y-11],[p.x+3,p.y-15],[p.x+8,p.y+3]],'#584332');
    poly(ctx,[[p.x-4,p.y-10],[p.x+3,p.y-15],[p.x+7,p.y-6],[p.x+2,p.y-4]],'#dbb681');
    stick(ctx,p.x-16,p.y+8,.39,15+i*3,3,'#827053');
   }
   blit(ctx,lodge,site.x,site.y,1.14);
  }
  function beaverDirectional(ctx,a,now){
   const {column,row,flip,walking}=beaverFrame(a,now);
   if(!(beaverAtlas?.complete&&beaverAtlas.naturalWidth===312&&beaverAtlas.naturalHeight===376))return false;
   const scale=a.kit?.59:.9;
   ctx.save();ctx.translate(a.x,a.y);ctx.scale(scale,scale);
   if(walking)ellipse(ctx,0,12,25,9,'#29322152');
   else{
    // Two small trailing wakes are drawn separately. Only the water strokes
    // rotate to follow movement; the animal is never rotated in the canvas.
    ctx.save();ctx.rotate(a.heading);ctx.lineWidth=1;ctx.strokeStyle='#bed9bf91';
    for(let i=0;i<2;i++){
     const d=(now*.008+i*10)%21;
     ctx.beginPath();ctx.moveTo(-37-d,-5-d*.29);
     ctx.quadraticCurveTo(-27-d,0,-37-d,5+d*.29);ctx.stroke();
    }
    ctx.restore();
   }
   if(flip)ctx.scale(-1,1);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(beaverAtlas,column*104,row*94,104,94,-52,-47,104,94);
   if(a.twig&&column===1){stick(ctx,36,5,-.40,20,2,'#9b8660');ellipse(ctx,51,-2,4,2,'#68905a');}
   ctx.restore();return true;
  }
  const otterWetFrames=new Map();
  function wetOtterFrame(img,sx,sy,w,h){
   let frames=otterWetFrames.get(img);
   if(!frames)otterWetFrames.set(img,frames=new Map());
   const key=sy*512+sx;
   if(!frames.has(key)){
    const c=makeCanvas(w,h),g=c.getContext('2d');
    g.drawImage(img,sx,sy,w,h,0,0,w,h);
    g.globalCompositeOperation='source-atop';
    g.fillStyle='#326874bc';g.fillRect(0,0,w,h);
    frames.set(key,c);
   }
   return frames.get(key);
  }
  function otterRipple(ctx,x,y,rx,ry,fade,now){
   ctx.save();ctx.translate(x,y);
   ctx.lineWidth=.9;ctx.strokeStyle='rgba(210,233,204,'+fade+')';
   for(let j=0;j<2;j++){
    const d=(now*.008+j*8)%16;
    ctx.beginPath();ctx.ellipse(0,0,rx+d,ry+d*.25,0,.14+j*.26,1.34+j*.3);ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,rx+d,ry+d*.25,0,Math.PI+.25,Math.PI+1.22);ctx.stroke();
   }
   ctx.restore();
  }
  function drawOtter(ctx,a,now){
   const f=otterFrame(a,now);
   const vertical=otterAtlas?.complete&&otterAtlas.naturalWidth===336&&otterAtlas.naturalHeight===368;
   const detail=atlasReady();
   const frame=[0,1,2,1][Math.floor(now/155)%4];
   let img,sx=0,sy=0,w,h,fallback=false;
   if(f.side&&!f.walking&&detail){
    img=atlas;sx=f.pose*frameWidth;sy=frameHeight;w=frameWidth;h=frameHeight;
   }else if(vertical){
    // Columns down/right/up. First rows are swim/catch; last rows are footfalls.
    img=otterAtlas;w=112;h=92;sx=f.column*w;sy=(f.walking?2+f.pose:f.holding?1:0)*h;
   }else if(detail){
    img=atlas;sx=f.pose*frameWidth;sy=frameHeight;w=frameWidth;h=frameHeight;
   }else{
    img=otter[f.holding?3:frame]??=sprite(makeCanvas,108,34,g=>otterArt(g,f.holding?0:(frame-1)*3,f.holding));
    w=img.width;h=img.height;fallback=true;
   }
   const sidePose=f.side||img!==otterAtlas;
   ctx.save();ctx.translate(a.x,a.y);ctx.scale(.86,.86);
   ctx.imageSmoothingEnabled=false;
   if(f.walking)ellipse(ctx,0,11,25,7,'#29322150');
   if(f.flip)ctx.scale(-1,1);
   const body=lift=>ctx.drawImage(img,sx,sy,w,h,-w/2,-h/2+lift,w,h);
   if(f.walking){body(0);ctx.restore();return;}
   const depth=clamp(a.waterDepth??(a.mode==='dive'?1:f.holding?0:.16),0,1);
   const air=clamp((.81-depth)/.65,0,1),lift=(f.holding?-3:2)+Math.round(6*depth+Math.sin(now*.008));
   const front=f.direction==='down',bowY=(sidePose?0:front?21:-21)+lift;
   // Draw the entire silhouette through the water first. Its tone matches the
   // lake, with less contrast at depth. Keep this cached, not a per-frame filter.
   ctx.save();
   ctx.globalAlpha*=mix(.53,.22,depth);
   ctx.drawImage(wetOtterFrame(img,sx,sy,w,h),-w/2,-h/2+lift);
   ctx.restore();
   if(air>0){
    // A directional waterline leaves only the back and muzzle above the surface.
    // In the fish pose the snout lifts a little more, but the tail remains wet.
    ctx.save();ctx.globalAlpha*=air;ctx.beginPath();
    if(sidePose){
     ctx.moveTo(-37,lift-5);ctx.lineTo(-24,lift-16);ctx.lineTo(56,lift-25);
     ctx.lineTo(56,lift+(f.holding?10:1));ctx.quadraticCurveTo(19,lift+4,-12,lift-1);
     ctx.quadraticCurveTo(-29,lift-1,-37,lift-5);ctx.closePath();
    }else if(front){
     ctx.ellipse(0,lift+21,19,f.holding?28:20,0,0,Math.PI*2);
    }else{
     ctx.ellipse(0,lift-21,19,f.holding?28:23,0,0,Math.PI*2);
    }
    ctx.clip();body(lift);if(fallback&&f.holding)heldFish(ctx,now);ctx.restore();
    otterRipple(ctx,sidePose?13:0,bowY,sidePose?32:14,sidePose?5:7,.27*air,now);
   }
   if(depth>.32){
    // Bubbles mark a submerged swim without giving it a surface wake.
    ctx.save();ctx.globalAlpha*=clamp((depth-.32)*.7,.03,.43);
    for(let i=0;i<3;i++){
     const p=(now*.002+i*.32)%1;
     ctx.strokeStyle='#b3d8cf';ctx.lineWidth=.85;ctx.beginPath();
     ctx.ellipse((sidePose?-16:0)+Math.sin(i*2.5+p)*7,bowY-15*p,1.3+1.5*p,.9+p*.7,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
   }
   ctx.restore();
  }
  function swimming(ctx,a,type,now){
   if(type==='otter'){drawOtter(ctx,a,now);return;}

   if(type==='beaver'&&beaverDirectional(ctx,a,now))return;

   // Loading fallback for the beaver atlas is still upright.
   const detail=atlasReady(),scale=(a.kit&&!detail ? .65 : 1)*.89;
   const frame=[0,1,2,1][(Math.floor(now/210)+(a.kit?2:0))%4];
   ctx.save();ctx.translate(a.x,a.y);ctx.scale(Math.cos(a.heading)<0?-scale:scale,scale);
   if(detail){
    ctx.imageSmoothingEnabled=false;
    const pose=a.kit?2:Math.floor(now/330)%2;
    ctx.drawImage(atlas,pose*frameWidth,0,frameWidth,frameHeight,-frameWidth/2,-frameHeight/2,frameWidth,frameHeight);
   }else blit(ctx,beaver[frame]??=sprite(makeCanvas,100,36,g=>beaverArt(g,(frame-1)*2)),0,-1);
   if(a.twig){stick(ctx,29,4,-.53,23,2,'#9b8660');ellipse(ctx,46,-6,6,3,'#68905a');}
   ctx.restore();
  }
  return {signs,swimming};
 }
 return {riverPoint,beavers,beaverFacing,beaverFrame,otterFrame,createOtter,paintFactory,fishLimits,totalFish,saveFishSchools,cleanFishSchools,ospreyPrey,takeOspreyFish,takeRodFish};
});
