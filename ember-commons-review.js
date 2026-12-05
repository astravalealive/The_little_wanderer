(function(){
 'use strict';
 if(!window.__isolatedForgeReview)return;
 const scene=window.HaigenEmberInterior;
 if(!scene?.commons||!scene.paintFlow)throw Error('Commons review requires the current isolated forge.');
 // The review is loaded before the engine constructs its single roster.
 // Retain only a read closure, then restore the original constructor immediately.
 const forge=window.HaigenEmberForge,cleanCrew=forge.cleanCrew;
 let readProvisions=()=>null,lastCount,pantryLine;
 forge.cleanCrew=function(...args){
  const crew=cleanCrew.apply(this,args);
  readProvisions=()=>crew.provisions;
  forge.cleanCrew=cleanCrew;
  return crew;
 };
 function pantryContents(){
  const n=readProvisions();
  if(n===lastCount)return pantryLine;
  lastCount=n;
  const count=n===null?'Stock not available.':n===0?'No prepared meals left.':
   n===1?'1 prepared meal in stock.':n+' prepared meals in stock.';
  return pantryLine='Ration sacks and lidded jars. '+count+' You can sell prepared meals to the crew at the Ore tally.';
 }
 const fittings=window.__emberSharedRoomFittings;
 const architecture=window.__emberChamberArchitecture;
 const cells={table:[0,0,422,156],pantry:[424,0,252,156],stone:[0,158,202,173],
  beds:[204,324,444,564].map(x=>[x,158,116,192])};
 function fit(g,src,x,y,w,h){
  if(!fittings?.complete||fittings.naturalWidth!==704)return false;
  g.save();g.imageSmoothingEnabled=false;g.drawImage(fittings,...src,x,y,w,h);g.restore();return true;
 }
 const pantry=[756,811,150,73,'Mess Hall'],quiet=[716,912,174,244,'Bunkroom'];
 scene.floor.push(pantry,quiet);
 const fixtures=[
  {x:806,y:865,w:63,h:22,type:'reviewPantry',label:'Mess Hall pantry',inspect:[802,839],
   get line(){return pantryContents();}},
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
 const chambers={
  'Mess Hall':{src:0,split:105,x:756,y:712,w:496,h:231,edge:60,west:886,east:1252},
  Bunkroom:{src:340,split:105,x:716,y:912,w:536,h:244,edge:76,west:716,east:1175},
  'Stonecutters’ Hall':{src:680,split:105,x:92,y:473,w:313,h:276,edge:82,west:92,east:405},
  Gatehall:{src:1020,split:105,y:437,edge:78,west:452,east:824},
  'Ore Stores':{src:1360,split:105,y:401,edge:84,west:886,east:1239}
 };
 function paintArchitecture(g,room){
  if(!architecture)return false;
  const {src,split,x,y,w,h,edge,west,east}=chambers[room];
  const groundMask=new Path2D(),wallMask=new Path2D();
  for(const [u,v,a,b,id] of scene.floor)if(id===room)groundMask.rect(u,v,a,b);
  // Scan the north facade against the full room plan, including adjacent chambers.
  // This lets solid cliffs rise wherever there is space without painting across any route.
  for(let v=y-edge;v<y;v++){
   let spans=[[west,east]];
   for(const [fx,fy,fw,fh] of scene.floor){
    if(v<fy-1||v>=fy+fh+1)continue;
    spans=spans.flatMap(([l,r])=>fx>=r||fx+fw<=l?[[l,r]]:
     [[l,Math.min(r,fx)],[Math.max(l,fx+fw),r]].filter(([a,b])=>a<b));
   }
   for(const [l,r] of spans)wallMask.rect(l,v,r-l,1);
  }
  g.save();g.imageSmoothingEnabled=false;g.clip(wallMask);
  g.drawImage(architecture,0,src,680,split,west,y-edge,east-west,edge);
  const shadow=g.createLinearGradient(0,y-edge,0,y-edge+19);
  shadow.addColorStop(0,'#1a151b');shadow.addColorStop(1,'#1a151b00');
  rect(g,west,y-edge,east-west,19,shadow);
  g.restore();
  if(!w)return true; // Gatehall and Ore floors paint under furniture in the Forge renderer.
  g.save();g.imageSmoothingEnabled=false;g.clip(groundMask);
  g.drawImage(architecture,0,src+split,680,340-split,x,y,w,h);
  g.restore();
  return true;
 }
 // Active-room cutaways allow the upper cliff to read at full height. The
 // opposite room is behind it only while viewed from here. Never covers the Vault.
 let look=null;
 const soften=n=>Math.max(0,Math.min(1,n));
 function paintCutaway(g){
  if(!architecture||!look)return;
  const {x,y,name}=look;
  const me=name==='Mess Hall',bunk=name==='Bunkroom';
  if(!me&&!bunk)return;
  const alpha=me?soften((x-912)/64)*soften((y-711)/33):
   soften((1160-x)/51)*soften((y-923)/44);
  if(alpha<=0)return;
  const [left,top,w,h]=me?[902,611,337,101]:[716,809,456,103];
  const {src,split}=chambers[name];
  g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=false;
  g.drawImage(architecture,0,src,680,split,left,top,w,h);
  // Blend into the cutaway rock at the upper lip rather than stopping on a hard seam.
  const shade=g.createLinearGradient(0,top,0,top+22);
  shade.addColorStop(0,'#1d1823ef');shade.addColorStop(1,'#1d182300');
  rect(g,left,top,w,22,shade);
  g.restore();
 }
 function ground(g,room){
  const me=room==='Mess Hall';
  const regions=scene.floor.filter(r=>r[4]===room),mask=new Path2D();
  for(const [x,y,w,h] of regions)mask.rect(x,y,w,h);
  const minX=me?756:716,minY=me?712:912,maxY=me?943:1156;
  g.save();g.clip(mask);
  const painted=!!architecture;
  if(!painted)rect(g,minX,minY,1252-minX,maxY-minY,'#342931');
  const colours=me?['#65554a','#5b4841','#6d594a','#5d4c45','#6a5445']:['#414752','#494651','#534b54','#414852','#494b56'];
  if(!painted)for(let r=0,y=minY;y<maxY;r++,y+=19)for(let l=0,x=minX-r%2*27;x<1252;l++){
   const n=100+r*139+l*29,w=40+Math.floor(rnd(n)*19),h=16;
   shape(g,[[x+1,y+3],[x+5,y],[x+w-7,y+1],[x+w-2,y+4],[x+w-3,y+h-2],[x+w-9,y+h],[x+3,y+h]],colours[(r*3+l*7)%5]);
   stroke(g,[[x+4,y+3],[x+7,y+1],[x+w-8,y+2]],1,'#c0a38744');
   for(let i=0;i<6;i++)rect(g,x+4+Math.floor(rnd(n+i*7+1)*(w-10)),y+4+Math.floor(rnd(n+i*9+3)*10),1+i%4,1,i%3?'#211c2338':'#cfad8632');
   x+=w;
  }
  if(me){
   light(g,915,829,152,'#f0a75e65','#f6b95300');
   light(g,1090,790,170,'#e8b66c32','#eab05b00');
   runner(g,949,775,276,69,['#713b3a','#b67e55','#d2a56d']);
   for(let x=979;x<1225;x+=15){
    rect(g,x,861,4,3,'#b29469');rect(g,x+1,861,2,1,'#d3b886');
   }
   for(const [x,y] of scene.commons.meal){
    oval(g,x,y+3,16,7,'#22181d93');rect(g,x-14,y-8,28,17,'#503931');
    rect(g,x-13,y-9,26,13,'#986e51');
    rect(g,x-10,y-7,20,2,'#bc9067');rect(g,x-10,y-2,20,1,'#775443');
   }
  }else{
   light(g,788,1019,108,'#f4b46639','#ef9c4300');
   light(g,1176,1050,164,'#f7bc732b','#ef9c4300');
   runner(g,910,977,314,19,['#405663','#759186','#adc0a4']);
   for(let x=936;x<1220;x+=28){rect(g,x,1001,7,2,'#9c9385');rect(g,x+2,1001,3,1,'#c6b8a2');}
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
  if(fit(g,cells.table,x,y-15,w,75))return;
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
  oval(g,o.x,y+h-4,w*.50,9,'#22212b85');
  if(fit(g,cells.beds[o.tone],x,y,w,h))return;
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
  if(o.type==='reviewPantry'){
   oval(g,o.x,y+h-1,w*.52,9,'#261b2390');
   if(fit(g,cells.pantry,x,y-17,w,38))return;
  }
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
 function workshop(g){
  const [x,y,w,h]=scene.floor.find(p=>p[4]==='Stonecutters’ Hall');
  const tray=new Path2D();tray.rect(x,y,w,h);
  g.save();g.clip(tray);
  const painted=!!architecture;
  if(!painted)rect(g,x,y,w,h,'#292b39');
  if(!painted)for(let row=0,v=y-5;v<y+h;v+=23,row++){
   for(let n=0,u=x-row%2*22;u<x+w;n++){
    const k=20+row*807+n*83,span=35+Math.trunc(rnd(k)*28);
    shape(g,[[u+2,v+5],[u+8,v],[u+span-8,v+1],[u+span-2,v+5],[u+span-3,v+17],[u+span-10,v+20],[u+5,v+20],[u+2,v+16]],
     ['#464653','#535062','#504c5a','#56545e','#474852'][k%5]);
    stroke(g,[[u+5,v+5],[u+9,v+2],[u+span-10,v+2]],1.2,'#c4b6ad6e');
    for(let j=0;j<8;j++)rect(g,u+8+Math.trunc(rnd(k+j*11)*(span-16)),v+6+Math.trunc(rnd(k+j*19)*9),1+j%3,1,j%3?'#21253274':'#aca3985d');
    u+=span;
   }
  }
  light(g,158,547,115,'#e4a37166','#cf834000');
  light(g,356,641,126,'#b1b4d055','#778a9f00');
  for(let i=0;i<80;i++){
   const u=122+rnd(i*11+79)*109,v=543+rnd(i*17+7)*40;
   rect(g,u|0,v|0,i%5===0?5:2,i%8===0?2:1,i%4?'#8d839677':'#cab5a18b');
  }
  // Bright tactile work zone, quiet middle aisle. All artwork fits real collision props.
  for(const o of scene.props.filter(o=>scene.area(o.x,o.y)==='Stonecutters’ Hall')){
   const a=o.x-o.w/2,b=o.y-o.h/2;
   oval(g,o.x,b+o.h-1,o.w*.56,8,'#1c1c26b8');
   if(o.label==='Half-carved keystone'&&fit(g,cells.stone,a,b-29,o.w,69))continue;
   if(o.type==='bench'){
    rect(g,a+5,b+20,o.w-10,o.h-15,'#3d3036');
    shape(g,[[a,b+5],[a+7,b],[a+o.w-4,b],[a+o.w,b+18],[a+o.w-4,b+25],[a+2,b+25]],'#8d674c');
    rect(g,a+4,b+20,o.w-8,3,'#bd9871');
    for(let j=0;j<4;j++){
     const u=a+9+j*12;stroke(g,[[u,b+12],[u+7,b+4]],2,'#b8a58f');rect(g,u+5,b+4,6,3,'#666270');
    }
    for(const u of [a+6,a+o.w-12]){rect(g,u,b+23,6,o.h-22,'#492f32');rect(g,u+1,b+24,2,o.h-24,'#94674e');}
   }else{
    for(let j=0;j<4;j++){
     const u=a+7+j*(o.w-14)/4,v=b+(j%2)*10;
     shape(g,[[u-4,v+8],[u+1,v+2],[u+13,v+1],[u+18,v+6],[u+15,v+18],[u-2,v+19]],j%2?'#655d68':'#5e5664');
     stroke(g,[[u,v+8],[u+3,v+4],[u+12,v+3],[u+16,v+6]],1.4,'#b1a1a0');
    }
   }
  }
  for(const [u,v] of [[133,557],[371,550],[346,711],[141,722]]){
   light(g,u,v-6,69,'#f3aa5853','#ed922000');
   rect(g,u-4,v-16,8,16,'#3a2d34');rect(g,u-7,v-19,14,4,'#8e6652');
   rect(g,u-3,v-24,6,9,'#c47d3f');rect(g,u-1,v-22,3,5,'#ffe398');
  }
  g.restore();
 }
 const oldFlow=scene.paintFlow;
 scene.paintFlow=function(g,clock){
  oldFlow(g,clock);
  paintCutaway(g);
  g.save();
  const pulse=.6+.21*Math.sin(clock*.014)+.13*Math.sin(clock*.037);
  g.globalAlpha=Math.max(.18,pulse);
  shape(g,[[909,838],[909,833],[912,828],[914,829],[918,823],[920,832],[920,837]],'#f3ac54');
  rect(g,913,832,3,4,'#ffeab0');
  if(fittings?.naturalWidth===704){
   // A few short steady curls above the pot, not a noisy full-screen particle effect.
   for(let i=0;i<6;i++){
    const t=(clock*.00045+i*.16)%1;
    const x=1088+Math.sin(t*8+i)*4,y=799-t*17;
    g.globalAlpha=Math.sin(Math.PI*t)*.23;
    stroke(g,[[x,y+2],[x+1,y],[x-2,y-2]],1.35,'#ffe0ae');
   }
  }
  g.restore();
 };
 const baseView=scene.view;
 scene.view=function(width,height,x,y){
  const v=baseView(width,height,x,y),name=scene.area(x,y);
  look={name,x,y};
  if(name==='Bunkroom')v.y-=Math.min(74,Math.max(0,(y-931)*1.22));
  return v;
 };
 const base=scene.paintFloor;
 scene.paintFloor=function(g){
  base(g);
  for(const name of Object.keys(chambers))paintArchitecture(g,name);
  workshop(g);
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
