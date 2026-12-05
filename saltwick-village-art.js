(function(root){
 'use strict';
 const make=src=>({src,image:null});
 const architecture=make('./assets/saltwick-buildings.webp?v=sha-0ac06390d125');
 const residents=make('./assets/saltwick-residents.webp?v=sha-06a0fbb32625');
 const services=make('./assets/saltwick-services.webp?v=sha-a30b64fa3062');
 const livestock=make('./assets/saltwick-stock.webp?v=sha-4bd074b640ae');
 function ready(ref,w,h){
  if(!ref.image){
   if(typeof Image!=='function')return false;
   ref.image=new Image();ref.image.src=ref.src;
  }
  const a=ref.image;
  return a.complete&&a.naturalWidth===w&&a.naturalHeight===h;
 }
 const peopleOrder=['asa','runa','torsten','liv'];
 const animalOrder=['cattle','sheep','goats'];
 const kits={boathouse:0,fisher:1,bakery:2,inn:3,barn:4,cottage:5,house:5,
  netmaker:1,chandlery:5,harbourmaster:3};
 const civic={market:0,well:1,netmaker:2,chandlery:2,harbourmaster:3};
 const sizes={market:154,well:96,boathouse:172,fisher:144,bakery:157,inn:181,barn:163,cottage:137,house:137,
  netmaker:153,chandlery:150,harbourmaster:162};
 const dims={cattle:[70,49],sheep:[39,31],goats:[42,35]};
 const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
 function blit(g,image,cols,cellW,cellH,col,row,x,y,w,h,flip=false){
  g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
  g.drawImage(image,col*cellW,row*cellH,cellW,cellH,-Math.round(w/2),-h,w,h);g.restore();
 }
 function building(g,o){
  const k=o.type.slice(7),i=kits[k],s=o.size||1;
  if((o.id<280000||o.id>280011)&&!(o.id>=24000&&o.id<=24007))return false;
  const c=civic[k],custom=c!==undefined&&ready(services,448,448);
  if(!custom&&(i===undefined||!ready(architecture,672,448)))return false;
  const w=Math.round(sizes[k]*s*(k==='house'?[.92,1.04,1,.96][o.id%4]:1));
  oval(g,o.x+5,o.y+5,w*.49,13*s,'#2c302856');
  if(custom)blit(g,services.image,2,224,224,c%2,Math.floor(c/2),o.x,o.y+6,w,w,k==='chandlery');
  else blit(g,architecture.image,3,224,224,i%3,Math.floor(i/3),o.x,o.y+6,w,w,k==='house'&&o.id%2===1);
  return true;
 }
 function person(g,a,clock){
  const row=peopleOrder.indexOf(a.id);
  if(row<0||a.inside)return;
  const x=a.x,y=a.y;
  oval(g,x,y+1,15,6,'#31292266');
  if(!a.moving&&a.activity!=='Resting at home'&&!a.activity.startsWith('On the way')){
   const pulse=Math.floor(clock/170)%6;
   // Small working props, not fixed icons or repeated floating job labels.
   if(row===0){
    oval(g,x+18,y+2,9,4,'#39302474');r(g,x+11,y-7,15,8,'#70533b');
    r(g,x+12,y-7,13,2,'#b39061');r(g,x+16,y-10+(pulse%2),8,2,'#8fabad');
   }else if(row===1){
    r(g,x+12,y-19,17,6,'#94744c');r(g,x+14,y-13,3,12,'#594332');r(g,x+24,y-13,3,12,'#594332');
    oval(g,x+19,y-20,6,3,'#c9a366');if(pulse<3)r(g,x+17+pulse*3,y-25-pulse*2,2,2,'#e1d3af99');
   }else if(row===2){
    r(g,x+10,y-11,24,5,'#8e6948');r(g,x+12,y-6,3,5,'#574235');
    if(pulse===2)r(g,x+19,y-14,3,2,'#d6ba7b');
   }else{
    r(g,x+13,y-8,13,10,'#79583b');r(g,x+12,y-9,15,3,'#b29769');r(g,x+14,y-3,11,1,'#494032');
   }
  }
  const w=49,h=84;
  if(ready(residents,288,640)){
   const col=a.moving?1+((Math.floor(clock/140)+row)%2):0;
   blit(g,residents.image,3,96,160,col,row,a.x,a.y+2,w,h,a.dir==='left');
  }else{
   const robes=['#526c77','#926053','#526149','#a38b59'];
   const bob=a.moving?Math.round(Math.sin(clock*.025)*2):0;
   r(g,a.x-9,a.y-22+bob,18,18,robes[row]);r(g,a.x-6,a.y-34+bob,12,14,'#654a37');
   r(g,a.x-5,a.y-29+bob,10,8,'#d8a779');r(g,a.x-7,a.y-7,4,7,'#47342c');r(g,a.x+3,a.y-7,4,7,'#47342c');
  }
 }
 function animal(g,a,clock){
  const kind=a.kind,dm=dims[kind],row=animalOrder.indexOf(kind);
  if(!dm||row<0)return;
  oval(g,a.x,a.y+1,dm[0]*.27,dm[1]*.12,'#30291f62');
  if(ready(livestock,432,288)){
   const k=a.moving?1+(Math.floor(clock/190)%2):0;
   blit(g,livestock.image,3,144,96,k,row,a.x,a.y+2,dm[0],dm[1],a.dir==='left');
  }else{
   const [w,h]=dm,fg=['#74533b','#b9ac92','#787469'][row],d=a.dir==='left'?-1:1;
   oval(g,a.x,a.y-h*.39,w*.30,h*.25,fg);
   oval(g,a.x+d*w*.29,a.y-h*.52,w*.14,h*.17,fg);
   for(const sx of [-.22,.18])r(g,a.x+w*sx,a.y-h*.25,Math.max(3,w*.075),h*.24,'#59473b');
  }
 }
 function paintYard(g,pen){
  if(!pen)return;
  const {x,y,w,h}=pen;
  g.save();g.beginPath();if(typeof g.roundRect==='function')g.roundRect(x,y,w,h,24);else g.rect(x,y,w,h);g.clip();
  r(g,x,y,w,h,'#7a8155b8');
  for(let i=0;i<110;i++){
   const u=x+((i*89)%w),v=y+((i*47)%h);
   r(g,u,v,i%6+2,1,i%3?'#a6a06c80':'#494e3590');
  }g.restore();
  for(const [y0,top] of [[y,true],[y+h,false]]){
   for(const [x0,x1] of top?[[x,x+w]]:[[x,x+w*.41],[x+w*.59,x+w]]){
    r(g,x0,y0-6,x1-x0,5,'#554331');r(g,x0,y0-7,x1-x0,2,'#977653');r(g,x0,y0+2,x1-x0,3,'#76583b');
    for(let q=x0+1;q<=x1;q+=19){r(g,q,y0-10,4,17,'#503c2b');r(g,q,y0-10,2,10,'#997950')}
   }
  }
  for(const u of [x,x+w])for(let v=y;v<y+h;v+=15){r(g,u-2,v-4,5,16,'#6d5339');r(g,u-1,v-4,2,11,'#a78455')}
 }
 let foldImage=null,foldKey='';
 function yard(g,pen){
  if(!pen)return;
  const {x,y,w,h}=pen,key=w+':'+h;
  if(!foldImage||foldKey!==key){
   const c=document.createElement('canvas');c.width=w+24;c.height=h+24;
   paintYard(c.getContext('2d'),{x:12,y:12,w,h});foldImage=c;foldKey=key;
  }
  g.drawImage(foldImage,x-12,y-12);
 }
 let groundImage=null;
 function ground(g){
  if(!groundImage){
   const c=document.createElement('canvas');c.width=690;c.height=360;
   const q=c.getContext('2d');q.scale(.56,.56);q.translate(-1030,-7280);
   const patch=q.createRadialGradient(1270,7770,40,1270,7770,192);
   patch.addColorStop(0,'#7b8959ac');patch.addColorStop(.62,'#85875188');patch.addColorStop(1,'#7a7a3d00');
   q.save();q.translate(0,7770);q.scale(1,.53);q.translate(0,-7770);
   r(q,1078,7578,384,384,patch);q.restore();
   const tracks=[
    [[1550,7392],[1550,7450],[1680,7474],[1780,7460],[1910,7480],[2025,7415]],
    [[1910,7480],[1930,7550],[1888,7640],[1840,7694],[1555,7730],[1410,7760],[1280,7760]],
    [[1555,7730],[1530,7790],[1468,7850],[1480,7910],[1610,7910]],
    [[1840,7694],[1890,7780],[1910,7850],[1965,7900]]
   ];
   q.lineJoin=q.lineCap='round';
   for(const list of tracks){
    q.beginPath();list.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));
    q.strokeStyle='#6c5d4336';q.lineWidth=24;q.stroke();q.strokeStyle='#ac8e645b';q.lineWidth=15;q.stroke();
    for(let i=1;i<list.length;i++){
     const [x,y]=list[i-1],[u,v]=list[i],d=Math.hypot(u-x,v-y);
     for(let j=10;j<d;j+=17){const z=j/d;r(q,x+(u-x)*z+Math.sin(j)*7,y+(v-y)*z+Math.cos(j)*6,2+j%3,1,'#c2a88674');}
    }
   }
   groundImage=c;
  }
  g.drawImage(groundImage,1030,7280,groundImage.width/.56,groundImage.height/.56);
 }
 root.HaigenSaltwickArt={building,person,animal,yard,ground};
})(window);
