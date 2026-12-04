(function(root, factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.HaigenEmberInterior=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const WIDTH=1280,HEIGHT=1190;
 const gates={
  great:{id:'great',name:'Great Gate',art:[442,206],threshold:[442,227,16],start:{x:638,y:721},inside:{x:638,y:785},
   approach:[[331,393],[336,378],[338,360],[338,347],[339,331],[342,320],[350,310],[366,302],[386,293],[399,281],[410,268],[425,258],[432,244],[439,232],[440,221],[442,206]],width:47},
  service:{id:'service',name:'Ore Gate',art:[631,235],threshold:[631,244,12],start:{x:1125,y:555},inside:{x:1208,y:555},
   approach:[[410,268],[433,272],[456,269],[472,257],[491,251],[514,255],[534,258],[554,258],[577,251],[601,250],[619,248],[632,245],[631,235]],width:39}
 };
 const floor=[
  [452,437,372,374,'Gatehall'],[550,395,176,89,'Gatehall'],
  [366,68,544,351,'Great Forge'],[536,16,203,87,'Great Forge'],[794,501,118,112,'Ore Stores'],[882,401,356,296,'Ore Stores'],
  [382,571,94,90,'Gatehall'],[92,473,313,276,'Stonecutters’ Hall'],
  [474,788,105,91,'Gatehall'],[334,855,262,136,'Pilgrims’ Rest'],
  [807,714,104,93,'Gatehall'],[886,712,366,174,'Mess Hall'],
  [1176,868,76,75,'Mess Hall'],[881,912,371,244,'Bunkroom']
 ];
 // Shared, walkable stops for meal and rest routines. The bunk footprint stays solid.
 const commons={
  entry:[[790,755],[920,755]],
  meal:[[980,755],[1060,755],[1140,755],[1220,755]],
  bunkHall:[[1220,755],[1220,870],[1212,930],[1205,995]],
  bed:[[950,1010],[1033,1010],[1116,1010],[1199,1010]],
  sleep:[[950,1045],[1033,1045],[1116,1045],[1199,1045]]
 };
 const props=[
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
  {x:910,y:953,w:38,h:26,type:'rack',label:'Blanket chest'}
 ];
 const lamps=[[490,474],[782,474],[484,742],[790,742],[580,445],[696,445],[405,350],[869,347],[925,531],[1190,621],[1192,481],[133,557],[371,550],[346,711],[141,722],[377,953],[553,908],[546,52],[723,53],[909,740],[1230,785],[1219,946],[904,999],[1080,1135],[1230,1135]];
 const residents=[
  {variant:1,x:695,y:346,dir:'left',phase:0},{variant:2,x:515,y:324,dir:'right',phase:1.7},
  {variant:3,x:987,y:556,dir:'front',phase:3.1},{variant:4,x:748,y:572,dir:'back',phase:2.2}
 ];
 function area(x,y){return floor.find(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h)?.[4]||null;}
 function solid(x,y){return props.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(y-p.y)<p.h/2);}
 function walkable(x,y,r=9){
  return [[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r*.7,-r*.7],[r*.7,r*.7]].every(([dx,dy])=>area(x+dx,y+dy)&&!solid(x+dx,y+dy));
 }
 function move(pos,dx,dy){
  const x=pos.x+dx,y=pos.y+dy;
  if(walkable(x,y))return {x,y};
  const safeX=walkable(x,pos.y)?x:pos.x;
  return {x:safeX,y:walkable(safeX,y)?y:pos.y};
 }
 function target(x,y){
  const targets=[...Object.values(gates).map(g=>({id:g.id,type:'exit',label:'Exit: '+g.name,x:g.inside.x,y:g.inside.y})),
   ...props.filter(p=>p.inspect).map(p=>({type:'inspect',label:p.label,line:p.line,x:p.inspect[0],y:p.inspect[1]}))];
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
  return {x:fitX+clamp(projectedX,side,width-side)-projectedX,y:panY,z,labelTop};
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
  if(type==='lava'){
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
 return {WIDTH,HEIGHT,gates,floor,props,lamps,residents,commons,area,walkable,move,target,artPoint,approachDistance,nearGate,paintFloor,screenGate,trailAt,exteriorSolid,artPixel,foreground,paintOreTrail,crossing,atApron,canTapExit,steppedOut,view,inspectLabel};
});
