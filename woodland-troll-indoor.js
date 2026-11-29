/* Cave resident movement and room transitions. */
window.HaigenTrollIndoor=function({getHome,trollDoors,indoorInterests,indoorRoute,indoorClear,trollFacing}){
function changeTrollLocation(t,room){
 const old=t.room;t.room=room;t.vault=room==='vault';
 const point=room==='vault'?[298,335]:room==='woods'?[getHome().x,getHome().y+97]:
  old==='vault'?[303,193]:[262,411];
 [t.x,t.y]=point;t.dir=room==='vault'||old==='woods'?'up':'down';
 t.route=[];t.goal=null;t.to=null;t.previous=-1;t.last=-1;t.walking=false;
 t.wait=900+Math.random()*2400;t.stops=0;
}
function chooseIndoorGoal(t){
 const doors=trollDoors[t.room];
 if(t.stops>=1&&Math.random()<Math.min(.8,.14+.075*t.stops)){
  const door=doors[Math.floor(Math.random()*doors.length)];
  t.route=indoorRoute(t,[door.x,door.y]);
  if(t.route.length)t.to=door.to;
 }else{
  const spots=t.vault===t.homeVault?t.places:indoorInterests[Number(t.vault)];
  const choices=spots.map((_,i)=>i).filter(i=>i!==t.last&&i!==t.previous);
  const index=choices[Math.floor(Math.random()*choices.length)],spot=spots[index];
  t.route=indoorRoute(t,[spot[0]+(Math.random()-.5)*12,spot[1]+(Math.random()-.5)*10]);
  if(t.route.length){t.previous=t.last;t.last=index;t.look=spot[2];}
 }
 if(!t.route.length)t.wait=600;
 t.pace=t.speed*(.8+Math.random()*.45);
}
function stepIndoorResident(t,dt){
 if(!t.route.length)chooseIndoorGoal(t);
 if(!t.route.length)return;
 const [x,y]=t.route[0],dx=x-t.x,dy=y-t.y,d=Math.hypot(dx,dy);
 const step=Math.min(d,t.pace*dt/1000);
 if(d>0){
  const nx=t.x+dx/d*step,ny=t.y+dy/d*step;
  if(!indoorClear(t,nx,ny)){t.route=[];t.to=null;t.wait=300;return;}
  t.x=nx;t.y=ny;t.dir=trollFacing(dx,dy);t.walking=true;t.clock+=step*42;
 }
 if(step<d)return;
 t.route.shift();
 if(t.route.length)return;
 if(t.to){changeTrollLocation(t,t.to);return;}
 t.walking=false;t.dir=t.look;t.stops=(t.stops||0)+1;
 t.wait=1800+Math.random()*Math.random()*13500;
}

return {changeTrollLocation,chooseIndoorGoal,stepIndoorResident};
};
