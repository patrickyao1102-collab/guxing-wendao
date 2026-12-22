// R844 · 练气为初始阶。目标阶由角色等级决定，实际兵器阶单独存档。
(()=>{
'use strict';
const tier=lv=>Math.min(9,Math.max(1,Math.ceil((lv||1)/10)));
const realm=t=>realmOf(t*10-9).slice(0,2);
function stage(wheel){
  const h=S.hero;
  return wheel?h?.wheelStage844||1:Math.max(h?.xhStage843||1,S.flags?.xh_grade?2:1);
}
// R851 · 逐项列出整数底数，避免从上阶舍入值累乘。每对依次为成语、普通（含套装）。
const sword=[[0,28,38,53,73,100,138,190,261,359],[0,24,33,46,63,87,120,165,227,312]];
const flute=[[0,24,33,46,63,87,120,165,227,312],[0,21,29,40,55,76,105,144,198,272]];
const medium=[[0,18,25,34,47,64,88,121,167,230],[0,16,22,30,41,56,77,106,146,201]];
const minor=[[0,10,14,19,26,36,50,69,95,131],[0,9,12,17,23,32,44,60,83,114]];
const health=[[0,90,124,171,236,326,450,621,857,1183],[0,79,109,150,207,285,394,543,750,1035]];
const swords=sword[0],flutes=medium[0];
function main(t,type,idiom=false){
  const i=idiom?0:1;
  switch(type){
    case 'weapon':return {atk:sword[i][t]};
    case 'di':return {atk:flute[i][t],baseHeal:medium[i][t]};
    case 'armor':return {def:medium[i][t]};
    case 'wrist':return {atk:medium[i][t]};
    case 'shoe':return {def:minor[i][t],spd:minor[i][t]};
    case 'crown':
    case 'acc':return {maxhp:health[i][t],def:minor[i][t]};
  }
}
function stats(t,wheel){
  return wheel?{atk:Math.round(swords[t]*1.06),baseHeal:Math.round(flutes[t]*1.08)}
              :{atk:Math.round(swords[t]*1.125)};
}
const names=[
  '星辰砂 星魄晶 星核 星河玉 星云螺 星穹棱晶 劫星陨铁 太初星髓',
  '朝阳露 烈阳晶魄 金乌羽 赤阳莲 日冕珠 曜凤鳞 劫阳心 太初日轮',
  '月魄霜 弦月晶 银蟾羽 玄月莲 月华珠 寒月鳞 劫月心 太阴月珏'
];
const atlas=new Image(), tiles=new Map();
atlas.src='r844/materials.webp?v=1';
const source=['万妖塔冲层、塔里首领、妖王','白昼妖兽 · 如黑风谷','夜间妖兽 · 如幽影林'];
const mats=names.map((row,i)=>row.split(' ').map((name,j)=>{
  const id=i+j===0?'m_xcsha':'m_844_'+i+'_'+(j+2);
  tiles.set(id,i*8+j);
  if(!ITEM_DB[id])ITEM_DB[id]={name,price:0,sell:0,cat:'材料',rare:1,
    desc:realm(j+2)+'境 · '+(i?'昼夜轮':'星痕剑')+'进阶材料。'+source[i]+'，胜利后有机会获得。'};
  return id;
}));
const icon=itemIcon;
itemIcon=function(id,x,y,r){
  if(!tiles.has(id)||!atlas.naturalWidth)return icon.apply(this,arguments);
  const n=tiles.get(id);
  ctx.save();ctx.beginPath();ctx.roundRect(x-r,y-r,r*2,r*2,r*.36);ctx.clip();
  ctx.drawImage(atlas,n%6*128,Math.floor(n/6)*128,128,128,x-r,y-r,r*2,r*2);ctx.restore();
};
const sand=R386.SHOP.find(it=>it.id==='m_xcsha');
if(sand){
  sand.left=()=>stage(false)>=2||S.hero.bag.m_xcsha?0:1;
}
function materials(t,wheel){
  if(t<2)return [];
  const j=t-2;
  return wheel?[[mats[1][j],source[1]],[mats[2][j],source[2]]]
    :[[mats[0][j],j?source[0]:'玉佩 · 星辰宝库凝丹层（350 点）']];
}
const rates=[0,0,24,20,17,14,11,9,7,5];
function award(b){
  const c=b?.cfg,t=tier(S.hero.lv);
  if(!c||t<2||b.rolled844)return;
  b.rolled844=true;
  const beast=c.yw||c.trial||c.tower||b.enemies?.some(e=>e._type||/^m_/.test(e.key));
  const give=id=>{addItem(id,1);c.loot=(c.loot?c.loot+'、':'')+ITEM_DB[id].name};
  const star=Math.max(3,Math.min(t,stage(false)+1)),pair=Math.min(t,stage(true)+1);
  if(t>=3&&(c.yw||c.trial||c.tower)&&Math.random()<((c.boss||c.yw) ? .6 : .15))give(mats[0][star-2]);
  if(beast&&Math.random()*100<rates[pair])give(mats[TOD()==='night'?2:1][pair-2]);
}

// R831 原型、货架、独立实例均从校正后的底数读。旧档仅补主角已经穿上的差额。
const keys=['atk','def','maxhp','maxmp','spd'],previous=new Map();
// 旧档只在首次读入时用旧曲线反推穿戴值。副属性的面板差额仍交给 heroSync。
const oldSwords=[0,21,30,53,71,95,127,170,228,306],old844=new Map();
const oldSetBase=new WeakMap();
function templates(){
  const db=ITEM_DB;
  REFINE_WRAP();
  for(const id of Object.keys(db)){
    const it=db[id];
    // 走查 12-23：桃木剑是练功用的木剑，留在 4 攻，不跟同阶兵器一起拉到 24——不然第一把好剑「寒星剑」换上去等于没加攻击
    if(!it.slot||it.base||id==='a_liuyun'||id==='w_wood'||it.bound818)continue;
    const old=REFINE_WRAP.raw844(id);
    previous.set(id,old);
    if(WX5.isXH(id))continue;
    const rank=GEARFUSE.tierOfId(id),t=Math.min(3,rank);
    let st;
    switch(it.slot){
      case 'weapon':
        st={atk:old.atk||[0,20,28,50][t]};
        break;
      case 'armor':st={def:old.def||[0,11,17,31][t]};break;
      case 'wrist':st={atk:old.atk||[0,9,12,22][t]};break;
      case 'shoe':st={def:old.def||[0,3,4,7][t],spd:old.spd||[0,3,5,7][t]};break;
      case 'acc':st={maxhp:old.maxhp||[0,50,90,162][t],def:old.def||old.atk||[0,3,5,9][t]};break;
      default:continue;
    }
    old844.set(id,st);
    const idiom=R831Gear.find(id)?.j===3||id==='c_lingxi';
    const now=main(rank,it.wtype==='di'?'di':it.slot,idiom);
    for(const k of keys)if(old[k]||now[k])it[k]=now[k]||0;
    if(now.baseHeal)it.baseHeal=now.baseHeal;
  }
  REFINE_WRAP();
  for(const id of Object.keys(S.hero?.fg||{}))CRAFT.reg(id,true);
}
function migrate(h){
  // 走查 12-23：老存档手上还拿着桃木剑的，当初按 24 加进了面板，现在底数回到 4，把多算的 20 扣掉（只做一次）。
  // 已经换上寒星剑等别的兵器的不用补：换剑那一刻桃木剑的 24 已经整个减掉，新剑的攻击是足额加的。
  if(!h.wood1223){
    h.wood1223=1;
    if(h.equip?.weapon==='w_wood'&&(h.gear851||h.gear844||(h.lv||1)<=9&&h.atk>=60))h.atk-=20;
  }
  if(h.gear851)return;
  const from844=!!h.gear844;
  h.gear851=1;
  const f=S.flags||{}, legacy=f.gf467, grade0=f.xh_grade, stage0=h.xhStage843||0;
  h.gear844=1;
  if(!from844&&(h.equip?.weapon==='w_xinghen2'||h.bag?.w_xinghen2))h.xhStage843=Math.max(3,stage0);
  if(h.xhStage843>=2)f.xh_grade=1;
  if(!legacy||!h.equip)return;
  for(const id of Object.values(h.equip)){
    if(!id)continue;
    const rec=h.fg?.[id],base=rec?.b||id,lv=h.refine?.[id]||0;
    if(id==='a_liuyun'){
      if(!from844)h.maxhp-=f.gf_lyv?.maxhp??160;
      continue;
    }
    const orig=oldSetBase.get(rec)||base;
    let old=previous.get(orig);
    if(from844){
      old=old844.get(orig);
      if(WX5.isXH(orig))old={atk:Math.round(oldSwords[stage(false)]*1.125)};
      // R847 套装只对第一项做过至少低一点的校正。
      if(rec?.set847&&orig===base&&old){
        const row=R831Gear.find(base,rec.el)?.row;
        const key={weapon:'atk',armor:'def',wrist:'atk',shoe:'def',acc:'maxhp'}[row?.slot];
        const best=row&&old844.get(row.ids[3]);
        if(best?.[key]>1)old=Object.assign({},old,{[key]:Math.min(old[key],best[key]-1)});
      }
    }
    if(!old||!ITEM_DB[id])continue;
    for(const k of keys){
      let v=old[k]||0;
      if(!from844&&WX5.isXH(base)&&k==='atk')v+=stage0*(stage0+3);
      if(v>0)v=Math.max(1,Math.round(v*(rec?.m||1)));
      if(v>0&&lv){
        if(h.refined841||from844){
          const raw=v;
          for(let i=1;i<=Math.min(5,lv);i++)v+=Math.max(1,Math.round(raw*i/20));
        }else v+=Math.max(lv,Math.round(v*.15*lv));
      }
      if(!from844&&k==='atk'&&id==='w_xinghen'&&grade0)v+=8;
      h[k]=(h[k]||0)+(ITEM_DB[id][k]||0)-(ITEM_DB[id]._gfLeg?GEARFUSE.legOf(id,k):0)-v;
    }
  }
  h.refined841=1;
  h.hp=Math.min(h.hp,h.maxhp);h.mp=Math.min(h.mp,h.maxmp);
}
window.R844={main,previous,oldSetBase,tier,realm,stage,stats,swords,flutes,templates,migrate,award,materials,rates};
})();
