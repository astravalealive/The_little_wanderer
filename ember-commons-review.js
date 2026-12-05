(function(){
 'use strict';
 if(!window.__isolatedForgeReview)return;
 const scene=window.HaigenEmberInterior;
 if(!scene?.commons||!scene.paintFlow)throw Error('Commons review requires the current isolated forge.');
 const pantry=[756,811,150,73,'Mess Hall'],quiet=[716,912,174,244,'Bunkroom'];
 scene.floor.push(pantry,quiet);
 const fixtures=[
  {x:806,y:865,w:63,h:22,type:'reviewPantry',label:'Saltwick pantry',inspect:[802,839],
   line:'Saltwick sacks, dried fish and oats. Food comes in through the Ore Gate. Empty sacks mean the crew must wait for the next delivery.'},
  {x:777,y:1096,w:55,h:28,type:'reviewMending',label:'Mending bench',inspect:[777,1066],
   line:'A spool of linen, a folded blanket and a split glove. The stitchwork is finer here than it is on the forge aprons.'}
 ];
 scene.props.push(...fixtures);
 const rect=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 const shape=(g,p,color)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();};
 const stroke=(g,p,w,color)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=color;g.stroke();};
 const oval=(g,x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();};
 const rnd=i=>{const n=Math.sin(i*51.141+17.27)*49721.63;return n-Math.floor(n);};
 function light(g,x,y,r,a,b){const fade=g.createRadialGradient(x,y,2,x,y,r);fade.addColorStop(0,a);fade.addColorStop(1,b);rect(g,x-r,y-r,r*2,r*2,fade);}
 function lattice(g,x,y,w){
  rect(g,x,y,w,2,'#211e28');rect(g,x+2,y+2,w-4,9,'#4c4247');
  rect(g,x+3,y+3,w-6,2,'#716065');rect(g,x+3,y+9,w-5,1,'#a08066');
 }
 function ground(g,room){
  const me=room==='Mess Hall';
  const regions=scene.floor.filter(r=>r[4]===room),mask=new Path2D();
  for(const [x,y,w,h] of regions)mask.rect(x,y,w,h);
  const minX=me?756:716,minY=me?712:912,maxY=me?943:1156;
  g.save();g.clip(mask);
  rect(g,minX,minY,1252-minX,maxY-minY,'#342931');
  const colours=me?['#645249','#574747','#69564b','#5c4a47','#6b574d']:['#443e48','#49424c','#554951','#4a444d','#514550'];
  for(let r=0,y=minY;y<maxY;r++,y+=19)for(let l=0,x=minX-r%2*27;x<1252;l++){
   const n=100+r*139+l*29,w=40+Math.floor(rnd(n)*19),h=16;
   shape(g,[[x+1,y+3],[x+5,y],[x+w-7,y+1],[x+w-2,y+4],[x+w-3,y+h-2],[x+w-9,y+h],[x+3,y+h]],colours[(r*3+l*7)%5]);
   stroke(g,[[x+4,y+3],[x+7,y+1],[x+w-8,y+2]],1,'#c0a38744');
   for(let i=0;i<6;i++)rect(g,x+4+Math.floor(rnd(n+i*7+1)*(w-10)),y+4+Math.floor(rnd(n+i*9+3)*10),1+i%4,1,i%3?'#211c2338':'#cfad8632');
   x+=w;
  }
  if(me){
   light(g,915,829,144,'#e9935048','#f6b95300');
   light(g,1090,790,170,'#e8b66c32','#eab05b00');
   runner(g,949,774,276,68,['#5f3a33','#a06d4c','#c28d60']);
   for(const [x,y] of scene.commons.meal){
    oval(g,x,y+3,16,7,'#22181d93');rect(g,x-14,y-8,28,17,'#503931');
    rect(g,x-13,y-9,26,13,'#986e51');
    rect(g,x-10,y-7,20,2,'#bc9067');rect(g,x-10,y-2,20,1,'#775443');
   }
  }else{
   light(g,788,1019,108,'#f4b46639','#ef9c4300');
   light(g,1176,1050,164,'#f7bc732b','#ef9c4300');
   runner(g,919,976,294,19,['#3e5152','#688079','#9fae93']);
   runner(g,737,1025,105,48,['#554250','#886873','#b39586']);
  }
  g.restore();
  // Wall courses only along the real edges. Leave the east connecting passage visible.
  for(const [x,y,w,h] of regions){
   for(let u=x;u<x+w-4;u+=17){
    const len=Math.min(17,x+w-u);
    if(!scene.area(u+len/2,y-3))lattice(g,u,y-10,len);
    if(!scene.area(u+len/2,y+h+3))lattice(g,u,y+h,len);
   }
   for(let v=y;v<y+h-5;v+=15){
    const len=Math.min(15,y+h-v);
    if(!scene.area(x-3,v+len/2)){rect(g,x-10,v,10,len-1,'#322b36');rect(g,x-5,v+1,3,len-2,'#6b5557');}
    if(!scene.area(x+w+3,v+len/2)){rect(g,x+w,v,10,len-1,'#312932');rect(g,x+w+3,v+1,3,len-2,'#775e55');}
   }
  }
 }
 function runner(g,x,y,w,h,[field,border,stitch]){
  rect(g,x-3,y+1,w+6,h+1,'#221b24a0');
  rect(g,x,y,w,h,field);rect(g,x+2,y+2,w-4,2,border);rect(g,x+2,y+h-4,w-4,2,border);
  rect(g,x+4,y+4,2,h-8,border);rect(g,x+w-6,y+4,2,h-8,border);
  for(let i=10;i<w-8;i+=9){
   rect(g,x+i,y-2,1,2,stitch);rect(g,x+i,y+h,1,2,stitch);
   rect(g,x+i,y+5,1,2,stitch);rect(g,x+i,y+h-8,1,2,stitch);
  }
  for(let i=17;i<w-12;i+=19)shape(g,[[x+i-4,y+h/2],[x+i,y+h/2-3],[x+i+4,y+h/2],[x+i,y+h/2+3]],stitch);
 }
 function drawTable(g,o){
  const x=o.x-o.w/2,y=o.y-o.h/2,w=o.w,h=o.h;
  oval(g,o.x,o.y+15,w*.52,h*.50,'#1d172175');
  rect(g,x+10,y+25,w-20,h-13,'#4f352e');
  for(const u of [x+9,x+w-18]){rect(g,u,y+33,9,15,'#3b2830');rect(g,u+1,y+31,2,15,'#ab7651');}
  shape(g,[[x,y+5],[x+8,y],[x+w-8,y],[x+w,y+7],[x+w-3,y+h-9],[x+w-13,y+h-6],[x+10,y+h-5],[x,y+h-11]],'#8e6145');
  stroke(g,[[x+8,y+3],[x+w-10,y+3],[x+w-2,y+8]],2,'#ce996c');
  for(let j=1;j<=5;j++){
   const v=y+5+j*5;stroke(g,[[x+3,v],[x+w*.6,v+j%2],[x+w-4,v-1]],1.15,j%2?'#553a32':'#b6815d');
  }
  for(const [i,u] of [-81,-27,27,81].entries()){
   const px=o.x+u,cy=y+15;
   oval(g,px,cy+3,11,6,'#4e3837');oval(g,px,cy,10,5,i%2?'#b28a65':'#8b7471');oval(g,px,cy,7,3,'#6f4a38');
   oval(g,px-1,cy-1,3,1.6,i===3?'#bd8b58':'#9b6b4e');
   stroke(g,[[px+13,cy-3],[px+16,cy+6]],1.5,'#c6a57e');
  }
  oval(g,o.x,o.y+9,20,9,'#6a4638');
  for(let i=0;i<4;i++)oval(g,o.x-12+i*8,o.y+8-rnd(i+4)*4,6,4,'#c08d61');
 }
 function drawHearth(g,o){
  const x=o.x,y=o.y;
  shape(g,[[x-22,y-29],[x+17,y-29],[x+24,y-19],[x+23,y+21],[x+15,y+28],[x-21,y+27]],'#51434a');
  rect(g,x-17,y-28,33,4,'#a78267');
  rect(g,x-15,y-18,31,29,'#2b2228');
  rect(g,x-13,y+2,27,7,'#9d5139');
  shape(g,[[x-10,y+4],[x-9,y-3],[x-6,y-3],[x-4,y-10],[x,y-7],[x+5,y-16],[x+9,y-5],[x+10,y+5]],'#d78341');
  rect(g,x-1,y-3,4,7,'#ffc779');
  rect(g,x-16,y+14,34,8,'#69505b');rect(g,x-16,y+14,34,2,'#9a7668');
  oval(g,x,y-20,11,5,'#2d2c34');oval(g,x,y-21,9,3,'#615b68');
 }
 function drawBunk(g,o){
  const x=o.x-o.w/2,y=o.y-o.h/2,w=o.w,h=o.h;
  const palette=[['#734d63','#ad7687'],['#416161','#80a79a'],['#5f5576','#a394b1'],['#74543d','#b58b64']][o.tone];
  shape(g,[[x-2,y+8],[x+w+4,y+8],[x+w+3,y+h+6],[x-2,y+h+4]],'#26202b9e');
  rect(g,x,y,w,h-3,'#47312c');rect(g,x+3,y+3,w-6,h-9,'#815b47');rect(g,x+6,y+13,w-12,h-19,'#af8e72');
  rect(g,x+6,y+12,w-12,16,'#cbb391');rect(g,x+11,y+15,w-22,2,'#e4c9a3');
  runner(g,x+8,y+28,w-16,h-46,[palette[0],'#47383f',palette[1]]);
  rect(g,x+4,y+h-16,w-8,8,'#a17a5e');rect(g,x+4,y+h-15,w-8,2,'#c69875');
  for(const u of [x+3,x+w-9]){rect(g,u,y+h-7,6,6,'#4b3330');rect(g,u+2,y+h-7,1,5,'#ad7c61');}
 }
 function cabinet(g,o){
  const x=o.x-o.w/2,y=o.y-o.h/2,w=o.w,h=o.h;
  rect(g,x-2,y+4,w+4,h,'#241d26af');rect(g,x,y,w,h,'#79523e');rect(g,x+2,y+2,w-4,h-5,'#513a34');rect(g,x,y+1,w,3,'#a17253');
  for(let i=0;i<Math.floor(w/12);i++){
   const u=x+7+i*12;
   if(o.type==='reviewPantry'){
    oval(g,u,y+8,5,5,i%2?'#bca078':'#9f7857');rect(g,u-2,y+2,4,2,'#766048');rect(g,u-4,y+15,8,4,'#ab876a');
   }else if(o.type==='reviewMending'&&i%2===0){
    rect(g,u-3,y+6,13,7,i?'#997c75':'#ae9377');rect(g,u-2,y+8,11,1,'#634955');
   }else {rect(g,u-3,y+8,1,h-12,'#a17c58');}
  }
 }
 // Original bent legs and chair layer, using each resident's approved upright
 // upper body at its normal scale. The pose is drawn only once the real meal starts.
 const clothes=[
  ['#494553','#6b625f','#846d58','#ba8a62'],
  ['#3c4843','#64705d','#876b4d','#bf9671'],
  ['#544350','#796072','#71535c','#c78d69'],
  ['#4c3d39','#74584a','#685d48','#b6845d']
 ];
 const poseCuts=[.56,.55,.57,.55];
 scene.paintSupper=function(g,d,f){
  if(!f||!clothes[d.id])return false;
  const x=Math.round(d.x),y=Math.round(d.y),[shade,trousers,sleeve,skin]=clothes[d.id];
  const cut=Math.round(f.h*poseCuts[d.id]),ratio=105/f.h,w=Math.round(f.w*ratio),h=Math.round(cut*ratio);
  // Separate small spoon movements, never one synchronous loop.
  const phase=((d.anim||0)+781*d.id)%3800;
  const lift=phase>2060&&phase<2780?Math.round(12*Math.sin((phase-2060)/720*Math.PI)):0;
  g.save();g.translate(x,y);g.imageSmoothingEnabled=false;
  // Chair back is behind the shoulders; seat and feet share the chair's floor shadow.
  rect(g,-17,-41,34,37,'#3e2c2a');rect(g,-15,-38,30,5,'#98724f');
  rect(g,-17,-37,3,34,'#74533c');rect(g,14,-37,3,34,'#694935');
  shape(g,[[-18,-9],[16,-9],[20,1],[16,4],[-17,4],[-20,0]],'#9e754e');
  rect(g,-16,3,4,10,'#52382c');rect(g,12,3,4,10,'#543b31');
  rect(g,-15,4,1,7,'#a07b55');rect(g,13,4,1,7,'#a07b55');
  shape(g,[[-16,-13],[16,-13],[19,-4],[15,6],[9,8],[7,2],[-7,2],[-9,8],[-16,6],[-19,-4]],shade);
  shape(g,[[-14,-12],[-3,-12],[-4,-1],[-9,5],[-15,5],[-16,-3]],trousers);
  shape(g,[[3,-12],[14,-12],[16,-3],[15,5],[9,5],[4,-1]],trousers);
  for(const u of [-15,8]){
   rect(g,u,4,7,7,'#33292a');rect(g,u-1,10,10,4,'#393034');rect(g,u,10,7,1,'#776252');
  }
  g.drawImage(f.c,f.l,f.t,f.w,cut,-Math.round(w/2),-h-7,w,h);
  // Stepped forearms hide the old standing crop edge; the bowl rests on the lap.
  shape(g,[[-19,-20],[-14,-20],[-8,-12],[-9,-8],[-16,-10]],sleeve);
  rect(g,-12,-11,6,4,skin);
  shape(g,[[18,-21],[21,-16],[16,-9-lift],[11,-9-lift],[11,-13-lift]],sleeve);
  rect(g,10,-13-lift,6,4,skin);
  oval(g,0,-8,10,4,'#382d2b');oval(g,0,-10,10,3,'#8b694d');oval(g,0,-10,7,2,'#594233');
  rect(g,-4,-11,4,1,'#bc9665');rect(g,9,-16-lift,2,4,'#cab388');rect(g,8,-17-lift,4,2,'#dbbd8a');
  g.restore();
  return true;
 };
 const baseView=scene.view;
 scene.view=function(width,height,x,y){
  const v=baseView(width,height,x,y);
  if(scene.area(x,y)==='Bunkroom')v.y-=Math.min(74,Math.max(0,(y-931)*1.22));
  return v;
 };
 const base=scene.paintFloor;
 scene.paintFloor=function(g){
  base(g);
  ground(g,'Mess Hall');ground(g,'Bunkroom');
  for(const o of scene.props){
   if(o.type==='messTable')drawTable(g,o);
   else if(o.type==='cookHearth')drawHearth(g,o);
   else if(o.type==='bunk')drawBunk(g,o);
   else if(o.type==='reviewPantry'||o.type==='reviewMending'||o.label==='Blanket chest')cabinet(g,o);
  }
  for(const [x,y] of [[774,825],[867,827],[736,981],[834,1064],[1233,1035]]){
   light(g,x,y,53,'#f1b86b30','#f1b46e00');
   rect(g,x-4,y-3,8,8,'#40313a');rect(g,x-2,y-7,4,8,'#c18045');rect(g,x-1,y-5,2,4,'#ffe6a3');
  }
 };
})();
