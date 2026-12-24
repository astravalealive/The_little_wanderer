(function(root){
 'use strict';
 const make=src=>({src,image:null});
 const architecture=make('./assets/saltwick-buildings.webp?v=sha-0ac06390d125');
 const fisherhouseArt=make('./assets/saltwick-wide-fisher.webp?v=sha-94f2e25ff39e');
 const wrighthouseArt=make('./assets/saltwick-wide-wright.webp?v=sha-a229ecb259ac');
 const bakerhouseArt=make('./assets/saltwick-wide-baker.webp?v=sha-c007b6151201');
 const farmerhouseArt=make('./assets/saltwick-wide-farm.webp?v=sha-6db57782cf2e');
 const sharedBarnArt=make('./assets/saltwick-wide-barn.webp?v=sha-284ea0ff9f34');
 const brianhouseArt=make('./assets/brian-timber-lodge.webp?v=sha-501da2d4e8ae');
 const grandhouseArt=make('./assets/grandparents/cottage-home.webp?v=101');
 const shepherdhouseArt=make('./assets/saltwick-wide-shepherd.webp?v=sha-10370832bd73');
 const loomhouseArt=make('./assets/saltwick-wide-loom.webp?v=sha-1bde014031e2');
 const officeArt=make('./assets/saltwick-harbour-office.webp?v=sha-086b92849bbd');
 const stockhouseArt=make('./assets/saltwick-wide-stock.webp?v=sha-6f40bd8533df');
 const residents=make('./assets/saltwick-residents.webp?v=sha-06a0fbb32625');
 const services=make('./assets/saltwick-services.webp?v=sha-a30b64fa3062');
 const livestock=make('./assets/saltwick-stock.webp?v=sha-4bd074b640ae');
 function ready(ref,w,h){
  if(!ref.image){
   if(typeof Image!=='function')return false;
   ref.image=new Image();ref.image.src=ref.src;
  }
  const a=ref.image;
  return a.complete&&a.naturalWidth===w&&a.naturalHeight===h;
 }
 function warmLodge(){
  ready(brianhouseArt,588,292);
  brianhouseArt.image?.decode?.().catch(()=>{ /* normal draw retries once the resource is ready */ });
 }
 const peopleOrder=['asa','runa','torsten','liv'];
 const animalOrder=['cattle','sheep','goats'];
 const kits={boathouse:0,fisher:1,bakery:2,inn:3,barn:4,cottage:5,house:5,
  netmaker:1,chandlery:5,harbourmaster:3};
 const civic={market:0,well:1,netmaker:2,chandlery:2,harbourmaster:3};
 const sizes={market:154,well:96,boathouse:172,fisher:144,bakery:157,inn:181,barn:163,cottage:137,house:137,
  netmaker:153,chandlery:150,harbourmaster:162};
 // Ground contacts stay fixed. Adult silhouettes are 122–136 world pixels tall;
 // the boy’s entire square frame is 120 pixels, including its transparent padding.
 const adultHeights=[128,131,142,127];
 const dims={cattle:[108,76],sheep:[59,47],goats:[61,51]};
 const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
 function blit(g,image,cols,cellW,cellH,col,row,x,y,w,h,flip=false){
  g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
  g.drawImage(image,col*cellW,row*cellH,cellW,cellH,-Math.round(w/2),-h,w,h);g.restore();
 }
 // Anchor to the door sill, not the centre of the padded source image.
 const stockhouse=Object.freeze({id:280011,x:1090,y:7382,w:553,h:298,ax:275,ay:294,doorHalf:35,doorHeight:128,wallLeft:245,wallRight:246,depth:76});
 const fisherhouse=Object.freeze({id:280012,x:1500,y:6965,w:567,h:282,ax:287,ay:279,doorHalf:35,doorHeight:127,wallLeft:251,wallRight:247,depth:76});
 const wrighthouse=Object.freeze({id:280004,x:1980,y:8190,w:565,h:280,ax:356,ay:271,doorHalf:33,doorHeight:124,wallLeft:331,wallRight:184,depth:74});
 const bakerhouse=Object.freeze({id:280013,x:2340,y:7040,w:566,h:305,ax:284,ay:298,doorHalf:34,doorHeight:129,wallLeft:250,wallRight:246,depth:78});
 const farmerhouse=Object.freeze({id:24000,...root.HaigenSaltwickLife.hamlet.homes[24000],w:485,h:238,ax:244,ay:229,doorHalf:31,doorHeight:116,wallLeft:210,wallRight:207,depth:68});
 const sharedBarn=Object.freeze({id:24006,...root.HaigenSaltwickLife.hamlet.homes[24006],w:465,h:222,ax:228,ay:216,doorHalf:54,doorHeight:112,wallLeft:205,wallRight:211,depth:72});
 const shepherdhouse=Object.freeze({id:24003,...root.HaigenSaltwickLife.hamlet.homes[24003],w:483,h:226,ax:241,ay:220,doorHalf:31,doorHeight:123,wallLeft:216,wallRight:216,depth:68});
 const loomhouse=Object.freeze({id:24005,...root.HaigenSaltwickLife.hamlet.homes[24005],w:461,h:214,ax:232,ay:203,doorHalf:47,doorHeight:114,wallLeft:205,wallRight:201,depth:70});
 // Office coordinates follow the permanent Saltwick ID, not the art centre.
 const office=Object.freeze({id:280007,x:2466,y:7774,w:318,h:218,ax:180,ay:213,doorHalf:32,doorHeight:108,wallLeft:165,wallRight:122,depth:79});
 const grandhouse=Object.freeze({id:280019,w:680,h:345,ax:340,ay:340,doorHalf:43,doorHeight:124,wallLeft:307,wallRight:307,depth:84});
 const brianhouse=Object.freeze({id:280020,w:588,h:292,ax:291,ay:285,doorHalf:45,doorHeight:123,wallLeft:252,wallRight:265,depth:72});
 // All remaining built-in hamlet/coastal civic facades share a real
 // door-sill profile. The widths reference an adult's 128–142u sprite,
 // not the padded atlas square; retain historical manually moved sites.
 const civicLayout=Object.freeze(Object.fromEntries([
  [24001,760,5305,500,250,60,34,94],
  [24002,336,5714,490,164,72,33,109],
  [24004,998,6152,290,145,56,36,130],
  [24007,1300,6240,170,109,42,29,100],
  [280001,1401,7258,420,169,70,34,110],
  [280002,2780,7180,500,250,65,34,94],
  [280003,2420,7340,390,195,68,30,116],
  [280005,1940,7660,290,145,56,36,130],
  [280006,2160,7460,390,195,66,30,116],
  [280008,2010,7870,170,109,42,29,100],
  [280009,1814,8034,430,240,76,54,128],
  [280010,915,7650,480,257,78,49,107]
 ].map(([id,x,y,w,ax,depth,doorHalf,doorHeight])=>[id,Object.freeze({id,x,y,w,h:w,ax,ay:Math.round(w*220/224),wallLeft:ax-5,wallRight:w-ax-5,depth,doorHalf,doorHeight})])));
 const civicTop=Object.freeze({24001:104,24002:74,24004:24,24007:48,280001:41,280002:104,280003:41,280005:24,280006:41,280008:48,280009:64,280010:112});
 const townSpec=o=>{
  const p=civicLayout[o?.id];return p&&o.x===p.x&&o.y===p.y?p:null;
 };
 const townVisibleHeight=o=>{const g=townSpec(o);return g?Math.ceil(g.w*(220-(civicTop[o.id]||0))/224):0;};
 const townHit=(o,x,y)=>{
  const g=townSpec(o);return !!g&&x>=o.x-g.ax&&x<=o.x+g.w-g.ax&&y>=o.y-townVisibleHeight(o)&&y<=o.y+14;
 };
 const townWall=(o,x,y)=>{
  const g=townSpec(o);return !!g&&x>o.x-g.wallLeft&&x<o.x+g.wallRight&&y>o.y-g.depth&&y<o.y+2;
 };
 const homeSpec=o=>o?.id===brianhouse.id?brianhouse:o?.id===grandhouse.id?grandhouse:o?.id===office.id?office:o?.id===loomhouse.id?loomhouse:o?.id===sharedBarn.id?sharedBarn:o?.id===shepherdhouse.id?shepherdhouse:o?.id===farmerhouse.id?farmerhouse:o?.id===stockhouse.id?stockhouse:o?.id===fisherhouse.id?fisherhouse:o?.id===wrighthouse.id?wrighthouse:o?.id===bakerhouse.id?bakerhouse:null;
 const isStockhouse=o=>o?.id===stockhouse.id;
 const homeDoorHit=(o,x,y)=>{
  const g=homeSpec(o);return !!g&&Math.abs(x-o.x)<=g.doorHalf&&y>=o.y-g.doorHeight&&y<=o.y+14;
 };
 const homeWall=(o,x,y)=>{
  const g=homeSpec(o);return !!g&&x>o.x-(g.wallLeft??g.wallHalf)&&x<o.x+(g.wallRight??g.wallHalf)&&y>o.y-g.depth&&y<o.y+2;
 };
 function groundContact(g,x,y,w,shoulders=.83){
  // Inside edge of the contact shadow is behind the sill. No detached ellipse.
  g.save();g.translate(Math.round(x),Math.round(y));
  for(let j=0;j<7;j++)r(g,-w*(shoulders/2-j*.025),-5+j*1.5,w*(shoulders-j*.05),1.8,'#322a1f'+(j<4?'42':'20'));
  g.restore();
 }
 function homeApron(g,o){
  const x=o.x,y=o.y;
  g.save();g.translate(x,y);g.globalAlpha=.68;
  for(let i=0;i<6;i++){
   const offset=i*4;const a=49-i*3;
   r(g,-a,1+offset,a*2,5,i%2?'#a4865b':'#af9060');
   for(let j=0;j<9;j++){
    const px=((j*19+i*7)%(a*2-5))-a;
    r(g,px,3+offset,4+j%4,2,i%3?'#d2ad74':'#7f6747');
   }
  }
  g.restore();
 }
 function officeApron(g,o){
  // East is the existing through-road. Keep the landing and runoff snug to the sill.
  g.save();g.translate(Math.round(o.x),Math.round(o.y));
  oval(g,-11,17,58,18,'#66513932');
  for(let j=0;j<6;j++){
   const l=-40-j*2, right=38+j*2;
   r(g,l,1+j*5,right-l,5,j%2?'#907658':'#a3865f');
   r(g,l+2,1+j*5,right-l-5,1.5,'#c0a478');
   for(let k=0;k<8;k++)r(g,l+3+((k*17+j*19)%(right-l-12)),3+j*5,4+k%4,1,j%2?'#655643':'#857058');
  }
  for(let j=0;j<8;j++){
   const u=-58+j*14,v=32+Math.abs(j-4)*1.25;
   oval(g,u,v,5+j%2,2.2,'#776553a0');
   r(g,u-3,v-1,4,1,'#b39b76');
  }
  g.restore();
 }
 function paintStockhouse(g,o,cover){
  const spec=homeSpec(o);
  if(!spec)return false;
  if(spec===brianhouse){
   if(!ready(brianhouseArt,spec.w,spec.h))return false;
   homeApron(g,o);groundContact(g,o.x,o.y,spec.w,.86);
   g.save();g.imageSmoothingEnabled=false;
   // Keep the open doorway dark even where the source has translucent shadow.
   g.fillStyle='#160f0b';g.beginPath();g.moveTo(o.x-37,o.y-13);g.lineTo(o.x-37,o.y-115);
   g.quadraticCurveTo(o.x,o.y-132,o.x+37,o.y-115);g.lineTo(o.x+37,o.y-13);g.closePath();g.fill();
   g.drawImage(brianhouseArt.image,Math.round(o.x-spec.ax),Math.round(o.y-spec.ay));
   cover?.(brianhouseArt.image,Math.round(o.x-spec.ax),Math.round(o.y-spec.ay),spec.w,spec.h,g.globalAlpha);
   g.restore();return true;
  }
  if(spec===grandhouse){
   if(!ready(grandhouseArt,spec.w,spec.h))return false;
   homeApron(g,o);groundContact(g,o.x,o.y,spec.w,.85);
   g.save();g.imageSmoothingEnabled=false;
   g.drawImage(grandhouseArt.image,Math.round(o.x-spec.ax),Math.round(o.y-spec.ay),spec.w,spec.h);
   cover?.(grandhouseArt.image,Math.round(o.x-spec.ax),Math.round(o.y-spec.ay),spec.w,spec.h,g.globalAlpha);
   g.restore();return true;
  }
  const asset=spec===office?officeArt:spec===loomhouse?loomhouseArt:spec===sharedBarn?sharedBarnArt:spec===shepherdhouse?shepherdhouseArt:
    spec===farmerhouse?farmerhouseArt:spec===fisherhouse?fisherhouseArt:spec===wrighthouse?wrighthouseArt:
    spec===bakerhouse?bakerhouseArt:stockhouseArt;
  if(!ready(asset,spec.w,spec.h))return false;
  const {w,ax,ay}=spec;
  if(spec===office)officeApron(g,o);else homeApron(g,o);
  groundContact(g,o.x+w*.5-ax,o.y,w,.85);
  g.save();g.imageSmoothingEnabled=false;
  g.drawImage(asset.image,Math.round(o.x-ax),Math.round(o.y-ay));
  cover?.(asset.image,Math.round(o.x-ax),Math.round(o.y-ay),spec.w,spec.h,g.globalAlpha);
  g.restore();
  return true;
 }
 const homeFixtures=Object.freeze([[.11,.31,.27,.65],[.71,.32,.89,.64],[.43,.40,.57,.54],
  [.15,.67,.31,.82],[.69,.70,.85,.83],[.14,.22,.33,.35],[.68,.21,.86,.35]]);
 const barnFixtures=[[.10,.27,.34,.64],[.67,.26,.89,.63],[.12,.69,.29,.81],[.72,.70,.89,.83]];
 // These same normalized rectangles drive furniture drawing and foot collision.
 const officeFixtures=Object.freeze({
  table:[.298,.397,.698,.604], chest:[.113,.344,.217,.493], bench:[.789,.408,.894,.619]
 });
 const officeFootprints=Object.values(officeFixtures);
 function homeRoomClear(x,y,id){
  return x>=.09&&x<=.91&&y>=.31&&y<=.96&&(y<=.88||Math.abs(x-.5)<=.075)&&
   !(id===office.id?officeFootprints:id===24006?barnFixtures:homeFixtures).some(([l,t,r,b])=>x>l-.012&&x<r+.012&&y>t-.009&&y<b+.009);
 }
 let homeShell=null,homeShellKind=null;
 function paintHomeShell(canvas,kind,night){
  const g=canvas.getContext('2d'),x=0,y=0,s=canvas.width;
  const isFisher=kind==='fisher',isGrand=kind==='grand',isWright=kind==='wright',isBaker=kind==='baker',isFarmer=kind==='farmer',isShepherd=kind==='shepherd',isWeaver=kind==='loom';
  const q=(a,b,w,h,c)=>r(g,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)),c);
  // Architectural finishes describe the household. Keep the furniture and
  // walkable plan in the same places, including the player’s door and hearth.
  const styles={
   office:{wall:['#443d34','#7a7160','#605c4f'],floor:['#535746','#666757','#777864'],light:'#d7bf88'},
   fish:{wall:['#494e49','#65716c','#586159'],floor:['#625f4e','#77715b','#8a8068'],light:'#bec8ae'},
   wright:{wall:['#503931','#784e3b','#694636'],floor:['#493729','#684832','#79553e'],light:'#e1bb83'},
   baker:{wall:['#665342','#9b8265','#876d58'],floor:['#605343','#84715b','#927963'],light:'#ecbb86'},
   brian:{wall:['#392d27','#5a473d','#57483e'],floor:['#514735','#61513c','#79664d'],light:'#d9ad78'},
   stock:{wall:['#463c32','#7a6d55','#645642'],floor:['#5b523b','#746349','#887454'],light:'#dbbd83'},
   farm:{wall:['#5e4631','#8e7152','#796047'],floor:['#62503a','#7a5d42','#8d704b'],light:'#e0ac73'},
   barn:{wall:['#493930','#80644a','#604831'],floor:['#5c4936','#77604b','#886c52'],light:'#d6ba8a'},
   wool:{wall:['#4c4642','#766459','#685748'],floor:['#554d41','#6d5c49','#7e6955'],light:'#d6b191'}
  };
  const {wall,floor,light}=styles[kind==='brian'?'brian':kind==='office'?'office':kind==='barn'?'barn':isFisher?'fish':isWright?'wright':isBaker?'baker':isFarmer?'farm':isShepherd||isWeaver?'wool':'stock'];
  q(0,0,1,1,'#272319');q(.033,.052,.934,.88,wall[0]);
  q(.067,.212,.868,.675,floor[0]);
  for(let row=0;row<17;row++){
   const v=.216+row*.039;
   q(.07,v,.86,.036,floor[1+row%2]);q(.071,v+.001,.857,.003,light+'4a');
   q(.068,v+.034,.865,.003,'#30271e9b');
   for(let j=0;j<16;j++){
    const u=.074+((j*197+row*291)%801)/1000,w=.009+((row*9+j*7)%24)/1000;
    q(u,v+.006+j%5*.004,w,.0018, j%4?floor[0]+'71':light+'51');
   }
   for(let j=0;j<5;j++){
    const u=.11+j*.156+(row%3)*.051;
    q(u,v+.004,.0025,.029,floor[0]);q(u+.005,v+.009,.003,.003,'#362b21');
   }
  }
  // Six wall bays, with gunwale-grey planks by the sea, daub by the
  // bakehouse and low contrasting stonework protecting the timbers.
  for(let i=0;i<6;i++){
   const u=.047+i*.152;
   q(u,.068,.145,.141,wall[1]);
   for(let j=0;j<9;j++){
    const v=.082+j*.013;
    q(u+.004,v,.139,.0017,isFisher||isWright?wall[0]:wall[2]+'92');
    for(let k=0;k<5;k++)q(u+.012+((j*17+k*31+i*13)%119)/1000,v+.004,(4+k)/1000,.002,wall[k%3]+'a0');
   }
   q(u,.056,.019,.175,wall[0]);q(u+.004,.058,.004,.16,light+'5a');
  }
  q(.046,.049,.908,.025,wall[0]);q(.049,.050,.900,.006,light+'53');
  q(.048,.204,.904,.022,wall[0]);q(.054,.205,.892,.003,light+'48');
  for(let side=0;side<2;side++){
   const u=side?.929:.044;
   q(u,.076,.026,.846,wall[0]);q(u+(side?.001:.020),.083,.004,.824,light+'52');
   for(let j=0;j<11;j++)q(u+.004,.256+j*.060,.018,.003,wall[2]);
  }
  // The narrow shutters and square of daylight read as architecture, not props.
  const windowX=isFisher?.281:isWright?.695:.391;
  q(windowX,.105,.228,.063,wall[0]);q(windowX+.013,.116,.202,.044,night?'#4c5b67':isFisher?'#7b928d':'#aa9c76');
  q(windowX+.019,.119,.190,.014,night?'#6b7980':isFisher?'#b2c4b2':'#dbcb9b');
  for(let j=0;j<4;j++)q(windowX+.023+j*.047,.110,.009,.056,wall[0]);
  q(windowX-.008,.164,.247,.009,wall[0]);q(windowX-.005,.163,.239,.003,light+'7a');
  g.save();
  g.beginPath();g.moveTo(x+(windowX+.027)*s,y+.168*s);g.lineTo(x+(windowX+.197)*s,y+.168*s);
  g.lineTo(x+Math.min(.905,windowX+.25)*s,y+.49*s);g.lineTo(x+(windowX+.066)*s,y+.49*s);g.closePath();
  const daylight=g.createLinearGradient(0,y+.168*s,0,y+.49*s);
  daylight.addColorStop(0,night?'#577a8f2b':light+'4a');daylight.addColorStop(1,light+'00');
  g.fillStyle=daylight;g.fill();g.restore();
  // Passage rug sits flush with the plank floor, leaving both hearth aisles clear.
  if(kind==='barn')return;
  q(.343,.702,.315,.143,wall[0]);q(.349,.708,.303,.130,isFisher?'#586d65':isWright?'#805a48':isBaker?'#8d594c':'#777451');
  for(let j=0;j<25;j++){
   const u=.352+j*.012;q(u,.711,.005,.122,light+'32');
   q(u,.718+(j%4)*.011,.006,.010,light+'82');
   q(u,.812-(j%4)*.011,.006,.010,light+'82');
  }
 }
 function roomShell(g,x,y,s,kind,night){
  const key=kind+(night?'#night':'#day');
  if(!homeShell||homeShellKind!==key){
   homeShell=document.createElement('canvas');homeShell.width=homeShell.height=512;
   paintHomeShell(homeShell,kind,night);homeShellKind=key;
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(homeShell,x,y,s,s);g.restore();
 }
 function civicRoomShell(g,x,y,s,kind,night){
  const style={fisher:'fisher',netmaker:'fisher',boathouse:'wright',bakery:'baker',inn:'baker',harbourmaster:'fisher',chandlery:'wright',barn:'barn'};
  roomShell(g,x,y,s,style[kind]||'stock',night);
 }
 let officeInterior=null,officeInteriorNight=null;
 function renderOffice(g,s,night){
  const q=(x,y,w,h,c)=>r(g,Math.round(x*s),Math.round(y*s),Math.ceil(w*s),Math.ceil(h*s),c);
  const e=(x,y,a,b,c)=>oval(g,x*s,y*s,a*s,b*s,c);
  const line=(pts,c,w)=>stroke(g,pts.map(([x,y])=>[x*s,y*s]),c,w*s);
  const poly=(pts,c)=>{
   g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath();g.fill();
  };
  // Blocks and tall joists frame a low working room, leaving the route visible.
  for(let j=0;j<15;j++){
   const x=.054+j*.061,y=.204+(j%3)*.003;
   q(x,y,.058,.029,['#665e50','#696758','#777162'][j%3]);q(x+.004,y+.003,.050,.003,'#a398775e');
  }
  for(const x of [.249,.731]){
   q(x,.061,.025,.171,'#46382d');q(x+.004,.063,.004,.162,'#9d7c5f');
   for(let j=0;j<7;j++)q(x+.007+(j%3)*.003,.078+j*.020,.014,.002,'#76604b');
  }
  q(.099,.128,.124,.058,'#42362a');q(.109,.135,.104,.036,'#8d7655');
  for(let j=0;j<5;j++)q(.118,.139+j*.006,.086,.002,'#c9af7b');
  // Cut the near wall at the same threshold the actor can actually cross.
  q(.435,.880,.130,.090,'#7b6d53');
  for(let j=0;j<5;j++){
   const y=.885+j*.016;
   q(.437,y,.126,.014,j%2?'#948569':'#a19378');q(.441,y,.119,.002,'#c6b894');
  }
  for(const x of [.416,.568]){
   q(x,.859,.016,.105,'#4a3d31');q(x+.004,.861,.005,.093,'#9e8764');
   q(x-.004,.951,.024,.014,'#756b5b');
  }
  q(.432,.965,.136,.009,'#c5a980');
  // A tide-marker and a coil, not a replica of a modern marina office.
  q(.781,.114,.089,.056,'#402f24');q(.789,.118,.075,.041,'#866e48');
  for(let j=0;j<6;j++)q(.797+j*.010,.123,j%2?.002:.003,j%2?.014:.021,'#dcc58d');
  const timber=(b,tones)=>{
   const [x,y,a,d]=b,w=a-x,h=d-y;
   q(x+.012,y+.018,w+.014,h+.003,'#28251f66');
   q(x,y,w,h,tones[0]);q(x+.008,y+.006,w-.016,h-.027,tones[1]);
   for(let j=0;j<7;j++){
    const row=y+.014+j*(h-.043)/7;
    q(x+.009,row,w-.018,.009,tones[2]+'42');
    q(x+.011,row+.003,w-.022,.002,tones[0]+'a1');
    for(let k=0;k<9;k++)q(x+.011+((j*11+k*13)%93)/100*w,row+.006,.009+k%3*.003,.002,tones[(j+k)%3]+'93');
   }
   q(x+.008,d-.024,w-.016,.005,tones[2]);q(x+.015,d-.013,w-.030,.006,tones[0]);
   for(const u of [x+.015,a-.021])q(u,d-.010,.012,.012,'#362921');
  };
  timber(officeFixtures.table,['#382c22','#846140','#b28e5e']);
  timber(officeFixtures.chest,['#373129','#63503d','#9e845c']);
  timber(officeFixtures.bench,['#443327','#755539','#b69368']);
  const chart=[[.359,.438],[.584,.425],[.635,.457],[.620,.547],[.393,.562],[.351,.529]];
  poly(chart.map(([x,y])=>[x+.007,y+.010]),'#3c2b209a');poly(chart,'#d9c596');
  poly([[.365,.444],[.575,.433],[.624,.461],[.610,.536],[.393,.553],[.360,.523]],'#6b8e8b');
  poly([[.366,.444],[.565,.433],[.545,.447],[.493,.449],[.478,.469],[.438,.470],[.423,.493],[.384,.515],[.362,.522]],'#cab689');
  poly([[.548,.485],[.568,.477],[.598,.481],[.591,.493],[.565,.499]],'#cab487');
  poly([[.477,.516],[.483,.507],[.498,.505],[.511,.513],[.507,.526],[.482,.531]],'#c6ba91');
  line([[.366,.444],[.565,.433],[.545,.447],[.493,.449],[.478,.469],[.438,.470],[.423,.493],[.384,.515]],'#696d54',.003);
  for (const [x,y] of [[.48,.484],[.493,.491],[.509,.490],[.527,.485],[.543,.484]])e(x,y,.003,.003,'#dfd5a3');
  const roseX=.582,roseY=.519;
  e(roseX,roseY,.019,.017,'#54635c');e(roseX,roseY,.016,.014,'#99a18d');
  line([[roseX,.499],[roseX,.539]],'#535d52',.002);line([[.561,roseY],[.602,roseY]],'#535d52',.002);
  poly([[roseX,.498],[.586,.515],[roseX,.523],[.578,.515]],'#edddad');
  // Wax tablet, sounding line, lead weight and sea-chest ironwork.
  q(.315,.453,.032,.066,'#5f4432');q(.318,.459,.026,.048,'#48544f');
  for(let j=0;j<4;j++)q(.321,.463+j*.010,.019-j*.002,.002,'#b0b2a1');
  for(let j=0;j<5;j++)e(.647+j*.005,.520-j*.004,.008+j*.001,.004,'#d3b37f');
  line([[.652,.52],[.651,.536],[.670,.548]],'#e5c89a',.003);
  poly([[.665,.543],[.674,.541],[.680,.555],[.669,.556]],'#9b9e8f');
  for(const x of [.129,.185]){q(x,.351,.008,.124,'#424641');q(x+.001,.365,.003,.093,'#8c8c71');}
  q(.157,.454,.018,.012,'#b19360');e(.166,.459,.003,.003,'#342c24');
  for(let j=0;j<3;j++){
   q(.807,.447+j*.039,.065,.014,'#ad9465');q(.813,.451+j*.039,.051,.004,'#c6b589');
   q(.851,.448+j*.039,.003,.013,'#78614b');
  }
  for(const x of [.256,.747]){
   if(night){
    const grad=g.createRadialGradient(x*s,.253*s,0,x*s,.253*s,.195*s);
    grad.addColorStop(0,'#f8b45b57');grad.addColorStop(.45,'#d8874328');grad.addColorStop(1,'#d8874300');
    g.fillStyle=grad;g.fillRect((x-.195)*s,.058*s,.39*s,.39*s);
   }
   q(x-.010,.245,.020,.031,'#493b2b');q(x-.012,.244,.023,.007,'#b29463');
   e(x,.239,.006,.010,night?'#e89349':'#b18554');if(night)e(x,.239,.003,.006,'#ffe4a5');
  }
 }
 function officeRoom(g,x,y,s,night){
  if(!officeInterior||officeInteriorNight!==night){
   const c=document.createElement('canvas');c.width=c.height=512;
   paintHomeShell(c,'office',night);renderOffice(c.getContext('2d'),c.width,night);
   officeInterior=c;officeInteriorNight=night;
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(officeInterior,x,y,s,s);g.restore();
 }
 function homeRoom(g,x,y,s,person,clock,kind='stock',night=false){
  const isFisher=kind==='fisher',isGrand=kind==='grand',isWright=kind==='wright',isBaker=kind==='baker',isFarmer=kind==='farmer',isShepherd=kind==='shepherd',isWeaver=kind==='loom';
  const q=(a,b,w,h,c)=>r(g,x+a*s,y+b*s,w*s,h*s,c);
  const e=(a,b,rx,ry,c)=>oval(g,x+a*s,y+b*s,rx*s,ry*s,c);
  roomShell(g,x,y,s,kind,night);
  const board=(a,b,w,d)=>{
   q(a+.01,b+d-.01,w,.021,'#4b3b2a80');q(a,b,w,d,'#453123');
   q(a+.005,b+.006,w-.01,d-.017,'#8e6540');q(a+.008,b+.008,w-.016,.005,'#c3945a');
   for(let k=.018;k<w-.007;k+=.022){
    q(a+k,b+.012,.003,d-.024,'#533a2b');q(a+k+.004,b+.016,.002,d*.62,'#ac814c');
    q(a+k+.006,b+d*(.26+((k*113)%1)*.45),.002,d*.20,'#65492d');
   }
   q(a+.006,b+d-.013,w-.012,.006,'#665035');
  };
  // Wall benches, a sleeping platform with blanket, storage chest, household work table.
  board(.121,.322,.13,.318);board(.72,.334,.151,.29);
  if(isGrand){q(.128,.374,.112,.239,'#816149');q(.133,.535,.102,.006,'#c1aa83');q(.139,.349,.09,.04,'#c2b697');}
  q(.73,.374,.13,.239,isShepherd?'#655b75':isFarmer?'#857342':isFisher?'#4c6970':isWright?'#77594a':isBaker?'#8b5d61':'#5e6753');q(.735,.535,.116,.006,'#a2a08b');
  for(let n=0;n<10;n++)q(.735+n*.012,.587,.003,.018,'#b0a68a');
  q(.739,.349,.10,.04,'#bcb197');
  if(person?.homeAction==='sleep'){
   // Same resident, in bed rather than drawing a duplicate actor outdoors.
   if(ready(residents,288,640)){
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(residents.image,26,(isWeaver?1:isShepherd?2:isFisher?0:isBaker?1:isWright?2:3)*160+4,44,42,x+.763*s,y+.338*s,.055*s,.057*s);g.restore();
   }
   q(.739,.401,.112,.158,'#776f53');q(.739,.406,.107,.006,'#a39974');
  }
  board(.158,.680,.14,.117);board(.700,.709,.141,.111);
  const pot=(a,b,w,h,c)=>{
   e(a+.005,b+.007,w,h*.57,'#3f332a7a');q(a-w*.75,b-h,w*1.5,h,c);
   e(a,b,w,h*.64,c);e(a,b-h,w*.84,h*.40,'#ab8b65');e(a,b-h,w*.57,h*.23,'#4b3a2b');
   q(a-w*.55,b-h*.46,w*.13,h*.60,'#c196684d');
  };
  for(let n=0;n<3;n++)pot(.730+n*.041,.772,.014,.021,['#a17b49','#77785e','#865d46'][n]);
  for(let n=0;n<8;n++)q(.178+n*.012,.697,.006,.018+(n%3)*.004,['#c4a875','#9d7756','#a98a60'][n%3]);
  pot(.202,.282,.020,.014,'#8f6844');q(.242,.268,.037,.028,'#8d8668');q(.247,.269,.025,.004,'#aaa079');
  for(let n=0;n<6;n++)q(.744+n*.017,.615,.010,.013,n%2?'#b49b72':'#647159');

  board(.145,.247,.165,.089);board(.701,.227,.147,.093);
  for(let n=0;n<3;n++)pot(.729+n*.041,.281,.012,.020,['#8c7052','#b68a60','#9b805e'][n]);
  // Central open hearth with low ash and timber smoke vent implied by exterior.
  if(isBaker||isFarmer){
   // A household hand quern and mixing bowl; commercial grain remains at the bakehouse.
   e(.219,.73,.039,.025,'#72695a');e(.219,.728,.032,.018,'#aea08b');
   e(.219,.728,.009,.006,'#4d4139');q(.236,.711,.008,.024,'#805d40');
   e(.28,.747,.020,.012,'#523a28');e(.28,.745,.015,.008,'#c0a778');
  }
  if(isShepherd){
   for(let k=0;k<8;k++)e(.217+(k%3)*.016,.73+Math.floor(k/3)*.012,.012,.014,k%2?'#ccc0ac':'#ad9d86');
   q(.238,.705,.012,.042,'#8f8b7c');q(.253,.706,.008,.034,'#b3a796');
  }
  if(kind==='brian'){
   // Pegged shield rack and rolled hides, above existing solid furniture.
   for(const [a,c] of [[.724,'#733e30'],[.782,'#586863'],[.838,'#8a6739']]){
    e(a,.275,.032,.028,'#2d2622');e(a,.274,.028,.024,c);q(a-.0015,.252,.003,.043,'#b3a385');
    e(a,.274,.007,.006,'#b4a994');
   }
   for(let i=0;i<3;i++){e(.187+i*.033,.738,.022,.014,'#574636');e(.190+i*.033,.735,.018,.011,'#987c5c');}
  }
  if(isWright){
   // His bench holds hand tools; the heavy timbers and production stock stay in the yard.
   q(.173,.696,.094,.019,'#765b3a');q(.181,.700,.067,.005,'#b18a53');
   q(.246,.692,.018,.027,'#82877a');q(.242,.691,.009,.025,'#463e34');
   q(.177,.735,.055,.006,'#998866');
  }
  const awake=person&&person.homeAction!=='sleep';
  if(night)e(.5,.490,.115,.078,awake?'#d88d3855':'#bc703324');
  e(.5,.484,.134,.094,awake?'#d89d5458':'#4f48312e');
  e(.5,.485,.082,.068,'#30271d8f');e(.5,.476,.072,.062,'#51483c');e(.5,.475,.056,.048,'#3d3028');
  e(.5,.486,.043,.030,'#716355');e(.5,.486,.033,.023,'#4e3828');
  for(let i=0;i<16;i++){
   const t=i/16*Math.PI*2;const hx=.5+.062*Math.cos(t),hy=.476+.047*Math.sin(t);
   e(hx,hy+.005,.011,.008,'#3f3831');e(hx,hy,.010,.007,['#918573','#777064','#827567'][i%3]);
   q(hx-.005,hy-.004,.009,.002,'#c0a98e73');
  }
  for(let j=0;j<5;j++){
   const f=awake?.011+.018*(.5+.5*Math.sin(clock*.008+j)):.002;
   e(.478+j*.012,.486-f*.25,.007,f,awake?['#b05d36','#e09344','#f6c06a'][j%3]:'#9b4f2b');
  }
  for(let j=0;j<6;j++)q(.468+j*.014,.494-(j%2)*.005,.017,.005,['#644535','#47352a','#795139'][j%3]);
  q(.423,.88,.154,.084,'#302721');q(.441,.889,.118,.072,'#a8885d');
  for(let t=.45;t<.56;t+=.018)q(t,.893,.003,.059,'#664d36');
 }
 function fishRack(g,x,y,fishCount=null){
  g.save();g.translate(x,y);
  if(fishCount===null){
   groundContact(g,0,0,206);
   for(const x of [-91,-28,28,91]){
    r(g,x-8,-4,17,7,'#6a6652');r(g,x-4,-118,10,117,'#4d3927');r(g,x-2,-116,3,112,'#9c794d');
    for(let i=0;i<7;i++)r(g,x-1,-101+i*13,5,1,'#a98d6290');
   }
   stroke(g,[[-110,-117],[110,-117]],'#4e3725',13);
   stroke(g,[[-109,-121],[109,-121]],'#a88251',3);
   stroke(g,[[-89,-8],[-57,-95]],'#75593a',8);
   stroke(g,[[89,-8],[57,-95]],'#775a3a',8);
   for(let x=-90;x<=90;x+=18){r(g,x,-124,3,15,'#bb9d69');}
   for(let x=-80;x<-43;x+=6)stroke(g,[[x,-109],[x-4,-57],[-39,-61]],'#8f7f56',1);
   for(let y=-105;y<-63;y+=6)stroke(g,[[-82,y],[-41,y-2]],'#9c8561',1);
  }else for(let i=0;i<Math.min(6,Math.max(0,Math.trunc(fishCount)));i++){
   const x=-29+i*21,y=-81+(i%2)*3;
   stroke(g,[[x,-110],[x,y-12]],'#b8a889',1.3);
   oval(g,x,y,4.5,14,'#697c78');oval(g,x+1,y-1,2.6,12,'#a9af96');
   stroke(g,[[x,y+8],[x-4,y+17],[x+4,y+16],[x,y+8]],'#839184',2);
   r(g,x-1,y-8,2,2,'#3d4b45');
  }
  g.restore();
 }
 function bakehouseYard(g,x,y,stock){
  g.save();g.translate(x,y);
  groundContact(g,29,4,118,.81);
  // A cooling shelf and tied linen sacks give the apron a persistent purpose.
  for(const off of [28,74]){
   r(g,off,-22,5,24,'#56412e');r(g,off+1,-19,2,19,'#987950');
  }
  r(g,23,-26,59,7,'#6a4c34');r(g,24,-27,57,3,'#b08a58');
  for(let i=0;i<Math.min(4,Math.max(0,Math.trunc(stock.bread)));i++){
   const px=31+i*13;
   oval(g,px,-28,6,4,'#73452f');oval(g,px-1,-30,5,3,'#c28b4e');r(g,px-1,-32,2,3,'#dfad69');
  }
  for(let i=0;i<Math.min(3,Math.max(0,Math.ceil(stock.grain/4)));i++){
   const px=-38+i*12,py=-3-(i%2)*3;
   oval(g,px,py+1,8,3,'#3e32276f');oval(g,px,py-8,7,9,'#92744e');
   oval(g,px-2,py-9,5,7,'#ba9966');r(g,px-3,py-19,6,3,'#7e6245');
   r(g,px-2,py-16,4,1,'#d1b47d');
  }
  g.restore();
 }
 function boatyard(g,x,y,stock){
  g.save();g.translate(x,y);
  groundContact(g,-55,30,82,.89);
  // Low four-legged timber crib. Real finite timber occupies its slots.
  for(const u of [-89,-26]){r(g,u,9,5,25,'#55402b');r(g,u+1,11,2,22,'#92734e');}
  r(g,-94,12,77,7,'#4d3928');r(g,-94,11,77,3,'#8e6b44');
  for(let i=0;i<Math.min(5,Math.max(0,Math.trunc(stock.timber)));i++){
   const a=-89+(i%2)*10,b=8-i*4;
   r(g,a,b,55,5,'#60462f');r(g,a,b,53,2,'#aa8453');r(g,a+51,b+1,4,3,'#c49b61');
  }
  // Shared stock displayed on a low pegged shelf; surplus slots remain empty.
  r(g,35,7,37,5,'#715237');r(g,37,12,3,21,'#4d3928');r(g,67,12,3,21,'#4d3928');
  for(let i=0;i<Math.min(4,Math.max(0,Math.trunc(stock.fittings)));i++){
   const u=39+i*8;stroke(g,[[u,7],[u+3,2],[u+6,7]],'#9ea394',2);
  }
  g.restore();
 }
 function building(g,o,now,cover){
  if(homeSpec(o)){paintStockhouse(g,o,cover);return true;}
  if(o.id===280000){fishRack(g,o.x,o.y);return true;}
  const k=o.type.slice(7),i=kits[k],s=o.size||1;
  if((o.id<280000||o.id>280013)&&!(o.id>=24000&&o.id<=24007))return false;
  const c=civic[k],custom=c!==undefined&&ready(services,448,448);
  const spec=townSpec(o);
  if(c!==undefined&&!custom)return true; // no tiny procedural/atlas placeholder while civic art loads
  if(!custom&&(i===undefined||!ready(architecture,672,448)))return true;
  if(spec){
   const {w,ax,ay}=spec,left=Math.round(o.x-ax),top=Math.round(o.y-ay),image=custom?services.image:architecture.image,index=custom?c:i,cols=custom?2:3;
   const flip=custom&&k==='chandlery';
   const crop=k==='well'?64:0,sx=index%cols*224+crop,sw=224-crop,sy=Math.floor(index/cols)*224,offset=crop*w/224;
   if(k==='well'||k==='market')oval(g,o.x,o.y+5,w*.32,8,'#2c302842');
   else {homeApron(g,o);groundContact(g,o.x+w*.5-ax,o.y,w,.84);}
   g.save();g.imageSmoothingEnabled=false;
   if(flip){g.translate(left+w,top);g.scale(-1,1);g.drawImage(image,sx,sy,sw,224,offset,0,w-offset,w);}
   else g.drawImage(image,sx,sy,sw,224,left+offset,top,w-offset,w);
   g.restore();
   if(k!=='well'&&k!=='market'&&cover)cover(image,left,top,w,w,g.globalAlpha,index%cols*224,sy,224,224,flip);
   return true;
  }
  const coast=o.id>=280000,feature=k==='well'||k==='market';
  // Keep the atlas pixels square. The old height table stretched the shortest
  // source cells most, giving the inn and byre narrow, tower-like proportions.
  // Widen the useful civic silhouettes through their actual scale, not a Y stretch.
  const civicScale={inn:1.62,barn:1.49,boathouse:1.56,bakery:1.48,netmaker:1.37,chandlery:1.37,harbourmaster:1.43};
  const w=Math.round(sizes[k]*s*(k==='house'?[.92,1.04,1,.96][o.id%4]:1)*
    (coast?(feature?1.16:(civicScale[k]||1.40)):1));
  if(!feature)groundContact(g,o.x,o.y,w,.84);
  else oval(g,o.x+5,o.y+5,w*.40,6*s,'#2c302842');
  // Atlas cells touch their ground at row 220 of 224, not below the sill.
  const sill=o.y+Math.round(w*3/224);
  if(custom)blit(g,services.image,2,224,224,c%2,Math.floor(c/2),o.x,sill,w,w,k==='chandlery');
  else blit(g,architecture.image,3,224,224,i%3,Math.floor(i/3),o.x,sill,w,w,k==='house'&&o.id%2===1);
  if(!feature&&cover){
   const image=custom?services.image:architecture.image,index=custom?c:i,cols=custom?2:3;
   const flip=custom?k==='chandlery':k==='house'&&o.id%2===1;
   const left=Math.round(o.x)+(flip?Math.round(w/2)-w:-Math.round(w/2));
   cover(image,left,Math.round(sill)-w,w,w,g.globalAlpha,(index%cols)*224,Math.floor(index/cols)*224,224,224,flip);
  }
  return true;
 }
 const coats=['#4b6575','#a47c63','#596953','#a88949'];
 const cuffs=['#80919a','#d2a888','#78866d','#c4a263'];
 function stroke(g,points,c,width){
  g.strokeStyle=c;g.lineWidth=width;g.lineJoin='bevel';g.lineCap='butt';g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));
  g.stroke();
 }
 function trestle(g,w){
  oval(g,20,4,w*.65,5,'#392f2570');
  r(g,14,-31,5,32,'#493629');r(g,14+w-9,-27,4,29,'#614732');
  r(g,9,-36,w+7,11,'#604631');r(g,9,-36,w+7,3,'#bc975f');r(g,13,-33,w,2,'#886745');
 }
 // Foreground tools meet the working hand; the stable legs and torso retain their
 // original sprites. No whole-body spinning, bobbing, or disposable text effects.
 function work(g,row,action,t,cargo,flip=false){
  g.save();if(flip)g.scale(-1,1);
  const wave=Math.sin(t),up=(wave+1)*.5;
  const arm=(x,y,fromY=-81)=>{
   stroke(g,[[4,fromY],[10,fromY+18],[x,y]],'#3c3026',10);
   stroke(g,[[4,fromY],[10,fromY+18],[x,y]],coats[row],7);
   stroke(g,[[7,fromY+9],[12,fromY+19],[x-1,y-4]],cuffs[row]+'66',2);
   stroke(g,[[x-2,y-3],[x,y]],cuffs[row],6);
   oval(g,x+2,y+1,4,4,'#cb9c78');r(g,x+1,y-2,3,2,'#e0b797');
  };
  const fish=(x,y)=>{
   oval(g,x,y,7,3,'#a0afb0');stroke(g,[[x-5,y+1],[x-10,y-2],[x-10,y+3],[x-5,y+1]],'#758d8d',2);
   r(g,x+3,y-1,1,1,'#3d4b49');r(g,x-2,y-2,4,1,'#c4cdbe');
  };
  if(action==='brace'||action==='steady'){
   const x=action==='brace'?24:26,y=action==='brace'?-31-10*up:-27;
   arm(x,y,-70);
   if(action==='brace'){
    stroke(g,[[x+1,y+8],[x+9,y-7]],'#795338',4);
    stroke(g,[[x+4,y-9],[x+15,y-4]],'#8b9a9a',5);
    stroke(g,[[x+4,y-10],[x+13,y-6]],'#bac2b3',1);
   }
  }else if(action==='stow'){
   r(g,11,-58,22,14,'#5a4131');r(g,10,-59,24,3,'#bd9761');
   for(let j=0;j<3;j++)r(g,12,-55+j*4,20,1,'#927049');
   if(cargo==='fish')fish(24,-60);
   if(cargo==='bread')oval(g,23,-61,7,4,'#d5ad64');
   if(cargo==='hay')r(g,12,-65,17,8,'#b7a45b');
   if(cargo==='fittings')stroke(g,[[15,-62],[29,-60]],'#959b8c',3);
   if(cargo==='milk')r(g,18,-63,11,4,'#dfd1ab');
  }else if(action==='net'||action==='rack'){
   fish(37,-38);
   const x=24+Math.round(10*up),y=-42-Math.round(up*(action==='rack'?26:15));
   for(let j=0;j<6;j++){
    stroke(g,[[24+j*3,-33],[x+3+j*3,y+5],[37+j*3,-34]],'#ac946588',1);
    stroke(g,[[27,-33-j*2],[x+12,y+5-j*2],[48,-34-j*2]],'#a18e6888',1);
   }
   arm(x,y);if(wave<.35)fish(x+9,y+5);
  }else if(action==='dough'||action==='oven'){
   if(action==='dough'){
    oval(g,30,-38,11+up*3,5-up*2,'#e4c582');
    arm(26+Math.round(wave*7),-45+Math.round(up*8));r(g,36,-38,3,1,'#f5dfad');
   }else{
    r(g,42,-55,21,43,'#64564c');r(g,45,-53,15,15,'#9c8270');
    r(g,46,-50,13,12,'#493429');r(g,48,-45,10,5,'#ad5937');
    r(g,49,-46+Math.round(up*2),5,3,'#eda968');
    arm(22,-46+Math.round(wave*4));stroke(g,[[21,-45],[50,-43]],'#a78050',3);
    oval(g,44,-46,7,3,'#d6a661');
   }
  }else if(action==='adze'){
   stroke(g,[[13,-37],[33,-41],[58,-40]],'#664530',9);
   stroke(g,[[13,-39],[31,-43],[58,-42]],'#bd8c54',2);
   const x=23+Math.round(up*9),y=-47-Math.round(up*18);
   arm(x,y);stroke(g,[[x-4,y+6],[x+14,y-11]],'#a77d52',4);
   stroke(g,[[x+11,y-14],[x+17,y-7],[x+20,y-9]],'#a2a6a0',5);
   if(up<.26)for(let j=0;j<4;j++)r(g,33+j*5,-46-j*3,3,1,'#c3975c');
  }else if(action==='milk'){
   const y=-20-Math.round(4*up);oval(g,35,1,14,4,'#3d392c88');
   r(g,25,-19,19,19,'#765337');r(g,28,-18,3,17,'#aa8356');r(g,37,-18,3,17,'#946e44');
   oval(g,34,-18,10,4,'#dbc99e');r(g,25,-6,19,3,'#53483d');
   arm(27,y-8,-58);if(up>.46)r(g,34,y-2,1,9,'#eee0b9');
  }else if(action==='hay'||action==='check'){
   const x=24+Math.round(wave*9),y=-56+Math.round(up*7);arm(x,y);
   if(action==='hay'){
    stroke(g,[[x-4,y-14],[x+9,-6]],'#b08a50',4);
    for(let i=0;i<4;i++)stroke(g,[[x+9,-8],[x+19+i*4,2]],'#a09977',2);
    for(let i=0;i<9;i++)stroke(g,[[25+i*3,1],[21+i*4,-8-(i%3)*4]],i%2?'#9c9854':'#c7b06d',2);
   }else{
    r(g,x+3,y+4,13,8,'#8b6443');r(g,x+3,y+3,13,2,'#be975f');
   }
  }else if(action==='spindle'){
   const u=12+up*12,v=-64+up*10;arm(u,v);
   const k=-35+up*14;
   stroke(g,[[u,v],[u+5,k]],'#c1b998',1.5);
   stroke(g,[[u+5,k-6],[u+6,k+5]],'#9c7951',2);
   oval(g,u+5,k+2,3.7,2,'#c9bca0');
  }else if(action==='beater'){
   const u=17+up*13,v=-58+up*8;arm(u,v);
   stroke(g,[[u-3,v+2],[u+21,v-5]],'#a28b65',4);
  }else if(action==='shears'){
   const u=20+up*13,v=-41+up*7;arm(u,v);
   stroke(g,[[u,v],[u+7,v+8],[u+18,v+5-up*6]],'#a2a295',3);
   stroke(g,[[u+7,v+8],[u+17,v+8+up*4]],'#79796b',3);
  }else if(action==='wool'){
   arm(20,-53);arm(24,-44);
   for(let i=0;i<8;i++)oval(g,16+i%4*5,-56+Math.floor(i/4)*10,7,7,i%2?'#c4b7a2':'#9d8e7b');
   stroke(g,[[19,-60],[21,-40]],'#7a5a3e',2);
  }else if(action==='sow'){
   const u=14+up*18,v=-56+up*9;arm(u,v);
   for(let i=0;i<5;i++)r(g,u+i*4,v+Math.floor(up*(i*7+4)),2,2,'#c3a16b');
  }else if(action==='sickle'){
   const u=19+up*17,v=-39-up*17;arm(u,v);
   stroke(g,[[u,v],[u+9,v-5],[u+15,v-3],[u+18,v+4]],'#4c3b2d',4);
   stroke(g,[[u+5,v-9],[u+16,v-9],[u+21,v-4],[u+21,v+4],[u+15,v+8]],'#9c9c88',2);
  }else if(action==='sheaf'){
   arm(23,-52);arm(15,-43);
   for(let j=0;j<8;j++)stroke(g,[[10+j*3,-36],[17+j*2,-54],[14+j*4,-72]],
    j%3===0?'#cbb36e':j%3===1?'#947543':'#b49857',2);
   stroke(g,[[12,-47],[32,-50]],'#66543a',3);
  }else if(action==='supper'){
   arm(18,-65-Math.round(up*17));
   if(cargo==='fish')fish(24,-66-up*17);
   else if(cargo==='milk'){
    const y=-71-up*17;
    r(g,18,y,11,9,'#5c4437');r(g,20,y+1,7,6,'#99734e');
    oval(g,23,y+1,5,2,'#cfbc96');r(g,27,y+3,3,4,'#795740');
   }else oval(g,24,-62-up*17,6,3,'#be9b65');
  }
  g.restore();
 }
 function person(g,a,clock){
  const trader=a.id==='ember-saltwick-trader';
  const grower=a.id==='sigrid',shepherd=a.id==='hallvard',weaver=a.id==='tove',row=grower?3:shepherd||trader?2:weaver?1:peopleOrder.indexOf(a.id);
  if(row<0||a.inside)return;
  const x=a.x,y=a.y,h=adultHeights[row],w=Math.round(h*.60);
  const action=a.action||(a.homeAction==='supper'?'supper':null);
  const t=clock*(row===2?.010:.0068)+row;
  // A personal pause uses the original standing sprite and its foot anchor.
  // Overlaying another arm on the approved idle atlas produces double hands.
  const pausing=action==='tide'||action==='stretch'||action==='rest'||action==='watch';
  const lean=action&&action!=='stow'&&!pausing?(row===2?Math.sin(t)*3:Math.sin(t)*1.5+2):0;
  oval(g,x,y+1,19,6,'#31292266');
  if(grower&&a.barleySack||trader&&a.fishSatchel){
   // Parcel sits behind the shoulder, alongside the atlas arm, not on a new limb.
   const d=a.dir==='left'?1:-1,bob=a.moving?Math.sin(clock*.031)*1.6:0;
   g.save();g.translate(x+d*24,y-73+bob);g.scale(d,1);
   oval(g,0,5,14,20,'#4c392a');oval(g,1,5,11,17,'#a18c63');oval(g,1,-1,7,9,'#b39b70');
   stroke(g,[[-1,-14],[4,-18],[8,-15]],'#72593c',4);
   stroke(g,[[-5,-10],[-1,0],[-2,14]],'#c0a574',1);
   g.restore();
  }
  if(ready(residents,288,640)){
   const col=a.moving?1+((Math.floor(clock/140)+row)%2):0;
   if(lean&&action!=='supper'){
    g.save();g.translate(Math.round(x),Math.round(y+2));g.transform(1,0,-lean*.009,1,0,0);
    blit(g,residents.image,3,96,160,col,row,0,0,w,h,false);g.restore();
   }else blit(g,residents.image,3,96,160,col,row,x,y+2,w,h,a.dir==='left');
  }else{
   const bob=a.moving?Math.round(Math.sin(clock*.025)*2):0;
   r(g,x-12,y-57+bob,24,52,coats[row]);r(g,x-10,y-85+bob,19,28,'#654a37');
   r(g,x-8,y-79+bob,15,15,'#d8a779');r(g,x-10,y-9,7,9,'#47342c');r(g,x+4,y-9,7,9,'#47342c');
  }
  if(grower||shepherd||weaver||trader){
   // Mended cloth shoulder-wrap and seed pouch distinguish the inland grower from Liv.
   const d=a.dir==='left'?-1:1;
   g.save();g.translate(x,y);g.scale(d,1);
   stroke(g,[[-12,-89],[-8,-80],[5,-68],[10,-54]],'#4b4c3a',8);
   stroke(g,[[-12,-90],[-7,-80],[6,-67],[11,-56]],trader?'#936346':weaver?'#8eaaa0':shepherd?'#a598a5':'#a59b73',3);
   r(g,-13,-58,8,12,'#674a31');r(g,-12,-58,7,3,'#9c7949');g.restore();
  }
  if(action&&!pausing){g.save();g.translate(x,y);work(g,row,action,t,a.cargo,a.dir==='left');g.restore();}
  if((shepherd||trader)&&!action){g.save();g.translate(x,y);g.scale(a.dir==='left'?-1:1,1);
   stroke(g,[[22,-63],[23,-2]],'#5e4938',4);stroke(g,[[21,-62],[22,-4]],'#9a7d59',1);g.restore();
  }
  return {height:h,action,barleySack:!!a.barleySack};
 }
 function animal(g,a,clock){
  const kind=a.kind,dm=dims[kind],row=animalOrder.indexOf(kind);
  if(!dm||row<0)return;
  oval(g,a.x,a.y+1,dm[0]*.27,dm[1]*.12,'#30291f62');
  if(ready(livestock,432,288)){
   const k=a.moving?1+(Math.floor(clock/190)%2):0;
   // Subtle weight shift while feeding, feet remain anchored.
   const trimmed=kind==='sheep'&&a.fleece===0;
   blit(g,livestock.image,3,144,96,k,row,a.x,a.y+2,dm[0]-(trimmed?6:0),dm[1]-(trimmed?6:0)-(a.grazing?2+Math.sin(clock*.005)*2:0),a.dir==='left');
  }else{
   const [w,h]=dm,fg=['#74533b','#b9ac92','#787469'][row],d=a.dir==='left'?-1:1;
   oval(g,a.x,a.y-h*.39,w*.30,h*.25,fg);
   oval(g,a.x+d*w*.29,a.y-h*.52,w*.14,h*.17,fg);
   for(const sx of [-.22,.18])r(g,a.x+w*sx,a.y-h*.25,Math.max(3,w*.075),h*.24,'#59473b');
  }
 }
 function paintYard(g,pen){
  if(!pen)return;
  const {x,y,w,h}=pen;
  g.save();g.beginPath();if(typeof g.roundRect==='function')g.roundRect(x,y,w,h,24);else g.rect(x,y,w,h);g.clip();
  r(g,x,y,w,h,'#7a8155b8');
  for(let i=0;i<110;i++){
   const u=x+((i*89)%w),v=y+((i*47)%h);
   r(g,u,v,i%6+2,1,i%3?'#a6a06c80':'#494e3590');
  }g.restore();
  for(const [y0,top] of [[y,true],[y+h,false]]){
   for(const [x0,x1] of top?[[x,x+w]]:[[x,x+w*.41],[x+w*.59,x+w]]){
    r(g,x0,y0-6,x1-x0,5,'#554331');r(g,x0,y0-7,x1-x0,2,'#977653');r(g,x0,y0+2,x1-x0,3,'#76583b');
    for(let q=x0+1;q<=x1;q+=19){r(g,q,y0-10,4,17,'#503c2b');r(g,q,y0-10,2,10,'#997950')}
   }
  }
  for(const u of [x,x+w])for(let v=y;v<y+h;v+=15){r(g,u-2,v-4,5,16,'#6d5339');r(g,u-1,v-4,2,11,'#a78455')}
 }
 let foldImage=null,foldKey='';
 function yard(g,pen){
  if(!pen)return;
  const {x,y,w,h}=pen,key=w+':'+h;
  if(!foldImage||foldKey!==key){
   const c=document.createElement('canvas');c.width=w+24;c.height=h+24;
   paintYard(c.getContext('2d'),{x:12,y:12,w,h});foldImage=c;foldKey=key;
  }
  g.drawImage(foldImage,x-12,y-12);
 }
 function foldBrace(g,x,y,loose){
  stroke(g,[[x-28,y-1],[x+4,y+2]],'#3b30254d',5);
  stroke(g,[[x-19,y-2],[x+1,y-(loose?8:26)]],'#473426',7);
  stroke(g,[[x-19,y-3],[x,y-(loose?9:27)]],loose?'#907351':'#b09464',2);
  if(loose){
   stroke(g,[[x-2,y-17],[x+2,y-11],[x+7,y-10]],'#696557',4);
  }else{
   stroke(g,[[x-7,y-19],[x+3,y-18],[x+5,y-25]],'#56676b',5);
   stroke(g,[[x-7,y-20],[x+2,y-19]],'#b9b9a2',1);
   r(g,x-5,y-20,2,2,'#d1c8a7');r(g,x+2,y-21,2,2,'#d1c8a7');
  }
 }
 function paintFootTracks(q,tracks){
   q.lineJoin=q.lineCap='round';
   // Several translucent shoulders and irregular flecks take the hard edge
   // off the secondary packed-earth foot tracks.
   for(const list of tracks){
    q.beginPath();list.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));
    for(const [width,color] of [[31,'#67583e0c'],[27,'#6c5d4313'],[23,'#6d5e4218'],[19,'#8c724732'],[13,'#9c80503f']]){
     q.strokeStyle=color;q.lineWidth=width;q.stroke();
    }
    for(let i=1;i<list.length;i++){
     const [x,y]=list[i-1],[u,v]=list[i],d=Math.hypot(u-x,v-y);
     for(let j=10;j<d;j+=17){const z=j/d;r(q,x+(u-x)*z+Math.sin(j)*7,y+(v-y)*z+Math.cos(j)*6,2+j%3,1,'#c2a88674');}
    }
   }
 }
 const inlandGroundImages=new WeakMap();
 function hamletGround(g,paths,rehearsal=false){
  let cache=inlandGroundImages.get(paths);
  if(!cache){
   const c=document.createElement('canvas'),scale=.58;
   // The ordinary map retains the exact original raster bounds and pixels.
   const x=rehearsal?Math.min(400,...paths[0].map(p=>p[0]-32)):400;
   const y=rehearsal?Math.min(5440,...paths[0].map(p=>p[1]-32)):5440;
   const right=rehearsal?Math.max(400+632/scale,...paths[0].map(p=>p[0]+32)):400+632/scale;
   const bottom=rehearsal?Math.max(5440+629/scale,...paths[0].map(p=>p[1]+32)):5440+629/scale;
   c.width=rehearsal?Math.ceil((right-x)*scale):632;c.height=rehearsal?Math.ceil((bottom-y)*scale):629;
   const q=c.getContext('2d');q.scale(scale,scale);q.translate(-x,-y);
   // Player-sized lanes connect thresholds to the real work sites, not scenery.
   paintFootTracks(q,paths.filter((_,i)=>i!==4&&i!==5));
   cache={c,x,y,scale};inlandGroundImages.set(paths,cache);
  }
  const {c,x,y,scale}=cache;
  g.drawImage(c,x,y,c.width/scale,c.height/scale);
 }
 const groundImages=new WeakMap(),emptyCommutes={};
 function ground(g,commutes=emptyCommutes){
  const paths=commutes&&typeof commutes==='object'?commutes:emptyCommutes;
  let groundImage=groundImages.get(paths);
  if(!groundImage){
   const c=document.createElement('canvas');c.width=950;c.height=980;
   const q=c.getContext('2d');q.scale(.56,.56);q.translate(-760,-6770);
   const patch=q.createRadialGradient(1270,7770,40,1270,7770,192);
   patch.addColorStop(0,'#7b8959ac');patch.addColorStop(.62,'#85875188');patch.addColorStop(1,'#7a7a3d00');
   q.save();q.translate(0,7770);q.scale(1,.53);q.translate(0,-7770);
   r(q,1078,7578,384,384,patch);q.restore();
   const tracks=[
    ...Object.values(paths),
    [[1550,7392],[1550,7450],[1680,7474],[1780,7460],[1910,7480],[2040,7415],[2075,7323]],
    [[1910,7480],[1930,7550],[1888,7640],[1840,7694],[1555,7730],[1410,7760],[1280,7760]],
    [[1555,7730],[1530,7790],[1468,7850],[1480,7910],[1610,7910]],
    [[1840,7694],[1890,7780],[1910,7850],[1965,7900]],
    [[2040,7415],[2210,7410],[2320,7400],[2420,7362]],
    [[2100,7534],[2168,7585],[2173,7754]],
    [[2320,7504],[2380,7578],[2489,7721]]
   ];
   paintFootTracks(q,tracks);
   // Props are static parts of the workshops, not decorations that materialise when a
   // villager starts a job. Keep their yards and existing doorway contacts unchanged.
   for(const [x,y,w] of [[1585,7421,40],[1775,7369,36],[1610,7910,49]]){
    q.save();q.translate(x,y);trestle(q,w);q.restore();
   }
   groundImage=c;groundImages.set(paths,c);
  }
  g.drawImage(groundImage,760,6770,groundImage.width/.56,groundImage.height/.56);
 }
 // Three small cached ground plates; barley changes shape with the crop, not the clock alone.
 const fields=new Map();
 function barleyField(g,f,stage){
  let c=fields.get(stage);
  if(!c){
   c=document.createElement('canvas');c.width=f.w+8;c.height=f.h+8;
   const p=c.getContext('2d');
   for(let j=0;j<6;j++){
    const u=8+j*13;
    for(let v=5;v<f.h;v+=2){
     const shift=Math.round(Math.sin(v*.045+j)*1.5),edge=(v<15||v>f.h-9)?2:0;
     r(p,u+shift+edge,v,11-2*edge,2,['#776241b8','#806749bd','#8f7454b2'][(v+j*7)%3]);
     if((v+j*7)%5===0)r(p,u+shift+1,v,4,1,'#ad906080');
    }
    for(let i=0;i<10;i++){
     const x=u+3+(i*7+j)%5,y=14+i*9+(j*5+i)%7;
     if(stage==='fallow')continue;
     if(stage==='sown'){r(p,x,y,2,1,'#ceb17c');continue;}
     const ripe=stage==='ripe',h=ripe?7+(i+j)%5:3+(i+j)%4;
     stroke(p,[[x,y],[x-1,y-h+1],[x+1,y-h-1]],ripe?'#b59b54':'#667d46',1.5);
     r(p,x+1,y-h-2,2,ripe?4:2,ripe?'#d4b973':'#8d9a59');
     if(ripe)r(p,x+3,y-h-2,1,3,'#a28447');
    }
   }
   fields.set(stage,c);
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(c,f.x,f.y);g.restore();
 }
 function barleyBarn(g,spot,grain){
  const {x,y}=spot;
  oval(g,x,y+2,28,5,'#322d2357');r(g,x-25,y-5,50,7,'#4b3b2b');r(g,x-24,y-6,48,2,'#997752');
  for(let i=0;i<Math.min(5,Math.ceil(grain/6));i++){
   const a=x-20+i*10,b=y-5-i%2*3;
   oval(g,a,b-7,6,8,'#816d50');oval(g,a-1,b-7,4,6,'#b79d70');r(g,a-2,b-16,4,3,'#c4b58f');
  }
 }
 // Woven rails only stop at the real east gate; individual rails sort over feet when appropriate.
 function eastFold(g,z,yard,part){
  const {left:l,right:rgt,top:t,bottom:b,gateY:m,gateHalf:h}=z;
  const rail=(x,y,u,v)=>{
   stroke(g,[[x,y],[u,v]],'#3f362b55',5);
   for(let j=1;j<=3;j++){
    const lift=j*4;stroke(g,[[x,y-lift],[u,v-lift]],j%2?'#8c704f':'#6c553c',3);
   }
   const n=Math.ceil(Math.hypot(x-u,y-v)/15);
   for(let i=0;i<=n;i++){const a=x+(u-x)*i/n,c=y+(v-y)*i/n;r(g,a-2,c-16,4,18,'#5b4532');r(g,a-2,c-15,1,13,'#a48862');}
  };
  if(part==='rear'){
   rail(l,t,rgt,t);rail(l,t,l,b);
   const count=Math.min(35,yard*2);
   for(let i=0;i<count;i++){
    const x=703+i*11%31,y=6072+i*23%128;
    r(g,x,y,2,3,i%2?'#8c95518a':'#596b3b96');
   }
  }else if(part==='front')rail(l,b,rgt,b);
  else if(part==='east-north')rail(rgt,t,rgt,m-h);
  else rail(rgt,m+h,rgt,b);
 }
 function woolShelf(g,spot,count){
  const {x,y}=spot;
  oval(g,x,y+2,22,5,'#30291f55');r(g,x-21,y-5,42,6,'#493727');r(g,x-21,y-6,42,2,'#97744c');
  for(let i=0;i<Math.min(4,Math.ceil(count/2));i++){
   const a=x-15+i*10;
   for(let j=0;j<4;j++)oval(g,a+j%2*3,y-10-Math.floor(j/2)*5,6,4,j%2?'#d6c8af':'#a99a83');
  }
 }
 function barnRoom(g,x,y,s,grain,wool,night){
  const q=(a,b,w,h,c)=>r(g,x+a*s,y+b*s,w*s,h*s,c);
  const e=(a,b,w,h,c)=>oval(g,x+a*s,y+b*s,w*s,h*s,c);
  roomShell(g,x,y,s,'barn',night);
  for(let i=0;i<12;i++){
   const u=.11+i*.066;
   q(u,.234,.007,.61,'#30271e3d');
   for(let j=0;j<8;j++)q(u+.005,.253+j*.077,.036,.002,'#c3a27b4a');
  }
  q(.420,.88,.160,.085,'#473326');q(.436,.893,.124,.064,'#b59a73');
  for(const [l,count,mode] of [[.10,grain,'grain'],[.67,wool,'wool']]){
   q(l,.29,.23,.34,'#463426');q(l+.01,.30,.21,.30,'#745539');q(l+.015,.35,.20,.025,'#aa8459');
   for(let i=0;i<Math.min(8,Math.ceil(count/(mode==='wool'?2:4)));i++){
    const u=l+.039+i%3*.070,v=.39+Math.floor(i/3)*.068;
    e(u,v,.032,.024,mode==='wool'?'#b9ad96':'#c0a679');
    e(u-.004,v-.009,.027,.018,mode==='wool'?'#dad0b9':'#d1b793');
    if(mode==='grain')q(u-.006,v-.033,.012,.015,'#e5cb9f');
   }
  }
  e(.20,.748,.075,.036,'#5b4731');e(.20,.742,.069,.034,'#a28458');e(.20,.738,.055,.020,'#79643e');
  q(.75,.716,.11,.09,'#785b42');q(.748,.714,.115,.022,'#aa8a59');
  for(let i=0;i<6;i++)q(.763+i*.014,.742,.004,.055,'#4c4238');
 }
 function spinningApron(g,spot,loom){
  const {x,y}=spot;
  groundContact(g,x+20,y+1,54);
  r(g,x+6,y-7,34,7,'#4e3e2c');r(g,x+7,y-8,31,2,'#a68456');
  for(let i=0;i<Math.min(3,loom.fibre);i++){
   oval(g,x+12+i*9,y-12,6,4,i%2?'#a99680':'#c7b799');
   oval(g,x+11+i*9,y-13,5,3,'#d7c7a7');
  }
  r(g,x+36,y-22,2,13,'#a9895a');oval(g,x+37,y-11,4,2,'#b8ad92');
 }
 // The warp hangs vertically and is tensioned by individual loom weights.
 // A small woven strip changes with stored material, without inventing stock.
 function loomRoomDetails(g,x,y,s,loom,working,clock){
  const q=(a,b,w,h,c)=>r(g,x+a*s,y+b*s,w*s,h*s,c);
  const e=(a,b,w,h,c)=>oval(g,x+a*s,y+b*s,w*s,h*s,c);
  q(.088,.298,.198,.285,'#43302a');q(.100,.303,.174,.264,'#70583d');
  for(let i=0;i<6;i++)q(.105+i*.027,.31,.006,.25,i%2?'#8d714e':'#594532');
  for(let i=0;i<12;i++){
   const u=.113+i*.013;
   q(u,.324,.004,.198,i%2?'#d0b990':'#b2a07b');
   e(u,.523,.007,.011,i%2?'#8f8673':'#6d6b62');q(u-.003,.518,.004,.004,'#a9a28e');
  }
  q(.082,.277,.219,.024,'#453225');q(.089,.278,.203,.008,'#b89463');
  q(.083,.291,.015,.289,'#60412c');q(.281,.291,.015,.289,'#60412c');
  q(.088,.305,.004,.268,'#9f7951');q(.283,.306,.004,.269,'#9f7951');
  const edge=working?.414+Math.round(Math.sin(clock*.006))*.003:loom.cloth?.419:.367;
  q(.112,.326,.148,edge-.326,'#a28963');
  for(let i=0;i<7;i++)q(.114,.335+i*(edge-.338)/7,.143,.003,i%2?'#625e4b':'#c3a981');
  q(.109,edge,.155,.022,'#6f5139');q(.110,edge,.154,.006,'#b58b5f');
  for(let i=0;i<Math.min(5,loom.cloth);i++){
   const u=.734+(i%2)*.045,v=.762-Math.floor(i/2)*.019;
   q(u,v,.041,.013,i%2?'#79928b':'#bca27a');q(u,v+.007,.041,.004,'#655845');
  }
 }
 root.HaigenSaltwickArt={warmLodge,building,civicLayout,townSpec,townVisibleHeight,townHit,townWall,person,animal,yard,foldBrace,ground,hamletGround,civicRoomShell,barleyField,barleyBarn,eastFold,woolShelf,barnRoom,spinningApron,loomRoomDetails,office,officeRoom,loomhouse,sharedBarn,shepherdhouse,stockhouse,fisherhouse,wrighthouse,bakerhouse,farmerhouse,homeSpec,fishRack,bakehouseYard,boatyard,isStockhouse,homeDoorHit,homeWall,homeRoom,homeRoomClear};
})(window);
