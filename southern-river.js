/* Original surveyed Great Lake outflow. World units; immutable shared water,
 * bridge, rendering and navigation geometry. No save keys, network or timers. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenSouthernRiver=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const anchors=Object.freeze([[-734,1989,44],[-810,2249,48],[-990,2800,54],[-1370,3290,59],[-1770,3880,64],[-2120,4460,65],[-2000,5100,69],[-1680,5730,72],[-1390,6350,74],[-1540,6930,83],[-1820,7470,95],[-1820,8388,108]].map(p=>Object.freeze(p)));
 const points=[];
 for(let i=0;i<anchors.length-1;i++){
  const p=anchors[Math.max(0,i-1)],a=anchors[i],b=anchors[i+1],q=anchors[Math.min(anchors.length-1,i+2)];
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/16));
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,blend=k=>.5*((2*a[k])+(-p[k]+b[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t2+(-p[k]+3*a[k]-3*b[k]+q[k])*t3);const y=blend(1),taper=Math.min(1,Math.max(0,(y-2040)/220),Math.max(0,(8388-y)/310));
   const meander=taper*(14*Math.sin(y*.0161)+8*Math.sin(y*.034-1)),width=taper*(5.5*Math.sin(y*.022)+3.8*Math.sin(y*.047+1));
   points.push(Object.freeze({x:blend(0)+meander,y,w:Math.max(43,Math.min(110,blend(2)+width))}));}
 }
 const last=anchors[anchors.length-1];points.push(Object.freeze({x:last[0],y:last[1],w:last[2]}));Object.freeze(points);
 const bounds=Object.freeze({left:Math.min(...points.map(p=>p.x-p.w))-36,right:Math.max(...points.map(p=>p.x+p.w))+36,top:points[0].y-30,bottom:points.at(-1).y+30});
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),bucketH=128,buckets=new Map();
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],pad=Math.max(a.w,b.w)+130;
  for(let j=Math.floor((a.y-pad)/bucketH);j<=Math.floor((b.y+pad)/bucketH);j++){if(!buckets.has(j))buckets.set(j,[]);buckets.get(j).push(i);}
 }
 function near(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<bounds.left-120||x>bounds.right+120||y<bounds.top-120||y>bounds.bottom+120)return null;
  let hit=null,best=Infinity;
  for(const i of buckets.get(Math.floor(y/bucketH))||[]){
   const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1),cx=a.x+t*dx,cy=a.y+t*dy,w=a.w+t*(b.w-a.w),d=Math.hypot(x-cx,y-cy)-w;
   if(d<best){best=d;hit={x:cx,y:cy,w,dx,dy,depth:d};}
  }
  return hit;
 }
 function depth(x,y){return near(x,y)?.depth??9999}
 function centreAt(y){
  let l=0,r=points.length-1;while(r-l>1){const m=(l+r)>>1;if(points[m].y<=y)l=m;else r=m}
  const a=points[l],b=points[r],t=clamp((y-a.y)/(b.y-a.y),0,1),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,w:a.w+(b.w-a.w)*t,ux:dy/len,uy:-dx/len};
 }
 const bridges=Object.freeze([['Willow Crossing',3550],['South Downs Crossing',6010]].map(([name,y])=>{const p=centreAt(y);return Object.freeze({...p,name,half:p.w+30,beam:23});}));
 function onBridge(x,y){return bridges.some(b=>{const dx=x-b.x,dy=y-b.y;return Math.abs(dx*b.ux+dy*b.uy)<=b.half+1e-6&&Math.abs(-dx*b.uy+dy*b.ux)<=b.beam+1e-6})}
 function blocked(x,y){return depth(x,y)<-5&&!onBridge(x,y)}
 // Deterministic dry-bank relocation. The caller supplies the real world’s
 // obstacle/footprint validation, not just a river-distance check. Plan before
 // applying; a failed placement never destroys or silently discards an object.
 function bridgeApproach(x,y,margin=0){
  return bridges.some(b=>{const dx=x-b.x,dy=y-b.y;return Math.abs(dx*b.ux+dy*b.uy)<=b.half+65+margin&&Math.abs(-dx*b.uy+dy*b.ux)<=b.beam+24+margin});
 }
 function bankPlacement(x,y,margin,accept){
  if(![x,y,margin].every(Number.isFinite)||margin<0||typeof accept!=='function')return null;
  const nearest=near(x,y);
  if(!nearest||nearest.depth>margin&&!bridgeApproach(x,y,margin))return {x,y};
  const length=Math.hypot(nearest.dx,nearest.dy)||1,ux=nearest.dy/length,uy=-nearest.dx/length;
  const side=(x-nearest.x)*ux+(y-nearest.y)*uy>=0?1:-1;
  const choices=[];
  for(let along=0;along<=640;along+=32)for(const sign of along?[1,-1]:[1]){
   const q=centreAt(clamp(nearest.y+along*sign,points[0].y,points.at(-1).y));
   for(const orientation of [side,-side])for(let extra=0;extra<=160;extra+=24){
    const reach=q.w+margin+16+extra,p={x:Math.round(q.x+orientation*q.ux*reach),y:Math.round(q.y+orientation*q.uy*reach)};
    if(depth(p.x,p.y)<=margin||bridgeApproach(p.x,p.y,margin))continue;
    choices.push(p);
   }
  }
  choices.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
  for(const p of choices)if(accept(p))return p;
  return null;
 }

 // Cache a translucent, textured water-and-bank mask only for nearby tiles.
 const tiles=new Map(),tileWorld=256,tileResolution=128;let composite=null,compositeKey="";
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 function shade(x,y,coastal=9000){
  const h=near(x,y);if(!h||h.depth>34||coastal<-135)return [0,0,0,0];
  const d=h.depth,wet=1-smooth(-2,2,d),shoal=smooth(-28,-2,d);
  const mouth=1-smooth(2080,2460,y),estuary=1-smooth(0,210,coastal);
  const ripple=2.8*Math.sin(x*.08+y*.032)+1.8*Math.sin(x*.025-y*.089)+1.2*Math.cos(x*.13+y*.17);
  const grain=4.3*Math.sin(x*.11+y*.04)*Math.cos(y*.14-x*.083);
  const water=[40+40*shoal+18*estuary+ripple,98+47*shoal+25*estuary+ripple,112+40*shoal+27*estuary+ripple].map((v,i)=>v*(1-mouth)+[105,176,184][i]*mouth);
  const bank=[121+grain,119+grain,80+grain*.65];
  const bankAlpha=.53*(1-smooth(2,31,d))*smooth(-7,18,coastal)*smooth(2020,2110,y);
  const alpha=Math.max(wet,bankAlpha)*(1-smooth(0,135,-coastal));
  return [bank[0]+(water[0]-bank[0])*wet,bank[1]+(water[1]-bank[1])*wet,bank[2]+(water[2]-bank[2])*wet,Math.round(255*alpha)];
 }
 function tile(ix,iy,seaDepth){
  const key=ix+','+iy;if(tiles.has(key)){const v=tiles.get(key);tiles.delete(key);tiles.set(key,v);return v;}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=tileResolution;
  const g=canvas.getContext('2d'),im=g.createImageData(tileResolution,tileResolution);let k=0,visible=false;
  for(let y=0;y<tileResolution;y++)for(let x=0;x<tileResolution;x++){
   const wx=ix*tileWorld+(x+.5)*tileWorld/tileResolution,wy=iy*tileWorld+(y+.5)*tileWorld/tileResolution;
   const colour=shade(wx,wy,wy>7850?seaDepth(wx,wy):9000);for(const c of colour)im.data[k++]=c;if(colour[3])visible=true;
  }
  if(visible)g.putImageData(im,0,0);
  const v=visible?canvas:null;tiles.set(key,v);if(tiles.size>32)tiles.delete(tiles.keys().next().value);return v;
 }
 function draw(g,{left=-Infinity,right=Infinity,top=-Infinity,bottom=Infinity,time=0,reduced=false,seaDepth=()=>9000}={}){
  if(right<bounds.left||left>bounds.right||bottom<bounds.top||top>bounds.bottom)return false;
  let lo=points.findIndex(p=>p.y>=top-180);if(lo<0)lo=points.length-2;lo=Math.max(0,lo-1);
  let hi=points.findIndex((p,i)=>i>lo&&p.y>bottom+180);if(hi<0)hi=points.length-1;
  g.save();
  // Composite neighbours at integer source pixels before scaling once.
  // Avoid hairline seams from fractional camera coordinates between tiles.
  const ix0=Math.floor(Math.max(left,bounds.left)/tileWorld),ix1=Math.floor(Math.min(right,bounds.right)/tileWorld),
        iy0=Math.floor(Math.max(top,bounds.top)/tileWorld),iy1=Math.floor(Math.min(bottom,bounds.bottom)/tileWorld);
  const key=[ix0,ix1,iy0,iy1].join(',');
  if(key!==compositeKey){
   composite=composite||document.createElement('canvas');
   composite.width=(ix1-ix0+1)*tileResolution;composite.height=(iy1-iy0+1)*tileResolution;
   const cg=composite.getContext('2d');
   for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++){
    const centerX=(ix+.5)*tileWorld,centerY=(iy+.5)*tileWorld;
    const course=centreAt(clamp(centerY,points[0].y,points.at(-1).y));
    if(Math.abs(centerX-course.x)>course.w+34+tileWorld*1.25)continue;
    const canvas=tile(ix,iy,seaDepth);if(canvas)cg.drawImage(canvas,(ix-ix0)*tileResolution,(iy-iy0)*tileResolution);
   }
   compositeKey=key;
  }
  g.drawImage(composite,ix0*tileWorld,iy0*tileWorld,(ix1-ix0+1)*tileWorld,(iy1-iy0+1)*tileWorld);
  g.strokeStyle='#b3d9d333';g.lineWidth=1.2;g.lineCap='round';
  for(let i=lo+2;i<hi-1;i+=3){const p=points[i],q=points[i+1],dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy)||1,shift=(Math.sin(i*1.93)*.58+(reduced?0:.13*Math.sin(time*.0006+i*.8)))*p.w;
   if(seaDepth(p.x,p.y)<-10)continue;
   g.beginPath();g.moveTo(p.x+dy/n*shift,p.y-dx/n*shift);g.quadraticCurveTo(p.x+dy/n*shift+dx*.3+2,p.y-dx/n*shift+dy*.3,p.x+dy/n*shift+dx*.8,p.y-dx/n*shift+dy*.8);g.stroke();}
  for(const b of bridges){if(b.x+b.half<left||b.x-b.half>right||b.y+95<top||b.y-95>bottom)continue;
   g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.uy,b.ux));
   g.fillStyle='#203a3838';g.fillRect(-b.half-6,-b.beam-2,b.half*2+12,b.beam*2+16);
   g.fillStyle='#322b23';g.fillRect(-b.half,-b.beam-6,b.half*2,b.beam*2+12);
   for(let x=-b.half+3;x<b.half-2;x+=8){
    const v=Math.round(8*Math.sin(x*1.7)),wood=g.createLinearGradient(x,-b.beam,x+7,b.beam);
    wood.addColorStop(0,'rgb('+(126+v)+','+(106+v)+','+(78+v)+')');wood.addColorStop(.45,'#9b825f');wood.addColorStop(1,'#6d5741');
    g.fillStyle=wood;g.fillRect(x,-b.beam,7,b.beam*2);
    g.strokeStyle='#3f34274a';g.lineWidth=.7;g.beginPath();g.moveTo(x+3,-b.beam+4);g.lineTo(x+2,b.beam-3);g.stroke();
    g.fillStyle='#3c3027';g.fillRect(x+2,-b.beam+6,2,2);g.fillRect(x+2,b.beam-8,2,2);
   }
   for(const y of [-b.beam,b.beam]){g.fillStyle='#624b37';g.fillRect(-b.half-2,y-5,b.half*2+4,7);g.fillStyle='#b19b75';g.fillRect(-b.half-2,y-5,b.half*2+4,2);
    for(let x=-b.half+4;x<=b.half-4;x+=27){g.fillStyle='#3d3427';g.fillRect(x-3,y-11,7,12);g.fillStyle='#90734d';g.fillRect(x-2,y-12,5,3);}}
   g.restore();
  }
  g.restore();return true;
 }
 function drawMap(g){g.save();g.strokeStyle='#418a99';g.lineCap='round';g.lineJoin='round';g.lineWidth=100;g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.restore()}
 return Object.freeze({anchors,points,bounds,bridges,centreAt,near,depth,onBridge,blocked,bridgeApproach,bankPlacement,shade,draw,drawMap});
});
