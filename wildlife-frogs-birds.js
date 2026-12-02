/* Frog and bird behaviour. */
window.HaigenUpdateFrogs=function({updateFrogLifecycle,frogs,state,lilyBeds,lakeReedBeds,time,seeded,caveTrolls,dist,frogHabitat,pond,frogReturnPoint}){
updateFrogLifecycle();
 for(const f of frogs){
  if(state.carriedFrogId===f.id)continue;
  if(!f.habitat)f.habitat=Math.hypot(f.homeX-2100,f.homeY-2420)<330?'marsh':'pond';
  if(!f.sex)f.sex=f.id%2===0?'male':'female';
  f.colour=f.sex==='male'?'#63a64b':'#a18a54';
  if(f.habitat==='pond'&&!f.lakeZoneReady){
   const paired=Math.floor(f.id/2);
   f.lilyBed=lilyBeds[Math.floor((paired+.4)*lilyBeds.length/8)%lilyBeds.length];
   const p=f.lilyBed?.pads[f.id%2]||lakeReedBeds[f.id%lakeReedBeds.length];
   f.homeX=p.x;f.homeY=p.y;f.x=p.x;f.y=p.y;f.fromX=p.x;f.fromY=p.y;f.toX=p.x;f.toY=p.y;
   f.hopUntil=0;f.lakeZoneReady=true;
  }
  // No home-radius tether: pond frogs are free to explore the whole shoreline.
  if(f.habitat==='pond'&&!f.hopUntil&&time>(f.nextFlyAt||0)){
   f.eatingUntil=time+440;f.nextFlyAt=time+6500+seeded(f.id+Math.floor(time/8000))*8500;
  }
  if(f.hopUntil&&time>=f.hopUntil){f.x=f.toX;f.y=f.toY;f.hopUntil=0;f.landedAt=time}
  // Increased rainy activity, leaving sacred frog rendering and movement style intact.
  const wet=state.weather&&state.weather.rain>.3;
  if(wet&&!f.lilyBed&&!f.hopUntil&&f.hopAt>time+900)f.hopAt=time+500+seeded(f.phase+Math.floor(time/1700))*650;
  const threat=caveTrolls.filter(t=>t.room==='woods'&&dist(t,f)<115).sort((a,b)=>dist(a,f)-dist(b,f))[0];
  if(threat&&!f.hopUntil&&time>(f.nextTrollReaction||0)){f.nextTrollReaction=time+350+Math.random()*950;if(Math.random()<.82)f.hopAt=time;}
  if(f.hopUntil||time<f.hopAt)continue;
  // Lily pads are optional resting places, never a permanent movement cage.
  if(!threat&&f.habitat==='pond'&&Math.random()<.38){
   const nearby=lilyBeds.flatMap(b=>b.pads).filter(p=>Math.hypot(p.x-f.x,p.y-f.y)<100);
   if(nearby.length){
    const p=nearby[Math.floor(Math.random()*nearby.length)];
    if(frogHabitat(f,p.x,p.y)){f.fromX=f.x;f.fromY=f.y;f.toX=p.x;f.toY=p.y;
     f.hopDuration=500;f.hopUntil=time+500;f.scaredHop=false;
     f.hopAt=time+1400+Math.random()*4000;continue;}
   }
  }
  const danger=threat||state,scared=!!threat||dist(f,state)<125;
  let a=scared?Math.atan2(f.y-danger.y,f.x-danger.x)+(Math.random()-.5)*.8:Math.sin(f.phase+time*.0002)*Math.PI*2;
  const distance=scared?55+Math.random()*40:24+seeded(Math.floor(time/2000)+f.phase)*54;
  let nx=f.x+Math.cos(a)*distance,ny=f.y+Math.sin(a)*distance;
  // On danger, escape toward water if a direct hop would leave the habitat.
  if(!frogHabitat(f,nx,ny)&&scared){
   const cx=f.habitat==='marsh'?2100:pond.x,cy=f.habitat==='marsh'?2420:pond.y;
   a=Math.atan2(cy-f.y,cx-f.x);nx=f.x+Math.cos(a)*distance;ny=f.y+Math.sin(a)*distance;
  }
  // Change direction at the water's edge rather than hopping in place forever.
 if(!frogHabitat(f,nx,ny)&&f.habitat==='pond'){
  const angle=Math.atan2(pond.y-f.y,pond.x-f.x)+(Math.random()-.5)*1.9;
  nx=f.x+Math.cos(angle)*distance;ny=f.y+Math.sin(angle)*distance;
 }
 const target=frogReturnPoint(f,nx,ny);
  if(frogHabitat(f,target.x,target.y)){
   f.fromX=f.x;f.fromY=f.y;f.toX=target.x;f.toY=target.y;
   f.hopDuration=scared?340:450;f.scaredHop=scared;f.hopUntil=time+f.hopDuration;
  }
  f.hopAt=time+(scared?500:wet?850+seeded(f.phase+Math.floor(time/1900))*1150:2600+seeded(f.phase+Math.floor(time/3000))*3600);
 }

};
window.HaigenUpdateBirds=function(dt,{birds,state,worldZoom,cam,W,H,companions,birdUpdateDebt,time,seeded,rbWoodland,woodlandDeer,birdFlockPlans,chooseBirdLanding,WORLD_MIN,WORLD,birdLandingSuitable,woodlandDailyPhase}){
const flockMembers=new Map();for(const bird of birds){if(!flockMembers.has(bird.flock))flockMembers.set(bird.flock,[]);flockMembers.get(bird.flock).push(bird);}
const z=worldZoom();
for(const b of birds){
  const nearPlayer=Math.abs(b.x-state.x)<1200&&Math.abs(b.y-state.y)<1200;
  const nearCamera=Math.abs(b.x-cam.x)<W/(2*z)+400&&Math.abs(b.y-cam.y)<H/(2*z)+400;
  const nearCompanion=companions.some(c=>Math.abs(b.x-c.x)<250&&Math.abs(b.y-c.y)<250);
  const elapsed=Math.min(200,(birdUpdateDebt.get(b)||0)+dt);
  if(b.birdReady&&!nearPlayer&&!nearCamera&&!nearCompanion&&elapsed<100){birdUpdateDebt.set(b,elapsed);continue}
  birdUpdateDebt.set(b,0);
  const step=Math.min(elapsed,nearPlayer||nearCamera||nearCompanion?50:150)/1000;
  if(!b.birdReady){
   b.birdReady=true;b.groundedUntil=time+400+seeded(b.phase)*1800;
   b.flightUntil=0;b.air=0;b.targetX=b.x;b.targetY=b.y;
  }
  const safeGround=b.air<.08?birdLandingSuitable(b.x,b.y):false;
  if(b.air<.08&&!safeGround){b.air=.30;b.groundedUntil=time;b.pecking=false;b.wormUntil=0;}
  // Job 20: woodland birds notice Haigen or Skolli, with individual alert radii.
  const woodlandBird=rbWoodland(b.x,b.y);
  const skolli=woodlandBird?companions[1]:null;
  const skolliNear=skolli&&Math.hypot(b.x-skolli.x,b.y-skolli.y)<105+seeded(b.phase+31)*35;
  // Job 28: birds take a short flight when an already-startled deer comes close.
  const deerNear=woodlandBird&&woodlandDeer.some(d=>time<d.scaredUntil&&Math.hypot(b.x-d.x,b.y-d.y)<110);
  const nearby=Math.hypot(b.x-state.x,b.y-state.y)<(woodlandBird?105+seeded(b.phase+17)*45:155)||!!skolliNear||!!deerNear;
  let plan=birdFlockPlans.get(b.flock);
  if(!plan||time>plan.until){
   const leader=flockMembers.get(b.flock)[0]||b;
   const target=chooseBirdLanding(b.flock,leader.x,leader.y);
   plan=target?{...target,until:time+22000+seeded(b.flock+Math.floor(time/18000))*14000}:{x:leader.x,y:leader.y,until:time+1200,searching:true};
   birdFlockPlans.set(b.flock,plan);
  }
  const isFlying=b.air>.03||time>b.groundedUntil||nearby;
  if(isFlying){
   if(b.air<.03){b.targetX=plan.x;b.targetY=plan.y;b.flightUntil=time+24000;
    if(woodlandBird)b.takeoffAt=time;}
   // Climb only while travelling; allow a complete descent at the destination.
   if(Math.hypot(plan.x-b.x,plan.y-b.y)>55||nearby||plan.searching)b.air=Math.min(1,b.air+step*1.7);
   const flock=flockMembers.get(b.flock),mates=flock;
   const index=flock.indexOf(b);
   const row=Math.floor(index/2),side=index%2===0?-1:1;
   if(b.landingPlan!==plan){
    const tx=plan.x+side*(row+1)*28,ty=plan.y+row*28;
    b.landingPlan=plan;
    b.landingTarget=birdLandingSuitable(tx,ty)?{x:tx,y:ty}:plan;
   }
   const landing=b.landingTarget;
   let dx=landing.x-b.x,dy=landing.y-b.y;
   for(const m of mates){
    const ox=b.x-m.x,oy=b.y-m.y,d=Math.hypot(ox,oy);
    if(d>0&&d<27){dx+=ox/d*(27-d)*3;dy+=oy/d*(27-d)*3}
   }
   if(nearby){
    const threat=skolliNear&&Math.hypot(b.x-skolli.x,b.y-skolli.y)<Math.hypot(b.x-state.x,b.y-state.y)?skolli:state;
    dx+=(b.x-threat.x)*1.2;dy+=(b.y-threat.y)*1.2;
   }
   const distance=Math.hypot(dx,dy),speed=Math.min(145,Math.max(20,distance*1.1));
   const desiredX=distance>1?dx/distance*speed:0,desiredY=distance>1?dy/distance*speed:0;
   b.vx+=(desiredX-b.vx)*Math.min(1,step*2.4);
   b.vy+=(desiredY-b.vy)*Math.min(1,step*2.4);
   b.x=Math.max(WORLD_MIN+35,Math.min(WORLD-35,b.x+b.vx*step));
   b.y=Math.max(WORLD_MIN+35,Math.min(WORLD-35,b.y+b.vy*step));
   b.heading=Math.atan2(b.vy,b.vx);
   if(!plan.searching&&distance<65&&!nearby&&birdLandingSuitable(b.x,b.y)){
    b.air=Math.max(0,b.air-step*2.5);
    if(b.air<.04){b.air=0;b.groundedUntil=time+3500+seeded(b.phase+Math.floor(time/1000))*5500;b.vx=0;b.vy=0;
     if(woodlandBird)b.settleUntil=time+800+seeded(b.phase+29)*1100;}
   }
  }else{
   b.air=0;b.vx=0;b.vy=0;
   // Slow ground foraging, not a walking migration.
   if(safeGround){
    // Job 11: individual woodland ground-bird pauses and peck rhythms.
    const woodlandIdle=rbWoodland(b.x,b.y);
    const peck=Math.sin(time*(woodlandIdle?.0045+seeded(b.phase+11)*.003:.007)+b.phase);
    b.pecking=peck>(woodlandIdle?(woodlandDailyPhase()===0?.12:.25)+seeded(b.phase+19)*.35:.42);
    // Job 29: newly landed woodland birds settle before resuming pecking.
    if(woodlandIdle&&time<(b.settleUntil||0)){b.pecking=false;b.wormUntil=0;continue}
    if(b.pecking&&time>(b.nextWormAt||0)){
     b.wormUntil=time+600;b.nextWormAt=time+4500+seeded(b.phase+Math.floor(time/4000))*6500;
    }
    // Job 30: occasional woodland curiosity pauses pecking when calm deer pass nearby.
    if(woodlandIdle&&!nearby&&woodlandDeer.some(d=>time>d.scaredUntil&&Math.hypot(b.x-d.x,b.y-d.y)<125)&&
       seeded(b.phase+Math.floor(time/15000)+30)>.91){b.pecking=false;b.wormUntil=0}
    // Job 31: infrequent still moments acknowledging nearby grounded flockmates.
    if(woodlandIdle&&!nearby&&birds.some(other=>other!==b&&other.flock===b.flock&&other.air<.03&&Math.hypot(b.x-other.x,b.y-other.y)<65)&&
       seeded(b.phase+Math.floor(time/17000)+31)>.94){b.pecking=false;b.wormUntil=0}
    // Job 32: flockmates occasionally share a short grounded pause without changing flight plans.
    if(woodlandIdle&&!nearby&&birds.some(other=>other!==b&&other.flock===b.flock&&other.air<.03&&Math.hypot(b.x-other.x,b.y-other.y)<75)&&
       seeded(b.flock+Math.floor(time/19000)+32)>.95){b.pecking=false;b.wormUntil=0;continue}
    // Job 33: a nearby flockmate's recent takeoff sometimes interrupts pecking, not flight.
    if(woodlandIdle&&!nearby&&birds.some(other=>other!==b&&other.flock===b.flock&&other.air>.03&&time-(other.takeoffAt||-10000)<900&&Math.hypot(b.x-other.x,b.y-other.y)<95)&&
       seeded(b.phase+Math.floor(time/14000)+33)>.7){b.pecking=false;b.wormUntil=0}
    // Woodland birds occasionally rest in place using existing idle atlas frames.
    const daily=woodlandDailyPhase();
    const resting=woodlandIdle&&!nearby&&Math.sin(time*.00032+b.phase)>(daily===1?.65:daily===3?.45:daily===0?.94:.84);
    if(resting){b.pecking=false;b.wormUntil=0}
    else{
     const nx=b.x+Math.sin(time*.001+b.phase)*step*2,ny=b.y+Math.cos(time*.0011+b.phase)*step*2;
     if(birdLandingSuitable(nx,ny)){b.x=nx;b.y=ny;}else b.groundedUntil=time-1;
    }
   }else b.groundedUntil=time;
  }
 }

};
