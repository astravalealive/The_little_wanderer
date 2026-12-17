/* A presentation-only layer for the hearth. Activity, eligibility and elapsed time come from the caller. */
(function(root){
'use strict';
const timing=Object.freeze({liftStart:300,liftEnd:660,sipEnd:1220,lowerEnd:1690,duration:2050});
const profile=(cup,elbow,lap,mouth,fabric,trim,skin,u=1,patch=null)=>Object.freeze({
 cup,elbow:Object.freeze(elbow),lap:Object.freeze(lap),mouth:Object.freeze(mouth),fabric,trim,skin,u,
 patch:patch&&Object.freeze(patch)
});
const profiles=Object.freeze({
 kev:profile('tankard',[30,-88],[27,-69],[4,-136],'#686044','#a18b63','#c59472',1,'kev'),
 nanny:profile('tankard',[26,-78],[8,-73],[4,-137],'#b5a68c','#ddd0ac','#d0a282',.94,'nanny'),
 brian:profile('horn',[26,-96],[25,-76],[3,-163],'#564735','#806a53','#b88566',1.03,[25,-76,7,7,'#5c4a3c']),
 ironside:profile('horn',[28,-88],[25,-71],[4,-138],'#493b31','#76604d','#bf8d6c',1.06),
 amy:profile('jug',[18,-100],[6,-81],[3,-155],'#65533a','#9c825b','#d8a888',.90,[6,-80,8,6,'#44523a']),
 inca:profile('cup',[18,-84],[12,-69],[3,-139],'#694738','#99775f','#d0a181',.82),
 haigen:profile('cup',[18,-83],[16,-68],[3,-140],'#5c4933','#946f47','#d6a47e',.84),
 niko:profile('cup',[18,-85],[16,-70],[3,-136],'#496052','#829478','#cba482',.84),
 adult:profile('tankard',[23,-88],[18,-71],[3,-138],'#65513b','#997958','#c7997a',.93)
});
function poseAt(elapsedMs,reducedMotion=false){
 if(!Number.isFinite(elapsedMs)||elapsedMs<0||elapsedMs>=timing.duration)return null;
 if(reducedMotion)return {lift:0,stage:'hold'};
 const ease=t=>t*t*(3-2*t);
 if(elapsedMs<timing.liftStart)return {lift:0,stage:'hold'};
 if(elapsedMs<timing.liftEnd)return {lift:ease((elapsedMs-timing.liftStart)/(timing.liftEnd-timing.liftStart)),stage:'lift'};
 if(elapsedMs<timing.sipEnd)return {lift:1,stage:'sip'};
 if(elapsedMs<timing.lowerEnd)return {lift:1-ease((elapsedMs-timing.sipEnd)/(timing.lowerEnd-timing.sipEnd)),stage:'lower'};
 return {lift:0,stage:'hold'};
}
const mix=(a,b,t)=>a+(b-a)*t;
function profileFor(id){return Object.hasOwn(profiles,id)?profiles[id]:profiles.adult;}
function path(g,pts){
 g.beginPath();
 pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
}
function stroke(g,pts,color,size){
 path(g,pts);g.strokeStyle=color;g.lineWidth=size;g.stroke();
}
function filled(g,ink,edge){
 g.closePath();g.fillStyle=ink;g.fill();
 g.strokeStyle=edge;g.lineWidth=1.15;g.stroke();
}
function oval(g,x,y,w,h,color,angle=0){
 g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fillStyle=color;g.fill();
}
function wood(g,x1,x2,colors){
 const a=g.createLinearGradient(x1,0,x2,0);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a;
}
function tankard(g,kind){
 const cup=kind==='cup',jug=kind==='jug';
 const w=cup?7:jug?9:10,h=cup?12:jug?19:23;
 const reach=cup?4.5:jug?8:7.5;
 const handle=()=>{
  g.beginPath();g.moveTo(w-1,-h+5);
  g.bezierCurveTo(w+reach+5,-h+1,w+reach+4,-5,w-1,-4);
 };
 handle();g.strokeStyle='#302217';g.lineWidth=3.8;g.stroke();
 handle();g.strokeStyle='#93704b';g.lineWidth=2.2;g.stroke();
 const r=jug?0.77:1;g.beginPath();g.moveTo(-w*r,-h);g.lineTo(w*r,-h);
 if(jug){g.bezierCurveTo(w*.66,-13,w*1.35,-13,w*.94,-5);g.quadraticCurveTo(w*.84,1,w*.54,0);}
 else g.quadraticCurveTo(w-.1,-5,w*.78,0);
 g.quadraticCurveTo(0,3,-w*.78,0);
 if(jug)g.bezierCurveTo(-w*1.28,-5,-w*1.10,-10,-w*r,-h);
 else g.quadraticCurveTo(-w,-6,-w*r,-h);
 const fill=wood(g,-w,w,['#523b28','#956c41','#bb905d','#674622']);
 filled(g,fill,'#38261c');
 if(!cup&&!jug){
  for(const x of [-6,-2,3,6])stroke(g,[[x,-20],[x*.89,-9],[x*.75,-1]],'#6f4d2d',.72);
  for(const y of [-5,-17]){
   g.beginPath();g.moveTo(-w+.95,y-1.2);g.quadraticCurveTo(0,y+2,w-.95,y-1.2);
   g.strokeStyle='#342c24';g.lineWidth=2.5;g.stroke();
   g.strokeStyle='#858075';g.lineWidth=1.15;g.stroke();
  }
 } else stroke(g,[[-w*.5,-h+3],[-w*.61,-6],[-w*.4,-2]],'#c79a63',.8);
 oval(g,0,-h,w*r,2.9,'#32251d');
 oval(g,0,-h+.25,w*r-1.2,2.05,kind==='cup'?'#795044':'#6b4e33');
 g.beginPath();g.moveTo(-w*r+.8,-h+.8);g.quadraticCurveTo(0,-h+3.8,w*r-.8,-h+.8);
 g.lineWidth=1;g.strokeStyle='#dcc095';g.stroke();
}
function horn(g){
 // A deep tapered horn, not a cone; its tip curves away from the face at a sip.
 g.beginPath();g.moveTo(-9,-22);g.lineTo(9,-22);
 g.bezierCurveTo(8,-9,10,-3,19,4);g.quadraticCurveTo(24,7,32,6);
 g.quadraticCurveTo(27,13,17,13);g.bezierCurveTo(-2,13,-10,-3,-9,-22);
 filled(g,wood(g,-9,29,['#624937','#ad9070','#e0c9a3','#99785b']),'#332920');
 g.beginPath();g.moveTo(-6,-15);g.bezierCurveTo(-6,-2,6,10,21,9);g.strokeStyle='#ecdbb0';g.lineWidth=1.7;g.stroke();
 g.beginPath();g.moveTo(-8,-17);g.quadraticCurveTo(0,-14,8,-17);g.strokeStyle='#76542b';g.lineWidth=3;g.stroke();
 g.strokeStyle='#cba569';g.lineWidth=1.25;g.stroke();
 oval(g,0,-22,9.2,3.8,'#483525');oval(g,0,-21.7,7.5,2.7,'#745337');
 g.beginPath();g.moveTo(-8.6,-21);g.quadraticCurveTo(0,-17.2,8.6,-21);g.strokeStyle='#dbc28f';g.lineWidth=1.35;g.stroke();
}
// Cels are 192², with origin (96,184). These pockets cover only the
// original lifted-hand pixels, not the planted elbow, opposite hand or face.
const lapPockets={
 kev:{shape:[[18,-73],[21,-77],[31,-78],[35,-76],[37,-71],[35,-64],[33,-61],
  [29,-61],[25,-59],[20,-60],[17,-64],[16,-69]],
  palette:['#493728','#806348','#54412f'],crease:[[[18,-63],[22,-67],[27,-71]],[[28,-60],[32,-66],[35,-71]]]},
 nanny:{shape:[[-1,-74],[1,-77],[6,-80],[12,-80],[16,-78],[18,-75],
  [18,-71],[15,-69],[12,-68],[11,-66],[4,-66],[0,-68]],
  palette:['#26353d','#536568','#32444b'],crease:[[[0,-70],[5,-71],[9,-69]],[[10,-67],[14,-72],[16,-76]]]}
};
function concealLapHand(g,key,lift){
 const p=lapPockets[key];
 if(!p){
  const [x,y,rx,ry,color]=key;
  g.save();g.globalAlpha*=Math.min(1,(lift-.06)*3);oval(g,x,y,rx,ry,color,.08);g.restore();
  return;
 }
 g.save();g.globalAlpha*=Math.min(1,(lift-.06)*9);
 path(g,p.shape);g.closePath();g.clip();
 g.fillStyle=wood(g,0,36,p.palette);g.fillRect(-3,-82,43,25);
 for(const line of p.crease){
  stroke(g,line,p.palette[0],2.15);
  stroke(g,line.map(([x,y])=>[x-1,y+.75]),p.palette[1],.91);
 }
 g.fillStyle=key==='kev'?'#d3ac7958':'#95b1b345';
 for(let i=0;i<21;i++)g.fillRect(-1+(i*11)%38,-81+(i*7)%24,1+(i%2),.65);
 g.restore();
}
function draw(g,o={}){
 const {id,x,y,size,elapsedMs,direction='down',reducedMotion=false}=o;
 if(!g||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(size)||size<=0||direction==='up')return false;
 const pose=poseAt(elapsedMs,reducedMotion);if(!pose)return false;
 const p=profileFor(id),t=pose.lift,[ex,ey]=p.elbow,[lx,ly]=p.lap,[mx,my]=p.mouth;
 const height=p.cup==='cup'?12:p.cup==='jug'?19:p.cup==='horn'?22:23;
 const angle=-(p.cup==='horn'?.70:.57)*t;
 const s=Math.sin(angle),c=Math.cos(angle);
 // At the lift endpoint the near rim meets the mouth. The cup body stays below/outside it.
 const sipX=mx-height*s+(p.cup==='horn'?6:4),sipY=my+height*c+1.5;
 const px=mix(lx+5,sipX,t),py=mix(ly+1,sipY,t);
 const hx=px-2,hy=py-4;
 const elbow=[ex+7*t,ey-11*t],mid=[mix(elbow[0],hx,.54)+2,mix(elbow[1],hy,.51)+4];
 const scale=size/192;
 g.save();
 try{
  g.translate(x,y);g.scale((direction==='left'||o.flip===true?-1:1)*scale,scale);
  g.lineCap='round';g.lineJoin='round';
  if(t>.06&&p.patch)concealLapHand(g,p.patch,t);
  const arm=[p.elbow,elbow,mid,[hx+2,hy+1.5]];
  stroke(g,arm,'#3b2b20',13*p.u);stroke(g,arm,p.fabric,10.3*p.u);
  stroke(g,[[ex-1,ey-1],[elbow[0]-1,elbow[1]-1],[mid[0]-1,mid[1]-1],[hx+1,hy]],p.trim,2.05*p.u);
  g.save();g.translate(px,py);g.rotate(angle);
  if(p.cup==='horn')horn(g);else tankard(g,p.cup);
  g.restore();
  oval(g,hx-2,hy+1,4.6*p.u,4*p.u,'#6d4b36',-.24);
  oval(g,hx-2,hy+.6,3.55*p.u,2.85*p.u,p.skin,-.24);
  stroke(g,[[hx-4,hy],[hx-1,hy-.65]],'#f2c29c',.68);
 }finally{g.restore();}
 return true;
}
const api=Object.freeze({timing,poseAt,profileFor,draw});
if(root)root.HaigenHearthDrinkingArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:null);
