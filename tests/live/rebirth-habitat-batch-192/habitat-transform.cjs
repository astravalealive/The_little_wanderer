'use strict';
const assert=require('node:assert/strict');
exports.exactHabitat=(source)=>{
 const from=source.indexOf('function drawLakeHabitat(){'),to=source.indexOf('// V274:',from);
 assert.ok(from>0&&to>from);
 const base=source.slice(from,to);
 const init=' if(rebirthWoodlandMode&&!rebirthHabitatBeds)';
 const trial=`
const groupedPlantPlans=[[],[]];
function compilePlantBed(values,colony,filter){
 const commands=[];
 const add=(k,s,a,b)=>commands.push({k,s,a,b});
 const oval=(x,y,rx,ry,c)=>add('F',c,[x,y,rx,ry],[x-rx,y-ry,x+rx,y+ry]);
 for(let n=0;n<colony;n++){
  const i=n*3;if(!values[i+2]||(filter&&!filter[n]))continue;
  const px=values[i],py=values[i+1];
  if(n%4===0||n%7===0){
   oval(px,py,10+(n%4)*2,5+(n%3),'#4c9259');
   oval(px+3,py-1,3,1.5,'#76b56b');
   if(n%13===0){oval(px,py-2,3.5,3,'#f4d2df');oval(px,py-2,1.2,1.2,'#f6df8d');}
  }else{
   const stalks=3+n%3;
   for(let k=0;k<stalks;k++){
    const x=px+(k-(stalks-1)/2)*5,h=17+(n*7+k*11)%24,x1=x-4,x2=x+(k%2?4:-3);
    add('S',k%2?'#4e8248':'#69964b',[x,py+2,x1,py-h*.65,x2,py-h],[Math.min(x,x1,x2)-2,py-h-2,Math.max(x,x1,x2)+2,py+4]);
    if((n+k)%4===0){const r=x+(k%2?3:-4)-2,t=py-h-7;add('R','#795f3b',[r,t,4,10],[r,t,r+4,t+10]);}
   }
  }
 }
 let end=commands.length;
 while(end&&commands[end-1].k==='R')end--;
 if(end)end--;
 const levels=[];
 const intersects=(a,b)=>a[0]<b[2]+8&&b[0]<a[2]+8&&a[1]<b[3]+8&&b[1]<a[3]+8;
 for(let i=0;i<end;i++){
  const c=commands[i];let d=0;
  for(let j=0;j<i;j++)if(intersects(c.b,commands[j].b))d=Math.max(d,commands[j].d+1);
  c.d=d;(levels[d]??=[]).push(c);
 }
 const plan=[];
 for(const row of levels){
  const groups=new Map();
  for(const c of row){
   if(c.k==='R'){plan.push(c);continue;}
   const key=c.k+c.s;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(c);
  }
  for(const xs of groups.values()){
   if(xs.length===1||(!'${process.env.PLANT_GROUPS||"FS"}'.includes(xs[0].k))){plan.push(...xs);continue;}
   if(${process.env.PLANT_LIVE==='1'}){plan.push({...xs[0],live:xs});continue;}
   const path=new Path2D();
   for(const {k,a} of xs){
    if(k==='S'){path.moveTo(a[0],a[1]);path.quadraticCurveTo(a[2],a[3],a[4],a[5]);}
    else{path.moveTo(a[0]+a[2],a[1]);path.ellipse(a[0],a[1],a[2],a[3],0,0,Math.PI*2);}
   }
   plan.push({...xs[0],path});
  }
 }
 return {plan:plan.concat(commands.slice(end)),stroke:commands.findLast(c=>c.k==='S')?.s,fill:commands.findLast(c=>c.k!=='S')?.s};
}
function paintGroupedPlantBed(record){
 for(const {k,s,a,path,live} of record.plan){
  if(live){
   ctx.beginPath();
   for(const {k,a} of live){
    if(k==='S'){ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(a[2],a[3],a[4],a[5]);}
    else{ctx.moveTo(a[0]+a[2],a[1]);ctx.ellipse(a[0],a[1],a[2],a[3],0,0,Math.PI*2);}
   }
   if(k==='S'){ctx.strokeStyle=s;ctx.lineWidth=2.5;ctx.stroke();}
   else{ctx.fillStyle=s;ctx.fill();}
   continue;
  }
  if(k==='R'){ctx.fillStyle=s;ctx.fillRect(a[0],a[1],a[2],a[3]);}
  else if(k==='S'){
   ctx.strokeStyle=s;ctx.lineWidth=2.5;
   if(path)ctx.stroke(path);
   else{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(a[2],a[3],a[4],a[5]);ctx.stroke();}
  }else{
   ctx.fillStyle=s;
   if(path)ctx.fill(path);
   else{ctx.beginPath();ctx.ellipse(a[0],a[1],a[2],a[3],0,0,Math.PI*2);ctx.fill();}
  }
 }
 if(record.stroke){ctx.strokeStyle=record.stroke;ctx.lineWidth=2.5;}
 if(record.fill)ctx.fillStyle=record.fill;
}
`+base.replace('  for(let n=0;n<colony;n++){',`  if(values&&typeof Path2D==='function'&&z>=0&&worldZoom()>=.25){
   const filter=campLayout?.[z],bank=groupedPlantPlans[filter?1:0];
   paintGroupedPlantBed(bank[z]??=(compilePlantBed(values,colony,filter)));
   continue;
  }
  for(let n=0;n<colony;n++){`);
 assert.notEqual(base,trial);
 return {base,trial};
};
