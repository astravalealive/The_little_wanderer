/* Stable local scene for the inland Eastern Dunes: host owns art, clock and travel. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenDunewatchBasin=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, SCENE='dunewatch-basin', WIDTH=3264, HEIGHT=2304, CELL=32, GRID_W=WIDTH/CELL, GRID_H=HEIGHT/CELL;
 const pin=(x,y)=>Object.freeze({x,y});
 const PASS=pin(8990,9500),ENTRY=pin(208,1168),ARCH=pin(128,1168), EDGE=48;
 const LANDMARKS=Object.freeze({
  pass:Object.freeze({...ARCH,name:'Saltglass Pass',detail:'A cut in the redstone follows the old pack road.'}),
  north:Object.freeze({x:925,y:650,name:'Windcut Traverse',detail:'The old cairns stand above the wind scour.'}),
  south:Object.freeze({x:865,y:1690,name:'Leeward Switchback',detail:'A longer trail sheltered from the prevailing wind.'}),
  hamlet:Object.freeze({x:1656,y:1140,name:'Dunewatch',detail:'A small stopping place kept alive by the covered cistern.'}),
  oasis:Object.freeze({x:1848,y:1032,name:'Reedwater',detail:'Fresh seepage collects where the salt pan meets basalt.'}),
  habitat:Object.freeze({x:2830,y:470,name:'Black Horns',detail:'A quiet upland of shade pockets and old animal tracks.'})
 });
 const line=xs=>Object.freeze(xs.map(([x,y])=>pin(x,y)));
 const ROADS=Object.freeze({
  common:line([[128,1168],[208,1168],[350,1168],[474,1140]]),
  windcut:line([[474,1140],[557,948],[675,780],[814,678],[925,650],[1105,697],[1247,810],[1370,963],[1506,1074],[1656,1140]]),
  leeward:line([[474,1140],[546,1340],[643,1539],[729,1666],[865,1690],[1058,1627],[1226,1496],[1372,1367],[1510,1292],[1608,1272],[1623,1184],[1656,1140]]),
  water:line([[1656,1140],[1744,1069],[1810,1045],[1848,1032]]),
  upland:line([[1656,1140],[1828,1190],[2050,1121],[2210,1011],[2350,828],[2500,698],[2690,548],[2830,470]]),
  salt:line([[1656,1140],[1769,1162],[1831,1218],[1821,1360],[1940,1474],[2200,1536],[2454,1520]])
 });
 const hw={common:47,windcut:43,leeward:43,water:35,upland:40,salt:31};
 const BUILDINGS=Object.freeze([
  {id:'cistern',name:'Covered Cistern',use:'Draw water at the shaded stone mouth',x:1583,y:1000,w:95,h:77,door:pin(1629,1091)},
  {id:'resthouse',name:'Wayfarers’ House',use:'Rest and keep route notes out of the wind',x:1478,y:1139,w:113,h:107,door:pin(1536,1260)},
  {id:'exchange',name:'Salt and Rope Exchange',use:'Trade rope, salt and provisions',x:1684,y:1218,w:121,h:94,door:pin(1746,1326)},
  {id:'shade-fold',name:'Shade Fold',use:'Keep pack animals out of the afternoon heat',x:1879,y:1266,w:111,h:98,door:pin(1930,1378)}
 ].map(Object.freeze));
 const WATER=Object.freeze({center:pin(1924,840),rx:247,ry:182,drink:pin(1848,1032)});
 const NODES=Object.freeze([
  {id:'water',kind:'fresh-water',name:'Cistern water',at:BUILDINGS[0].door,cap:8,replenish:3},
  {id:'reeds',kind:'reeds',name:'Reedwater cuttings',at:WATER.drink,cap:5,replenish:2},
  {id:'salt',kind:'salt',name:'Salt pan crystals',at:pin(2454,1520),cap:6,replenish:2},
  {id:'flint',kind:'flint',name:'Black Horns scree',at:pin(2830,470),cap:4,replenish:1}
 ].map(Object.freeze));
 const ridge=Object.freeze([
  [864,1163,286,343,1],[965,215,288,262,2],[1198,2129,450,213,3],
  [2288,509,316,207,4],[3001,756,251,351,5],[2780,1866,325,240,6],
  [350,483,226,232,7],[396,1988,246,219,8],[2115,2024,283,223,9]
 ].map(Object.freeze));
 const whoOk=who=>who==='haigen'||who==='inca';
 const real=(x,y)=>Number.isFinite(x)&&Number.isFinite(y);
 const near=(a,b,d)=>a&&b&&real(a.x,a.y)&&real(b.x,b.y)&&Math.hypot(a.x-b.x,a.y-b.y)<=d;
 const bound=(x,y,m=0)=>real(x,y)&&x>=EDGE+m&&y>=EDGE+m&&x<=WIDTH-EDGE-m&&y<=HEIGHT-EDGE-m;
 const roadSegments=[];
 for(const [id,points] of Object.entries(ROADS))for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,w=hw[id];
  roadSegments.push({id,x:a.x,y:a.y,dx,dy,inv:1/(dx*dx+dy*dy),w2:w*w,
   l:Math.min(a.x,b.x)-w,r:Math.max(a.x,b.x)+w,t:Math.min(a.y,b.y)-w,b:Math.max(a.y,b.y)+w});
 }
 function roadHit(x,y){
  let id=null,f=Infinity;
  for(const z of roadSegments){
   if(x<z.l||x>z.r||y<z.t||y>z.b)continue;
   const px=x-z.x,py=y-z.y,t=Math.max(0,Math.min(1,(px*z.dx+py*z.dy)*z.inv)),dx=px-t*z.dx,dy=py-t*z.dy;
   const score=(dx*dx+dy*dy)/z.w2;
   if(score<=1&&score<f){id=z.id;f=score;}
  }
  return id;
 }
 function scallop(x,y,cx,cy,rx,ry,phase=0){
  const u=(x-cx)/rx,v=(y-cy)/ry,a=Math.atan2(v,u);
  return Math.hypot(u,v)/(1+.065*Math.sin(a*4+phase)+.032*Math.cos(a*7-phase));
 }
 function body(x,y,m=0){
  return BUILDINGS.find(b=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m)||null;
 }
 function waterLevel(x,y){return scallop(x,y,WATER.center.x,WATER.center.y,WATER.rx,WATER.ry,2);}
 function rockLevel(x,y){
  let f=Infinity;
  for(const r of ridge){
   const a=(x-r[0])/r[2],b=(y-r[1])/r[3];
   if(a*a+b*b>1.75)continue; // no ridge or rubble can extend beyond this bound
   f=Math.min(f,scallop(x,y,...r));
  }
  return f;
 }
 function cellHash(x,y){
  let z=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^0x72433;
  z=Math.imul(z^(z>>>13),1274126177);return ((z^(z>>>16))>>>0)/4294967296;
 }
 function tile(x,y){
  if(!bound(x,y))return {kind:'edge',road:null,walkable:false,elevation:1,shade:1};
  const h=cellHash(Math.floor(x/14),Math.floor(y/14)),w=waterLevel(x,y);
  if(w<1)return {kind:w<.66?'deep-water':'water',road:null,walkable:false,elevation:0,depth:Math.min(1,1-w),shade:h};
  const b=body(x,y);if(b)return {kind:'building',road:null,walkable:false,elevation:.75,shade:h,id:b.id};
  const r=rockLevel(x,y);if(r<.94)return {kind:'basalt',road:null,walkable:false,elevation:Math.min(.96,.61+(.94-r)*.35),shade:h};
  const road=roadHit(x,y);if(road)return {kind:'trail',road,walkable:true,elevation:.38,shade:h};
  if(w<1.18)return {kind:'reed-bank',road:null,walkable:true,elevation:.19,bank:(w-1)/.18,shade:h};
  if(r<1.2)return {kind:'scree',road:null,walkable:true,elevation:.46,shade:h};
  const pan=scallop(x,y,2410,1490,463,343,4),court=scallop(x,y,1640,1150,255,220,7),
   scrub=Math.sin(x*.004+.9*Math.sin(y*.007))+Math.cos(y*.006+x*.0009);
  return {kind:pan<1?'salt-pan':court<1?'hardpan':scrub>0.45?'salt-scrub':'dune',road:null,walkable:true,
   elevation:pan<1?.26:.35+.12*(.5+.5*Math.sin(x*.006+y*.001)),shade:h};
 }
 const PALETTE=Object.freeze(Object.fromEntries(Object.entries({
  edge:['#3b342f','#453d33','#504537'],basalt:['#463c40','#574846','#63534d'],scree:['#7c695b','#8a7564','#a08a72'],
  dune:['#a88663','#b3946c','#bf9f76'],'salt-scrub':['#938563','#9c926c','#ab9d72'],'salt-pan':['#b5a386','#bfaf93','#cdbea0'],
  hardpan:['#8e745c','#a38768','#ae9174'],trail:['#a0896d','#baa282','#c2a988'],building:['#6e4d38','#7a5a47','#86634c'],
  'reed-bank':['#7d876b','#8b9472','#9c9f75'],water:['#42685f','#4f7a6d','#5e8975'],'deep-water':['#355352','#3f615b','#48685f']
 }).map(([k,v])=>[k,Object.freeze(v)])));
 const terrain=(x,y)=>tile(x,y).kind;
 // Bake only a requested chunk, never allocate a full-world canvas at device pixel ratio.
 // Return the number of samples so consumers can bound/schedule cache work.
 function paintGround(ctx,x=0,y=0,w=384,h=384,step=8){
  if(!ctx||typeof ctx.fillRect!=='function'||![x,y,w,h,step].every(Number.isFinite)||w<=0||h<=0)return 0;
  w=Math.min(w,512);h=Math.min(h,512);step=Math.max(4,Math.min(24,Math.round(step)));
  let count=0;
  for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){
   const t=tile(x+i+step/2,y+j+step/2);
   const colours=PALETTE[t.kind],c=t.shade<.22?0:t.shade>.72?2:1;
   ctx.fillStyle=colours[c];ctx.fillRect(i,j,Math.min(step,w-i),Math.min(step,h-j));count++;
  }
  return count;
 }
 function dry(x,y){return bound(x,y)&&waterLevel(x,y)>=1&&rockLevel(x,y)>=.94&&!body(x,y);}
 function walkable(x,y,margin=0){
  const m=Number.isFinite(margin)?Math.max(0,Math.min(40,margin)):0;
  if(!dry(x,y)||!bound(x,y,m))return false;
  if(!m)return true;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[-.707,-.707],[.707,-.707]])
   if(!dry(x+a*m,y+b*m))return false;
  return true;
 }
 function footline(a,b,m=7){
  if(!a||!b||!real(a.x,a.y)||!real(b.x,b.y))return false;
  const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/8));
  for(let i=0;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,m))return false;
  return true;
 }
 function move(p,dx,dy){
  if(!p||!walkable(p.x,p.y,7)||!real(dx,dy))return null;
  const length=Math.hypot(dx,dy),scale=length>96?96/length:1,n=Math.max(1,Math.ceil(length*scale/6));
  let x=p.x,y=p.y;
  for(let i=0;i<n;i++){
   const a=x+dx*scale/n,b=y+dy*scale/n;
   if(walkable(a,y,7))x=a;
   if(walkable(x,b,7))y=b;
  }
  return {x,y,moved:Math.hypot(x-p.x,y-p.y)>.001};
 }
 function nearestLand(p,radius=192){
  if(!p||!real(p.x,p.y))return null;
  if(walkable(p.x,p.y,8))return {x:p.x,y:p.y};
  const r=Math.min(256,Math.max(0,Number(radius)||0));
  for(let d=16;d<=r;d+=16)for(let i=0;i<16;i++){
   const t=i*Math.PI/8,x=Math.round(p.x+d*Math.cos(t)),y=Math.round(p.y+d*Math.sin(t));
   if(walkable(x,y,8))return {x,y};
  }
  return null;
 }
 function route(from,to,{excludeRoad=null}={}){
  if(!from||!to||!walkable(from.x,from.y,7)||!walkable(to.x,to.y,7))return [];
  const excluded=typeof excludeRoad==='string'&&Object.hasOwn(ROADS,excludeRoad)?excludeRoad:null;
  const allowed=(x,y)=>walkable(x,y,8)&&(!excluded||near({x,y},from,108)||near({x,y},to,108)||roadHit(x,y)!==excluded);
  const segment=(a,b)=>{
   const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/12));
   for(let i=0;i<=n;i++)if(!allowed(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
   return true;
  };
  if(segment(from,to))return [{x:to.x,y:to.y}];
  const id=(gx,gy)=>gy*GRID_W+gx;
  const xy=i=>({x:(i%GRID_W+.5)*CELL,y:(Math.floor(i/GRID_W)+.5)*CELL});
  const startCandidates=[];
  for(let x=Math.floor(from.x/CELL)-1;x<=Math.floor(from.x/CELL)+1;x++)
   for(let y=Math.floor(from.y/CELL)-1;y<=Math.floor(from.y/CELL)+1;y++){
    if(x<1||x>=GRID_W-1||y<1||y>=GRID_H-1)continue;
    const q=id(x,y),p=xy(q);if(segment(from,p))startCandidates.push(q);
   }
  const size=GRID_W*GRID_H,prev=new Int32Array(size).fill(-2),q=[];
  for(const k of startCandidates){prev[k]=-1;q.push(k);}
  let last=-1;
  for(let i=0;i<q.length;i++){
   const at=q[i],p=xy(at);
   if(near(p,to,74)&&segment(p,to)){last=at;break;}
   const x=at%GRID_W,y=Math.floor(at/GRID_W);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const gx=x+dx,gy=y+dy;if(gx<1||gx>=GRID_W-1||gy<1||gy>=GRID_H-1)continue;
    const ni=id(gx,gy);if(prev[ni]!==-2)continue;
    const np=xy(ni);if(!segment(p,np))continue;
    prev[ni]=at;q.push(ni);
   }
  }
  if(last<0)return [];
  const points=[{x:to.x,y:to.y}];
  for(let at=last;at!==-1;at=prev[at])points.push(xy(at));
  points.reverse();
  const shorter=[];let anchor=from;
  for(let i=0;i<points.length;){
   let next=i;while(next+1<points.length&&segment(anchor,points[next+1]))next++;
   shorter.push(points[next]);anchor=points[next];i=next+1;
  }
  return shorter;
 }
 const exterior=p=>p&&real(p.x,p.y)&&near(p,PASS,235)?{x:p.x,y:p.y}:null;
 function enter(who,from,hostSafe){
  const p=exterior(from);
  return whoOk(who)&&p&&near(p,PASS,82)&&typeof hostSafe==='function'&&hostSafe(p.x,p.y)===true?
    {version:VERSION,scene:SCENE,who,x:ENTRY.x,y:ENTRY.y,entry:p,dir:'right'}:null;
 }
 function restore(raw){
  if(!raw||raw.version!==VERSION||raw.scene!==SCENE||!whoOk(raw.who))return null;
  const entry=exterior(raw.entry)||{...PASS},position=nearestLand(raw)||ENTRY;
  return {version:VERSION,scene:SCENE,who:raw.who,...position,entry,dir:['up','down','left','right'].includes(raw.dir)?raw.dir:'right'};
 }
 const nearExit=p=>near(p,ARCH,60);
 function exit(visit,hostSafe,fallback,force=false){
  const v=restore(visit);
  if(!v||typeof hostSafe!=='function'||(force!==true&&!nearExit(visit)))return null;
  const fallbackPoint=exterior(fallback),points=[v.entry,PASS];
  for(const d of [28,56,84,112])for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]])points.push({x:PASS.x+x*d,y:PASS.y+y*d});
  if(fallbackPoint)points.push(fallbackPoint);
  for(const p of points)if(hostSafe(p.x,p.y)===true)return {x:p.x,y:p.y};
  return null;
 }
 function stock(raw,day){
  const n=Number.isSafeInteger(day)&&day>=0?day:0,out={version:VERSION,day:n,counts:{}};
  const old=raw?.version===VERSION&&Number.isSafeInteger(raw.day)&&raw.day>=0?raw:null;
  if(old)out.day=Math.max(n,old.day);
  for(const t of NODES){
   const before=old?Math.max(0,Math.min(t.cap,Number.isSafeInteger(old.counts?.[t.id])?old.counts[t.id]:t.cap)):t.cap;
   out.counts[t.id]=Math.min(t.cap,before+(old?(out.day-old.day)*t.replenish:0));
  }
  return out;
 }
 function gather(raw,id,position,day,requested=1){
  const state=stock(raw,day),item=NODES.find(n=>n.id===id);
  if(!item||!near(position,item.at,42)||!walkable(position.x,position.y)||!Number.isSafeInteger(requested)||requested<1)return {state,gained:0};
  const gained=Math.min(2,requested,state.counts[id]);state.counts[id]-=gained;
  return {state,gained};
 }
 // Finite local exchange stock is a separate ledger, not a resource node.
 const EXCHANGE_CAP=4;
 function exchangeState(raw){
  if(raw===undefined)return {version:VERSION,haigen:0,inca:0};
  if(!raw||raw.version!==VERSION||!Number.isSafeInteger(raw.haigen)||!Number.isSafeInteger(raw.inca)||raw.haigen<0||raw.inca<0||raw.haigen+raw.inca>EXCHANGE_CAP)return null;
  return {version:VERSION,haigen:raw.haigen,inca:raw.inca};
 }
 function exchangeOffer(raw,visit,salt,reeds){
  const state=exchangeState(raw),door=BUILDINGS.find(b=>b.id==='exchange').door;
  if(!state)return {ok:false,reason:'The exchange ledger cannot be read safely.'};
  const stock=EXCHANGE_CAP-state.haigen-state.inca;
  if(!visit||visit.version!==VERSION||visit.scene!==SCENE||!whoOk(visit.who)||!near(visit,door,45)||!walkable(visit.x,visit.y))return {ok:false,stock,reason:'Visit the Salt and Rope Exchange on dry ground.'};
  if(!Number.isSafeInteger(salt)||salt<1)return {ok:false,stock,reason:'Gather salt from the salt pan first.'};
  if(!Number.isSafeInteger(reeds)||reeds<0||reeds>=Number.MAX_SAFE_INTEGER)return {ok:false,stock,reason:'The carried reed count cannot be read safely.'};
  if(stock<1)return {ok:false,stock,reason:'The exchange has no reed provisions left.'};
  return {ok:true,stock,state:{...state,[visit.who]:state[visit.who]+1},salt:salt-1,reeds:reeds+1};
 }
 function exchangeKnowledge(raw,who){const s=exchangeState(raw);return !!(s&&whoOk(who)&&s[who]>0);}
 return Object.freeze({VERSION,SCENE,WIDTH,HEIGHT,CELL,PASS,ENTRY,ARCH,LANDMARKS,ROADS,BUILDINGS,WATER,NODES,PALETTE,paintGround,terrain,tile,walkable,footline,move,nearestLand,route,nearExit,enter,restore,exit,stock,gather,EXCHANGE_CAP,exchangeState,exchangeOffer,exchangeKnowledge});
});
