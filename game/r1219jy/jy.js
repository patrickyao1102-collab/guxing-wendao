// R1219JY · 经验加成 / 经验宝石 / 送装备补属性（作者 12-19 同意的方案）
// 一、剧情 / NPC / 任务送的装备（起始桃木剑除外）至少两条属性 + 一个孔：
//    · 不在店里卖的独一件（GIVEN）：名字牌不变，属性记在 S.hero.gu[原名]（跟星痕剑、流云仙衣同一套，r467 recOf），老存档里已有的也立刻带上。
//    · 店里也卖的那几样被任务白送时（GIFT_SHOP）：到手换成独立一件，带这里写的两条。
//    · 野外宝箱开出的装备：一律按 R852「宝箱件」（两条一孔，两成蓝件三条一孔）；万妖塔箱子、成语件、套装照 R852 原规矩。
//    · 仙器（星痕剑两个品阶、流云仙衣）原来没有属性：补两条（老存档也补，只补一次）。
//    明细见 _claude_tmp/智能体_1219/经验词条与宝石/送装备属性表.md
// 二、经验加成（jy）：只出在兵器上（r467），每条最高 20%；经验宝石 1～5 级 +4/8/12/16/20%，只镶兵器。合计最多 +160%。
//    打赢后修为 ×（1 + 叶孤星手中兵器的经验加成）。全队共用叶孤星的修为（队友没有自己的修为），所以按叶孤星的兵器算。
//    跟「悟性」一样受本章等级上限（R854.room）约束：到了上限多出来的不加。
// 三、经验宝石来源：头目 / 妖王 25%、万妖塔层主 35%、万妖塔小怪 3%（都只掉一级）、悬赏榜后几档（r1219xs/bounty.js）。高级靠合成。
(()=>{
'use strict';
const G=window.GEARFUSE,CR=window.CRAFT;
if(!G||!G.addGiven||!CR||typeof ITEM_DB==='undefined'||typeof S==='undefined')return;
const H=()=>S.hero,F=()=>(S.flags=S.flags||{});
const lineOf=(id,k)=>{const a=G.valOf(k,G.tierOfId(id));return k+':'+(a?a[1]:1)};

// ---------- 一、送装备 ----------
const GIVEN={
  w_hanxing:['atkP','pj'], c_tayun:['spdP','atkF'], a_nichang:['defP','mpF'], a_tongxin:['hpP','mpF'], s_yingbu:['spdP','spdF'],
  a_xinghenyi:['hpP','defP'], w_yunlei:['atkP','crit'], a_ziyun:['hpP','defP'],
  acc_qz_jiusui:['crit','atkP'], acc_qz_pingan:['hpP','hlP'], acc_qz_suisui:['crit','atkP'], acc_qz_taohua:['spdP','hlP'], acc_qz_sachet:['hlP','mpF'],
  c_chideng:['mpF','hlP'], c_foxtail:['spdP','xb'], c_guihua:['hpP','heal'], c_jianjing:['xb','crit'], c_jiansui:['atkP','crit'], c_jinling:['jc','spdP'],
  c_lianming:['wu','jc'], c_lingshu:['mpF','hlP'], c_pingan:['hpP','defF'], c_tianzi:['jc','hpF'], c_tongling:['spdP','jc'], c_xingmu:['wu','crit'], c_yunxing:['atkP','crit']
};
// 12-20 作者：星痕剑起手就是完美属性（五属三孔满值，r858 xhInit 负责）——这里不再给星痕剑补两条（之前补了会抢在 xhInit 前面，导致星痕剑不完美）
const XIAN_L={};   // 12-20：流云仙衣同为仙器，起手完美属性另做（见待办），这里不再补两条
// 修复：已被本文件补成「两条」的星痕剑，改回 r858 的完美五属三孔
function fixXH(){
  const h=H();if(!h||!window.R858||!R858.XH_LINES)return;
  for(const id of ['w_xinghen','w_xinghen2']){const r=G.recOf(id);if(!r||!r.jy1219||r.xh1220)continue;
    if((r.s||[]).length<=2){r.s=R858.XH_LINES.map(k=>k+':'+G.valOf(k,1)[2]);r.k=3;}
    r.xh1220=1;}
  try{G.heroSync()}catch(e){}
}
setInterval(()=>{try{fixXH()}catch(e){}},1500);
const GIFT_SHOP={a_leather:['defP','hpF'], c_jade:['hlP','mpF'], w_qingfeng:['atkP','pj'], w_yantie:['atkP','crit'], a_yunjin:['defP','hpP']};
for(const [id,ks] of Object.entries(GIVEN))G.addGiven(id,()=>({s:ks.map(k=>lineOf(id,k)),k:1}));
const seen=new WeakSet();
function fixXian(){
  const h=H();if(!h||seen.has(h))return;seen.add(h);
  let n=0;
  for(const [id,ks] of Object.entries(XIAN_L)){
    if(!ITEM_DB[id])continue;
    const r=G.recOf(id);if(!r||r.jy1219)continue;
    if(!(r.s||[]).length){r.s=ks.map(k=>lineOf(id,k));n++}
    r.jy1219=1;
  }
  if(n)try{G.heroSync()}catch(e){}
}
setInterval(()=>{try{fixXian()}catch(e){}},1500);

let shop=0;
const hold=fn=>async function(){shop++;try{return await fn.apply(this,arguments)}finally{shop--}};
try{if(typeof openShop==='function')openShop=hold(openShop)}catch(e){}
try{if(window.R402_SHOP?.open)R402_SHOP.open=hold(R402_SHOP.open)}catch(e){}
const chestOK=id=>{const it=ITEM_DB[id];return !!(it&&it.slot&&!GIVEN[id]&&!G.XIAN?.[id]&&id!=='w_wood'&&id!=='c_token'&&id!=='c_lingxi'&&!it.heroOnly&&!it.forgeOnly&&!it.bound818&&!it.story852
  &&!(window.R852Gear&&R852Gear.banned(id))&&!(window.R852Gear&&R852Gear.CHEST_IDS.has(id)&&/^wyt/.test((typeof world!=='undefined'&&world?world.mapName:'')||'')))};
if(typeof addItem==='function')addItem=(orig=>function(id,n){
  try{
    if(typeof id==='string'&&!id.includes('~')&&!shop&&!window.R852_GIVING){
      const it=ITEM_DB[id],src=window.__gfSrc;n=n==null?1:n;
      if(it?.slot&&n>0){
        if(!src&&GIFT_SHOP[id]){for(let i=0;i<n;i++)orig.call(this,G.newInst(id,GIFT_SHOP[id].map(k=>lineOf(id,k)),1,null,(window.WX5&&WX5.GEAR[id])||it.wx),1);return}
        if(src==='chest'&&chestOK(id)&&window.R852Gear){for(let i=0;i<n;i++){const x=R852Gear.makeFrom(id,'chest');orig.call(this,x||id,1)}return}
      }
    }
  }catch(e){console.warn('R1219JY add',e)}
  return orig.apply(this,arguments);
})(addItem);

// ---------- 二、经验加成 ----------
const CAP=160;
function weaponOf(who){
  if(!who||who==='hero')return H()?.equip?.weapon||null;
  try{return (window.allyEqOf?allyEqOf(who):GEAR5.eqOf(who))?.weapon||null}catch(e){return null}
}
function ofItem(id){
  if(!id||!ITEM_DB[id])return {lines:0,gems:0,total:0};
  let a=0,b=0;
  try{for(const ln of G.linesOf(id)){const [k,v]=CR.parse(ln);if(k==='jy')a+=+v||0}}catch(e){}
  try{for(const t of G.gemsOf(id))if(t&&G.isJyTok(t)){const lv=+((/(\d+)$/.exec(t)||[])[1]||1);b+=G.JY_V[Math.min(5,lv)-1]}}catch(e){}
  return {lines:a,gems:b,total:Math.min(CAP,a+b)};
}
const pct=who=>ofItem(weaponOf(who)).total;
let last=null;
if(window.R854?.victory){
  const v0=R854.victory;
  R854.victory=function(c,base){
    const x=v0.apply(this,arguments);
    try{
      const p=window.R1220JL?R1220JL.partyJy():pct('hero');last={pct:p,bonus:0,base:x,b:(typeof battle!=='undefined'?battle:null)};
      if(x>0&&p>0){const add=Math.min(Math.max(0,R854.room()-x),Math.round(x*p/100));last.bonus=add;return x+add}
    }catch(e){console.warn('R1219JY exp',e)}
    return x;
  };
}

// ---------- 三、经验宝石掉落 ----------
const GEM='g_jy';
if(typeof endBattle==='function')endBattle=(orig=>function(win){
  try{
    const b=typeof battle!=='undefined'?battle:null;
    if(win===true&&b&&b.cfg&&!b._jy1219&&ITEM_DB[GEM]){
      b._jy1219=1;const c=b.cfg,t=String(c.title||'');
      let p=0;
      if(c.trial||c.cannotLose||/切磋|比试|演武|试战|首领测试/.test(t))p=0;
      else if(c.tower&&c.boss)p=.35;
      else if(c.yw)p=.25;
      else if(c.tower||c.r854Tower||/^wyt/.test((typeof world!=='undefined'&&world?world.mapName:'')||''))p=.03;
      if(p&&Math.random()<p){addItem(GEM,1);c.loot=(c.loot?c.loot+'、':'')+ITEM_DB[GEM].name}
    }
  }catch(e){console.warn('R1219JY drop',e)}
  return orig.apply(this,arguments);
})(endBattle);

window.R1219JY={GIVEN,XIAN_L,GIFT_SHOP,pct,ofItem,weaponOf,get last(){return last},CAP,lineOf};
})();
