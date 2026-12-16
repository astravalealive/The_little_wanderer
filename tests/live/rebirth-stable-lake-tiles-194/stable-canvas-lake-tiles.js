/* Local trial. Fixed world membership is compiled only for the original
 * landscape/camp layouts; the camera selects whole baked tiles. */
(() => {
 'use strict';
 const span=192,scale=2.5,pad=4,limit=18;
 const px=span*scale,gutter=pad*scale,size=px+gutter*2;
 const cache=new Map(); const plans=new Map();
 const stats={frames:0,fallbacks:0,tiles:0,plants:0,submittedPlants:0,blits:0,cpu:0,bootMs:0,bakes:0,exception:null,planBuilds:0,planMs:0,coldMisses:0};
 let last=null;
 function plan(mode,getPlants){
  if(plans.has(mode))return plans.get(mode);
  const t=performance.now(),map=new Map();
  for(const r of getPlants()){
   const x0=Math.floor((r.x-24-pad)/span),x1=Math.floor((r.x+24+pad)/span);
   const y0=Math.floor((r.y-51-pad)/span),y1=Math.floor((r.y+13+pad)/span);
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
    const key=x+':'+y;let a=map.get(key);
    if(!a){a={x,y,rows:[],tag:mode+':'+key};map.set(key,a);}
    a.rows.push(r);
   }
  }
  // A tile with the identical original painters can have the same LRU
  // identity in both layouts, even when the camp guard toggles.
  const other=plans.get(mode===0?1:0);
  if(other)for(const [key,a] of map){
   const b=other.get(key);
   if(b&&a.rows.length===b.rows.length&&a.rows.every((p,i)=>p.n===b.rows[i].n&&p.x===b.rows[i].x&&p.y===b.rows[i].y))a.tag=b.tag;
  }
  plans.set(mode,map);stats.planBuilds++;stats.planMs+=performance.now()-t;return map;
 }
 function tile(spec,cap,paint){
  const t=performance.now(),c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d');if(!g)return null;
  g.setTransform(scale,0,0,scale,gutter-spec.x*span*scale,gutter-spec.y*span*scale);
  g.lineCap=cap;for(const {n,x,y} of spec.rows)paint(g,n,x,y);
  stats.bakes++;stats.bootMs+=performance.now()-t;
  return {c,x:spec.x,y:spec.y,n:spec.rows.length};
 }
 function render(ctx,mode,getPlants,paint){
  if(stats.exception)return false;
  const m=ctx.getTransform(),start=performance.now();
  if(ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||ctx.shadowBlur!==0||
     ctx.shadowOffsetX!==0||ctx.shadowOffsetY!==0||(ctx.filter&&ctx.filter!=='none')||
     m.b!==0||m.c!==0||m.a<=0||m.d<=0||m.a>scale||m.d>scale){stats.fallbacks++;return false;}
  const loX=Math.floor((-m.e/m.a)/span),hiX=Math.floor(((ctx.canvas.width-m.e)/m.a)/span);
  const loY=Math.floor((-m.f/m.d)/span),hiY=Math.floor(((ctx.canvas.height-m.f)/m.d)/span);
  if((hiX-loX+1)*(hiY-loY+1)>75){stats.fallbacks++;return false;}
  const shown=[],cap=ctx.lineCap,warmLimit=window.__atlasVisualWarm?limit:2;
  let missing=0,bakes=0,plants=0;
  try{
   const map=plan(mode,getPlants);
   for(let x=loX;x<=hiX;x++)for(let y=loY;y<=hiY;y++){
    const spec=map.get(x+':'+y);if(!spec)continue;
    const key=cap+':'+spec.tag;
    let a=cache.get(key);
    if(!a){
     if(bakes>=warmLimit){missing++;continue;}
     bakes++;a=tile(spec,cap,paint);if(!a){missing++;continue;}
    }
    cache.delete(key);cache.set(key,a);shown.push(a);plants+=a.n;
   }
   while(cache.size>limit)cache.delete(cache.keys().next().value);
  }catch(e){stats.exception=String(e?.message||e);return false;}
  stats.tiles=cache.size;stats.coldMisses+=missing;
  if(missing){stats.fallbacks++;return false;}
  if(!shown.length)return false;
  ctx.save();ctx.imageSmoothingEnabled=true;
  try{
   ctx.resetTransform();
   for(const a of shown){
    const x1=Math.round(m.e+a.x*span*m.a),x2=Math.round(m.e+(a.x+1)*span*m.a);
    const y1=Math.round(m.f+a.y*span*m.d),y2=Math.round(m.f+(a.y+1)*span*m.d);
    const sx=gutter+((x1-m.e)/m.a-a.x*span)*scale;
    const sy=gutter+((y1-m.f)/m.d-a.y*span)*scale;
    ctx.drawImage(a.c,sx,sy,(x2-x1)/m.a*scale,(y2-y1)/m.d*scale,x1,y1,x2-x1,y2-y1);
   }
  }finally{ctx.restore();}
  const elapsed=performance.now()-start;
  stats.frames++;stats.plants=plants;stats.submittedPlants+=plants;stats.blits+=shown.length;stats.cpu+=elapsed;
  last={elapsed,w:ctx.canvas.width,h:ctx.canvas.height,cap,scale:m.a,plants,blits:shown.length,cache:cache.size};
  return true;
 }
 window.CachedLakePlants={render,info:()=>({ready:true,version:'stable-canvas-tiles-1',renderer:'Canvas 2D',stats:{...stats},last})};
})();
