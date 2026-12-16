/* Isolated lakeshore renderer. No gameplay, camera, HTML or save ownership. */
(() => {
 'use strict';
 const marginX=32,marginY=52,extent=64,bakeScale=3;
 const cache=new Map(), pool=[];
 let renderer=null, root=null, PIXI=null, disabled=false, busy=false, last=null;
 const stats={frames:0,fallbacks:0,textures:0,plants:0,exception:null,resize:0,cpu:0,submittedPlants:0,bootMs:null,stageBuild:0,stageGpu:0,stageCopy:0};
 const fallback=()=>{stats.fallbacks++;return false;};
 async function start(){
  if(renderer||busy||disabled)return;
  busy=true;
  const began=performance.now();
  try{
   PIXI=window.PIXI;
   if(!PIXI)throw Error('Pinned PixiJS bundle unavailable');
   renderer=await PIXI.autoDetectRenderer({preference:'webgl',width:1,height:1,resolution:1,backgroundAlpha:0,
     antialias:false,preserveDrawingBuffer:true,clearBeforeRender:true,powerPreference:'low-power',hello:false});
   if(!renderer.gl)throw Error('WebGL renderer unavailable');
   root=new PIXI.Container();
   renderer.canvas.addEventListener('webglcontextlost',()=>{disabled=true;},{once:true});
   stats.bootMs=performance.now()-began;
  }catch(e){disabled=true;stats.exception=String(e?.message||e);}
  finally{busy=false;}
 }
 function texture(n,cap,paint) {
  const key=n+':'+cap;
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas');c.width=c.height=extent*bakeScale;
  const g=c.getContext('2d');
  g.setTransform(bakeScale,0,0,bakeScale,marginX*bakeScale,marginY*bakeScale);
  g.lineCap=cap;
  paint(g,n,0,0);
  const t=PIXI.Texture.from(c);
  t.source.scaleMode='linear';
  cache.set(key,t);stats.textures=cache.size;
  return t;
 }
 function render(ctx,rows,paint) {
  if(!root||disabled||rows.length===0)return fallback();
  const w=ctx.canvas.width,h=ctx.canvas.height,t=ctx.getTransform(), started=performance.now();
  if(!w||!h||w*h>9e6||t.b!==0||t.c!==0||t.a<=0||t.d<=0||t.a>bakeScale||t.d>bakeScale||
      ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over'||ctx.shadowBlur!==0||
      ctx.shadowOffsetX!==0||ctx.shadowOffsetY!==0||(ctx.filter&&ctx.filter!=='none'))return fallback();
  try{
   if(renderer.canvas.width!==w||renderer.canvas.height!==h){renderer.resize(w,h,1);stats.resize++;}
   root.position.set(t.e,t.f);root.scale.set(t.a,t.d);
   const cap=ctx.lineCap;
   for(let j=0;j<rows.length;j++){
    const {n,x,y}=rows[j], tex=texture(n,cap,paint);
    let s=pool[j];
    if(!s){s=new PIXI.Sprite(tex);pool[j]=s;root.addChild(s);}
    else if(s.texture!==tex)s.texture=tex;
    s.visible=true;
    s.position.set(x-marginX,y-marginY);
    s.width=extent;s.height=extent;
   }
   for(let j=rows.length;j<pool.length;j++)pool[j].visible=false;
   const tBuild=performance.now();
   renderer.render({container:root,clear:true});
   const tGpu=performance.now();
   ctx.save();
   try{ctx.resetTransform();ctx.drawImage(renderer.canvas,0,0);}
   finally{ctx.restore();}
   const elapsed=performance.now()-started;
   stats.stageBuild+=tBuild-started;stats.stageGpu+=tGpu-tBuild;stats.stageCopy+=elapsed-tGpu+started;
   stats.frames++;stats.plants=rows.length;stats.submittedPlants+=rows.length;stats.cpu+=elapsed;
   last={elapsed,w,h,cap,scale:t.a,plants:rows.length};
   return true;
  }catch(e){disabled=true;stats.exception=String(e?.message||e);return fallback();}
 }
 window.PixiHabitatTrial={start,render,info:()=>({ready:!!root&&!disabled,version:PIXI?.VERSION,renderer:renderer?.name,stats:{...stats},last})};
 void start();
})();
