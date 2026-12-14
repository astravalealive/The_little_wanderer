'use strict';
// Isolated visual test. Static plant centres, gameplay and original runtime are unchanged.
module.exports=function hook(src){
 const mark=' window.__v127Bridge={';
 const start=' // V268: sheltered reed sanctuary';
 const init=' if(rebirthWoodlandMode&&!rebirthHabitatBeds)rebirthHabitatBeds=new Array(lakeReedBeds.length);';
 const gate='   const lily=n%4===0||n%7===0;';
 const end=' // Continuous eastern bank fringe';
 function unique(s,key,replacement){if(s.split(key).length!==2)throw Error('Expected one '+key);return s.replace(key,replacement);}
 const l=src.indexOf(start),r=src.indexOf(end,l);
 if(l<0||r<=l)throw Error('Static paint block unavailable');
 let block=src.slice(l,r);
 block=unique(block,init,init+'\n const artKeep=qaShoreMode&&re?shoreLayout(qaShoreMode):null;');
 block=unique(block,gate,'   if(artKeep&&artKeep[z]&&!artKeep[z][n]){qaShoreCount.omitted++;continue;}\n   if(qaShoreMode)qaShoreCount.drawn++;\n'+gate);
 const code=`
 let qaShoreMode=0;
 const qaShoreCount={drawn:0,omitted:0,buildMs:0};
 const qaShoreLayouts=new Map();
 function shoreLayout(mode){
  if(qaShoreLayouts.has(mode))return qaShoreLayouts.get(mode);
  const t=performance.now(),rows=[],keep=[];
  // Feather the change out at the north and south ends of the camp shore.
  const height=(x,y)=>Math.max(0,Math.min(1,(y-1390)/100,(2250-y)/100,(x-780)/110,(1650-x)/120));
  for(let z=0;z<lakeReedBeds.length;z++){
   const n=z%4===0?12:9;
   const p=lakeReedBeds[z];
   if(p.x<730||p.x>1700||p.y<1350||p.y>2295)continue;
   const data=cachedRebirthHabitatBed(p,z,n);
   for(let i=0;i<n;i++){
    if(!data[i*3+2])continue;
    const x=data[i*3],y=data[i*3+1],w=height(x,y);
    if(!w)continue;
    const lily=i%4===0||i%7===0;
    const flower=lily&&i%13===0;
    const swarm=.74+.26*(.5+.5*Math.sin(y*.041+x*.016))*Math.sin(y*.021+.7)**2;
    // Keep a looser spacing for stems; the original moving fringe remains a full layer.
    const radius=w*(mode===1?(lily?13:11):(lily?17:15))/swarm;
    rows.push({x,y,z,i,lily,flower,radius,rank:seeded(z*167+i*463+980)});
   }
  }
  rows.sort((a,b)=>Number(b.flower)-Number(a.flower)||a.rank-b.rank||a.z-b.z||a.i-b.i);
  const step=26,bins=new Map();
  for(const p of rows){
   const cx=Math.floor(p.x/step),cy=Math.floor(p.y/step);
   if(!keep[p.z]){keep[p.z]=new Uint8Array(p.z%4===0?12:9);keep[p.z].fill(1);}
   let close=false;
   for(let yy=cy-1;yy<=cy+1;yy++)for(let xx=cx-1;xx<=cx+1;xx++)
    for(const q of bins.get(xx+','+yy+','+p.lily)||[]){
     const r=Math.min(p.radius,q.radius);
     if((p.x-q.x)**2+(p.y-q.y)**2<r*r)close=true;
    }
   if(close){keep[p.z][p.i]=0;continue;}
   const key=cx+','+cy+','+p.lily;
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(p);
  }
  qaShoreCount.buildMs+=performance.now()-t;
  qaShoreLayouts.set(mode,keep);return keep;
 }
 window.qaShoreSet=mode=>{qaShoreMode=mode;idleTime=0;};
 window.qaShoreMetrics=()=>({...qaShoreCount});
 `;
 return unique(src.slice(0,l)+block+src.slice(r),mark,code+mark);
};
