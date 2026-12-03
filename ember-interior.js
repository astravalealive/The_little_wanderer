(function(root, factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.HaigenEmberInterior=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const WIDTH=1280,HEIGHT=1040;
 const gates={
  great:{id:'great',name:'Great Gate',art:[442,206],start:{x:638,y:721},inside:{x:638,y:785},
   approach:[[342,384],[344,348],[366,328],[372,307],[383,284],[408,262],[431,241],[442,216],[442,206]],width:49},
  service:{id:'service',name:'Ore Gate',art:[631,235],start:{x:1125,y:555},inside:{x:1208,y:555},
   approach:[[647,386],[638,354],[633,324],[626,293],[632,267],[631,244],[631,235]],width:43}
 };
 const floor=[
  [452,437,372,374,'Gatehall'],[550,395,176,89,'Gatehall'],
  [366,68,544,351,'Great Forge'],[536,16,203,87,'Great Forge'],[794,501,118,112,'Ore Stores'],[882,401,356,296,'Ore Stores'],
  [382,571,94,90,'Gatehall'],[92,473,313,276,'Stonecutters’ Hall'],
  [474,788,105,91,'Gatehall'],[334,855,262,136,'Pilgrims’ Rest']
 ];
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
  {x:505,y:961,w:105,h:34,type:'bench',label:'Pilgrim bench'}
 ];
 const lamps=[[490,474],[782,474],[484,742],[790,742],[580,445],[696,445],[405,350],[869,347],[925,531],[1190,621],[1192,481],[133,557],[371,550],[346,711],[141,722],[377,953],[553,908],[546,52],[723,53]];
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
    zone==='Pilgrims’ Rest'?['#53484a','#60514a','#65534b','#51464a']:['#67574f','#5b4e48','#705e51','#62554e'];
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
 return {WIDTH,HEIGHT,gates,floor,props,lamps,residents,area,walkable,move,target,artPoint,approachDistance,nearGate,paintFloor,screenGate};
});
