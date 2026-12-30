(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenEmberTrade=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 'use strict';
 const COOKSET_PRICE=4,HINGE_PRICE=4,RATION_PRICE=2,ORE_PRICE=2,ORE_TARGET=3,STOCK_LIMIT=3,PANTRY_LIMIT=24,CRAFT_MS=7600,MAX=1000000000;
 const int=(n,cap=MAX)=>Number.isSafeInteger(n)&&n>=0&&n<=cap;
 const safe=(n,cap=MAX)=>Number.isFinite(n)?Math.max(0,Math.min(cap,Math.floor(n))):0;
 function clean(raw){
  const r=raw?.version===1?raw:{};
  const job=r.active===true&&r.reserved===true;
  return {version:1,active:r.active===true,gold:safe(r.gold),hinges:safe(r.hinges,job?STOCK_LIMIT-1:STOCK_LIMIT),
   reserved:job,elapsed:job?safe(r.elapsed,CRAFT_MS-1):0,
   crafted:safe(r.crafted),sold:safe(r.sold),rationsBought:safe(r.rationsBought),oreBought:safe(r.oreBought),cooksetSold:r.cooksetSold===true};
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
 function canBuyCookset(l,player,wallet){
  return !!(l?.active&&l.cooksetSold!==true&&!player?.emberCookset&&int(l.gold,MAX-COOKSET_PRICE)&&int(wallet?.purse)&&wallet.purse>=COOKSET_PRICE);
 }
 function buyCookset(l,player,wallet){
  if(!canBuyCookset(l,player,wallet))return false;
  wallet.purse-=COOKSET_PRICE;l.gold+=COOKSET_PRICE;l.cooksetSold=true;player.emberCookset='carried';return true;
 }
 function installCookset(player,atFirstFire,l){
  if(!atFirstFire||player?.emberCookset!=='carried'||l?.cooksetSold!==true)return false;
  player.emberCookset='installed';return true;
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
 // The tally purchases real carried ore only while the raw bins are scarce.
 // At low pantry stock keep enough existing dwarf coin to buy one meal.
 function oreReserve(crew){return crew?.provisions<=2?RATION_PRICE:0;}
 function canSellOre(l,work,player,wallet,crew){
  return !!(l?.active&&int(l.gold)&&int(crew?.provisions,PANTRY_LIMIT)&&l.gold>=ORE_PRICE+oreReserve(crew)&&
   int(work?.ore,ORE_TARGET-1)&&int(player?.minerals?.iron)&&player.minerals.iron>0&&
   int(wallet?.purse,MAX-ORE_PRICE)&&int(l.oreBought??0,MAX-1));
 }
 function sellOre(l,work,player,wallet,crew){
  if(!canSellOre(l,work,player,wallet,crew))return false;
  player.minerals.iron--;work.ore++;l.gold-=ORE_PRICE;wallet.purse+=ORE_PRICE;
  l.oreBought=(l.oreBought??0)+1;return true;
 }
 // A single Saltwick trader, never an extra dwarf. Stock rides with the trader and
 // the mountain pays on handover, not when someone merely starts the journey.
 const FISH_RESERVE=8,FOOD_PRICE=2,TRIP_INTERVAL=3,PACE=.11,TURN_BACK_MS=2400;
 const unbounded=100000000;
 function route(points){
  const good=[];
  for(const p of points){const prior=good.at(-1);if(!prior||Math.hypot(prior.x-p.x,prior.y-p.y)>.01)good.push({x:p.x,y:p.y});}
  let end=0;
  const spans=good.slice(1).map((b,i)=>{
   const a=good[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),start=end;
   end+=len;return {a,dx,dy,len,start,end};
  });
  return {spans,total:end};
 }
 function restoreSupply(raw,trail){
  const r=raw?.version===1?raw:{};
  const kind=['outbound','return','unloading'].includes(r.kind)?r.kind:'idle';
  const cargo=kind==='idle'?0:safe(r.cargo,2),sellerGold=safe(r.sellerGold);
  // Historical fish income is retained. Only actual completed purchases
  // consume it; an interrupted return keeps its single purchased fitting.
  const fittingsBought=safe(r.fittingsBought,Math.floor(sellerGold/HINGE_PRICE));
  const fittingsDelivered=safe(r.fittingsDelivered,fittingsBought);
  const fittingsCargo=['return','unloading'].includes(kind)?safe(r.fittingsCargo,Math.min(1,fittingsBought-fittingsDelivered)):0;
  return {version:1,kind:kind==='outbound'&&!cargo?'return':kind,
   distance:kind==='idle'||kind==='unloading'?0:Number.isFinite(r.distance)?Math.max(0,Math.min(trail.total,r.distance)):0,
   cargo,nextDay:safe(r.nextDay,unbounded),sellerGold,delivered:safe(r.delivered),
   fittingWanted:kind==='outbound'&&cargo>0&&r.fittingWanted===true,
   fittingsBought,fittingsDelivered,fittingsCargo,fittingsSeen:safe(r.fittingsSeen,fittingsDelivered),
   returned:safe(r.returned),failed:safe(r.failed),blockedMs:0};
 }
 function suppliesAt(s,trail){
  if(s.kind==='idle'||s.kind==='unloading'||!trail.spans.length)return null;
  const forward=s.kind==='outbound',d=s.distance;
  const v=trail.spans.find(p=>forward?p.end>d:p.end>=d)||trail.spans.at(-1);
  const k=(d-v.start)/v.len,dx=forward?v.dx:-v.dx,dy=forward?v.dy:-v.dy;
  return {x:v.a.x+k*v.dx,y:v.a.y+k*v.dy,
   dir:Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up',
   walking:!s.blockedMs,gait:d,cargo:s.cargo,fittingsCargo:s.fittingsCargo};
 }
 function runSupply(s,trail,dt,daytime,port,market,crew,clear,offered,fishCap,fittingsCap){
  if(!trail.total||!port||!market||!crew||!Number.isFinite(dt)||dt<=0||!Number.isFinite(daytime)||daytime<0)return false;
  const stock=port.stock;
  if(!int(stock.fish,fishCap)||!int(crew.provisions,PANTRY_LIMIT)||!int(market.gold))return false;
  const day=Math.floor(daytime/180),phase=daytime%180;
  if(s.kind==='idle'){
   if(!offered||!market.active||crew.provisions>2||day<s.nextDay||phase<96||phase>=112)return false;
   const batch=Math.min(2,stock.fish-FISH_RESERVE,Math.floor(market.gold/FOOD_PRICE));
   if(batch<1||!clear(trail.spans[0].a.x,trail.spans[0].a.y))return false;
   stock.fish-=batch;s.kind='outbound';s.cargo=batch;s.nextDay=day+TRIP_INTERVAL;
   // Ragnhild's existing loose-brace task consumes a spare fitting above
   // the boat-shed reserve of one. The courier carries this local request.
   s.fittingWanted=int(fittingsCap)&&int(stock.fittings,fittingsCap)&&stock.fittings<=1&&(port.fold?.wear??0)>=2;

   return true;
  }
  if(s.kind==='unloading'){
   let changed=false;
   if(s.cargo&&stock.fish+s.cargo<=fishCap){
    stock.fish+=s.cargo;s.returned=Math.min(MAX,s.returned+s.cargo);s.cargo=0;changed=true;
   }
   if(s.fittingsCargo&&offered&&int(fittingsCap)&&int(stock.fittings,fittingsCap)&&stock.fittings+s.fittingsCargo<=fittingsCap){
    stock.fittings+=s.fittingsCargo;s.fittingsDelivered+=s.fittingsCargo;s.fittingsCargo=0;changed=true;
   }
   if(!s.cargo&&!s.fittingsCargo){s.kind='idle';return true;}
   return changed;
  }
  const outgoing=s.kind==='outbound',stride=Math.min(dt,50)*PACE;
  const current=suppliesAt(s,trail);
  const v=trail.spans.find(p=>outgoing?p.end>s.distance:p.end>=s.distance)||trail.spans.at(-1);
  const next=outgoing?Math.min(v.end,s.distance+stride):Math.max(v.start,s.distance-stride);
  // Rounding or exact waypoint equality must never stick on a corner on return.
  const nextDistance=!outgoing&&next===s.distance&&next>0?Math.max(0,next-.001):next;
  const target=suppliesAt({...s,distance:nextDistance},trail);
  if(!clear(target.x,target.y)||!clear((current.x+target.x)/2,(current.y+target.y)/2)){
   s.blockedMs=Math.min(TURN_BACK_MS,s.blockedMs+Math.min(dt,50));
   if(outgoing&&s.blockedMs>=TURN_BACK_MS){s.kind='return';s.fittingWanted=false;s.blockedMs=0;s.failed=Math.min(MAX,s.failed+1);return true;}
   return false; // A blocked return keeps cargo and never teleports through a barrier.
  }
  s.blockedMs=0;s.distance=nextDistance;
  if(outgoing&&s.distance===trail.total){
   const total=s.cargo*FOOD_PRICE;
   if(s.cargo&&market.active&&market.gold>=total&&crew.provisions+s.cargo<=PANTRY_LIMIT&&s.sellerGold<=MAX-total){
    market.gold-=total;s.sellerGold+=total;crew.provisions+=s.cargo;
    s.delivered=Math.min(MAX,s.delivered+s.cargo);s.cargo=0;
    // Pay for one existing Forge hinge set from actually earned fish gold.
    // Keep a set for local Forge needs; no player purse or inventory involved.
    if(s.fittingWanted&&int(market.hinges,STOCK_LIMIT)&&market.hinges>1&&
       int(s.fittingsBought)&&s.sellerGold-s.fittingsBought*HINGE_PRICE>=HINGE_PRICE&&
       int(market.gold,MAX-HINGE_PRICE)&&!s.fittingsCargo){
     market.hinges--;market.gold+=HINGE_PRICE;s.fittingsBought++;s.fittingsCargo=1;
    }
   }else s.failed=Math.min(MAX,s.failed+1);
   s.kind='return';s.fittingWanted=false;return true;
  }
  if(!outgoing&&s.distance===0){
   s.kind=s.cargo||s.fittingsCargo?'unloading':'idle';return true;
  }
  return false;
 }
 function supplyCaption(s){
  if(s.kind==='outbound')return 'The Saltwick trader is bringing '+s.cargo+' fish portions to the mountain.';
  if(s.kind==='return'&&s.cargo)return 'The Saltwick trader is taking the unsold fish back.';
  if(s.kind==='return'&&s.fittingsCargo)return 'The Saltwick trader is bringing a paid iron fitting back to the boat shed.';
  if(s.kind==='return')return 'The Saltwick trader has made the delivery and is on the road home.';
  if(s.kind==='unloading'&&s.fittingsCargo)return 'The bought iron fitting is awaiting room in the Saltwick store.';
  if(s.kind==='unloading')return 'The returned fish is waiting for room in the Saltwick store.';
  return '';
 }
 const supply=Object.freeze({route,restore:restoreSupply,tick:runSupply,pose:suppliesAt,caption:supplyCaption});
 // A visit is owned by one of the four actual crew IDs. Food belongs to
 // that traveller until it physically reaches the Forge yard.
 const CAMP_LIMIT=2,CAMP_WAIT=32000,CAMP_ASSEMBLE=72000,CAMP_BLOCK=4800,CAMP_RETRY=2;
 const validCrew=id=>Number.isInteger(id)&&id>=0&&id<4;
 function restoreCamp(raw,trail){
  const q=raw?.version===1?raw:{};
  const camp={version:1,kind:'idle',id:null,distance:0,cargo:0,packed:[],wait:0,blocked:0,
   nextDay:safe(q.nextDay,unbounded),visits:safe(q.visits),bought:safe(q.bought),delivered:safe(q.delivered),paid:safe(q.paid)};
  if(!validCrew(q.id)||!['assemble','outbound','visiting','return','unloading'].includes(q.kind)||!trail.total)return camp;
  camp.kind=q.kind;camp.id=q.id;
  camp.distance=q.kind==='visiting'?trail.total:q.kind==='assemble'||q.kind==='unloading'?0:
   Number.isFinite(q.distance)?Math.max(0,Math.min(trail.total,q.distance)):0;
  camp.cargo=['visiting','return','unloading'].includes(q.kind)?safe(q.cargo,CAMP_LIMIT):0;
  camp.packed=Array.isArray(q.packed)?q.packed.slice(0,camp.cargo).map(k=>campMixed.includes(k)?k:null):[];
  camp.wait=safe(q.wait,q.kind==='assemble'?CAMP_ASSEMBLE:CAMP_WAIT);
  return camp;
 }
 function campOrder(visits){
  const alternatives=[0,1,3],offset=Math.floor(visits/3)%alternatives.length;
  const ordered=alternatives.slice(offset).concat(alternatives.slice(0,offset));
  return visits%3===2?[ordered[0],2,...ordered.slice(1)]:[2,...ordered];
 }
 function campCanRequest(camp,daytime,market,crew,offered){
  const phase=daytime%180;
  return offered&&camp.kind==='idle'&&market?.active&&int(market.gold)&&market.gold>=RATION_PRICE&&
   int(crew?.provisions,2)&&Math.floor(daytime/180)>=camp.nextDay&&phase>=18&&phase<88;
 }
 function requestCamp(camp,id,daytime){
  if(camp.kind!=='idle'||!validCrew(id))return false;
  Object.assign(camp,{kind:'assemble',id,distance:0,wait:0,blocked:0,nextDay:Math.floor(daytime/180)+CAMP_RETRY});return true;
 }
 function launchCamp(camp){
  if(camp.kind!=='assemble')return false;
  camp.kind='outbound';camp.wait=0;camp.visits=Math.min(MAX,camp.visits+1);return true;
 }
 function campPose(camp,trail){
  if(['idle','assemble'].includes(camp.kind))return null;
  const q=suppliesAt({kind:camp.kind==='return'||camp.kind==='unloading'?'return':'outbound',
   distance:camp.distance,cargo:camp.cargo,blockedMs:camp.blocked},trail);
  return q&&{...q,walking:['outbound','return'].includes(camp.kind)&&q.walking,dir:camp.kind==='visiting'?'down':q.dir};
 }
 const campVeg=Object.freeze(['vegetables']),campMixed=Object.freeze(['vegetables','rawMeat','fish']),campNone=Object.freeze([]);
 const campIngredients=id=>!validCrew(id)?campNone:id===2?campVeg:campMixed;
 function campTradeAvailable(camp,market,wallet,crew,player,ingredient){
  return camp.kind==='visiting'&&camp.cargo<CAMP_LIMIT&&campIngredients(camp.id).includes(ingredient)&&
   canSell(market,{food:player?.[ingredient]},wallet,{provisions:crew.provisions+camp.cargo});
 }
 function campBuyIngredient(camp,market,wallet,crew,player,ingredient,beforeBuy=null){
  if(!campTradeAvailable(camp,market,wallet,crew,player,ingredient)||!int(camp.paid,MAX-RATION_PRICE))return false;
  beforeBuy?.();player[ingredient]--;wallet.purse+=RATION_PRICE;market.gold-=RATION_PRICE;
  while(camp.packed.length<camp.cargo)camp.packed.push(null);
  camp.packed.push(ingredient);camp.cargo++;camp.bought=Math.min(MAX,camp.bought+1);camp.paid+=RATION_PRICE;
  return true;
 }
 function tickCamp(camp,trail,dt,crew,clear,keepAssembling=true,deliverIngredient=null){
  if(!trail.total||!Number.isFinite(dt)||dt<=0||camp.kind==='idle')return false;
  const elapsed=Math.min(50,dt),finish=()=>Object.assign(camp,{kind:'idle',id:null,distance:0,wait:0,cargo:0,packed:[],blocked:0});
  if(camp.kind==='assemble'){
   camp.wait+=elapsed;
   if(!keepAssembling||camp.wait>=CAMP_ASSEMBLE){finish();return true;}
   return false;
  }
  if(camp.kind==='visiting'){
   camp.wait+=elapsed;
   if(camp.wait>=CAMP_WAIT){camp.wait=0;camp.kind='return';return true;}
   return false;
  }
  if(camp.kind==='unloading'){
   if(!int(crew.provisions,PANTRY_LIMIT))return false;
   let amount=0;
   while(camp.cargo>0){
    const ingredient=camp.packed[0];
    if(ingredient&&deliverIngredient){if(!deliverIngredient(ingredient))break;}
    else{if(crew.provisions>=PANTRY_LIMIT)break;crew.provisions++;}
    camp.packed.shift();camp.cargo--;amount++;
   }
   camp.delivered=Math.min(MAX,camp.delivered+amount);
   if(!camp.cargo){finish();return true;}
   return amount>0;
  }
  const forward=camp.kind==='outbound',distance=camp.distance;
  const seg=trail.spans.find(p=>forward?p.end>distance:p.end>=distance)||trail.spans.at(-1);
  const stride=elapsed*PACE;
  const next=forward?Math.min(seg.end,distance+stride):Math.max(seg.start,distance-stride);
  const nextDistance=!forward&&next===distance&&next>0?Math.max(0,next-.001):next;
  const current=campPose(camp,trail),target=campPose({...camp,distance:nextDistance},trail);
  if(!current||!target||!clear(target.x,target.y)||!clear((target.x+current.x)/2,(target.y+current.y)/2)){
   camp.blocked=Math.min(CAMP_BLOCK,camp.blocked+elapsed);
   if(forward&&camp.blocked>=CAMP_BLOCK){camp.kind='return';camp.blocked=0;return true;}
   return false;
  }
  camp.distance=nextDistance;camp.blocked=0;
  if(forward&&camp.distance===trail.total){camp.kind='visiting';camp.wait=0;return true;}
  if(!forward&&camp.distance===0){camp.kind='unloading';return true;}
  return false;
 }
 const campVisit=Object.freeze({restore:restoreCamp,order:campOrder,canRequest:campCanRequest,request:requestCamp,
  launch:launchCamp,pose:campPose,ingredients:campIngredients,canBuy:campTradeAvailable,buy:campBuyIngredient,tick:tickCamp,CAMP_LIMIT});
 const KITCHEN_TIME=6200;
 const cookNames=Object.freeze({vegetables:'vegetable stew',rawMeat:'meat stew',fish:'fish stew'});
 const hasIngredient=k=>campMixed.includes(k);
 function cleanKitchen(raw){
  const q=raw?.version===1?raw:{};
  const valid=hasIngredient(q.batch?.key)&&(q.batch.cook===null||validCrew(q.batch.cook)&&q.batch.cook!==2);
  return {version:1,stock:Object.fromEntries(campMixed.map(k=>[k,safe(q.stock?.[k],PANTRY_LIMIT)])),
   batch:valid?{key:q.batch.key,cook:q.batch.cook,left:safe(q.batch.left,KITCHEN_TIME)}:null,
   animal:safe(q.animal,PANTRY_LIMIT),serial:safe(q.serial),last:hasIngredient(q.last)?q.last:null,
   protest:safe(q.protest),lastCook:validCrew(q.lastCook)?q.lastCook:null};
 }
 const rawKitchen=k=>campMixed.reduce((n,key)=>n+k.stock[key],0)+(k.batch?1:0);
 const kitchenCount=(k,crew)=>rawKitchen(k)+crew.provisions;
 function stockKitchen(k,crew,key,beforeStock=null){
  if(!hasIngredient(key)||kitchenCount(k,crew)>=PANTRY_LIMIT)return false;
  beforeStock?.();k.stock[key]++;return true;
 }
 function beginKitchen(k,key,cook){
  if(!hasIngredient(key)||k.batch||k.stock[key]<1||cook!==null&&(!validCrew(cook)||cook===2))return false;
  k.stock[key]--;k.batch={key,cook,left:KITCHEN_TIME};k.serial=Math.min(MAX,k.serial+1);k.last=key;k.lastCook=cook;
  return true;
 }
 function tickKitchen(k,crew,dt){
  if(!k.batch||!Number.isFinite(dt)||dt<=0)return false;
  k.batch.left=Math.max(0,k.batch.left-Math.min(50,dt));
  if(k.batch.left>0||crew.provisions>=PANTRY_LIMIT)return false;
  crew.provisions++;if(k.batch.key!=='vegetables')k.animal++;k.batch=null;
  return true;
 }
 const kitchen=Object.freeze({clean:cleanKitchen,stock:stockKitchen,begin:beginKitchen,tick:tickKitchen,
  count:kitchenCount,raw:rawKitchen,names:cookNames});
 return {supply,campVisit,kitchen,COOKSET_PRICE,canBuyCookset,buyCookset,installCookset,HINGE_PRICE,RATION_PRICE,ORE_PRICE,ORE_TARGET,oreReserve,canSellOre,sellOre,STOCK_LIMIT,PANTRY_LIMIT,CRAFT_MS,clean,wants,beforeNextCharge,tick,canBuy,canSell,buy,sell,playerHinges};
});
