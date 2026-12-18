/* Woodland deer behaviour; live dependencies supplied each update. */
// Check the whole chord, not just its endpoints: both may be clear while
// the straight line between them cuts through the camp.
function deerCrossesCamp(from,to,center,radius){
 const dx=to.x-from.x,dy=to.y-from.y,length=dx*dx+dy*dy;
 if(!length)return false;
 const t=Math.max(0,Math.min(1,((center.x-from.x)*dx+(center.y-from.y)*dy)/length));
 return Math.hypot(from.x+t*dx-center.x,from.y+t*dy-center.y)<radius;
}

function deerCampDetour(from,to,center,radius,woodland,blocked){
 const size=24,ring=radius+100,points=[from,to];
 for(let i=0;i<size;i++){
  const angle=i*2*Math.PI/size;
  points.push({x:center.x+Math.cos(angle)*ring,y:center.y+Math.sin(angle)*ring});
 }
 const usable=points.map(p=>woodland(p.x,p.y)&&!blocked(p.x,p.y));
 const costs=points.map(()=>Infinity), prev=points.map(()=>-1),done=new Set();
 costs[0]=0;
 const clear=(a,b,d)=>{
  if(deerCrossesCamp(a,b,center,radius))return false;
  const steps=Math.ceil(d/24);
  for(let i=1;i<steps;i++){
   const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps;
   if(!woodland(x,y)||blocked(x,y))return false;
  }
  return true;
 };
 for(let i=0;i<points.length;i++){
  let u=-1;
  for(let j=0;j<points.length;j++)if(!done.has(j)&&Number.isFinite(costs[j])&&(u<0||costs[j]<costs[u]))u=j;
  if(u<0)break;
  if(u===1){
   const route=[];
   for(let j=prev[1];j>1;j=prev[j])route.unshift(points[j]);
   return route;
  }
  done.add(u);
  const next=u===0?points.map((_,j)=>j).slice(2):[1,2+(u-2+size-1)%size,2+(u-2+1)%size];
  for(const v of next){
   if(done.has(v)||!usable[v])continue;
   const a=points[u],b=points[v],d=Math.hypot(a.x-b.x,a.y-b.y),price=costs[u]+d;
   if(price<costs[v]&&clear(a,b,d)){costs[v]=price;prev[v]=u;}
  }
 }
 return [];
}

// When a direct retreat hits a lake or a solid object, try a short, dry
// chord along the bank. A validated prefix is useful even if the far end is
// blocked. Score useful separation without preferring a turn through danger.
function deerDryRetreat(a,threat,heading,range,woodland,blocked,campStep,campRadius,clamp){
 const startGap=Math.hypot(a.x-threat.x,a.y-threat.y),samples=Math.ceil(range/10);
 let best=null,bestScore=-Infinity;
 for(const turn of [0,.42,-.42,.79,-.79,1.14,-1.14,1.48,-1.48,1.80,-1.80]){
  const angle=heading+turn;
  const dx=clamp(a.x+Math.cos(angle)*range,100,3400)-a.x;
  const dy=clamp(a.y+Math.sin(angle)*range,100,3000)-a.y;
  let end=null;
  for(let k=1;k<=samples;k++){
   const x=a.x+dx*k/samples,y=a.y+dy*k/samples,gap=Math.hypot(x-threat.x,y-threat.y);
   if(!woodland(x,y)||blocked(x,y)||!campStep(a,x,y,campRadius)||gap<startGap-5)break;
   if(Math.hypot(x-a.x,y-a.y)>=22&&gap>startGap+4)end={x,y,gap};
  }
  if(!end)continue;
  const score=end.gap-startGap+Math.hypot(end.x-a.x,end.y-a.y)*.08-Math.abs(turn)*6;
  if(score>bestScore){best=end;bestScore=score;}
  // The full straight path away is already the safest option.
  if(turn===0&&Math.hypot(end.x-a.x,end.y-a.y)>=range-2)return end;
 }
 return best;
}

window.HaigenUpdateWoodlandDeer=function(frameDt,{woodlandDailyPhase,companions,woodlandDeer,wildlifeBudget,time,blockedBySolid,dryGround=()=>true,rbWoodland,deerThreat,dist,clamp,seeded,campDistance,campProtectionRadius,cottage,deerEscape,birds,wildlifeCampStep,resolveSolidMovement}){
const daily=woodlandDailyPhase(),skolli=companions[1];
 for(const a of woodlandDeer){
  const dt=wildlifeBudget(a,frameDt,!a.placed||time<a.scaredUntil||time<a.alertUntil);
  if(!dt)continue;
  const step=dt/1000;
  // Find a dry bank once; an old position or a changed shoreline can
  // also leave an already placed animal stranded. Never draw a failed spawn.
  if(!a.placed||!dryGround(a.x,a.y)){
   if(time<(a.placementRetryAt||0))continue;
   const placeable=(x,y)=>rbWoodland(x,y)&&!blockedBySolid(x,y)&&campDistance(x,y)>=campProtectionRadius+100;
   if(!placeable(a.x,a.y)){
    const origin=a.placed?a:{x:a.homeX,y:a.homeY};
    let bank=null;
    for(const radius of [24,45,72,105,150,210,290,390,540]){
     for(let j=0;j<16;j++){
      const angle=j*Math.PI/8+a.phase,x=origin.x+Math.cos(angle)*radius,y=origin.y+Math.sin(angle)*radius;
      if(placeable(x,y)){bank={x,y};break}
     }
     if(bank)break;
    }
    if(!bank){a.placed=false;a.placementRetryAt=time+1000;continue}
    a.x=a.targetX=bank.x;a.y=a.targetY=bank.y;
    if(!placeable(a.homeX,a.homeY)){a.homeX=bank.x;a.homeY=bank.y}
    a.campRoute=null;a.retreat=null;a.walking=false;
   }
   a.placed=true;
  }
  const human=deerThreat(a),hd=dist(a,human),sd=skolli?dist(a,skolli):Infinity;
  const threat=sd<hd?skolli:human,d=Math.min(hd,sd);
  if(time>=a.scaredUntil)a.retreat=null;
  if(d<180&&time>=a.scaredUntil){
   a.retreat={retryAt:0,range:240};
   a.scaredUntil=time+2600;a.pause=0;
  }else if(d<230&&time>a.scaredUntil&&time>a.alertUntil){
   a.alertUntil=time+1000+seeded(a.phase+Math.floor(time/2000))*900;
   a.pause=Math.max(a.pause,a.alertUntil-time);
   a.face=threat.x<a.x?-1:1;
  }
  // Job 24: nearby deer share warnings, but retain their own retreat vectors and timing.
  const neighbour=woodlandDeer.find(b=>b!==a&&Math.hypot(a.x-b.x,a.y-b.y)<270);
  if(neighbour&&time<neighbour.scaredUntil&&time>a.scaredUntil){
   const awayX=a.x-neighbour.x,awayY=a.y-neighbour.y;
   const threatX=threat.x,threatY=threat.y;
   const angle=Math.atan2(a.y-threatY+awayY*.3,a.x-threatX+awayX*.3)+Math.sin(a.phase)*.22;
   a.retreat={retryAt:0,range:125,heading:angle};
   a.scaredUntil=time+1900+seeded(a.phase)*500;a.pause=0;
  }else if(neighbour&&time<neighbour.alertUntil&&time>a.alertUntil&&time>a.scaredUntil){
   a.alertUntil=time+650+seeded(a.phase+7)*450;
   a.pause=Math.max(a.pause,a.alertUntil-time);
  }
  const campRadius=campProtectionRadius+100;
  const retreat=time<a.scaredUntil&&a.retreat;
  if(retreat&&campDistance(a.x,a.y)>=campRadius){
   if(time>=retreat.retryAt&&(!retreat.ready||Math.hypot(a.targetX-a.x,a.targetY-a.y)<5)){
    const heading=retreat.heading??Math.atan2(a.y-threat.y,a.x-threat.x);
    const aim=deerDryRetreat(a,threat,heading,retreat.range,rbWoodland,blockedBySolid,wildlifeCampStep,campRadius,clamp);
    retreat.retryAt=time+340;retreat.ready=!!aim;a.pause=0;a.campRoute=null;
    if(aim){a.targetX=aim.x;a.targetY=aim.y;}
   }
   if(!retreat.ready){a.walking=false;continue;}
  }
  // Original spawn/home positions remain fixed. During long, infrequent windows
  // each pair can walk toward a shared woodland clearing, then head home.
  const index=woodlandDeer.indexOf(a),mate=woodlandDeer[index%2===0?index+1:index-1];
  const cycle=(time+Math.floor(index/2)*135000)%540000;
  const gathering=cycle>=12000&&cycle<315000&&time>a.scaredUntil&&time>a.alertUntil;
  const meetingX=(a.homeX+(mate?.homeX??a.homeX))*.5,meetingY=(a.homeY+(mate?.homeY??a.homeY))*.5;
  if(gathering&&(!a.groupGathering||Math.hypot(a.targetX-a.x,a.targetY-a.y)<8)){
   const phase=a.phase+Math.floor(time/11000)*2.4;
   const radius=28+seeded(92280+phase)*42;
   const tx=meetingX+Math.cos(phase)*radius,ty=meetingY+Math.sin(phase)*radius;
   if(rbWoodland(tx,ty)&&!blockedBySolid(tx,ty)&&campDistance(tx,ty)>=campProtectionRadius+100){
    a.targetX=tx;a.targetY=ty;a.pause=Math.min(a.pause,500);
   }
  }else if(!gathering&&a.groupGathering&&time>a.scaredUntil&&time>a.alertUntil){
   a.targetX=a.homeX;a.targetY=a.homeY;a.pause=0;
  }
  a.groupGathering=gathering;
  if(campDistance(a.x,a.y)<campProtectionRadius+100||campDistance(a.targetX,a.targetY)<campProtectionRadius+100){const p=deerEscape(a,campProtectionRadius+100);a.retreat=null;a.targetX=p.x;a.targetY=p.y;a.pause=0;a.scaredUntil=time+1200;a.alertUntil=0;}
  // Job 29: briefly stand still after alarm before normal grazing resumes.
  if(time<a.scaredUntil||time<a.alertUntil)a.settleUntil=Math.max(a.settleUntil||0,Math.max(a.scaredUntil,a.alertUntil)+650+seeded(a.phase+29)*650);
  if(time>=a.scaredUntil&&time>=a.alertUntil&&time<(a.settleUntil||0)&&d>230){a.walking=false;a.pause=Math.max(a.pause,200);continue}
  // Job 30: rare distant curiosity uses the existing alert pose without changing deer paths.
  if(d>270&&time>a.scaredUntil&&time>a.alertUntil&&time>=(a.curiosityNextAt||0)){
   a.curiosityNextAt=time+18000+seeded(a.phase+30)*17000;
   const bird=birds.find(b=>b.air>.2&&Math.hypot(a.x-b.x,a.y-b.y)<170);
   if(bird&&seeded(a.phase+Math.floor(time/17000))>.65){a.alertUntil=time+850;a.face=bird.x<a.x?-1:1;a.pause=Math.max(a.pause,850)}
  }
  // Job 31: a calm nearby deer occasionally earns a brief glance, never a path change.
  if(d>260&&time>a.scaredUntil&&time>a.alertUntil&&time>=(a.socialNextAt||0)){
   a.socialNextAt=time+22000+seeded(a.phase+31)*16000;
   const peer=woodlandDeer.find(b=>b!==a&&time>b.scaredUntil&&Math.hypot(a.x-b.x,a.y-b.y)<145);
   if(peer&&seeded(a.phase+Math.floor(time/22000)+31)>.65){a.face=peer.x<a.x?-1:1;a.alertUntil=time+700;a.pause=Math.max(a.pause,700)}
  }
  // Job 32: paired deer sometimes share a quiet grazing pause without changing routes.
  if(d>260&&mate&&Math.hypot(a.x-mate.x,a.y-mate.y)<105&&time>a.scaredUntil&&time>a.alertUntil&&
     time>mate.scaredUntil&&time>mate.alertUntil&&a.pause>0&&time>=(a.groupPauseNextAt||0)){
   a.groupPauseNextAt=time+19000+seeded(a.phase+32)*15000;
   if(seeded(a.phase+Math.floor(time/19000)+32)>.72)a.pause=Math.max(a.pause,1100+seeded(a.phase+32)*1000);
  }
  // Job 33: a passing, walking deer sometimes draws a brief head-up alert.
  if(d>260&&time>a.scaredUntil&&time>a.alertUntil&&time>=(a.movementNoticeNextAt||0)){
   a.movementNoticeNextAt=time+16000+seeded(a.phase+33)*14000;
   const passer=woodlandDeer.find(b=>b!==a&&b.walking&&time>b.scaredUntil&&Math.hypot(a.x-b.x,a.y-b.y)<115);
   if(passer&&seeded(a.phase+Math.floor(time/16000)+33)>.7){a.face=passer.x<a.x?-1:1;a.alertUntil=time+650;a.pause=Math.max(a.pause,650)}
  }
  // Job 25: rare quiet rests use the existing stationary forage pose.
  const quiet=d>250&&time>a.scaredUntil&&time>a.alertUntil;
  if(!quiet)a.restUntil=0;
  else if(a.restUntil&&time>=a.restUntil)a.restUntil=0;
  else if(!a.restUntil&&a.pause>0&&seeded(a.phase+Math.floor(time/17000))>(daily===1?.78:daily===3?.84:.91))a.restUntil=time+4500+seeded(a.phase+17)*4200;
  if(quiet&&time<(a.restUntil||0)){a.walking=false;a.pause=Math.max(a.pause,250);continue}
  if(a.pause>0){a.pause=Math.max(0,a.pause-dt);a.walking=false;continue}
  const target={x:a.targetX,y:a.targetY};
  if(a.campRoute&&(a.campRoute.x!==target.x||a.campRoute.y!==target.y))a.campRoute=null;
  if(!a.campRoute&&campDistance(a.x,a.y)>=campRadius&&deerCrossesCamp(a,target,cottage,campRadius)){
   const via=deerCampDetour(a,target,cottage,campRadius,rbWoodland,blockedBySolid);
   if(via.length)a.campRoute={...target,via};
   else{
    const escape=deerEscape(a,campRadius);
    a.targetX=escape.x;a.targetY=escape.y;a.pause=300;a.walking=false;continue;
   }
  }
  const via=a.campRoute?.via;
  if(via?.length&&Math.hypot(via[0].x-a.x,via[0].y-a.y)<5)via.shift();
  if(via&&!via.length)a.campRoute=null;
  const next=via?.[0]??target;
  const dx=next.x-a.x,dy=next.y-a.y,distToTarget=Math.hypot(dx,dy);
  if(distToTarget<5){
   if(retreat){retreat.ready=false;a.walking=false;continue;}
   const phase=a.phase+Math.floor(time/3500)*2.4,range=55+seeded(92230+phase)*85;
   // If two deer naturally meet, sometimes graze nearby without locking movement.
   const partner=woodlandDeer.find(b=>b!==a&&Math.hypot(a.x-b.x,a.y-b.y)<185&&time>b.scaredUntil);
   const pair=partner&&seeded(a.phase+Math.floor(time/11000))>(daily===2?.32:.48);
   const centreX=pair?(a.x+partner.x)*.5:a.groupGathering?meetingX:a.homeX;
   const centreY=pair?(a.y+partner.y)*.5:a.groupGathering?meetingY:a.homeY;
   a.targetX=clamp(centreX+Math.cos(phase)*range,100,3400);
   a.targetY=clamp(centreY+Math.sin(phase)*range,100,3000);
   a.pause=1400+seeded(92240+phase)*3100;a.walking=false;continue;
  }
  const move=Math.min(distToTarget,(time<a.scaredUntil?52:a.groupGathering?20:15)*step);
  const nx=a.x+dx/distToTarget*move,ny=a.y+dy/distToTarget*move;
  if(!wildlifeCampStep(a,nx,ny,campRadius)){a.campRoute=null;const p=deerEscape(a,campRadius);a.targetX=p.x;a.targetY=p.y;a.pause=0;a.walking=false;continue;}
  if(!rbWoodland(nx,ny)||blockedBySolid(nx,ny)){
   // Use the game's collision slide, but never slide outside the woodland.
   const slide=resolveSolidMovement(a.x,a.y,nx,ny);
   if(!wildlifeCampStep(a,slide.x,slide.y,campProtectionRadius+100)||!rbWoodland(slide.x,slide.y)||blockedBySolid(slide.x,slide.y)||(slide.x===a.x&&slide.y===a.y)){
    a.campRoute=null;
    if(retreat){retreat.ready=false;a.walking=false;continue;}
    const turn=a.phase+Math.floor(time/1700)*2.399;
    a.targetX=clamp(a.x+Math.cos(turn)*75,100,3400);
    a.targetY=clamp(a.y+Math.sin(turn)*75,100,3000);
    a.pause=450;a.walking=false;continue;
   }
   a.x=slide.x;a.y=slide.y;
  }else{a.x=nx;a.y=ny}
  const moved=Math.hypot(a.x-(nx-dx/distToTarget*move),a.y-(ny-dy/distToTarget*move));
  a.face=dx>=0?1:-1;a.gait+=moved*.18;a.walking=moved>.06;
 }

};
