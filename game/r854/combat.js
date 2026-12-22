// R854 · 击中时才取当前阶段防御。穿盾由 applyDamage 处理，不属于破防词条。
(()=>{
 const R=R854,owner=a=>a.ally||'hero',boss=t=>!!(t.boss||t._tw||t._yw||t._famed||battle?.cfg?.boss&&battle.enemies?.[0]===t);
 function stats(w,fx){
   let pj=fx.pj||0,p=fx.penFlat||0;
   if(w==='luochen'){
     const g=R818.sum().fx;pj+=(R818.base().break+(g.break||0))/100;p+=g.penFlat||0;
   }
   fx.pj=Math.min(.5,pj);fx.penFlat=Math.min([2,4,8,10,12,14,16,18,20][Math.min(8,Math.floor(((S.hero?.lv||1)-1)/10))],p);
 }
 function migrate(h){
   if(!h||h.migrated854)return;
   function line(l,t=1){
     if(typeof l!=='string')return l;
     return l.replace(/^(ignoreDefense|ignoreDef|ignoreDefPct|无视防御|破甲|穿透):(true|[\d.]+)(@\d+)?$/,(_,k,v,src)=>{
       const cap=GEARFUSE.valOf('pj',Number(src?.slice(1))||t)[2];
       return 'pj:'+Math.min(cap,v==='true'?cap:+v<1?v*100:+v)+(src||'');
     });
   }
   for(const table of [h.fg,h.gu])for(const [id,q] of Object.entries(table||{})){
     const t=GEARFUSE.tierOfId(q.b||id)||1;
     for(const key of ['s','marks831'])if(Array.isArray(q[key]))q[key]=q[key].map(l=>line(l,t));
     if(q.refine841)q.refine841=line(q.refine841,t);
     for(const k of ['ignoreDefense','ignoreDef','ignoreDefPct'])if(q[k]){
       (q.s||=[]).push(line(k+':'+q[k],t));delete q[k];
     }
   }
   for(const key of ['stones835','seals831','wheel835','wheelMarks831'])if(Array.isArray(h[key]))h[key]=h[key].map(l=>line(l,Math.ceil((h.lv||1)/10)));
   for(const list of [...Object.values(h.gems||{}),h.r818Gems])if(Array.isArray(list))list.forEach((v,i)=>{
     if(typeof v==='string')list[i]=v.replace(/^(m:[^:]+:)(.+)$/,(_,p,x)=>p+line(x,9));
   });
   h.migrated854=1;
 }
 const armor=(D,B,P,S=0)=>Math.max(0,D*(1-B)-P)*(1-S);
 let segment=null;
 function effective(a,t){
   if(a.side!=='hero'||t.side!=='enemy')return t.def||0;
   const fx=GEAR5.activeFx(owner(a));
   return armor(t.def||0,fx.pj||0,fx.penFlat||0,segment?.s||0);
 }
 const key=a=>a.ally==='luochen'&&battle&&R818.battle(battle)?.cast?.k||battle?.r854Act?.k||battle?.curSk||'atk';
 function full(){return battle&&R762.state(battle)?.power}
 function night(){return !!(full()?.night||!full()&&battle&&R762.state(battle)?.value===-100)}
 function switchFactor(a,s){
   if(segment?.k==='cosmos')return 1;
   const p=full();
   if(p?.mult>1)return Math.max(1,(s.cast?.m||1)/p.mult);
   if(segment?.k==='shikong'&&!p)return night()?Math.max(1.3,s.cast?.m||1):R762.state(battle)?.value===100?.6*(s.cast?.m||1):s.cast?.m||1;
   return s.cast?.m||1;
 }
 // 命中参数只活到本次同步 dmgCalc 返回。异步施招和反击不共享忽防。
 function part(w,k,n,m,t){
   let v=R.val(w,k,n),s=0,music=false;
   if(w==='shenle'&&['atk','qingxin','ult','shenfa'].includes(k)){
     music=true;s=t.puppet?0:.70;
   }
   if(w==='hero'){
     if(k==='duopo'){const spill=40+n*10;v=m<1?spill:v-spill;if(m>=1)s=R.ignore.duopo[n-1]/100}
     if(k==='jueying')s=R.ignore.jueying[n-1]/100;
     if(k==='sun'){v=m>=1?320:20;s=m>=1?.4:0}
     if(k==='pojun')v/=2;
     if(k==='zhenyue785')v=m>1.1?95:90;
   }
   if(k==='shaxing'&&['linxue','yunting'].includes(w))s=R.ignore.shaxing[n-1]/100;
   if(['qunxing','xingyun','shenfa','tunshi'].includes(k))v/=3;
   if(k==='tunshi'&&t.xie)v*=1.25;
   if(k==='qingxin')v=n===7?(m>.5?58:26):v/n;
   if(k==='ult'&&w==='yunting')v=m>=1?160:60;
   if(w==='luochen'){
     if(k==='shikong')s=night()?.5:.3;
     if(k==='jinwu'){v=180;s=night()?.5:0}
     if(k==='heian'){v=m>2?315:m>.5?70:20;s=m>2?.35:0}
     if(k==='zhouye')v=37.5;
     if(k==='wanyao')v=165;
     if(k==='cosmos')v=480;
   }
   if(k==='xl_wushang')v=6000;
   return {k,s,m:Number.isFinite(v)?v/100:m,resist:music&&t.puppet?.6:1};
 }
 const calc=dmgCalc;
 function hit(a,t,k,m,c){
   const w=owner(a),n=SKILL_TIER(w,k),prev=segment;
   const q=segment=part(w,k,n,m,t);
   try{
     const act=battle?.r854Act;
     if(act&&act.p===a&&k!=='atk'&&k!=='thunder')act.damaging=true;
     const r=calc(a,t,q.m,c);
     if(q.resist!==1&&r.d)r.d=Math.max(1,Math.round(r.d*q.resist));
     R.last={t,crit:!!r.crit};queueMicrotask(()=>{if(R.last?.t===t)R.last=null});
     return r;
   }finally{segment=prev}
 }
 dmgCalc=function(a,t,m=1,c){
   if(a?.side!=='hero'||t?.side!=='enemy')return calc.apply(this,arguments);
   return hit(a,t,key(a),m,c);
 };
 function star(a,t,count,m){
   const act=battle.r854Act;
   if(!act)return dmgCalc(a,t,m/count,.1);
   const memo=act.stars||=new Map();
   if(!memo.has(t))memo.set(t,{...dmgCalc(a,t,m,.1),left:count});
   const q=memo.get(t),d=Math.ceil(q.d/q.left--);q.d-=d;return {d,crit:q.crit};
 }
 function thunder(p,t){
   const act=battle?.r854Act;if(act?.thunder)return;
   if(act)act.thunder=true;
   const r=hit(p,t,'thunder',.7,.1);
   try{if(act)act.extra=true;applyDamage(t,r.d,r.crit)}finally{if(act)act.extra=false}
 }
 function passive(k){
   const act=battle.r854Act;if(!act)return true;
   if(act.extra)return false;act[k]=(act[k]||0)+1;return act[k]<=(k==='mp'?2:1);
 }
 function delay(t,v){
   t.gauge=Math.max(0,(t.gauge||0)-(boss(t)?Math.min(10,v):v));
 }
 function interrupt(t){
   if(t.uninterruptible||t._uninterruptible||!(t._charge||t._chant))return false;
   t._charge=t._chant=t._va=t.pose=null;return true;
 }
 function guard(p,k){
   const team=k==='pojun'?[p]:battle.heroes||[p];
   for(const u of team)if(u.alive)(u.bx||={}).sword854={v:k==='pojun'?.2:k==='xingyun'?.15:.1,n:k==='xingluo'?1:2};
 }
 function drain(p,t,before){
   const act=battle.r854Act,old=act?.heal||0;
   const v=(28+2*SKILL_TIER('hero','tunshi'))/100+(GEAR5.activeFx(owner(p)).xx||0);
   const x=Math.max(0,Math.min(Math.floor(p.maxhp*.25)-old,Math.round((before-t.hp)*v),p.maxhp-p.hp));
   if(act)act.heal=old+x;return x;
 }
 const cd={zhenyue785:2,juling:2,sun:3,shuangjia:3,bingxin:3,yinzhang:3,dichen785:2,r681wl:4,jiuyinhe:2,shikong:3,liuguang785:3,distortion:3,wanyao:2};
 function available(w,k){
   if(k==='sun'&&battle?.cfg?.allowUlt||k==='r666_hm'&&battle?._r666)return true;
   if(k==='xl_wushang')return !!battle?.cfg?.xlLend;
   if(w==='luochen'&&k==='ult')k='riyue';
   if(k==='fengmai797')return R.gate(w,k);
   if(S.hero.lv<R.level(w,k))return false;
   if(k==='sun')return SK_REQ(k);
   if(k==='yunlei')return SK4.learned(w,k);
   return true;
 }
 function menu(original){
   return function(){
     const list=original.apply(this,arguments),p=battle?.P;if(!p)return list;
     const w=owner(p);
     return list.filter(it=>available(w,it.k)).map(it=>{
       const k=it.k,desc=R.tiers(w,k)?.[SKILL_TIER(w,k)-1];
       if(desc)it.desc=desc;
       if(p.cd854?.[k]>0){it.disabled=true;it.why='冷却 '+p.cd854[k]+' 回合'}
       return it;
     });
   };
 }
 heroSkills=menu(heroSkills);window.MIZHUAN_LIST=menu(MIZHUAN_LIST);
 const run=doHeroAction;
 doHeroAction=async function(k){
   const b=battle,p=b?.P;if(!p)return run.apply(this,arguments);
   if(!available(owner(p),k)||p.cd854?.[k]>0){toast('招式尚未解锁或冷却中',1200);return}
   const prev=b.r854Act,act=b.r854Act={p,k};
   try{return await run.apply(this,arguments)}
   finally{
     if(act.damaging&&p.bx?.ns)delete p.bx.ns;
     if(b.r854Act===act)b.r854Act=prev;
   }
 };
 const end=afterAct;
 afterAct=function(){
   const b=battle,act=b?.r854Act,p=act?.p;
   if(p&&p===b.active&&!act.ended){
     act.ended=true;
     const c=p.cd854||={};
     for(const k in c)if(c[k]>0)c[k]--;
     if(cd[act.k])c[act.k]=cd[act.k];
     if(act.k==='xingluo')guard(p,act.k);
   }
   return end.apply(this,arguments);
 };
 // R854 · 招式只为显示传 crit=true（实际 critRate 0、未暴击）时，不再吃暴伤词条。
 const fakeCrit=t=>!!(R.last&&R.last.t===t&&!R.last.crit);
 Object.assign(R,{fakeCrit,stats,migrate,armor,effective,boss,key,part,hit,star,thunder,passive,delay,interrupt,guard,drain,switchFactor,night,available});
 migrate(S.hero);
})();
// R854 补二（12-18 收尾）· 辅助招按 R848 §9 落值：护体、聚灵、强攻、疾风、搏命、冰盾、冰心、霜甲、音障、灵河、雪落回春、万籁归元、回魂引。
// 演出原样播放，放完只把数值改成定稿值，并同步本招期间的浮字。
(()=>{
 const R=R854;if(!window.SK4?.ACT)return;
 const T=(w,k)=>SKILL_TIER(w,k),pct=(w,k)=>(R.val(w,k)||0)/100,old=t=>1+[0,0,.15,.3,.45,.6][t];
 const team=()=>(battle?.heroes||[battle?.P]).filter(u=>u&&u.alive);
 const all=()=>(battle?.heroes||[battle?.P]).filter(Boolean);
 const bxv=(u,k)=>u.bx?.[k]?.v||0;
 const scaleNum=(s,f)=>s.replace(/\d+/,n=>String(Math.round(+n*f)));
 let rew=null;const ft=floatText;
 floatText=function(x,y,t){if(rew&&typeof t==='string'){const a=[...arguments];a[2]=rew(t);return ft.apply(this,a)}return ft.apply(this,arguments)};
 const snap=()=>new Map(all().map(u=>[u,{dr:bxv(u,'dr'),atk:bxv(u,'atk'),hs:bxv(u,'hs'),mp:u.mp,hp:u.hp,rage:u.rage||0,gauge:u.gauge||0,alive:u.alive}]));
 const FIX={
  huti:{w:'hero',text:(t,v)=>t.replace(/减伤 \d+%/,'减伤 '+Math.round(v*100)+'%'),v:()=>pct('hero','huti'),
   after(P,s,v){for(const u of team()){const b=s.get(u);if(u.bx?.dr&&b&&u.bx.dr.v!==b.dr)u.bx.dr.v=Math.max(b.dr,v)}}},
  juling:{w:'hero',text:(t,v)=>t.replace(/灵力 \+\d+/,'灵力 +'+v),v:()=>R.val('hero','juling'),
   after(P,s,v){for(const u of team()){const b=s.get(u);if(b&&u.mp>b.mp)u.mp=Math.min(u.maxmp,b.mp+v)}}},
  qianggong:{w:'yunting',text:(t,v)=>t.replace(/攻击 \+\d+%/,'攻击 +'+Math.round(v*100)+'%'),v:()=>pct('yunting','qianggong'),
   after(P,s,v){for(const u of team()){const b=s.get(u);if(u.bx?.atk&&b&&u.bx.atk.v!==b.atk)u.bx.atk.v=Math.max(b.atk,v)}}},
  boming:{w:'yunting',text:(t,v)=>t.replace(/攻击 \+\d+%/,'攻击 +'+Math.round(v*100)+'%'),v:()=>pct('yunting','boming'),
   after(P,s,v){const b=s.get(P);if(P.bx?.atk&&b&&P.bx.atk.v!==b.atk)P.bx.atk.v=Math.max(b.atk,v)}},
  jifeng:{w:'yunting',text:(t,v)=>t.replace(/速度 \+\d+%/,'速度 +'+Math.round(v*100)+'%'),v:()=>pct('yunting','jifeng'),
   after(P,s,v){for(const u of team()){const b=s.get(u);if(!b||!u.bx?.spd)continue;u.bx.spd.v=v;if(u._spd0!=null)u.spd=u._spd0*(1+v);if(u.gauge>b.gauge)u.gauge=Math.min(99,b.gauge+10)}}},
  bingdun:{w:'linxue',f:()=>pct('linxue','bingdun')/(.3*old(T('linxue','bingdun'))),text:(t,f)=>/^冰盾 \d+/.test(t)?scaleNum(t,f):t,
   after(P,s){const v=pct('linxue','bingdun');for(const u of team()){const b=s.get(u);if(u.bx?.hs&&b&&u.bx.hs.v!==b.hs)u.bx.hs.v=Math.round(u.maxhp*v)}}},
  bingxin:{w:'linxue',text:(t)=>T('linxue','bingxin')>=5?t.replace('免控一回合','免控两回合'):t,
   after(P){const t=T('linxue','bingxin'),mp=[0,0,4,8,12,12][t];for(const u of team()){if(mp)u.mp=Math.min(u.maxmp,u.mp+mp);if(t>=5&&u.bx?.ctrlImm)u.bx.ctrlImm.n=2}}},
  shuangjia:{w:'linxue',f:()=>pct('linxue','shuangjia')/(.15*old(T('linxue','shuangjia'))),text:(t,f)=>/^\+\d+$/.test(t)?scaleNum(t,f):t,
   after(P,s,f){for(const u of team()){const b=s.get(u);if(b&&u.hp>b.hp)u.hp=Math.min(u.maxhp,b.hp+Math.round((u.hp-b.hp)*f))}}},
  yinzhang:{w:'shenle',f:()=>pct('shenle','yinzhang')/(.25*old(T('shenle','yinzhang'))),
   text:(t,f)=>/^护盾 \d+/.test(t)?scaleNum(t,f):/^受伤 -\d+%/.test(t)?'受伤 -'+(7+T('shenle','yinzhang'))+'%':t,
   after(P,s){const v=pct('shenle','yinzhang'),dr=(7+T('shenle','yinzhang'))/100;
    for(const u of team()){const b=s.get(u);if(u.bx?.hs&&b&&u.bx.hs.v!==b.hs)u.bx.hs.v=Math.max(b.hs,Math.round(u.maxhp*v));if(u.bx?.r681yz)u.bx.r681yz={v:dr,n:2}}}},
  jiuyinhe:{w:'shenle',text:(t)=>t.replace(/怒气 \+\d+/,'怒气 +'+(7+T('shenle','jiuyinhe'))),
   after(P,s){const x=7+T('shenle','jiuyinhe');for(const u of team()){const b=s.get(u);if(b&&u.rage>b.rage)u.rage=Math.min(100,b.rage+(u===P?Math.floor(x/2):x))}}},
  r681xh:{w:'linxue',f:()=>pct('linxue','r681xh')/.10,text:(t,f)=>/^\+\d+$/.test(t)?scaleNum(t,f):t,
   after(P,s,f){const hot=(4+.5*(T('linxue','r681xh')-1))/100;for(const u of team()){const b=s.get(u);if(b&&u.hp>b.hp)u.hp=Math.min(u.maxhp,b.hp+Math.round((u.hp-b.hp)*f));if(u._r681hot)u._r681hot.v=hot}}},
  r681wl:{w:'shenle',text:(t)=>t==='气血灵力全满'?'回灵 50%':t,
   after(P,s){for(const u of team()){const b=s.get(u);if(b&&u.mp>b.mp)u.mp=Math.min(u.maxmp,b.mp+Math.round(u.maxmp*.5))}}},
  yunlei:{w:'yunting',
   after(P,s){const b=s.get(P),g=38+2*T('yunting','yunlei');if(b&&P.gauge>=60&&b.gauge<60)P.gauge=Math.max(b.gauge,g)}},
  r681hh:{w:'shenle',
   after(P,s){for(const u of team()){const b=s.get(u);if(b&&!b.alive&&u.hp>Math.round(u.maxhp*.5))u.hp=Math.round(u.maxhp*.5)}}}
 };
 function wrap(k){
   const A=SK4.ACT,o=A[k];if(!o||o.r854fix)return;
   const fix=FIX[k];
   const f=async function(P){
     const s=snap(),v=(fix.v||fix.f||(()=>0))();
     const prev=rew;if(fix.text)rew=t=>fix.text(prev?prev(t):t,v);
     try{return await o.apply(this,arguments)}
     finally{rew=prev;try{fix.after(P,s,v)}catch(e){console.warn('R854 补二',k,e)}}
   };
   f.r854fix=true;A[k]=f;
 }
 const run=doHeroAction;
 doHeroAction=function(k){try{if(FIX[k])wrap(k)}catch(e){}return run.apply(this,arguments)};
 R.auxFix=FIX;
})();
