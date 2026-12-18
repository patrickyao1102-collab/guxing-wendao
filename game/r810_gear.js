// 引魂装备的原型与五行格共用同一份名录。五行与商店短名随独立实例存档。
(() => {
  const TIER = 3, LV = 21, ELS = ['jin','mu','shui','huo','tu'];
  const PREFIX = { jin:'太白', mu:'青帝', shui:'玄冥', huo:'朱明', tu:'后土' };
  const WT_WHO = { jian:['hero','yunting','linxue'], di:['shenle'], quan:['luochen'] };
  const TYPE = { jian:'剑', di:'笛', quan:'拳甲', wrist:'护腕', armor:'衣甲', shoe:'鞋履', acc:'饰品' };
  // 最后一件是成语精品。普通件按下标列出，其余为稀有件。
  const LIST = [
    ['weapon','jian',['霜华剑','裂空剑','摇光剑','斩妖剑','落英剑','惊鸿照影'], [0,1]],
    ['weapon','di',['幽冥笛','寒玉笛','落雁笛','空山引凤'], [0,1]],
    ['weapon','quan',['裂魂拳甲','狮王臂铠','赤焰爪','狮吼碎魂'], [2]],
    ['wrist','',['锁魂腕','银鳞护腕','镇妖腕','缚灵护腕','月华腕钏','锁魂银鳞'], [0,2]],
    ['armor','',['银鳞宝甲','玄羽法袍','镇魂甲','赤霞袍','月影纱衣','玄羽流光'], [2,3]],
    ['shoe','',['踏月靴','幽影靴','逐月靴','飞羽靴','步莲履','幽影逐月'], [0,1]],
    ['acc','',['引魂玉','青冥坠','七星佩','照妖镜','双鱼佩','七星照魂'], [0,1]]
  ];
  const FEM = new Set(['落英剑','落雁笛','月华腕钏','月影纱衣','步莲履','双鱼佩']);
  // 按原测试表凝丹主属性 ×1.8、身法 ×1.4 取整，笛偏灵力、拳甲偏防御。
  const STATS = { jian:{atk:50}, di:{atk:43,maxmp:40}, quan:{atk:45,def:6},
    wrist:{atk:22}, armor:{def:31,maxhp:234}, shoe:{spd:7,def:7,maxhp:72}, acc:{atk:9,maxhp:162} };
  const SPECIAL = [
    ['g7_chengtian','承天剑','weapon','jin',{atk:66,spd:2},'七剑之首，剑脊刻着日月星辰。'],
    ['g7_dimian','帝冕金旒','acc','tu',{atk:9,def:9},'仿幽冥帝君的冠旒所铸。'],
    ['g7_zhubi','朱笔','acc','huo',{atk:14},'笔尖的朱砂，入炉也烧不干。'],
    ['g7_zhaohun','招魂铃','acc','shui',{atk:9,maxmp:90},'一枚无声的铜铃。']
  ];
  GEAR6.TIER_CN[TIER] = '引魂档';
  GEAR6.LV[TIER] = LV;
  CRAFT.FEE[TIER] = 900;
  const BASES = [], cells = {};
  for (const sl of GEAR5.SLOTS) {
    cells[sl] = Object.fromEntries(ELS.map(el => [el, []]));
    GEAR6.GRID[sl][TIER] = CRAFT.POOL[sl][TIER] = cells[sl];
  }
  function define(id,name,slot,wt,rk,st,desc,el) {
    const it = ITEM_DB[id] = { name,slot,price:0,sell:rk===3?1500:900+rk*120,lvReq:LV,
      _lv10:1,rk,dang:TIER,r406:1,forgeOnly:rk!==0,desc:desc+'（需要 21 级）',...st };
    if (wt) Object.assign(it,{wtype:wt,wtypeWho:WT_WHO[wt]});
    if (FEM.has(name)) it.fem=1;
    if (el) it.wx = WX5.GEAR[id] = el;
  }
  for (const [sl,wt,names,common] of LIST) {
    const type=wt||sl, group={0:[],2:[],3:[]};
    names.forEach((name,i)=>{
      const id='g7_'+type+'_'+(i+1), rk=i===names.length-1?3:common.includes(i)?0:2;
      const st={...STATS[type]}, main=sl==='armor'?'def':sl==='shoe'||sl==='acc'?'maxhp':'atk';
      if (rk) st[main]+=Math.max(1,Math.round(st[main]*(rk===3 ? .06 : .03)));
      if (wt==='di') st.maxmp+=rk*10;
      if (wt==='quan') st.def+=rk*2;
      define(id,name,sl,wt,rk,st,'引魂档'+TYPE[type]+['。','','，稀有。','。'][rk]);
      BASES.push(id); group[rk].push(id);
    });
    // 每个五行格轮排普通、稀有、精品。剑、笛、拳甲分别轮排。
    ELS.forEach((el,i)=>{ for (const r of [0,2,3]) cells[sl][el].push(group[r][i%group[r].length]); });
  }
  for (const [id,nm,sl,el,st,d] of SPECIAL) {
    define(id,nm,sl,sl==='weapon'?'jian':'',3,st,d,el);
    cells[sl][el].push(id);
  }
  // 五份相同珍稀主料仍走普通件保底。
  for (const [id,m] of Object.entries(CRAFT.MAT)) if (m.g===3 && m.c && m.wx)
    CRAFT.FIXED[id]=cells[m.c==='W'?'weapon':'armor'][m.wx][0];

  function stampEl(id,el) {
    const rec=S.hero.fg?.[id], it=ITEM_DB[id];
    if (!rec || !it || !PREFIX[el]) return;
    rec.el=el;
    it.wx=WX5.GEAR[id]=el;
    if (!rec.r800 && !ITEM_DB[rec.b].wx) {
      const b=ITEM_DB[rec.b];
      it.name=(b.rk===3?'':PREFIX[el]+'·')+b.name.replace(/ \+\d+$/,'');
    }
  }

  ITEM_DB.w_ningshuang={name:'凝霜剑',slot:'weapon',wtype:'jian',wx:'shui',lvReq:13,_lv10:1,
    set389:'ningshuang',dang:2,atk:12,spd:1,price:0,sell:0,r406:1,desc:'极品灵器。万年寒铁锻成，出鞘凝霜。凝霜套兵器，可与天霜剑替换。（需要 13 级）'};
  WX5.GEAR.w_ningshuang='shui';
  function auctionSword() {
    const f=S.flags;
    if (!f.auc_sword || f.r810Sword) return;
    S.hero.bag ||= {};
    const owns = id => id && GEAR6.baseOf(id)==='w_ningshuang';
    if (!Object.keys(S.hero.bag).some(id=>owns(id) && itemCount(id)>0) &&
        ![S.hero.equip,...Object.values(S.allyEq||{})].some(eq=>owns(eq?.weapon)))
      addItem('w_ningshuang',1);
    f.r810Sword=1;
  }
  ITEM_DB.c_lingxi={name:'灵犀一点',slot:'acc',wx:'shui',lvReq:1,_lv10:1,dang:1,rk:3,atk:3,maxhp:50,
    price:0,sell:0,r406:1,desc:'藏经阁暗箱里的玉佩。玉心一点灵光，照见有缘人。'};
  WX5.GEAR.c_lingxi='shui';
  async function openLingxi() {
    const id=GEARFUSE.newInst('c_lingxi',['crit:2','pj:4','atkP:6','mpF:14','spdP:4'],3);
    CRAFT.setRefine(id,5);
    addItem(id,1);
    const name='灵犀一点 +5';
    const rewards=[{id,icon:'item:'+id,name,desc:GEAR6.rankName(id)+' · 饰品　五条副属性 · 三个空孔'}];
    const bonus=window.R835?.hiddenReward();
    if(bonus){
      addItem(bonus,1);
      rewards.push({id:bonus,icon:'item:'+bonus,name:ITEM_DB[bonus].name,desc:ITEM_DB[bonus].desc});
    }
    if(window.itemGet)await itemGet(rewards,'打开宝箱');
    else await showPanel('打开宝箱',rewards.map(it=>'!'+it.name));
  }
  // 线装册直接取原图。与装备格、货架共享底图和缓存。
  const bookIcon=window.R370_ICON;
  if (bookIcon) window.R370_ICON=id=>{
    const base=GEAR6.baseOf(id);
    return /^g7_/.test(base) || base==='c_lingxi' || base==='w_ningshuang' ? GEAR6.icon(base) : bookIcon(id);
  };
  window.R810={PREFIX,LIST,BASES,TIER,ELS,stampEl,auctionSword,openLingxi};
})();
