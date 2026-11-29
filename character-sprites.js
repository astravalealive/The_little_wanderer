/* Shared character sprite utilities and Inca asset loader. */
window.HaigenCharacterSprites=(()=>{
function cleanCharacterMatte(p,w,h){
 const d=p.data,seen=new Uint8Array(w*h),q=new Int32Array(w*h);let head=0,tail=0;
 function add(x,y){if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;if(seen[i])return;const n=i*4,lo=Math.min(d[n],d[n+1],d[n+2]),hi=Math.max(d[n],d[n+1],d[n+2]);if(d[n+3]>16&&(lo<195||hi-lo>30))return;seen[i]=1;q[tail++]=i;}
 for(let x=0;x<w;x++){add(x,0);add(x,h-1);}for(let y=0;y<h;y++){add(0,y);add(w-1,y);}
 while(head<tail){const i=q[head++],x=i%w,y=Math.floor(i/w);d[i*4+3]=0;add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,n=i*4;if(!d[n+3])continue;const edge=(x>0&&seen[i-1])||(x<w-1&&seen[i+1])||(y>0&&seen[i-w])||(y<h-1&&seen[i+w]);if(!edge)continue;const lo=Math.min(d[n],d[n+1],d[n+2]),hi=Math.max(d[n],d[n+1],d[n+2]);if(lo>150&&hi-lo<35)d[n+3]=Math.round(d[n+3]*Math.max(0,Math.min(1,(195-lo)/45)));}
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
    const p=g.getImageData(0,0,c.width,c.height),d=p.data;cleanCharacterMatte(p,c.width,c.height);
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
