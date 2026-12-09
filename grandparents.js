/* Grandparents' camp life: persistent independent routines, separate furniture. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenGrandparents=api;})(globalThis,function(){
'use strict';
const ids=['kev','nanny'],finite=Number.isFinite,clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const houseStages=Object.freeze([
 Object.freeze({wood:2,stone:2,label:'I laid the stone footings for our cottage.'}),
 Object.freeze({wood:4,stone:0,label:'I raised the timber frame for our cottage.'}),
 Object.freeze({wood:4,stone:2,label:'I finished our cottage. We can sleep inside now.'})
]);
const defaults={kev:{food:85,energy:88},nanny:{food:87,energy:83}};
function load(raw){const old=raw?.version===1?raw:{},out={version:1,chair:old.chair===true,chairAt:null,house:null,actors:{}};
 if(out.chair&&finite(old.chairAt?.x)&&finite(old.chairAt?.y))out.chairAt={x:old.chairAt.x,y:old.chairAt.y};
 const h=old.house;
 if(h&&finite(h.x)&&finite(h.y)&&Number.isInteger(h.stage)&&h.stage>=1&&h.stage<=houseStages.length)out.house={x:h.x,y:h.y,stage:h.stage};
 for(const id of ids){const p=old.actors?.[id]||{},d=defaults[id];out.actors[id]={x:finite(p.x)?p.x:null,y:finite(p.y)?p.y:null,food:finite(p.food)?clamp(p.food,0,100):d.food,energy:finite(p.energy)?clamp(p.energy,0,100):d.energy,memories:Array.isArray(p.memories)?p.memories.filter(v=>typeof v==='string').slice(-16):[],lastStory:finite(p.lastStory)?p.lastStory:0};}
 return out;
}
function create(book,host){const runtime=Object.fromEntries(ids.map(id=>[id,{id,dir:'down',anim:0,pose:'idle',task:null,retry:0}]));let sites=null;
 const remember=(a,text)=>{if(a.memories.at(-1)!==text)a.memories=[...a.memories,text].slice(-16);};
 function tick(dt,now){if(!host.enabled())return;sites=sites||host.sites();if(!sites)return;dt=clamp(dt,0,100);
 for(const id of ids){const a=book.actors[id],r=runtime[id],home=sites[id];if(!finite(a.x)||!finite(a.y)||!host.stand(a.x,a.y)){Object.assign(a,home);r.task=null;}
 a.food=clamp(a.food-dt*.000025,0,100);a.energy=clamp(a.energy-dt*.000024,0,100);
 const night=host.night(),safe=host.safe(a),child=host.child(a);
 if(r.task&&(!safe&&r.task.kind!=='shelter'||night&&!['sleep','eat','shelter'].includes(r.task.kind))){r.task=null;r.retry=0;}
 if(!r.task&&now>=r.retry){let kind='sit',goal=sites[id+'Seat']||home,homeJob;
 if(!safe){kind='shelter';goal=home;}
 else if(a.food<48&&host.food()>0){kind='eat';goal=home;}
 else if(night||a.energy<32){kind='sleep';goal=home;}
 else if(id==='kev'&&!book.chair&&host.canBuild()&&sites.chair){kind='build';goal=sites.chair;}
 else if(id==='kev'&&!night&&(homeJob=host.homeWork?.(a))){kind='house';goal=homeJob.goal;}
 else if(id==='nanny'&&host.canCook()){kind='cook';goal=sites.cook;}
 else if(id==='nanny'&&book.chair&&book.chairAt&&host.stand(book.chairAt.x,book.chairAt.y)){kind=child&&now-a.lastStory>30000?'story':'sit';goal=book.chairAt;}
 else if(id==='kev'&&child&&now-a.lastStory>30000){kind='visit';goal=child.approach||child.goal;}
 else if(id==='kev'){kind='pipe';goal=sites.kevSeat||home;}
 r.task={kind,goal,elapsed:0};if(homeJob)r.task.site=homeJob.site;r.pose='idle';}
 const t=r.task;if(!t)continue;
 if(dist(a,t.goal)>10){const dx=t.goal.x-a.x,dy=t.goal.y-a.y;r.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';let p=host.step(a,t.goal,dt);if(!p){r.task=null;r.pose='idle';r.retry=now+3000;continue;}Object.assign(a,p);r.pose='walk';r.anim+=dt;continue;}
 Object.assign(a,t.goal);r.pose=({sleep:'rest',sit:'sit',pipe:'pipe',story:'story'})[t.kind]||'idle';t.elapsed+=dt;
 const duration=({sleep:9000,sit:4500,pipe:5000,story:3500,build:4500,house:5000,cook:3500,visit:2000,eat:1800,shelter:3000})[t.kind]||2000;
 if(t.elapsed<duration)continue;
 if(t.kind==='build'&&!book.chair&&host.canBuild()&&host.build()){book.chair=true;book.chairAt={...sites.chair};remember(a,'I built Big Nanny a chair beside the hearth.');}
 if(t.kind==='house'&&host.buildHome?.(t.site)){remember(a,houseStages[book.house.stage-1].label);}
 if(t.kind==='cook'&&host.canCook()){const meal=host.cook();if(meal)remember(a,'I cooked '+meal+' for the family.');}
 if(t.kind==='eat'&&host.eat())a.food=clamp(a.food+40,0,100);
 if(t.kind==='sleep')a.energy=clamp(a.energy+38,0,100);
 if(t.kind==='sit'||t.kind==='pipe')a.energy=clamp(a.energy+12,0,100);
 if(t.kind==='story'&&child&&dist(a,child.goal)<65){a.lastStory=now;remember(a,'I spent time telling the children stories at the hearth.');}
 if(t.kind==='visit'&&child&&dist(a,child.goal)<65){a.lastStory=now;remember(a,'I spent time with the children at camp.');}
 r.task=null;r.retry=now+900;host.save();
 }}
 return {tick,book,runtime,get sites(){return sites}};
}
return {load,create,ids,houseStages};
});
