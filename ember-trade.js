(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenEmberTrade=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const HINGE_PRICE=4,RATION_PRICE=2,STOCK_LIMIT=3,PANTRY_LIMIT=24,CRAFT_MS=7600,MAX=1000000000;
 const int=(n,cap=MAX)=>Number.isSafeInteger(n)&&n>=0&&n<=cap;
 const safe=(n,cap=MAX)=>Number.isFinite(n)?Math.max(0,Math.min(cap,Math.floor(n))):0;
 function clean(raw){
  const r=raw?.version===1?raw:{};
  const job=r.active===true&&r.reserved===true;
  return {version:1,active:r.active===true,gold:safe(r.gold),hinges:safe(r.hinges,job?STOCK_LIMIT-1:STOCK_LIMIT),
   reserved:job,elapsed:job?safe(r.elapsed,CRAFT_MS-1):0,
   crafted:safe(r.crafted),sold:safe(r.sold),rationsBought:safe(r.rationsBought)};
 }
 function wants(l,work){
  return !!(l?.active&&work&&(l.reserved||(l.hinges<STOCK_LIMIT&&work.bars>0)));
 }
 function beforeNextCharge(l,work,crew){
  // Protect a set already on the bench. In a shortage turn finished bars into goods
  // before spending more raw ore. Full racks and inactive markets never block work.
  return !!(work?.phase==='idle'&&wants(l,work)&&(l.reserved||crew?.provisions===0));
 }
 function tick(l,work,dt,ready){
  if(!wants(l,work)||work.phase!=='idle'||!ready||!Number.isFinite(dt)||dt<=0)return false;
  if(!l.reserved){
   if(!int(work.bars)||work.bars===0||l.hinges>=STOCK_LIMIT)return false;
   work.bars--;l.reserved=true;l.elapsed=0;
  }
  // Reopening a save only restores elapsed work; no clock-time or duplicate bar debit.
  l.elapsed+=Math.min(dt,50);
  if(l.elapsed<CRAFT_MS)return false;
  l.hinges++;l.reserved=false;l.elapsed=0;l.crafted=Math.min(MAX,l.crafted+1);return true;
 }
 function playerHinges(player){return player?.emberHinges??0;}
 function canBuy(l,player,wallet){
  const owned=playerHinges(player);
  return !!(l?.active&&l.hinges>0&&int(l.hinges,STOCK_LIMIT)&&int(l.gold,MAX-HINGE_PRICE)&&
   int(wallet?.purse)&&wallet.purse>=HINGE_PRICE&&int(owned,MAX-1));
 }
 function canSell(l,player,wallet,crew){
  return !!(l?.active&&int(l.gold)&&l.gold>=RATION_PRICE&&int(player?.food)&&player.food>0&&
   int(wallet?.purse,MAX-RATION_PRICE)&&int(crew?.provisions,PANTRY_LIMIT-1));
 }
 function buy(l,player,wallet){
  if(!canBuy(l,player,wallet))return false;
  l.hinges--;wallet.purse-=HINGE_PRICE;l.gold+=HINGE_PRICE;
  player.emberHinges=playerHinges(player)+1;l.sold=Math.min(MAX,l.sold+1);return true;
 }
 function sell(l,player,wallet,crew){
  if(!canSell(l,player,wallet,crew))return false;
  player.food--;l.gold-=RATION_PRICE;crew.provisions++;wallet.purse+=RATION_PRICE;
  l.rationsBought=Math.min(MAX,l.rationsBought+1);return true;
 }
 return {HINGE_PRICE,RATION_PRICE,STOCK_LIMIT,PANTRY_LIMIT,CRAFT_MS,clean,wants,beforeNextCharge,tick,canBuy,canSell,buy,sell,playerHinges};
});
