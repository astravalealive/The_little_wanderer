(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenLakeWildlife=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const mix=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const seed=i=>{const v=Math.sin(i*13.616+7.3)*43758.5453;return v-Math.floor(v);};
 function riverPoint(river,t,side){
  const i=Math.min(river.length-2,Math.floor(t)),v=t-i,a=river[i],b=river[i+1];
  const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,w=mix(a.w,b.w,v);
  return {x:mix(a.x,b.x,v)+dy/l*w*side,y:mix(a.y,b.y,v)-dx/l*w*side};
 }
 function beavers(river,index,daytime,ms){
  const phase=(daytime%180+180)%180;
  const active=phase>=69&&phase<113 || phase>=155&&phase<180;
  if(!active)return [];
  return [0,1,2].map(i=>{
   const t=ms*.00065+i*2.06,wave=Math.sin(t),f=1-i*.17;
   const p=riverPoint(river,index+wave*f,.49+Math.cos(t*1.3)*.25);
   const q=riverPoint(river,index+Math.sin(t+.025)*f,.49+Math.cos((t+.025)*1.3)*.25);
   return {...p,heading:Math.atan2(q.y-p.y,q.x-p.x),kit:i===2,twig:i===0&&Math.cos(t)>-.12};
  });
 }
 function createOtter(home){
  const o={...home,heading:0,mode:'surface',next:0,until:0,target:null,catches:0};
  function advance(now,schools,wet){
   if(!Number.isFinite(now))return o;
   const dt=clamp(now-(o.last??now),0,85);o.last=now;
   if(o.mode==='eat'&&now>=o.until){o.mode='surface';o.next=now+24000;}
   if(o.mode==='dive'){
    const {school,fish}=o.target;
    const valid=schools.includes(school)&&school.fish.length>4&&school.fish.includes(fish)&&wet(fish.x,fish.y)&&distance(home,fish)<455;
    if(!valid||now>=o.until){o.mode='surface';o.target=null;o.next=now+4000;}
    else if(distance(o,fish)<=23){
     o.target=null;
     if(schools.reduce((sum,s)=>sum+s.fish.length,0)<=52){o.mode='surface';o.next=now+4000;}
     else{
      school.fish.splice(school.fish.indexOf(fish),1);
      o.mode='eat';o.catches++;o.until=now+4300;
     }
    }else advanceToward(fish,dt*.112,wet);
   }
   if(o.mode==='surface'){
    const goal={x:home.x+Math.cos(now*.00077)*34,y:home.y+Math.sin(now*.00077)*19};
    advanceToward(goal,dt*.052,wet);
    if(now>=o.next){
     o.next=now+2400;
     const total=schools.reduce((sum,s)=>sum+s.fish.length,0);
     let best=null,bestDistance=310;
     if(total>52)for(const school of schools){
      if(school.fish.length<=4)continue;
      for(const fish of school.fish){
       const d=distance(o,fish);
       if(d<bestDistance&&distance(home,fish)<425&&wet(fish.x,fish.y)){best={school,fish};bestDistance=d;}
      }
     }
     if(best){o.mode='dive';o.until=now+6500;o.target=best;}
    }
   }
   return o;
  }
  function advanceToward(goal,step,wet){
   const d=distance(o,goal);
   if(d<.001||step<=0)return;
   const t=Math.min(step/d,1),x=mix(o.x,goal.x,t),y=mix(o.y,goal.y,t);
   if(!wet(x,y)){if(o.mode==='dive'){o.mode='surface';o.target=null;o.next=o.last+4500;}return;}
   o.heading=Math.atan2(goal.y-o.y,goal.x-o.x);
   o.x=x;o.y=y;
  }
  function idle(){o.last=undefined;if(o.mode==='dive'){o.mode='surface';o.target=null;}}
  return {advance,idle,snapshot:()=>({x:o.x,y:o.y,heading:o.heading,mode:o.mode,catches:o.catches})};
 }
 const palette={
  outline:'#332b24',dark:'#493629',mid:'#63472f',warm:'#805b3d',gold:'#a27b51',
  pale:'#c3a479',wet:'#679b9b',foam:'#bcdbba',eye:'#211d18'
 };
 function ellipse(ctx,x,y,rx,ry,shade){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=shade;ctx.fill();}
 function poly(ctx,pts,shade){ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);ctx.closePath();ctx.fillStyle=shade;ctx.fill();}
 function stick(ctx,x,y,a,length,width,shade){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=palette.outline;ctx.fillRect(-1,-1,length+2,width+2);
  ctx.fillStyle=shade;ctx.fillRect(0,0,length,width);ctx.fillStyle=palette.pale;ctx.fillRect(length-2,0,2,width);ctx.restore();
 }
 function sprite(makeCanvas,w,h,paint){
  const c=makeCanvas(w,h),g=c.getContext('2d');g.translate(Math.floor(w/2),Math.floor(h/2));
  paint(g);return c;
 }
 function animal(g,type){
  const p=palette,b=type==='beaver';
  if(b){
   poly(g,[[-11,-3],[-25,-8],[-31,-5],[-32,1],[-27,5],[-12,5]],p.outline);
   poly(g,[[-13,-2],[-26,-6],[-30,-3],[-29,2],[-26,3],[-11,3]],'#6c6352');
   for(let j=0;j<4;j++){g.fillStyle='#4d493d';g.fillRect(-26+j*3,-3+j%2,1,5);}
  }else{
   poly(g,[[-11,-4],[-21,-4],[-29,-2],[-35,3],[-28,4],[-19,1],[-10,3]],p.dark);
  }
  poly(g,[[-20,-2],[-15,-8],[-7,-10],[8,-10],[15,-7],[21,-7],[25,-3],[25,4],[18,7],[8,7],[-4,9],[-14,7],[-19,4]],p.outline);
  poly(g,[[-18,-2],[-14,-6],[-6,-8],[8,-8],[16,-5],[19,-1],[15,4],[5,6],[-8,6],[-16,4]],b?p.mid:'#604833');
  poly(g,[[-14,-4],[-7,-7],[5,-7],[12,-5],[7,-3],[-3,-4],[-11,-1]],b?p.warm:'#8c6a47');
  poly(g,[[13,-8],[18,-8],[22,-6],[24,-3],[24,3],[19,5],[12,4],[10,0]],b?p.warm:'#8d704f');
  poly(g,[[16,1],[21,0],[24,1],[23,4],[17,5]],p.pale);
  g.fillStyle=p.dark;g.fillRect(12,-9,4,3);g.fillStyle=p.eye;g.fillRect(20,-4,2,2);g.fillRect(24,-1,2,2);
  if(b){g.fillStyle='#edd1a0';g.fillRect(23,2,2,2);}
  for(let i=0;i<20;i++){const x=-14+Math.floor(seed(i+7)*27),y=-5+Math.floor(seed(i+207)*10);if(x<11){g.fillStyle=i%2?p.gold:p.dark;g.fillRect(x,y,1,1);}}
 }
 function lodgeArt(g){
  const p=palette;
  ellipse(g,0,10,42,17,'#273c36aa');
  poly(g,[[-40,11],[-35,-3],[-21,-17],[-6,-23],[12,-20],[30,-12],[40,9],[27,19],[-23,19]],p.dark);
  for(let i=0;i<68;i++){
   const x=(seed(i+400)-.5)*68,y=(seed(i+898)-.5)*36;
   if((x/37)**2+((y+2)/20)**2>1)continue;
   stick(g,x-8,y,seed(i+1002)*3.14,12+seed(i+71)*15,2+i%3,[p.mid,p.warm,'#716348',p.gold][i%4]);
  }
  poly(g,[[10,15],[12,8],[18,5],[25,8],[29,15],[23,20],[14,19]],'#2a2722');
  poly(g,[[10,17],[21,15],[29,16],[31,20],[12,22]],'#558685');
 }
 function paintFactory(makeCanvas){
  let lodge,beaver,otter;
  const blit=(ctx,art,x,y,scale=1)=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(art,x-art.width*scale/2,y-art.height*scale/2,art.width*scale,art.height*scale);ctx.restore();};
  function signs(ctx,site,stumps){
   lodge??=sprite(makeCanvas,110,64,lodgeArt);
   for(const [i,p] of stumps.entries()){
    ellipse(ctx,p.x,p.y+5,12,5,'#31362d66');
    poly(ctx,[[p.x-8,p.y+5],[p.x-5,p.y-11],[p.x+3,p.y-15],[p.x+8,p.y+3]],'#584332');
    poly(ctx,[[p.x-4,p.y-10],[p.x+3,p.y-15],[p.x+7,p.y-6],[p.x+2,p.y-4]],'#dbb681');
    stick(ctx,p.x-16,p.y+8,.39,15+i*3,3,'#827053');
   }
   blit(ctx,lodge,site.x,site.y,1.14);
  }
  function swimming(ctx,a,type,now){
   const p=palette,sub=a.mode==='dive',eat=a.mode==='eat',s=a.kit ? .72 : 1;
   const len=type==='beaver'?34:31;
   const art=type==='beaver'?(beaver??=sprite(makeCanvas,72,26,g=>animal(g,'beaver'))):(otter??=sprite(makeCanvas,76,26,g=>animal(g,'otter')));
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.heading);ctx.scale(s,s);
   ctx.lineWidth=1.2;ctx.strokeStyle=sub?'#8db6b6aa':'#bed9bfbd';
   for(let j=0;j<2;j++){const d=(now*.009+j*10)%20;ctx.beginPath();ctx.moveTo(-len-d,-7-d*.33);ctx.quadraticCurveTo(-len*.6-d,0,-len-d,7+d*.33);ctx.stroke();}
   ctx.globalAlpha=sub ? .26 : 1;
   blit(ctx,art,0,sub?2:-1,1);
   ctx.globalAlpha=1;
   if(a.twig){stick(ctx,20,3,-.6,17,2,'#9b8660');ellipse(ctx,32,-6,6,3,'#68905a');}
   if(eat){
    const dy=Math.sin(now*.018)*2;
    poly(ctx,[[22,2],[27,-3+dy],[36,0+dy],[42,-3+dy],[40,5+dy],[35,4+dy],[26,6+dy]],'#3d5759');
    poly(ctx,[[25,1],[32,-1+dy],[37,2+dy],[32,5+dy],[26,4]],'#b0cbb8');
    ellipse(ctx,28,1,1,1,p.eye);
   }
   ctx.restore();
  }
  return {signs,swimming};
 }
 return {riverPoint,beavers,createOtter,paintFactory};
});
