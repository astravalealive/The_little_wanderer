(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenFrostholdKeep=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const W=480,H=400;
 const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 function p(g,a,c){g.fillStyle=c;g.beginPath();g.moveTo(a[0][0],a[0][1]);for(let i=1;i<a.length;i++)g.lineTo(a[i][0],a[i][1]);g.closePath();g.fill();}
 function oval(g,x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();}
 function glow(g,x,y,w,center,edge){
  const a=g.createRadialGradient(x,y,2,x,y,w);a.addColorStop(0,center);a.addColorStop(1,edge);r(g,x-w,y-w,w*2,w*2,a);
 }
 function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 function stone(g,rng,x,y,w,h,t){
  const f=['#43515b','#4b5a63','#54616a','#46555e','#58646a','#4f5c62'];
  p(g,[[x+3,y],[x+w-3,y],[x+w,y+3],[x+w-1,y+h-3],[x+w-5,y+h],[x+1,y+h],[x,y+4]],f[t]);
  r(g,x+4,y+1,w-8,1,'#93a9b058');r(g,x+4,y+h-2,w-6,1,'#1b2835a0');
  for(let j=0;j<7;j++){
   const u=x+4+Math.floor(rng()*Math.max(1,w-9)),v=y+3+Math.floor(rng()*(h-6));
   r(g,u,v,1+Math.floor(rng()*4),1,j%3?'#b2c4c421':'#27313e60');
  }
  if(t===2){r(g,x+7,y+5,18,1,'#a6bdc04a');r(g,x+26,y+6,13,1,'#a6bdc033');r(g,x+17,y+7,15,1,'#a6bdc02a');}
  if(t===4){r(g,x+5,y+10,9,1,'#14212e43');r(g,x+13,y+11,5,1,'#14212e43');r(g,x+17,y+12,4,1,'#14212e43');}
 }
 function embrasure(g,x,door){
  p(g,[[x-30,47],[x-30,25],[x-19,15],[x+19,15],[x+30,25],[x+30,47]],'#16222b');
  p(g,[[x-29,46],[x-29,25],[x-19,15],[x+19,15],[x+29,25],[x+29,46],[x+23,44],[x+23,28],[x+16,21],[x-16,21],[x-23,28],[x-23,44]],'#82919a');
  r(g,x-26,31,3,14,'#b5c3c8');r(g,x+24,31,3,14,'#566975');r(g,x-21,43,42,3,'#9d9c86');
  r(g,x-18,46,36,5,'#596e76');r(g,x-13,46,26,1,'#bacacd');
  const lines=door==='royal'?[[x-9,36],[x,29],[x+9,36],[x,39]]:[[x-8,37],[x-8,32],[x+8,32],[x+8,37],[x+4,41],[x-4,41]];
  p(g,lines,'#c6b184');
  r(g,x-27,21,5,1,'#c8dae6');r(g,x+13,17,6,1,'#c8dae6');
 }
 function shelf(g,x,y,w,h,side){
  const u=x+2,v=y+4,n=w-4;
  r(g,x+3,y+6,w+5,h+3,'#14202866');
  p(g,[[x,y+4],[x+6,y],[x+w-5,y],[x+w,y+4],[x+w,y+h-7],[x+w-4,y+h],[x+3,y+h],[x,y+h-4]],'#292b2b');
  r(g,u+1,v,n-1,h-12,'#594b3f');r(g,u+1,v,n-1,3,'#a18667');r(g,u+3,v+4,n-5,h-20,'#443c34');
  for(let j=11;j<h-12;j+=22){
   r(g,u+2,y+j,n-4,3,'#292624');r(g,u+5,y+j+2,n-10,1,'#af8c6e');
   if(side==='left'){
    for(let b=0;b<3;b++){r(g,u+8+b*12,y+j-8,8,8,['#676c67','#8c6e5b','#565b65'][b]);r(g,u+8+b*12,y+j-8,8,1,'#b1a389');}
   }else{
    oval(g,u+12,y+j-4,6,7,'#b3a17e');oval(g,u+12,y+j-4,4,5,'#713f35');
    r(g,u+24,y+j-8,13,7,'#777e7b');r(g,u+27,y+j-9,8,2,'#ad9e7e');
   }
  }
  r(g,u+2,y+h-9,n-4,4,'#716359');r(g,u+2,y+h-5,n-4,2,'#a48369');
 }
 function warTable(g){
  p(g,[[178,70],[188,109],[297,113],[307,99],[303,69]],'#18222c90');
  p(g,[[183,63],[193,60],[286,60],[297,64],[300,98],[294,108],[188,108],[180,101]],'#36302c');
  p(g,[[187,64],[293,64],[296,95],[184,95]],'#695244');
  r(g,189,65,100,2,'#ad8c66');r(g,192,95,95,4,'#3b3029');
  for(let i=0;i<5;i++)r(g,197+i*20,69,1,21,'#33292370');
  p(g,[[212,69],[267,69],[273,87],[267,90],[211,90],[207,86]],'#3b352e');
  p(g,[[211,68],[266,68],[271,86],[265,88],[212,88],[209,85]],'#b9a784');
  p(g,[[216,80],[228,73],[236,77],[245,72],[255,77],[266,75],[268,85],[217,84]],'#716762');
  p(g,[[219,83],[230,82],[235,79],[241,80],[247,76],[257,80],[261,77],[263,85]],'#576b6d');
  for(const [x,y] of [[231,78],[248,78],[254,83]])r(g,x,y,3,2,'#824e3f');
  r(g,197,75,8,6,'#8c785e');r(g,200,74,2,1,'#c6a46d');
  oval(g,284,82,5,4,'#373735');oval(g,284,81,3,2,'#bb9767');
 }
 function runner(g){
  p(g,[[195,110],[285,110],[284,300],[272,319],[209,319],[196,300]],'#18273366');
  p(g,[[195,109],[283,109],[281,291],[273,317],[207,317],[197,290]],'#56505b');
  p(g,[[199,112],[279,112],[277,291],[270,313],[210,313],[201,290]],'#69454b');
  r(g,200,114,78,2,'#a58670');r(g,204,116,2,170,'#ab8a6c');r(g,273,116,2,170,'#ab8a6c');
  for(let i=0;i<8;i++){const y=130+23*i,x=i%2?221:226;
   p(g,[[240,y-5],[255,y+2],[240,y+13],[225,y+2]],'#b39672');
   p(g,[[240,y-3],[251,y+2],[240,y+10],[229,y+2]],'#744e50');
   r(g,x,y+5,2,2,'#b88f6d');
  }
  for(let x=208;x<274;x+=4)r(g,x,317,1,3,'#b19b7d');
 }
 function stair(g){
  p(g,[[213,269],[268,269],[280,302],[267,317],[214,317],[201,303]],'#22313b94');
  p(g,[[220,264],[260,264],[274,304],[262,311],[218,311],[206,304]],'#586871');
  p(g,[[226,266],[254,266],[266,302],[214,302]],'#1b2633');
  for(let i=0;i<6;i++){
   const y=270+i*5,n=14+i*2;
   r(g,240-n,y,n*2,3,['#293743','#344451','#3b4c58','#4a5a65','#50606b','#606f75'][i]);
   r(g,240-n,y+3,n*2,1,'#182630b8');
  }
  p(g,[[219,266],[224,266],[214,304],[206,304]],'#a3afb0');
  p(g,[[256,266],[260,266],[274,304],[266,304]],'#7e8c8f');
  r(g,216,303,48,5,'#989e91');r(g,220,307,40,1,'#cab88f');
  p(g,[[236,306],[244,306],[240,310]],'#503c36');
 }
 function torch(g,x,y){
  r(g,x-3,y+2,6,11,'#222a32');r(g,x-2,y+4,4,6,'#a4835e');
  p(g,[[x-2,y+4],[x-3,y],[x-1,y-6],[x+1,y-4],[x+3,y+1],[x+2,y+4]],'#dc9655');
  r(g,x-1,y-2,2,5,'#ffe3a8');
 }
 function paint(g){
  const rng=random(417118);
  r(g,0,0,W,H,'#111a24');
  const outside=g.createLinearGradient(0,0,0,H);outside.addColorStop(0,'#263849');outside.addColorStop(.56,'#131e29');outside.addColorStop(1,'#1d2936');
  r(g,13,12,454,372,outside);
  r(g,23,30,434,345,'#1d2a36');
  g.save();g.beginPath();g.rect(28,41,424,326);g.clip();
  for(let y=43,i=0;y<366;y+=21,i++)
   for(let x=29-i%2*19+Math.floor(rng()*4);x<452;){const w=31+Math.floor(rng()*22);stone(g,rng,x,y,w-2,19,Math.floor(rng()*6));x+=w;}
  p(g,[[56,42],[85,42],[198,190],[137,192]],'#c6e9ff19');
  p(g,[[391,42],[420,42],[333,203],[278,198]],'#c6e9ff18');
  const sk=g.createLinearGradient(0,45,0,126);sk.addColorStop(0,'#13222fce');sk.addColorStop(1,'#22333b00');r(g,28,44,424,82,sk);
  glow(g,102,83,89,'#a8ccdf30','#bce0f300');glow(g,378,80,89,'#a8ccdf30','#bce0f300');
  runner(g);
  g.restore();
  // Bevels frame the floor but never take over walkable tile footprints.
  r(g,18,29,10,345,'#2d3d4c');r(g,452,29,10,345,'#283b4b');
  for(let y=51;y<366;y+=24){r(g,18,y,9,2,'#70889a');r(g,453,y,8,1,'#687d8c');r(g,27,y+3,2,15,'#172b39');}
  for(let x=20;x<452;x+=23){r(g,x,21,22,19,'#5e7180');r(g,x,20,20,2,'#9cafb9');r(g,x,38,20,2,'#2a3b49');r(g,x,23,1,12,'#738d9d');}
  for(const x of [68,240,410]){
   p(g,[[x-15,37],[x-15,23],[x-7,14],[x+7,14],[x+15,24],[x+15,37]],'#263b50');
   p(g,[[x-11,35],[x-11,25],[x-5,18],[x+5,18],[x+11,25],[x+11,35]],'#c1deed');
   r(g,x-1,19,2,16,'#50687c');r(g,x-11,29,22,1,'#637f93');
   r(g,x-14,36,28,2,'#a1b3b9');
  }
  embrasure(g,145,'royal');embrasure(g,335,'tower');
  for(const x of [97,384]){
   p(g,[[x-10,30],[x+10,30],[x+10,59],[x,65],[x-10,59]],'#352734');
   p(g,[[x-7,33],[x+7,33],[x+7,58],[x,62],[x-7,58]],'#844e54');
   p(g,[[x,38],[x+3,45],[x,51],[x-3,45]],'#cdb181');
  }
  shelf(g,55,65,55,100,'left');shelf(g,370,65,55,100,'right');warTable(g);stair(g);
  for(const [x,y] of [[46,58],[434,58],[40,333],[440,333]]){
   glow(g,x,y,66,'#f5b27052','#f8b27700');torch(g,x,y);
  }
  r(g,18,368,197,8,'#657682');r(g,265,368,197,8,'#637582');
  r(g,21,374,193,3,'#364c60');r(g,266,374,193,3,'#324758');
  p(g,[[213,367],[267,367],[270,376],[264,386],[216,386],[210,376]],'#3b4e5b');
  r(g,216,368,48,4,'#a5aba6');r(g,220,374,40,1,'#d2c7a7');
  for(let i=0;i<27;i++)r(g,214+Math.floor(rng()*51),377+Math.floor(rng()*6),1+Math.floor(rng()*2),1,'#c0d4dd6b');
 }
 const labels=Object.freeze({royal:'Royal Chambers',tower:'Watchtower',dungeon:'Down to the dungeon',exit:'Out to the courtyard'});
 function focus(room,links){
  const n=links.find(d=>Math.hypot(d.x-room.x,d.y-room.y)<35);
  if(n)return labels[n.id]||'';
  return Math.abs(room.x-240)<35&&room.y>=327?labels.exit:'';
 }
 function guard(g,x,y,clock){
  g.save();g.translate(Math.round(x),Math.round(y));const leg=Math.floor(clock/170)%2;
  oval(g,0,2,13,4,'#15222ba0');r(g,-8,-9+leg*2,6,10,'#24282f');r(g,3,-9-leg*2,6,10,'#282931');
  p(g,[[-8,-34],[6,-34],[11,-28],[10,-6],[4,-4],[-11,-9],[-12,-28]],'#333b45');
  p(g,[[-7,-31],[7,-29],[7,-12],[2,-10],[-7,-13]],'#6a7b84');
  r(g,-7,-18,14,4,'#3f3430');r(g,-1,-18,3,3,'#a18a66');
  p(g,[[-7,-34],[-7,-44],[-3,-49],[4,-49],[8,-44],[8,-34]],'#2a3541');
  p(g,[[-6,-41],[-2,-47],[4,-47],[7,-42],[6,-40],[-6,-40]],'#8b9ca3');
  r(g,-4,-40,9,6,'#b49b86');r(g,-7,-40,15,2,'#627681');r(g,0,-41,2,8,'#b3c1c4');
  oval(g,10,-20,8,11,'#392932');oval(g,10,-21,6,9,'#785355');oval(g,10,-21,2,3,'#b1a18a');
  r(g,-12,-27,3,13,'#8b9d9f');r(g,-12,-14,3,2,'#b38e66');
  g.restore();
 }
 function view(w,h){
  const wide=w/h>1.43&&h<500;
  const z=Math.min(w/W,Math.max(90,h-148)/H),left=(w-W*z)/2;
  const top=wide?38:Math.max(22,(h-H*z)/2-25);
  return {z,left,top,bottom:top+H*z};
 }
 return {width:W,height:H,paint,focus,guard,view};
});
