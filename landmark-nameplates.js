(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenLandmarkNames=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 function rank(point,marks,active){
  let best=null,score=Infinity,current=null;
  for(const mark of marks){
   if(!mark.show)continue;
   const d=Math.hypot(point.x-mark.x,point.y-mark.y),radius=mark.radius;
   if(mark.id===active&&d<radius+22)current={mark,score:d/radius};
   if(d<radius&&d/radius<score){best=mark;score=d/radius;}
  }
  return current&&(!best||best.id===current.mark.id||score+.17>current.score)?current.mark:best;
 }
 function step(memory,point,marks,dt){
  const next=rank(point,marks,memory.id),amount=clamp(dt,0,80);
  if(next?.id===memory.id){
   memory.opacity=Math.min(1,memory.opacity+amount/160);
  }else if(memory.id&&memory.opacity>0){
   memory.opacity=Math.max(0,memory.opacity-amount/130);
   if(memory.opacity===0)memory.id=next?.id??null;
  }else{
   memory.id=next?.id??null;
   memory.opacity=memory.id?Math.min(1,amount/160):0;
  }
  return memory.id?marks.find(m=>m.id===memory.id&&m.show)??null:null;
 }
 function place(anchor,w,h,measured,obstacles){
  const width=Math.min(w-24,measured+14);
  if(width<=0||h<50)return null;
  const half=width/2;
  // Stay close to the feature; if the HUD leaves no clear spot, omit the label.
  const trials=[[0,-12],[0,20],[0,-38],[0,42],[-half-22,2],[half+22,2],[0,-66],[0,66]];
  for(const [dx,dy] of trials){
   const x=clamp(anchor.x+dx,half+8,w-half-8),y=clamp(anchor.y+dy,24,h-16);
   const box={left:x-half,right:x+half,top:y-20,bottom:y+6};
   if(Math.hypot(x-anchor.x,y-anchor.y)<Math.max(110,half+38)&&!obstacles.some(q=>overlap(box,q)))return {x,y,maxWidth:width-7};
  }
  return null;
 }
 return {rank,step,place};
});
