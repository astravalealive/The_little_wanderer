// Rendering only. The game still owns position, input, camera, collision and saves.
import { WebGLRenderer, Scene, Group, OrthographicCamera, HemisphereLight, DirectionalLight,
  AnimationMixer, Vector3, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const angles={down:0,right:Math.PI/2,up:Math.PI,left:-Math.PI/2};
export async function loadHaigenActor(url){
 const canvas=document.createElement('canvas'),width=256;
 const g=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!g)throw Error('Local WebGL 2 is not available');
 const renderer=new WebGLRenderer({canvas,context:g,alpha:true,antialias:true,premultipliedAlpha:true});
 renderer.setClearColor(0,0);renderer.setPixelRatio(1);renderer.setSize(width,width,false);
 renderer.outputColorSpace=SRGBColorSpace;
 const {scene:model,animations}=await new GLTFLoader().loadAsync(url).catch(error=>{renderer.dispose();throw error;});
 const mesh=[];
 model.traverse(o=>{if(o.isSkinnedMesh){mesh.push(o);o.frustumCulled=false;}});
 const n=mesh.reduce((s,m)=>s+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0);
 if(!mesh.length||!animations.some(a=>a.name==='Walk')||!animations.some(a=>a.name==='Idle')||n>42000)throw Error('Haigen mesh does not meet the actor contract');
 const scene=new Scene(),turn=new Group();turn.add(model);scene.add(turn);
 const camera=new OrthographicCamera(-1.25,1.25,1.25,-1.25,.1,15);
 camera.position.set(0,2.85,5.3);camera.lookAt(0,1.028,0);camera.updateMatrixWorld();
 const anchor=new Vector3(0,.012,0).project(camera);
 scene.add(new HemisphereLight(0xffe7c3,0x9c7960,2.1));
 const sun=new DirectionalLight(0xffe4b6,2.45);sun.position.set(-2.4,4,3.1);scene.add(sun);
 const rim=new DirectionalLight(0xa4d2d6,.88);rim.position.set(1.7,3,-2);scene.add(rim);
 const mix=new AnimationMixer(model),idle=mix.clipAction(animations.find(a=>a.name==='Idle')),walk=mix.clipAction(animations.find(a=>a.name==='Walk'));
 idle.setEffectiveWeight(1).play();walk.setEffectiveWeight(0).play();walk.paused=true;
 let lost=false,last=NaN,yaw=0,blend=0,renders=0,lastX=NaN,lastY=NaN;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;last=NaN;});
 const bone=model.getObjectByName('ShinL')||model.getObjectByName('Shin.L')||mesh[0].skeleton.bones.find(o=>o.name.startsWith('Shin'))||null;
 const record={triangles:n,skinParts:mesh.length,bones:mesh[0].skeleton.bones.length,anchorX:(anchor.x+1)/2,anchorY:(1-anchor.y)/2};
 return {
  canvas,
  anchorX:record.anchorX, anchorY:record.anchorY,
  render(dir,moving,now,reduce,night,x,y){
   if(lost||g.isContextLost())return null;
   const target=angles[dir]??0,gap=now-last,dt=Math.min(.05,Math.max(0,Number.isFinite(gap)?gap*.001:0));
   const moved=Math.hypot(x-lastX,y-lastY);
   // A long render frame isn't a teleport. Continue the turn and use
   // the distance actually travelled even when rendering is slow.
   if(!Number.isFinite(last)||moved>75){yaw=target;blend=Number(moving);}
   else{
    const delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
    yaw=reduce?target:yaw+delta*(1-Math.exp(-dt*16));
    blend+=((moving?1:0)-blend)*(1-Math.exp(-dt*14));
   }
   if(moving&&moved<65)walk.time=(walk.time+moved/63*walk.getClip().duration)%walk.getClip().duration;
   last=now;lastX=x;lastY=y;turn.rotation.y=yaw;
   idle.setEffectiveWeight(1-blend);walk.setEffectiveWeight(blend);
   if(reduce&&!moving)idle.time=0;
   sun.intensity=2.45-(night||0)*1.1;
   mix.update(reduce&&!moving?0:dt);
   renderer.render(scene,camera);renders++;
   return { ...record,dir,yaw,blend,renders,walkTime:walk.time,shin:bone?.quaternion.toArray() };
  }
 };
}
