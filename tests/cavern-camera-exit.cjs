'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const s=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8'),a=s.indexOf('function mountainView(){'),b=s.indexOf('function drawMountain(){',a);assert.ok(a>=0&&b>a);
const end=s.indexOf('\n}',a)+2;assert.ok(end<b);
for(const [W,H,dpr] of [[390,844,3],[1024,768,2],[844,390,3],[1920,1080,1]]){
 const w=W*dpr,h=H*dpr,e=vm.createContext({ctx:{canvas:{width:w,height:h}},H,mountainPlayer:{x:790,y:975},clamp:(v,l,r)=>Math.max(l,Math.min(r,v))});
 vm.runInContext(s.slice(a,end)+'\nthis.view=mountainView;',e);
 const v=e.view(),scale=Math.min(w/1536,h/1024)*3.2;
 assert.equal(v.sc,scale);const cssY=(v.y+995*v.sc)/dpr;assert.ok(cssY>0&&cssY<H-Math.min(H*.48,175),JSON.stringify({W,H,dpr,cssY}));
 const positions=[[140,280],[1400,925],[790,800],[790,840]],old=(x,y)=>({x:Math.min(0,Math.max(w-1536*scale,w/2-x*scale)),y:Math.min(0,Math.max(h-1024*scale,h/2-y*scale))});
 for(const [x,y] of positions){Object.assign(e.mountainPlayer,{x,y});const next=e.view(),before=old(x,y);assert.equal(next.sc,scale);assert.equal(next.x,before.x);assert.equal(next.y,before.y);}
 let prev=null;
 for(let y=840;y<=975;y+=5){Object.assign(e.mountainPlayer,{x:790,y});const next=e.view();assert.equal(next.x,old(790,y).x);if(prev!==null)assert.ok(Math.abs(next.y-prev)<40*dpr,'approach has no camera jump');prev=next.y;}
}
console.log('Cavern camera: same projection away from exit, continuous lower-HUD reserve at the physical exit on portrait/tablet/landscape/TV.');
