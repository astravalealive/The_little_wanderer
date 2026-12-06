/* Original lightweight woodland contact sounds. The game owns the audio context, master and mute. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenCampActionAudio=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const RENDER_RATE=22050,STRIDE=42,FIRST_STEP=18,MAX_FRAME_MOVE=26,MAX_VOICES=5;
 const recipes=Object.freeze({
  grass:[.114,214,8,8,.41,.09,.22],
  trail:[.093,138,7,1,.38,.14,.10],
  plank:[.131,182,7,0,.59,.11,.025],
  sand:[.108,115,14,3,.12,.18,.12],
  shallow:[.159,100,6,5,.17,.26,.055],
  chop:[.168,116,8,3,.68,.14,.078],
  dig:[.152,90,9,4,.38,.14,.095],
  gather:[.118,360,11,8,.035,.15,.20],
  harbourWash:[.54,0,0,0,0,0,0]
 });
 const owns=kind=>Object.prototype.hasOwnProperty.call(recipes,kind);
 const volumes=Object.freeze({grass:.31,trail:.36,plank:.34,sand:.30,shallow:.31,chop:.43,dig:.32,gather:.25,harbourWash:.24});
 function makeSamples(kind,variant,sampleRate=RENDER_RATE){
  const r=recipes[kind];
  if(!owns(kind))return null;
  const [duration,pitch,toneDamp,noiseDamp,body,edge,brush]=r;
  const n=Math.round(duration*sampleRate),samples=new Float32Array(n);
  const phase=.97+variant*.043, tau=2*Math.PI;
  let uint=(0x426751ab^Math.imul(variant+72,28189)^Math.imul(kind.charCodeAt(0),144169))>>>0,low=0,slow=0,previous=0;
  for(let i=0;i<n;i++){
   uint=(Math.imul(uint,1664525)+1013904223)>>>0;
   const white=uint/2147483648-1,t=i/sampleRate,u=i/n;
   if(kind==='harbourWash'){
    low+=(white-low)*.086;slow+=(low-slow)*.021;
    const swell=Math.sin(Math.PI*u)**2;
    samples[i]=(slow*.38+(low-slow)*.44+white*.012)*swell;
    continue;
   }
   const attack=Math.min(1,t*345)*(1-u)*(1-u);
   low+=(white-low)*(kind==='shallow'?.23:.16);
   slow+=(low-slow)*.055;
   const bodyEnv=Math.exp(-t*(toneDamp+33)),edgeEnv=Math.exp(-t*(noiseDamp+69)),clothEnv=Math.exp(-t*22);
   const f=pitch*phase;
   const resonant=Math.sin(tau*(f*t-f*1.37*t*t))+.20*Math.sin(tau*f*2.17*t);
   const rattle=kind==='shallow'?Math.sin(tau*(9*t+39*t*t))*.3+.7:1;
   const scrape=kind==='gather'?(.57+.43*Math.sin(tau*(19*t+41*t*t))):1;
   const v=attack*(body*(slow*1.48+resonant*.30)*bodyEnv+
     edge*(white-previous*.48)*edgeEnv*rattle+brush*(low-slow*.81)*2.15*clothEnv*scrape);
   samples[i]=Math.min(.82,Math.max(-.82,v));previous=white;
  }
  return samples;
 }
 function create(){
  let primed=false,lastX=0,lastY=0,actor=null,hasStepped=false,dist=0,quiet=0,strideVariant=0,cueVariant=0;
  let owner=null,allowVoices=0,buffers=Object.create(null);
  function reset(){primed=false;dist=0;quiet=0;hasStepped=false;}
  // Coordinates must come after collision, not from held controls. No allocations or scene sampling between contacts.
  function step(x,y,dt,enabled,key){
   if(!enabled||!Number.isFinite(dt)||dt<=0||dt>65||!Number.isFinite(x)||!Number.isFinite(y)){reset();return false;}
   if(!primed||actor!==key){primed=true;lastX=x;lastY=y;actor=key;dist=0;quiet=0;hasStepped=false;return false;}
   const dx=x-lastX,dy=y-lastY;lastX=x;lastY=y;
   const move=Math.hypot(dx,dy);
   if(move>MAX_FRAME_MOVE){dist=0;quiet=0;hasStepped=false;return false;}
   if(move<.035){quiet+=dt;if(quiet>=135){dist=0;hasStepped=false;}return false;}
   quiet=0;dist+=move;
   const target=hasStepped?STRIDE:FIRST_STEP;
   if(dist+1e-6<target)return false;
   dist=Math.max(0,dist-target);hasStepped=true;return true;
  }
  function play(ctx,output,kind){
   if(!ctx||!output||ctx.state!=='running'||!owns(kind))return false;
   let voice=null,gain=null;
   try{
    if(owner!==ctx){owner=ctx;allowVoices=0;buffers=Object.create(null);}
    if(allowVoices>=MAX_VOICES)return true; // suppress overflow, including the legacy fallback.
    const stepSound=kind==='grass'||kind==='trail'||kind==='plank'||kind==='sand'||kind==='shallow';
    const variant=(stepSound?strideVariant++:cueVariant++)%3,key=kind+':'+variant;
    let buffer=buffers[key];
    if(!buffer){
     const samples=makeSamples(kind,variant),generated=ctx.createBuffer(1,samples.length,RENDER_RATE);
     if(generated.copyToChannel)generated.copyToChannel(samples,0);
     else generated.getChannelData(0).set(samples);
     buffer=buffers[key]=generated;
    }
    voice=ctx.createBufferSource();gain=ctx.createGain();
    voice.buffer=buffer;gain.gain.value=volumes[kind];
    voice.connect(gain);gain.connect(output);
    voice.onended=()=>{
     voice.disconnect();gain.disconnect();
     if(owner===ctx)allowVoices=Math.max(0,allowVoices-1);
    };
    voice.start();
    allowVoices++;
    return true;
   }catch(_){
    if(voice)try{voice.onended=null;voice.disconnect();}catch(_){}
    if(gain)try{gain.disconnect();}catch(_){}
    return false;
   }
  }
  return Object.freeze({step,play,reset});
 }
 return Object.freeze({create,makeSamples});
});
