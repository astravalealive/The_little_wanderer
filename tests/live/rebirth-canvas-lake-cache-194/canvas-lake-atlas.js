/* Local rendering trial: reuse the existing original plant painter as one
 * Canvas-only sprite atlas. The host retains all saved and gameplay state. */
(() => {
 'use strict';
 const scale=3,marginX=24,marginY=51;
 const width=48,height=64,gap=2,pitchX=(width+gap)*scale,pitchY=(height+gap)*scale;
 const variants=12,cols=4,atlases=new Map();
 const stats={frames:0,fallbacks:0,tiles:0,plants:0,submittedPlants:0,cpu:0,bootMs:0,exception:null};
 let last=null;
 function bake(cap,paint){
  if(atlases.has(cap))return atlases.get(cap);
  const t=performance.now(),c=document.createElement('canvas');
  c.width=cols*pitchX;c.height=Math.ceil(variants/cols)*pitchY;
  const g=c.getContext('2d');if(!g)return null;
  const rects=[];
  for(let n=0;n<variants;n++){
    const sx=(n%cols)*pitchX+scale,sy=Math.floor(n/cols)*pitchY+scale;
    g.save();g.resetTransform();g.beginPath();g.rect(sx,sy,width*scale,height*scale);g.clip();
    g.setTransform(scale,0,0,scale,sx+marginX*scale,sy+marginY*scale);
    g.lineCap=cap;paint(g,n,0,0);g.restore();
    rects.push([sx,sy,width*scale,height*scale]);
  }
  const atlas={c,rects};atlases.set(cap,atlas);
  stats.tiles=atlases.size;stats.bootMs+=performance.now()-t;return atlas;
 }
 function render(ctx,rows,paint){
  if(stats.exception||!rows.length)return false;
  const t=performance.now(),m=ctx.getTransform();
  if(ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||ctx.shadowBlur!==0||
     ctx.shadowOffsetX!==0||ctx.shadowOffsetY!==0||(ctx.filter&&ctx.filter!=='none')||
     m.b!==0||m.c!==0||m.a<=0||m.d<=0||m.a>scale||m.d>scale){stats.fallbacks++;return false;}
  // All rows are snapshotted first. No sorting, batching by tint, or culling
  // beyond what the production bed selector decided, preserving the draw order.
  let a;
  try{a=bake(ctx.lineCap,paint);}catch(e){stats.exception=String(e?.message||e);return false;}
  if(!a)return false;
  ctx.save();ctx.imageSmoothingEnabled=true;
  try{
   for(const {n,x,y} of rows){
    const rec=a.rects[n];
    if(!rec)throw Error('Unexpected original colony variant: '+n);
    ctx.drawImage(a.c,rec[0],rec[1],rec[2],rec[3],x-marginX,y-marginY,width,height);
   }
  }finally{ctx.restore();}
  const elapsed=performance.now()-t;
  stats.frames++;stats.plants=rows.length;stats.submittedPlants+=rows.length;stats.cpu+=elapsed;
  last={elapsed,w:ctx.canvas.width,h:ctx.canvas.height,cap:ctx.lineCap,scale:m.a,plants:rows.length};
  return true;
 }
 window.CachedLakePlants={render,info:()=>({ready:true,version:'canvas-only-atlas-1',renderer:'Canvas 2D',stats:{...stats},last})};
})();
