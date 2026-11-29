/* Frog breeding and population lifecycle. */
window.HaigenUpdateFrogLifecycle=function({state,frogs,nearestLakeReeds,time,seeded}){
if(!Array.isArray(state.frogLifecycle))state.frogLifecycle=[];
 const now=Date.now();
 for(const c of state.frogLifecycle){
  if(now-c.born<180000||c.spawned)continue;
  c.hatched=true;
  if(frogs.length>=38)continue;
  const p=nearestLakeReeds(c.x,c.y);
  for(let k=0;k<2&&frogs.length<38;k++){
   const id=1000+c.id*2+k,sex=k===0?'male':'female';
   if(frogs.some(f=>f.id===id))continue;
   frogs.push({id,x:p.x,y:p.y,homeX:p.x,homeY:p.y,phase:id*.73,hopAt:time+1000+k*900,
    hopUntil:0,fromX:p.x,fromY:p.y,toX:p.x,toY:p.y,habitat:'pond',
    lakeZoneReady:true,sex,colour:sex==='male'?'#63a64b':'#a18a54'});
  }
  if([0,1].every(k=>frogs.some(f=>f.id===1000+c.id*2+k)))c.spawned=true;
 }
 // Limit old records and prevent unbounded populations.
 state.frogLifecycle=state.frogLifecycle.filter(c=>now-c.born<86400000).slice(-24);
 if(now<(state.nextFrogMateAt||0)||frogs.length>=38)return;
 const adults=frogs.filter(f=>f.habitat==='pond'&&f.lakeZoneReady&&!f.hopUntil);
 const female=adults.find(f=>f.sex==='female'&&adults.some(m=>m.sex==='male'&&Math.hypot(m.x-f.x,m.y-f.y)<280));
 if(!female)return;
 const p=nearestLakeReeds(female.x,female.y);
 const id=(state.frogClutchSerial||0)+1;state.frogClutchSerial=id;
 state.frogLifecycle.push({id,x:p.x,y:p.y,born:now});
 state.nextFrogMateAt=now+60000+seeded(id)*60000;

};
