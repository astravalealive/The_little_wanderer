/* Deterministic chunked scenery for the Dunewatch Basin local scene. */
(function(root,factory){
 const basin=typeof module==='object'&&module.exports?require('./dunewatch-basin.js'):root.HaigenDunewatchBasin;
 const api=factory(basin);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenDunewatchArt=api;
})(typeof globalThis==='object'?globalThis:this,function(B){
 'use strict';
 const CHUNK=384,SCREEN=180,CAP=24;
 const bounds=(v)=>v&&[v.x,v.y,v.w,v.h].every(Number.isFinite)&&v.w>0&&v.h>0?
  {x:v.x,y:v.y,w:Math.min(1800,v.w),h:Math.min(1500,v.h),time:Number.isFinite(v.time)&&v.time>=0?v.time:0}:null;
 const hash=(x,y,k=0)=>{
  let z=(Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((k|0)+12,1609587929))|0;
  z=Math.imul(z^(z>>>13),1274126177);return ((z^(z>>>16))>>>0)/4294967296;
 };
 const mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>t*t*(3-2*t);
 function drift(x,y,size,z){
  const ix=Math.floor(x/size),iy=Math.floor(y/size),tx=smooth(x/size-ix),ty=smooth(y/size-iy);
  return mix(mix(hash(ix,iy,z),hash(ix+1,iy,z),tx),
   mix(hash(ix,iy+1,z),hash(ix+1,iy+1,z),tx),ty);
 }
 const textures={
  edge:[[56,47,45],[71,58,47]],basalt:[[67,58,61],[100,78,72]],scree:[[115,89,76],[148,116,94]],
  dune:[[152,113,78],[194,151,104]],'salt-scrub':[[124,113,80],[167,145,97]],'salt-pan':[[159,132,100],[204,178,143]],
  hardpan:[[124,94,67],[165,128,92]],trail:[[126,103,73],[161,135,91]],building:[[122,88,61],[151,111,74]],
  'reed-bank':[[92,102,74],[137,142,95]],water:[[53,88,78],[71,111,96]],'deep-water':[[39,69,70],[52,89,84]]
 };
 const wet=k=>k==='water'||k==='deep-water';
 function ground(x,y){
  const t=B.tile(x,y),[low,high]=textures[t.kind];
  const ripple=(Math.sin(x*.027+y*.005+drift(x,y,148,4)*5)*.5+.5);
  let local=drift(x,y,46,8)*.19+drift(x,y,152,10)*.54+ripple*.16+hash(x/8,y/8,1)*.11;
  const water=wet(t.kind),warm=Math.max(0,1-y/1700);
  let shine=0;
  if(t.kind==='basalt'){
   const bed=t.elevation*60+drift(x,y,83,6)*2.1+Math.sin((x+y*.26)*.018)*1.1;
   const layer=bed-Math.floor(bed);
   local=local*.48+Math.floor(bed%7)*.075;
   shine=layer<.24?9:layer>.84?-10:1;
  }else if(t.kind==='scree'){
   shine=(hash(x/7,y/9,65)-.5)*23+(Math.sin(y*.033+x*.019)>0?3:-2);
  }else if(t.kind==='reed-bank'){
   shine=-6+Math.min(1,t.bank)*12;local=local*.66+drift(x,y,29,6)*.26;
  }else if(water){
   const near=1-smooth(Math.min(1,t.depth*4));
   const sheen=drift(x*.67,y*1.2,54,19);
   shine=(sheen-.38)*13+near*18;
   local=local*.45+near*.42;
  }else if(t.kind==='trail'){
   const grain=hash(x/4,y/4,12);
   shine=(grain>.86?13:grain<.17?-6:0)+(ripple-.5)*7;
  }
  const channels=low.map((a,i)=>Math.max(0,Math.min(255,(mix(a,high[i],local)+shine+(water?0:warm*(i===2?2:5)))|0)));
  return 'rgb('+channels.join(',')+')';
 }
 function polygon(ctx,points,color){
  ctx.fillStyle=color;ctx.beginPath();
  for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
  ctx.closePath();ctx.fill();
 }
 const r=(ctx,c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 function shadow(ctx,x,y,rx,ry){
  ctx.fillStyle='rgba(60,42,33,.27)';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
 }
 function shard(ctx,x,y,s,v=0){
  shadow(ctx,x+4*s,y+1*s,11*s,4*s);
  polygon(ctx,[[x-9*s,y],[x-7*s,y-7*s],[x-1*s,y-12*s],[x+7*s,y-9*s],[x+11*s,y-2*s],[x+7*s,y+2*s]],v===0?'#625452':'#756053');
  polygon(ctx,[[x-7*s,y-7*s],[x-1*s,y-12*s],[x+7*s,y-9*s],[x+5*s,y-6*s],[x-1*s,y-5*s]],v===0?'#8b7266':'#a18769');
  polygon(ctx,[[x-1*s,y-5*s],[x+5*s,y-6*s],[x+7*s,y-9*s],[x+11*s,y-2*s],[x+7*s,y+2*s]],'#534646');
 }
 function grass(ctx,x,y,size,reed=false,z=.5){
  const shades=reed?['#495c48','#667653','#9a975c']:['#7b6c47','#9d8852','#c0ab70'];
  shadow(ctx,x+1,y,7*size,2.3*size);
  const h=reed?13:7;
  for(let i=0;i<7;i++){
   const v=x+(i-3)*1.8*size,a=(1+hash(i,z*500,4)*h)*size,b=(i-3)*.87*size;
   polygon(ctx,[[v,y],[v+b-1,y-a],[v+b+1,y-a+.7],[v+1.5*size,y]],shades[i%3]);
   if(reed&&i%2===0)r(ctx,'#b4a485',v+b-1,y-a-2,1.7*size,1.8*size);
  }
 }
 function tileEdge(ctx,cx,cy,worldW,worldH,firstRow,lastRow){
  const step=3,dx=worldW/SCREEN,dy=worldH/SCREEN;
  for(let y=firstRow;y<lastRow;y+=step)for(let x=0;x<SCREEN;x+=step){
   const a=cx+(x+step/2)*dx,b=cy+(y+step/2)*dy;
   ctx.fillStyle=ground(a,b);ctx.fillRect(x,y,step,step);
  }
  if(lastRow<SCREEN)return;
  // Tiny separated grains and wind cuts, not a grid of dark lines.
  for(let i=0;i<106;i++){
   const x=hash(cx+i,cy,15)*SCREEN,y=hash(cx,cy+i,22)*SCREEN;
   const a=cx+x*dx,b=cy+y*dy,t=B.terrain(a,b);
   if(t==='dune'||t==='salt-pan'||t==='salt-scrub'){
    ctx.fillStyle=i%2?'rgba(248,215,159,.19)':'rgba(108,73,52,.14)';
    ctx.fillRect(x|0,y|0,1+i%6,1+(i%15===0?1:0));
   }else if(t==='trail'){
    ctx.fillStyle=i%2?'rgba(222,183,127,.24)':'rgba(104,87,65,.21)';
    ctx.fillRect(x|0,y|0,1+i%4,1);
   }else if(t==='basalt'){
    ctx.fillStyle=i%2?'rgba(235,178,124,.13)':'rgba(49,35,37,.15)';
    ctx.fillRect(x|0,y|0,2+i%7,1+i%2);
   }else if(wet(t)){
    ctx.fillStyle=i%2?'rgba(206,216,159,.16)':'rgba(37,64,68,.25)';
    ctx.fillRect(x|0,y|0,2+i%5,1);
   }
  }
 }
 function build(ctx,b){
  const {x,y,w,h}=b,edge=y+h,front=edge-11,c=x+w/2;
  shadow(ctx,x+w*.52+10,edge-1,w*.54,13);
  if(b.id==='cistern'){
   polygon(ctx,[[x+3,edge-15],[x+3,y+18],[x+20,y+2],[x+w-22,y+2],[x+w-6,y+18],[x+w-6,edge-15]],'#584a40');
   polygon(ctx,[[x+10,y+22],[x+24,y+2],[x+w-24,y+2],[x+w-13,y+22],[x+w-10,y+50],[x+9,y+50]],'#786b57');
   for(let k=0;k<29;k++){
    const px=x+12+hash(k,14,4)*(w-24),py=y+14+hash(k,21,11)*33;
    r(ctx,k%3?'#a28e68':'#8f7d61',px,py,3+k%7,2);
   }
   r(ctx,'#4f4338',x+6,front-10,w-12,12);
   r(ctx,'#a28f6f',c-24,front+2,48,3);
   for(let k=0;k<10;k++) {
    const sx=x+8+k*(w-15)/10;
    r(ctx,k%2?'#665646':'#85715a',sx,front-8,1,6);
    r(ctx,'#5f5146',sx+3,front-17,1,3);
   }
   polygon(ctx,[[c-14,edge],[c-14,edge-20],[c-7,edge-28],[c+7,edge-28],[c+14,edge-20],[c+14,edge]],'#3c3630');
   r(ctx,'#566c58',c-9,edge-5,18,3);r(ctx,'#859576',c-6,edge-5,9,1);
   return;
  }
  if(b.id==='shade-fold'){
   r(ctx,'#806246',x+6,y+13,w-12,h-17);
   for(const [a,b] of [[x+7,y+12],[x+w-7,y+12],[x+7,edge-6],[x+w-7,edge-6]]){
    r(ctx,'#533e32',a-3,b-29,6,35);r(ctx,'#b78c5b',a-3,b-29,2,29);
   }
   polygon(ctx,[[x+7,y+4],[x+w-8,y+7],[x+w-6,y+59],[x+8,y+57]],'#b09b78');
   for(let i=0;i<12;i++)r(ctx,i%2?'#bba883':'#9f8867',x+8+i*8,y+10,6,40);
   r(ctx,'#80674f',x+9,y+53,w-16,5);
   r(ctx,'#6e543c',x+12,edge-10,w*.31,4);r(ctx,'#6e543c',x+w*.67,edge-10,w*.24,4);
   return;
  }
  // Post-and-beam facade on low dry ground footings.
  polygon(ctx,[[x+5,front],[x+5,y+18],[x+w-7,y+18],[x+w-7,front],[x+w-14,edge],[x+13,edge]],'#77543c');
  r(ctx,'#45372c',x+8,front-6,w-16,12);
  for(let i=0;i<12;i++){const vx=x+11+i*((w-24)/12);r(ctx,i%3?'#ac8054':'#896044',vx,front-32,4,25);}
  const tall=b.id==='resthouse',roof=tall?'#644940':'#78533d',trim=tall?'#a27657':'#ac8054';
  polygon(ctx,[[x,y+45],[x+w*.45,y-7],[x+w*.62,y-7],[x+w,y+39],[x+w-5,y+65],[x+8,y+65]],roof);
  polygon(ctx,[[x,y+45],[x+w*.45,y-7],[x+w*.62,y-7],[x+w*.58,y+3],[x+7,y+51]],trim);
  for(let i=0;i<8;i++){
   const yy=y+10+i*6,xx=x+w*.36-i*4,span=w-2*(xx-x);
   r(ctx,i%2?tall?'#79564a':'#927252':tall?'#8b6652':'#a58259',xx,yy,span,2);
   for(let j=0;j<Math.floor(span/8);j++){
    const k=xx+3+j*8+(i%2)*3;if(k+3>xx+span)continue;
    r(ctx,i%3?'#503934':'#9e7558',k,yy+2,1,4);
    if(hash(i,j,x)>.48)r(ctx,tall?'#a17b60':'#b39569',k+1,yy,2+j%3,1);
   }
  }
  // Grounded dry-stone sills, pinned threshold and a small functional light opening.
  for(let i=0;i<8;i++){
   const q=x+11+i*(w-23)/8;
   r(ctx,i%3?'#796851':'#97825e',q,front+2,(w-24)/8-1,3+i%2);
  }
  for(const sx of [x+13,x+w-16]){
   r(ctx,'#584235',sx,front-31,3,29);r(ctx,'#ad8259',sx,front-30,1,27);
  }
  if(tall){
   for(const sx of [c-31,c+24]){
    r(ctx,'#554433',sx-1,front-28,10,12);r(ctx,'#392f29',sx,front-27,8,8);
    r(ctx,'#c5a26a',sx,front-19,8,1);r(ctx,'#9c7950',sx+4,front-27,1,8);
   }
  }
  r(ctx,'#584438',c-12,front-19,22,27);r(ctx,'#3d3229',c-8,front-15,14,22);
  r(ctx,'#8f6b49',c-12,front-19,3,23);r(ctx,'#8f6b49',c+8,front-19,2,23);
  r(ctx,'#a4825a',c-15,front+5,29,3);r(ctx,'#c0a173',c-10,front+9,19,2);
  if(!tall){
   r(ctx,'#483833',x+w-21,front-1,10,10);r(ctx,'#826950',x+w-21,front,10,6);r(ctx,'#a5865b',x+w-20,front+2,8,1);
  }
  if(!tall){
   polygon(ctx,[[x+13,front-30],[x+w-13,front-30],[x+w-6,front-14],[x+6,front-14]],'#977655');
   for(let i=0;i<4;i++){r(ctx,'#b7a184',x+11+i*25,front-28,10,13);}
   r(ctx,'#755139',x+4,front-14,w-8,3);
  }
 }
 function marker(ctx,x,y,type){
  if(type==='pass'){
   shadow(ctx,x,y,25,7);
   polygon(ctx,[[x-24,y+2],[x-24,y-28],[x-12,y-43],[x+9,y-45],[x+23,y-31],[x+25,y+2]],'#534439');
   polygon(ctx,[[x-16,y+2],[x-16,y-26],[x-7,y-36],[x+8,y-37],[x+16,y-27],[x+16,y+2]],'#342f29');
   r(ctx,'#a68b66',x-19,y-30,5,24);r(ctx,'#baa07b',x-9,y-42,15,3);
   return;
  }
  if(type==='north'||type==='south'){
   shard(ctx,x,y,1.18,type==='north'?0:1);shard(ctx,x-1,y-8,.67,0);shard(ctx,x,y-13,.33,1);
   return;
  }
  if(type==='hamlet'){
   shadow(ctx,x,y,12,4.4);r(ctx,'#554330',x-2,y-19,5,20);
   polygon(ctx,[[x-13,y-17],[x+12,y-17],[x+16,y-13],[x+8,y-9],[x-13,y-9]],'#ae8b5d');
   r(ctx,'#674f37',x-8,y-13,11,1);
  }
 }
 function create({makeCanvas}={}){
  if(!B)throw Error('Dunewatch Basin module must load before its art.');
  const factory=typeof makeCanvas==='function'?makeCanvas:()=>typeof OffscreenCanvas==='function'?new OffscreenCanvas(SCREEN,SCREEN):
   typeof document!=='undefined'?document.createElement('canvas'):null;
  const drafts=new Map(),chunks=new Map(),objects=[];let pending=null;
  // Scatter useful low-profile detail only where no collision is implied.
  for(let i=0;i<1150;i++){
   const x=52+hash(i,80,1)*(B.WIDTH-104),y=52+hash(i,11,3)*(B.HEIGHT-104),kind=B.terrain(x,y),z=hash(i,52,8);
   if(kind==='trail'||kind==='building'||wet(kind)||kind==='edge')continue;
   if(kind==='reed-bank'||kind==='salt-scrub'&&z<.62)objects.push({x,y,size:.55+z*.9,z,kind:kind==='reed-bank'?'reed':'grass'});
   else if(kind==='basalt'||kind==='scree'&&z<.47)objects.push({x,y,size:.46+z*1.25,z,kind:'rock'});
   else if(z>.9)objects.push({x,y,size:.38+z*.4,z,kind:'grass'});
  }
  // Clusters hug the spring instead of uniformly scattering reeds around the map.
  for(let k=0;k<22;k++){
   const a=k*2.39996,rad=1.10+hash(k,9,91)*.10,
    xx=B.WATER.center.x+Math.cos(a)*B.WATER.rx*rad,yy=B.WATER.center.y+Math.sin(a)*B.WATER.ry*rad;
   for(let j=0;j<5;j++){
    const x=xx+(hash(k,j,12)-.5)*35,y=yy+(hash(k,j,22)-.5)*23,z=hash(j,k,35);
    if(B.terrain(x,y)==='reed-bank')objects.push({x,y,size:.58+z*.76,z,kind:'reed'});
   }
  }
  const props=[...B.BUILDINGS.map(b=>({kind:'building',x:b.x,y:b.y+b.h,b})),
   ...['pass','north','south','hamlet'].map(key=>({kind:'marker',key,...B.LANDMARKS[key]})),...objects].sort((a,b)=>a.y-b.y);
  function cached(x,y){
   const key=x+','+y,v=chunks.get(key);
   if(v){chunks.delete(key);chunks.set(key,v);return v;}
   return null;
  }
  function bakeSlice(x,y){
   if(!pending){
    const c=factory();if(!c)return 0;
    c.width=SCREEN;c.height=SCREEN;
    const ctx=c.getContext('2d');if(!ctx)return 0;
    pending={x,y,canvas:c,ctx,y0:0};
   }
   const p=pending,until=Math.min(SCREEN,p.y0+24);
   tileEdge(p.ctx,p.x,p.y,CHUNK,CHUNK,p.y0,until);p.y0=until;
   if(p.y0<SCREEN)return 0;
   chunks.set(p.x+','+p.y,p.canvas);pending=null;
   if(chunks.size>CAP)chunks.delete(chunks.keys().next().value);
   return 1;
  }
  function drawGround(ctx,input){
   const v=bounds(input);if(!v)return 0;
   const old=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;
   ctx.fillStyle='#584739';ctx.fillRect(v.x,v.y,v.w,v.h);
   const xs=Math.max(0,Math.floor(v.x/CHUNK)),xe=Math.min(Math.floor((B.WIDTH-1)/CHUNK),Math.floor((v.x+v.w)/CHUNK));
   const ys=Math.max(0,Math.floor(v.y/CHUNK)),ye=Math.min(Math.floor((B.HEIGHT-1)/CHUNK),Math.floor((v.y+v.h)/CHUNK));
   const wanted=[];
   for(let x=xs;x<=xe;x++)for(let y=ys;y<=ye;y++)wanted.push({x:x*CHUNK,y:y*CHUNK});
   wanted.sort((a,b)=>Math.hypot(a.x+CHUNK/2-v.x-v.w/2,a.y+CHUNK/2-v.y-v.h/2)-Math.hypot(b.x+CHUNK/2-v.x-v.w/2,b.y+CHUNK/2-v.y-v.h/2));
   const first=wanted.find(q=>!chunks.has(q.x+','+q.y));
   if(pending&&!wanted.some(q=>q.x===pending.x&&q.y===pending.y))pending=null;
   const made=first?bakeSlice(first.x,first.y):0;
   // While detailed chunks bake, interpolate a draft from the same real terrain.
   // This avoids the dark 48-unit checkerboard looking like map tile seams.
   let draftBudget=2;
   for(const q of wanted){
    const c=cached(q.x,q.y);
    if(c)ctx.drawImage(c,q.x,q.y,CHUNK,CHUNK);
    else{
     const key=q.x+','+q.y;let draft=drafts.get(key);
     if(!draft&&draftBudget-->0){
      draft=factory();
      if(draft){
       draft.width=draft.height=12;const g=draft.getContext('2d');
       if(g){
        for(let j=0;j<12;j++)for(let i=0;i<12;i++){
         g.fillStyle=ground(q.x+(i+.5)*32,q.y+(j+.5)*32);g.fillRect(i,j,1,1);
        }
        drafts.set(key,draft);if(drafts.size>CAP)drafts.delete(drafts.keys().next().value);
       }else draft=null;
      }
     }
     if(draft){
      ctx.imageSmoothingEnabled=true;ctx.drawImage(draft,q.x,q.y,CHUNK,CHUNK);ctx.imageSmoothingEnabled=false;
     }else{ctx.fillStyle=ground(q.x+CHUNK/2,q.y+CHUNK/2);ctx.fillRect(q.x,q.y,CHUNK,CHUNK);}
    }
   }
   ctx.imageSmoothingEnabled=old;
   return made;
  }
  function drawProps(ctx,input,{depth='all',y=0}={}){
   const v=bounds(input);if(!v)return;
   const front=depth==='front',behind=depth==='behind';
   for(const p of props){
    if(p.x<v.x-145||p.x>v.x+v.w+45||p.y<v.y-50||p.y>v.y+v.h+128||
      (front&&p.y<=y)||(behind&&p.y>y))continue;
    if(p.kind==='building')build(ctx,p.b);
    else if(p.kind==='marker')marker(ctx,p.x,p.y,p.key);
    else if(p.kind==='rock')shard(ctx,p.x,p.y,p.size,p.z>.5?1:0);
    else grass(ctx,p.x,p.y,p.size,p.kind==='reed',p.z);
   }
   if(front||(!behind&&depth!=='all'))return;
   const w=B.WATER.center;
   for(let i=0;i<38;i++){
    const x=w.x+(hash(i,61,2)-.5)*B.WATER.rx*2,y=w.y+(hash(i,72,8)-.5)*B.WATER.ry*2;
    if(x<v.x-30||y<v.y||x>v.x+v.w||y>v.y+v.h||!wet(B.terrain(x,y)))continue;
    const t=v.time*.0016+i*1.8,opacity=Math.max(0,Math.sin(t)*.17+.09);
    if(opacity<.025)continue;
    ctx.fillStyle='rgba(193,211,166,'+opacity.toFixed(3)+')';ctx.fillRect(Math.round(x+Math.sin(t)*5),Math.round(y),5+i%11,1);
   }
  }
  function drawAtmosphere(ctx,input){
   const v=bounds(input);if(!v||typeof ctx.createLinearGradient!=='function')return;
   // Restrained chalk haze toward the north rim; no per-pixel wind simulation.
   const north=Math.max(0,1-v.y/1150)*.16;
   if(north>0){
    const g=ctx.createLinearGradient(v.x,v.y,v.x,v.y+v.h*.52);
    g.addColorStop(0,'rgba(229,194,143,'+north.toFixed(3)+')');g.addColorStop(1,'rgba(229,194,143,0)');
    ctx.fillStyle=g;ctx.fillRect(v.x,v.y,v.w,v.h*.52);
   }
   for(let i=0;i<18;i++){
    const gy=40+hash(i,267,4)*(B.HEIGHT-80);
    if(gy<v.y||gy>v.y+v.h)continue;
    const gx=(hash(i,13,4)*B.WIDTH+v.time*.019*(.5+hash(i,7,6)))%B.WIDTH;
    if(gx<v.x-50||gx>v.x+v.w||wet(B.terrain(gx,gy)))continue;
    ctx.fillStyle='rgba(247,208,151,.13)';ctx.fillRect(Math.floor(gx),Math.floor(gy),15+i%29,1);
   }
  }
  return Object.freeze({drawGround,drawProps,drawAtmosphere,clear:()=>{chunks.clear();drafts.clear();pending=null;},stats:()=>({activeChunks:chunks.size,cap:CAP,resolution:SCREEN,queuedRows:pending?.y0||0,props:props.length})});
 }
 return Object.freeze({create});
});
