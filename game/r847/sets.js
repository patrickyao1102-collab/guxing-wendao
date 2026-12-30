// R847 · 五行盘只产散件。套装身份跟随独立实例，原型、货架和旧剧情装备保持原样。
(()=>{
'use strict';
const G=GEARFUSE, CR=CRAFT, mat=CR.MAT, parts=['weapon','wrist','armor','shoe','acc'];
// 高阶炉的部位用途独立于五行炉的兵防分类。
// R860 · 取消洛尘冠饰栏。昼夜轮占洛尘兵器位，对蚀日及任何套装都按兵器计一件。
const slots=parts,titles=['兵器','护腕','衣甲','鞋履','饰品'];
const uses={
  weapon:'fang tooth horn duanren yuntie qnhantie yaomu',
  wrist:'thorn tielin zhuao',
  armor:'hide shike xuantu813',
  shoe:'wing yingpi shetui silk',
  acc:'yanjing jinsi yingya',
  common:'wx_jin wx_mu wx_shui wx_huo wx_tu neidan xcsha jiapian tengpi yugu langpi shougu gupian tiejia xingjing songxin bhpo fhyu cyling bahua fcxiang ymzhu hzgen bhgu lnzhu chling'
};
// 作者 12-21：引魂境十套，每套一种核心料，只从万妖塔一至六层首领和主线、支线头目处得到。
const CORE=[
  ['m_bhpo','白虎锋魄','jin','万妖塔二层首领「白虎之魂」','白虎残魂凝成的一缕锋芒，握在手里像握着一柄不肯回鞘的剑。'],
  ['m_fhyu','冥凰焚羽','huo','万妖塔三层首领「九劫冥凰」','冥凰褪下的一根尾羽，羽尖的火从不熄灭。'],
  ['m_cyling','沉渊龙鳞','shui','万妖塔四层首领「沉渊龙女」','龙女颈下的一片逆鳞，摸上去冰凉，映得出深渊的水光。'],
  ['m_bahua','绛蘅花蕊','mu','万妖塔一层首领「彼岸花精」','彼岸花心里最红的一点蕊，凑近了能听见极轻的弦音。'],
  ['m_fcxiang','负城香烬','tu','万妖塔五层首领「负城庙祝」','负城庙里供了百年的香烬，压在掌心沉得像一块城砖。'],
  ['m_ymzhu','幽冥帝珠','tu','万妖塔六层首领「殷无赦」','幽冥帝冠上坠下的一颗黑珠，入夜时会自己亮起来。'],
  // 作者 12-21：套装核心料只从万妖塔首领处得。一至四层首领各出两种。
  ['m_hzgen','花冢灵根','mu','万妖塔一层首领「彼岸花精」','花冢底下盘了千年的一截灵根，断口处还在慢慢渗出清露。'],
  ['m_bhgu','白虎骨甲','jin','万妖塔二层首领「白虎之魂」','白虎肩胛上褪下的一片骨甲，敲上去像敲一面铜钲。'],
  ['m_lnzhu','龙女寒珠','shui','万妖塔四层首领「沉渊龙女」','龙女泪凝的一颗寒珠，握久了掌心会结一层薄霜。'],
  ['m_chling','赤凰惊翎','huo','万妖塔三层首领「九劫冥凰」','冥凰振翅时迸落的一根翎羽，羽脉里窜着细碎的雷火。']
];
for(const [id,name,wx,src,desc] of CORE){
  if(!ITEM_DB[id])ITEM_DB[id]={name,mat:true,wx,rare:1,price:0,sell:300,desc:desc+'珍稀——'+src+'掉落。'};
  if(!mat[id])mat[id]={c:null,wx,g:3};
  CR.ART?.add(id);ITEM_DB[id].r400=1;   // R946 图标放在 r400i/，走 r400 的图标绘制
}
// 作者 12-22：料按框分三等——金框（首领核心，只有引魂境有）、蓝框（小首领 / 支线 / 宝箱 / 精英，凝丹境起才有）、无框（小怪掉）。
const BLUE=new Set('thorn silk tielin gupian yuntie xingjing songxin jinsi tiejia qnhantie neidan xcsha'.split(' ').map(n=>'m_'+n));
for(const [id,m] of Object.entries(mat))m.q=CORE.some(c=>c[0]===id)?'gold':BLUE.has(id)&&m.g>=2?'blue':'plain';
for(const [kind,names] of Object.entries(uses))for(const name of names.split(' ')){
  const m=mat['m_'+name];
  if(m)m.part847=kind;
}
function accepts(id,index){
  const type=mat[id]?.part847;
  return !!slots[index]&&!!type&&(type==='common'||type===slots[index]);
}
function usage(id){
  const type=mat[id].part847;
  return type==='common'?'通用':titles[slots.indexOf(type)];
}
const yang=new Set(('fang tooth horn thorn yanjing yuntie xingjing songxin shike tiejia xcsha duanren yaomu yugu shougu yingya zhuao wx_jin wx_mu wx_huo qnhantie').split(' '));
for(const [id,m] of Object.entries(mat)){
  m.yin=yang.has(id.slice(2))?'阳':'阴';
  const it=ITEM_DB[id];
  it.yin=m.yin;
  it.desc='【'+(m.wx?WX5.WX[m.wx].n:'无行')+' · '+m.yin+' · 星卦'+usage(id)+'料】'+
    it.desc.replace(/【(兵器|衣甲|百搭)[^】]*】/,'');
}
const sets=[
  ['hero|攻|m_bhpo','叶孤星','星河','阳阴阳阴阴阳阳阴','jin','星河剑 星河腕 星河衣 星河靴 星河佩',
    [['暴击 +4%',{crit:.04}],['暴伤 +12%',{cd:.12}],['移星 · 换纹当招伤害 +30%',{rune:.30}]]],
  ['yunting|迅捷|m_chling','云霆','云雷','阳阴阳阳阴阳阴阳','huo','云雷剑 云雷腕 云雷甲 云雷靴 云雷佩',
    [['暴击 +4%',{crit:.04}],['破防 +10%',{pj:.10}],['惊雷 · 雷系技能追加一道落雷',{thunder847:1}]]],
  ['linxue|控守|m_cyling','林雪','霜华','阴阳阴阴阳阴阳阴','shui','霜华剑 霜华腕 霜华衣 霜华履 霜华佩',
    [['减伤 4%',{guard:.04}],['出手回灵 10 点',{mpRegen:10}],['冰镜 · 反震所受伤害的 22%',{fz:.22}]]],
  ['shenle|回复|m_hzgen','神乐','竹韵','阴阳阳阴阳阴阴阳','mu','竹韵笛 竹韵腕 竹韵衣 竹韵履 竹韵坠',
    [['出手回灵 5 点',{mpRegen:5}],['治疗强度 +12%',{heal:.12}],['回春 · 出手后回复自身 8% 气血',{regen:.08}]]],
  ['luochen|昼 · 攻|m_fcxiang','洛尘','蚀日','阳阳阴阴阴阴阳阳','tu','昼夜轮 蚀日腕 蚀日甲 蚀日靴 蚀日坠',
    [['减伤 4%',{guard:.04}],['暴伤 +12%',{cd:.12}],['轮转 · 昼夜换面首招倍率由 1.35 升至 1.5',{eclipse847:1}]]],
  // 作者 12-21：引魂境起每人两套，一套偏攻、一套偏守或回复。下面五套是新加的另一路（属性以后再细分）。
  // 阴阳纹与原套正好相反：放的料越贴哪一套的纹样，越容易出哪一套；放同样的料也可能出另一套。
  ['hero2:hero|守|m_bhgu','叶孤星','星垣','阴阳阴阳阳阴阴阳','jin','星垣剑 星垣腕 星垣衣 星垣靴 星垣佩',
    [['减伤 4%',{guard:.04}],['反震所受伤害的 12%',{fz:.12}],['星垣 · 出手后回复自身 6% 气血',{regen:.06}]]],
  ['yunting2:yunting|重击|m_fhyu','云霆','炎魄','阴阳阴阴阳阴阳阴','huo','炎魄剑 炎魄腕 炎魄甲 炎魄靴 炎魄佩',
    [['暴伤 +12%',{cd:.12}],['破防 +10%',{pj:.10}],['炎魄 · 暴伤再 +15%',{cd:.15}]]],
  ['linxue2:linxue|攻|m_lnzhu','林雪','寒锋','阳阴阳阳阴阳阴阳','shui','寒锋剑 寒锋腕 寒锋衣 寒锋履 寒锋佩',
    [['暴击 +4%',{crit:.04}],['暴伤 +12%',{cd:.12}],['寒锋 · 破防 +12%',{pj:.12}]]],
  ['shenle2:shenle|音攻|m_bahua','神乐','清商','阳阴阴阳阴阳阳阴','mu','清商笛 清商腕 清商衣 清商履 清商坠',
    [['暴击 +4%',{crit:.04}],['破防 +10%',{pj:.10}],['清商 · 暴伤 +15%',{cd:.15}]]],
  ['luochen2:luochen|夜 · 灵|m_ymzhu','洛尘','望舒','阴阴阳阳阳阳阴阴','tu','昼夜轮 望舒腕 望舒甲 望舒靴 望舒坠',
    [['出手回灵 8 点',{mpRegen:8}],['减伤 4%',{guard:.04}],['望舒 · 出手后回复自身 6% 气血',{regen:.06}]]]
].map(([key,owner,name,pattern,el,names,fx],row)=>{
  const [head,tag,core]=key.split('|'),[id,who=id]=head.split(':');
  return {id,who,tag,core,owner,name,pattern,el,row,names:names.split(' '),fx,parts,wheel:who==='luochen'};
});
// 洛尘兵器位锁定为本命昼夜轮，穿着即算一件。
const wheelOn=(s,eq)=>!!s.wheel&&!!eq&&!!window.R818&&eq.weapon===R818.ID;
// 作者 12-21：仙器（星痕剑、流云仙衣、洛尘昼夜轮）穿在身上，可顶替任意套装的同部位一件。
const xianOn=(eq,sl)=>!!eq&&!!eq[sl]&&!!window.R1220ATTR&&R1220ATTR.isXian(eq[sl]);
const byWho=new Map(sets.map(s=>[s.id,s]));   // 键是套装 id；原五套的 id 就是角色名，旧存档照旧
const of=id=>id&&byWho.get(S.hero?.fg?.[id]?.set847);
function state(s){
  const eq=s.who==='hero'?S.hero.equip:S.allyEq?.[s.who];
  const slotOf=id=>S.hero.fg?.[id]?.part847;
  const real=s.parts.filter(sl=>of(eq?.[sl])===s&&slotOf(eq[sl])===sl).length;
  // 仙器只在至少穿着一件真套装时才顶替，否则不算套装。
  const worn=real?s.parts.filter(sl=>sl==='weapon'&&wheelOn(s,eq)||xianOn(eq,sl)||of(eq?.[sl])===s&&slotOf(eq[sl])===sl):[];
  const owned=new Set(worn);
  for(const id in S.hero.bag)if(S.hero.bag[id]>0&&of(id)===s&&s.parts.includes(slotOf(id)))owned.add(slotOf(id));
  return {worn:worn.length,owned:owned.size};
}
const levels=[4,4,5];   // 作者 12-21：套装只在 4 件、5 件触发（4 件得前两条，5 件得核心特效）
function effects(who,fx){
  for(const s of sets)if(s.who===who)effects1(s,fx);
  try{const g=guaFx(who);for(const k of ['crit','guard','cd','heal'])if(g[k])fx[k]=(fx[k]||0)+g[k];}catch(e){}
}
function effects1(s,fx){
  const eq=GEAR5.eqOf(s.who);
  const real=s.parts.filter(sl=>of(eq[sl])===s&&ITEM_DB[eq[sl]]?.slot===sl).length;
  const n=real?s.parts.filter(sl=>sl==='weapon'&&wheelOn(s,eq)||xianOn(eq,sl)||of(eq[sl])===s&&ITEM_DB[eq[sl]]?.slot===sl).length:0;
  s.fx.forEach((entry,i)=>{
    if(n>=levels[i])for(const [k,v] of Object.entries(entry[1]))fx[k]=(fx[k]||0)+v;
  });
}
// 各套借同境界、同部位的普通丙款作词条底板，独立判类。
function family(s,part,tier){
  const slot=part;
  const type=tier===3&&slot==='weapon'&&s.who==='shenle'?'di':slot;
  return R831Gear.rows.find(r=>r.tier===tier&&r.type===type&&r.el===s.el);
}
function suffix(s){return '（'+s.name+'·套装 '+state(s).owned+'/5）';}
const namesBefore=new WeakMap();
function stamp(it,e,xid){
  // 不同存档可能重复使用同一实例序号。清除上次登记的专属限定。
  if(it.r847){
    delete it.r847;delete it.set847;delete it.wtypeWho;delete it.wtype;
    if(namesBefore.has(it)){
      Object.defineProperty(it,'name',namesBefore.get(it));
      namesBefore.delete(it);
    }
    const raw=ITEM_DB[e.b];
    if(raw.wtype){it.wtype=raw.wtype;it.wtypeWho=raw.wtypeWho}
    if(!raw.baseHeal&&it.baseHeal)it.baseHeal=0;
  }
  const s=byWho.get(e.set847);
  // R860 · 旧存档冠饰原以佩饰为底板。套装冠改登记为同套饰品，散件冠改为普通饰品。
  // 实例号、强化、孔位、宝石和词条原样保留，只改部位。
  if(e.part847==='crown'){
    e.crown860=1;
    if(e.set847)e.part847='acc';else delete e.part847;
    if(it.slot==='crown')it.slot='acc';
    if(it.wtypeWho&&it.wtypeWho.length===1&&it.wtypeWho[0]==='luochen'&&!ITEM_DB[e.b]?.wtypeWho)delete it.wtypeWho;
  }
  if(!s)return;
  const i=s.parts.indexOf(e.part847);
  if(i<0)return;
  const tier=GEAR6.tierOf(e.b),row=family(s,e.part847,tier);
  // 旧版套装保留实例号、强化、孔位和词条。主角已穿戴的旧件只校正一次。
  if(e.b!==row.ids[2]&&!S.hero.gear851)R844.oldSetBase.set(e,e.b);
  e.b=it.base=row.ids[2];
  // 凝丹及以前竹韵笛借剑的词条底板，攻击与治疗仍按笛阶计算。
  const type=!i&&s.who==='shenle'?'di':e.part847;
  // 作者 12-21：套装基础属性有浮动——最低与普通装备相同，最高比成语装备再高一截（×1.12）。每件在打造时定好自己的浮动值 e.k847。
  if(typeof e.k847!=='number')e.k847=Math.random();
  const lo=R844.main(tier,type),hi=R844.main(tier,type,true),main={};
  for(const key of Object.keys(lo))main[key]=Math.round(lo[key]+((hi[key]||lo[key])*1.12-lo[key])*e.k847);
  for(const key of ['atk','def','maxhp','maxmp','spd','baseHeal']){
    if(main[key]||it[key])it[key]=main[key]||0;
  }
  it.r847=true;it.set847=s.who;it.slot=e.part847;it.name=s.names[i];it.wtypeWho=[s.who];
  if(!i&&s.who==='shenle'){
    it.wtype='di';
    REFINE_WRAP();
  }
  // 在强化读数上加动态后缀。切换存档时仍保留原来的 setter。
  const desc=Object.getOwnPropertyDescriptor(it,'name');
  namesBefore.set(it,desc);
  Object.defineProperty(it,'name',{configurable:true,enumerable:true,set:desc.set,
    get(){const n=desc.get.call(it);return n.replace(/( \+\d+)?$/,end=>suffix(s)+end);}});

}
const icon=itemIcon,atlas=new Image();
atlas.src='r847/sets.webp?v=1';
const atlas2=new Image();atlas2.src='r847/sets2.webp?v=1';   // R945 新五套：5×5 均匀格，每格 256
const xs=[0,265,481,778,1003,1254],ys=[0,249,499,746,991,1254];
function tile(s,i,x,y,r){
  if(s.wheel&&!i&&window.R818){
    const im=R818.images.icon;
    ctx.save();ctx.beginPath();ctx.roundRect(x-r,y-r,2*r,2*r,.27*r);ctx.fillStyle='#120c14';ctx.fill();
    if(im.naturalWidth)ctx.drawImage(im,x-r,y-r,2*r,2*r);
    ctx.restore();
    return;
  }
  if(s.row>=5){
    if(!atlas2.naturalWidth)return;
    ctx.save();ctx.beginPath();ctx.roundRect(x-r,y-r,2*r,2*r,.27*r);ctx.clip();
    ctx.drawImage(atlas2,i*256,(s.row-5)*256,256,256,x-r,y-r,2*r,2*r);ctx.restore();
    return;
  }
  if(!atlas.naturalWidth)return;
  const j=s.row;
  ctx.save();ctx.beginPath();ctx.roundRect(x-r,y-r,2*r,2*r,.27*r);ctx.clip();
  ctx.drawImage(atlas,xs[i],ys[j],xs[i+1]-xs[i],ys[j+1]-ys[j],x-r,y-r,2*r,2*r);ctx.restore();
}
// 引魂档另有四件固定五行的剧情专物，也用 rk=3。只认各部位的四字款和灵犀一点。
const idioms=new Set(R831Gear.rows.map(row=>row.ids[3]));
idioms.add('c_lingxi');
function isIdiom(id){
  return !!ITEM_DB[id]?.slot&&!of(id)&&idioms.has(GEAR6.baseOf(id));
}
// 两张 ImageGen 原画各 4×4 格。只裁取当前帧，光尾、亮斑、明暗全在图内。
function sheet(src){
  const image=new Image();
  image.src='r847/'+src+'.webp?v=1';
  window.IMG_GUARD?.bump(image);
  return image;
}
const orbit=sheet('orbit'),glint=sheet('glint');
// 第二格逆行，剪掉以保持顺时针。手绘帧的定位差在取图时校正。
const order=[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
const ox=[-1,-1,0,1,0,0,3,2,2,0,-2,-2,-2,-2,-2,-2];
const oy=[-1,-2,-3,-2,-4,-4,-3,-2,-1,0,-1,-1,-2,-4,-3,-3];
function cel(im,n,cx,cy,size){
  if(!im.complete||!im.naturalWidth)return;
  const x=n%4*128,y=(n>>2)*128;
  const dx=im===orbit?ox[n]:0,dy=im===orbit?oy[n]:0;
  ctx.drawImage(im,x+4+dx,y+4+dy,120,120,cx-size/2,cy-size/2,size,size);
}
// x 是图标左缘。返回给装备名预留的宽度，资源首次解码时保持排版。
function prefix(id,x,y,size){
  let w=0;
  if(isIdiom(id)){
    const frame=order[Math.floor(performance.now()/75)%order.length];
    cel(orbit,frame,x+size/2,y,size);
    w=size+Math.max(2,Math.round(size*.11));
  }
  const g=guaOf(id);
  if(g){const r=size*.36;g.forEach((v,i)=>guaSeal(v,x+w+r+i*(2*r+3),y,r));w+=sealW(id,size);}
  return w;
}
function centerPrefix(id,cx,y,size,textWidth){
  const idW=isIdiom(id)?size+Math.max(2,Math.round(size*.11)):0,pw=idW+sealW(id,size);
  if(!pw)return cx-textWidth/2;
  const left=cx-(textWidth+pw)/2;
  prefix(id,left,y,size);
  return left+pw;
}
function mark(x,y,r){
  const n=Math.min(15,Math.floor(performance.now()%1840/70));
  cel(glint,n,x+r*.74,y-r*.71,Math.min(36,r*.94));
}
itemIcon=function(id,x,y,r){
  const s=of(id);
  if(!s||!(s.row>=5?atlas2:atlas).naturalWidth){
    const result=icon.apply(this,arguments);
    if(r>=11&&isIdiom(id))mark(x,y,r);
    return result;
  }
  if(r>=11)R827.slot(id,x,y,2.24*r);
  tile(s,s.parts.indexOf(ITEM_DB[id].slot),x,y,r);
};
const equip=equipItem,ally=equipAlly;
equipItem=function(id){
  if(of(id)&&of(id).who!=='hero')return false;
  return equip.apply(this,arguments);
};
window.equipAlly=function(who,id){
  if(of(id)&&of(id).who!==who)return false;
  return ally.apply(this,arguments);
};
// 每个材料档单独分配成语份额。剔除原版套装件，避免件数改变权重。
function pool(slot,el,p2,rare,rate,heat,owner){
  const out=[],key=slot;
  for(const [tier,p] of rare?[[3,1]]:[[1,1-p2],[2,p2]]){
    if(!p)continue;
    const candidates=tier===3?R831Gear.soul(key,el):CR.POOL[key][tier][el];
    const cell=candidates.filter(id=>!GEAR5.setOfItem(id)&&!GEAR6.NO_FORGE[id]&&
      (tier!==3||key!=='weapon'||!owner||(ITEM_DB[id].wtype==='di')===(owner==='shenle')));
    const top=cell.filter(id=>GEAR6.rankOf(id)===3),other=cell.filter(id=>GEAR6.rankOf(id)!==3);
    const weights=other.map(id=>[54-heat*2,21,25+heat*2][GEAR6.rankOf(id)]);
    const sum=weights.reduce((v,n)=>v+n,0);
    other.forEach((id,i)=>out.push([id,p*(100-rate)*weights[i]/sum]));
    top.forEach(id=>out.push([id,p*rate/top.length]));
  }
  return out;
}
// 合法部位始终有成品。只在内部计算契合度，不把对错信息传到盘面。
function affinity(method,index,hour,mats,needs){
  const seven=method===1,part=slots[index],eligible=sets.filter(s=>s.parts.includes(part)&&!(s.wheel&&part==='weapon'));
  const count=mats.filter((m,i)=>m.wx===needs[i]).length;
  let suit,phase=0,fit=count/mats.length,weights=null;
  if(seven){
    const seed=mats.reduce((n,m)=>n+m.g+(m.c==='W'?1:0),index)%5;
    phase=2;   // 作者 12-21：七星与时辰无关，固定取中档
    suit=eligible[(hour+index)%eligible.length];
  }else{
    // 作者 12-21：按阴阳纹样与五行加权随机抽套。越贴越容易出，但同样的料也可能出另一套。
    let best=-1,top=0;
    weights=eligible.map(s=>{
      const n=mats.filter((m,i)=>m.yin===s.pattern[i]).length,e=mats.filter(m=>m.wx===s.el).length;
      const c=mats.filter(m=>m===mat[s.core]).length;   // 放了这套的核心料，大幅偏向这一套
      const v=Math.pow(.35+n/8,2)*Math.pow(1+e,1.5)*(1+4*c);   // 五行定角色为主，阴阳定攻守两套；反纹也有一成上下机会
      if(n>best)best=n;
      if(v>top){top=v;suit=s;}
      return v;
    });
    // 作者 12-22：八卦不看阴阳了——成色只看五行合了几格（fit 照旧是五行命中率）。
    // 套装随机，但放了哪套的核心料，那一套大概率（约七成）出；核心件数最多的那套为准
    let bc=0;for(const s of eligible){const c=mats.filter(m=>m===mat[s.core]).length;if(c>bc){bc=c;suit=s;}}
    if(bc){const n=eligible.length;weights=eligible.map(s=>s===suit?(n>1?.7*(n-1)/.3:1):1);}
  }
  // 低契合区间只到五行水平。超过一半后逐步恢复高级词条与套装机会。
  const gain=Math.max(0,fit*2-1);
  const rate=fit<=.5?2+fit*2:3+gain*(seven?3+phase:3);
  const setRate=gain*gain*(seven?.6+.2*phase:3);
  let H=fit<=.5?Math.round(fit*4)-2:Math.round(gain*(seven?phase:3)),sr=setRate,extra={};
  // 作者 12-22：七星看「星位」——斗勺四星（天枢～天权）定白字，斗柄三星（玉衡～摇光）定词条；七星全合＝七星连珠。
  if(seven){
    const spoon=[0,1,2,3].filter(i=>mats[i].wx===needs[i]).length,handle=[4,5,6].filter(i=>mats[i].wx===needs[i]).length;
    if(spoon>=3)H+=spoon-2;
    extra={spoon,handle,lianzhu:spoon===4&&handle===3};
  }
  // 八卦看「对宫」——乾坤、坎离、震巽、艮兑四对，一阴一阳才算调和；调和越多越容易出套装、成色越好。
  else if(method===2){ if(fit>=1)H+=1; }   // 八格五行全合，白字再高一档
  return Object.assign({suit,phase,fit,gain,H,rate,setRate:method===2?100:sr,part,slot:part,el:suit.el,eligible,weights,byCore:typeof byCore!=='undefined'?byCore:null},extra);
}
// 套装先按每炉绝对概率抽取。余下炉次的成语权重已按剩余份额归一化。
function draw(a){
  // 作者 12-22（卦象版）：八卦打造——放了核心料按 setP 出套装（引魂配料越多越稳），不成或没放核心就出成语装备；件件带卦。
  if(a.method===2){
    const gua={gua:guaRoll(a.mats||[])};
    if(a.suit&&Math.random()<(a.setP??1)){
      if(a.weights){
        let r=Math.random()*a.weights.reduce((v,n)=>v+n,0);
        for(let i=0;i<a.eligible.length;i++)if((r-=a.weights[i])<=0){a.suit=a.eligible[i];break;}
      }
      return {base:family(a.suit,a.part,3).ids[2],suit:Object.assign({set847:a.suit.id,part847:a.part},gua)};
    }
    // 作者 12-22：不成套 → 出 resRealm 境界的装备；好料（金框 / 蓝框 / 高一境界的料）越多越容易是成语，全是无框料只出普通装备
    const t=a.resRealm||3,base=Math.random()<(a.idiomP??1)?idiomPick(a.part,t,a.el)||normalPick(a.part,t,a.el):normalPick(a.part,t,a.el)||idiomPick(a.part,t,a.el);
    if(base)return {base,suit:gua};
    return {base:CR.roll(a),suit:gua};
  }
  return {base:CR.roll(a),suit:null};
}
// ===== 卦象（作者 12-22）：卦只跟装备挂钩。名字前一个小圆章写卦字；身上凑到 4 卦起有属性，逐档叠加，和套装属性一起算。
const GUA_N=Array.from('乾坤震巽坎离艮兑'),GUA_YANG=[1,0,1,0,1,0,1,0],GUA_EL=['jin','tu','mu','mu','shui','huo','tu','jin'];
const GUA_COL={jin:'#e8c24a',mu:'#5fc45c',shui:'#4f9bff',huo:'#f0553f',tu:'#b98a55'};
// 隐藏规则：基础 乾坤 5、其余 15；刚料（攻击料）多 → 阳卦 ×1.5，柔料多 → 阴卦 ×1.5；每格五行 +3 给对应的卦；乾坤最多 12。
function guaRoll(mats){
  const w=[5,5,15,15,15,15,15,15],cl=mats.filter(m=>m&&m.c);
  const W=cl.filter(m=>m.c==='W').length,A=cl.length-W;
  for(let i=0;i<8;i++){
    if(W>A&&GUA_YANG[i])w[i]*=1.5;
    if(A>W&&!GUA_YANG[i])w[i]*=1.5;
    for(const m of mats)if(m&&m.wx===GUA_EL[i])w[i]+=3;
  }
  w[0]=Math.min(12,w[0]);w[1]=Math.min(12,w[1]);
  const n=Math.random()<.3?2:1,out=[];
  for(let k=0;k<n;k++){
    let r=Math.random()*w.reduce((v,x,i)=>v+(out.includes(i)?0:x),0);
    for(let i=0;i<8;i++){if(out.includes(i))continue;if((r-=w[i])<=0){out.push(i);break;}}
  }
  return out.sort((x,y)=>x-y);
}
function idiomPick(slot,tier,el){
  const els=el?[el]:['jin','mu','shui','huo','tu'];
  const cand=[];
  for(const e of els){
    const list=tier===3?R831Gear.soul(slot,e):(CR.POOL[slot]?.[tier]?.[e]||[]);
    for(const id of list)if(ITEM_DB[id]&&GEAR6.rankOf(id)===3&&!GEAR5.setOfItem(id)&&!GEAR6.NO_FORGE?.[id]&&ITEM_DB[id].wtype!=='di')cand.push(id);
  }
  return cand.length?cand[Math.floor(Math.random()*cand.length)]:null;
}
function normalPick(slot,tier,el){
  const els=el?[el]:['jin','mu','shui','huo','tu'],cand=[];
  for(const e of els)for(const id of (tier===3?R831Gear.soul(slot,e):(CR.POOL[slot]?.[tier]?.[e]||[])))if(ITEM_DB[id]&&GEAR6.rankOf(id)!==3&&!GEAR5.setOfItem(id)&&!GEAR6.NO_FORGE?.[id]&&ITEM_DB[id].wtype!=='di')cand.push(id);
  return cand.length?cand[Math.floor(Math.random()*cand.length)]:null;
}
const guaOf=id=>{const g=S.hero?.fg?.[id]?.gua;return Array.isArray(g)&&g.length?g:null;};
const GUA_TIERS=[[4,'气血 +10%',{hpP:.10}],[5,'攻击、防御 +10%',{atkP:.10,defP:.10}],[6,'暴击 +10%，减伤 +5%',{crit:.10,guard:.05}],
  [7,'全属性 +6%',{allP:.06}],[8,'八卦归一 · 暴击伤害 +20%，治疗效果 +20%',{cd:.20,heal:.20}]];   // 作者 12-22：八卦归一不要开场护盾，改加治疗
function guaHave(who){
  const eq=GEAR5.eqOf(who)||{},have=new Set();
  for(const sl of slots)for(const g of guaOf(eq[sl])||[])have.add(g);
  return have;
}
function guaFx(who){
  const n=guaHave(who).size,fx={};
  for(const [need,,e] of GUA_TIERS)if(n>=need)for(const k in e)fx[k]=(fx[k]||0)+e[k];
  return fx;
}
function wearer(id){
  if(!id)return null;
  if(Object.values(S.hero?.equip||{}).includes(id))return 'hero';
  for(const [w,e] of Object.entries(S.allyEq||{}))if(e&&Object.values(e).includes(id))return w;
  return null;
}
// R955 · Codex 手绘卦符印章（亮 / 暗两套）；图没载好时退回代码画的圆章
const GUA_KEY=['qian','kun','zhen','xun','kan','li','gen','dui'],GUA_IM={};
function guaIm(g,off){const k=GUA_KEY[g]+(off?'_off':'');let im=GUA_IM[k];if(!im){im=GUA_IM[k]=new Image();im.src='r955/gua_'+k+'.webp?v=1';window.IMG_GUARD?.bump(im);}return im.complete&&im.naturalWidth?im:null;}
function guaSeal(g,cx,cy,r,off){
  const im=window.GUA_ICON847?guaIm(g,off):null;   // 作者 12-22：卦符看不懂，改回写字（「坎」「离」）；图标先留着不用
  if(im){ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,cx-r*1.12,cy-r*1.12,r*2.24,r*2.24);ctx.restore();return;}
  if(off){ctx.save();ctx.globalAlpha*=.3;guaSeal(g,cx,cy,r);ctx.restore();return;}
  const c=GUA_COL[GUA_EL[g]];
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=c;ctx.fill();
  ctx.lineWidth=Math.max(1,r*.12);ctx.strokeStyle='rgba(255,246,220,.85)';ctx.stroke();
  ctx.font='700 '+Math.round(r*1.3)+'px '+(window.R386_KIT?R386_KIT.KAI():'serif');ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#fffaf0';ctx.fillText(GUA_N[g],cx,cy+r*.06);ctx.restore();
}
function sealW(id,size){const g=guaOf(id);if(!g)return 0;const r=size*.36;return g.length*(2*r+3)+3;}
function lines(base,a,n,pref,t){
  const seven=a.method===1,h=Math.max(0,a.H||0),phase=a.phase||0;
  const route=G.routeOf(base,a.el),special=route.keys.filter(k=>G.FORGE_ONLY.includes(k));
  const keys=route.keys.filter(k=>!special.includes(k));
  const priority=pref.filter(k=>keys.includes(k));
  let chance=.06+.01*h,vr=[.04*h,.68+.05*h],top=.21+.025*h;
  if(a.method){
    const gain=a.gain,low=Math.min(1,a.fit*2);
    const mix=(base,peak)=>base+(peak-base)*gain;
    chance=mix(.04+.02*low,seven?.46+.08*phase:.46);
    vr=[gain*(seven?.52+.08*phase:.5),mix(.58+.1*low,1)];
    top=mix(.14+.07*low,seven?1.5+.25*phase:1.3);
    if(gain>0&&Math.random()<gain)n=Math.max(n,Math.random()<.45?2:1);
    if(seven){n+=a.handle===3?1:0;top*=1+.1*(a.handle||0);if(a.lianzhu)n+=1;}   // 斗柄合得多，词条多且好；七星连珠再多一条
  }
  if(n&&special.length&&Math.random()<chance){
    const key=special[Math.floor(Math.random()*special.length)];
    priority.unshift(key);keys.push(key);
  }
  return G.rollLines(base,Math.min(3,n),priority,t,top,vr,{keys,sig:route.sig,top:route.top});
}
// 每次施法只记一次追加命中。封脉本身无伤害，在真正执行技能时触发。
function strike(p,t){
  if(!t?.alive||!battle||battle.state==='end')return;
  const f=feet(t);
  if(hasEl('hbolt'))el('hbolt',{x:f.x,y:f.y+8,h:f.y+20,fps:24,layer:1,alpha:1.6});
  playSnd('sfx_thunder',.5);
  floatText(t.x,t.y-t.h-28,'云雷 · 惊雷','#e6cbff',28);
  R854.thunder(p,t);
}
const act=doHeroAction,hit=applyDamage,seal=SK4.ACT.fengmai797;
let cast=null;
doHeroAction=async function(k){
  const b=battle,p=b?.active||b?.P;
  if(p?.ally!=='yunting'||!['ult','yunlei','jiutian'].includes(k)||!GEAR5.activeFx('yunting').thunder847)
    return act.apply(this,arguments);
  const token=cast={p,b};
  try{return await act.apply(this,arguments)}finally{if(cast===token)cast=null}
};
applyDamage=function(t,d){
  const c=cast,fire=c&&c.b===battle&&t?.side==='enemy'&&t.alive&&d>0&&battle.active===c.p;
  if(fire)cast=null;
  const r=hit.apply(this,arguments);
  if(fire&&battle===c.b)strike(c.p,t.alive?t:aliveEnemies()[0]);
  return r;
};
SK4.ACT.fengmai797=async function(p){
  const b=battle,r=await seal.apply(this,arguments);
  if(b&&b===battle&&p?.ally==='yunting'&&GEAR5.activeFx('yunting').thunder847)strike(p,aliveEnemies()[0]);
  return r;
};
// R860 · 旧存档里洛尘身上的冠饰卸回乾坤袋，物品不丢。
function uncrown(){
  const e=S.allyEq?.luochen,h=S.hero;
  if(!e||!h?.bag||!Object.prototype.hasOwnProperty.call(e,'crown'))return;
  const id=e.crown;
  delete e.crown;
  if(id)h.bag[id]=(h.bag[id]||0)+1;
}
try{uncrown()}catch(er){}
setInterval(()=>{try{uncrown()}catch(er){}},1000);
// 作者 12-21：首领掉多种材料；主线、支线（尤其隐藏支线）和宝箱也出珍稀料。
const CORES=['m_bahua','m_hzgen','m_bhpo','m_bhgu','m_cyling','m_lnzhu','m_fhyu','m_chling','m_fcxiang','m_ymzhu'];
const RARES=['m_tiejia','m_xingjing','m_gupian','m_songxin','m_yuntie','m_qnhantie','m_jinsi','m_xuantu813','m_neidan','m_xcsha'].filter(id=>ITEM_DB[id]);   // 普通珍稀料，不含核心料
const hash=str=>{let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0;};
const pick=(list,seed)=>list[hash(seed)%list.length];
function give(list,title){
  const got={};
  for(const id of list)if(ITEM_DB[id]){addItem(id,1);got[id]=(got[id]||0)+1;}
  if(Object.keys(got).length)box847(got,title);
}
// 走查 12-23：支线、首领另给的珍稀料原来只在底下闪一行字 → 等没有对话、没有战斗的空当弹「获得物品」；一分钟都没空才退回一行字
function box847(got,title){
  const line=()=>{try{toast(title+'：'+Object.entries(got).map(([id,n])=>ITEM_DB[id].name+' ×'+n).join('、'),3000)}catch(e){}};
  if(!window.itemGet)return line();
  const t0=Date.now();let calm=0;
  const iv=setInterval(()=>{
    let free=false;
    try{free=S.scene===drawMap&&!!world.map&&!world.locked&&!battle&&!dialog&&!choice&&!sysPanel&&!S.menu&&!(S.fade>.05)&&!window.IG_OPEN?.()&&!window.ITEMGET_ACTIVE?.()&&!(window.LOADING_SHOWN?.()>0)}catch(e){}
    calm=free?calm+1:0;
    if(calm<2){if(Date.now()-t0>60000){clearInterval(iv);line();}return;}
    clearInterval(iv);world.locked=true;if(world.player)world.player.moving=false;
    const un=()=>{world.locked=false};
    Promise.resolve(itemGet(Object.entries(got).map(([id,n])=>({icon:'item:'+id,id,name:ITEM_DB[id].name,count:'×'+n,desc:ITEM_DB[id].desc||''})),title)).then(un,un);
  },300);
}
const FLOOR_CORES=[null,['m_bahua','m_hzgen'],['m_bhpo','m_bhgu'],['m_cyling','m_lnzhu'],['m_fhyu','m_chling'],['m_fcxiang'],['m_ymzhu']];
function coreDrop(n){
  const cs=FLOOR_CORES[n];
  if(!cs)return;
  // 本层核心料：两种的各一份再随机多一份；只有一种的两份。另加一份普通珍稀料。
  const r=Math.random,list=cs.length>1?cs.concat([cs[Math.floor(r()*cs.length)]]):[cs[0],cs[0]];
  give(list.concat([RARES[Math.floor(r()*RARES.length)]]),'万妖塔首领掉落');
}
// 野外妖王：初次打倒时多掉两样珍稀料（按五行搭配）
const YW_MORE={boar:['m_xuantu813'],wolf:['m_gupian'],leopard:['m_xingjing','m_yuntie'],spider:['m_jinsi'],
  treant:['m_songxin'],rhino:['m_tiejia','m_neidan','m_qnhantie'],xingwolf:['m_yuntie'],songxiao:['m_xcsha'],chuanshanjia:['m_xuantu813']};   // 核心料不在这里出
setTimeout(()=>{try{for(const y of window.R370_YW||[]){const more=YW_MORE[y.id];if(!more||y.r847)continue;y.r847=1;y.extra=(y.extra||[]).concat(more.filter(id=>ITEM_DB[id]));}}catch(e){console.warn('R847 yw',e)}},0);
// 支线：隐藏支线必给两份珍稀料；普通支线三成给一份（核心料只在万妖塔）
const HIDDEN_Q=new Set(['r943_sword']);
(function sq(){
  if(typeof window.SQ_AFTER!=='function')return setTimeout(sq,800);
  if(SQ_AFTER.r847)return;
  const old=SQ_AFTER;
  window.SQ_AFTER=async function(q){
    const r=await old.apply(this,arguments);
    try{
      const f=S.flags||(S.flags={}),key='r847_sq_'+q.id;
      if(!f[key]){f[key]=1;
        if(q.hidden||HIDDEN_Q.has(q.id))give([pick(RARES,q.id),pick(RARES,q.id+'#')],'隐藏支线另得');
        else if(hash(q.id)%10<3)give([pick(RARES,q.id)],'支线另得');}
    }catch(e){console.warn('R847 sq',e)}
    return r;
  };
  SQ_AFTER.r847=1;
})();
// 宝箱：15 级起的箱子按位置固定约三成多一份珍稀料，好箱子必有（核心料不在宝箱出）
setInterval(()=>{try{
  if(!S.hero||(S.hero.lv||1)<15)return;
  for(const ch of world.chests||[]){
    if(ch.opened||ch.r847||!Array.isArray(ch.items))continue;
    ch.r847=1;
    const seed=world.mapName+'_'+ch.c+'_'+ch.r,rich=ch.items.some(([id])=>ITEM_DB[id]?.slot||ITEM_DB[id]?.fabao);
    if(rich||hash(seed)%10<3)ch.items=ch.items.concat([[pick(RARES,seed),1]]);   // 换新数组，不改地图原始定义
  }
}catch(e){}},700);
(function hook(){
  if(!window.R854||!R854.clear)return setTimeout(hook,500);
  if(R854.clear.r847)return;
  const old=R854.clear;
  R854.clear=function(n){const r=old.apply(this,arguments);try{coreDrop(n)}catch(e){console.warn('R847 core',e)}return r;};
  R854.clear.r847=1;
})();
// 卦象：气血 / 攻防 / 全属性百分比在开战时加到这一场的人身上；八卦归一开场一层护盾。收场前把多给的气血上限退回去。
if(typeof startBattle==='function')startBattle=(orig=>function(){
  const r=orig.apply(this,arguments);
  try{const b=battle;for(const u of (b&&b.heroes)||[]){
    const g=guaFx(u.ally||'hero');if(!Object.keys(g).length)continue;
    const hp=(g.hpP||0)+(g.allP||0),ad=(g.atkP||0)+(g.allP||0),all=g.allP||0;
    if(hp){const d=Math.round(u.maxhp*hp);u.maxhp+=d;u.hp+=d;u._gua847=d;}
    if(ad){u.atk=Math.round(u.atk*(1+ad));u.def=Math.round(u.def*(1+ad));}
    if(all&&u.spd)u.spd=Math.round(u.spd*(1+all));
    if(g.shield847){u.shield=u.shieldMax=Math.round(u.maxhp*.15);}
  }}catch(e){console.warn('R847 gua',e);}
  return r;
})(startBattle);
if(typeof endBattle==='function')endBattle=(orig=>function(){
  try{for(const u of (battle&&battle.heroes)||[])if(u._gua847){u.maxhp-=u._gua847;u.hp=Math.min(u.hp,u.maxhp);u._gua847=0;}}catch(e){}
  return orig.apply(this,arguments);
})(endBattle);
const coreSrc=s=>{const i=FLOOR_CORES.findIndex(c=>c&&c.includes(s.core));return i>0?'万妖塔'+'一二三四五六'[i-1]+'层':'';};
window.R847={guaRoll,guaOf,guaHave,guaFx,GUA_N,GUA_EL,GUA_COL,GUA_TIERS,guaSeal,wearer,idiomPick,give,YW_MORE,coreDrop,coreSrc,CORE,xianOn,sets,byWho,parts,slots,titles,accepts,usage,affinity,levels,of,state,effects,stamp,tile,pool,draw,lines,suffix,isIdiom,prefix,centerPrefix,wheelOn,uncrown};
})();
