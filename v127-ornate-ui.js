
/* V127 illustrated and responsive gameplay HUD. Purely presentational. */
(()=>{
function install(){'use strict';
const $=id=>document.getElementById(id),engine=window.__v127Bridge;
if(!engine){console.error('V127: game bridge not ready');return}
document.body.classList.add('v127-rpg');
const svg=(content)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">'+content+'</svg>';
const icons={
 heart:svg('<path d="M16 29L3 16Q-2 6 7 4Q12 2 16 8Q23-1 29 5Q35 15 16 29Z" fill="#d0443e" stroke="#301f20" stroke-width="2"/><path d="M7 10Q10 5 14 11" fill="none" stroke="#f8ae8f" stroke-width="2"/>'),
 sun:svg('<circle cx="16" cy="16" r="9" fill="#f6bd4f" stroke="#89512c" stroke-width="2"/><path d="M16 1v5M16 26v5M1 16h5M26 16h5M6 6l4 4M22 22l4 4M26 6l-4 4M6 26l4-4" stroke="#f6c566" stroke-width="3"/>'),
 book:svg('<path d="M16 8Q10 3 4 6V28Q12 24 16 29Q20 24 28 28V6Q22 3 16 8Z" fill="#e2b777" stroke="#382a20" stroke-width="2"/><path d="M16 8v20M7 12h6M7 17h6M19 12h6M19 17h6" stroke="#6a4d39" stroke-width="1.5"/>'),
 pack:svg('<path d="M8 10Q6 4 16 4Q26 4 24 10L27 28H5Z" fill="#9b6137" stroke="#312319" stroke-width="2"/><rect x="10" y="16" width="12" height="10" fill="#b88b52" stroke="#4a3525" stroke-width="2"/><rect x="14" y="18" width="4" height="5" fill="#e3c88c"/><path d="M11 8h10" stroke="#e4b978" stroke-width="2"/>'),
 paw:svg('<g fill="#e7bd83" stroke="#4e352a" stroke-width="1.3"><ellipse cx="16" cy="22" rx="10" ry="7"/><ellipse cx="5" cy="12" rx="3" ry="4"/><ellipse cx="12" cy="7" rx="3" ry="4"/><ellipse cx="20" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="12" rx="3" ry="4"/></g>'),
 map:svg('<path d="M3 6L12 3L21 7L29 3V25L20 29L12 25L3 29Z" fill="#d8bf8e" stroke="#3d2c1d" stroke-width="1.8"/><path d="M12 4v21M21 7v21" stroke="#836544" stroke-width="1.6"/><circle cx="21" cy="16" r="3" fill="#ba5949"/>'),
 gear:svg('<g shape-rendering="geometricPrecision"><g fill="#d3ab68" stroke="#3a2a20" stroke-width="1.15" stroke-linejoin="round">'+
  Array.from({length:8},(_,i)=>'<path d="M12.5 7.6l.9-5h5.2l.9 5z" transform="rotate('+(i*45)+' 16 16)"/>').join('')+
  '<circle cx="16" cy="16" r="10.4"/></g><path d="M8 14a8.3 8.3 0 0 1 11-5.8" fill="none" stroke="#f4daa1" stroke-width="1.5" stroke-linecap="round"/><path d="M24 17a8.2 8.2 0 0 1-10.5 6.9" fill="none" stroke="#987040" stroke-width="1.5" stroke-linecap="round"/><circle cx="16" cy="16" r="5.1" fill="#342a22" stroke="#f0cc85" stroke-width="1.5"/></g>'),
 hands:svg('<g shape-rendering="geometricPrecision" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3 29v-3.8l-6.9-7.1c-1.9-2 .1-4.5 2.3-3l3.4 2.9L9.2 7.2c-.2-2.4 3-2.8 3.3-.5l.9 7.2-.2-10c0-2.2 3.3-2.3 3.4 0l.5 9.7.7-8.8c.2-2.1 3.4-1.9 3.3.3l-.3 9 1.4-6c.5-2.1 3.3-1.4 3 .7l-1.1 9.1c-.4 3.1-1.8 5.6-3.8 7.5V29z" fill="#dcaa81" stroke="#4a3024" stroke-width="1.5"/><path d="M5.8 16.5l4.6 4c1.3.6 2.5 1.6 2.8 3M14.2 17.6c2.4-1 4.8-.7 6.3.6M11.2 6.9l.7 6.6m3-9 .4 7.6" fill="none" stroke="#f2c7a2" stroke-width="1.1"/><path d="M11.2 26.1h9.3l.2 3.3H11z" fill="#9c764a" stroke="#4a3024" stroke-width="1.2"/><path d="M12.4 27.2H19" stroke="#e1bc7b" stroke-width=".9"/></g>'),
 axe:svg('<path d="M18 5L21 7L9 30L6 28Z" fill="#95643d" stroke="#3b291e" stroke-width="2"/><path d="M18 6Q27 2 30 6L27 13L30 18Q21 19 17 14Z" fill="#abb9b7" stroke="#465358" stroke-width="2"/>'),
 pickaxe:svg('<path d="M18 8L21 9L12 29L9 28Z" fill="#997048"/><path d="M3 6Q17 1 30 10L28 14Q19 9 13 12L5 15Z" fill="#b3bdbe" stroke="#465358" stroke-width="2"/>'),
 shovel:svg('<path d="M18 10L20 11L13 29L10 28Z" fill="#996640"/><path d="M10 2H23L26 10L19 18L11 13Z" fill="#a6b2b3" stroke="#405059" stroke-width="2"/>'),
 rod:svg('<path d="M8 29Q17 5 27 3" stroke="#b88953" stroke-width="3" fill="none"/><path d="M27 3Q30 16 26 24" stroke="#d8d6b8" stroke-width="1" fill="none"/><circle cx="12" cy="22" r="5" fill="#aab4b1" stroke="#4c565a" stroke-width="2"/><circle cx="26" cy="27" r="3" fill="#c64c3d"/>'),
 net:svg('<path d="M15 18L19 19L8 31L6 28Z" fill="#997047"/><ellipse cx="20" cy="11" rx="9" ry="9" fill="#b7d1a577" stroke="#d0bb83" stroke-width="3"/><path d="M12 11h16M20 2v18M13 6l14 10M27 6l-14 10" stroke="#efe1bd" stroke-width=".8"/>'),
 torch:svg('<path d="M15 14h5L19 30h-5Z" fill="#ae8052"/><path d="M17 2Q26 8 21 17Q16 22 11 16Q9 11 17 2Z" fill="#e47d33"/><path d="M18 7Q22 12 18 17Q14 18 15 13Z" fill="#ffe27b"/>'),
 berries:svg('<circle cx="10" cy="20" r="6" fill="#c7464e" stroke="#5c242b" stroke-width="1.7"/><circle cx="21" cy="20" r="6" fill="#b93643" stroke="#5c242b" stroke-width="1.7"/><circle cx="16" cy="12" r="6" fill="#cf4651" stroke="#5c242b" stroke-width="1.7"/><path d="M16 7Q21 1 26 5L19 11Z" fill="#709f55"/>'),
 mushroom:svg('<path d="M13 15H20V29H13Z" fill="#e5cf9e" stroke="#4e392a" stroke-width="1.5"/><path d="M3 16Q4 3 16 3Q28 3 29 16Z" fill="#b94b3b" stroke="#4c3029" stroke-width="2"/><circle cx="10" cy="10" r="3" fill="#f5dba6"/><circle cx="23" cy="11" r="3" fill="#f5dba6"/>')

};
const imageCache=new Map();
window.__v127ToolIcon=function(id){
 if(id==='hands')return icons.hands;
 try{
  if(['axe','pickaxe','shovel','torch','rod','net'].includes(id)){
   if(!imageCache.has(id))imageCache.set(id,engine.toolCanvas(id).toDataURL('image/png'));
   return '<img class="rpg-item-art" src="'+imageCache.get(id)+'" alt="" draggable="false">';
  }
 }catch(e){}
 return icons[id]||icons.axe;
};
const el=document.createElement('div');el.id='v127Root';
el.innerHTML=[
 '<div class="v127-head"><button type="button" class="v127-portrait" aria-label="Find Haigen on the map"><canvas width="68" height="68" id="v127Portrait"></canvas></button>',
 '<div class="v127-portrait-name">Haigen</div><div class="v127-vitals">',
 ['Health','Sleep','Food','Mana'].map(name=>'<div class="v127-life" role="meter" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="100"><div class="v127-life-fill" id="vital'+name+'"></div><span>'+name+'</span></div>').join(''),
 '</div><div class="v127-vitals v127-vale-vitals" id="v127ValeVitals" hidden>',
 ['Health','Sleep','Food','Mana'].map(name=>'<div class="v127-life" role="meter" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="100"><div class="v127-life-fill" id="valeVital'+name+'"></div><span>'+name+'</span></div>').join(''),
 '</div></div>',
 '<div class="v127-period v127-framed">',icons.sun,'<span id="v127Day">Day 1 · Morning</span></div>',
 '<section class="v127-vale-guide" id="v127ValeGuide" aria-label="Mothlight Vale" hidden>',
 '<canvas id="v127ValeMap" width="128" height="80" aria-label="Overview of Mothlight Vale: gold diamond marks the return arch" role="img" hidden></canvas>',
 '<div class="v127-vale-guide-text"><strong>Mothlight Vale</strong><span id="v127ValeStatus"></span><small id="v127ValeReturn"></small></div></section>',
 '<div class="v127-companions"><div class="v127-companion v127-framed"><i class="v127-companion-mark"></i><span>Skölli · <em>Fox</em></span></div><div class="v127-companion v127-framed"><i class="v127-companion-mark"></i><span>Dylan · <em>Rabbit</em></span></div></div>',
 '<section class="v127-quest v127-framed" id="v127Quest"><button type="button" class="v127-quest-toggle" aria-label="Toggle quest objectives" id="v127QuestToggle">−</button><h3>The Silent Pond</h3><ul id="v127QuestList"></ul></section>',
 '<div class="v127-mini"><button class="v127-mini-overview" type="button" data-action="mapBtn" aria-label="Open world map" aria-haspopup="dialog" title="Open world map"></button><span class="v127-north">N</span><canvas width="112" height="112" id="v127MiniCanvas"></canvas><span class="v127-mini-marker"></span><div class="v127-map-control"><button type="button" aria-label="Zoom minimap in" id="v127ZoomIn">+</button><button type="button" aria-label="Zoom minimap out" id="v127ZoomOut">−</button></div></div>',
 '<nav class="v127-utilities" aria-label="Adventure tools">',
 '<button class="v127-utility" data-action="journalBtn" aria-label="Journal">',icons.book,'</button>',
 '<button class="v127-utility" data-action="packBtn" aria-label="Backpack">',icons.pack,'</button>',
 '<button class="v127-utility" data-action="mapBtn" aria-label="Map">',icons.map,'</button></nav>',
 '<button class="v127-gear" id="v127Gear" type="button" aria-label="Adventure menu" aria-controls="v127Settings" aria-expanded="false">',icons.gear,'</button>',
 '<aside class="v127-settings v127-framed" id="v127Settings" aria-label="Adventure menu"><h3>Adventure Menu</h3>',
 '<div class="v127-settings-grid">',
 '<button data-action="modeBtn">🎮 Take control</button>',
 '<button data-action="storyBtn">📜 Quest</button>',
 '<button data-action="craftBtn">🔨 Craft & Build</button>',
 '<button data-action="eatBtn">🍎 Eat</button>',
 '<button data-action="healBtn">🌿 Heal</button>',
 '<button data-action="restBtn">💤 Rest</button>',
 '<button data-action="cookBtn">🍲 Cook</button>',
 '<button data-action="mailBtn">✉️ Notes</button>',
 '<button data-action="callBtn">🦊 Friends</button>',
 '<button data-action="familyFordBtn">🫧 Family outing</button>',
 '<button data-action="haigenTalkBtn">💬 Talk to Haigen</button>',
 '<button data-action="ravenPostBtn">🐦‍⬛ Raven Post</button>',
 '<button data-action="haigenLookoutBtn">🌲 Lookout</button>',
 '<button data-action="styleBtn">🎨 Appearance</button>',
 '<button type="button" id="v127Sound">Sound: off</button>',
 '<button type="button" id="v127SteeringHand">Stick: centre</button>',
 '</div>',
 '<details class="v127-advanced"><summary>⚙️ Extra settings</summary>',
 '<button data-action="helpBtn">Controls & Help</button>',
 '<button data-action="artBtn">World appearance</button>',
 '<button data-action="devKitBtn">🧰 Developer testing</button>',
 '<button type="button" id="v127ToggleCoords">📍 Show coordinates</button>',
 '<button type="button" id="v127ImpactCamera">Camera impact: subtle</button>',
 '</details>',
 '<button id="v127CloseSettings">Close menu</button></aside>'
].join('');
document.body.appendChild(el);
const vitalStyle=document.createElement('style');
vitalStyle.textContent=`
#v127Root .v127-vitals{display:grid;gap:3px}
#v127Root .v127-vitals .v127-life{position:relative;margin:0;box-sizing:border-box;width:100%;height:19px}
#v127Root .v127-vitals span{position:absolute;inset:0;display:grid;place-items:center;color:white;font:bold 10px Georgia;text-shadow:0 1px 2px black}
#v127Root .v127-vitals .v127-life-fill{background:linear-gradient(var(--light),var(--dark))}
#v127Root .v127-vitals .critical{background:linear-gradient(#ef7768,#941e20)}
#v127Root .v127-life:has(.critical){border-color:#d94444}
@media(max-width:1100px){#v127Root .v127-vitals{gap:2px}#v127Root .v127-vitals .v127-life{height:14px}#v127Root .v127-vitals span{font-size:9px}}
`;
document.head.appendChild(vitalStyle);
const badge=new Image();badge.onload=()=>{window.__v127PortraitReady=false};badge.src='./haigen-badge.png';
const vitals=[['Health','health','#adf073','#257f43',100],['Sleep','energy','#8ed4ff','#2456a4',100],['Food','hunger','#ffc56a','#b85b18',100],['Mana','mana','#d7a4ff','#7135a4',10]];

const coordsToggle=$('v127ToggleCoords');
function syncCoordsToggleLabel(){
 const on=!!window.__haigenCoordsVisible?.();
 coordsToggle.textContent=on?'📍 Hide coordinates':'📍 Show coordinates';
 coordsToggle.setAttribute('aria-pressed',String(on));
}
coordsToggle.addEventListener('click',()=>{
 window.__haigenSetCoordsVisible?.(!window.__haigenCoordsVisible?.());
 syncCoordsToggleLabel();
});
syncCoordsToggleLabel();
// V217: portrait acts as a camera locator, not a teleport.
const haigenPortrait=el.querySelector('.v127-portrait');
haigenPortrait.style.cursor='pointer';
haigenPortrait.style.pointerEvents='auto';
const focusHaigen=()=>window.__v127Bridge?.focusHaigen?.();
haigenPortrait.addEventListener('click',focusHaigen);
// Keep the iPad landscape readable, while allowing the full objective panel
// to open from its large + target. Desktop keeps the quest visible.
if(window.innerWidth<=1100){
 $('v127Quest').dataset.collapsed='true';
 $('v127QuestToggle').textContent='+';
}
el.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
 const existing=$(button.dataset.action);if(existing)existing.click();
 setMenuOpen(false);
}));
// Start centred even for existing saves with the old left/right-only preference.
const steeringHand=$('v127SteeringHand'),steeringKey='haigen.phoneSteeringPosition';
const steeringPositions=['centre','right','left'];
let steeringPosition='centre';
try{const saved=localStorage.getItem(steeringKey);if(steeringPositions.includes(saved))steeringPosition=saved}catch(_){}
function renderSteeringHand(){
 document.body.classList.toggle('v127-steer-centre',steeringPosition==='centre');
 document.body.classList.toggle('v127-steer-right',steeringPosition==='right');
 steeringHand.textContent='Stick: '+steeringPosition;
 steeringHand.setAttribute('aria-label','Steering stick: '+steeringPosition+'. Tap to change.');
}
steeringHand.addEventListener('click',()=>{
 steeringPosition=steeringPositions[(steeringPositions.indexOf(steeringPosition)+1)%steeringPositions.length];
 try{localStorage.setItem(steeringKey,steeringPosition)}catch(_){}
 renderSteeringHand();
});
renderSteeringHand();
const soundSetting=$('v127Sound');
function refreshSoundSetting(){
 const source=$('soundBtn');
 const mode=source?.getAttribute('aria-label')?.replace('Sound mode: ','')||'off';
 const label='Sound: '+(mode==='environmental ambience'?'ambience':mode);
 if(soundSetting.textContent!==label)soundSetting.textContent=label;
 soundSetting.setAttribute('aria-pressed',String(mode!=='off'));
}
soundSetting.addEventListener('click',()=>{$('soundBtn')?.click();refreshSoundSetting()});
const impactSetting=$('v127ImpactCamera');
function renderImpactSetting(){
 const mode=engine.impactCameraMode?.()??0;
 impactSetting.textContent='Camera impact: '+['off','subtle','standard'][mode];
 impactSetting.setAttribute('aria-label',impactSetting.textContent+'. Tap to change.');
}
impactSetting.addEventListener('click',()=>{engine.cycleImpactCamera?.();renderImpactSetting()});
renderImpactSetting();
function setMenuOpen(open){
 $('v127Settings').classList.toggle('open',open);
 $('v127Gear').setAttribute('aria-expanded',String(open));
 if(open){engine.silenceWorldToast?.();el.querySelector('[data-action="modeBtn"]').textContent=$('modeBtn').textContent;}
}
function dismissMenu(){setMenuOpen(false);$('v127Gear').focus()}
$('v127Gear').onclick=()=>setMenuOpen(!$('v127Settings').classList.contains('open'));
$('v127CloseSettings').onclick=dismissMenu;
el.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('v127Settings').classList.contains('open')){
  e.preventDefault();e.stopPropagation();dismissMenu();
 }
});
$('v127QuestToggle').onclick=()=>{
 const quest=$('v127Quest'),collapsed=quest.dataset.collapsed!=='true';
 quest.dataset.collapsed=String(collapsed);
 $('v127QuestToggle').textContent=collapsed?'+':'−';
};
// Extra food counters live in the Backpack, not on the tool hotbar.
const toast=$('toast');
if(toast&&typeof MutationObserver!=='undefined'){
 const clean=()=>{
  const raw=toast.textContent||'';
  const plain=raw.replace(/\p{Extended_Pictographic}\uFE0F?/gu,'').replace(/\s{2,}/g,' ').trim();
  if(plain!==raw)toast.textContent=plain;
 };
 new MutationObserver(clean).observe(toast,{childList:true,subtree:true,characterData:true});
}
// Readable touch verbs and controller hints share the existing X/RT buttons.
const campActionButtons=['interactBtn','useBtn'].map((id,i)=>{
 const button=$(id);
 if(!button)return null;
 const icon=document.createElement('span'),label=document.createElement('span'),key=document.createElement('kbd');
 icon.className='action-glyph';icon.setAttribute('aria-hidden','true');
 label.className='action-verb';
 key.className='action-key';key.setAttribute('aria-hidden','true');key.textContent=i?'RT':'X';
 button.replaceChildren(icon,label,key);button.classList.add('action-rune');
 return {button,icon,label,key,id,last:'',art:''};
});
function refreshCampActionButtons(){
 const info=engine.actionButtons?.();
 if(!info)return;
 const controller=Array.from(navigator.getGamepads?.()||[]).some(p=>p?.connected);
 const [interaction,tool]=campActionButtons;
 function paintAction(a,label,art,marked,inactive){
  if(!a)return;
  a.key.hidden=!controller;
  const stamp=label+'|'+marked+'|'+inactive;
  if(stamp!==a.last){
   a.last=stamp;a.label.textContent=label;
   a.button.setAttribute('aria-label',label);
   a.button.setAttribute('aria-disabled',String(inactive));
   a.button.classList.toggle('is-ready',marked);
  }
  if(art!==a.art){a.art=art;a.icon.innerHTML=icons[art]||icons.hands;}
 }
 paintAction(interaction,info.verb,info.cue,info.verb!=='Interact',false);
 paintAction(tool,info.toolDisabled?'Tools unavailable':info.secondary,info.tool,!!info.toolReady,info.toolDisabled);
}
let radius=550,lastMini=0,lastDraw=0,lastStage=-1,lastHP=-1,lastDay='';
$('v127ZoomIn').onclick=()=>{radius=Math.max(200,radius*.72);lastMini=0};
$('v127ZoomOut').onclick=()=>{radius=Math.min(1500,radius*1.38);lastMini=0};
const questSteps=[['Investigate the pond',2],['Find the source of the blockage',4],['Restore the stream flow',6]];
function portrait(){
 const canvas=$('v127Portrait'),g=canvas.getContext('2d'),art=engine.portrait();
 g.clearRect(0,0,68,68);
 if(badge.complete&&badge.naturalWidth){const side=Math.min(badge.naturalWidth,badge.naturalHeight);g.drawImage(badge,(badge.naturalWidth-side)/2,(badge.naturalHeight-side)/2,side,side,0,0,68,68);return true}
 if(art&&art.naturalWidth>=48&&art.naturalHeight>=72){
  g.imageSmoothingEnabled=false;g.drawImage(art,0,0,48,51,-1,-10,71,86);
  return true;
 }
 g.fillStyle='#937a58';g.fillRect(0,0,68,68);g.fillStyle='#29251f';g.font='bold 33px Georgia';g.fillText('H',23,45);
 return false;
}
// The Midgard terrain sampler is static for exact world coordinates. Cache only
// the last opaque ground image; dynamic markers and the existing refresh cadence
// are always redrawn. Exact centre/radius/size/sampler identity invalidates it.
let miniGround=null,miniGroundKey=null;
function minimap(state,now){
 if(now<lastMini)return;lastMini=now+1300;
 const cv=$('v127MiniCanvas'),g=cv.getContext('2d'),cells=28,unit=cv.width/cells,at=state.mapFocus||state;
 const key=[at.x,at.y,radius,cv.width,cv.height,engine.terrain];
 const reusable=cv.width===cv.height&&cv.width>0&&Number.isFinite(at.x)&&Number.isFinite(at.y);
 if(reusable&&miniGroundKey&&key.every((v,i)=>Object.is(v,miniGroundKey[i]))){
  g.drawImage(miniGround,0,0);
 }else{
  miniGroundKey=null;
  let valid=reusable;
  for(let row=0;row<cells;row++)for(let col=0;col<cells;col++){
   const wx=at.x+(col+.5-cells/2)*2*radius/cells;
   const wy=at.y+(row+.5-cells/2)*2*radius/cells;
   let rgb=[75,115,75];
   try{rgb=engine.terrain(wx,wy)}catch(e){valid=false;}
   if(!Array.isArray(rgb)||rgb.length<3||!rgb.slice(0,3).every(Number.isFinite))valid=false;
   g.fillStyle=Array.isArray(rgb)?'rgb('+rgb.slice(0,3).map(n=>Math.max(0,Math.min(255,Math.round(n)))).join(',')+')':'#5e8863';
   g.fillRect(col*unit,row*unit,Math.ceil(unit),Math.ceil(unit));
  }
  if(valid){
   if(!miniGround)miniGround=document.createElement('canvas');
   if(miniGround.width!==cv.width||miniGround.height!==cv.height){miniGround.width=cv.width;miniGround.height=cv.height;}
   miniGround.getContext('2d').drawImage(cv,0,0);
   miniGroundKey=key;
  }
 }
 const hx=56+(1500-at.x)/radius*56,hy=56+(1500-at.y)/radius*56;
 if(hx>0&&hy>0&&hx<112&&hy<112){g.fillStyle='#211c18';g.fillRect(hx-4,hy-4,8,8);g.fillStyle='#ffdb8e';g.fillRect(hx-3,hy-3,6,6)}
 const discovered=window.__gloamQA?.();
 if(discovered?.discovered){const bx=56+(discovered.position.x-at.x)/radius*56,by=56+(discovered.position.y-at.y)/radius*56;
  if(bx>3&&bx<109&&by>3&&by<109){g.beginPath();g.arc(bx,by,4,0,Math.PI*2);g.fillStyle=discovered.defeated?'#667b62':'#ab5484';g.fill();g.strokeStyle='#f4deb6';g.lineWidth=1;g.stroke();}}
 g.beginPath();g.moveTo(56,45);g.lineTo(48,64);g.lineTo(56,60);g.lineTo(64,64);g.closePath();g.fillStyle='#fff4da';g.fill();g.strokeStyle='#21211d';g.lineWidth=1.5;g.stroke();
}
const valeMapPalette={boundary:'#26362c',meadow:'#48694a',bank:'#9a8d62',water:'#295563'};
const valeHud=$('v127ValeGuide'),valeVitals=$('v127ValeVitals'),valeMap=$('v127ValeMap');
const valeStatus=$('v127ValeStatus'),valeReturn=$('v127ValeReturn');
let valeMapBase=null,valeMapSize='',valeActive=false;
function paintValeMap(v,terrain=engine.valeTerrain){
 const w=Number(v.width),h=Number(v.height);
 const p=[v.x,v.y].every(Number.isFinite),gate=v.gate;
 const ready=typeof terrain==='function'&&w>0&&h>0&&p&&gate&&[gate.x,gate.y].every(Number.isFinite);
 valeMap.hidden=!ready;
 if(!ready)return;
 const cv=valeMap,g=cv.getContext('2d');
 const z=Math.min(cv.width/w,cv.height/h),left=(cv.width-w*z)/2,top=(cv.height-h*z)/2;
 const key=w+'x'+h;
 if(key!==valeMapSize){
  valeMapBase=document.createElement('canvas');valeMapBase.width=cv.width;valeMapBase.height=cv.height;
  const base=valeMapBase.getContext('2d');
  base.fillStyle=valeMapPalette.boundary;base.fillRect(0,0,cv.width,cv.height);
  for(let i=0;i<64;i++)for(let j=0;j<40;j++){
   const x=(i+.5)*w/64,y=(j+.5)*h/40;
   base.fillStyle=valeMapPalette[terrain(x,y)]||valeMapPalette.boundary;
   base.fillRect(Math.floor(left+i*w*z/64),Math.floor(top+j*h*z/40),Math.ceil(w*z/64)+1,Math.ceil(h*z/40)+1);
  }
  valeMapSize=key;
 }
 g.drawImage(valeMapBase,0,0);
 function mark(at,r,fill){
  const x=left+at.x*z,y=top+at.y*z;
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
  g.strokeStyle='#182821';g.lineWidth=2;g.stroke();g.fillStyle=fill;g.fill();
 }
 mark(gate,4.5,'#ffce73');mark(v,3.5,'#f7ffec');
}
function showNeeds(scope,needs,manaMax,verbose=false){
 for(const [name,key,light,dark,defaultMax] of vitals){
  const fill=$(scope+name),meter=fill.parentElement, max=key==='mana'?manaMax:defaultMax;
  const value=needs[key],known=Number.isFinite(value);
  const raw=known?Math.max(0,Math.min(max,value)):0;
  const pct=raw/max*100,read=Number.isInteger(raw)?raw:Math.round(raw*10)/10;
  fill.style.width=pct+'%';fill.style.setProperty('--light',light);fill.style.setProperty('--dark',dark);fill.classList.toggle('critical',known&&pct<=20);
  if(known)meter.setAttribute('aria-valuenow',String(Math.round(pct)));else meter.removeAttribute('aria-valuenow');
  if(verbose){
   const value=known?read+'/'+max:'not available';
   meter.setAttribute('aria-valuetext',value);
   meter.lastElementChild.textContent=name+' '+(known?Math.round(pct)+'%':'—');
  }
  meter.title=name+': '+(known?Math.round(raw)+'/'+max:'not available');
 }
}
function refreshValeHud(state){
 const basin=state.scene==='basin',v=basin?state.basin:state.scene==='vale'?state.vale:null,wasVale=valeActive;
 valeActive=!!v;
 if(!v){
  if(wasVale){
   document.body.classList.remove('v127-vale','v127-portal-switch');
   delete el.dataset.valeSibling;
   valeHud.hidden=valeVitals.hidden=true;
   for(const [i,badge] of [...el.querySelectorAll('.v127-sibling-badge > .v127-portrait')].entries()){
    const name=i?'Inca':'Haigen';badge.disabled=false;badge.title='Control '+name;badge.setAttribute('aria-label','Control '+name);
   }
   for(const strip of el.querySelectorAll('.v127-sibling-badges'))strip.setAttribute('aria-label','Choose a sibling');
   lastMini=0;
  }
  return false;
 }
 const who=state.controlledSibling==='inca'?'inca':'haigen',name=who==='inca'?'Inca':'Haigen';
 document.body.classList.add('v127-vale');document.body.classList.toggle('v127-portal-switch',!basin);el.dataset.valeSibling=who;
 const place=basin?'Dunewatch Basin':'Mothlight Vale';
 valeHud.setAttribute('aria-label',place);valeHud.querySelector('strong').textContent=place;
 valeMap.setAttribute('aria-label',place+' overview');
 valeHud.hidden=valeVitals.hidden=false;
 for(const [i,badge] of [...el.querySelectorAll('.v127-sibling-badge > .v127-portrait')].entries()){
  const sibling=i?'Inca':'Haigen',active=(i===1)===(who==='inca');
  badge.disabled=basin;
  badge.title=basin?sibling+' · '+place:active?sibling+' · '+place:'Control '+sibling+' in Midgard';
  badge.setAttribute('aria-label',basin?sibling+' in '+place:'Control '+sibling);
 }
 for(const strip of el.querySelectorAll('.v127-sibling-badges'))strip.setAttribute('aria-label',basin?'Sibling in '+place:'Choose a sibling');
 valeVitals.setAttribute('aria-label',name+'’s needs');
 const stats=state.siblings?.[who]??(who==='haigen'?state:{});
 showNeeds('valeVital',stats,stats.manaMax>0?stats.manaMax:(who==='inca'?100:10),true);
 const status=typeof v.status==='string'&&v.status?v.status:'Exploring';
 const hint=basin?'Return via Saltglass Pass':v.canReturn?'Walk or tap through the arch':'Return through the arch';
 if(valeStatus.textContent!==status)valeStatus.textContent=status;
 if(valeReturn.textContent!==hint)valeReturn.textContent=hint;
 paintValeMap(v,basin?engine.basinTerrain:engine.valeTerrain);
 return true;
}
function tick(){
 const now=performance.now();
 if(now-lastDraw>180){lastDraw=now;
  try{
   refreshCampActionButtons();
   if($('v127Settings').classList.contains('open'))refreshSoundSetting();
   const state=engine.snapshot(),hp=Math.min(100,Math.max(0,Number(state.health)||0));
   const inVale=refreshValeHud(state);
   if(!inVale)for(const [name,key,light,dark,max] of vitals){
    const fill=$('vital'+name),raw=Math.max(0,Number(state[key])||0),pct=Math.min(100,raw/max*100);
    fill.style.width=pct+'%';fill.style.setProperty('--light',light);fill.style.setProperty('--dark',dark);fill.classList.toggle('critical',pct<=20);
    fill.parentElement.setAttribute('aria-valuenow',String(Math.round(pct)));
    fill.parentElement.title=name+': '+Math.round(raw)+'/'+max;
   }
   const day='Day '+state.day+' · '+state.phase;
   if(day!==lastDay){$('v127Day').textContent=day;lastDay=day}
   // Retired Silent Pond objectives should never occupy the active HUD.
   // Live story state uses oldStreamQuestRetired; stage>=6 remains the archive complete gate.
   const questComplete=!!state.oldStreamQuestRetired||state.stage>=6;
   $('v127Quest').style.display=questComplete?'none':'';
   if(state.stage!==lastStage){
    lastStage=state.stage;
    $('v127QuestList').innerHTML=questComplete?'':questSteps.filter(([,step])=>state.stage<step).map(([title])=>'<li><span class="v127-checkbox"></span><span>'+title+'</span></li>').join('');
   }
   if(!inVale)minimap(state,now);
   if(!window.__v127PortraitReady)window.__v127PortraitReady=portrait();
   window.__v127UIReady=true;
   window.__v127UISnapshot={version:128,health:hp,stage:state.stage,miniRadius:radius};
  }catch(e){window.__v127UIError=String(e)}
 }
 requestAnimationFrame(tick);
}
engine.refreshTools();
requestAnimationFrame(tick);
} 
 // Canonical boot may wait briefly for its local save lease. Preview builds
 // still initialize inline; canonical add-ons keep their script order.
 if(window.__haigenGameBoot)window.__haigenGameBoot.then(install);
 else install();
})();
