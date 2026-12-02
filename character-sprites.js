/* Shared character sprite utilities and Inca asset loader. */
window.HaigenCharacterSprites=(()=>{
function cleanCharacterMatte(p,w,h){
 const d=p.data,seen=new Uint8Array(w*h),q=new Int32Array(w*h);let head=0,tail=0;
 function add(x,y){if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;if(seen[i])return;const n=i*4,lo=Math.min(d[n],d[n+1],d[n+2]),hi=Math.max(d[n],d[n+1],d[n+2]);if(d[n+3]>16&&(lo<195||hi-lo>30))return;seen[i]=1;q[tail++]=i;}
 for(let x=0;x<w;x++){add(x,0);add(x,h-1);}for(let y=0;y<h;y++){add(0,y);add(w-1,y);}
 while(head<tail){const i=q[head++],x=i%w,y=Math.floor(i/w);d[i*4+3]=0;add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,n=i*4;if(!d[n+3])continue;const edge=(x>0&&seen[i-1])||(x<w-1&&seen[i+1])||(y>0&&seen[i-w])||(y<h-1&&seen[i+w]);if(!edge)continue;const lo=Math.min(d[n],d[n+1],d[n+2]),hi=Math.max(d[n],d[n+1],d[n+2]);if(lo>150&&hi-lo<35)d[n+3]=Math.round(d[n+3]*Math.max(0,Math.min(1,(195-lo)/45)));}
}
// The idle artwork is on a white matte; the walk atlas has native alpha.
// Only take white out of edge pixels, leaving the red hair and bright trim intact.
function cleanIncaIdleMatte(p,w,h){
 const d=p.data,n=w*h,seen=new Uint8Array(n),q=new Int32Array(n);let tail=0;
 const add=k=>{
  if(seen[k])return;
  const i=k*4,r=d[i],g=d[i+1],b=d[i+2];
  if(d[i+3]>12&&(Math.min(r,g,b)<217||Math.max(r,g,b)-Math.min(r,g,b)>29))return;
  seen[k]=1;q[tail++]=k;
 };
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}
 for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
 // White trapped between curls can be disconnected from the outer matte.
 const white=(k,loLimit,chroma)=>{
  const i=k*4,lo=Math.min(d[i],d[i+1],d[i+2]),hi=Math.max(d[i],d[i+1],d[i+2]);
  return lo>=loLimit&&hi-lo<=chroma;
 };
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const k=y*w+x;
  const hair=y<h*.34;
  if(!seen[k]&&white(k,hair?219:242,hair?10:8)&&white(k-1,hair?204:242,hair?18:8)&&white(k+1,hair?204:242,hair?18:8)&&white(k-w,hair?204:242,hair?18:8)&&white(k+w,hair?204:242,hair?18:8))add(k);
 }
 for(let head=0;head<tail;head++){
  const k=q[head],x=k%w;d[k*4+3]=0;
  if(x>0)add(k-1);if(x<w-1)add(k+1);if(k>=w)add(k-w);if(k+w<n)add(k+w);
 }
 const src=new Uint8ClampedArray(d);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x,i=k*4,r=src[i],g=src[i+1],b=src[i+2],lo=Math.min(r,g,b),hi=Math.max(r,g,b);
  if(!src[i+3]||lo<116||hi-lo>68||(r-g>=18&&r-b>=18))continue;
  const edge=(x>0&&seen[k-1])||(x<w-1&&seen[k+1])||(y>0&&seen[k-w])||(y<h-1&&seen[k+w]);
  if(!edge)continue;
  let best=-1,dist=Infinity;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;
   const j=(yy*w+xx)*4,score=dx*dx+dy*dy;
   if(src[j+3]>220&&Math.min(src[j],src[j+1],src[j+2])<lo-26&&score<dist){best=j;dist=score;}
  }
  let alpha=1;
  if(best>=0){
   let dot=0,norm=0;
   for(let c=0;c<3;c++){const ink=255-src[best+c];dot+=ink*(255-src[i+c]);norm+=ink*ink;}
   alpha=Math.min(1,dot/Math.max(1,norm));
  }else if(lo>177&&hi-lo<24)alpha=(255-lo)/142;
  if(alpha>=.94)continue;
  for(let c=0;c<3;c++)d[i+c]=255-(255-src[i+c])/Math.max(.04,alpha);
  d[i+3]=Math.round(src[i+3]*alpha);
 }
 // Ignore tiny detached specks at cropped edges, not interior costume details.
 seen.fill(0);
 for(let k=0;k<n;k++){
  if(seen[k]||d[k*4+3]<=24)continue;
  let count=1,touches=false,red=false;q[0]=k;seen[k]=1;
  const visit=j=>{if(!seen[j]&&d[j*4+3]>24){seen[j]=1;q[count++]=j;}};
  for(let head=0;head<count;head++){
   const j=q[head],x=j%w,y=Math.floor(j/w),i=j*4;
   touches=touches||x<2||x>=w-2||y<2||y>=h-2;
   red=red||(d[i]-d[i+1]>=18&&d[i]-d[i+2]>=18);
   if(x>0)visit(j-1);if(x<w-1)visit(j+1);if(j>=w)visit(j-w);if(j+w<n)visit(j+w);
  }
  if(touches&&!red&&count<=40)for(let j=0;j<count;j++)d[q[j]*4+3]=0;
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
    const rr=walking?Math.round((i+1)*img.width/4):[149,300,451,594][i];
    const c=document.createElement('canvas');c.width=rr-l;c.height=bottom-top;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,l,top,c.width,c.height,0,0,c.width,c.height);
    const p=g.getImageData(0,0,c.width,c.height),d=p.data;if(!walking)cleanIncaIdleMatte(p,c.width,c.height);
    let x0=c.width,y0=c.height,x1=-1,y1=-1;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const j=(y*c.width+x)*4;if(d[j+3]>100){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
    g.putImageData(p,0,0);if(x1<x0)continue;
    const f={c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
    if(walking)(incaFrames.walk[dir]??=[]).push(f);else incaFrames.idle[dir]=f;
   }
  }
 };
 img.src=path;
}
incaLoad('inca_standing.png',false);incaLoad('inca_walking.png?v=448',true);
}
return {cleanCharacterMatte,loadInca};
})();
