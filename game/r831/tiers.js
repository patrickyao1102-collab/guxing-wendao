// R831 · 常规装备按境界、部位（引魂兵器再分剑笛）、五行分组。
// 数组下标固定为货架普通、普通乙、普通丙、成语。剧情和本命装备不进组。
(()=>{
'use strict';
const {GRID,baseOf}=GEAR6, {POOL}=CRAFT, els=R810.ELS;
const rows=[], byBase=new Map(), specials={};
const types=['weapon','wrist','armor','shoe','acc'];
const basic={
  weapon:['atkP','atkF','crit','pj','penFlat','heal'],
  di:['atkP','crit','heal','hlP','spdP'],
  wrist:['atkP','atkF','pj','penFlat','hpP','defF'],
  armor:['defP','hpP','defF','hpF','mpF'],
  shoe:['spdP','spdF','hpF','defP','hpP'],
  acc:['crit','atkP','heal','mpF','spdP']
};
// 每组乙、丙、成语各有两项互斥的专属候选。五行和境界轮换两件普通款的侧重。
const pairs={
  weapon:[['xx','hpP'],['ke','spdF'],['cd','spdP']],
  di:[['ny','mpF'],['xj','pj'],['cd','atkF']],
  wrist:[['xx','crit'],['ke','hlP'],['fz','mpF']],
  armor:[['fz','atkF'],['ny','hlP'],['dx','heal']],
  shoe:[['xj','atkF'],['dx','xb'],['fz','hlP']],
  acc:[['ny','jc'],['xj','xb'],['cd','wu']]
};
const names={
  weapon:['鸣钢剑','青枝剑','凝露剑','赤砂剑','嵩石剑'],
  wrist:['錾银腕','藤纹腕','潮纹腕','焰纹腕','石甲腕'],
  armor:['金丝甲','松青衣','霜绡衣','丹霞甲','岩皮甲'],
  shoe:['银扣靴','青萝履','听雨靴','火云履','登岩靴'],
  acc:['金叶坠','木兰佩','清泉珠','赤玉环','岫玉符']
};
const labels=[
  {weapon:'钢剑 桦剑 铁剑 铜剑 重剑',wrist:'钉腕 布腕 护腕 铜腕 皮腕',armor:'铁甲 锦衫 鳞甲 漆甲 皮甲',shoe:'铁靴 云履 水靴 短靴 皮靴',acc:'金佩 玉佩 水佩 火佩 土佩'},
  {weapon:'龙泉 松纹 冰纹 炎铁 岩纹',wrist:'钢腕 藤腕 冰腕 炎腕 岩腕',armor:'玄鳞 天蚕 水云 绛纱 岩甲',shoe:'快靴 追风 冰靴 麂靴 岩靴',acc:'庚环 乙环 癸环 丙环 戊环'}
];
const prices={weapon:3000,di:3000,wrist:2250,armor:3250,shoe:2450,acc:2000};
const oldGrades={w_jinggang:1,w_hantie:2,w_chitong:1,a_leather:0,a_yulin:2,r_hantie:1,r_chitong:2,r_mabu:0,s_cuge:0,s_chipi:1,c_wx_mu:1,c_wx_jin:1};
// 新款借同部位原图，主属性用本档普通基准，不复制套装、强化、专属限制。
function add(id,name,model,rank,el,icon){
  const b=ITEM_DB[model],tier=b.dang;
  const it=ITEM_DB[id]={name,slot:b.slot,rk:rank,dang:tier,_lv10:1,r406:1,icon831:icon,
    price:0,sell:tier===3?1140:rank===1?150:185,lvReq:GEAR6.LV[tier],forgeOnly:true,
    desc:GEAR6.TIER_CN[tier]+' · '+name+'。可从打造或掉落获得。'};
  for(const k of ['atk','def','maxhp','maxmp','spd','wtype','wtypeWho'])if(b[k])it[k]=b[k];
  if(el)it.wx=WX5.GEAR[id]=el;
  return id;
}
const flute=add('g7_di_5','听泉笛','g7_di_1',2,null,'g7_di_2');
R810.BASES.push(flute);
for(const tier of [1,2,3])for(const slot of types)for(const [i,el] of els.entries()){
  const old=GRID[slot][tier][el], next=[];
  const split=tier===3&&slot==='weapon';
  for(const type of split?['weapon','di']:[slot]){
    let ids;
    if(tier===1){
      const [a,b,top]=old;
      const second=b==='w_hanxing'?add('w_831_shui','流泉剑',a,1,el,'w_bingwen'):b;
      const third=add('g831_'+slot+'_'+el,names[slot][i],a,2,el,GRID[slot][2][el][2]);
      ids=[a,second,third,top];
    }else if(tier===2)ids=old.slice();
    else{
      const key=type==='weapon'?'jian':type;
      const family=old.filter(id=>id.startsWith('g7_'+key+'_'));
      const [a,b,top]=family;
      const pool=R810.BASES.filter(id=>id.startsWith('g7_'+key+'_')&&ITEM_DB[id].rk===2);
      ids=[a,b,pool[(pool.indexOf(b)+1)%pool.length],top];
    }
    const base=ids[0],b=ITEM_DB[base],common=basic[type];
    const [p,q,z]=pairs[type],personal=(i+tier)%2?[[],p,q,z]:[[],q,p,z];
    const tag=tier===3?'bj_'+type+'_'+el:'bj_'+base;
    const label=tier===3?'白青冥朱坤'[i]+({weapon:'剑',di:'笛',wrist:'腕',armor:'甲',shoe:'靴',acc:'佩'})[type]:labels[tier-1][type].split(' ')[i];
    const quality=oldGrades[base]??(i+types.indexOf(slot)+tier)%3;
    const row={tier,slot,type,el,ids,common,personal,tag,label,quality,price:tier===3?prices[type]:b.price};
    rows.push(row);
    ids.forEach((id,j)=>{
      if(!byBase.has(id))byBase.set(id,new Map());
      byBase.get(id).set(el,{row,j,route:{keys:common.concat(personal[j]),common,personal:personal[j],
        sig:null,top:j===3,name:ITEM_DB[id].name}});
    });
    next.push(...ids);
  }
  if(tier===3)specials[slot+el]=old.filter(id=>!next.includes(id));
  GRID[slot][tier][el]=POOL[slot][tier][el]=next;
}
// 正式货架与行囊共用 R809 引魂原图。新增听泉笛沿用寒玉笛的图。
for(const id of byBase.keys())if(id.startsWith('g7_')&&id!==flute)window.R490?.ids.add(id);
window.REFINE_WRAP?.();
function find(id,el){
  const b=baseOf(id),m=byBase.get(b);
  if(!m)return;
  return m.get(el||WX5.GEAR[id]||ITEM_DB[id]?.wx)||m.values().next().value;
}
function allowed(id){
  const group=find(id);
  return group?group.j===0:!ITEM_DB[baseOf(id)]?.forgeOnly;
}
function soul(slot,el){return POOL[slot][3][el].concat(specials[slot+el]);}
window.R831Gear={rows,find,allowed,soul};
R844.templates();
R402_SHOP.initArmory();
})();
