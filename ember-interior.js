(function(root, factory){
 const api=factory(!!root.__isolatedForgeReview);
 if(typeof module!=='undefined'&&module.exports)module.exports=Object.assign(api,{forIsolatedReview:()=>factory(true)});
 else root.HaigenEmberInterior=api;
})(typeof window!=='undefined'?window:globalThis,(isolated)=>{
 'use strict';
 const WIDTH=1280,HEIGHT=1190;
 const gates={
  great:{id:'great',name:'Great Gate',art:[442,206],threshold:[442,227,16],start:{x:638,y:721},inside:{x:638,y:785},
   approach:[[331,393],[336,378],[338,360],[338,347],[339,331],[342,320],[350,310],[366,302],[386,293],[399,281],[410,268],[425,258],[432,244],[439,232],[440,221],[442,206]],width:47},
  service:{id:'service',name:'Ore Gate',art:[631,235],threshold:[631,244,12],start:{x:1125,y:555},inside:{x:1208,y:555},
   approach:[[410,268],[433,272],[456,269],[472,257],[491,251],[514,255],[534,258],[554,258],[577,251],[601,250],[619,248],[632,245],[631,235]],width:39}
 };
 // The live bridge uses the review's established deck and overlooks. The independent
 // Forge review still builds its own original map and never sees these additions.
 const vaultW=1940;
 const vaultDecks=[
  [946,303,102,86,'Magma Vault'],[1014,303,745,86,'Magma Vault'],
  [1736,126,153,503,'Magma Vault'],[1500,493,254,91,'Far Overlook'],
  [1755,79,120,64,'Far Overlook']
 ];
 const storeDecks=[
  [1224,588,542,72,'Ore Store Crossing'],
  [1736,610,153,97,'Ore Store Crossing'],
  [1718,686,288,160,'Ore Vault']
 ];
 const storeLights=[[1279,593],[1390,651],[1502,593],[1624,651],[1754,664],[1739,785],[1983,785]];
 const storeLedger={x:1912,y:721,w:88,h:26,type:'vaultFixture',ledger:true,label:'Ore Vault Ledger',inspect:[1912,747]};
 const storeFixtures=[storeLedger,{x:1770,y:732,w:72,h:46,type:'vaultFixture'},{x:1863,y:819,w:150,h:25,type:'vaultFixture'}];
 const vaultStandards=[[1067,313],[1146,379],[1284,313],[1438,379],[1554,313],[1859,153],[1869,378],[1851,603],[1538,571]];
 const oldFloor=[
  [452,437,372,374,'Gatehall'],[550,395,176,89,'Gatehall'],
  [366,68,544,351,'Great Forge'],[536,16,203,87,'Great Forge'],[794,501,118,112,'Ore Stores'],[882,401,356,296,'Ore Stores'],
  [382,571,94,90,'Gatehall'],[92,473,313,276,'Stonecutters’ Hall'],
  [474,788,105,91,'Gatehall'],[334,855,262,136,'Pilgrims’ Rest'],
  [807,714,104,93,'Gatehall'],[886,712,366,174,'Mess Hall'],
  [1176,868,76,75,'Mess Hall'],[881,912,371,244,'Bunkroom']
 ];
 // The live room plan grows around the original circulation, not through it.
 // The two gates, stock points, old save coordinates, and fixture positions stay absolute.
 const westFloor=[
  [429,437,422,374,'Gatehall'],[517,395,246,89,'Gatehall'],
  [250,68,724,333,'Great Forge'],[366,389,544,30,'Great Forge'],
  [190,93,180,246,'Great Forge'],[520,16,235,87,'Great Forge'],
  [794,481,138,147,'Ore Stores'],[871,401,377,298,'Ore Stores'],
  [374,552,102,121,'Gatehall'],[58,454,347,320,'Stonecutters’ Hall'],
  [448,788,151,96,'Gatehall'],[274,838,327,199,'Pilgrims’ Rest'],
  [807,706,121,114,'Gatehall'],[873,711,379,181,'Mess Hall'],
  [1164,865,88,88,'Mess Hall'],[851,909,401,267,'Bunkroom']
 ];
 // East housing is a separate connected footprint. Preserve west rooms and every
 // saved in-room coordinate; policy for moving the crew is outside this module.
 const housingOffset=[1040,-585];
 const housingPoint=([x,y])=>[x+housingOffset[0],y+housingOffset[1]];
 const housingName=(id)=>'East '+id;
 const housingFloors=[
  [1867,157,103,66,'Quarters Gallery'],
  ...westFloor.filter(([, , , ,id])=>id==='Mess Hall'||id==='Bunkroom')
   .map(([x,y,w,h,id])=>[...housingPoint([x,y]),w,h,housingName(id)])
 ];
 const housingBounds={x:1861,y:48,w:444,h:574};
 const dungeonWidth=()=>Math.max(vaultW,housingBounds.x+housingBounds.w+28);
 const floor=isolated?oldFloor:[...westFloor,...vaultDecks,...housingFloors,...storeDecks];
 const hearth={x:280,y:178,w:153,h:101,type:'smelter',label:'The western smelter',inspect:[283,249],
  line:'The furnace rests on solid basalt. A covered spillway carries its heat into the old lava channel.'};
 // Shared, walkable stops for meal and rest routines. The bunk footprint stays solid.
 const commons={
  entry:[[790,755],[920,755]],
  meal:[[980,755],[1060,755],[1140,755],[1220,755]],
  bunkHall:[[1220,755],[1220,870],[1212,930],[1205,995]],
  bed:[[950,1010],[1033,1010],[1116,1010],[1199,1010]],
  sleep:[[950,1045],[1033,1045],[1116,1045],[1199,1045]]
 };
 const housingCommons={
  entry:[[1848,191],[1936,191],[1975,191],[1975,170]],
  cook:[[1995,170],[1995,257]],
  ...Object.fromEntries(Object.entries(commons).filter(([kind])=>kind!=='entry')
   .map(([kind,points])=>[kind,points.map(housingPoint)]))
 };
 const westProps=[
  {x:641,y:190,w:348,h:88,type:'lava',label:'Lava sluice'},
  {x:635,y:282,w:114,h:38,type:'anvil',label:'The great anvil',inspect:[636,323],line:'Brokkr: The sluice carries the mountain’s heat under the forge. Keep clear of the open channel.'},
  {x:438,y:306,w:72,h:38,type:'bench',label:'Tool bench',inspect:[445,347],line:'Hammers, tongs and cold chisels are laid out in order. Someone has been at work here today.'},
  {x:835,y:307,w:68,h:44,type:'trough',label:'Quench trough',inspect:[831,354],line:'The trough is warm. A film of black scale floats on top.'},
  {x:949,y:462,w:70,h:42,type:'ore',label:'Ore tally',inspect:[955,506],line:'Dave Ironroot: Iron goes up to the forge. The bad stone goes out through the Ore Gate.'},
  {x:1123,y:459,w:100,h:40,type:'rack',label:'Store shelves',inspect:[1130,505],line:'Bars of iron are stacked by weight, with room left for the next delivery.'},
  {x:1084,y:644,w:111,h:36,type:'ore',label:'Ore bins',inspect:[1085,599],line:'Fresh ore is stacked here, clear of the path the carts take to the gate.'},
  {x:507,y:505,w:45,h:38,type:'bench',label:'Watch bench',inspect:[546,532],line:'From here the gatekeeper can see the forge passage and both approaches.'},
  {x:776,y:505,w:38,h:38,type:'ore',label:'Coal baskets'},
  {x:642,y:45,w:70,h:24,type:'stone',label:'Old forge lintel',inspect:[643,79],line:'The lintel bears the marks of every crew that has tended the mountain’s fire.'},
  {x:164,y:524,w:84,h:40,type:'stone',label:'Half-carved keystone',inspect:[171,568],line:'A seam in the stone runs straight through the unfinished knotwork. The cutter stopped rather than risk splitting it.'},
  {x:319,y:516,w:68,h:38,type:'bench',label:'Stonecutters’ tools'},
  {x:139,y:683,w:46,h:49,type:'stone',label:'Basalt offcuts'},
  {x:365,y:702,w:54,h:34,type:'stone',label:'Blocks ready for the climb'},
  {x:392,y:904,w:44,h:48,type:'stone',label:'Wayfarers’ cairn',inspect:[427,903],line:'Smooth stones from the lowlands are stacked here, one for each traveller who made it safely up the old road.'},
  {x:505,y:961,w:105,h:34,type:'bench',label:'Pilgrim bench'},
  {x:1089,y:807,w:220,h:49,type:'messTable',label:'Mess table',inspect:[1088,764],line:'Four places are set out. The bowls are mismatched, but nobody takes the one with the cracked rim unless it is their own.'},
  {x:914,y:835,w:36,h:58,type:'cookHearth',label:'Cook hearth',inspect:[955,842],line:'The cooks bank the coals after supper. The stone still holds enough heat to warm a pot for a late shift.'},
  ...commons.bed.map(([x],i)=>({x,y:1076,w:66,h:105,type:'bunk',tone:i,
   ...(i===0?{label:'Dwarves’ bunks',inspect:[950,1002],line:'Four wool blankets, four places for work boots. The rock muffles the forge from this room.'}:{})})),
  {x:910,y:953,w:38,h:26,type:'rack',label:'Blanket chest'},
  ...(!isolated?[hearth]:[])
 ];
 const housingProps=westProps.filter(o=>o.x>=880&&o.y>=783).map(o=>{
  const [x,y]=housingPoint([o.x,o.y]);
  return {...o,x,y,...(o.inspect?{inspect:housingPoint(o.inspect)}:{})};
 });
 const props=isolated?westProps:[...westProps,...housingProps,...storeFixtures];
 const legacyLamps=[[490,474],[782,474],[484,742],[790,742],[580,445],[696,445],[405,350],[869,347],[925,531],[1190,621],[1192,481],[133,557],[371,550],[346,711],[141,722],[377,953],[553,908],[546,52],[723,53],[909,740],[1230,785],[1219,946],[904,999],[1080,1135],[1230,1135]];
 // Keep live fixtures clear of the dining and bunkroom traffic lanes.
 const westLamps=isolated?legacyLamps:legacyLamps.map(([x,y])=>x===790&&y===742?[790,727]:
  x===1230&&y===785?[1242,785]:x===1219&&y===946?[1240,946]:[x,y]);
 const housingLamps=[...westLamps.filter(([x,y])=>x>=880&&y>=735).map(housingPoint),[1906,169]];
 const lamps=isolated?westLamps:[...westLamps,...housingLamps];
 const residents=[
  {variant:1,x:695,y:346,dir:'left',phase:0},{variant:2,x:515,y:324,dir:'right',phase:1.7},
  {variant:3,x:987,y:556,dir:'front',phase:3.1},{variant:4,x:748,y:572,dir:'back',phase:2.2}
 ];
 function area(x,y){return floor.find(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h)?.[4]||null;}
 function solid(x,y,fixtures){
  if(props.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(y-p.y)<p.h/2))return true;
  // The oval foot of each upright torch is solid; its shadow/light are not.
  const insideFoot=(a,b)=>{
   const dx=x-a,dy=y-b;
   return Math.abs(dx)<8&&Math.abs(dy)<5&&dx*dx/64+dy*dy/25<1;
  };
  return fixtures&&(lamps.some(([a,b])=>insideFoot(a,b+1))||
   (!isolated&&x>=1040&&(vaultStandards.some(([a,b])=>insideFoot(a,b+8))||storeLights.some(([a,b])=>insideFoot(a,b+8)))));
 }
 function walkable(x,y,r=9,fixtures=!isolated){
  return [[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r*.7,-r*.7],[r*.7,r*.7]].every(([dx,dy])=>area(x+dx,y+dy)&&!solid(x+dx,y+dy,fixtures));
 }
 function resumePoint(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return null;
  if(walkable(x,y))return {x,y};
  // A pre-fixture save can be standing right on a lamp. Keep the same room
  // and move only to the immediately adjacent floor, never to another gate.
  const room=area(x,y);
  if(isolated||!room||!walkable(x,y,9,false))return null;
  for(let r=1;r<=26;r++)for(let i=0;i<24;i++){
   const angle=i*Math.PI/12,a=x+Math.cos(angle)*r,b=y+Math.sin(angle)*r;
   if(area(a,b)===room&&walkable(a,b))return {x:a,y:b};
  }
  return null;
 }
 function move(pos,dx,dy){
  const x=pos.x+dx,y=pos.y+dy;
  if(walkable(x,y))return {x,y};
  const safeX=walkable(x,pos.y)?x:pos.x;
  return {x:safeX,y:walkable(safeX,y)?y:pos.y};
 }
 const showroom=isolated?null:{
  counter:[1088,764],clerk:[1043,730],
  walk:[[766,632],[750,690],[775,764],[904,764],[960,756],[1043,730]],
  rack:[[766,632],[730,578],[777,551],[834,555],[921,566],[1009,574]],
  display:[[1002,795],[1037,798],[1071,795],[1106,796],[1142,797],[1175,799]],
  bounds:{x:873,y:711,w:379,h:181}
 };
 function target(x,y,shop=false){
  const targets=[...Object.values(gates).map(g=>({id:g.id,type:'exit',label:'Exit: '+g.name,x:g.inside.x,y:g.inside.y})),
   ...props.filter(p=>p.inspect&&!(shop&&showroom&&['Mess table','Cook hearth','Dwarves’ bunks'].includes(p.label)&&p.x<1280))
    .map(p=>({type:'inspect',label:p.label,line:p.line,x:p.inspect[0],y:p.inspect[1],...(p.ledger?{ledger:true}:{})})),
   ...(shop&&showroom?[{type:'showroom',label:'Ember showroom',x:showroom.counter[0],y:showroom.counter[1]}]:[])];
  return targets.map(t=>({...t,d:Math.hypot(t.x-x,t.y-y)})).filter(t=>t.d<56).sort((a,b)=>a.d-b.d)[0]||null;
 }
 function artPoint(px,py){const w=2400,h=w*.5;return {x:5600+px*w/760,y:2400-h+py*h/380};}
 function approachDistance(x,y,g){
  let best=Infinity;
  for(let i=1;i<g.approach.length;i++){
   const a=artPoint(...g.approach[i-1]),b=artPoint(...g.approach[i]),dx=b.x-a.x,dy=b.y-a.y;
   const u=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
   best=Math.min(best,Math.hypot(x-a.x-u*dx,y-a.y-u*dy));
  }
  return best;
 }
 // The solid edge follows the feet of the painted rock, not a generic oval.
 const face=[[2,274],[15,230],[54,226],[73,186],[94,155],[132,156],[168,113],[222,108],[258,73],
  [290,79],[329,27],[358,4],[411,14],[468,2],[518,26],[558,44],[587,73],[619,97],[660,118],
  [694,159],[728,191],[748,232],[758,270],[757,325],[741,342],[695,353],[642,360],[599,352],
  [552,361],[513,365],[481,359],[444,369],[401,367],[379,374],[347,376],[316,375],[279,374],
  [248,365],[207,365],[168,360],[131,362],[102,350],[68,348],[47,331],[18,323],[12,302]];
 function contains(points,x,y){
  let inPoly=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [a,b]=points[i],[c,d]=points[j];
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inPoly=!inPoly;
  }
  return inPoly;
 }
 const artPixel=(x,y)=>[(x-5600)*760/2400,(y-1200)*380/1200];
 function trailAt(x,y,margin=0){
  if(x<6530||x>7700||y<1780||y>2490)return false;
  const [u,v]=artPixel(x,y);
  // The freestanding gateway has narrower stone piers than the road it carries.
  if(v>=316&&v<=351)return u>=325-margin/3.16&&u<=352+margin/3.16;
  return Object.values(gates).some(g=>approachDistance(x,y,g)<g.width+margin);
 }
 function exteriorSolid(x,y){
  if(x<5600||x>8000||y<1200||y>2400)return false;
  return !trailAt(x,y)&&contains(face,...artPixel(x,y));
 }
 // The inset cloth is painted behind actors; only the stone arch overlaps them.
 const foreground=[
  {depth:337,mask:[[315,326],[317,312],[324,301],[334,293],[347,293],[357,299],[365,307],[368,321],[362,319],[357,310],[350,305],[342,304],[335,306],[328,310],[324,323],[323,329]]},
  {depth:351,mask:[[313,319],[324,316],[323,329],[322,349],[316,352],[308,347],[307,337]]},
  {depth:351,mask:[[356,316],[369,317],[375,330],[375,344],[368,351],[359,350],[359,332]]}
 ];
 // Flagstones on the ore terrace use sampled ash-stone colors, not a drawn road ribbon.
 function paintOreTrail(g){
  const road=gates.service.approach;
  for(let i=1;i<road.length-1;i++){
   const [x,y]=road[i-1],[u,v]=road[i],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
   for(let t=2;t<d;t+=3.4){
    for(let side=-1;side<=1;side++){
     const seed=i*578+Math.floor(t*17)+side*41;
     const shift=side*(4+rnd(seed+3)*2)+rnd(seed+1)*2-1;
     const ax=x+dx*t/d-dy*shift/d,ay=y+dy*t/d+dx*shift/d;
     // Let the fork grow out of the existing steps, not cover them.
     if((i===1&&t<13)||rnd(seed+9)<.23)continue;
     const w=2.2+rnd(seed+5)*1.9,h=1.1+rnd(seed+11)*1.2;
     const k=(seed%4+4)%4;
     shape(g,[[ax-w-.4,ay+1],[ax-w*.67,ay-h+.2],[ax+w*.5,ay-h],[ax+w,ay+1],[ax+w*.45,ay+h+.5],[ax-w*.5,ay+h+.5]],'#251e1a78');
     shape(g,[[ax-w,ay+.25],[ax-w*.68,ay-h],[ax+w*.55,ay-h-.15],[ax+w,ay+.35],[ax+w*.47,ay+h-.35],[ax-w*.48,ay+h-.1]],
      ['#7b624888','#9b8058a2','#65523a94','#8e75528a'][k]);
     rect(g,ax-w*.58,ay-h*.76,w*.96,.55,'#b59a6c55');
    }
   }
  }
 }
 function crossing(x0,y0,x1,y1){
  if(y1>=y0||x1<6900||x1>7750||y1<1650||y1>2040)return null;
  for(const g of Object.values(gates)){
   const [u,v,w]=g.threshold,p=artPoint(u,v);
   if(y0<=p.y||y1>p.y)continue;
   const x=x0+(x1-x0)*(y0-p.y)/(y0-y1);
   if(Math.abs(x-p.x)<=w*2400/760)return g;
  }
  return null;
 }
 function atApron(x,y,g){
  const [u,v,w]=g.threshold,p=artPoint(u,v),unit=2400/760;
  // Stay below the walk-through line, on the cleared approach, not on the roof.
  return y>=p.y&&y-p.y<=24*unit&&Math.abs(x-p.x)<=w*unit&&trailAt(x,y);
 }
 function canTapExit(x,y,g){
  const dx=g.inside.x-x,dy=g.inside.y-y,d=Math.hypot(dx,dy);
  if(d>96)return false;
  // A tap must not take a standing player through an intervening wall.
  const n=Math.max(1,Math.ceil(d/8));
  for(let i=1;i<=n;i++)if(!walkable(x+dx*i/n,y+dy*i/n))return false;
  return true;
 }
 function steppedOut(x0,y0,x1,y1){
  if(y0<779&&y1>=779&&Math.abs(x1-638)<38)return gates.great;
  if(x0<1199&&x1>=1199&&Math.abs(y1-555)<32)return gates.service;
  return null;
 }
 function view(width,height,x,y){
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const z=Math.max(.66,Math.min(1.17,Math.min(width/850,height/615)));
  const roomW=WIDTH*z,roomH=HEIGHT*z;
  const fitX=width>=roomW?(width-roomW)/2:clamp(width/2-x*z,width-roomW,0);
  const fitY=height>=roomH?(height-roomH)/2:clamp(height*.48-y*z,height-roomH,0);
  // Permit seeing past the art edge so the actor's head is never stuck under the HUD.
  const labelTop=Math.min(height*.45,Math.max(153,height*.23));
  const safeFeet=Math.min(height*.61,labelTop+116*z);
  const floorFeet=Math.max(safeFeet,height*.74);
  const feet=fitY+y*z;
  const panY=fitY+clamp(feet,safeFeet,floorFeet)-feet;
  const projectedX=fitX+x*z,side=Math.min(width*.22,64);
  const normal={x:fitX+clamp(projectedX,side,width-side)-projectedX,y:panY,z,labelTop};
  if(isolated)return normal;
  const ease=(a,b,n)=>{const k=clamp((n-a)/(b-a),0,1);return k*k*(3-2*k);};
  const into=ease(930,1290,x)*(1-ease(632,710,y));
  const storePan=ease(1220,1360,x)*ease(547,614,y)*(1-ease(1930,1990,x)*(1-ease(630,670,y)));
  const towardStore=(v)=>{
   if(storePan<=0)return v;
   const far=ease(1590,1900,x),scale=z*(1-(width>height?.22:.11));
   const bx=width*.5-(x+94*(1-far))*scale,by=height*.44-y*scale;
   return {x:v.x+(bx-v.x)*storePan,y:v.y+(by-v.y)*storePan,z:v.z+(scale-v.z)*storePan,labelTop};
  };
  if(into<=0)return towardStore(normal);
  // A smooth pull-back and short look-ahead expose the cavern below the span.
  const far=ease(1450,1740,x),lean=(width>height?120:127)*(1-far*.70);
  const scale=z*(1-into*(width>height?.23:.14));
  const vx=Math.min(92,Math.max(width-dungeonWidth()*scale,width*.50-(x+lean*into)*scale));
  const vy=Math.max(height*.34-y*scale,height*(width>height?.42:.47)-y*scale-70);
  return towardStore({x:normal.x+(vx-normal.x)*into,y:normal.y+(vy-normal.y)*into,z:scale,labelTop});
 }
 function inspectLabel(v,width,height,x,y,textWidth){
  const pad=Math.min(width/2,Math.min(textWidth,width-24)/2+12);
  return {x:Math.max(pad,Math.min(width-pad,v.x+x*v.z)),
   y:Math.max(v.labelTop,Math.min(height*.73,v.y+(y-104)*v.z)),
   maxWidth:Math.max(1,width-24)};
 }
 function nearGate(x,y,r=86){
  return Object.values(gates).map(g=>{const p=artPoint(...g.art);return {g,d:Math.hypot(x-p.x,y-p.y)};}).filter(q=>q.d<r).sort((a,b)=>a.d-b.d)[0]?.g||null;
 }
 const rnd=(i)=>{const a=Math.sin(i*71.193+12.814)*48121.197;return a-Math.floor(a);};
 function screenGate(x,y,halfWidth,halfHeight){
  return Object.values(gates).map(g=>{
   const p=artPoint(...g.art);
   return {g,score:((x-p.x)/halfWidth)**2+((y-p.y+60)/halfHeight)**2};
  }).filter(v=>v.score<=1).sort((a,b)=>a.score-b.score)[0]?.g||null;
 }
 function shape(g,points,color){
  g.fillStyle=color;g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
 }
 function stroke(g,points,width,color){
  g.lineJoin='round';g.lineCap='round';g.lineWidth=width;g.strokeStyle=color;g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
 }
 const ellipse=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();};
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 function floorPath(){
  const p=new Path2D();for(const [x,y,w,h] of floor)p.rect(x,y,w,h);return p;
 }
 function paintFloor(g){
  g.fillStyle='#1a151b';g.fillRect(0,0,WIDTH,HEIGHT);
  // Deep outer shadow and broken shelves of basalt, not a flat black box.
  for(let i=0;i<2300;i++){
   const x=rnd(i*7)*WIDTH,y=rnd(i*7+1)*HEIGHT;
   if(area(x,y))continue;
   const k=11+rnd(i*7+2)*35,raise=5+rnd(i*7+3)*13;
   g.fillStyle=['#211d24','#29232a','#342b30','#231e23'][i%4];g.beginPath();
   g.moveTo(x-k,y+raise);g.lineTo(x-8,y-raise);g.lineTo(x+k*.65,y-raise*.6);g.lineTo(x+k,y+raise);g.closePath();g.fill();
  }
  const p=floorPath();g.save();g.clip(p);
  for(let r=0;r<HEIGHT/18;r++)for(let c=-1;c<WIDTH/29;c++){
   const x=29*c+(r%2)*14,y=18*r,zone=area(x+10,y+9);
   const palette=zone==='Great Forge'?['#665048','#5e4b46','#594743','#71574a']:
    zone==='Ore Stores'?['#535050','#5e5a54','#625953','#514e49']:
    zone==='Stonecutters’ Hall'?['#545455','#5d5a58','#62615b','#4f5153']:
    zone==='Pilgrims’ Rest'?['#53484a','#60514a','#65534b','#51464a']:
    zone==='Mess Hall'?['#635348','#64554a','#6a584b','#574940']:
    zone==='Bunkroom'?['#4c4849','#514b4b','#584f4b','#494647']:['#67574f','#5b4e48','#705e51','#62554e'];
   const i=r*73+c,k=Math.floor(rnd(i)*4),w=25+rnd(i+2)*3;
   rect(g,x,y,w,17,palette[k]);rect(g,x+1,y+1,w-2,1,'#c2a08426');rect(g,x+2,y+14,w-4,2,'#241d2455');
   if(rnd(i+4)>.48){rect(g,x+6+rnd(i+5)*12,y+5,4+rnd(i+9)*7,1,'#bba48647');rect(g,x+5,y+11,6,1,'#1f1b2144');}
  }
  for(let i=0;i<1800;i++){
   const x=rnd(i*5+12)*WIDTH,y=rnd(i*5+13)*HEIGHT;
   rect(g,x,y,1+rnd(i*5+14)*5,1,['#1b171f26','#dcc6a934','#2e22284b'][i%3]);
  }
  // Inlaid floor bands run between the workrooms without creating false walls.
  for(const [cx,cy,rx,ry] of [[638,368,135,36],[638,565,89,59],[250,606,88,56],[479,915,45,28]]){
   const ring=[[cx-rx,cy],[cx,cy-ry],[cx+rx,cy],[cx,cy+ry],[cx-rx,cy]];
   stroke(g,ring,5,'#382d2b');stroke(g,ring,1.3,'#ac8b6d');
   for(let i=0;i<4;i++){
    const [ax,ay]=ring[i],[bx,by]=ring[i+1],mx=(ax+bx)/2,my=(ay+by)/2;
    shape(g,[[mx-5,my],[mx,my-4],[mx+5,my],[mx,my+4]],'#ba9873');
   }
  }
  // A woven runner keeps grit off the blankets and visually anchors the sleeping area.
  const runner=[[924,965],[1164,965],[1164,986],[924,986]];
  shape(g,runner,'#674740');rect(g,927,968,234,15,'#865748');rect(g,927,967,234,2,'#ab765b');rect(g,927,983,234,2,'#9e6d56');
  for(let x=940;x<1155;x+=18)shape(g,[[x-6,975],[x,971],[x+6,975],[x,979]],'#c08f66');
  for(const [x,y] of commons.meal){
   ellipse(g,x,y+3,13,6,'#2b2226aa');ellipse(g,x,y,11,6,'#765542');
   rect(g,x-8,y+1,16,2,'#4f3b34');rect(g,x-6,y-3,12,1,'#a67a55');
  }
  g.restore();
  // Trace only real chamber edges so passages are not crossed by fake walls.
  for(const [x,y,w,h] of floor){
   for(let a=0;a<w;a+=12){
    if(!area(x+a+4,y-4)){rect(g,x+a,y-16,12,17,'#282228');rect(g,x+a+1,y-14,11,4,'#655247');}
    if(!area(x+a+4,y+h+3)){rect(g,x+a,y+h,12,7,'#362932');rect(g,x+a,y+h,12,2,'#8c6c59');}
   }
   for(let a=0;a<h;a+=10){
    if(!area(x-3,y+a+4)){rect(g,x-11,y+a,11,10,'#2d262d');rect(g,x-6,y+a+1,3,9,'#654e43');}
    if(!area(x+w+3,y+a+4)){rect(g,x+w,y+a,11,10,'#2d262d');rect(g,x+w+3,y+a+1,3,9,'#594340');}
   }
  }
  for(const [x,y] of lamps){
   const light=g.createRadialGradient(x,y-5,3,x,y-5,77);
   light.addColorStop(0,'#ffad4b48');light.addColorStop(1,'#f4832800');
   g.fillStyle=light;g.fillRect(x-77,y-82,154,154);
  }
  const heat=g.createRadialGradient(641,187,35,641,187,245);
  heat.addColorStop(0,'#f6874138');heat.addColorStop(1,'#ff3c1800');g.fillStyle=heat;g.fillRect(391,92,500,329);
  for(const o of props)paintProp(g,o);
  for(const [x,y] of lamps){
   ellipse(g,x,y+5,12,5,'#271d25aa');
   rect(g,x-4,y-22,8,23,'#2c2629');rect(g,x-8,y-23,16,4,'#83604b');
   rect(g,x-3,y-32,6,12,'#c56f2b');rect(g,x-2,y-28,4,7,'#ffcb60');
  }
  exitArt(g,gates.great.inside.x,gates.great.inside.y,true);
  exitArt(g,gates.service.inside.x,gates.service.inside.y,false);
 }
 function exitArt(g,x,y,vertical){
  g.save();g.translate(x,y);if(!vertical)g.rotate(-Math.PI/2);
  g.fillStyle='#2d231f';g.beginPath();g.ellipse(0,14,51,24,0,Math.PI,Math.PI*2);g.lineTo(51,25);g.lineTo(-51,25);g.closePath();g.fill();
  g.strokeStyle='#aa7953';g.lineWidth=4;g.stroke();
  for(let i=-4;i<=4;i++){rect(g,i*10-3,-3,7,27,'#705038');rect(g,i*10-3,-2,2,24,'#b48962');}
  rect(g,-42,11,84,4,'#c9a289');g.restore();
 }
 function paintProp(g,o){
  const {x,y,w,h,type}=o;
  ellipse(g,x+3,y+7,w*.58,h*.59,'#1d151d93');
  if(type==='smelter'){
   shape(g,[[x-w*.5,y-h*.38],[x-w*.39,y-h*.5],[x+w*.41,y-h*.5],[x+w*.5,y-h*.32],[x+w*.47,y+h*.44],[x-w*.45,y+h*.49]],'#473b49');
   shape(g,[[x-w*.34,y+h*.08],[x-w*.29,y-h*.24],[x-w*.12,y-h*.37],[x+w*.12,y-h*.37],[x+w*.31,y-h*.22],[x+w*.34,y+h*.08]],'#231c29');
   ellipse(g,x,y,22,12,'#cf683c');
  }else if(type==='lava'){
   rect(g,x-w/2-8,y-h/2-8,w+16,h+16,'#251d26');
   rect(g,x-w/2,y-h/2,w,h,'#813522');
   for(let j=0;j<h;j+=4){
    const k=Math.sin(j*.16)*12,hot=j>h*.22&&j<h*.78;
    rect(g,x-w/2+6+k,y-h/2+j,w-14-k*2,4,hot?(j%8?'#e6782f':'#fa8f34'):'#b74d23');
   }
   for(let i=0;i<48;i++){
    const xx=x-w/2+10+rnd(i*6+4)*(w-20),yy=y-h/2+10+rnd(i*6+8)*(h-20);
    rect(g,xx,yy,9+rnd(i)*18,1.5,i%4?'#ffc45e':'#fb982b');
   }
   for(let j=0;j<w;j+=24){rect(g,x-w/2+j,y+h/2,20,6,'#5a453c');rect(g,x-w/2+j,y-h/2-6,20,6,'#6e5850');}
   for(const dx of [-w*.46,-w*.27,0,w*.27,w*.46]){
    const tx=x+dx;
    rect(g,tx-6,y-h/2,12,h,'#362d30');rect(g,tx-4,y-h/2,5,h,'#716058');
    rect(g,tx-8,y-h/2-9,16,10,'#7e6856');rect(g,tx-8,y+h/2-1,16,9,'#655346');
    for(const dy of [-h/2+3,h/2+2])rect(g,tx-2,y+dy,3,3,'#c1a280');
   }
  }else if(type==='messTable'){
   const left=x-w/2,top=y-h/2;
   shape(g,[[left,top+4],[left+w-6,top+4],[left+w,top+22],[left+w,top+h-3],[left+4,top+h],[left,top+h-7]],'#3d302d');
   shape(g,[[left+1,top+2],[left+w-6,top],[left+w-3,top+10],[left+w-3,top+h-8],[left+5,top+h-9],[left+1,top+h-14]],'#896047');
   for(let j=3;j<7;j++)rect(g,left+6,top+j*5,w-13,1,j%2?'#b4845e':'#583c31');
   for(const [i,dx] of [-81,-27,27,81].entries()){
    const u=x+dx;ellipse(g,u,y-6,11,6,'#523e35');
    ellipse(g,u,y-7,9,4,i===3?'#8e7661':'#a58b74');ellipse(g,u,y-7,6,2,'#634a39');
    rect(g,u+12,y-11,5,7,i%2?'#7d8274':'#b28553');
    rect(g,u-14,y+7,13,2,'#b58b60');
   }
   ellipse(g,x-12,y+6,11,4,'#5d402f');ellipse(g,x-12,y+5,8,3,'#be864f');
  }else if(type==='cookHearth'){
   const left=x-w/2,top=y-h/2;
   rect(g,left,top,w,h,'#4d3f3a');rect(g,left+3,top+2,w-6,9,'#92705a');
   rect(g,left+5,top+12,w-10,30,'#2c2223');rect(g,left+7,top+31,w-14,7,'#95442e');
   shape(g,[[x-7,y+7],[x-4,y+2],[x-5,y-2],[x,y-8],[x+3,y-2],[x+7,y],[x+6,y+7]],'#d68038');
   rect(g,x-2,y-1,4,7,'#fbbd56');rect(g,left+2,top+h-10,w-4,7,'#786052');
   ellipse(g,x,top+10,10,5,'#433e3f');ellipse(g,x,top+9,7,3,'#77706a');
  }else if(type==='bunk'){
   const left=x-w/2,top=y-h/2,{tone=0}=o;
   const [wool,edge,weft]=[
    ['#77595c','#4b363b','#ae8174'],['#53645d','#35423e','#8d9d86'],
    ['#635d72','#414052','#9e8f9d'],['#79614a','#4c4034','#b39775']
   ][tone];
   rect(g,left,top,w,h,'#3a2f2c');
   rect(g,left+3,top+3,w-6,h-6,'#90694e');
   rect(g,left+5,top+8,w-10,h-13,'#6d5243');
   rect(g,left+9,top+11,w-18,18,'#c7ab88');rect(g,left+12,top+14,w-24,3,'#e0c5a0');
   rect(g,left+7,top+27,w-14,h-42,edge);rect(g,left+9,top+28,w-18,h-45,wool);
   rect(g,left+10,top+33,w-20,2,weft);rect(g,left+10,top+h-23,w-20,3,weft);
   for(let i=15;i<w-9;i+=9)shape(g,[[left+i,top+50],[left+i+3,top+54],[left+i,top+58],[left+i-3,top+54]],weft);
   rect(g,left+4,top+h-12,w-8,6,'#a57b56');
   for(const dx of [-w*.46,w*.35])rect(g,x+dx,top+h-3,5,5,'#49372e');
  }else if(type==='stone'){
   shape(g,[[x-w*.55,y+5],[x-w*.45,y-h*.43],[x-w*.15,y-h*.66],[x+w*.39,y-h*.54],[x+w*.54,y-h*.15],[x+w*.38,y+h*.46],[x-w*.28,y+h*.47]],'#38353a');
   shape(g,[[x-w*.47,y-h*.12],[x-w*.30,y-h*.58],[x+w*.30,y-h*.56],[x+w*.50,y-h*.20],[x+w*.21,y+h*.06],[x-w*.27,y+h*.1]],'#736762');
   stroke(g,[[x-w*.37,y-h*.35],[x-w*.27,y-h*.49],[x+w*.26,y-h*.48],[x+w*.42,y-h*.22]],1.5,'#a59281');
   stroke(g,[[x-w*.18,y-h*.37],[x+w*.04,y-h*.19],[x+w*.01,y-h*.05],[x+w*.22,y+h*.24]],2,'#50454a');
  }else if(type==='anvil'){
   rect(g,x-24,y-8,48,h*.8,'#5a3c2f');rect(g,x-21,y-8,5,h*.75,'#885a45');
   g.beginPath();g.moveTo(x-w/2,y-20);g.lineTo(x+w/2,y-22);g.lineTo(x+w*.31,y-7);g.lineTo(x+11,y);g.lineTo(x-26,y-4);g.closePath();
   g.fillStyle='#57606a';g.fill();g.strokeStyle='#a8aab0';g.lineWidth=2;g.beginPath();g.moveTo(x-w/2+4,y-20);g.lineTo(x+w/2-2,y-23);g.stroke();
  }else if(type==='trough'){
   rect(g,x-w/2,y-h/2,w,h,'#403039');
   rect(g,x-w/2+4,y-h/2+3,w-8,h-7,'#9e6f52');
   rect(g,x-w/2+9,y-h/2+9,w-18,h-19,'#374e52');
   rect(g,x-w/2+13,y-h/2+14,w-26,3,'#65807c');
   rect(g,x-w/2+19,y-h/2+21,w-41,1,'#9fa59a');
  }else{
   rect(g,x-w/2,y-h/2,w,h,type==='rack'?'#574235':'#76503a');
   rect(g,x-w/2,y-h/2,w,3,'#a97753');
   for(let i=0;i<w;i+=12)rect(g,x-w/2+i,y-h/2+4,1,h-6,'#44322d');
   for(let i=0;i<(type==='ore'?10:6);i++){
    const u=x-w/2+8+rnd(i*11+w)*(w-16),v=y-h/2+5+rnd(i*17+h)*(h-10);
    if(type==='ore'){g.fillStyle=['#35333b','#8c6c54','#ba8253'][i%3];g.beginPath();g.moveTo(u-6,v+2);g.lineTo(u-2,v-5);g.lineTo(u+5,v-4);g.lineTo(u+7,v+2);g.closePath();g.fill();}
    else{rect(g,u-6,v-2,13,4,'#5a5559');rect(g,u-6,v-2,13,1,'#ad998c');}
   }
  }
 }
 // Production-only presentation. The live plan, crew and review painters are never mutated.
 function createLiveArt(doc,ImageCtor){
  const image=(name,w,h)=>{
   const sheet={img:null,w,h};
   const load=attempt=>{
    const img=new ImageCtor();sheet.img=img;img.decoding='async';
    let retryQueued=false;
    const retry=()=>{
     if(retryQueued||attempt>=2)return;
     retryQueued=true;setTimeout(()=>load(attempt+1),750*(attempt+1));
    };
    img.onerror=retry;
    img.onload=()=>{if(img.naturalWidth!==w||img.naturalHeight!==h)retry();};
    img.src='./'+name+(attempt?'&retry='+attempt:'');
   };
   load(0);
   return sheet;
  };
  const architecture=image('ember-chamber-architecture.webp?v=sha-6a888510dae5',680,1700);
  const furniture=image('ember-rooms-fittings.webp?v=sha-ea35d7705e2b',704,352);
  const furnace=image('ember-smelter-review.webp?v=sha-50470787e82b',670,215);
  const materials={
   'Great Forge':{r:3,cast:'#9a4e301e',light:'#ffaa5745'},
   Gatehall:{r:3,cast:'#80513613',light:'#f9a75b42'},
   'Ore Stores':{r:4,cast:'#2c53731f',light:'#f1b98039'},
   'Stonecutters’ Hall':{r:2,cast:'#33425a17',light:'#f5bd7e40'},
   'Pilgrims’ Rest':{r:0,cast:'#73525218',light:'#ffc57346'},
   'Mess Hall':{r:0,cast:'#a674401b',light:'#ffc5734a'},
   Bunkroom:{r:1,cast:'#3959581d',light:'#ffc68a36'},
   'Quarters Gallery':{r:4,cast:'#46556c1d',light:'#ffc3924b'}
  };
  const housingMaterials={
   'Quarters Gallery':materials['Quarters Gallery'],
   'East Mess Hall':{r:0,cast:'#ac674d36',light:'#ffc17870'},
   'East Bunkroom':{r:1,cast:'#3961592c',light:'#ffc68a42'}
  };
  const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const outline=(g,p,w,c)=>stroke(g,p,w,c);
  const aura=(g,x,y,r,a,b='#ff822b00')=>{
   const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,a);gr.addColorStop(1,b);rect(g,x-r,y-r,2*r,2*r,gr);
  };
  const isReady=im=>im.img.complete&&im.img.naturalWidth===im.w&&im.img.naturalHeight===im.h;
  const colorStone=['#443a3d','#3b393e','#41434c','#514038','#3d4150'];
  function backingWall(g,x,y,w,h,row){
   if(isReady(architecture)){g.drawImage(architecture.img,0,row*340+1,680,103,x,y,w,h);return;}
   const v=g.createLinearGradient(0,y,0,y+h);v.addColorStop(0,'#211b28');v.addColorStop(1,colorStone[row]);
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect(g,x,y,w,h,v);
   slabJoints(g,x,y,x+w,y+h,Math.floor(x+y)+145);
   g.restore();
  }
  function ironHearth(g,x,y,w,h){
   g.save();g.translate(x,y);g.scale(w/220,h/77);
   const hood=[[1,74],[14,57],[30,15],[55,7],[165,7],[190,16],[207,57],[219,74]];
   const arch=new Path2D();arch.moveTo(67,73);arch.lineTo(67,53);
   arch.bezierCurveTo(68,14,152,14,153,53);arch.lineTo(153,73);arch.closePath();
   const metal=g.createLinearGradient(0,7,0,77);
   metal.addColorStop(0,'#736260');metal.addColorStop(.4,'#46404e');metal.addColorStop(1,'#28212b');
   shape(g,hood,metal);outline(g,hood.concat([hood[0]]),2.5,'#201823');
   const casing=new Path2D();hood.forEach(([u,v],i)=>i?casing.lineTo(u,v):casing.moveTo(u,v));casing.closePath();
   g.save();g.clip(casing);slabJoints(g,12,5,216,77,402);g.restore();
   g.fillStyle='#211019';g.fill(arch);g.strokeStyle='#9b735f';g.lineWidth=3;g.stroke(arch);
   g.save();g.clip(arch);aura(g,110,74,51,'#f79841ff','#7a2a2800');
   for(let i=0;i<16;i++){
    const u=75+i*4.7,k=rnd(i+18)*22;
    shape(g,[[u-4,74],[u-3,60],[u+3,55-k],[u+6,66],[u+4,74]],i%3?'#eb731e':'#ffd68a');
   }
   g.restore();
   outline(g,[[8,73],[62,73],[64,69]],2,'#a88a76');outline(g,[[155,69],[158,73],[212,73]],2,'#a88a76');
   g.restore();
  }
  const lava=props.find(o=>o.type==='lava');
  const X=lava.x-lava.w/2,Y=lava.y-lava.h/2,L=lava.w,B=lava.h;
  // The upper masonry spans the alcove, while its bearing stays on the existing solid deck.
  const mouth=hearth.x-6;
  const smelt=[mouth-110,hearth.y-68,220,71];
  const spill=[[mouth,hearth.y+1],[mouth+3,hearth.y+24],[hearth.x+13,hearth.y+33],
   [hearth.x+50,hearth.y+33],[hearth.x+66,Y+57],[X+8,Y+57]];
  // Eroded slag ledges hide the ruler-straight edge without moving the hazard.
  const basinBank=[
   [X+3,Y+14],[X+24,Y+7],[X+58,Y+11],[X+83,Y+5],[X+113,Y+9],
   [X+163,Y+5],[X+193,Y+8],[X+221,Y+6],[X+260,Y+10],[X+300,Y+7],[X+330,Y+13],
   [X+L-4,Y+20],[X+L-8,Y+B-17],[X+L-30,Y+B-10],[X+275,Y+B-6],[X+229,Y+B-11],
   [X+189,Y+B-7],[X+151,Y+B-11],[X+104,Y+B-5],[X+71,Y+B-8],[X+36,Y+B-7],[X+5,Y+B-15]
  ];
  const molten=new Path2D();basinBank.forEach(([x,y],i)=>i?molten.lineTo(x,y):molten.moveTo(x,y));molten.closePath();
  function slabJoints(g,x,y,r,b,seed,grain=false){
   // Broken courses read as fitted flagstones, not a repeating stack of brick rectangles.
   let row=0;
   for(let yy=y-29;yy<b;row++){
    const k=seed+row*113,h=28+Math.floor(rnd(k)*19);
    let xx=x-68-Math.floor(rnd(k+2)*42);
    for(let i=0;xx<r;i++){
     const q=k+i*19,w=48+Math.floor(rnd(q+3)*54),j=2+rnd(q+6)*5;
     const tile=[[xx+2,yy+j],[xx+9,yy+2],[xx+w-10,yy+2+rnd(q+1)*4],[xx+w-3,yy+7],
      [xx+w-2,yy+h-7],[xx+w-8,yy+h-2],[xx+10,yy+h-2-rnd(q+2)*3],[xx+2,yy+h-6]];
     shape(g,tile,['#11101c21','#eed6b619','#b3a88f0e','#07081432','#e1b78a0c'][i%5]);
     outline(g,tile.concat([tile[0]]),2.5,'#231b25a8');
     outline(g,[tile[7],tile[0],tile[1],tile[2]],1.3,'#c5aa897a');
     outline(g,[tile[3],tile[4],tile[5],tile[6]],1.2,'#211823ab');
     if(grain){
      for(let j=0;j<5;j++){
       const n=q+j*37,px=xx+13+rnd(n+2)*(w-31),py=yy+10+rnd(n+5)*(h-19);
       outline(g,[[px-3,py],[px,py-1.4],[px+2+rnd(n+7)*4,py+.8]],.9,j%3?'#18161f64':'#c0a59348');
      }
     }
     xx+=w;
    }
    yy+=h;
   }
  }
  function flags(g,areasByRoom=westFloor,byMaterial=materials,details=true){
   const all=floorPath();
   // Each union is rendered once so the joins between a hall and its throat cannot double tint.
   for(const [id,m] of Object.entries(byMaterial)){
    const areas=areasByRoom.filter(q=>q[4]===id);
    if(!areas.length)continue;
    const x=Math.min(...areas.map(a=>a[0])),y=Math.min(...areas.map(a=>a[1]));
    const r=Math.max(...areas.map(a=>a[0]+a[2])),b=Math.max(...areas.map(a=>a[1]+a[3]));
    const cut=new Path2D();areas.forEach(a=>cut.rect(...a.slice(0,4)));
    g.save();g.clip(cut);rect(g,x,y,r-x,b-y,isReady(architecture)?'#2b2731':colorStone[m.r]);
    // Keep the scale of real laid stone consistent between rooms. Flip alternate panels.
    const tw=514,th=178;
    if(isReady(architecture))for(let j=0,yy=y;yy<b;j++,yy+=th)for(let i=0,xx=x;xx<r;i++,xx+=tw){
     g.save();if((i+j)%2){g.translate(xx*2+tw,0);g.scale(-1,1);}
     g.drawImage(architecture.img,2,m.r*340+110,676,228,xx,yy,tw,th);g.restore();
    }
    rect(g,x,y,r-x,b-y,m.cast);
    slabJoints(g,x,y,r,b,71+m.r*181+Math.floor(x),!isReady(architecture));g.restore();
   }
   if(!details)return;
   g.save();g.clip(all);
   // Abraded centre aisle and wheel marks are colour wear, not barriers.
   const burn=g.createLinearGradient(532,0,744,0);burn.addColorStop(0,'#edbd8600');burn.addColorStop(.52,'#edbd861a');burn.addColorStop(1,'#edbd8600');
   rect(g,532,310,212,473,burn);
   for(const y of [545,568]){
    outline(g,[[825,y],[919,y+2],[1026,y-2],[1132,y],[1205,y]],2,'#1a1b204e');
    outline(g,[[825,y+1],[919,y+3],[1026,y-1],[1132,y+1],[1205,y+1]],.9,'#a89b8270');
   }
   for(const [x,y,w,c] of [[638,623,65,'#a9815a'],[638,365,95,'#b88c5c'],[480,941,40,'#8e7967']]){
    const p=[[x-w,y],[x-w*.35,y-13],[x+w*.40,y-13],[x+w,y],[x+w*.35,y+13],[x-w*.40,y+13],[x-w,y]];
    outline(g,p,3,'#231c26aa');outline(g,p,1.4,c);
    for(const n of [-.48,0,.48])shape(g,[[x+w*n-4,y],[x+w*n,y-4],[x+w*n+4,y],[x+w*n,y+4]],c);
   }
   for(let i=0;i<220;i++){
    const x=WIDTH*rnd(i*8+908),y=HEIGHT*rnd(i*8+910);
    if(!area(x,y))continue;
    outline(g,[[x-2,y+1],[x,y-1],[x+3+rnd(i+24)*5,y+1]],.8,i%4?'#160e1536':'#e6c9a051');
   }
   g.restore();
  }
  function vaults(g){
   // Only rock above walkable squares can take a facade. Doorways/passages stay open.
   const notFloor=new Path2D();
   for(let y=0;y<HEIGHT;y++){
    let spans=[[0,WIDTH]];
    for(const [x,t,w,h] of floor)if(y>=t&&y<t+h)spans=spans.flatMap(([l,r])=>x>=r||x+w<=l?[[l,r]]:[[l,Math.min(r,x)],[Math.max(l,x+w),r]].filter(([a,b])=>b>a));
    for(const [l,r] of spans)notFloor.rect(l,y,r-l,1);
   }
   g.save();g.clip(notFloor);
   for(const [x,y,w,h,id] of floor){
    if(!materials[id]||w<180||h<120)continue;
    const band=Math.min(68,Math.floor(w*.21)),row=materials[id].r;
    backingWall(g,x,y-band,w,band,row);
    const top=g.createLinearGradient(0,y-band,0,y-band+22);
    top.addColorStop(0,'#1b1723');top.addColorStop(1,'#1b172300');rect(g,x,y-band,w,22,top);
   }
   g.restore();
   // Shaded cut edges have chipped bevels and do not project into the walk lanes.
   for(const [x,y,w,h] of floor){
    for(let u=0;u<w;u+=12){
     const k=x+u;
     if(!area(k+6,y+h+2)){rect(g,k,y+h,Math.min(w-u,12),5,'#221b27');outline(g,[[k+1,y+h],[k+5,y+h+1],[k+11,y+h]],.9,'#8b726b');}
    }
    for(let u=0;u<h;u+=13){
     const k=y+u;
     if(!area(x-3,k+6))rect(g,x-5,k,5,Math.min(h-u,13),'#221d28');
     if(!area(x+w+3,k+6))rect(g,x+w,k,6,Math.min(h-u,13),'#211924');
    }
   }
  }
  function lamp(g,x,y){
   const id=area(x,y),l=(materials[id]||housingMaterials[id])?.light||'#f4ad6545';
   aura(g,x,y-15,75,l);
   ellipse(g,x,y+4,14,5,'#14101b8c');
   shape(g,[[x-5,y+4],[x-6,y-19],[x-11,y-24],[x-8,y-32],[x+8,y-32],[x+11,y-24],[x+6,y-19],[x+5,y+4]],'#2a252f');
   outline(g,[[x-5,y+2],[x-4,y-17],[x-8,y-24]],2,'#85705d');
   shape(g,[[x-10,y-26],[x-7,y-22],[x+7,y-22],[x+11,y-26],[x+8,y-30],[x-8,y-30]],'#766051');
   ellipse(g,x,y-30,7.5,3,'#251b22');
   shape(g,[[x-4,y-29],[x-6,y-35],[x-2,y-42],[x,y-49],[x+2,y-42],[x+6,y-35],[x+4,y-29]],'#d96932');
   shape(g,[[x-3,y-30],[x-2,y-36],[x+1,y-42],[x+3,y-35],[x+3,y-30]],'#ffc771');
   ellipse(g,x,y-31,1.5,2.6,'#fff2b3');
   for(const d of [-4,4])ellipse(g,x+d,y-25,1.3,1.1,'#c3a284');
  }
  function timber(g,o){
   const {x,y,w,h}=o;
   const shelf=o.type==='rack',ore=o.type==='ore';
   const top=[[x-w*.48,y-h*.38],[x-w*.35,y-h*.61],[x+w*.41,y-h*.57],[x+w*.5,y-h*.30],[x+w*.46,y+h*.07],[x-w*.48,y+h*.08]];
   shape(g,[[x-w*.48,y-h*.09],[x+w*.46,y-h*.09],[x+w*.47,y+h*.38],[x+w*.41,y+h*.52],[x-w*.44,y+h*.52]],'#3c2931');
   shape(g,top,shelf?'#704f3e':'#8d674c');
   outline(g,[[x-w*.43,y-h*.39],[x-w*.33,y-h*.53],[x+w*.39,y-h*.49]],1.6,'#c29667');
   for(let i=0;i<11;i++){
    const u=i/12,v=y-h*.34+rnd(i+x)*h*.38;
    outline(g,[[x-w*.42+u*w*.50,v],[x-w*.25+u*w*.51,v-1.5],[x-w*.09+u*w*.54,v+1]],.7,i%3?'#51302b85':'#c3996d9d');
   }
   for(const u of [x-w*.39,x+w*.35]){
    shape(g,[[u-4,y+h*.10],[u+4,y+h*.10],[u+4,y+h*.56],[u-4,y+h*.57]],'#503232');
    outline(g,[[u-3,y+h*.13],[u-3,y+h*.53]],1.5,'#9e6c53');
    ellipse(g,u,y+h*.16,1.7,1.3,'#cdaf86');
   }
   if(ore){
    for(let i=0;i<11;i++){
     const u=x+(rnd(i*5+x)-.5)*w*.72,v=y-h*.18+(rnd(i*7+y)-.5)*h*.35,k=3+rnd(i+200)*4;
     shape(g,[[u-k,v+3],[u-k*.6,v-3],[u+1,v-4],[u+k,v],[u+k*.6,v+4]],i%4?'#5e5a63':'#8a6760');
     outline(g,[[u-k*.65,v-1],[u+1,v-3],[u+k*.65,v]],.8,'#b7a18e');
    }
   }else{
    for(let i=0;i<(shelf?5:3);i++){
     const u=x+(i-(shelf?2:1))*w*.15,v=y-h*.2+(i%2)*6;
     outline(g,[[u-7,v+5],[u+1,v-4]],2.5,'#4e3630');
     shape(g,[[u-2,v-5],[u+4,v-9],[u+8,v-6],[u+3,v]],i%2?'#736d73':'#959096');
     outline(g,[[u-1,v-5],[u+4,v-8],[u+6,v-7]],.85,'#d4b6a0');
    }
   }
  }
  function propsArt(g,objects=westProps,stops=commons.meal,shop=false){
   const fit=(u,v,sw,sh,x,y,w,h)=>g.drawImage(furniture.img,u,v,sw,sh,x,y,w,h);
   for(const o of objects){
    const {x,y,w,h,type}=o;
    if(type==='lava'||type==='smelter')continue;
    ellipse(g,x+2,y+h*.39,w*.56,h*.23,'#140f1f91');
    if(shop&&type==='messTable'){
     // Keep exactly the old table's footprint. A wool runner and iron-bound
     // facing are distinct from the old bowls and seating.
     const a=x-w/2,b=x+w/2;
     shape(g,[[a+5,y-19],[b-7,y-20],[b,y+11],[b-5,y+30],[a+5,y+30],[a,y+11]],'#38292b');
     shape(g,[[a+5,y-18],[b-7,y-19],[b,y+9],[a,y+9]],'#9a674d');
     shape(g,[[a+9,y-15],[b-10,y-16],[b-4,y+7],[a+5,y+7]],'#664239');
     shape(g,[[a+19,y-14],[b-21,y-15],[b-15,y+7],[a+14,y+7]],'#345352');
     for(const d of [-1,6])outline(g,[[a+15,y+d],[b-15,y+d]],1,'#a23e40');
     for(let i=0;i<14;i++)outline(g,[[a+20+i*14,y+14],[a+19+i*14,y+27]],1,'#764d3c');
     for(const u of [a+8,x,b-8]){
      outline(g,[[u,y+7],[u,y+28]],3,'#665751');
      ellipse(g,u,y+13,1.7,1.7,'#dbab73');
     }
     shape(g,[[x-14,y+13],[x,y+11],[x+14,y+13],[x+14,y+23],[x,y+26],[x-14,y+23]],'#543832');
     outline(g,[[x-6,y+21],[x,y+15],[x+6,y+21]],1.2,'#d9a768');
    }else if(shop&&type==='bunk'){
     timber(g,{...o,type:'rack'}); // old bed solidity unchanged
     for(let q=-1;q<=1;q++){
      const xx=x+q*19;
      shape(g,[[xx-7,y-28],[xx+7,y-28],[xx+8,y+21],[xx-8,y+21]],q===0?'#624a40':'#6f543e');
      outline(g,[[xx-6,y-27],[xx+6,y-27],[xx+7,y+19]],1,'#aa865f');
     }
     for(const v of [y-31,y+11])outline(g,[[x-28,v],[x+28,v]],3,'#4c4044');
    }else if(type==='messTable'&&isReady(furniture))fit(0,0,422,156,x-w*.50,y-h*.55,w,63);
    else if(type==='bunk'){
     if(isReady(furniture))fit(204+120*(o.tone||0),158,116,192,x-w*.55,y-h*.53,w*1.10,h*1.08);
     else{
      const left=x-w*.45,right=x+w*.45,top=y-h*.50,bottom=y+h*.46;
      const posts=[[left-2,top],[right,top+2],[right+4,bottom],[left-2,bottom+3]];
      shape(g,posts,'#6b4b42');outline(g,posts.concat([posts[0]]),2,'#2e2530');
      const quilt=[[left+6,top+8],[right-5,top+8],[right-1,bottom-10],[left+4,bottom-7]];
      shape(g,quilt,['#496059','#6f4945','#576174'][o.tone||0]);
      ellipse(g,x,top+13,w*.26,7,'#b4a38d');
      for(let yy=top+24;yy<bottom-9;yy+=7)outline(g,[[left+6,yy],[x,yy+1],[right-4,yy]],1.1,'#be9b8080');
      for(const u of [left,right])outline(g,[[u,top-2],[u,bottom+4]],2,'#b68a68');
     }
    }
    else if(o.label==='Half-carved keystone'&&isReady(furniture))fit(0,158,202,173,x-w*.52,y-h*.78,w*1.04,59);
    else if(o.label==='Blanket chest'&&isReady(furniture))fit(424,0,252,156,x-25,y-31,50,34);
    else if(type==='anvil'){
     shape(g,[[x-22,y-4],[x+22,y-4],[x+28,y+17],[x+16,y+21],[x-23,y+19],[x-28,y+11]],'#51403e');
     outline(g,[[x-23,y+5],[x-18,y+14],[x+20,y+16]],2,'#99806b');
     shape(g,[[x-55,y-21],[x-23,y-28],[x+51,y-27],[x+56,y-22],[x+42,y-11],[x+17,y-8],[x+12,y+3],[x-16,y+4],[x-26,y-8]],'#414552');
     shape(g,[[x-55,y-21],[x-22,y-28],[x+51,y-27],[x+55,y-22],[x+25,y-18],[x-24,y-17]],'#9b9599');
     outline(g,[[x-39,y-24],[x-21,y-27],[x+46,y-26]],1.5,'#d3ba9d');
    }else if(type==='trough'){
     ellipse(g,x,y+4,w*.51,h*.49,'#624637');ellipse(g,x,y-4,w*.51,h*.42,'#a38062');
     ellipse(g,x,y-4,w*.40,h*.31,'#31464d');ellipse(g,x-2,y-4,w*.34,h*.20,'#537075');
     outline(g,[[x-17,y-6],[x-6,y-8],[x+15,y-6]],1.1,'#b3bfaa');
    }else if(type==='cookHearth'){
     if(isReady(furnace))g.drawImage(furnace.img,235,30,205,146,x-w*.56,y-h*.48,w*1.12,h*.89);
     else ironHearth(g,x-w*.56,y-h*.48,w*1.12,h*.89);
    }else if(type==='stone'){
     shape(g,[[x-w*.51,y+5],[x-w*.35,y-h*.42],[x+w*.13,y-h*.49],[x+w*.46,y-h*.30],[x+w*.49,y+3],[x+w*.31,y+h*.38],[x-w*.33,y+h*.42]],'#514b56');
     shape(g,[[x-w*.47,y+4],[x-w*.33,y-h*.40],[x+w*.11,y-h*.48],[x+w*.44,y-h*.28],[x+w*.22,y-h*.01],[x-w*.16,y+9]],'#777078');
     outline(g,[[x-w*.38,y-4],[x-w*.30,y-h*.35],[x+w*.10,y-h*.45],[x+w*.33,y-h*.33]],1.3,'#aba097');
     outline(g,[[x-w*.25,y-h*.24],[x-w*.08,y-h*.03],[x+w*.07,y-h*.10],[x+w*.24,y+h*.21]],1.1,'#423d49');
    }else timber(g,o);
   }
   for(const [x,y] of stops){
    ellipse(g,x,y+3,12,5,'#1d16207c');ellipse(g,x,y,11,6,'#755447');
    outline(g,[[x-8,y-1],[x-3,y-4],[x+5,y-4],[x+9,y-2]],1.7,'#b68866');
   }
  }
  function rim(g){
   for(const y of [Y-7,Y+B-3])for(let i=0;i<12;i++){
    const x=X-5+i*30;
    shape(g,[[x,y+4],[x+4,y],[x+26,y+1],[x+29,y+3],[x+26,y+10],[x+2,y+10]],i%3?'#59414a':'#624b4f');
    outline(g,[[x+2,y+4],[x+7,y+1],[x+25,y+2]],1.35,'#a47762');
    outline(g,[[x+3,y+9],[x+25,y+9]],1,'#211c29');
   }
  }
  function stoneDuct(g){
   // A hot open inlet near the plinth; a load-bearing grate crosses the old footway.
   outline(g,spill,26,'#28212b');
   outline(g,spill,18,'#665054');
   outline(g,spill,10,'#482e31');
   outline(g,spill.slice(0,4),6,'#be583a');
   outline(g,spill.slice(0,4),2,'#f5965f');
   const y=Y+57, start=hearth.x+63, end=X-4;
   for(let x=start;x<end;x+=7){
    shape(g,[[x,y-9],[x+5,y-9],[x+4,y+9],[x-1,y+9]],'#3f3740');
    outline(g,[[x,y-8],[x-1,y+8]],.85,'#a18171');
   }
   outline(g,[[start-2,y-10],[end,y-10]],2,'#9b7060');
   outline(g,[[start-2,y+10],[end,y+10]],2,'#392a33');
  }
  function furnaceArt(g){
   const {x,y,w,h}=hearth;
   const deck=[[x-w*.5,y-h*.40],[x-w*.40,y-h*.5],[x+w*.39,y-h*.5],[x+w*.5,y-h*.40],
     [x+w*.5,y+h*.41],[x+w*.42,y+h*.5],[x-w*.44,y+h*.5],[x-w*.5,y+h*.40]];
   ellipse(g,x,y+h*.42,w*.53,h*.23,'#1b172495');
   shape(g,deck,'#4d4655');
   const plinth=new Path2D();deck.forEach(([u,v],i)=>i?plinth.lineTo(u,v):plinth.moveTo(u,v));plinth.closePath();
   g.save();g.clip(plinth);
   if(isReady(architecture))g.drawImage(architecture.img,29,4*340+132,325,168,x-w/2,y-h/2,w,h);
   else{rect(g,x-w/2,y-h/2,w,h,colorStone[4]);slabJoints(g,x-w/2,y-h/2,x+w/2,y+h/2,283);}
   const bevel=g.createLinearGradient(0,y-h/2,0,y+h/2);
   bevel.addColorStop(0,'#2d20277c');bevel.addColorStop(.70,'#cf96661f');bevel.addColorStop(1,'#251923c7');
   rect(g,x-w/2,y-h/2,w,h,bevel);g.restore();
   outline(g,deck.concat([deck[0]]),3,'#2e252f');
   outline(g,[[x-w*.42,y+h*.35],[x-w*.18,y+h*.38],[x+w*.13,y+h*.37],[x+w*.39,y+h*.35]],1.7,'#af8f7c');
   for(let i=0;i<8;i++){
    const u=x-w*.42+i*w*.104,v=y+h*.44-(i%3)*2,k=4+rnd(i*19+411)*5;
    outline(g,[[u,v+2],[u+k,v-3],[u+k+5,v-2]],1.15,i%3?'#957d72':'#74646b');
   }
   aura(g,x,y+8,72,'#f6883d67');
   if(isReady(furnace))g.drawImage(furnace.img,...smelt);
   else ironHearth(g,...smelt);
  }
  let floorCanvas=null,shopCanvas=null,eastCanvas=null,framesPainted=0,renderMask=-1;
  const artMask=()=>Number(isReady(architecture))+2*Number(isReady(furniture))+4*Number(isReady(furnace));
  function updateArtLayers(){
   const mask=artMask();
   if(mask===renderMask)return;
   for(const layer of [floorCanvas,shopCanvas,eastCanvas])if(layer)layer.width=0;
   floorCanvas=shopCanvas=eastCanvas=null;renderMask=mask;
  }
  function bake(shop=false){
   const baking=doc.createElement('canvas');baking.width=WIDTH*1.5;baking.height=HEIGHT*1.5;
   const g=baking.getContext('2d');g.scale(1.5,1.5);g.imageSmoothingEnabled=true;
   rect(g,0,0,WIDTH,HEIGHT,'#1b1723');
   // Irregular rock faces below the architecture; low contrast keeps open routes obvious.
   for(let i=0;i<870;i++){
    const x=rnd(i*5+19)*WIDTH,y=rnd(i*5+20)*HEIGHT,w=13+rnd(i*5+22)*34,h=4+rnd(i*5+23)*21;
    if(area(x,y))continue;
    shape(g,[[x-w,y+1],[x-w*.38,y-h],[x+w*.20,y-h*.82],[x+w,y+h*.12],[x+w*.53,y+h*.66],[x-w*.45,y+h*.62]],['#26222e','#292333','#221e2b','#242131'][i%4]);
    if(i%3===0)outline(g,[[x-w*.65,y-1],[x-w*.33,y-h+1],[x+w*.16,y-h*.82]],1,'#57435651');
   }
   flags(g);vaults(g);
   aura(g,lava.x,lava.y,244,'#f4743c58');aura(g,634,291,117,'#e9974f35');aura(g,835,307,74,'#b6d8d138','#2c939700');
   for(const [x,y] of westLamps)lamp(g,x,y);
   propsArt(g,westProps,shop?[]:commons.meal,shop);
   const current=g.createLinearGradient(X,Y,X,Y+B);current.addColorStop(0,'#6f2726');current.addColorStop(.47,'#dc6732');current.addColorStop(1,'#7d2c26');
   rect(g,X,Y,L,B,'#35252b');rim(g);
   stoneDuct(g);furnaceArt(g);
   shape(g,basinBank,'#663a35');
   g.save();g.clip(molten);rect(g,X,Y,L,B,current);g.restore();
   outline(g,basinBank.slice(0,12),1.5,'#ffb26d77');
   outline(g,basinBank.slice(12),1.2,'#ff9a5c55');
   exitArt(g,gates.great.inside.x,gates.great.inside.y,true);
   exitArt(g,gates.service.inside.x,gates.service.inside.y,false);
   if(shop)shopCanvas=baking;else floorCanvas=baking;
  }
  function paintFloorLayer(g,shop=false){
   updateArtLayers();
   if(shop?!shopCanvas:!floorCanvas)bake(shop);
   g.imageSmoothingEnabled=true;g.drawImage(shop?shopCanvas:floorCanvas,0,0,WIDTH,HEIGHT);
   return true;
  }
  function paintMotion(g,clock,reduce){
   if(!floorCanvas&&!shopCanvas)return;
   const tick=reduce?0:clock;
   g.save();g.clip(molten);
   for(let j=0;j<7;j++){
    const line=[];
    for(let k=0;k<=L+12;k+=14)line.push([X+k,Y+13+j*10+Math.sin(k*.042-tick*.0038+j*.82)*4+Math.sin(k*.019+j)*3]);
    outline(g,line,4+j%2,['#a53d2c','#ef843f','#e76436','#fa9c4e','#e67639','#bc482e','#983229'][j]);
   }
   for(let i=0;i<34;i++){
    const u=X+(rnd(i*11+141)*L+tick*(.031+rnd(i*19)*.016))%L;
    const v=Y+9+rnd(i*11+143)*(B-21)+Math.sin(tick*.0025+i)*2.8;
    const w=3+rnd(i*7)*19;
    outline(g,[[u-w,v+1],[u-4,v-1],[u+1,v]],i%4?1.2:2.2,i%5?'#ffad63b8':'#ffe096e0');
   }
   for(let i=0;i<8;i++){
    const u=X+(rnd(i*17+33)*L+tick*.023)%L,v=Y+13+rnd(i*19+78)*(B-26),w=5+rnd(i*13+29)*11;
    shape(g,[[u-w,v],[u-w*.4,v-4],[u+w*.68,v-2],[u+w,v+1],[u+w*.4,v+4],[u-w*.36,v+3]],'#7f302c');
    outline(g,[[u-w,v],[u-w*.4,v-4],[u+w*.68,v-2]],1,'#ee8150');
   }
   g.restore();
   if(!reduce){
    // Only sparks over the furnace and short glints under the grated duct, not on the floor.
    g.save();g.beginPath();g.rect(mouth-28,hearth.y-67,68,68);g.clip();
    for(let i=0;i<10;i++){
     const t=(tick*.00073+i*.373)%1,x=mouth+(rnd(i*7)-.5)*(30+t*44)+Math.sin(i+t*6)*3,y=hearth.y-9-t*(45+rnd(i+709)*22);
     const a=(1-t)*.65;
     ellipse(g,x,y,i%3?1.2:2,i%3?1.1:1.7,'rgba(255,'+(i%3?174:217)+',105,'+a+')');
    }
    g.restore();
    const y=Y+57,start=hearth.x+65;
    for(let i=0;i<4;i++){
     const u=start+((tick*.059+i*28)%(X-start-3));
     outline(g,[[u,y-1],[u+1.1,y+2]],.9,'#e98e57a8');
    }
   }
   framesPainted++;
  }
  function paintHousingLayer(g){
   updateArtLayers();
   const box=housingBounds;
   if(!eastCanvas){
    eastCanvas=doc.createElement('canvas');eastCanvas.width=box.w;eastCanvas.height=box.h;
    const q=eastCanvas.getContext('2d');q.translate(-box.x,-box.y);q.imageSmoothingEnabled=true;
    const walkDeck=new Path2D();
    for(const [x,y,w,h] of housingFloors)walkDeck.rect(x,y,w,h);
    // Paint foundations outside the *true* floor union, but keep the shared
    // balcony open wherever the entrance meets its old stone deck.
    const rockOnly=new Path2D();
    for(let yy=box.y;yy<box.y+box.h;yy++){
     let spans=[[box.x,box.x+box.w]];
     for(const [x,y,w,h] of floor){
      if(yy<y||yy>=y+h)continue;
      spans=spans.flatMap(([l,r])=>x>=r||x+w<=l?[[l,r]]:
       [[l,Math.min(r,x)],[Math.max(l,x+w),r]].filter(([a,b])=>b>a));
     }
     for(const [l,r] of spans)rockOnly.rect(l,yy,r-l,1);
    }
    q.save();q.clip(rockOnly);
    // Angular host rock holds the built plinths. Keep it darker than walkable
    // stone and irregular at the outer outline, so the rooms are not floaters.
    const cliff=[[1901,127],[1910,105],[1931,105],[1938,88],[1994,75],
     [2047,65],[2095,69],[2147,56],[2203,69],[2258,74],[2293,105],
     [2303,152],[2299,202],[2303,262],[2300,337],[2305,410],[2300,475],
     [2305,527],[2295,575],[2276,610],[2242,619],[2143,619],[2088,611],
     [1980,619],[1910,598],[1890,566],[1877,510],[1887,450],[1869,402],
     [1890,365],[1883,334],[1891,287],[1899,244],[1894,210]];
    const mass=new Path2D();
    cliff.forEach(([x,y],i)=>i?mass.lineTo(x,y):mass.moveTo(x,y));mass.closePath();
    q.save();q.clip(mass);
    const mantle=q.createLinearGradient(1880,100,2260,576);
    mantle.addColorStop(0,'#2e2533');mantle.addColorStop(.57,'#37303d');mantle.addColorStop(1,'#27212d');
    rect(q,1869,54,438,568,mantle);
    for(let i=0;i<92;i++){
     const k=782+i*19,x=1873+rnd(k)*433,y=61+rnd(k+7)*558,w=13+rnd(k+14)*47,h=7+rnd(k+18)*27;
     shape(q,[[x-w,y],[x-w*.50,y-h*.78],[x+w*.24,y-h],[x+w,y-1],
      [x+w*.40,y+h*.81],[x-w*.32,y+h]],['#50404b6d','#1b19267c','#63505826','#3027379d'][i%4]);
     if(i%3===0)outline(q,[[x-w*.81,y-2],[x-w*.46,y-h*.69],[x+w*.14,y-h*.81]],1,'#8b665a62');
    }
    q.restore();
    for(const [x,y,w,h,id] of housingFloors){
     const b=y+h,m=housingMaterials[id];
     shape(q,[[x,b-2],[x+w,b-2],[x+w,b+15],[x+w-22,b+41],[x+22,b+39],[x,b+20]],'#39303b');
     outline(q,[[x+4,b+3],[x+w-5,b+3]],3,'#96644e');
     outline(q,[[x+17,b+34],[x+w-18,b+36]],1.4,'#301e29');
     for(let xx=x+18;xx<x+w-11;xx+=rnd(xx)*19+20)
      outline(q,[[xx,b+5],[xx+2,b+13],[xx+5,b+28]],1.6,'#211c2a8d');
     if(w>180){
      const t=y-59;
      backingWall(q,x,t,w,59,m.r);
      const lip=q.createLinearGradient(0,t,0,t+36);
      lip.addColorStop(0,'#231829e8');lip.addColorStop(1,'#39232b00');rect(q,x,t,w,36,lip);
     }
    }
    q.restore();
    flags(q,housingFloors,housingMaterials,false);
    q.save();q.clip(walkDeck);
    // A recessed brass threshold joins the arch and floor instead of adding
    // a false blocked door. Rugs do not influence walking or navigation.
    const passage=[[1906,186],[1921,180],[1937,186],[1921,199]];
    shape(q,passage,'#a9815346');outline(q,passage.concat([passage[0]]),1.2,'#cda57586');
    for(const [x,y,w,h] of [[2018,247,169,33],[1961,381,196,35],[2205,325,63,24]]){
     const edge=[[x+4,y],[x+w-6,y],[x+w,y+h*.53],[x+w-8,y+h],[x+7,y+h],[x,y+h*.47]];
     shape(q,edge,'#3d323cb4');outline(q,edge.concat([edge[0]]),2,'#a0765f');
     outline(q,[[x+12,y+h*.5],[x+w-13,y+h*.5]],1.2,'#815a54');
     for(let xx=x+14;xx<x+w-10;xx+=16)
      outline(q,[[xx-4,y+h*.50],[xx,y+6],[xx+4,y+h*.50],[xx,y+h-6],[xx-4,y+h*.5]],.9,'#b08b6b8d');
    }
    aura(q,1954,250,125,'#ff95576d');aura(q,2145,183,91,'#ffd3864a');aura(q,2120,490,108,'#b38f7544');
    for(const [x,y] of housingLamps)lamp(q,x,y);
    propsArt(q,housingProps,housingCommons.meal);
    q.restore();
   }
   g.save();g.imageSmoothingEnabled=true;g.drawImage(eastCanvas,box.x,box.y);g.restore();
   return true;
  }
  return {paintFloorLayer,paintMotion,paintHousingLayer,ready:()=>renderMask===7&&!!(floorCanvas||shopCanvas),frameCount:()=>framesPainted};
 }
 function createVaultArt(doc,ImageCtor){
 if(isolated)return null;
 const decks=vaultDecks,measure={x:1032,y:0,w:908,h:766};
 const art=new ImageCtor();art.decoding='async';art.src='./ember-vault-backdrop.webp?v=sha-cb2ebd4703fc';
 const R=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 const P=(g,points,color)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();};
 const L=(g,points,w,color)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=color;g.stroke();};
 const rand=i=>{const n=Math.sin(i*31.127+8.01)*24757.49;return n-Math.floor(n);};
 const ease=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
 function halo(g,x,y,r,a,b){
  const f=g.createRadialGradient(x,y,5,x,y,r);f.addColorStop(0,a);f.addColorStop(1,b);
  R(g,x-r,y-r,r*2,r*2,f);
 }
 const vaultClip=new Path2D(),floorClip=new Path2D();
 // Do not touch the bytes of the existing Ore Stores and living-quarters painting.
 vaultClip.rect(1032,0,908,401);vaultClip.rect(1249,401,691,365);
 for(const [x,y,w,h] of decks)floorClip.rect(x,y,w,h);
 function fallback(g){
  R(g,1032,0,908,766,'#181521');
  for(let j=0;j<14;j++){
   const x=1030+j*68,q=40+rand(j*7)*67,y=rand(j*17)*80;
   P(g,[[x,y],[x+q*.62,y-11],[x+q,y+20],[x+q,y+500],[x+q*.54,y+575],[x,y+524]],['#352c3b','#2d2534','#43313c','#2b2635'][j%4]);
   L(g,[[x+5,y+20],[x+12,y+78],[x+8,y+441]],2,'#79605a58');
  }
  P(g,[[1147,258],[1310,253],[1531,208],[1828,276],[1940,365],[1940,748],[1290,756],[1255,624]],'#9d3222');
  P(g,[[1274,308],[1460,255],[1624,242],[1918,333],[1940,420],[1940,637],[1691,680],[1308,615]],'#d14d24');
  for(const [x,y,w] of [[1367,119,23],[1504,64,43],[1750,135,28]]){
   P(g,[[x,y],[x+w,y-7],[x+w+5,y+290],[x+8,y+310]],'#dc582b');
   L(g,[[x+w*.28,y],[x+w*.5,y+130],[x+w*.44,y+230],[x+w*.58,y+289]],w*.38,'#ff9c46');
  }
 }
 function abyss(g){
  g.save();g.clip(vaultClip);
  R(g,1032,0,908,766,'#151321');
  if(art.complete&&art.naturalWidth){
    g.imageSmoothingEnabled=false;g.drawImage(art,measure.x,measure.y,measure.w,measure.h);
  }else fallback(g);
  const edge=g.createLinearGradient(1032,0,1278,0);
  edge.addColorStop(0,'#17131de8');edge.addColorStop(.47,'#26182476');edge.addColorStop(1,'#23162200');
  R(g,1032,0,246,766,edge);
  const low=g.createLinearGradient(0,635,0,766);
  low.addColorStop(0,'#1a151b00');low.addColorStop(1,'#1a151b');
  R(g,1032,635,908,131,low);
  g.restore();
 }
 function cobble(g,x,y,w,h,k){
  P(g,[[x,y+4],[x+5,y],[x+w-7,y+1],[x+w-2,y+4],[x+w,y+h-6],[x+w-6,y+h],[x+4,y+h],[x+1,y+h-4]],
   ['#585560','#61565c','#555461','#57515a','#605760','#554d59'][k%6]);
  L(g,[[x+3,y+4],[x+7,y+2],[x+w-9,y+2]],1.3,'#cfbba760');
  L(g,[[x+5,y+h-2],[x+w-8,y+h-2],[x+w-3,y+h-7]],2,'#22202dbc');
  for(let j=0;j<10;j++){
   const u=x+7+rand(k+j*23)*(w-14),v=y+4+rand(k+j*31)*Math.max(2,h-10);
   R(g,Math.floor(u),Math.floor(v),j%5===0?4:1,1,j%3?'#29253650':'#b3978456');
  }
 }
 function realEdge(g,side,run,level,length){
  for(let n=0;n<length;n+=12){
   const x=side?level:run+n,y=side?run+n:level;
   const out=side?!area(x+.7,y+5)||!area(x-.7,y+5)
     :!area(x+5,y+.7)||!area(x+5,y-.7);
   if(!out)continue;
   if(side){
    R(g,x-5,y,10,11,'#302532');R(g,x-5,y,2,10,'#a2836d');R(g,x+3,y+1,2,9,'#4a3d45');
   }else{
    R(g,x,y-4,11,9,'#302632');R(g,x,y-4,11,2,'#a2836d');R(g,x,y+4,11,2,'#2b202d');
   }
  }
 }
 function standard(g,x,y){
  halo(g,x,y+4,49,'#e9924144','#ef7a2800');
  P(g,[[x-11,y+2],[x+11,y+2],[x+15,y+10],[x+10,y+17],[x-9,y+17]],'#211b2bdd');
  P(g,[[x-7,y+8],[x-7,y-16],[x-11,y-22],[x+11,y-22],[x+8,y-16],[x+8,y+8]],'#4d3841');
  R(g,x-7,y-18,14,3,'#a57955');R(g,x-5,y-25,10,6,'#252132');
  P(g,[[x-4,y-24],[x-2,y-29],[x+1,y-34],[x+4,y-28],[x+4,y-24]],'#e98938');
  R(g,x-1,y-29,3,6,'#ffc472');
 }
 function stoneDeck(g){
  // Painted side-faces give each real deck thickness above the abyss.
  for(const [x,y,w,h] of decks){
   if(x<1014)continue;
   g.save();
   const safeFace=new Path2D();safeFace.rect(946,-245,994,646);safeFace.rect(1249,401,691,470);
   g.clip(safeFace);
   const b=y+h;
   P(g,[[x,b-3],[x+w,b-3],[x+w,b+19],[x+w-15,b+30],[x+14,b+30],[x,b+19]],'#2d2332');
   for(let u=x+5;u<x+w-7;u+=28)L(g,[[u,b+1],[u+4,b+12],[u+4,b+26]],2,'#6d494f');
   L(g,[[x+5,b+4],[x+w-6,b+3]],3,'#8f594e9c');g.restore();
  }
  g.save();g.clip(floorClip);
  R(g,946,79,943,551,'#28232f');
  for(let y=76,row=0;y<634;y+=23,row++){
   for(let x=932-row%2*27,i=0;x<1895;i++){
    const k=11+row*221+i*17,w=44+Math.floor(rand(k)*37);
    cobble(g,x,y,w-2,20,k);
    x+=w;
   }
  }
  for(const [x,y,r] of [[1072,333,91],[1374,347,173],[1762,334,149],[1673,551,80],[1770,110,80]])
   halo(g,x,y,r,'#e9a35c60','#eb7a2400');
  // Overlapping rectangles intentionally share one flat stone surface. A worn centre
  // seam and small copper studs show the bridge without creating navigational clutter.
  for(let x=1043;x<1750;x+=22)for(const y of [320,374]){
   R(g,x,y,5,3,'#a88a6b');R(g,x,y,2,1,'#d3b798');
  }
  for(let y=156;y<605;y+=21)for(const x of [1757,1868]){
   R(g,x,y,4,3,'#aa8660');R(g,x+1,y,2,1,'#d3a47a');
  }
  g.restore();
  for(const [x,y,w,h] of decks){
   realEdge(g,false,x,y,w);realEdge(g,false,x,y+h,w);
   realEdge(g,true,y,x,h);realEdge(g,true,y,x+w,h);
  }
  for(const [x,y] of vaultStandards)standard(g,x,y);
 }

  // The ore gallery is baked separately: its footprint doesn't repaint the upper
  // span or the original Ore Stores. Dark stone, oak racks and ironwork sit clear of the cart lane.
  let stores=null;
  function paintStores(g){
   if(!stores){
    const c=doc.createElement('canvas');c.width=840;c.height=312;
    const a=c.getContext('2d');a.translate(-1224,-555);
    for(const [x,y,w,h] of storeDecks){
     const e=y+h;
     P(a,[[x,e],[x+w,e],[x+w-7,e+15],[x+w-21,e+24],[x+14,e+22],[x,e+11]],'#2e2431');
     L(a,[[x+5,e+3],[x+w-8,e+3]],3,'#78524b');
     for(let i=x+15;i<x+w-17;i+=37)L(a,[[i,e+2],[i-2,e+11],[i-4,e+19]],2,'#17141f');
    }
    const span=new Path2D();
    for(const [x,y,w,h] of storeDecks)span.rect(x,y,w,h);
    a.save();a.clip(span);
    R(a,1224,586,786,262,'#2a2832');
    for(let y=585,row=0;y<849;y+=22,row++){
     for(let x=1203-row%2*26,n=0;x<2010;n++){
      const k=912+row*197+n*17,w=43+Math.floor(rand(k)*35);
      cobble(a,x,y,w-3,19,k);x+=w;
     }
    }
    // Wear and flush brass lines delineate the second bridge from the larger upper crossing.
    L(a,[[1250,625],[1731,625],[1812,625],[1812,699]],3,'#d09b5140');
    for(let x=1260;x<1730;x+=30)for(const y of [600,645])R(a,x,y,5,2,'#d0a273');
    for(const [x,y] of storeLights)halo(a,x,y+8,57,'#f7ab4860','#f0ab4900');
    a.restore();
    for(const [x,y,w,h] of storeDecks){
     realEdge(a,false,x,y,w);realEdge(a,false,x,y+h,w);
     realEdge(a,true,y,x,h);realEdge(a,true,y,x+w,h);
    }
    for(const [x,y] of storeLights)standard(a,x,y);
    for(const [x,y] of [[1748,739],[1785,739]]){
     P(a,[[x-20,y-9],[x+20,y-9],[x+17,y+11],[x-16,y+11]],'#443131');
     P(a,[[x-20,y-9],[x-14,y-18],[x+14,y-18],[x+20,y-9],[x+16,y-4],[x-16,y-4]],'#69554b');
     for(let j=0;j<4;j++)L(a,[[x-14+j*8,y-4],[x-11+j*8,y+10]],1.5,'#986e50');
     for(let j=0;j<4;j++){const u=x-12+j*8,v=y-10-rand(13+j)*7;
      P(a,[[u-3,v+3],[u-1,v-3],[u+4,v-5],[u+6,v+2],[u+2,v+4]],j%2?'#595662':'#837568');}
    }
    const led=storeLedger;
    halo(a,led.x,led.y,61,'#cf8e5f55','#cf8e5f00');
    R(a,led.x-44,led.y-19,88,31,'#251f29');R(a,led.x-42,led.y-17,84,23,'#714a37');
    R(a,led.x-35,led.y-14,70,15,'#957255');
    for(let i=0;i<4;i++)L(a,[[led.x-34,led.y-12+i*4],[led.x+34,led.y-12+i*4]],.8,'#4b353355');
    P(a,[[led.x-16,led.y-16],[led.x-1,led.y-12],[led.x+15,led.y-16],[led.x+19,led.y-1],[led.x,led.y+1],[led.x-18,led.y-1]],'#dfbd89');
    L(a,[[led.x-1,led.y-12],[led.x,led.y]],1,'#725c48');
    for(let i=0;i<3;i++)for(const v of [-1,1])L(a,[[led.x+v*4,led.y-9+i*3],[led.x+v*(10+i),led.y-11+i*3]],.8,'#937352');
    // Empty steel racks: authoritative quantities live in the forge ledger, not painted props.
    R(a,1788,812,150,22,'#29232e');R(a,1790,810,146,7,'#68534d');
    for(let i=1802;i<1938;i+=36){
     R(a,i,809,7,27,'#6f4c3a');R(a,i+1,813,3,19,'#b38556');
    }
    L(a,[[1790,827],[1938,827]],2,'#bf99654e');
    stores=c;
   }
   g.drawImage(stores,1224,555);
  }
  let canvas=null, loaded=false;
  function backdropReady(){return art.complete&&art.naturalWidth===1040;}
  function bake(){
   const c=doc.createElement('canvas');c.width=994;c.height=1011;
   const g=c.getContext('2d');g.translate(-946,245);
   if(backdropReady()){
    g.imageSmoothingEnabled=true;
    g.drawImage(art,0,0,art.naturalWidth,46,1032,-245,908,245);
    const roof=g.createLinearGradient(0,-245,0,0);
    roof.addColorStop(0,'#151322');roof.addColorStop(1,'#15132200');
    R(g,1032,-245,908,245,roof);
   }
   abyss(g);stoneDeck(g);
   // Copper survey dial on the distant landing, clear of the turning lane.
   const x=1601,y=544;
   halo(g,x,y,52,'#da9d5654','#c8702400');
   P(g,[[x-20,y],[x,y-13],[x+20,y],[x,y+13]],'#6d5147');
   L(g,[[x-20,y],[x,y-13],[x+20,y],[x,y+13],[x-20,y]],1.5,'#b88d63');
   L(g,[[x,y-8],[x,y+8]],1.5,'#b88d63');L(g,[[x-12,y],[x+12,y]],1.5,'#b88d63');
   canvas=c;loaded=backdropReady();
  }
  function paint(g,clock,reduced,revealStorage){
   if(!canvas||(!loaded&&backdropReady()))bake();
   g.save();g.imageSmoothingEnabled=false;g.drawImage(canvas,946,-245);if(revealStorage)paintStores(g);
   if(!reduced){
    g.clip(vaultClip);
    for(let i=0;i<40;i++){
     const u=(clock*.00019+rand(i*12+41))%1;
     const x=1092+rand(i*17+1)*823+Math.sin(u*7+i)*11,y=657-rand(i*3+62)*313-u*(120+rand(i*19)*125);
     if(area(x,y)||area(x,y+7))continue;
     g.globalAlpha=Math.sin(u*Math.PI)*(.22+rand(i*41)*.55);
     R(g,x|0,y|0,i%7===0?3:1,i%7===0?2:1,i%4?'#ffc26c':'#fd7040');
    }
   }
   g.restore();
  }
  return {paint,backdropReady};
 }
 return {WIDTH:isolated?WIDTH:dungeonWidth(),HEIGHT,gates,floor,props,lamps,residents,commons,showroom,createLiveArt,createVaultArt,housing:isolated?null:{floors:housingFloors,props:housingProps,lamps:housingLamps,commons:housingCommons,bounds:housingBounds},area,walkable,resumePoint,move,target,artPoint,approachDistance,nearGate,paintFloor,screenGate,trailAt,exteriorSolid,artPixel,foreground,paintOreTrail,crossing,atApron,canTapExit,steppedOut,view,inspectLabel};
});
