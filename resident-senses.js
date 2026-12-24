/* Candidate shared sensory bus. Simulation events, never microphone or audio output. */
(function(root,factory){
 'use strict';const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenResidentSenses=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const MAX_EVENTS=64,MAX_AGE=8000;
 const definitions=Object.freeze({
  chopping:Object.freeze({radius:260,ttl:2200,interest:18}),
  mining:Object.freeze({radius:230,ttl:2000,interest:16}),
  forging:Object.freeze({radius:280,ttl:2500,interest:18}),
  splash:Object.freeze({radius:180,ttl:1300,interest:13}),
  animalAlarm:Object.freeze({radius:270,ttl:2400,interest:45}),
  calling:Object.freeze({radius:200,ttl:3500,interest:35}),
  footsteps:Object.freeze({radius:135,ttl:1500,interest:24}),
  portal:Object.freeze({radius:240,ttl:3000,interest:30})
 });
 const own=(x,k)=>!!x&&Object.hasOwn(x,k);
 const stamp=n=>Number.isFinite(n)&&n>=0&&n<=1e14?Math.floor(n):null;
 const id=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(s);
 const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=30000&&Math.abs(p.y)<=30000;
 function create(){
  let rows=[],next=1;
  function prune(now){rows=rows.filter(e=>now>=e.at&&now-e.at<=definitions[e.kind].ttl&&now-e.at<=MAX_AGE);}
  // Emit only from an existing, completed simulation action at a real game position.
  function emit({kind,actor,space,x,y,now}={}){
   const at=stamp(now);
   if(at===null||!own(definitions,kind)||!id(actor)||!id(space)||!point({x,y}))return null;
   prune(at);
   // Bounded dedupe: rapid repeated contacts at the same spot are one perceived event.
   if(rows.some(e=>e.kind===kind&&e.actor===actor&&e.space===space&&at-e.at<650&&Math.hypot(e.x-x,e.y-y)<24))return null;
   const ev={id:next++,kind,actor,space,x,y,at};
   rows.push(ev);if(rows.length>MAX_EVENTS)rows.shift();
   return ev.id;
  }
  function hear({listener,space,x,y,now,obstructed=()=>false,after=0}={}){
   const at=stamp(now);
   if(at===null||!id(listener)||!id(space)||!point({x,y})||!Number.isSafeInteger(after)||after<0)return [];
   prune(at);const result=[];
   for(const ev of rows){
    if(ev.id<=after||ev.actor===listener||ev.space!==space)continue;
    const def=definitions[ev.kind],d=Math.hypot(ev.x-x,ev.y-y);
    if(d>def.radius)continue;
    // A wall or dense obstacle muffles sound rather than revealing a precise target.
    const muffled=obstructed({x,y},{x:ev.x,y:ev.y})===true;
    if(d>def.radius*(muffled?.45:1))continue;
    const strength=1-d/(def.radius*(muffled?.45:1));
    const bearing=Math.round(Math.atan2(ev.y-y,ev.x-x)/(Math.PI/4))*Math.PI/4;
    // Return approximate direction and distance band, not exact source/identity.
    const band=d<70?'near':d<150?'middle':'far',range=band==='near'?45:band==='middle'?115:190;
    result.push({id:ev.id,kind:ev.kind,at:ev.at,space,muffled,bearing,band,
      interest:Math.round(def.interest*Math.max(.2,strength)),
      investigate:{x:Math.round((x+Math.cos(bearing)*range)/32)*32,y:Math.round((y+Math.sin(bearing)*range)/32)*32}});
   }
   return result.sort((a,b)=>b.interest-a.interest||b.id-a.id);
  }
  return Object.freeze({emit,hear,size:()=>rows.length});
 }
 return Object.freeze({create,definitions,MAX_EVENTS});
});
