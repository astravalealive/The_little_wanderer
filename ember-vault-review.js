(function(){
 'use strict';
 if(!window.__isolatedForgeReview||!window.__emberVaultReview)return;
 const scene=window.HaigenEmberInterior;
 const original=scene.paintFloor, oldView=scene.view, oldFlow=scene.paintFlow;
 if(!oldFlow||scene.WIDTH!==1280)throw Error('Magma Vault review needs the current Great Forge.');
 // Real walkable basalt, not a backdrop laid over the collision map. The old hall connects
 // through a short raised throat, across the main span, onto a long turning balcony.
 const name='Magma Vault';
 const bridge=[1014,303,745,86,name],balcony=[1736,126,153,503,name],
       overlook=[1500,493,254,91,name],crown=[1755,79,120,64,name];
 const decks=[bridge,balcony,overlook,crown];
 scene.floor.push(...decks);
 scene.WIDTH=1940;
 const measure={x:1032,y:0,w:908,h:766};
 const SIZE=scene.WIDTH;
 const art=window.__emberVaultBackdrop;
 const R=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 const P=(g,points,color)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();};
 const L=(g,points,w,color)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=color;g.stroke();};
 const rand=i=>{const n=Math.sin(i*31.127+8.01)*24757.49;return n-Math.floor(n);};
 const ease=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
 function halo(g,x,y,r,a,b){
  const f=g.createRadialGradient(x,y,5,x,y,r);f.addColorStop(0,a);f.addColorStop(1,b);
  R(g,x-r,y-r,r*2,r*2,f);
 }
 // Around the transition the camera pulls back and looks into the cavern. It depends
 // only on the real player position, so it never takes control away or hides the input.
 scene.view=function(w,h,x,y){
  const v=oldView(w,h,x,y), into=ease(918,1260,x)* (1-ease(638,715,y));
  if(into<=0)return v;
  const far=ease(1450,1740,x), lean=(w>h?120:127)*(1-far*.70), z=v.z*(1-into*(w>h?.23:.14));
  const fx=Math.min(92,Math.max(w-SIZE*z,w*.5-(x+lean*into)*z));
  const fy=Math.max(h*.34-y*z, h*(w>h?.42:.47)-y*z-70);
  return {x:v.x+(fx-v.x)*into,y:v.y+(fy-v.y)*into,z,labelTop:v.labelTop};
 };
 const vaultClip=new Path2D(),floorClip=new Path2D();
 // Do not touch the bytes of the existing Ore Stores and living-quarters painting.
 vaultClip.rect(1032,0,908,401);vaultClip.rect(1241,401,699,365);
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
  if(art?.complete&&art.naturalWidth){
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
   const out=side?!scene.area(x+.7,y+5)||!scene.area(x-.7,y+5)
     :!scene.area(x+5,y+.7)||!scene.area(x+5,y-.7);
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
   const b=y+h;
   P(g,[[x,b-3],[x+w,b-3],[x+w,b+19],[x+w-15,b+30],[x+14,b+30],[x,b+19]],'#2d2332');
   for(let u=x+5;u<x+w-7;u+=28)L(g,[[u,b+1],[u+4,b+12],[u+4,b+26]],2,'#6d494f');
   L(g,[[x+5,b+4],[x+w-6,b+3]],3,'#8f594e9c');
  }
  g.save();g.clip(floorClip);
  R(g,1014,79,875,551,'#28232f');
  for(let y=76,row=0;y<634;y+=23,row++){
   for(let x=1005-row%2*27,i=0;x<1895;i++){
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
  for(const [x,y] of [[1067,313],[1146,379],[1284,313],[1438,379],[1554,313],[1859,153],[1869,378],[1851,603],[1538,571]])standard(g,x,y);
 }
 function smallRooms(g){
  // These two side chambers remain fully navigable; paint around the original props
  // and working lamps. The stonecutter gets cool dusty shale; the pilgrim gets warm slabs.
  for(const [label,palette] of [['Stonecutters’ Hall',['#4d4754','#57505d','#5b5661','#514d58']],
       ['Pilgrims’ Rest',['#5e494b','#5e4b52','#664e4c','#52444f']]]){
   const [a,b,w,h]=scene.floor.find(r=>r[4]===label),clip=new Path2D(),not=new Path2D();
   clip.rect(a,b,w,h);not.rect(a,b,w,h);
   for(const o of scene.props.filter(o=>scene.area(o.x,o.y)===label)){
    not.rect(o.x-o.w*.59-3,o.y-o.h*.73-3,o.w*1.22+6,o.h*1.37+10);
   }
   for(const [x,y] of scene.lamps.filter(([x,y])=>scene.area(x,y)===label))not.rect(x-11,y-34,22,45);
   g.save();g.clip(clip);g.clip(not,'evenodd');R(g,a,b,w,h,'#2d2631');
   for(let y=b-3,row=0;y<b+h;y+=25,row++){
    for(let x=a-row%2*17,i=0;x<a+w;i++){
     const k=43+row*211+i*23,d=30+Math.floor(rand(k)*28);
     P(g,[[x+1,y+4],[x+5,y],[x+d-7,y+1],[x+d-2,y+5],[x+d-3,y+19],[x+d-8,y+21],[x+4,y+21],[x+1,y+17]],palette[k%4]);
     L(g,[[x+4,y+4],[x+7,y+2],[x+d-8,y+3]],1,'#d0ae8453');
     L(g,[[x+5,y+19],[x+d-9,y+19]],1.4,'#25212f');
     for(let j=0;j<5;j++)R(g,x+7+rand(k+j*13)*(d-14),y+7+rand(k+j*17)*10,2,1,'#d1b09d33');
     x+=d;
    }
   }
   halo(g,a+w*.47,b+h*.56,w*.77,label==='Pilgrims’ Rest'?'#e3a05a54':'#9c9ab15a','#5d3f6200');
   if(label==='Pilgrims’ Rest'){
    P(g,[[a+94,b+33],[a+188,b+33],[a+202,b+81],[a+90,b+82]],'#77534e88');
    L(g,[[a+96,b+36],[a+186,b+36],[a+196,b+78],[a+94,b+78],[a+96,b+36]],1.6,'#ba9b7275');
   }else for(let j=0;j<45;j++){
    const x=a+32+rand(j*11)*(w-64),y=b+26+rand(j*21+9)*(h-53);
    R(g,x,y,j%4===0?6:2,1,j%4?'#7b75843a':'#bcb1a47b');
   }
   g.restore();
  }
 }
 scene.paintFloor=function(g){original(g);smallRooms(g);abyss(g);stoneDeck(g);};
 scene.paintVaultAir=function(g,t){
  // Furnace still handles its own existing channel; vault air only runs on the large preview.
  // Continue the distant upper rock across the viewport margin while the
  // camera looks up. No painting touches the traversable roof or old room.
  g.save();
  if(art){
   g.imageSmoothingEnabled=false;
   g.drawImage(art,0,0,art.naturalWidth,46,1032,-245,908,245);
   const ceiling=g.createLinearGradient(0,-245,0,0);
   ceiling.addColorStop(0,'#151322');ceiling.addColorStop(1,'#15132200');
   R(g,1032,-245,908,245,ceiling);
  }
  g.clip(vaultClip);
  if(art){
   for(const [k,a,b,x1,x2] of [[1,116,335,1334,1331],[2,120,518,1650,1567],[3,215,566,1858,1758]]){
    for(let i=0;i<24;i++){
     const u=(t*.00037+rand(k*673+i*9))%1,y=a+(b-a)*u;
     const x=x1+(x2-x1)*u+Math.sin(u*10+k)*6+(rand(k*19+i*17)-.5)*(k===2?23:13);
     if(scene.area(x,y)||scene.area(x,y+9))continue;
     g.globalAlpha=Math.sin(u*Math.PI)*(.23+rand(i*43)*.38);
     R(g,x|0,y|0,i%4===0?2:1,i%6===0?7:4,i%3?'#ffda84':'#fff0b2');
    }
   }
  }
  for(let i=0;i<34;i++){
   const u=(t*.00015+rand(i*12+41))%1;
   const x=1181+rand(i*17+1)*748+Math.sin(u*7+i)*11,y=657-rand(i*3+62)*313-u*(120+rand(i*19)*125);
   if(scene.area(x,y)===name)continue;
   g.globalAlpha=Math.sin(u*Math.PI)*(.22+rand(i*41)*.55);
   R(g,x|0,y|0,i%7===0?3:1,i%7===0?2:1,i%4?'#ffc26c':'#fd7040');
  }
  g.restore();
 };
 // Keep existing forge-flow contract/geometry untouched. This new effect is separately exposed.
 scene.paintFlow=function(g,t){oldFlow(g,t);scene.paintVaultAir(g,t);};
})();
