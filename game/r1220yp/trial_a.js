// R1220 · 玉佩第三页「九曜试炼」照 R878c 乌木版 A 方案（03_A_侧栏卷轴_九曜试炼）重排：
//   上：五曜页签（金木水火土）· 中：这一曜的山水图（r411 原有的五张）+ 名字、守关的 · 下：一重 / 二重 / 三重、通关记录、星力；
//   右：卷轴「试炼详情」（推荐等级、克制、首通奖励、装备建议）+ 掉落预览（点开看详情）+「进入试炼」。
//   只换界面：进门那一下照旧交给 r411 原来的点按（扣星力、开打全是原来的），五曜 / 层数的选择也写回 r411 原来的 R411.UI。
(()=>{
'use strict';
const R=window.R411;if(!R||!window.R411_TAP||!window.R386_KIT||!window.WX5)return;
const {T,BR,KAI,NUM,inR}=R386_KIT,CR=window.CRAFT;
const ORDER=['jin','mu','shui','huo','tu'],CN={jin:'金',mu:'木',shui:'水',huo:'火',tu:'土'},NUMCN=['','一','二','三'];
const BEAT=el=>ORDER.find(a=>WX5.KE[a]===el);
const E={title:'#F3D99B',text:'#EADCC0',sub:'#B9A47E',dim:'#7C6E5A',green:'#AEDB92',red:'#E58C72',dark:'#3A2412',gold:'#F2D69C'};
// —— 件：玉佩乌木件（r1220yp）+ r411 的五曜山水 ——
const IM={};function im(src){let o=IM[src];if(!o){o=IM[src]={ok:false,i:new Image()};o.i.onload=()=>{o.ok=true;};o.i.src=src;try{window.IMG_GUARD&&IMG_GUARD.bump&&IMG_GUARD.bump(o.i);}catch(e){}}return o.ok?o.i:null;}
const yp=n=>im('r1220yp/'+n+'.webp?v=1'),sl=el=>im('r411/sl_'+el+'.webp?v=1');
['tab_n','tab_s','box_n','box_s','slot','slot_s','btn_big','btn_d','scroll','tabline','lock','frame_big'].forEach(yp);ORDER.forEach(sl);
const K15=1/1.5,NN={tab_n:[38,0,38,0],tab_s:[38,0,38,0],box_n:[30,30,30,30],box_s:[30,30,30,30],btn_big:[52,0,52,0],btn_d:[46,0,46,0],tabline:[12,0,12,0],frame_big:[34,34,34,34]};
function N(n,x,y,w,h,noCenter){const i=yp(n);if(!i)return;const e=NN[n];if(!e){ctx.drawImage(i,x,y,w,h);return;}
  const [l,t,r,b]=e;let dl=l*K15,dt=t*K15,dr=r*K15,db=b*K15;if(dl+dr>w){const k=w/(dl+dr);dl*=k;dr*=k;}if(dt+db>h){const k=h/(dt+db);dt*=k;db*=k;}
  const sw=i.width,sh=i.height,SX=[0,l,sw-r,sw],SY=[0,t,sh-b,sh],DX=[x,x+dl,x+w-dr,x+w],DY=[y,y+dt,y+h-db,y+h];
  for(let a=0;a<3;a++)for(let c=0;c<3;c++){if(noCenter&&a===1&&c===1)continue;const sw2=SX[a+1]-SX[a],sh2=SY[c+1]-SY[c],dw=DX[a+1]-DX[a],dh=DY[c+1]-DY[c];if(sw2>0&&sh2>0&&dw>0&&dh>0)ctx.drawImage(i,SX[a],SY[c],sw2,sh2,DX[a],DY[c],dw,dh);}}
const P=(n,x,y,w,h)=>{const i=yp(n);if(i)ctx.drawImage(i,x,y,w,h);};
// —— 版面（效果图 1600×900 × 0.8）——
const ELR=i=>({x:237+i*117,y:138,w:108,h:62});
const SCN={x:237,y:216,w:573,h:270};
const LYR=i=>({x:240+i*134,y:512,w:128,h:42});
const SCR={x:831,y:123,w:409,h:499},GO={x:905,y:538,w:260,h:48};
const DROP=(i,n)=>({x:1035-(n*50+(n-1)*10)/2+i*60,y:478,w:50,h:50});
const LAYER=R.LAYER,rec=R.rec,sp=R.sp,UI=R.UI;
const cleared=(el,L)=>!!rec()[el+L],open=(el,L)=>L===1||cleared(el,L-1);
const ywOf=el=>(window.R370_YW||[]).find(y=>y.id===R.TR[el].yw);
const matsOf=(el,g)=>Object.keys(CR.MAT).filter(id=>{const m=CR.MAT[id];return m.wx===el&&m.g===g&&m.c&&ITEM_DB[id];});
function drops(el,L){const Lx=LAYER[L],out=[],add=id=>{if(id&&ITEM_DB[id]&&!out.includes(id))out.push(id);};
  matsOf(el,Lx.tier).slice(0,2).forEach(add);if(Lx.rare){const r=matsOf(el,3);add(r[0]||'m_neidan');}add(Lx.q);add(CR.gemId(el,1));
  try{const FU=window.GEARFUSE&&GEARFUSE.FUSE;if(FU&&L>=2)add(FU.DP);}catch(e){}return out.slice(0,5);}
const party=()=>[['hero','叶孤星',S.hero.equip||{}]].concat((S.party||[]).slice(0,2).map(k=>[k,(PARTY_DB[k]||{}).name||k,(S.allyEq&&S.allyEq[k])||{}]));
function wline(el){const parts=[];for(const [,nm,eq] of party()){const w=eq.weapon,we=w?WX5.gearWx(w):null,rr=we?WX5.rel(we,el):0;parts.push(nm+(!we?' 空手':rr>=1?' ✓克它':rr>0?' ✓次克它':rr<0?' ✗生它':' · 平'));}return '谁的剑克它　'+parts.join('　');}
function advice(el){const parts=[];for(const [,nm,eq] of party()){const w=eq.weapon,we=w?WX5.gearWx(w):null,rr=we?WX5.rel(we,el):0;parts.push(nm+(!we?'空手':rr>=1?'克它':rr>0?'次克它':rr<0?'生它（伤害少三成）':'平'));}
  return CN[el]+'曜的妖怕'+CN[BEAT(el)]+'。'+parts.join('，')+'。';}
let hits=[];
function draw(B,K){const f=(S.flags=S.flags||{});f.r411_seen=1;sp();const now=performance.now(),el=UI.el,L=UI.L,Lx=LAYER[L],y0=ywOf(el);hits=[];
  // 五曜页签
  ORDER.forEach((e,i)=>{const r=ELR(i),on=e===el;N(on?'box_s':'box_n',r.x,r.y,r.w,r.h);
    try{WX5.emblem(e,r.x+30,r.y+r.h/2,17,on?1:.75);}catch(er){}
    T(CN[e]+'曜',r.x+54,r.y+r.h/2+1,19,on?'#FFEBC0':E.text,KAI(),on?700:600);});
  // 山水图
  const s=sl(el);ctx.save();ctx.beginPath();ctx.rect(SCN.x,SCN.y,SCN.w,SCN.h);ctx.clip();
  if(s){const sw=s.width,sh=sw*SCN.h/SCN.w,sy=Math.max(0,Math.min(s.height-sh,s.height*.28));ctx.drawImage(s,0,sy,sw,sh,SCN.x,SCN.y,SCN.w,SCN.h);}
  else{ctx.fillStyle='#120c08';ctx.fillRect(SCN.x,SCN.y,SCN.w,SCN.h);}
  const g=ctx.createLinearGradient(0,SCN.y+SCN.h-90,0,SCN.y+SCN.h);g.addColorStop(0,'rgba(8,5,3,0)');g.addColorStop(1,'rgba(8,5,3,.78)');ctx.fillStyle=g;ctx.fillRect(SCN.x,SCN.y+SCN.h-90,SCN.w,90);
  ctx.restore();N('frame_big',SCN.x-4,SCN.y-4,SCN.w+8,SCN.h+8,true);
  ctx.save();ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=8;T(CN[el]+' 曜 '+NUMCN[L]+' 重',SCN.x+SCN.w/2,SCN.y+56,32,E.title,BR(),400,'center');ctx.restore();
  const guard=L===1?'守关　·　'+((typeof MOB_DB!=='undefined'?MOB_DB:{})[R.TR[el].g1]||{}).name||'守关妖物':'守关　·　星影「'+(y0?y0.name:'')+'」';
  ctx.save();ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=6;T(guard,SCN.x+SCN.w/2,SCN.y+SCN.h-(Lx.rage?50:32),18,E.text,KAI(),600,'center');
  if(Lx.rage)T('拖到第 '+Lx.rage+' 手它会发狂，越拖越狠',SCN.x+SCN.w/2,SCN.y+SCN.h-22,14,E.red,KAI(),600,'center');ctx.restore();
  hits.push({r:SCN,kind:'scene'});
  // 一重 / 二重 / 三重
  N('tabline',237,553,573,5);
  [1,2,3].forEach(l=>{const r=LYR(l-1),ok=open(el,l),on=l===L;if(on)N('tab_s',r.x-1,r.y-3,r.w+2,r.h+3);else N('tab_n',r.x,r.y,r.w,r.h);
    ctx.font='600 18px '+KAI();const lab=NUMCN[l]+'重',tw=ctx.measureText(lab).width,lw=ok?0:20,x0=r.x+r.w/2-(tw+lw)/2;
    if(!ok)P('lock',x0,r.y+r.h/2-9,15,17);T(lab,x0+lw,r.y+r.h/2+1,18,on?'#FFEBC0':ok?E.text:E.dim,KAI(),600,'left');});
  // 通关记录 · 星力
  const q=rec()[el+L];let st;if(q)st=NUMCN[L]+'重最好　'+'★'.repeat(q.star)+'☆'.repeat(3-q.star)+'　守关 '+q.hands+' 手';else if(L>1&&cleared(el,L-1))st=NUMCN[L-1]+'重已通关';else st='还没打通过';
  T(st,242,590,17,q?E.gold:E.text,KAI(),600);
  const n=sp();T('星力',682,590,17,E.sub,KAI(),600,'right');
  for(let i=0;i<5;i++){const x=698+i*16;ctx.save();ctx.translate(x,590);ctx.rotate(Math.PI/4);ctx.fillStyle=i<n?'#E8C27A':'rgba(120,96,64,.55)';ctx.fillRect(-4.5,-4.5,9,9);ctx.restore();}
  T(n+' / 5',810,590,17,n?E.gold:E.red,NUM(),600,'right');
  T(wline(el),242,618,14,E.sub,KAI(),500);
  // 卷轴：试炼详情
  P('scroll',SCR.x,SCR.y,SCR.w,SCR.h);
  try{WX5.emblem(el,1035,222,30,1);}catch(e){}
  T('冲 层 详 情',1035,306,26,E.title,BR(),400,'center');
  const tierName=Lx.tier===1?'练气档':L===3&&S.hero.lv>=GEAR6.LV[3]?'引魂档':'凝丹档',nd={1:0,2:2,3:4}[L],gc=nd?R.gearCheck(Lx.tier):0;
  [['打通灵石','+'+Lx.gold,E.gold],['推荐等级',Lx.rec+' 级',E.text],['克制属性',CN[BEAT(el)]+'克'+CN[el],E.text],['首通奖励',q?'已首通':'星辰点 +20',q?E.sub:E.gold],['装备建议',nd?'上等主装备 '+gc+' / '+nd:'一重随便打',nd?(gc>=nd?E.green:E.red):E.sub]]
    .forEach(([a,b,c],i)=>{const y=352+i*23;T(a,872,y,16,E.sub,KAI(),500);T(b,1200,y,16,c,KAI(),600,'right');});
  T('掉落预览 · '+tierName,1035,466,16,E.sub,KAI(),600,'center');
  const ds=drops(el,L);ds.forEach((id,i)=>{const r=DROP(i,ds.length);P('slot',r.x,r.y,r.w,r.h);try{itemIcon(id,r.x+r.w/2,r.y+r.h/2,17);}catch(e){}hits.push({r,kind:'drop',id});});
  const ok=open(el,L),can=ok&&n>0,armed=UI.arm&&now-UI.arm<3500;
  ctx.save();if(armed){ctx.shadowColor='rgba(255,214,130,.75)';ctx.shadowBlur=16;}N(can?'btn_big':'btn_d',GO.x,GO.y,GO.w,GO.h);ctx.restore();
  T(!ok?'先打通'+NUMCN[L-1]+'重':!n?'星力不够':armed?'再点一次 · 进门':'开始冲层　·　星力 -1',GO.x+GO.w/2,GO.y+GO.h/2+1,19,can?E.dark:E.dim,KAI(),700,'center');
}
// 原来的进门按钮（r411 GO(B)）：中心点
const B0={x:329,y:120,w:812,h:514},GO0={x:B0.x+B0.w-250,y:B0.y+B0.h-66,w:236,h:54};
function tap(tp,B,K){
  for(let i=0;i<5;i++)if(inR(tp,ELR(i))){const e=ORDER[i];if(UI.el!==e){UI.el=e;UI.arm=0;if(!open(UI.el,UI.L))UI.L=1;}K.snd('ui_click');K.speak(advice(e));return null;}
  for(let l=1;l<=3;l++)if(inR(tp,LYR(l-1))){if(!open(UI.el,l)){K.speak('先把'+CN[UI.el]+'曜'+NUMCN[l-1]+'重打通。');K.snd('ui_cancel');}else if(UI.L!==l){UI.L=l;UI.arm=0;K.snd('ui_click');}return null;}
  for(const h of hits)if(inR(tp,h.r)){
    if(h.kind==='drop'){const it=ITEM_DB[h.id];K.snd('ui_click');K.speak(it.name+'：'+String(it.desc||'').replace(/\s+/g,'').slice(0,60));return null;}
    if(h.kind==='scene'){const y0=ywOf(UI.el);K.snd('ui_click');K.speak(UI.L===1?'一重守关的是'+CN[UI.el]+'行个头最大的寻常妖物，没有花招。':(y0&&y0.tip)||'守关的是讨伐榜上那只的星影。');return null;}}
  if(inR(tp,GO))return window.__R411_TAP0(ctr(GO0),B0,K);
  return null;}
const ctr=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
window.__R411_TAP0=window.R411_TAP;
window.R411_DRAW=(B,K)=>{try{draw(B,K);}catch(e){console.warn('R1220 trial',e);}};
window.R411_TAP=(tp,B,K)=>tap(tp,B,K);
})();
