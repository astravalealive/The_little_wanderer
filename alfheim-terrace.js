/* Álfheim's first stream terrace. Geometry owns both paint and collision. */
(function(root){
 'use strict';
 const W=480,H=320,realm='alfheim',gate={x:235,y:286},spawn={x:235,y:267,dir:'up'};
 const keeper={x:253,y:88},lightleaf={x:345,y:115},stump={x:327,y:252},stumpApproach={x:321,y:257};
 const south=[[76,240],[91,207],[121,188],[155,178],[186,186],[211,176],[241,180],[260,181],[284,193],[321,200],[351,220],[384,225],[394,246],[370,274],[334,279],[306,265],[268,277],[250,287],[254,303],[215,303],[218,285],[190,270],[151,281],[118,271],[96,264]];
 const north=[[94,123],[105,91],[163,82],[185,62],[220,58],[248,62],[278,52],[315,67],[362,65],[382,90],[384,117],[364,139],[321,145],[295,129],[268,141],[244,128],[222,137],[198,125],[166,142],[138,143],[117,134]];
 const bridge=[[210,119],[241,119],[258,185],[226,195]];
 const stream=[[0,111],[65,121],[113,139],[168,148],[206,135],[255,139],[303,143],[357,156],[406,157],[480,164],[480,225],[411,198],[353,207],[304,183],[266,178],[222,171],[185,185],[137,182],[91,166],[45,157],[0,150]];
 const routeS=[[236,296],[234,254],[252,234],[249,214],[240,188]];
 const routeN=[[228,126],[216,102],[226,86],[257,101],[284,109],[327,108],[347,112]];
 const groves=[[64,99,62],[122,65,53],[168,64,47],[209,50,47],[280,49,54],[338,62,56],[396,84,59],[429,115,61],[58,214,73],[77,270,54],[126,302,53],[178,302,49],[302,300,53],[350,299,57],[403,263,66],[442,228,67]];
 const rocks=[[105,226,11],[116,244,7],[167,211,8],[302,220,10],[323,249,8],[361,228,7],[122,110,11],[175,94,6],[193,79,8],[301,78,7],[367,97,8]];
 function inside(points,x,y){
  let hit=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [ax,ay]=points[i],[bx,by]=points[j];
   if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)hit=!hit;
  }
  return hit;
 }
 function floor(x,y){return inside(bridge,x,y)||inside(north,x,y)||inside(south,x,y)}
 function walkable(x,y){
  return Number.isFinite(x)&&Number.isFinite(y)&&[[0,0],[-3,0],[3,0],[0,2],[0,-2]].every(([dx,dy])=>floor(x+dx,y+dy))&&
   !rocks.some(([rx,ry,size])=>Math.hypot((x-rx)*.7,y-ry)<size*.62)&&Math.hypot(x-keeper.x,y-keeper.y)>8&&
   (Math.abs(x-stumpApproach.x)<10||Math.hypot((x-stump.x)/41,(y-stump.y+18)/12)>1);
 }
 function restore(p){
  if(!p||p.realm!==realm||!['haigen','inca'].includes(p.who)||!walkable(p.x,p.y))return null;
  return {realm,who:p.who,x:p.x,y:p.y,dir:['up','down','left','right'].includes(p.dir)?p.dir:'up',moving:false,anim:0};
 }
 function begin(who){return restore({realm,who,...spawn})}
 function step(p,dx,dy,dt){
  const len=Math.hypot(dx,dy);p.moving=false;
  if(!Number.isFinite(len)||len<.08||!Number.isFinite(dt)||dt<=0)return false;
  const amount=Math.min(dt,50)*.105/Math.max(1,len),x=p.x,y=p.y;
  // Substeps prevent squeezing through a narrow boundary at low frame rates.
  for(let n=0;n<3;n++){
   if(walkable(p.x+dx*amount/3,p.y))p.x+=dx*amount/3;
   if(walkable(p.x,p.y+dy*amount/3))p.y+=dy*amount/3;
  }
  p.moving=x!==p.x||y!==p.y;
  if(p.moving)p.anim+=dt;
  p.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
  return dy>0&&p.y>=gate.y&&Math.abs(p.x-gate.x)<13;
 }
 const palettes={dark:['#172e30','#1d3832','#284639','#315744','#3b6850','#426649'],bright:['#192f2b','#254b36','#376247','#4b7950','#638955','#85a065']};
 function poly(ctx,pts,fill,dy=0){
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y+dy):ctx.moveTo(x,y+dy));ctx.closePath();ctx.fillStyle=fill;ctx.fill();
 }
 function trail(ctx,pts,colour,width){
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 }
 function makeBackground(canvas,woodland=false){
  canvas.width=W*2;canvas.height=H*2;
  const ctx=canvas.getContext('2d');ctx.scale(2,2);
  let seed=3283;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function tree(x,y,size,palette){
   const a=palette;
   poly(ctx,[[x-8,y+2],[x-5,y-25],[x-12,y-42],[x-8,y-49],[x+2,y-29],[x+10,y-45],[x+14,y-39],[x+6,y-19],[x+6,y+1],[x+13,y+8],[x+3,y+6],[x-2,y+3],[x-14,y+8]],'#4d4e37');
   ctx.fillStyle='#727054';ctx.fillRect(x-3,y-27,2,26);
   const cy=y-size*.55;
   for(let i=0;i<62;i++){
    const t=rng()*Math.PI*2,r=Math.sqrt(rng()),lx=Math.floor(x+Math.cos(t)*r*size*.60),ly=Math.floor(cy+Math.sin(t)*r*size*.46),s=Math.max(4,Math.round(size*(.11+rng()*.13)));
    const f=Math.min(5,Math.floor((1-r)*4+rng()*2.5));
    poly(ctx,[[lx-s,ly],[lx-s*.7,ly-s*.55],[lx-s*.08,ly-s*.7],[lx+s*.32,ly-s*.53],[lx+s,ly-s*.13],[lx+s*.82,ly+s*.35],[lx+s*.27,ly+s*.54],[lx-s*.56,ly+s*.46]],a[f]);
    if(i%4===0){ctx.fillStyle=a[Math.min(5,f+1)];ctx.fillRect(lx-s*.42,ly-s*.34,s*.57,1.1);}
   }
  }
  ctx.fillStyle='#183133';ctx.fillRect(0,0,W,H);
  for(let n=0;n<200;n++)tree(Math.floor(rng()*W),Math.floor(rng()*H),13+rng()*23,palettes.dark);
  poly(ctx,stream,'#1c444e');
  for(let i=0;i<6;i++)poly(ctx,stream.map(([x,y],j)=>[x,y+(j<9?1:-1)*(i*2+2)]),['#255963','#2d6870','#32767a','#397d7d','#3b8786','#478d88'][i]);
  for(let i=0;i<420;i++){
   const x=Math.floor(rng()*W),y=Math.floor(rng()*H);
   if(!inside(stream,x,y))continue;
   ctx.fillStyle=['#60a49a','#3b777b','#7baf9e','#3e8581'][i%4];
   ctx.globalAlpha=.3;
   ctx.fillRect(x,y,3+Math.floor(rng()*21),y%5?1:2);
  }
  ctx.globalAlpha=1;
  for(const b of [north,south]){
   poly(ctx,b,'#213c37',11);poly(ctx,b,'#536453',7);poly(ctx,b,'#7b8464',3);poly(ctx,b,'#507556');
   ctx.save();ctx.beginPath();b.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.clip();
   for(let i=0;i<5200;i++){
    const x=Math.floor(rng()*W),y=Math.floor(rng()*H);
    ctx.fillStyle=['#547957','#597e59','#5f8359','#678c60','#466f55','#407054','#719465','#4b7356'][i%8];
    ctx.fillRect(x,y,1+Math.floor(rng()*8),1+Math.floor(rng()*3));
   }
   for(const route of [routeN,routeS]){
    trail(ctx,route,'#66714f',29);trail(ctx,route,'#a0a074',24);trail(ctx,route,'#adb083',17);
    for(let i=0;i<160;i++){
     const k=i%(route.length-1),u=rng(),a=route[k],b=route[k+1],x=a[0]+(b[0]-a[0])*u+(rng()-.5)*17,y=a[1]+(b[1]-a[1])*u+(rng()-.5)*15;
     ctx.fillStyle=i%2?'#8c936c':'#b6b27a';ctx.fillRect(Math.floor(x),Math.floor(y),2+rng()*3,1);
    }
   }
   ctx.restore();
  }
  for(let j=0;j<16;j++){
   const y=120+j*4.4,x=225+j*.88,depth=13+rng()*2;
   poly(ctx,[[x-depth-1,y+1],[x+depth,y-1],[x+depth+1,y+4.4],[x-depth,y+6.5]],'#424b35',3);
   poly(ctx,[[x-depth-1,y],[x+depth,y-1],[x+depth,y+3.5],[x-depth,y+4.8]],j%3===0?'#9d9370':'#8b805e');
   ctx.fillStyle='#b1a37c';ctx.fillRect(Math.round(x-11),Math.round(y+1),12+rng()*10,1);
  }
  for(const [x,y,size] of rocks){
   poly(ctx,[[x-size,y],[x-size*.45,y-size*.76],[x+size*.5,y-size*.62],[x+size,y],[x+size*.46,y+size*.4],[x-size*.7,y+size*.28]],'#465b50');
   poly(ctx,[[x-size,y-1],[x-size*.45,y-size*.76],[x+size*.5,y-size*.62],[x+size*.68,y-size*.14],[x-size*.16,y+size*.13]],'#8e9a82');
  }
  for(const [x,y,size] of groves)tree(x,y,size,palettes.bright);
  // Ferns, stone steps and root ribs keep the entrance readable without a floating action.
  for(let n=0;n<250;n++){
   const x=Math.floor(rng()*W),y=Math.floor(rng()*H);
   if(!(inside(south,x,y)||inside(north,x,y))||Math.abs(x-236)<20||Math.abs(x-318)<17&&y<131)continue;
   ctx.fillStyle=n%5?'#69925c':'#c0ae7e';ctx.fillRect(x,y,2,2);
   if(n%6===0){trail(ctx,[[x-5,y-2],[x,y],[x+4,y-4]],'#37684b',1.4);}
  }
  for(let i=0;i<4;i++)trail(ctx,[[220+i%2,288+i*4],[251-i%2,288+i*4]],i%2?'#7d8b6c':'#5b745e',3);
  if(!woodland){ctx.save();ctx.translate(gate.x,gate.y);
  trail(ctx,[[-24,9],[-20,-5],[-18,-22],[-11,-34],[1,-38],[13,-34],[20,-23],[22,-4],[25,9]],'#394535',7);
  trail(ctx,[[-25,9],[-20,-7],[-17,-23],[-10,-34],[1,-38],[13,-33],[20,-22],[23,9]],'#7a7952',3.4);
  trail(ctx,[[-17,-15],[-9,-31],[6,-34],[15,-25]],'#9f9662',1.2);
  for(const x of [-18,19]){ctx.fillStyle='#c3d5a1';ctx.fillRect(x-1,-10,2,3);ctx.fillStyle='#8fbb8c';ctx.fillRect(x-2,-11,4,1);}
  ctx.restore();}
  ctx.strokeStyle='#c4d49c';ctx.lineWidth=1.4;
  for(const [x,y] of [[-8,1],[4,2],[8,-3],[-3,-4],[0,0]]){
   const a=lightleaf.x+x,b=lightleaf.y+y;
   trail(ctx,[[a,b+2],[a-2,b-2],[a-3,b-4]],'#6aa074',1);
   ctx.fillStyle='#dfdda0';ctx.fillRect(a-3,b-5,4,2);
  }
  return canvas;
 }
 function waterGleams(ctx,time){
  for(let i=0;i<28;i++){
   const x=((i*47+time*.006)%W+W)%W,y=138+i%8*6+i%3;
   if(!inside(stream,x,y)||floor(x,y))continue;
   ctx.fillStyle='rgba(172,222,193,'+(.13+(i%4)*.055)+')';
   ctx.fillRect(Math.floor(x),y,4+(i%5)*2,.7);
  }
 }
 const leaflet='Lightleaf grows where clear water reaches the roots. Look for its pale paired leaves beside the stream.';
 const api={W,H,realm,gate,keeper,lightleaf,stump,stumpApproach,leaflet,begin,restore,walkable,step,makeBackground,waterGleams};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenAlfheim=api;
})(typeof globalThis!=='undefined'?globalThis:this);
