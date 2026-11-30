/* Shared character sprite utilities and Inca asset loader. */
window.HaigenCharacterSprites=(()=>{
function cleanCharacterMatte(p,w,h){
 const d=p.data,seen=new Uint8Array(w*h),q=new Int32Array(w*h);let head=0,tail=0;
 function add(x,y){if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;if(seen[i])return;const n=i*4,lo=Math.min(d[n],d[n+1],d[n+2]),hi=Math.max(d[n],d[n+1],d[n+2]);if(d[n+3]>16&&(lo<195||hi-lo>30))return;seen[i]=1;q[tail++]=i;}
 for(let x=0;x<w;x++){add(x,0);add(x,h-1);}for(let y=0;y<h;y++){add(0,y);add(w-1,y);}
 while(head<tail){const i=q[head++],x=i%w,y=Math.floor(i/w);d[i*4+3]=0;add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,n=i*4;if(!d[n+3])continue;const edge=(x>0&&seen[i-1])||(x<w-1&&seen[i+1])||(y>0&&seen[i-w])||(y<h-1&&seen[i+w]);if(!edge)continue;const lo=Math.min(d[n],d[n+1],d[n+2]),hi=Math.max(d[n],d[n+1],d[n+2]);if(lo>150&&hi-lo<35)d[n+3]=Math.round(d[n+3]*Math.max(0,Math.min(1,(195-lo)/45)));}
}

// Clean a single frame before scaling so white matte cannot bleed into its neighbours.
function cleanSpriteRegion(image,x,y,w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w;
 canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
 cleanSpriteMatte(pixels,canvas.width,canvas.height);
 ctx.putImageData(pixels,0,0);
 return canvas;
}
function cleanSpriteMatte({data},w,h){
 const count=w*h;
 const white=i=>{
  const j=i*4,r=data[j],g=data[j+1],b=data[j+2];
  return data[j+3]>0&&Math.min(r,g,b)>=220&&Math.max(r,g,b)-Math.min(r,g,b)<=27;
 };
 // A sheet with an opaque white backdrop needs a border flood. Transparent
 // sheets skip this pass so pale fur, feathers and birch bark stay intact.
 const corners=[0,w-1,count-w,count-1];
 const opaqueMatte=corners.filter(white).length>=2;
 if(opaqueMatte){
  const queue=new Int32Array(count);
  let head=0,tail=0;
  function add(i){if(white(i)){data[i*4+3]=0;queue[tail++]=i;}}
  for(let x=0;x<w;x++){add(x);add(count-w+x);}
  for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
  // The same near-white backdrop also shows through closed gaps in a pose.
  // Seed those gaps from almost pure white, then clear their softer interior edge.
  for(let i=0;i<count;i++){
   const j=i*4;
   if(Math.min(data[j],data[j+1],data[j+2])>=243)add(i);
  }
  while(head<tail){
   const i=queue[head++],x=i%w;
   if(x>0)add(i-1);
   if(x<w-1)add(i+1);
   if(i>=w)add(i-w);
   if(i<count-w)add(i+w);
  }
 }
 const source=new Uint8ClampedArray(data);
 const alpha=(x,y)=>x<0||x>=w||y<0||y>=h?0:source[(y*w+x)*4+3];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,r=source[i],g=source[i+1],b=source[i+2],lo=Math.min(r,g,b);
  if(!source[i+3]||lo<145||Math.max(r,g,b)-lo>65)continue;
  if(Math.min(alpha(x-1,y),alpha(x+1,y),alpha(x,y-1),alpha(x,y+1))>24)continue;
  let inner=-1,nearest=Infinity,hasPaleSupport=false;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const distance=dx*dx+dy*dy;
   if(!distance||!alpha(x+dx,y+dy))continue;
   const j=((y+dy)*w+x+dx)*4;
   const floor=Math.min(source[j],source[j+1],source[j+2]);
   if(distance===1&&floor>=lo-12&&source[j+3]>=220){
    const nx=x+dx,ny=y+dy;
    hasPaleSupport ||= Math.min(alpha(nx-1,ny),alpha(nx+1,ny),alpha(nx,ny-1),alpha(nx,ny+1))>24;
   }
   if(source[j+3]>=180&&floor<=lo-42&&distance<nearest){nearest=distance;inner=j;}
  }
  if(inner<0||(hasPaleSupport&&(!opaqueMatte||lo<210)))continue;
  let projection=0,norm=0;
  for(let channel=0;channel<3;channel++){
   const ink=255-source[inner+channel];
   projection+=(255-source[i+channel])*ink;
   norm+=ink*ink;
  }
  const coverage=projection/norm;
  let error=0;
  for(let channel=0;channel<3;channel++){
   error=Math.max(error,Math.abs(source[i+channel]-(255-(255-source[inner+channel])*coverage)));
  }
  if(error>(opaqueMatte?32:22)||coverage>=.8)continue;
  for(let channel=0;channel<3;channel++)data[i+channel]=source[inner+channel];
  data[i+3]=coverage<.08?0:Math.round(source[i+3]*coverage);
 }
}

function loadInca(incaFrames){
function incaLoad(path,walking){
 const img=new Image();
 img.onload=()=>{
  const directions=['down','right','up','left'];
  const rowCount=walking?2:1;
  for(let row=0;row<rowCount;row++){
   const top=Math.round(row*img.height/rowCount),bottom=Math.round((row+1)*img.height/rowCount);
   for(const [i,dir] of directions.entries()){
    const l=walking?Math.round(i*img.width/4):[0,149,300,451][i];
    const rr=walking?Math.round((i+1)*img.width/4):[149,300,451,590][i];
    const c=cleanSpriteRegion(img,l,top,rr-l,bottom-top);
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let x0=c.width,y0=c.height,x1=-1,y1=-1;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const j=(y*c.width+x)*4;if(d[j+3]>100){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
    if(x1<x0)continue;
    const f={c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
    if(walking)(incaFrames.walk[dir]??=[]).push(f);else incaFrames.idle[dir]=f;
   }
  }
 };
 img.src=path;
}
incaLoad('inca_standing.png',false);incaLoad('inca_walking.png?v=448',true);
}
return {cleanCharacterMatte,cleanSpriteRegion,loadInca};
})();
