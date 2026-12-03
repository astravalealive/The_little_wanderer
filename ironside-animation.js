/* Ironside animation component. Dependencies supplied by engine. */
window.HaigenIronsideAnimation=function(ironsideFrames,ironsideActor,ctx,cleanCharacterMatte){
// Keep the approved cape and face. Open the front/back boot stance slightly
// below the hem, using the midpoint between the soles as the world anchor.
function ironsideSolePivot(data,width,frame){
 const {x,y,w,h}=frame,depth=Math.max(3,Math.round(h*.043)),spans=[];
 let first=-1;
 for(let col=0;col<=w;col++){
  let opaque=0;
  if(col<w)for(let row=y+h-depth;row<y+h;row++)if(data[(row*width+x+col)*4+3]>120)opaque++;
  if(opaque>=depth*.48){if(first<0)first=col;}
  else if(first>=0){if(col-first>=w*.045)spans.push({mid:(first+col)/2,size:col-first});first=-1;}
 }
 if(spans.length<2)return w/2;
 const [a,b]=spans.sort((a,b)=>b.size-a.size);
 return (a.mid+b.mid)/2;
}
function ironsideIdleSpan(row,height){
 const t=Math.max(0,Math.min(1,(row/Math.max(1,height-1)-.925)/.075));
 return 1+.12*t*t*(3-2*t);
}
function widenIronsideIdle(frame){
 const {c,x,y,w,h,sole}=frame,extra=Math.ceil(w*.13),out=document.createElement('canvas');
 out.width=w+2*extra;out.height=h;
 const g=out.getContext('2d');if(!g)return frame;
 g.imageSmoothingEnabled=false;
 const hem=Math.floor(h*.925);
 g.drawImage(c,x,y,w,hem,extra,0,w,hem);
 for(let j=hem;j<h;j++){
  const scale=ironsideIdleSpan(j,h),dw=Math.round(w*scale),dx=Math.round(extra+sole-sole*scale);
  g.drawImage(c,x,y+j,w,1,dx,j,dw,1);
 }
 return {c:out,x:0,y:0,w:out.width,h,sole:extra+sole};
}
function loadIronside(path,rows,cols,receive,bounds){const img=new Image();img.onload=()=>{for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const l=Math.round((bounds?bounds[col]:col/cols)*img.naturalWidth),r=Math.round((bounds?bounds[col+1]:(col+1)/cols)*img.naturalWidth),t=Math.round(row*img.naturalHeight/rows),b=Math.round((row+1)*img.naturalHeight/rows);const c=document.createElement('canvas');c.width=r-l;c.height=b-t;const g=c.getContext('2d');g.drawImage(img,l,t,c.width,c.height,0,0,c.width,c.height);const p=g.getImageData(0,0,c.width,c.height);cleanCharacterMatte(p,c.width,c.height);let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p.data[(y*c.width+x)*4+3]>100){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}g.putImageData(p,0,0);if(x1>=x0){const f={c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};if(path.endsWith('father_black_cape.png')&&(col===0||col===3))f.sole=ironsideSolePivot(p.data,c.width,f);receive(row,col,f);}}};img.src=path;}
loadIronside('./father_walk_right.png',1,6,(r,i,f)=>{(ironsideFrames.walk.right??=[])[i]=f;});
loadIronside('./father_walk_up_down.png',2,6,(r,i,f)=>{const dir=r?'up':'down';(ironsideFrames.walk[dir]??=[])[i]=f;},[0,.195,.35,.5,.65,.8,1]);
loadIronside('./father_black_cape.png',1,4,(r,i,f)=>{ironsideFrames.idle[['down','right','left','up'][i]]=i===0||i===3?widenIronsideIdle(f):f;},[0,.285,.5,.72,1]);
function drawIronside(){const a=ironsideActor,dir=a.dir==='left'?'right':a.dir,frames=ironsideFrames.walk[dir],f=(a.moving&&frames?.length?frames[Math.floor(a.anim/155)%frames.length]:null)||ironsideFrames.idle[a.dir]||ironsideFrames.idle[dir];if(!f)return;const h=190,w=h*f.w/f.h;ctx.save();ctx.translate(a.x,a.y);if(a.dir==='left'&&f!==ironsideFrames.idle.left)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(f.c,f.x,f.y,f.w,f.h,-(f.sole??f.w/2)*h/f.h,-h,w,h);ctx.restore();}
return drawIronside;
};
