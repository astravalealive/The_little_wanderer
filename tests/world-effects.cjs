'use strict';
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const api=require('../world-effects.js');
const sampleDigest=arr=>crypto.createHash('sha256').update(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)).digest('hex');
const rms=arr=>Math.sqrt(arr.reduce((a,b)=>a+b*b,0)/arr.length);
const summaries=[];
assert.equal(api.kinds.length,43);
assert.equal(api.makeSamples('__proto__',0),null);
assert.equal(api.makeSamples('snow',0,0),null);
for(const name of api.kinds){
 let unique=new Set(),min=Infinity,max=0,loRms=Infinity,hiRms=0;
 for(let variant=0;variant<3;variant++){
  let a=api.makeSamples(name,variant), b=api.makeSamples(name,variant);
  assert.equal(sampleDigest(a),sampleDigest(b),name+' must be deterministic');
  unique.add(sampleDigest(a));
  assert.ok(a.length/22050>=.08&&a.length/22050<=1,name+' bounded duration');
  assert.ok(a.every(Number.isFinite),name+' finite PCM');
  const peak=a.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
  const energy=rms(a);
  min=Math.min(peak,min);max=Math.max(peak,max);loRms=Math.min(loRms,energy);hiRms=Math.max(hiRms,energy);
  assert.ok(peak>.007&&peak<=.821,name+' audible nonclipping peak '+peak);
  assert.ok(Math.abs(a[0])<1e-6&&Math.abs(a[a.length-1])<1e-4,name+' silent endpoints');
  // Edges attenuate: last ten samples should contain substantially less energy than entire cue.
  assert.ok(rms(a.subarray(a.length-10))<energy*.1,name+' tail tapered');
 }
 assert.equal(unique.size,3,name+' has 3 audible variants');
 summaries.push({name,ms:Math.round(api.makeSamples(name,0).length/22.05),peak:[min.toFixed(3),max.toFixed(3)].join('–'),rms:[loRms.toFixed(3),hiRms.toFixed(3)].join('–')});
}
const signatures=new Set(api.kinds.map(k=>sampleDigest(api.makeSamples(k,0))));
assert.equal(signatures.size,api.kinds.length,'no identical signatures across kind');
function context(){
 const state={made:0,sources:[],gains:[]};
 const base=()=>({connected:0,disconnected:0,connect(){this.connected++},disconnect(){this.disconnected++}});
 return Object.assign(state,{
  state:'running',
  createBuffer(ch,len,rate){
   this.made++;const data=new Float32Array(len);return {length:len,sampleRate:rate,copyToChannel(a){data.set(a)},getChannelData(){return data}};
  },
  createBufferSource(){const a=Object.assign(base(),{
   started:false,stopped:false,start(){this.started=true},stop(){this.stopped=true},finish(){const f=this.onended;if(f)f()}});
   this.sources.push(a);return a;
  },
  createGain(){const a=Object.assign(base(),{gain:{value:0}});this.gains.push(a);return a;}
 });
}
const output={},a=api.create(),ctx=context();
assert.equal(a.supports('portal'),true);
assert.equal(a.supports('bogus'),false);
assert.equal(a.play(ctx,output,'bogus'),false);
for(let i=0;i<20;i++)assert.equal(a.play(ctx,output,'mine'),true);
assert.equal(ctx.sources.length,api.MAX_VOICES,'shared max voice cap incl actions and footsteps');
assert.ok(ctx.sources.every(s=>s.started&&s.buffer.length/s.buffer.sampleRate<=1));
ctx.sources[0].finish();assert.equal(ctx.sources[0].disconnected,1);assert.equal(ctx.gains[0].disconnected,1);
assert.equal(a.play(ctx,output,'portal',.5),true);
assert.equal(ctx.sources.length,api.MAX_VOICES+1);
assert.ok(Math.abs(ctx.gains.at(-1).gain.value-.14)<1e-6);
for(const source of ctx.sources)source.finish();
assert.ok(ctx.sources.every(s=>s.disconnected===1));
const cacheCtx=context(),cached=api.create();
for(let i=0;i<12;i++){cached.play(cacheCtx,output,'chop');cacheCtx.sources.at(-1).finish();}
assert.equal(cacheCtx.made,3,'reuses three variants');
for(const k of api.kinds)for(let i=0;i<3;i++){cached.play(cacheCtx,output,k);cacheCtx.sources.at(-1).finish();}
const before=cacheCtx.made;
for(let i=0;i<3;i++){cached.play(cacheCtx,output,'chop');cacheCtx.sources.at(-1).finish();}
assert.ok(cacheCtx.made>before,'bounded cache evicts long-unused buffers');
cached.play(cacheCtx,output,'portal');let old=cacheCtx.sources.at(-1);cached.stopAll();
assert.equal(old.stopped,true);assert.equal(old.disconnected,1);
assert.equal(cached.play(cacheCtx,output,'portal'),true);
const fresh=context();cached.play(fresh,output,'grass');assert.ok(cacheCtx.sources.at(-1).stopped,'context replacement retires old nodes');
fresh.state='suspended';assert.equal(cached.play(fresh,output,'grass'),false);
const step=api.create();assert.equal(step.step(0,0,16,true,'haigen'),false);
for(let i=1;i<18;i++)assert.equal(step.step(i,0,16,true,'haigen'),false);
assert.equal(step.step(18,0,16,true,'haigen'),true);
assert.equal(step.step(200,0,16,true,'haigen'),false,'teleport no footfall');
assert.equal(step.step(201,0,16,true,'inca'),false,'character switch starts fresh');
assert.equal(step.step(221,0,16,true,'inca'),true);
assert.equal(step.step(250,0,180,true,'inca'),false,'long frame resets');
assert.equal(step.step(250,0,16,false,'inca'),false,'muted no step');
console.log(JSON.stringify(summaries,null,2));
console.log('PASS all '+api.kinds.length+' cues x3 finite, deterministic and quiet endpoints; unique variants, max voices, cache, attenuation, context/mute lifecycle and contact distance.');
// Footsteps are light Foley textures, never a sequence of pitched drums.
const stepKinds=['grass','trail','plank','sand','shallow','stone','snow','mud','leaf'];
function periodicity(a){
 let strongest=0;
 for(let lag=24;lag<224;lag++){let dot=0,x=0,y=0;for(let i=lag;i<a.length;i++){dot+=a[i]*a[i-lag];x+=a[i]*a[i];y+=a[i-lag]*a[i-lag]}strongest=Math.max(strongest,Math.abs(dot)/Math.sqrt(x*y||1));}
 return strongest;
}
const stepsCtx=context(),stepFx=api.create();
for(const kind of stepKinds){for(let v=0;v<3;v++)assert.ok(periodicity(api.makeSamples(kind,v))<.19,kind+' non-tonal Foley');
 assert.ok(stepFx.play(stepsCtx,output,kind));assert.ok(stepsCtx.gains.at(-1).gain.value<=.19,kind+' softly mixed');stepsCtx.sources.at(-1).finish();}
console.log('PASS all nine footsteps avoid a stable drum-like tone, with quiet gain and distinct textures.');
