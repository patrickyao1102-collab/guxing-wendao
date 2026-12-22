// R1219JY · 经验加成 / 经验宝石 / 送装备补属性（作者 12-19 同意的方案）
// 一、剧情 / NPC / 任务送的装备（起始桃木剑除外）至少两条属性 + 一个孔：
//    · 不在店里卖的独一件（GIVEN）：名字牌不变，属性记在 S.hero.gu[原名]（跟星痕剑、流云仙衣同一套，r467 recOf），老存档里已有的也立刻带上。
//    · 店里也卖的那几样被任务白送时（GIFT_SHOP）：到手换成独立一件，带这里写的两条。
//    · 野外宝箱开出的装备：一律按 R852「宝箱件」（两条一孔，两成蓝件三条一孔）；万妖塔箱子、成语件、套装照 R852 原规矩。
//    · 仙器（星痕剑两个品阶、流云仙衣）原来没有属性：补两条（老存档也补，只补一次）。
//    明细见 _claude_tmp/智能体_1219/经验词条与宝石/送装备属性表.md
// 二、经验加成（jy）：只出在兵器上（r467），每条最高 20%；经验宝石 1～5 级 +4/8/12/16/20%，只镶兵器。每人最多 +160%。
//    12-20：每人只算自己兵器上的（不再全队合计），队友按自己的加成另记修为，等级会和叶孤星拉开（见第二节）。
//    跟「悟性」一样受本章等级上限（R854.room）约束：到了上限多出来的不加。
// 三、经验宝石来源（12-20 卡死）：绛蘅 1 颗五级、大悬赏两条各 1 颗五级、万妖塔一层宝箱 1 颗五级、日常小悬赏偶尔 1 颗一级、铸剑师礼包 3 颗五级。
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
const GIFT_SHOP={a_leather:['defP','hpF'], c_jade:['hlP','mpF'], w_qingfeng:['atkP','pj'], w_yantie:['atkP','crit'], w_chixiao:['atkP','crit'], a_yunjin:['defP','hpP']};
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

// ---------- 二、经验加成（12-20 02:17 作者：每人算每人自己的）----------
// 每个人只看自己手里那把兵器：「经验加成」词条 + 镶的经验宝石，每人最多 160%，不再全队合计。
// 修为照旧以叶孤星为底（剧情、任务、打怪的「基础修为」全队一样拿），各人兵器上的经验加成只加给自己 → 等级会拉开。
//   记账：S.hero.jyx = { hero: 叶孤星累计多拿的, <队友>: 该队友累计多拿的 }
//   队友修为 = 叶孤星总修为 − 叶孤星累计加成 + 该队友累计加成（老存档两边都是 0 → 队友等级跟原来一样）。
//   队友的气血攻防按自己的等级算（allyStats）。到本章等级上限多出来的不加（跟悟性、叶孤星一样）。
// 悟性（饰品特殊属性）仍是全队加成，算在「基础修为」里。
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
const XB=()=>{const h=H();return h?(h.jyx=h.jyx||{}):{}};
const need=l=>typeof expNeed==='function'?expNeed(l):Math.round(40*l**1.5);
function heroTotal(){const h=H();if(!h)return 0;let t=Math.max(0,h.exp||0);for(let l=1;l<(h.lv||1);l++)t+=need(l);return t;}
const totalAt=lv=>{let t=0;for(let l=1;l<lv;l++)t+=need(l);return t;};
function capLv(){   // 本章等级上限（同 R854.room 的口径），不低于叶孤星现在的等级
  const f=S.flags||{},h=H()||{};let cap=90;
  try{if(!f.tw_clear_6){cap=[0,10,17,20,20,20,20,20,23,24][R854.chapter()]+1;for(let i=1;i<=5;i++)if(f['tw_clear_'+i])cap=Math.max(cap,[0,25,27,28,30,31][i]);if(R854.sealed())cap=Math.min(cap,20);}}catch(e){}
  return Math.max(Math.min(90,cap),h.lv||1);
}
function allyTotal(k){const x=XB();return Math.max(0,heroTotal()-(x.hero||0)+(x[k]||0));}
function lvFrom(t,cap){let l=1;while(l<cap&&t>=need(l)){t-=need(l);l++;}if(l>=cap)t=Math.min(t,0);return {lv:l,exp:Math.round(t),need:need(l)};}
function allyLv(k){if(!k||k==='hero'){const h=H()||{};return {lv:h.lv||1,exp:h.exp||0,need:need(h.lv||1)};}
  const x=XB();if(!x[k]&&!x.hero){const h=H()||{};return {lv:h.lv||1,exp:h.exp||0,need:need(h.lv||1)};}
  return lvFrom(allyTotal(k),capLv());}
let last=null;
if(window.R854?.victory){
  const v0=R854.victory;
  R854.victory=function(c,base){
    const x=v0.apply(this,arguments);
    try{
      const b=(typeof battle!=='undefined'?battle:null),p=pct('hero'),X=XB();
      last={pct:p,bonus:0,base:x,b,add:{},pcts:{hero:p},lv0:{}};
      if(x>0&&p>0){const add=Math.min(Math.max(0,R854.room()-x),Math.round(x*p/100));last.bonus=add;last.add.hero=add;X.hero=(X.hero||0)+add;}
      // 出战队友：各算各的
      const who=[];try{for(const u of (b&&b.heroes)||[])if(u&&u.ally&&!who.includes(u.ally))who.push(u.ally);}catch(e){}
      for(const k of who){
        const pk=pct(k),info=allyLv(k);last.pcts[k]=pk;last.lv0[k]=info.lv;
        if(x>0&&pk>0){const room=Math.max(0,totalAt(capLv())-(allyTotal(k)+x));const add=Math.min(room,Math.round(x*pk/100));
          if(add>0){X[k]=(X[k]||0)+add;last.add[k]=add;}}
      }
      if(last.bonus)return x+last.bonus;
    }catch(e){console.warn('R1219JY exp',e)}
    return x;
  };
}
// 战后结算页（r859）每一行用：本人这场拿了多少、现在几级、进度
function member(k,b){
  const J=last;if(!J||J.b!==b)return null;
  if(k==='hero')return {pct:J.pct,gain:J.base+(J.bonus||0)};
  const i=allyLv(k);return {pct:J.pcts[k]||0,gain:J.base+(J.add[k]||0),lv:i.lv,lv0:J.lv0[k]||i.lv,cur:i.exp,need:i.need};
}
// 队友属性、名片等级按自己的等级
if(typeof allyStats==='function')allyStats=(orig=>function(k){
  const h=H();if(!h||!h.jyx)return orig.apply(this,arguments);
  const L=allyLv(k).lv,l0=h.lv;if(L===l0)return orig.apply(this,arguments);
  h.lv=L;try{return orig.apply(this,arguments);}finally{h.lv=l0;}
})(allyStats);
if(typeof memberInfo==='function')memberInfo=(orig=>function(k){
  const o=orig.apply(this,arguments);
  try{if(k&&k!=='hero'&&o&&H()?.jyx){const i=allyLv(k);o.lv=i.lv;o.realm=realmOf(i.lv);o.exp=i.exp;o.need=i.need;}}catch(e){}
  return o;
})(memberInfo);

// ---------- 三、经验宝石来源（12-20 02:17 作者：卡死）----------
// 只有这几处出：① 绛蘅（万妖塔一层首领）首次打倒 1 颗五级；② 悬赏榜大悬赏（r1219xs/bounty.js）两条各 1 颗五级；
// ③ 万妖塔一层宝箱（内苑那只放定魂符的箱子）1 颗五级；④ 玄天城日常小悬赏（r852/board.js）交付时 15% 给 1 颗一级；
// ⑤ 铸剑师礼包 3 颗五级（r858/gift.js）；⑥ 少数藏得深的野外宝箱（见下 FIELD）。其他（普通宝箱、打怪、商店、转轮）一律不出。合成靠剑炉「宝石合成」页（两颗合一颗，不垫料）。
const GEM5='g_jy5';
if(typeof endBattle==='function')endBattle=(orig=>function(win){
  try{
    const b=typeof battle!=='undefined'?battle:null,c=b&&b.cfg;
    if(win===true&&c&&!b._jy1219&&ITEM_DB[GEM5]&&c.tower===1&&c.boss&&!F().jy_jianghe){
      b._jy1219=1;F().jy_jianghe=1;addItem(GEM5,1);c.loot=(c.loot?c.loot+'、':'')+ITEM_DB[GEM5].name;
    }
  }catch(e){console.warn('R1219JY drop',e)}
  return orig.apply(this,arguments);
})(endBattle);
function towerChest(){   // 万妖塔一层 · 内苑 第二只箱子（定魂符那只）
  try{const C=window.R443&&R443.CHEST;const lists=[];
    if(C&&C.c&&C.c[1])lists.push(C.c[1][2]);
    const M=TMAPS.wyt_f1c;if(M&&M.chests)for(const ch of M.chests)if(ch.items&&ch.items.some(it=>it[0]==='f_dinghun'))lists.push(ch.items);
    for(const L of lists)if(Array.isArray(L)&&!L.some(it=>it[0]===GEM5))L.push([GEM5,1]);}catch(e){console.warn('R1219JY chest',e)}
}
towerChest();setTimeout(towerChest,0);
// ⑥ 12-20 03:05 作者补充：还有少数藏得深的野外宝箱也有（前期一、二级为主，难找的给三级）。按 [地图, 格子列, 行] 认箱子（坐标见 TMAPS）。
const FIELD=[['seal_field',4,4,1],      // 后山 · 林间 西北角
  ['lin_forest',4,21,1],                // 山外树林 西南角
  ['ly_cave',6,16,2],                   // 落云岭 · 岩隙藏洞 深处
  ['m_yy_tiger',4,24,2],                // 幽影林 · 追虎迷径 西头岔路
  ['m_nw_creek',2,2,2],                 // 初入秘境 · 绛荚分溪 西北角
  ['m_xx_b2',22,9,3]];                  // 地下二层 · 炼魂密室（难找，三级）
function fieldChests(){
  for(const [m,c,r,lv] of FIELD){try{const M=TMAPS[m],id=CR.gemId('jy',lv);if(!M||!M.chests||!ITEM_DB[id])continue;
    const ch=M.chests.find(h=>Math.round(h.c)===c&&Math.round(h.r)===r);if(ch&&ch.items&&!ch.items.some(it=>/^g_jy/.test(it[0])))ch.items.push([id,1]);}catch(e){}}
}
fieldChests();setTimeout(fieldChests,0);
// ⑦ 12-20 03:09 作者：一级、二级可在星旋的「星辰宝库」（玉佩里，用星辰点兑换；星辰点靠做事迹 / 支线拿）换，鼓励多做支线；三级以上不卖。
//   价格按星辰点的来路定：玉佩事迹全做完一共约 1275 点，练气层其余货 25～80 点、凝丹层 150～300 点。
//   一级（+4%）40 点，限 3 颗；二级（+8%）120 点，限 2 颗（凝丹层开了才换得到）。
//   限量是为了不让人拿星辰点把经验宝石堆成三级以上（两层全换完也只够合出一颗四级）。
const JADE=[{id:'jyg1',tier:1,item:'g_jy',name:'经验宝石',ch:'经',price:40,max:3,tag:'一级 · 修为',
    desc:'一颗一级经验宝石：镶进兵器，拿这把兵器的人打赢后修为 +4%（每人算自己的）。宝库里一共三颗。两颗同级可在剑炉「宝石合成」页合成高一级。'},
  {id:'jyg2',tier:2,item:'g_jy2',name:'经验宝石',ch:'经',price:120,max:2,tag:'二级 · 修为',
    desc:'一颗二级经验宝石：镶进兵器，拿这把兵器的人打赢后修为 +8%（每人算自己的）。宝库里一共两颗。三级往上宝库不换，只有首领、悬赏和宝箱里有。'}];
try{const SH=window.R386&&R386.SHOP;if(SH)for(const q of JADE){if(SH.some(x=>x.id===q.id))continue;
  const it=Object.assign({},q,{buy(){addItem(q.item,1);}});
  let i=-1;SH.forEach((x,j)=>{if(x.tier===q.tier)i=j;});SH.splice(i<0?SH.length:i+1,0,it);}}catch(e){console.warn('R1219JY jade',e)}
try{if(typeof tileSetMap==='function')tileSetMap=(orig=>function(){try{towerChest();fieldChests();}catch(e){}return orig.apply(this,arguments);})(tileSetMap);}catch(e){}

window.R1219JY={GIVEN,XIAN_L,GIFT_SHOP,pct,ofItem,weaponOf,get last(){return last},CAP,lineOf,allyLv,capLv,member,towerChest,fieldChests,FIELD};
})();
