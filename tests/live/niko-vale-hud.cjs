'use strict';
// Focused browser contract: use the production HUD, CSS and sibling layout;
// drive only its read-only engine bridge to cover every need/state deterministically.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=path.resolve(__dirname,'../..');
const url='http://vale-hud.test/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const inline=read('haigen.html').match(/<style id="translucent-panels">([\s\S]*?)<\/style>/)[1];
const fixtures=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/v127-ornate-ui.css"><style>${inline}</style>
<body><div class="hotbar" id="hotbar">Familiar tools</div><div id="ravenPortraits">Birds</div>
<div class="bottom"><div class="joystick"></div><div class="actions"><button id="interactBtn">Interact</button><button id="useBtn">Use</button></div></div>
<button id="modeBtn"></button><button id="mapBtn"></button><div id="toast"></div>
<script>
window.state={scene:'midgard',day:7,phase:'Afternoon',x:1500,y:1500,stage:2,health:89,energy:54,hunger:30,mana:8};
window.__v127Bridge={
 snapshot:()=>window.state,
 refreshTools:()=>{},terrain:()=>[71,100,73],portrait:()=>null,
 valeTerrain:(x,y)=>x<25||y<24?'boundary':x>650?'water':x>590?'bank':'meadow',
 actionButtons:()=>({verb:window.state.scene==='vale'?'Vale projects':'Interact',toolDisabled:window.state.scene==='vale',secondary:'Use',cue:'hands',tool:'hands'})
};
</script>
<script src="/v127-ornate-ui.js"></script>
<script>
const hud=document.querySelector('.v127-head'),hero=hud.querySelector('.v127-portrait'),name=hud.querySelector('.v127-portrait-name');
hud.classList.add('v127-sibling-hud');
const strip=document.createElement('div');strip.className='v127-sibling-badges';
strip.innerHTML='<div class="v127-sibling-badge"><i class="v127-sibling-gold">4</i></div><div class="v127-sibling-badge"><button class="v127-portrait">I</button><b class="v127-portrait-name">Inca</b><i class="v127-sibling-gold">0</i></div>';
strip.firstChild.prepend(hero,name);hud.prepend(strip);
</script></body>`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[320,570],[390,844],[844,390],[1024,768]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(url+'**',r=>{
    const key=new URL(r.request().url()).pathname;
    if(key==='/')return r.fulfill({body:fixtures,contentType:'text/html'});
    if(key==='/v127-ornate-ui.js'||key==='/v127-ornate-ui.css')return r.fulfill({body:read(key.slice(1)),contentType:key.endsWith('.js')?'application/javascript':'text/css'});
    return r.fulfill({status:404,body:'not an asset under test'});
   });
   await page.goto(url);
   await page.waitForFunction(()=>window.__v127UIReady);
   assert.equal(await page.locator('#vitalMana').evaluate(el=>el.style.width),'80%');
   assert.ok(await page.locator('.v127-mini').isVisible());
   assert.ok(await page.locator('#hotbar').isVisible());
   await page.evaluate(()=>Object.assign(state,{
    scene:'vale',controlledSibling:'haigen',
    siblings:{haigen:{health:89,energy:22,hunger:12,mana:7},inca:{health:97,energy:89,hunger:66,mana:59}},
    vale:{status:'Resting at the hearth',canReturn:false,x:340,y:300,width:1200,height:800,gate:{x:90,y:213}}
   }));
   await page.waitForFunction(()=>document.body.classList.contains('v127-vale'));
   assert.equal(await page.locator('.v127-sibling-badge:visible > .v127-portrait-name').allTextContents().then(a=>a.join(',')),'Haigen,Inca');
   assert.equal(await page.getByRole('button',{name:'Control Inca',exact:true}).isEnabled(),true);
   assert.equal(await page.locator('#valeVitalMana').evaluate(el=>el.parentElement.getAttribute('aria-valuetext')),'7/10');
   assert.equal(await page.locator('#valeVitalFood').evaluate(el=>el.parentElement.textContent),'Food 12%');
   assert.ok(await page.locator('#valeVitalFood').evaluate(el=>el.classList.contains('critical')));
   assert.equal(await page.locator('#v127ValeStatus').textContent(),'Resting at the hearth');
   assert.equal(await page.locator('#v127ValeReturn').textContent(),'Return through the arch');
   assert.ok(await page.locator('#v127ValeMap').isVisible());
   assert.ok(await page.locator('#v127ValeMap').evaluate(el=>{
    const pixels=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
    let gold=0,water=0;
    for(let i=0;i<pixels.length;i+=4){if(pixels[i]===255&&pixels[i+1]===206&&pixels[i+2]===115)gold++;if(pixels[i]===41&&pixels[i+1]===85&&pixels[i+2]===99)water++;}
    return gold>5&&water>500;
   }));
   for(const id of ['.v127-mini','#useBtn','#hotbar','#ravenPortraits'])assert.equal(await page.locator(id).isVisible(),false);
   const badge=await page.locator('.v127-sibling-hud').boundingBox(),label=await page.locator('#v127ValeGuide').boundingBox();
   assert.ok(badge.x+badge.width<=label.x&&label.x+label.width<=width,JSON.stringify({width,badge,label}));
   if(process.env.VALE_HUD_SCREEN_DIR)await page.screenshot({path:path.join(process.env.VALE_HUD_SCREEN_DIR,'vale-hud-'+width+'.png')});
   await page.evaluate(()=>{state.controlledSibling='inca';state.vale.status='Gathering materials';state.vale.canReturn=true;});
   await page.waitForFunction(()=>document.querySelector('#v127Root').dataset.valeSibling==='inca'&&document.querySelector('#valeVitalMana').parentElement.getAttribute('aria-valuetext')==='59/100');
   assert.equal(await page.locator('.v127-sibling-badge:visible > .v127-portrait-name').allTextContents().then(a=>a.join(',')),'Haigen,Inca');
   assert.equal(await page.locator('#v127ValeReturn').textContent(),'Walk or tap through the arch');
   await page.evaluate(()=>{state.scene='midgard';delete state.vale;});
   await page.waitForFunction(()=>!document.body.classList.contains('v127-vale'));
   assert.ok(await page.locator('.v127-mini').isVisible());
   assert.equal(await page.locator('.v127-sibling-badge:visible').count(),2);
   assert.ok(await page.locator('#hotbar').isVisible());
   assert.equal(await page.locator('#v127ValeGuide').isVisible(),false);
   assert.equal(await page.locator('#v127ValeVitals').isVisible(),false);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS Vale HUD',width,height,'true meter ranges, two selectable badges, actual map marker, no overlap, truthful controls, Midgard restored');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
