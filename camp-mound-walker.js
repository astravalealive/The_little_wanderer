/* One bounded camp-edge encounter. The Glámr inspiration is literary; the
   standing-fire protection is an original rule of this game. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenCampMoundWalker=api;
})(globalThis,function(){
'use strict';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function create(host){
 let alive=null,elapsed=0,nextProbe=0;
 function phase(a,next){a.phase=next;a.age=0;}
 function withdraw(a,cause){
  if(a.phase==='retreat'||a.phase==='fade')return;
  a.back=Math.max(0,Math.min(a.route.points.length-1,a.leg-1));a.cause=cause;
  phase(a,'retreat');if(cause==='light')host.note('repelled',a);
 }
 function walk(a,to,speed,dt){
  const d=distance(a,to);
  if(d<.6)return 'there';
  const k=Math.min(d,speed*dt)/d,dx=(to.x-a.x)*k,dy=(to.y-a.y)*k,x=a.x+dx,y=a.y+dy;
  if(!host.dry({x,y}))return 'blocked';
  if(a.phase==='advance'&&host.litAt({x,y}))return 'light';
  if(Math.abs(dx)>.08)a.face=dx<0?-1:1;
  a.x=x;a.y=y;a.walk+=Math.hypot(dx,dy);
  return distance(a,to)<.6?'there':'moving';
 }
 function tick(dt){
  dt=clamp(Number(dt)||0,0,66);elapsed+=dt;
  if(!alive){
   if(elapsed<nextProbe)return;
   nextProbe=elapsed+2200;
   const day=host.day(),last=host.lastNight();
   if(!host.active()||!Number.isSafeInteger(day)||day<2||Number.isSafeInteger(last)&&day-last<6)return;
   const route=host.route();
   if(!route||host.barrier(route)||route.points.length<3||!host.dry(route.points[0]))return;
   const p=route.points[0];alive={x:p.x,y:p.y,route,age:0,walk:0,face:route.points[1].x>=p.x?1:-1,leg:1,phase:'warn',back:0,cause:'',seen:false};
   host.markNight(day);host.note('warning',alive);
   return;
  }
  const a=alive;
  a.age+=dt;
  if(a.phase==='fade'){
   if(a.age>=650){alive=null;nextProbe=elapsed+2500;}
   return;
  }
  if(a.phase!=='retreat'){
   if(!host.active()||!host.dry(a)||!host.present(a.route))withdraw(a,'leave');
   else if(host.barrier(a.route)||host.litAt(a))withdraw(a,'light');
  }
  if(a.phase==='warn'){
   if(a.age>=1700)phase(a,'advance');
   return;
  }
  if(a.phase==='advance'){
   if(a.age>=15000){withdraw(a,'leave');return;}
   const p=a.route.points[a.leg],result=p?walk(a,p,.046,dt):'there';
   if(result==='light'){withdraw(a,'light');return;}
   if(result==='blocked'){withdraw(a,'leave');return;}
   if(result==='there'&&++a.leg>=a.route.points.length){
    phase(a,'watch');host.note('watch',a);
   }
   return;
  }
  if(a.phase==='watch'){if(a.age>=3600)withdraw(a,'leave');return;}
  if(a.age>=12000){phase(a,'fade');return;}
  const back=a.route.points[a.back],result=back?walk(a,back,.086,dt):'there';
  if(result==='blocked'||result==='there'&&--a.back<0)phase(a,'fade');
 }
 return {tick,get encounter(){return alive;}};
}
return Object.freeze({create});
});
