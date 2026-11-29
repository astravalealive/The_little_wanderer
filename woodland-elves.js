/* Woodland elf residents: sprite loading, rendering and routines. */
window.HaigenElves=function({ctx,cleanCharacterMatte,getStump,nightStrength,trollRoomWalkable,trollFacing,blockedBySolid,awakeningRoute}){
const elfResidents=['male','female','elder','blonde'].map((name,i)=>({name,i,x:[.26,.34,.76,.79][i],y:[.70,.78,.77,.68][i],room:'stump',dir:'up',clock:0,wait:2500+i*4000,walking:false,goal:null,frames:[]}));
for(const e of elfResidents){
 const img=new Image();
 img.onload=()=>{
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
  const cols=e.i<2?3:4;
  const xs=e.i===0?[.27,.42,.57,.73]:e.i===1?[.19,.36,.55,.73]:e.i===2?[.20,.34,.49,.64,.78]:[.19,.34,.49,.65,.80];
  const ys=e.i<2?[0,.25,.474,.70,1]:[0,.26,.505,.747,1];
  for(let row=0;row<4;row++){
   const frames=[];
   for(let col=0;col<cols;col++){
    const x=Math.round(xs[col]*c.width),y=Math.round(ys[row]*c.height),w=Math.round(xs[col+1]*c.width)-x,h=Math.round(ys[row+1]*c.height)-y;
    const p=g.getImageData(x,y,w,h),d=p.data;cleanCharacterMatte(p,w,h);let l=w,t=h,b=-1,rr=-1;
    for(let j=0;j<h;j++)for(let k=0;k<w;k++){const n=(j*w+k)*4;if(d[n+3]>32){l=Math.min(l,k);rr=Math.max(rr,k);t=Math.min(t,j);b=Math.max(b,j);}}
    if(b<t){frames.push(null);continue;}
    const f=document.createElement('canvas');f.width=rr-l+1;f.height=b-t+1;f.getContext('2d').putImageData(p,-l,-t);frames.push(f);
   }e.frames.push(frames);
  }
 };img.src='./elf_'+e.name+'.png';
}
function drawElf(e,x,y,h){
 const row={down:0,right:1,left:2,up:3}[e.dir]??0,frames=e.frames[row];if(!frames)return;
 const phase=e.walking?Math.floor(e.clock/160)%4:0;
 const vertical=row===0||row===3;
 const index=phase===0||phase===2?0:vertical?1:phase===1?1:frames.length-1;
 const f=frames[index];if(!f)return;
 const w=h*f.width/f.height;ctx.save();ctx.translate(x,y);if(vertical&&phase===3)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(f,-w/2,-h,w,h);ctx.restore();
}
function updateElves(dt){
 const a=getStump(),door={x:a.x,y:a.y+125};
 const aisle=[{x:.26,y:.70},{x:.34,y:.78},{x:.50,y:.82},{x:.76,y:.77},{x:.79,y:.68},{x:.50,y:.94},{x:.50,y:.88},{x:.50,y:.79},{x:.65,y:.78},{x:.74,y:.75}];
 for(const e of elfResidents){
  e.walking=false;if(e.wait>0){e.wait-=dt;continue;}
  const night=nightStrength()>.55;
  if(e.room==='stump'){
   if(!e.goal){
    const leave=Math.random()<(night?.22:.55);const target=leave?aisle[5]:aisle[Math.floor(Math.random()*5)];
    e.goal={...target,exit:leave};e.route=null;
   }
   if(!e.route){
    const nodes=[{x:e.x,y:e.y},...aisle,e.goal],end=nodes.length-1,queue=[0],prev=new Map([[0,-1]]);
    const clear=(p,q)=>{for(let k=1;k<=24;k++)if(!trollRoomWalkable(p.x+(q.x-p.x)*k/24,p.y+(q.y-p.y)*k/24,false))return false;return true;};
    while(queue.length&&!prev.has(end)){const n=queue.shift();for(let k=1;k<nodes.length;k++)if(!prev.has(k)&&clear(nodes[n],nodes[k])){prev.set(k,n);queue.push(k);}}
    if(!prev.has(end)){e.goal=null;e.wait=1000;continue;}
    e.route=[];for(let n=end;n>0;n=prev.get(n))e.route.unshift(nodes[n]);
   }
   const p=e.route[0];if(!p){if(e.goal.exit){e.room='woods';e.x=door.x;e.y=door.y;e.outings=0;}e.goal=null;e.route=null;e.wait=1800+Math.random()*6500;continue;}
   const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
   if(d<.004){e.route.shift();continue;}
   const step=Math.min(d,dt*.00010);e.x+=dx/d*step;e.y+=dy/d*step;e.dir=trollFacing(dx,dy);e.walking=true;e.clock+=dt;continue;
  }
  if(!e.goal){
   e.route=null;e.stuck=0;e.goal=null;
   if((e.outings||0)>=4||Math.random()<(night?.65:.25))e.goal={...door,home:true};
   else for(let k=0;k<24;k++){const angle=Math.random()*Math.PI*2,r=180+Math.random()*600,x=door.x+Math.cos(angle)*r,y=door.y+Math.sin(angle)*r;if(!blockedBySolid(x,y)){e.goal={x,y};break;}}
   if(!e.goal){e.wait=1000;continue;}
  }
  const g=e.goal,d=Math.hypot(g.x-e.x,g.y-e.y);
  if(d<(g.home?65:30)){if(g.home){e.room='stump';e.x=.50;e.y=.94;}else e.outings++;e.goal=null;e.route=null;e.wait=1800+Math.random()*3500;continue;}
  if(!e.route){e.route=awakeningRoute(g,g.home?55:25,e)||[];}
  const p=e.route[0]||g,dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy);
  if(dist<8&&e.route.length){e.route.shift();continue;}
  const angle=Math.atan2(dy,dx),step=Math.min(dist,dt*.065);let moved=false;
  for(const off of [0,.55,-.55,1.1,-1.1,1.57,-1.57]){const nx=e.x+Math.cos(angle+off)*step,ny=e.y+Math.sin(angle+off)*step;if(!blockedBySolid(nx,ny)){e.dir=trollFacing(nx-e.x,ny-e.y);e.x=nx;e.y=ny;e.walking=true;e.clock+=dt;moved=true;break;}}
  e.stuck=(e.stuck||0)+dt;
  if(!moved||e.stuck>18000){e.route=null;e.stuck=0;if(!g.home)e.goal=null;e.wait=700;}
 }
}


return {elfResidents,drawElf,updateElves};
};
