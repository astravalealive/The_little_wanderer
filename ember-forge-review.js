(function(){
 'use strict';
 if(!window.__isolatedForgeReview)return;
 const scene=window.HaigenEmberInterior;
 const hall=scene.floor.find(r=>r[4]==='Great Forge'&&r[2]>200);
 if(!hall||hall[0]!==366||hall[1]!==68||hall[2]!==544||hall[3]!==351)throw Error('Forge review floor plan needs reconciling.');
 // Only the temporary review widens the walls. Anchors, gates and old walkable floor stay where they were.
 const left=244,top=68,right=1032,bottom=419;
 hall[0]=left;hall[2]=right-left;
 const smelter=window.__emberSmelterReviewImage;
 const base=scene.paintFloor, trough=scene.props.find(p=>p.type==='lava');
 const lava={left:trough.x-trough.w/2,top:trough.y-trough.h/2,width:trough.w,height:trough.h};
 const supports=[{x:278,y:263,w:36,h:44},{x:998,y:263,w:36,h:44}];
 for(const p of supports)scene.props.push({...p,type:'forgeReviewPier'});
 const oldView=scene.view;
 scene.view=function(width,height,x,y){
  const v=oldView(width,height,x,y);
  if(scene.area(x,y)==='Great Forge')v.y+=Math.max(0,1-Math.abs(345-y)/110)*(height>width?138:92);
  return v;
 };
 const rand=n=>{n=Math.sin(n*78.239+19.41)*42589.427;return n-Math.floor(n);};
 function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
 function poly(g,points,color){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();}
 function line(g,points,width,color){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke();}
 function glow(g,x,y,r,colour,edge){const f=g.createRadialGradient(x,y,3,x,y,r);f.addColorStop(0,colour);f.addColorStop(1,edge);rect(g,x-r,y-r,r*2,r*2,f);}
 const isFurniture=(x,y)=>scene.props.some(p=>p.type!=='forgeReviewPier'&&Math.abs(p.x-x)<p.w*.64+12&&Math.abs(p.y-y)<p.h*.67+12);
 function slabs(g){
  // Broad ashlar in the work lanes, broken and soot-dark at their edges.
  const stone=['#41414a','#474752','#50505b','#46434c','#52505b','#494953','#5b565a'];
  rect(g,left,top,right-left,bottom-top,'#2b2933');
  let row=0;
  for(let y=top-10;y<bottom;y+=row%3===0?32:26,row++){
   const h=row%3===2?29:23;
   for(let x=left-(row%2)*31,i=0;x<right;i++){
    const k=101+row*811+i*79,w=46+Math.trunc(rand(k)*41),cut=6+Math.trunc(rand(k+1)*8);
    const y0=y+Math.trunc(rand(k+2)*4),j=Math.trunc(rand(k+5)*5);
    const tip=[[x+1,y0+5],[x+cut,y0+1],[x+w-9,y0],[x+w-2,y0+5],[x+w-1,y+h-7],[x+w-7,y+h-1],[x+8,y+h+j],[x+2,y+h-5]];
    poly(g,tip,'#211f29');poly(g,tip.map(([a,b],n)=>[a+(n>2&&n<6?-2:2),b+(n>3?-3:0)]),stone[Math.trunc(rand(k+3)*7)]);
    line(g,[[x+4,y0+6],[x+cut,y0+3],[x+w-10,y0+2]],1.2,'#b9a79350');
    line(g,[[x+7,y+h-1],[x+w-9,y+h-4],[x+w-3,y+h-9]],2,'#19172084');
    poly(g,[[x+cut,y0+4],[x+w-12,y0+3],[x+w-15,y0+7],[x+cut+9,y0+11],[x+5,y0+12]],'#b5a39a12');
    for(let n=0;n<19;n++){
     const u=x+10+Math.trunc(rand(k+n*43)*(w-21)),v=y0+7+Math.trunc(rand(k+n*35+3)*(h-14));
     rect(g,u,v,n%7===0?5:2,n%5===0?2:1,n%3===0?'#d0afa12f':'#18182037');
    }
    if((i+row*3)%5===0)line(g,[[x+w*.45,y0+2],[x+w*.5,y0+8],[x+w*.43,y0+12],[x+w*.52,y+h-5]],1.2,'#21202c96');
    x+=w;
   }
  }
  for(const [x,y,r] of [[270,220,158],[1014,220,168],[418,110,93],[895,171,104]])
   glow(g,x,y,r,'#110f1aba','#100f1900');
  // Scoria gathers near the hot zone rather than painting noise across the whole room.
  for(let i=0;i<320;i++){
   const x=388+rand(i*11+801)*505,y=231+rand(i*11+805)*95;
   if(x>573&&x<702&&y>300)continue;
   rect(g,Math.trunc(x),Math.trunc(y),i%9===0?3:1,i%9===0?2:1,i%8===0?'#a8866455':'#1f1c2388');
  }
  // Hammered bronze pins at the real threshold; no false door or obstruction.
  for(let y=366;y<416;y+=14)for(const x of [561,715]){
   rect(g,x-1,y-1,6,5,'#23232a');rect(g,x,y,4,3,'#af8759');rect(g,x,y,2,1,'#e1b779');
  }
 }
 function capstone(g,x,y,w,h,seed){
  poly(g,[[x,y+5],[x+6,y],[x+w-8,y+1],[x+w,y+6],[x+w-3,y+h-2],[x+4,y+h],[x,y+h-6]],['#3a363c','#494045','#453e44','#514648'][seed%4]);
  line(g,[[x+4,y+6],[x+7,y+3],[x+w-9,y+4],[x+w-3,y+7]],1.5,'#79665e');
  line(g,[[x+4,y+h-2],[x+w-5,y+h-3]],2,'#211e28');
  for(let i=0;i<8;i++){const u=x+7+rand(seed+i*9)*(w-14),v=y+7+rand(seed+i*21)*Math.max(1,h-12);
   rect(g,u,v,1+i%3,1,i%3?'#24222a99':'#88726b65');}
 }
 function wall(g){
  // The mountain is rock around a fitted wall, not a wallpaper-sized rectangle.
  for(const [a,b] of [[left,536],[739,right]]){
   const n=b-a, k=(a+b)/2;
   poly(g,[[a-18,66],[a-20,39],[a-9,17],[a+24,9],[a+60,16],[a+97,5],[a+135,11],[b+4,6],[b+14,28],[b+18,52],[b+9,69]],'#171722');
   for(let i=0;i<13;i++){
    const x=a+i*n/13, u=x-25+rand(81+i*25)*22,y=9+rand(i*17)*18;
    poly(g,[[u,y+29],[u+8,y+8],[u+20,y-3],[u+37,y+7],[u+50,y+20],[u+45,y+36],[u+22,y+42]],
      ['#2a2733','#36313d','#282632','#393440'][i%4]);
    line(g,[[u+10,y+7],[u+20,y+1],[u+34,y+8]],1.5,'#66515b64');
   }
   rect(g,a,30,n,41,'#24212d');
   for(let row=0;row<2;row++)for(let x=a,i=0;x<b;i++){
    const w=Math.min(b-x,26+Math.trunc(rand(19+i*11+row*27)*28));
    if(w>8)capstone(g,x,33+row*16,w-1,16,(i+row*3)%4);
    x+=w;
   }
   rect(g,a,65,n,4,'#8c6c645c');rect(g,a,69,n,4,'#191723da');
   // Two blind bays hold a riveted vent grille and a shallow carved keystone.
   const z=Math.round(k);
   poly(g,[[z-54,67],[z-54,38],[z-43,24],[z-25,15],[z+25,15],[z+44,25],[z+54,38],[z+54,67]],'#22202a');
   poly(g,[[z-43,61],[z-43,39],[z-33,28],[z-21,22],[z+21,22],[z+34,28],[z+43,39],[z+43,61]],'#100f19');
   for(let i=0;i<8;i++){
    const x=z-39+i*11;rect(g,x,34,3,26,'#332b35');rect(g,x,39,1,18,'#68524f');
   }
   rect(g,z-45,61,90,3,'#644f4e');rect(g,z-45,64,90,2,'#1a1720');
   poly(g,[[z-12,16],[z+12,16],[z+9,29],[z,34],[z-9,29]],'#564550');
   line(g,[[z-5,23],[z,20],[z+5,23],[z,27],[z-5,23]],1.15,'#b89060');
  }
  // Stratified rock shoulders beyond the collision edge; the interior stays readable.
  for(const [edge,dir] of [[left,-1],[right,1]]){
   for(let i=0,y=top;y<bottom;i++,y+=31){
    const s=19+Math.trunc(rand(400+i*17)*25), by=y+31;
    poly(g,[[edge,y],[edge+dir*13,y-4],[edge+dir*s,y+7],[edge+dir*(s-2),by-12],[edge+dir*20,by+3],[edge,by]],
     ['#2b2632','#35313f','#292735','#3a3341'][i%4]);
    line(g,[[edge+dir*3,y+5],[edge+dir*13,y+2],[edge+dir*(s-5),y+9]],1.5,'#65515f78');
    line(g,[[edge+dir*2,by-2],[edge+dir*19,by],[edge+dir*s,by-13]],2,'#11101b8d');
   }
   rect(g,dir<0?edge:edge-3,top,3,bottom-top,'#211e2ac0');
  }
  for(const [a,b] of [[left,550],[726,right]]){
   for(let x=a;x<b-12;x+=43)capstone(g,x,bottom,Math.min(42,b-x),14,Math.floor(x/43)%4);
  }
 }
 function corridor(g){
  // The central route meets the existing north passage without a false threshold.
  for(const x of [552,723])for(let y=366;y<415;y+=12){
   rect(g,x,y,3,5,'#a390724c');rect(g,x+1,y+1,1,3,'#c8a9746c');
  }
  for(const p of supports){
   const x=p.x,y=p.y;
   poly(g,[[x-24,y-4],[x+20,y-4],[x+30,y+25],[x-19,y+28]],'#201d278a');
   capstone(g,x-17,y-47,34,70,2);capstone(g,x-19,y-54,38,15,3);
   rect(g,x-14,y-37,3,53,'#716059');rect(g,x+9,y-37,3,47,'#251e29');
   for(let n=0;n<4;n++)poly(g,[[x-3,y-30+n*9],[x+3,y-27+n*9],[x,y-23+n*9],[x-5,y-27+n*9]],'#a87e5e');
  }
 }
 function stoneLamp(g,x,y){
  capstone(g,x-10,y-3,20,15,1);
  glow(g,x,y-9,52,'#f2a24a45','#d9772900');
  rect(g,x-6,y-13,12,8,'#432d2a');
  poly(g,[[x-4,y-6],[x-3,y-13],[x+1,y-20],[x+4,y-13],[x+5,y-6]],'#bf6529');
  rect(g,x-1,y-12,3,6,'#ffe399');
 }
 function basin(g){
  const {left:x,top:y,width:w,height:h}=lava;
  glow(g,x+w*.48,y+h*.56,232,'#e976265d','#e05b1b00');
  glow(g,x+22,y+h*.54,103,'#ff9b4e64','#d9772900');
  glow(g,x+w-22,y+h*.59,109,'#b4493652','#bd593600');
  // Both channel rims, riveted iron bridges and glare are anchored inside the existing hazard.
  for(let i=0;i<2;i++){
   const edge=y+(i?h:0),sy=i?edge:edge-22;
   rect(g,x-8,sy,w+16,22,'#29242c');
   for(let u=x-8,k=0;u<x+w+8;u+=28,k++)capstone(g,u,sy,Math.min(28,x+w+8-u),20,k%4);
   rect(g,x,edge+(i?0:-2),w,2,'#a8734b');
  }
  rect(g,x-10,y-4,10,h+8,'#392932');
  rect(g,x+w,y-4,10,h+8,'#392932');
  for(let v=y+5;v<y+h-5;v+=10){
   rect(g,x-9,v,7,4,'#76564b');rect(g,x+w+2,v,7,4,'#64474b');
  }
  rect(g,x,y,w,h,'#682d26');
  rect(g,x+3,y+8,w-6,h-16,'#a83d24');
  poly(g,[[x+2,y+27],[x+62,y+18],[x+106,y+25],[x+172,y+20],[x+229,y+32],[x+293,y+20],[x+w-2,y+26],[x+w-2,y+60],[x+296,y+66],[x+241,y+56],[x+177,y+65],[x+112,y+60],[x+64,y+68],[x+2,y+59]],'#d65a28');
 }
 function paintFurniture(g){
  for(const o of scene.props){
   const {x,y,w,h,type}=o;
   if(type==='lava'||type==='forgeReviewPier'||!o.inspect||y>=bottom||y<top)continue;
   poly(g,[[x-w*.55,y-1],[x+w*.49,y-1],[x+w*.58,y+h*.45],[x-w*.49,y+h*.55]],'#17171d70');
   if(type==='anvil'){
    capstone(g,x-27,y-4,54,27,1);
    poly(g,[[x-34,y-14],[x-54,y-23],[x-45,y-28],[x+30,y-30],[x+53,y-24],[x+51,y-17],[x+20,y-11],[x+13,y+2],[x-13,y+4],[x-23,y-9]],'#2d303a');
    poly(g,[[x-54,y-23],[x-45,y-28],[x+30,y-30],[x+53,y-24],[x+28,y-20],[x-23,y-19]],'#85818a');
    line(g,[[x-43,y-28],[x+30,y-30],[x+48,y-25]],1.5,'#d8b398');
    line(g,[[x-23,y-19],[x+28,y-20],[x+48,y-24]],1.5,'#9f8f91');
    rect(g,x+13,y-26,6,3,'#282b34');rect(g,x-17,y-11,12,1,'#a28378');
   }else if(type==='bench'){
    const x0=x-w/2,y0=y-h/2;
    rect(g,x0+3,y0+17,w-6,h-13,'#49322a');
    for(const k of [x0+7,x0+w-14]){rect(g,k,y0+18,7,h-11,'#382729');rect(g,k,y0+18,2,h-13,'#79553f');}
    poly(g,[[x0,y0+5],[x0+6,y0],[x0+w-3,y0],[x0+w,y0+17],[x0+w-3,y0+22],[x0+1,y0+20]],'#76503e');
    line(g,[[x0+2,y0+18],[x0+w-3,y0+20]],2,'#a67f57');
    for(let j=0;j<5;j++){const u=x0+8+j*13;line(g,[[u,y0+2],[u+3,y0+17]],1,'#4c3531');}
    line(g,[[x-15,y-12],[x+1,y-7]],2.5,'#ae7b53');
    line(g,[[x-19,y-9],[x-14,y-15]],5,'#929098');
    line(g,[[x+12,y-3],[x+23,y-13],[x+28,y-8]],2,'#a4a3a3');
    line(g,[[x+11,y-6],[x+23,y-13]],1.6,'#595963');
   }else if(type==='trough'){
    const x0=x-w/2,y0=y-h/2;
    capstone(g,x0,y0,w,h,2);
    poly(g,[[x0+8,y0+8],[x0+w-9,y0+8],[x0+w-6,y0+12],[x0+w-13,y0+h-11],[x0+10,y0+h-12],[x0+6,y0+13]],'#293b45');
    poly(g,[[x0+8,y0+15],[x0+w-8,y0+15],[x0+w-12,y0+h-12],[x0+10,y0+h-12]],'#496467');
    line(g,[[x0+11,y0+17],[x0+22,y0+16],[x0+32,y0+17]],1.4,'#83a39a');
    line(g,[[x0+32,y0+24],[x0+44,y0+23],[x0+52,y0+24]],1.2,'#729590');
    rect(g,x0+6,y0+h-7,w-12,2,'#906b56');
   }
  }
 }
 // The old mason's mark repeats in the rooms, without adding a signpost or fake door.
 function masonMark(g,x,y,k,edge,fill){
  const P=a=>a.map(([u,v])=>[x+u*k,y+v*k]);
  poly(g,P([[-39,0],[0,-18],[39,0],[0,18]]),fill);
  line(g,P([[-39,0],[0,-18],[39,0],[0,18],[-39,0]]),1.7,edge);
  line(g,P([[-29,0],[0,-13],[29,0],[0,13],[-29,0]]),1,edge);
  line(g,P([[-19,4],[-7,-4],[-1,1],[9,-8],[23,4]]),2,edge);
  line(g,P([[-7,5],[-1,2],[7,6],[15,4]]),1.3,edge);
 }
 function sideRoom(g,name){
  const ore=name==='Ore Stores',rects=scene.floor.filter(r=>r[4]===name);
  const mask=new Path2D(),holes=new Path2D(),offForge=new Path2D();
  for(const [x,y,w,h] of rects)mask.rect(x,y,w,h);
  // Preserve the detailed prop, lamp and gate layers in the existing painter.
  holes.rect(1,1,scene.WIDTH-2,scene.HEIGHT-2);
  for(const p of scene.props.filter(o=>scene.area(o.x,o.y)===name&&!ore))
   holes.rect(p.x-p.w*.56-2,p.y-p.h*.66-4,p.w*1.16+8,p.h*1.35+8);
  for(const [x,y] of scene.lamps.filter(([x,y])=>scene.area(x,y)===name))
   holes.rect(x-12,y-35,24,48);
  if(ore)holes.rect(1180,500,54,110);else holes.rect(580,753,117,55);
  offForge.rect(1,1,scene.WIDTH-2,scene.HEIGHT-2);
  offForge.rect(left,top,right-left,bottom-top+12);
  g.save();g.clip(mask);g.clip(offForge,'evenodd');g.clip(holes,'evenodd');
  const palette=ore?['#3f4950','#424952','#4b4c53','#484b53','#3b434c','#4b5054']:
   ['#484047','#52464a','#52484b','#48404a','#55484a','#4a444b'];
  const painted=window.__emberChamberArchitecture;
  if(painted){
   const [x,y,w,h]=ore?[794,401,444,296]:[382,395,529,484];
   g.imageSmoothingEnabled=false;
   g.drawImage(painted,0,(ore?1360:1020)+105,680,235,x,y,w,h);
  }else rect(g,350,399,890,486,ore?'#272c36':'#302832');
  if(!painted)for(let row=0,y=396;y<884;row++,y+=23+(row%4===0?5:0)){
   for(let i=0,x=350-row%2*30;x<1240;i++){
    const n=77+row*887+i*61,w=42+Math.trunc(rand(n+1)*37),h=20+Math.trunc(rand(n+3)*3);
    poly(g,[[x+1,y+6],[x+6,y+2],[x+w-7,y+1],[x+w-2,y+4],[x+w-3,y+h-4],[x+w-9,y+h],[x+5,y+h],[x+1,y+h-5]],palette[(row+-i+1200)%palette.length]);
    line(g,[[x+4,y+6],[x+8,y+3],[x+w-9,y+3]],1.2,ore?'#adb5ad63':'#d2a37d5c');
    line(g,[[x+5,y+h-1],[x+w-9,y+h-1],[x+w-4,y+h-5]],2,'#1c1a2380');
    for(let d=0;d<12;d++){
     const u=x+9+Math.trunc(rand(n+d*11)*(w-18)),v=y+6+Math.trunc(rand(n+d*13+7)*(h-11));
     rect(g,u,v,d%6===0?5:2,1,d%3===0?'#d0af9139':'#0f172141');
    }
    if(rand(n)>.64)line(g,[[x+w*.4,y+2],[x+w*.46,y+8],[x+w*.41,y+13],[x+w*.48,y+h-2]],1,'#25232d');
    x+=w;
   }
  }
  if(ore){
   glow(g,1126,511,159,'#9eb9c458','#7898be00');
   glow(g,993,613,129,'#b27f344b','#ae652500');
   // Low, partly embedded metal cart wear leads to the real service opening.
   for(const y of [541,571]){
    line(g,[[905,y],[969,y+2],[1055,y],[1177,y]],2,'#1f242b');
    line(g,[[907,y-1],[969,y+1],[1055,y-1],[1177,y-1]],1,'#8f827062');
    for(let x=927;x<1170;x+=27)rect(g,x,y-1,2,3,'#9b8771');
   }
   masonMark(g,1112,558,.50,'#9c8e76','#2f394452');
  }else{
   glow(g,638,648,232,'#ad74423b','#be713600');
   for(const [x,y] of [[490,474],[782,474],[484,742],[790,742],[580,445],[696,445]])
    glow(g,x,y-14,99,'#f3ae5f51','#dc813600');
   masonMark(g,638,627,2.04,'#c49a64','#3b2c39b5');
   for(const x of [576,698])for(let y=678;y<750;y+=18){
    rect(g,x,y,5,3,'#a88257');rect(g,x,y,2,1,'#dcc193');
   }
  }
  g.restore();
 }
 function oreFittings(g){
  for(const o of scene.props.filter(p=>scene.area(p.x,p.y)==='Ore Stores')){
   const {x,y,w,h}=o,x0=x-w*.5,y0=y-h*.5,under=y0+h+3;
   poly(g,[[x0-4,under-9],[x0+w+4,under-9],[x0+w+11,under+5],[x0-3,under+7]],'#14182088');
   // Thick uprights and strongly shaded timber read as furniture even at phone scale.
   rect(g,x0+1,y0+8,w-2,h-4,'#332a2e');
   rect(g,x0+4,y0+12,w-8,h-17,'#4e3d39');
   if(o.type==='rack'){
    for(const off of [13,26]){
     for(let slot=0;slot<5;slot++){
      const u=x0+7+slot*(w-15)/5,v=y0+off,seed=slot*71+off;
      for(let j=0;j<1+(seed%3);j++){
       const z=v-j*3,c=slot%2?'#939096':'#696d78';
       poly(g,[[u,z],[u+3,z-4],[u+13,z-4],[u+16,z],[u+13,z+2],[u+1,z+2]],c);
       line(g,[[u+4,z-3],[u+12,z-3],[u+15,z]],1,'#c9b9a6');
      }
     }
     rect(g,x0+3,y0+off+2,w-6,4,'#745241');
     rect(g,x0+4,y0+off+2,w-8,1,'#b48b63');
    }
   }else{
    const tally=o.label==='Ore tally';
    if(tally){
     poly(g,[[x0+8,y0+8],[x0+38,y0+7],[x0+44,y0+15],[x0+13,y0+18]],'#9e805f');
     for(let j=0;j<4;j++)line(g,[[x0+14+j,y0+10+j*1.5],[x0+31+j,y0+10+j*1.5]],1,'#614637');
     rect(g,x0+49,y0+14,10,6,'#a97845');rect(g,x0+51,y0+13,5,2,'#d0a76b');
    }else{
     for(let j=0;j<16;j++){
      const u=x0+7+rand(j*11)*Math.max(5,w-19),v=y0+11+rand(j*13)*9,k=2+rand(j*31)*6;
      poly(g,[[u-k,v+3],[u-k*.6,v-3],[u+2,v-6],[u+k,v-1],[u+k-.4,v+3]],j%2?'#70696b':'#575968');
      line(g,[[u-k*.5,v-2],[u+2,v-5],[u+k-1,v-2]],1,j%4?'#99877c':'#c19168');
     }
    }
    for(let j=0;j<4;j++){
     const v=y0+19+j*4;
     rect(g,x0+4,v,w-8,3,j%2?'#785040':'#5b4035');
     rect(g,x0+7,v,w-15,1,'#a5734b63');
    }
   }
   for(const u of [x0+2,x0+w-8]){
    rect(g,u,y0+5,6,h,'#433237');rect(g,u+1,y0+6,2,h-2,'#986e53');
    for(const off of [10,h-4])rect(g,u+2,y0+off,2,2,'#c2a181');
   }
  }
 }
 function fireMonument(g){
  if(!smelter)return;
  const w=322,h=w*smelter.naturalHeight/smelter.naturalWidth,y=lava.top+1-h,x=lava.left+lava.width*.5-w/2;
  g.save();g.imageSmoothingEnabled=false;
  glow(g,x+w/2,lava.top-6,148,'#e5763444','#ed612e00');
  g.fillStyle='#22192188';g.fillRect(x+3,lava.top-10,w-6,13);
  g.drawImage(smelter,x,Math.round(y),w,Math.round(h));
  g.restore();
 }
 scene.paintFloor=function(g){
  // Cache the original backing once per visit and only replace ashlar in this room.
  base(g);
  g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();
  slabs(g);for(const [x,y] of [[339,128],[934,128],[348,340],[929,340],[538,91],[739,91]])stoneLamp(g,x,y);
  basin(g);corridor(g);paintFurniture(g);
  // The workshop tools remain where the simulation expects them. Light shows depth, not new props.
  glow(g,631,276,121,'#eb854425','#f3934200');
  glow(g,824,311,71,'#7fa0ad34','#7898a800');
  for(const x of [374,904])for(let i=0;i<28;i++){
   const u=x+rand(x+i*13)*33-17,v=376+rand(x+i*17)*22;
   if(!isFurniture(u,v))rect(g,u,v,1+i%3,1,i%3?'#28242d9c':'#a1886a7f');
  }
  g.restore();wall(g);
  sideRoom(g,'Gatehall');sideRoom(g,'Ore Stores');oreFittings(g);fireMonument(g);
 };
 scene.paintFlow=function(g,clock){
  const {left:x,top:y,width:w,height:h}=lava;
  g.save();g.beginPath();g.rect(x+2,y+1,w-4,h-2);g.clip();
  const t=clock*.029;
  // Broad, directional banks of current with brighter broken ridges over the centre.
  for(let i=0;i<9;i++){
   const d=(i%3)*7,mid=y+20+i*6;
   const points=[];
   for(let s=0;s<=w;s+=16)points.push([x+s,mid+Math.sin((s-t)*.039+i*.6)*(3+d*.19)]);
   line(g,points,6+i%3,['#b64a26','#df642a','#ee7c35','#c34d26'][i%4]);
  }
  for(let i=0;i<47;i++){
   const u=x+((rand(i*17)*w+t*(.67+rand(i*9)*.82))%w),v=y+12+rand(i*7+41)*(h-23)+Math.sin((u-x-t)*.038+i)*4;
   const n=2+rand(i*23+71)*22;
   line(g,[[u-n,v-1],[u-5,v],[u+2,v+1]],1+(i%4===0?1:0),i%7===0?'#ffda88':i%2?'#ffac57':'#8d3428');
  }
  // Slow plates of dark crust drag over a brighter orange current.
  for(let i=0;i<9;i++){
   const u=x+((rand(201+i*27)*w+t*(.46+rand(i*21)*.2))%w),v=y+14+rand(151+i*16)*(h-28);
   const l=8+rand(i*12)*18,k=3+rand(i*19)*4;
   poly(g,[[u-l,v-1],[u-l*.6,v-k],[u+3,v-k+1],[u+l*.9,v+1],[u+l*.25,v+k],[u-l*.55,v+k-1]],'#9a392b');
   line(g,[[u-l,v],[u-l*.6,v-k],[u+3,v-k+1]],1,'#ffac5c');
  }
  // Heat is concentrated at the inlet instead of uniformly tinting the walkways.
  for(let i=0;i<5;i++){
   const u=x+4+i*4,v=y+h*.5+Math.sin(clock*.002+i*.8)*3;
   line(g,[[u,y+h*.37],[u+3,v],[u-2,y+h*.63]],2,['#ffc179','#ff9b4a','#f88138','#dc5629','#aa3d28'][i]);
  }
  for(const u of [x+26,x+144,x+258,x+w-25]){
   rect(g,u-7,y,14,h,'#312a31');rect(g,u-5,y,3,h,'#75635c');
   for(let v=y+8;v<y+h;v+=17){rect(g,u-3,v,2,2,'#bc9370');rect(g,u+2,v+1,1,1,'#1e1a22');}
  }
  if(smelter){
   // Connect the furnace outlet to the live channel. These ribbons fade into
   // the stream and stay strictly within the old hazard mask.
   const u=x+w*.5;
   poly(g,[[u-6,y+1],[u+7,y+1],[u+13,y+18],[u+27,y+25],[u+13,y+30],[u-15,y+29],[u-24,y+24],[u-13,y+18]],'#ef833e');
   for(let i=0;i<7;i++){
    const v=y+2+(clock*.013+i*3.7)%24;
    const d=(v-y)*.77+3;
    line(g,[[u-d,v],[u,v+2],[u+d*.91,v+1]],i%2?1:1.7,i%3?'#ffd178':'#fa9c4e');
   }
  }else{
  // A stone-faced spillhead, nested entirely in the real lava footprint.
  // Its staggered cap and riveted lip cast a readable silhouette across the heat.
  poly(g,[[x+2,y+6],[x+28,y+6],[x+46,y+14],[x+44,y+29],[x+32,y+36],[x+3,y+33]],'#432f32');
  poly(g,[[x+4,y+10],[x+25,y+9],[x+39,y+15],[x+34,y+21],[x+7,y+20]],'#8c6862');
  line(g,[[x+6,y+11],[x+25,y+10],[x+35,y+14]],1.5,'#c19473');
  poly(g,[[x+6,y+23],[x+36,y+22],[x+32,y+35],[x+23,y+42],[x+7,y+37]],'#34232a');
  poly(g,[[x+7,y+30],[x+23,y+31],[x+33,y+26],[x+34,y+31],[x+26,y+37],[x+7,y+37]],'#d46a3b');
  line(g,[[x+7,y+35],[x+25,y+36],[x+32,y+31]],2,'#ffbe76');
  for(let i=0;i<4;i++){
   const u=x+25+((clock*.039+i*5)%23),v=y+35+i*3;
   line(g,[[u-7,v+1],[u,v],[u+3,v]],1.3,i%2?'#ff9d4f':'#fdd080');
  }
  }
  g.restore();
 };
})();
