// R858 · 流云仙衣逐境进阶 + 可强化。主属性（防御）= 同阶成语衣甲 ×1.125（同星痕剑的倍数），进阶保留副属性、孔位、宝石和强化。
// 阶数记在 S.hero.lyStage858（1 = 练气）。进阶在剑炉「进阶」页的第三个页签「流云仙衣」。
(()=>{
'use strict';
if(!window.R844||!window.R394?.K||!window.GEARFUSE||!ITEM_DB.a_liuyun)return;
const K=R394.K,G=GEARFUSE,UI=K.UI,ID='a_liuyun';
const H=()=>S.hero;
const ARMOR_IDIOM=[0,18,25,34,47,64,88,121,167,230];   // R851 成语衣甲防御
const DEF=ARMOR_IDIOM.map(v=>Math.round(v*1.125));      // 流云仙衣：20 28 38 53 72 99 136 188 259
const stage=()=>Math.min(9,Math.max(1,H()?.lyStage858||1));
// 各阶进阶材料：云 / 流云 / 仙衣主题。下标 0 对应进阶到凝丹（第 2 阶）。
const NAMES=['流云纱','云魄丝','云髓玉','霓云锦','九霄云罗','天孙云绡','劫云心','太初云絮'];
const SOURCE=['玉佩 · 星辰宝库凝丹层（300 点）','九曜试炼、万妖塔或讨伐妖王'];
const MATS=NAMES.map((name,j)=>{
  const id='m_858_ly'+(j+2);
  ITEM_DB[id]={name,price:0,sell:0,cat:'材料',rare:1,
    desc:R844.realm(j+2)+'境 · 流云仙衣进阶材料。'+(j?SOURCE[1]+'，胜利后有机会获得':'星辰宝库凝丹层兑换')+'。在剑炉「进阶」页使用。'};
  return id;
});
const matOf=t=>t>=2&&t<=9?MATS[t-2]:null;
// 图标待 Codex 画（见改动清单）。先借影蛛丝的图标。
const icon0=itemIcon;
itemIcon=function(id,x,y,r){
  if(!MATS.includes(id))return icon0.apply(this,arguments);
  return icon0.call(this,'m_silk',x,y,r);
};
// ---- 主属性读数：阶底数 + 强化（同 equip_plus 的逐级取整）+ 旧珠余韵 ----
const KEYS=['atk','def','maxhp','maxmp','spd'];
const L=ITEM_DB[ID];
const lvOf=()=>((H()?.refine||{})[ID]||0);
const bonus=(v,l)=>window.REFINE_WRAP?.bonus844?REFINE_WRAP.bonus844(v,l):0;
const defNow=()=>{const v=DEF[stage()];return v+bonus(v,lvOf());};
for(const k of KEYS)Object.defineProperty(L,k,{configurable:true,enumerable:true,
  get:()=>(k==='def'?defNow():0)+(G.legOf?G.legOf(ID,k):0),set(){}});
{const d=Object.getOwnPropertyDescriptor(L,'desc');
 if(d)Object.defineProperty(L,'desc',{configurable:true,enumerable:d.enumerable,
   get:()=>String(d.get?d.get.call(L):d.value||'').replace('防御随修为成长，无需强化。','防御可在剑炉逐境进阶，也能强化。'),set(v){if(d.set)d.set.call(L,v);}});}
// ---- 旧存档：身上读数原来含 R467 按等级长的防御，换成 R858 的阶底数（每份存档一次）----
function migrate(){
  const h=H();if(!h||!h.equip||h.r858ly)return;
  if(h.equip.armor===ID){
    const old=(S.flags?.gf_lyv?.def)||22;
    h.def+=DEF[stage()]-old;
  }
  h.lyStage858=stage();h.r858ly=1;
}
setInterval(()=>{try{migrate();}catch(e){console.warn('R858 robe',e);}},400);
// ---- 掉落：引魂起，首领 / 试炼 / 万妖塔有机会掉下一阶的材料 ----
const award0=R844.award;
R844.award=function(b){
  const first=b&&!b.rolled858;
  const r=award0.apply(this,arguments);
  try{
    if(first&&b.cfg){b.rolled858=true;const c=b.cfg,t=R844.tier(H().lv),next=Math.min(t,stage()+1);
      if(next>=3&&(c.yw||c.trial||c.tower)&&Math.random()<((c.boss||c.yw)?.5:.12)){
        const id=matOf(next);addItem(id,1);c.loot=(c.loot?c.loot+'、':'')+ITEM_DB[id].name;}}
  }catch(e){console.warn('R858 award',e);}
  return r;
};
// 凝丹层宝库：第一阶材料（同星辰砂）
try{const SH=window.R386?.SHOP;if(SH&&!SH.some(x=>x.id===MATS[0])){
  const i=SH.findIndex(x=>x.id==='m_xcsha');
  SH.splice(i<0?SH.length:i+1,0,{id:MATS[0],tier:2,name:'流云纱',ch:'纱',price:350,tag:'炼器',
    desc:'用于剑炉「进阶」。流云仙衣首次进阶需要一份。',left:()=>stage()>=2||itemCount(MATS[0])?0:1,buy(){addItem(MATS[0],1);}});
}}catch(e){}
// ---- 剑炉「进阶」页：三个页签（星痕剑 / 昼夜轮 / 流云仙衣）----
const {D,T,C,BR,KAI,NUM,inR}=R386_KIT;
const tab3=i=>({x:76+i*175,y:159,w:171,h:54});
const advBtn={x:763,y:494,w:310,h:64};
function plan(){
  const h=H(),prev=stage(),next=prev+1,fee=0,mat=matOf(next),has=!!(h.equip?.armor===ID||(h.bag||{})[ID]>0);
  const reason=!has?'尚未取得流云仙衣':next>9?'已达最高境界':R844.tier(h.lv)<next?R844.realm(next)+'境开放'
    :!(h.bag?.[mat]>0)?ITEM_DB[mat].name+'不足':(h.gold||0)<fee?'灵石不足':'';
  return {prev,next,fee,mat,reason,key:'ly858_'+next};
}
function drawPage(now){
  const {prev,next,fee,mat,reason,key}=plan(),center=(t,x,y,s,c=C.text,f=KAI())=>T(t,x,y,s,c,f,600,'center');
  D('panel_well_9',64,138,540,444);D('panel_well_9',620,138,596,444);
  itemIcon(ID,334,302,62);
  center('叶孤星 · 仙衣　'+R844.realm(prev)+'境 '+((prev-1)*10+1)+'–'+(prev*10)+' 级　强化 +'+G.refLv(ID),334,392,22);   // R1219ADV：写明当前阶
  center('副属性 '+G.linesOf(ID).length+' / 5　　镶嵌 '+G.gemsOf(ID).filter(Boolean).length+' / '+G.socksOf(ID),334,431,20,C.sub);
  center('同阶成语衣甲防御 '+ARMOR_IDIOM[prev]+'　·　仙衣 '+DEF[prev],334,472,18,C.gold2);
  center('流云仙衣 · '+R844.realm(prev)+(next<=9?'  →  '+R844.realm(next):'境圆满'),918,184,31,C.gold2,BR());
  center('基础防御 '+DEF[prev]+(next<=9?' → '+DEF[next]:''),918,240,26,C.green);
  if(next<=9){
    const n=H().bag?.[mat]||0;
    D('card_n_9',656,303,524,72);itemIcon(mat,702,339,28);
    T(ITEM_DB[mat].name,754,327,22,C.text,KAI(),600);T(SOURCE[next===2?0:1],754,354,16,C.sub);
    T(n+' / 1',1149,339,22,n?C.gold2:C.red,NUM(),600,'right');
    itemIcon('ui_gold',704,454,20);T('灵石',754,454,21,C.text);
    T(fee?(H().gold||0)+' / '+fee:'免费',1149,454,21,(H().gold||0)<fee?C.red:C.gold2,NUM(),600,'right');
  }else center('已达无上境',918,365,27,C.gold2);
  K.btn(advBtn,reason||(K.armed(key)?'再点一次确认进阶':'进　阶'),reason?'d':K.armed(key)?'p':'n',23);
  center(K.saying(now)?UI.say:'逐境进阶，保留五属、孔位、宝石和强化。',640,628,21,K.saying(now)?C.gold2:C.sub);
}
function tapPage(tp){
  if((typeof battle!=='undefined'&&battle)||!inR(tp,advBtn))return;
  const {next,fee,mat,reason,key}=plan();
  if(reason){UI.arm=null;K.speak(reason);K.snd('ui_cancel');return;}
  if(!K.armed(key)){UI.arm={k:key,t:performance.now()};K.snd('ui_click');return;}
  UI.arm=null;const h=H(),worn=h.equip?.armor===ID,old=L.def;
  CRAFT.take(mat,1);h.gold-=fee;h.lyStage858=next;
  if(worn)h.def+=L.def-old;
  G.heroSync();K.burst(334,302,'shui',1.2);K.snd('jingle_levelup');
  K.speak('流云仙衣 · '+R844.realm(next)+'境　防御 '+DEF[next-1]+' → '+DEF[next]);
}
const idx=K.TABS.indexOf('进阶');
if(idx>=0){
  const d0=K.DRAW[idx],t0=K.TAP[idx];
  K.DRAW[idx]=function(now){
    if(UI.ly858)drawPage(now);else d0.apply(this,arguments);
    const cur=UI.ly858?2:UI.wheel843?1:0;
    ctx.save();ctx.fillStyle='rgba(8,18,26,.96)';ctx.fillRect(72,155,532,62);ctx.restore();
    ['星痕剑','昼夜轮','流云仙衣'].forEach((n,i)=>K.btn(tab3(i),n,i===cur?'p':'n',22));
  };
  K.TAP[idx]=function(tp){
    for(let i=0;i<3;i++)if(inR(tp,tab3(i))){UI.ly858=i===2;UI.wheel843=i===1;UI.compare844=false;UI.arm=null;UI.say='';K.snd('ui_click');return;}
    if(UI.ly858)return tapPage(tp);
    return t0.apply(this,arguments);
  };
}
const open0=R394.open;R394.open=function(){UI.ly858=false;return open0.apply(this,arguments);};
window.R858=Object.assign(window.R858||{},{stage,DEF,ARMOR_IDIOM,MATS,NAMES,matOf,robeDef:defNow});
})();
