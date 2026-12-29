/* Persistent, firsthand sightings and attributed warnings, expressed in game-clock units. */
(function(root){
 'use strict';
 const kind='route-danger', radius=184, lifetime=220, refresh=18;
 const species=new Set(['wolf','boar']);
 const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<30000&&Math.abs(p.y)<30000;
 const clock=t=>Number.isFinite(t)&&t>=0;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const key=(a)=>kind+':'+a.animal+':'+Math.round(a.x/160)+':'+Math.round(a.y/160);
 const place=e=>typeof e.place==='string'&&e.place.trim()&&e.place.length<=100?e.place:'the woodland trail';
 const valid=e=>point(e)&&e.kind===kind&&species.has(e.animal)&&e.key===key(e)&&clock(e.observed)&&['experience','inca','amy-diary','amy-conversation'].includes(e.source);
 const recent=(e,day)=>valid(e)&&clock(day)&&day>=e.observed&&day-e.observed<lifetime;
 function observe(book,sighting,day){
  if(!Array.isArray(book)||!point(sighting)||!species.has(sighting.animal)||!clock(day))return null;
  const k=key(sighting),old=book.find(e=>valid(e)&&e.key===k);
  if(old?.source==='experience'&&recent(old,day)&&day-old.observed<refresh)return null;
  const e={key:k,kind,x:Math.round(sighting.x),y:Math.round(sighting.y),animal:sighting.animal,place:place(sighting),observed:day,source:'experience'};
  e.key=key(e); // quantize after rounding, including at negative cell boundaries
  const same=book.find(v=>valid(v)&&v.key===e.key);
  if(same?.source==='experience'&&recent(same,day)&&day-same.observed<refresh)return null;
  put(book,e);return e;
 }
 function put(book,e){
  for(let i=book.length-1;i>=0;i--)if(book[i]?.key===e.key)book.splice(i,1);
  book.push(e);
  while(book.filter(v=>v?.kind===kind).length>12)book.splice(book.findIndex(v=>v?.kind===kind),1);
  if(book.length>100)book.splice(0,book.length-100);
 }
 // A real sighting refines an existing attributed cell, including an
 // expired warning. The caller must supply its own current visible animal.
 function refineReportedSighting(book,sighting,day){
  if(!Array.isArray(book)||!point(sighting)||!species.has(sighting.animal)||!clock(day))return null;
  const k=key({...sighting,x:Math.round(sighting.x),y:Math.round(sighting.y)});
  if(!book.some(v=>valid(v)&&v.key===k&&v.source!=='experience'))return null;
  return observe(book,sighting,day);
 }
 function unheard(e,listener,day){
  return recent(e,day)&&e.source==='experience'&&!listener.some(v=>
   recent(v,day)&&v.animal===e.animal&&((v.key===e.key&&v.source==='experience')||
    distance(v,e)<160&&v.observed>=e.observed-refresh));
 }
 function pending(speaker,listener,day){
  return speaker.slice(-100).filter(e=>unheard(e,listener,day)).sort((a,b)=>b.observed-a.observed)[0]||null;
 }
 function teach(speaker,listener,id,day){
  const e=speaker.find(v=>v?.key===id&&unheard(v,listener,day));
  if(!e)return null;
  const told={...e,source:'inca'};put(listener,told);return told;
 }
 const tell=e=>'I saw a '+e.animal+' near '+place(e)+'. Give that stretch a wide berth.';
 function recall(book,day,animal){
  const e=book.slice(-100).filter(v=>recent(v,day)&&(!animal||v.animal===animal)).sort((a,b)=>b.observed-a.observed)[0];
  return !e?null:e.source==='amy-conversation'?'Amy told me she saw a '+e.animal+' near '+place(e)+'. I’ll give it a wide berth.':e.source==='amy-diary'?'Amy wrote about a '+e.animal+' near '+place(e)+'. I’ll keep clear.':e.source==='inca'?'Inca saw a '+e.animal+' near '+place(e)+'. I’ll give that stretch a wide berth.':tell(e);
 }
 function route(book,day,origin,target,reach){
  const hazards=book.slice(-100).filter(e=>recent(e,day)&&distance(e,origin)<1850&&distance(e,target)>radius+reach*.42)
   .sort((a,b)=>b.observed-a.observed).slice(0,6);
  const signature=hazards.length?hazards.map(e=>e.key+':'+e.observed).join(';')+'@'+Math.floor(day/12):'';
  function weight(x,y,nx,ny){
   let cost=0;
   for(const e of hazards){
    const before=Math.hypot(e.x-x,e.y-y),after=Math.hypot(e.x-nx,e.y-ny);
    // Leaving the danger area should be easy, even if the actor starts inside it.
    if(before<radius&&after>before+2)continue;
    const d=Math.min(after,Math.hypot(e.x-(x+nx)*.5,e.y-(y+ny)*.5));
    const age=day-e.observed,confidence=1-age/lifetime;
    if(d<radius)cost=Math.max(cost,Math.min(1,(radius-d)/88)*7*confidence);
   }
   return cost;
  }
  return {signature,weight};
 }
 function learnAmy(book,sighting,day,source){
  if(!Array.isArray(book)||!point(sighting)||!species.has(sighting.animal)||!clock(day)||sighting.source!==source)return null;
  const e={kind,x:Math.round(sighting.x),y:Math.round(sighting.y),animal:sighting.animal,place:place(sighting),observed:day,source};
  e.key=key(e);if(book.some(v=>valid(v)&&v.key===e.key&&(v.observed>=day-1e-7||v.source==='experience'&&recent(v,day))))return null;
  put(book,e);return e;
 }
 const learnDiary=(book,sighting,day)=>learnAmy(book,sighting,day,'amy-diary');
 const learnAmyConversation=(book,sighting,day)=>learnAmy(book,sighting,day,'amy-conversation');
 const api=Object.freeze({kind,radius,lifetime,observe,refineReportedSighting,pending,teach,tell,recall,route,learnDiary,learnAmyConversation});
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenSiblingRouteMemory=api;
})(typeof globalThis==='undefined'?this:globalThis);
