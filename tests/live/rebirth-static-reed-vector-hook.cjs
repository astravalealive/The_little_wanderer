'use strict';
// Browser-test hook only. Never loaded by either published entry point.
module.exports=`
 const vectorBandSize=24,vectorCache=new Map();
 let vectorBands=null;
 function vectorNear(a,b){return a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;}
 function vectorUnion(a,b){return {l:Math.min(a.l,b.l),r:Math.max(a.r,b.r),t:Math.min(a.t,b.t),b:Math.max(a.b,b.b)};}
 function testMakeReedBand(indices){
  let hull=null;
  for(const i of indices){
   const p=lakeReedBeds[i];
   const box={l:p.x-80,r:p.x+80,t:p.y-80,b:p.y+80};
   hull=hull?vectorUnion(hull,box):box;
  }
  return {indices,hull};
 }
 function testVectorBand(band){
  const groups=[];
  let h=null,subpath=null,n=0;
  function take(kind,style,box,put){
   // Conservative coverage includes stroke, end caps and device pixel AA.
   box={l:box.l-8,r:box.r+8,t:box.t-8,b:box.b+8};
   n++;
   if(kind!=='rect'){
    for(let j=groups.length-1;j>=Math.max(0,groups.length-32);j--){
     const item=groups[j];
     if(vectorNear(item.box,box))break;
     if(kind!==item.kind||style!==item.style)continue;
     put(item.path);item.box=vectorUnion(item.box,box);return;
    }
   }
   const p=kind==='rect'?put:new Path2D();
   if(kind!=='rect')put(p);
   groups.push({kind,style,box,path:p});
  }
  const g={
   beginPath(){h=null;subpath=null;},
   moveTo(x,y){h={l:x,r:x,t:y,b:y};subpath=p=>p.moveTo(x,y);},
   quadraticCurveTo(c,d,x,y){
    const previous=subpath;subpath=p=>{previous(p);p.quadraticCurveTo(c,d,x,y);};
    h=vectorUnion(h,{l:Math.min(x,c),r:Math.max(x,c),t:Math.min(y,d),b:Math.max(y,d)});
   },
   ellipse(x,y,rx,ry){
    h={l:x-rx,r:x+rx,t:y-ry,b:y+ry};
    subpath=p=>{p.moveTo(x+rx,y);p.ellipse(x,y,rx,ry,0,0,Math.PI*2);};
   },
   stroke(){take('stroke',g.strokeStyle,h,subpath);},
   fill(){take('fill',g.fillStyle,h,subpath);},
   fillRect(x,y,w,h){take('rect',g.fillStyle,{l:x,r:x+w,t:y,b:y+h},[x,y,w,h]);}
  };
  testBake(g,band.indices);
  return {groups,n};
 }
 function testVectorReeds(){
  if(!vectorBands){
   vectorBands=[];
   for(let l=0;l<lakeReedBeds.length;l+=vectorBandSize)
    vectorBands.push(testMakeReedBand(Array.from({length:Math.min(vectorBandSize,lakeReedBeds.length-l)},(_,i)=>l+i)));
  }
  const z=worldZoom(),view={l:cam.x-W/(2*z),r:cam.x+W/(2*z),t:cam.y-H/(2*z),b:cam.y+H/(2*z)};
  ctx.save();
  ctx.lineWidth=2.5;
  for(const band of vectorBands){
   if(!vectorNear(band.hull,view))continue;
   let painted=vectorCache.get(band);
   if(painted){testReedStats.hits++;vectorCache.delete(band);}
   else{
    const t=performance.now();
    painted=testVectorBand(band);
    testReedStats.coldMs+=performance.now()-t;testReedStats.misses++;
   }
   vectorCache.set(band,painted);
   if(vectorCache.size>46){testReedStats.evictions++;vectorCache.delete(vectorCache.keys().next().value);}
   testReedStats.originalOps=(testReedStats.originalOps||0)+painted.n;
   testReedStats.vectorOps=(testReedStats.vectorOps||0)+painted.groups.length;
   for(const cmd of painted.groups){
    if(cmd.kind==='stroke'){ctx.strokeStyle=cmd.style;ctx.stroke(cmd.path);}
    else if(cmd.kind==='fill'){ctx.fillStyle=cmd.style;ctx.fill(cmd.path);}
    else {ctx.fillStyle=cmd.style;ctx.fillRect(...cmd.path);}
   }
  }
  ctx.restore();
 }
`;
