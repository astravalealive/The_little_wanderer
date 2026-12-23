/* Haigen's World: original Nordic-inspired score. Web Audio synthesis; no downloads, assets or timers.
 * The host owns the context, consent, master mute, and calling cadence.
 * Music uses the same master without intercepting ambient or action voices. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenWorldMusic=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const freezeProfile=p=>Object.freeze({...p,scale:Object.freeze(p.scale),motif:Object.freeze(p.motif),arp:Object.freeze(p.arp)});
 // Scale degrees rather than equally transposed beeps. 0 denotes the tonic; null is deliberate silence.
 const PROFILES=Object.freeze(Object.fromEntries(Object.entries({
  woodland:{root:50,seconds:.71,scale:[0,2,3,5,7,9,10],motif:[0,null,2,4,null,6,null,4,3,null,2,null,1,2,null,null],arp:[0,4,2,5,4,2,0,3],color:'wood',drum:false},
  downs:{root:53,seconds:.65,scale:[0,2,4,5,7,9,10],motif:[2,null,4,null,6,5,null,4,2,null,3,4,null,2,1,null],arp:[0,4,6,4,2,4,2,1],color:'reed',drum:true},
  desert:{root:50,seconds:.80,scale:[0,1,3,5,7,8,10],motif:[0,null,1,null,3,null,4,5,null,4,null,3,1,null,null,null],arp:[0,4,1,3,4,1,0,3],color:'reed',drum:true},
  coast:{root:55,seconds:.68,scale:[0,2,4,5,7,9,10],motif:[0,1,null,4,5,null,4,null,2,null,1,2,null,4,2,null],arp:[0,4,2,4,6,4,2,1],color:'wood',drum:true},
  wasteland:{root:43,seconds:.87,scale:[0,1,3,5,6,8,10],motif:[0,null,null,1,null,4,null,null,3,null,1,null,4,null,0,null],arp:[0,4,1,4,0,3,1,0],color:'low',drum:true},
  snow:{root:48,seconds:.88,scale:[0,2,3,5,7,8,10],motif:[0,null,null,4,null,7,null,6,4,null,3,null,2,null,null,null],arp:[0,4,7,4,2,4,3,1],color:'air',drum:false},
  fen:{root:45,seconds:.80,scale:[0,2,3,5,7,8,10],motif:[0,null,2,null,3,null,5,4,null,3,null,2,1,null,0,null],arp:[0,4,3,5,2,4,1,0],color:'low',drum:false},
  camp:{root:50,seconds:.75,scale:[0,2,3,5,7,9,10],motif:[0,null,2,null,4,5,null,4,2,null,3,null,2,1,null,null],arp:[0,4,2,5,4,2,3,1],color:'wood',drum:false},
  vale:{root:57,seconds:.78,scale:[0,2,3,5,7,9,10],motif:[4,null,7,null,9,7,null,6,4,null,2,null,4,3,null,null],arp:[0,4,7,2,6,4,2,4],color:'air',drum:false},
  alfheim:{root:55,seconds:.73,scale:[0,2,4,6,7,9,11],motif:[0,3,null,4,7,null,6,null,4,5,null,3,2,null,4,null],arp:[0,4,3,7,6,4,2,3],color:'air',drum:false},
  ember:{root:43,seconds:.76,scale:[0,2,3,5,7,8,10],motif:[0,null,2,null,4,null,3,null,0,null,4,3,null,2,0,null],arp:[0,4,2,4,0,4,3,2],color:'low',drum:true},
  hel:{root:41,seconds:.91,scale:[0,1,3,5,6,8,10],motif:[0,null,null,1,null,4,null,null,0,null,3,null,1,null,null,null],arp:[0,4,1,3,4,3,1,0],color:'low',drum:false}
 }).map(([k,p])=>[k,freezeProfile(p)])));
 const ALIASES=Object.freeze({mothlight:'vale',mothlightVale:'vale',dune:'desert',tundra:'snow',swamp:'fen',ashen:'wasteland',forge:'ember',niflheim:'snow',helheim:'hel'});
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 function profileFor(region){const k=own(PROFILES,region)?region:own(ALIASES,region)?ALIASES[region]:'woodland';return {key:k,p:PROFILES[k]};}
 function semitone(scale,degree){const n=Math.floor(degree/scale.length);return scale[((degree%scale.length)+scale.length)%scale.length]+12*n;}
 function hz(midi){return 440*Math.pow(2,(midi-69)/12);}
 // Four-phrase arc: expose a theme, climb in modal steps, answer, and cadence. No game RNG reads.
 function beatEvents(region,night,beat){
  const {key,p}=profileFor(region);night=!!night;
  beat=Math.max(0,Math.floor(Number(beat)||0));
  const phrase=Math.floor(beat/16)%4,step=beat%16,seconds=p.seconds*(night?1.24:1),notes=[];
  function note(timbre,degree,octaves,beats,volume,delay=0){
   const midi=p.root+semitone(p.scale,degree)+12*octaves;
   notes.push({timbre,frequency:hz(midi),duration:beats*seconds,volume,delay:delay*seconds});
  }
  // Open fifth bourdon, a warm low foundation rather than a synthetic metronome.
  if(beat%8===0){
   const bass=(phrase===1&&step===8)?3:(phrase===2&&step===0?2:0);
   note('drone',bass,-1,7.7,night?.032:.038);
   note('drone',bass+4,-1,7.6,night?.020:.025,.12);
  }
  // The plucked accompaniment changes with the phrase, never floods the scene at night.
  if(night?beat%4===0:beat%2===0){
   const pattern=p.arp[Math.floor(step/2)%p.arp.length];
   const degree=phrase===1&&step>5?pattern+2:phrase===2&&step<10?pattern+1:pattern;
   note('pluck',degree,0,night?1.75:1.36,night?.022:.030,.16);
  }
  const degree=p.motif[step];
  if(degree!==null&&(!night||step%2===0)){
   let d=degree;
   if(phrase===1&&step<11)d+=2;
   else if(phrase===2&&step>=4&&step<12)d=Math.max(0,d-2);
   else if(phrase===3&&step>=10)d=step===14?0:Math.max(0,d-1);
   const leadStyle=p.color==='air'?'air':p.color==='low'?'reed':p.color;
   note(leadStyle==='wood'?'lead':leadStyle,d,night?0:1,night?2.2:1.5,night?.025:.036,.06);
  }
  if(!night&&p.drum&&beat%8===0)notes.push({timbre:'drum',frequency:hz(p.root-25),duration:.30,volume:.023,delay:seconds*.06});
  return {region:key,seconds,notes};
 }
 // Each voice has a bounded amplitude budget; mixed oscillator weights sum to one.
 const VOICES=Object.freeze({
  drone:{wave:'sine',mix:[['sine',1,.83],['triangle',2,.17]],attack:.35,release:.38,sustain:.68},
  pluck:{wave:'triangle',mix:[['triangle',1,.78],['sine',3,.22]],attack:.014,release:.35,sustain:.24},
  lead:{wave:'triangle',mix:[['triangle',1,.78],['sine',2,.22]],attack:.08,release:.28,sustain:.74},
  reed:{wave:'triangle',mix:[['triangle',1,.85],['sine',3,.15]],attack:.11,release:.32,sustain:.63},
  air:{wave:'sine',mix:[['sine',1,.90],['triangle',2,.10]],attack:.13,release:.39,sustain:.72},
  drum:{wave:'sine',mix:[['sine',1,1]],attack:.008,release:.18,sustain:.18}
 });
 const MAX_VOICES=14,LOOKAHEAD=1.93,MAX_BEATS_PER_PULSE=6,MIN_LEAD=.075;
 function create(){
  let owner=null,output=null,key='',next=0,beat=0,last=-Infinity;
  let voices=new Set();
  function endVoice(voice){
   voices.delete(voice);
   for(const n of [...voice.oscs,...voice.gains,voice.gain])try{n.disconnect()}catch(_){}
  }
  function reset(){
   // Never stop or suspend the host context. Only the score's own nodes are cleared.
   const now=owner?.currentTime||0;
   for(const voice of voices){
    try{
     voice.gain.gain.cancelScheduledValues(now);
     voice.gain.gain.setTargetAtTime(.0001,now,.025);
     for(const n of voice.oscs)try{n.stop(now+.11)}catch(_){}
    }catch(_){endVoice(voice)}
   }
   key='';next=0;beat=0;last=-Infinity;
  }
  function play(ctx,out,event,at){
   if(voices.size>=MAX_VOICES)return false;
   let voice={oscs:[],gains:[],gain:null};
   try{
    const mood=VOICES[event.timbre],gain=ctx.createGain();voice.gain=gain;
    const dur=Math.max(.12,event.duration),attack=Math.min(mood.attack,dur*.23),release=Math.min(mood.release,dur*.38),end=at+dur;
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(event.volume,at+attack);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002,event.volume*mood.sustain),end-release);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    gain.connect(out);
    for(const [wave,mult,weight] of mood.mix){
     const osc=ctx.createOscillator(),weightGain=ctx.createGain();
     voice.oscs.push(osc);voice.gains.push(weightGain);
     osc.type=wave;osc.frequency.setValueAtTime(event.frequency*mult,at);
     if(event.timbre==='drum')osc.frequency.exponentialRampToValueAtTime(Math.max(25,event.frequency*.60),at+dur*.7);
     weightGain.gain.value=weight;osc.connect(weightGain);weightGain.connect(gain);
    }
    let ending=voice.oscs.length;
    for(const osc of voice.oscs)osc.onended=()=>{if(--ending===0)endVoice(voice)};
    voices.add(voice);
    for(const osc of voice.oscs){osc.start(at);osc.stop(end+.015);}
    return true;
   }catch(_){for(const osc of voice.oscs)try{osc.onended=null;osc.stop()}catch(_){}endVoice(voice);return false;}
  }
  function pulse(ctx,out,{region='woodland',night=false,enabled=true}={}){
   if(!enabled||!ctx||!out||ctx.state!=='running'){if(key)reset();return 0;}
   const now=ctx.currentTime;
   if(!Number.isFinite(now))return 0;
   if(owner!==ctx||output!==out){reset();for(const voice of voices)endVoice(voice);owner=ctx;output=out;}
   const p=profileFor(region),wanted=p.key+(night?'|night':'|day');
   if(key!==wanted){reset();key=wanted;next=now+MIN_LEAD;}
   // Do not replay missed notes on a hidden tab, under load, or after a long sleep.
   if(now<last||now-last>4||next<now-.25)next=now+MIN_LEAD;
   last=now;
   let scheduled=0,steps=0;
   while(next<=now+LOOKAHEAD&&steps++<MAX_BEATS_PER_PULSE){
    const item=beatEvents(p.key,night,beat++),start=Math.max(next,now+.018);
    for(const event of item.notes)if(play(ctx,out,event,start+event.delay))scheduled++;
    next+=item.seconds;
   }
   return scheduled;
  }
  return Object.freeze({pulse,reset});
 }
 return Object.freeze({create,beatEvents,profileFor,MAX_VOICES});
});
