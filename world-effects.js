/* Original Nordic-world Foley and magical cues. No downloads; the game owns audio unlock/master/mute. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else {root.HaigenWorldEffects=api;root.HaigenCampActionAudio=api;}
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const RENDER_RATE=22050,STRIDE=42,FIRST_STEP=18,MAX_FRAME_MOVE=26,MAX_VOICES=5,MAX_CACHE=45;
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
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 // Transient contacts: duration, resonance, body, grit, filtered-high texture, damping.
 // Each type uses distinct partial ratios, attack/decay and delayed micro-contacts inferred from material.
 const contacts=Object.freeze({
  stone:[.135,230,.46,.30,.12,26,[1,2.71,4.19]],
  snow:[.163,112,.11,.39,.40,17,[1,1.42,2.1]],
  mud:[.18,100,.35,.20,.13,17,[1,1.52,2.1]],
  leaf:[.15,150,.13,.27,.46,20,[1,1.5,2.3]],
  mine:[.38,420,.49,.35,.22,12,[1,2.07,3.87,6.31]],
  forge:[.45,610,.51,.14,.16,10,[1,2.32,3.71,5.99]],
  metal:[.35,520,.49,.15,.19,13,[1,2.13,3.52,5.67]],
  hit:[.19,116,.47,.32,.12,25,[1,1.7,2.5]],
  hurt:[.24,132,.45,.34,.13,19,[1,1.47,2.57]],
  swing:[.19,0,0,.17,.43,11,[1]],
  craft:[.31,190,.38,.26,.19,17,[1,2.19,3.02]],
  door:[.28,100,.55,.19,.15,14,[1,1.64,2.49]],
  chest:[.26,180,.48,.15,.24,14,[1,2.21,4.1]],
  bow:[.20,184,.26,.19,.32,25,[1,1.96,2.99]],
  twig:[.12,205,.22,.35,.44,31,[1,2.14,3.22]],
  ui:[.09,470,.18,.04,.08,30,[1,1.498,2.01]],
  inventory:[.11,257,.30,.10,.18,28,[1,1.86,3.29]],
  equip:[.18,332,.13,.16,.23,20,[1,2.63,4.76]],
  eat:[.18,85,.13,.28,.35,23,[1,1.61,2.33]]
 });
 const special=Object.freeze({
  splash:.54, water:.44, cast:.34, reel:.23, drink:.45,
  fire:.68, torch:.45, hearth:.68, firelight:.68, torchlight:.45, rain:.42, portal:.98, magic:.66, ash:.56, surf:.62
 });
 const kinds=Object.freeze([...Object.keys(recipes),...Object.keys(contacts),...Object.keys(special)]);
 const owns=kind=>own(recipes,kind)||own(contacts,kind)||own(special,kind);
 const steps=new Set(['grass','trail','plank','sand','shallow','stone','snow','mud','leaf']);
 const levelFor=kind=>({stone:.31,snow:.30,mud:.30,leaf:.27,mine:.38,forge:.32,metal:.30,
  hit:.36,hurt:.35,swing:.27,craft:.32,door:.34,chest:.31,bow:.31,twig:.27,ui:.16,inventory:.24,equip:.22,eat:.24,
  splash:.35,water:.27,cast:.26,reel:.22,drink:.24,fire:.21,torch:.31,hearth:.21,firelight:.21,torchlight:.31,rain:.17,portal:.28,magic:.27,ash:.19,surf:.26})[kind]||.25;
 function hashKind(kind,variant){
  let seed=(0x6bd15e21^Math.imul(variant+31,8372183))>>>0;
  for(let i=0;i<kind.length;i++)seed=Math.imul(seed^kind.charCodeAt(i),16777619)>>>0;
  return seed;
 }
 const tau=2*Math.PI;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const fade=(u,a=.045,b=.12)=>Math.min(1,u/a,(1-u)/b);
 function newSamples(kind,variant,sampleRate){
  const r=contacts[kind],duration=r?r[0]:special[kind],n=Math.round(duration*sampleRate);
  const out=new Float32Array(n),jitter=.945+.055*(variant%3);
  let seed=hashKind(kind,variant),lo=0,mid=0,prev=0,c0=0,c1=0;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
  // Separate resonant components, texture and body; output one-shots terminate quietly at both edges.
  for(let i=0;i<n;i++){
   const t=i/sampleRate,u=i/(n-1),white=rand();
   lo+=(white-lo)*.038;mid+=(white-mid)*.21;
   const grit=mid-lo,edge=white-mid,soft=lo*2.15;
   let v=0;
   if(r){
    const [,pitch,body,gritAmp,edgeAmp,damp,partials]=r;
    let tone=0;
    for(let k=0;k<partials.length;k++){
     const f=pitch*partials[k]*jitter;
     tone+=Math.sin(tau*f*(t-(kind==='mine'||kind==='forge'||kind==='metal'?0:.29*t*t)))/(1+k*1.8)*Math.exp(-t*(damp+k*7.5));
    }
    const brush=(kind==='snow'||kind==='leaf'||kind==='eat')?(.45+.55*Math.sin(tau*(19*t+28*t*t))**2):1;
    const onset=Math.exp(-t*(kind==='swing'?5:36)),tail=Math.exp(-t*(kind==='swing'?4.5:13));
    const second=(kind==='craft'||kind==='door'||kind==='chest')?Math.exp(-Math.abs(t-duration*.50)*58)*.2:0;
    v=(tone*.55+soft*onset)*body+(grit*3*gritAmp+edge*.8*edgeAmp)*tail*brush+second*(grit+soft);
    if(kind==='swing')v*=Math.sin(Math.PI*u)**2;
    if(kind==='bow')v+=Math.sin(tau*186*jitter*(t-1.2*t*t))*.29*Math.exp(-t*35)+grit*.22*Math.exp(-t*18);
    if(kind==='snow')v+=edge*.15*Math.sin(Math.PI*u)**2;
   }else if(kind==='portal'||kind==='magic'){
    const sweep=kind==='portal'?120:80,root=kind==='portal'?196:247;
    const halo=(Math.sin(tau*(root*t+sweep*t*t)*jitter)+.48*Math.sin(tau*(root*1.5*t+sweep*.55*t*t)*jitter)+.19*Math.sin(tau*(root*2.03*t+sweep*.29*t*t)*jitter));
    v=halo*.17*(Math.sin(Math.PI*u)**1.5)+.20*grit*Math.sin(Math.PI*u)**3;
   }else if(kind==='fire'||kind==='torch'||kind==='hearth'||kind==='ash'||kind==='firelight'||kind==='torchlight'){
    if(white>.983)c0=.30+(white-.983)*15;
    if(white<-.997)c1=.21;
    c0*=.965;c1*=.934;
    v=grit*.33* (c0+.25)+edge*.34*c1+soft*.16;
    if(kind==='torch'||kind==='torchlight')v*=Math.exp(-t*5)+.42*Math.sin(Math.PI*u)**2;
    if(kind==='ash')v*=.38;
   }else{
    // Water textures: independently seeded fizz, low wet thump and four tiny droplet resonances.
    let droplets=0;
    for(let k=0;k<4;k++){
     const d=t-k*duration*.13;if(d<0)continue;
     const f=(390+175*k)*jitter;
     droplets+=Math.sin(tau*f*(d-.89*d*d))*Math.exp(-d*(23+6*k))*.115;
    }
    const swell=Math.sin(Math.PI*u)**2;
    const attack=Math.exp(-t*(kind==='cast'?14:7));
    v=grit*.85*(kind==='surf'?swell:.48*attack+.28*swell)+soft*.23*attack+droplets*(kind==='surf'?.12:1);
    if(kind==='rain')v*=.25+.75*Math.sin(tau*(17*t+23*t*t))**4;
    if(kind==='reel'||kind==='drink')v*=.35+.65*Math.sin(tau*(11*t+15*t*t))**2;
   }
   out[i]=clamp(v*fade(u),-.78,.78);
   prev=white;
  }
  // Explicit zeros avoid any block boundary click.
  if(out.length){out[0]=0;out[out.length-1]=0;}
  return out;
 }
 // Foley footsteps are filtered noise, not pitched impacts. Across materials
 // a light heel contact gives way to a soft toe scrape, dry grit or water fizz.
 const stepFoley=Object.freeze({
  grass:[.19,.16,.30,.38,.042,.104,.25],
  trail:[.15,.26,.40,.26,.027,.076,.36],
  plank:[.14,.31,.21,.14,.022,.070,.18],
  sand:[.19,.11,.36,.24,.038,.106,.24],
  shallow:[.23,.18,.33,.43,.030,.112,.42],
  stone:[.125,.23,.40,.32,.019,.063,.39],
  snow:[.21,.10,.36,.45,.036,.110,.43],
  mud:[.23,.24,.20,.12,.047,.135,.17],
  leaf:[.21,.11,.29,.55,.026,.105,.53]
 });
 function footstepSamples(kind,variant,sampleRate){
  const [length,bass,grit,edge,heelAt,toeAt,crackle]=stepFoley[kind],duration=length*(.94+variant*.055);
  const n=Math.round(sampleRate*duration),out=new Float32Array(n);
  let seed=hashKind(kind,variant),low=0,mid=0,fast=0,fuzz=0,grain=0,slow=0;
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
  const hump=(t,p,w)=>{const q=(t-p)/w;return Math.exp(-q*q);};
  for(let i=0;i<n;i++){
   const t=i/sampleRate,u=i/(n-1),w=noise(),m=noise();
   low+=(w-low)*.027;mid+=(w-mid)*.18;fast+=(w-fast)*.54;
   slow+=(m-slow)*.005;fuzz+=(m-fuzz)*.12;
   if(m>.965)grain=.45+(m-.965)*12;grain*=.968;
   const pressure=hump(t,heelAt*.8,.021)+.42*hump(t,toeAt,.042);
   const scuff=.58*hump(t,heelAt+.016,.047)+.56*hump(t,toeAt,.043);
   const grainEnv=.68*hump(t,heelAt,.033)+.48*hump(t,toeAt+.008,.036);
   // No oscillator or stable resonant note, only filtered independent noise.
   // Gradual stochastic pressure avoids a repeated drum envelope.
   let value=low*bass*pressure+(mid-low)*grit*scuff*1.65+(fast-mid)*edge*grainEnv*1.5;
   value+=(w-fast)*crackle*grain*grainEnv*.54;
   if(kind==='shallow'||kind==='mud')value+=(fuzz-slow)*(.42*scuff+.24*grainEnv)*(kind==='mud'?.66:1.1);
   if(kind==='plank')value+=(fuzz-slow)*.18*hump(t,toeAt,.025);
   const gate=Math.max(0,Math.min(1,t/.009,(duration-t)/.026));
   out[i]=clamp(value*gate,-.56,.56);
  }
  out[0]=out[n-1]=0;return out;
 }
 const volumes=Object.freeze({grass:.15,trail:.17,plank:.15,sand:.13,shallow:.19,stone:.17,snow:.16,mud:.15,leaf:.15,chop:.43,dig:.32,gather:.25,harbourWash:.24});
 function makeSamples(kind,variant,sampleRate=RENDER_RATE){
  if(!owns(kind))return null;
  if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>96000)return null;
  variant=Math.abs(Math.trunc(Number.isFinite(variant)?variant:0))%3;
  if(steps.has(kind))return footstepSamples(kind,variant,sampleRate);
  if(!own(recipes,kind))return newSamples(kind,variant,sampleRate);
  const r=recipes[kind];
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
  let owner=null,active=new Set(),buffers=new Map();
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
  function retire(pair,stop=false){
   if(!active.delete(pair))return;
   pair.voice.onended=null;
   if(stop)try{pair.voice.stop();}catch(_){}
   try{pair.voice.disconnect();}catch(_){}
   try{pair.gain.disconnect();}catch(_){}
  }
  function stopAll(){for(const pair of active)retire(pair,true);reset();}
  function play(ctx,output,kind,level=1){
   if(!ctx||!output||ctx.state!=='running'||!owns(kind))return false;
   if(!Number.isFinite(level)||level<=0)return true;
   let voice=null,gain=null,pair=null;
   try{
    if(owner!==ctx){stopAll();owner=ctx;buffers=new Map();}
    if(active.size>=MAX_VOICES)return true; // suppress overflow, including the legacy fallback.
    const variant=(steps.has(kind)?strideVariant++:cueVariant++)%3,key=kind+':'+variant;
    let buffer=buffers.get(key);
    if(!buffer){
     const samples=makeSamples(kind,variant),generated=ctx.createBuffer(1,samples.length,RENDER_RATE);
     if(generated.copyToChannel)generated.copyToChannel(samples,0);
     else generated.getChannelData(0).set(samples);
     buffer=generated;
     if(buffers.size>=MAX_CACHE)buffers.delete(buffers.keys().next().value);
    }else buffers.delete(key);
    buffers.set(key,buffer);
    voice=ctx.createBufferSource();gain=ctx.createGain();
    voice.buffer=buffer;gain.gain.value=(volumes[kind]||levelFor(kind))*clamp(level,0,1);
    voice.connect(gain);gain.connect(output);
    pair={voice,gain};active.add(pair);
    voice.onended=()=>retire(pair);
    voice.start();
    return true;
   }catch(_){
    if(pair)retire(pair,true);
    else {
     if(voice)try{voice.onended=null;voice.disconnect();}catch(_){}
     if(gain)try{gain.disconnect();}catch(_){}
    }
    return false;
   }
  }
  return Object.freeze({step,play,reset,stopAll,supports:owns});
 }
 return Object.freeze({create,makeSamples,kinds,supports:owns,MAX_VOICES,MAX_CACHE});
});
