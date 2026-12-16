/* Local rendering trial: rasterise static overlap-preserving lake plant tiles
 * once and composite them in the original Canvas. */
(() => {
 'use strict';
 const span=192,scale=2.5,pad=4,limit=18;
 const px=span*scale,gutter=pad*scale,size=px+gutter*2;
 const cache=new Map();
 const stats={frames:0,fallbacks:0,tiles:0,plants:0,submittedPlants:0,blits:0,cpu:0,bootMs:0,bakes:0,exception:null};
 let last=null;
 function same(a,b){
  if(!a||a.length!==b.length)return false;
  for(let i=0;i<b.length;i++)if(a[i].n!==b[i].n||a[i].x!==b[i].x||a[i].y!==b[i].y)return false;
  return true;
 }
 function tile(x,y,cap,rows,paint){
  const t=performance.now(),c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d');if(!g)return null;
  g.setTransform(scale,0,0,scale,gutter-x*span*scale,gutter-y*span*scale);
  g.lineCap=cap;for(const {n,x:ox,y:oy} of rows)paint(g,n,ox,oy);
  stats.bakes++;stats.bootMs+=performance.now()-t;
  return {c,x,y,rows};
 }
 function render(ctx,rows,paint){
  if(stats.exception||!rows.length)return false;
  const m=ctx.getTransform(),start=performance.now();
  if(ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||ctx.shadowBlur!==0||
     ctx.shadowOffsetX!==0||ctx.shadowOffsetY!==0||(ctx.filter&&ctx.filter!=='none')||
     m.b!==0||m.c!==0||m.a<=0||m.d<=0||m.a>scale||m.d>scale){stats.fallbacks++;return false;}
  const loX=Math.floor((-m.e/m.a)/span),hiX=Math.floor(((ctx.canvas.width-m.e)/m.a)/span);
  const loY=Math.floor((-m.f/m.d)/span),hiY=Math.floor(((ctx.canvas.height-m.f)/m.d)/span);
  if((hiX-loX+1)*(hiY-loY+1)>75){stats.fallbacks++;return false;}
  const lists=new Map(),cap=ctx.lineCap;
  for(const r of rows){
   const x0=Math.max(loX,Math.floor((r.x-24-pad)/span)),x1=Math.min(hiX,Math.floor((r.x+24+pad)/span));
   const y0=Math.max(loY,Math.floor((r.y-51-pad)/span)),y1=Math.min(hiY,Math.floor((r.y+13+pad)/span));
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
    const key=cap+':'+x+':'+y;
    let a=lists.get(key);if(!a){a={x,y,rows:[]};lists.set(key,a);}a.rows.push(r);
   }
  }
  const shown=[];
  let missing=0,bakes=0;
  const warmLimit=window.__atlasVisualWarm ? limit : 2;
  try{
   for(const [key,next] of lists){
    let a=cache.get(key);
    if(!same(a?.rows,next.rows)){
     if(bakes>=warmLimit){missing++;continue;}
     bakes++;a=tile(next.x,next.y,cap,next.rows,paint);
     if(!a){missing++;continue;}
    }
    cache.delete(key);cache.set(key,a);shown.push(a);
   }
   while(cache.size>limit)cache.delete(cache.keys().next().value);
  }catch(e){stats.exception=String(e?.message||e);return false;}
  stats.tiles=cache.size;
  if(missing){stats.fallbacks++;return false;}
  ctx.save();ctx.imageSmoothingEnabled=true;
  try{
   ctx.resetTransform();
   for(const a of shown){
    // Align central tile cuts on device pixels, adjust the source sample
    // for the same transform and use the painted gutters across edges.
    const x1=Math.round(m.e+a.x*span*m.a),x2=Math.round(m.e+(a.x+1)*span*m.a);
    const y1=Math.round(m.f+a.y*span*m.d),y2=Math.round(m.f+(a.y+1)*span*m.d);
    const sx=gutter+((x1-m.e)/m.a-a.x*span)*scale;
    const sy=gutter+((y1-m.f)/m.d-a.y*span)*scale;
    ctx.drawImage(a.c,sx,sy,(x2-x1)/m.a*scale,(y2-y1)/m.d*scale,x1,y1,x2-x1,y2-y1);
   }
  }finally{ctx.restore();}
  const elapsed=performance.now()-start;
  stats.frames++;stats.plants=rows.length;stats.submittedPlants+=rows.length;stats.blits+=shown.length;stats.cpu+=elapsed;
  last={elapsed,w:ctx.canvas.width,h:ctx.canvas.height,cap,scale:m.a,plants:rows.length,blits:shown.length,cache:cache.size};
  return true;
 }
 window.CachedLakePlants={render,info:()=>({ready:true,version:'canvas-only-tiles-1',renderer:'Canvas 2D',stats:{...stats},last})};
})();
