'use strict';
// Authoring only. Paint palette changes before shipping; the browser downloads
// ready-to-draw sprites. Run manually with Node and ImageMagick 7 available.
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const repo=join(__dirname,'..');
const projects=[
 {kind:'lookout',source:'A9964C61-7114-4277-A835-3C3A4A72E343.png',w:640,h:960,out:'assets/lookout-weathered.webp'},
 {kind:'coop',source:'assets/coop-woodland.png',w:220,h:171,out:'assets/coop-weathered.webp'},
 {kind:'woodstore',source:'assets/wood_storage_empty.png',w:768,h:512,out:'assets/woodstore-weathered.webp'},
 {kind:'foodstore',source:'food_storage_atlas.png',crop:'312x184+1284+128',w:312,h:184,out:'assets/foodstore-weathered.webp'}
];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function grade(r,g,b,x,y,kind){
 if(kind==='woodstore'||kind==='foodstore'){
  // Match the existing weathered shed grade exactly; encode it once at build
  // time instead of reading the full-size sprite back from a phone canvas.
  const l=(r*54+g*183+b*19)/256,shade=l>154?(l-154)*.115:0,w=kind==='woodstore'?.72:.79;
  return [r,g,b].map((v,i)=>Math.round(clamp(l+(v-l)*w-shade+[-3,1,2][i],0,255)));
 }
 const l=.26*r+.57*g+.17*b;
 const amber=clamp((r-b-16)/58)*clamp((g-b-4)/36);
 const cloth=clamp((r-g-19)/35)*(1-clamp((g-b-16)/35));
 // Keep the lantern flame warm, not the whole wood tower. A muted red
 // banner and moss remain identifiable rather than disappearing into grey.
 const lit=kind==='lookout'?clamp(1-Math.hypot((x-.54)/.033,(y-.274)/.041)):0;
 const chroma=.61-amber*.24+cloth*.14;
 const exposure=5+amber*(kind==='lookout'?10:7)+Math.max(0,l-149)*.17;
 const t=(v,bias)=>Math.round(clamp((l+(v-l)*chroma-exposure+bias)*(1-lit*.87)+v*lit*.87,0,255));
 return [t(r,3),t(g,1),t(b,2)];
}
const only=process.argv.slice(2);
assert.ok(only.every(k=>projects.some(p=>p.kind===k)),'pass known asset kinds, or no arguments for all');
for(const p of projects.filter(p=>!only.length||only.includes(p.kind))){
 const raw=execFileSync('magick',[join(repo,p.source),...(p.crop?['-crop',p.crop,'+repage']:[]),'-resize',p.w+'x'+p.h+'!','-alpha','on','-depth','8','rgba:-'],{maxBuffer:16*1024*1024});
 assert.equal(raw.length,p.w*p.h*4);
 if(p.kind==='lookout'){
  // Remove detached flecks in the old source, not individual straw ends or
  // flowers attached to the main silhouette. At this size only tiny islands
  // of fewer than 32 pixels qualify.
  const n=p.w*p.h,seen=new Uint8Array(n),stack=new Uint32Array(n);
  for(let start=0;start<n;start++){
   if(seen[start]||raw[start*4+3]===0)continue;
   seen[start]=1;stack[0]=start;let tail=1;
   for(let i=0;i<tail;i++){
    const pos=stack[i],x=pos%p.w,y=Math.floor(pos/p.w);
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     if(!j&&!k||x+j<0||x+j>=p.w||y+k<0||y+k>=p.h)continue;
     const q=pos+j+k*p.w;if(!seen[q]&&raw[q*4+3]!==0){seen[q]=1;stack[tail++]=q;}
    }
   }
   if(tail<32)for(let j=0;j<tail;j++)raw.fill(0,stack[j]*4,stack[j]*4+4);
  }
 }
 for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){
  const i=(y*p.w+x)*4;if(!raw[i+3])continue;
  const [r,g,b]=grade(raw[i],raw[i+1],raw[i+2],x/p.w,y/p.h,p.kind);
  raw[i]=r;raw[i+1]=g;raw[i+2]=b;
 }
 execFileSync('magick',['-size',p.w+'x'+p.h,'-depth','8','rgba:-','-strip','-define','webp:alpha-quality=100','-define','webp:method=6',...(p.kind.endsWith('store')?['-define','webp:lossless=true','-quality','100']:['-quality','93']),join(repo,p.out)],{input:raw});
}
