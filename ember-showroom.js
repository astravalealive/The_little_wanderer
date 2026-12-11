(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./ember-trade.js'),require('./ember-forge.js'));
 else root.HaigenEmberShowroom=factory(root.HaigenEmberTrade,root.HaigenEmberForge);
})(typeof window!=='undefined'?window:globalThis,(trade,forge)=>{
 'use strict';
 const MAX=1000000000, VERSION=1;
 if(!trade||!forge)throw new Error('Ember trade and forge must load before the showroom.');
 const catalog=Object.freeze([
  {id:'axe',name:'Axe',group:'tools',price:3,bars:1,cap:2},
  {id:'shovel',name:'Shovel',group:'tools',price:3,bars:1,cap:2},
  {id:'pickaxe',name:'Pickaxe',group:'tools',price:4,bars:1,cap:2},
  {id:'bow',name:'Bow',group:'weapons',price:6,bars:1,cap:1},
  {id:'crossbow',name:'Thornwood crossbow',group:'weapons',price:9,bars:2,cap:1,unlock:'Defeat Gloamjaw'},
  {id:'cookset',name:'Iron cook pot and tripod',group:'camp',price:trade.COOKSET_PRICE}
 ].map(Object.freeze));
 const gear=catalog.filter(item=>item.cap);
 const byId=new Map(catalog.map(item=>[item.id,item]));
 const int=(v,cap=MAX)=>Number.isSafeInteger(v)&&v>=0&&v<=cap;
 function clean(raw){
  // Legacy saves have no fabricated goods. Unknown schemas fail closed at the host.
  const known=raw?.version===VERSION&&raw.disabled!==true;
  const stock=Object.fromEntries(gear.map(item=>{
   const n=known&&Object.hasOwn(raw.stock??{},item.id)?raw.stock[item.id]:0;
   return [item.id,int(n,item.cap)?n:0];
  }));
  const lastRestock=known&&int(raw.lastRestock)?raw.lastRestock:0;
  return {version:VERSION,disabled:raw!=null&&!known,stock,lastRestock};
 }
 function saleStatus(id,{showroom,ledger,player,wallet,atCounter,actor}={}){
  const item=byId.get(id);
  if(!item)return 'unknown-item';
  // Host computes this with current geometry, guest/room state, and actual clerk arrival.
  if(atCounter!==true||actor!=='haigen'||!player||ledger?.active!==true||
     showroom?.version!==VERSION||showroom.disabled!==false)return 'closed';
  if(id==='cookset'){
   if(trade.canBuyCookset(ledger,player,wallet))return 'available';
   if(player.emberCookset)return 'owned';
   if(ledger.cooksetSold===true)return 'sold-out';
  }else{
   if(!player.tools||typeof player.tools!=='object'||Array.isArray(player.tools))return 'inventory-unavailable';
   const owned=player.tools[id]??0;
   if(!int(owned))return 'inventory-unavailable';
   if(owned>0)return 'owned';
   // Preserve the real Gloamjaw progression gate in gloamjaw-v128.js.
   if(id==='crossbow'&&player.gloamBoss?.defeated!==true)return 'progression-locked';
   const n=showroom.stock?.[id];
   if(!int(n,item.cap)||n===0)return 'sold-out';
  }
  if(!int(ledger.gold,MAX-item.price)||!int(wallet?.purse))return 'ledger-unavailable';
  return wallet.purse<item.price?'not-enough-gold':id==='cookset'?'ledger-unavailable':'available';
 }
 function offer(id,context){
  const item=byId.get(id),status=saleStatus(id,context);
  return {id,name:item?.name??'',price:item?.price??0,status};
 }
 function buy(id,context){
  const {showroom,ledger,player,wallet}=context??{};
  const status=saleStatus(id,context);
  if(status!=='available')return {ok:false,status};
  if(id==='cookset'){
   const ok=trade.buyCookset(ledger,player,wallet);
   return {ok,status:ok?'purchased':'ledger-unavailable'};
  }
  const item=byId.get(id);
  // Use the same canonical hotbar slots as crafting; do not auto-equip indoors.
  player.tools[id]=1;
  showroom.stock[id]--;
  wallet.purse-=item.price;
  ledger.gold+=item.price;
  return {ok:true,status:'purchased'};
 }
 function restock(id,showroom,work,ledger,completedJobId){
  // Trusted simulation hook only; caller consumes its single completion transition.
  // No auto-seed, wall-clock restock, or double charge to a hinge already in progress.
  const item=byId.get(id);
  if(!item?.cap||showroom?.version!==VERSION||showroom.disabled!==false||
     !int(completedJobId)||!int(showroom.lastRestock)||completedJobId<=showroom.lastRestock||
     work?.phase!=='idle'||ledger?.active!==true||ledger.reserved===true||
     trade.beforeNextCharge(ledger,work,{provisions:0}))return false;
  const n=showroom.stock?.[id];
  if(!int(n,item.cap-1)||!int(work.bars,forge.BAR_LIMIT)||work.bars<item.bars)return false;
  work.bars-=item.bars;
  showroom.stock[id]=n+1;
  showroom.lastRestock=completedJobId;
  return true;
 }
 return Object.freeze({catalog,clean,offer,buy,restock});
});
