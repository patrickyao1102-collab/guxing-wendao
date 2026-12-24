// ================= R1004 · 装备名字按品质分三档（作者 12-23 第 18 条）=================
// 作者：「装备名字太大了、太高级了。比如刚打造的白装「青帝·青冥坠」，名字不适合这种垃圾装备。」
// 规矩（只换显示的名字，属性、图标、编号、存档一个字不动；旧存档里的装备跟着显示新名）：
//   白、绿 → 朴素名（下面这张表）；  蓝、紫 → 原来的名字；  红、金 → 凝丹、引魂档前面再加五行神名（太白 / 青帝 / 玄冥 / 朱明 / 后土）；练气档的精钢剑、兽皮甲不配这么大的名头，不加。
//   同一件装备加了副属性、镶了宝石升了颜色，名字跟着变大气。
// 不改的：四字成语装备、专属套装和五行套（赤炎、白虹、紫电……要靠名字认是哪一套）、星痕剑等本命和剧情给的；
//   赤霄剑、云锦长衫、乙木环、霞光羽衣（任务和掌柜的台词里点名提到）；兵甲坊货签上本来就是「霜剑、银甲」这种短名，白绿时照旧。
// 回退：网址加 ?names1004off
(function () {
  'use strict';
  if (/[?&]names1004off/.test(location.search) || typeof ITEM_DB === 'undefined' || !window.GEAR6 || !window.GEARFUSE || !window.R810) return;
  // ---------- 练气、凝丹：原名 → 白绿名 ----------
  const T12 = {
    w_longquan: '百锻剑', w_youlong: '软铁剑', w_zheliu: '柳叶剑', w_yingyue: '水磨剑', w_budong: '石脊剑', w_831_shui: '青石剑',
    a_iron: '铁片软甲', g831_armor_huo: '红漆甲', g831_armor_jin: '铜丝甲', g831_armor_shui: '白绢衣', a_xuanlin: '黑鳞甲', a_tiancan: '蚕丝衣', a_shuiyun: '蓝布衫', a_jiangsha: '红纱衫', a_cuiwei: '绿绸衫', a_tingxue: '白棉衣', a_zhengchen: '旧战甲',
    s_buyun: '青布履', g831_shoe_huo: '红布履', g831_shoe_jin: '铜扣靴', g831_shoe_mu: '草编履', g831_shoe_shui: '油布靴', g831_shoe_tu: '登山靴', s_zhuifeng: '软底靴', s_fenghuo: '红底靴', s_lueying: '轻便靴', s_taqing: '青底履', s_taxue: '毡底靴', s_tashan: '厚底靴',
    g831_wrist_jin: '錾铜腕', g831_wrist_shui: '水纹腕', r_chilian: '红绳缠腕', r_qieyu: '铁片护腕', r_chanzhi: '木纹护腕', r_shuyu: '石珠护腕', r_panshi: '牛皮护臂',
    c_wx_huo: '红石佩', c_wx_jin: '铜片佩', c_wx_mu: '木片佩', c_wx_shui: '黑石佩', c_wx_tu: '黄石佩', c_bishui: '河蚌珠', g831_acc_huo: '赤石环', g831_acc_jin: '铜叶坠', g831_acc_shui: '水纹珠', g831_acc_tu: '岫石符',
    c_binghuo: '赤铜环', c_gengjin: '黄铜环', c_guishui: '青石环', c_wutu: '陶土环', c_yinchan: '锡蝉佩', c_ningshen: '布香囊', c_huangyu: '黄石印', c_huoqi: '红琉璃珠', c_jincuo: '铜错坠', c_baihua: '干花香囊', c_canghai: '贝壳珠', c_shanhe: '泥印符' };
  // ---------- 引魂档：五行颜色 + 器物名（「青帝·青冥坠」→「青纹石坠」） ----------
  const EL = { jin: '素纹', mu: '青纹', shui: '墨纹', huo: '赤纹', tu: '黄纹' };
  const T3 = { g7_jian_1: '长剑', g7_jian_2: '阔剑', g7_jian_3: '细剑', g7_jian_4: '重剑', g7_jian_5: '短剑', g7_di_1: '竹笛', g7_di_2: '骨笛', g7_di_3: '短笛', g7_di_5: '横笛',
    g7_quan_1: '皮拳套', g7_quan_2: '铁臂铠', g7_quan_3: '铁爪',
    g7_armor_1: '鳞甲', g7_armor_2: '长袍', g7_armor_3: '皮甲', g7_armor_4: '布袍', g7_armor_5: '纱衣',
    g7_wrist_1: '皮护腕', g7_wrist_2: '鳞护腕', g7_wrist_3: '铁护腕', g7_wrist_4: '麻护腕', g7_wrist_5: '铜腕钏',
    g7_shoe_1: '布靴', g7_shoe_2: '皮靴', g7_shoe_3: '快靴', g7_shoe_4: '短靴', g7_shoe_5: '布履',
    g7_acc_1: '玉坠', g7_acc_2: '石坠', g7_acc_3: '铜佩', g7_acc_4: '铜镜', g7_acc_5: '木佩' };
  // 作者 12-24 00:27：「装备、图标、各种名字，你自己跟 Gemini Codex 好好商量，可以有精进的你去更新」；10:15 要看二十九件新名字（1442）。
  // 引魂档的绿装照着图标起名（白装和练气境里仍是上面的朴素名）
  const T3G = { g7_jian_1: '晴波银剑', g7_jian_2: '寒川阔剑', g7_jian_3: '苍蓝细剑', g7_jian_4: '朱柄重剑', g7_jian_5: '绯蝶短剑', g7_di_1: '暮紫竹笛', g7_di_2: '素骨蓝笛', g7_di_3: '秋橙短笛', g7_di_5: '碧玉横笛',
    g7_armor_1: '银汐鳞甲', g7_armor_2: '金丝紫袍', g7_armor_3: '暮红皮甲', g7_armor_4: '炽染道袍', g7_armor_5: '紫烟纱衣',
    g7_wrist_1: '垂玉墨腕', g7_wrist_2: '银雪鳞腕', g7_wrist_3: '暗朱铁腕', g7_wrist_4: '碧藤玉腕', g7_wrist_5: '紫岚腕钏',
    g7_shoe_1: '晴雪绒靴', g7_shoe_2: '紫影长靴', g7_shoe_3: '金月蓝靴', g7_shoe_4: '霞翼轻靴', g7_shoe_5: '桃绣布履',
    g7_acc_1: '碧焰玉坠', g7_acc_2: '蓝泪石坠', g7_acc_3: '星夜铜佩', g7_acc_4: '花缘青镜', g7_acc_5: '桃雪鱼佩' };
  const KEEP = new Set(['w_chixiao', 'a_yunjin', 'c_yimu', 'a_xiaguang']);
  const PRE = R810.PREFIX, RAW = {}, NAMES = {};
  const bare = s => String(s || '').replace(/ \+\d+$/, '').replace(/^(太白|青帝|玄冥|朱明|后土)·/, '');
  function eligible(b) { const it = ITEM_DB[b]; if (!it || !it.slot || KEEP.has(b) || it.heroOnly || it.set847 || it.rk === 3 || !it.dang) return false; try { if (GEARFUSE.XIAN[b] || GEAR5.setOfItem(b)) return false; } catch (e) {} return true; }
  function collect() { const P = CRAFT.POOL; for (const sl in P) for (const t in P[sl]) for (const el in P[sl][t]) for (const b of P[sl][t][el]) if (!RAW[b] && eligible(b)) { RAW[b] = bare(ITEM_DB[b].name); NAMES[b] = 1; }
    for (const b in T3) if (ITEM_DB[b] && !RAW[b] && eligible(b)) { RAW[b] = bare(ITEM_DB[b].name); NAMES[b] = 1; } }
  collect();
  const elOf = (id, b) => WX5.GEAR[id] || (ITEM_DB[id] || {}).wx || WX5.GEAR[b] || (ITEM_DB[b] || {}).wx;
  const plain = (id, b) => T3[b] ? (EL[elOf(id, b)] || '') + T3[b] : T12[b] || RAW[b];
  // 作者 12-24 10:15：「练气境里，青帝、双鱼佩、后土这种大名字不应该出现，太厉害了。」
  // → 人还在练气境（练气一重到练气圆满，1～10 级）时，凝丹、引魂档的装备不管什么颜色都叫朴素名；一到凝丹境，名字自己变回来。
  const LIANQI = 10, early = () => { try { return !(S.hero && S.hero.lv > LIANQI); } catch (e) { return true; } };
  function nameFor(id, b, g) { if (g === 1 && T3G[b] && !early()) return T3G[b]; return g <= 1 || (ITEM_DB[b].dang > 1 && early()) ? plain(id, b) : g <= 4 ? RAW[b] : (ITEM_DB[b].dang > 1 && PRE[elOf(id, b)] ? PRE[elOf(id, b)] + '·' : '') + RAW[b]; }
  // 显示名 = 前面的标记（【合成专用】之类）+ 按品质的名字 + 后面的 +N
  function dress(id, raw) { const b = GEAR6.baseOf(id); if (!RAW[b]) return raw; raw = String(raw || '');
    const tail = (raw.match(/ \+\d+$/) || [''])[0]; let core = raw.slice(0, raw.length - tail.length), head = ''; const m = core.match(/^(【[^】]*】)/); if (m) { head = m[1]; core = core.slice(head.length); }
    const g = GEARFUSE.gradeOf(id), c0 = bare(core), std = c0 === RAW[b] || c0 === T12[b] || c0 === plain(id, b) || c0 === (T3[b] || '') || c0 === T3G[b] || Object.values(EL).some(x => c0 === x + T3[b]);
    const rec = S.hero && S.hero.fg && S.hero.fg[id];
    if (!std && !(rec && rec.r800)) return raw;   // 12-24 作者：铺子里、点开、买到手同一个名字，兵甲坊不再另用「铁剑」这种短名
    return head + nameFor(id, b, g) + tail; }
  function hook(id) { const it = ITEM_DB[id]; if (!it || it._r1004n) return; const b = GEAR6.baseOf(id); if (!RAW[b]) return;
    const d = Object.getOwnPropertyDescriptor(it, 'name') || { value: it.name }; if (d.configurable === false) return; let v = d.value;
    Object.defineProperty(it, '_r1004n', { value: 1, enumerable: false });
    Object.defineProperty(it, 'name', { configurable: true, enumerable: true, get() { const r = d.get ? d.get.call(it) : v; try { return dress(id, r); } catch (e) { return r; } }, set(x) { if (d.set) d.set.call(it, x); else v = x; } }); }
  function all() { for (const id of Object.keys(ITEM_DB)) hook(id); }
  // 新登记的、读档换掉的：登记完马上套上
  if (window.FG_REG) window.FG_REG = (o => function (xid) { const r = o.apply(this, arguments); try { hook(xid); } catch (e) {} return r; })(window.FG_REG);
  setTimeout(all, 0); setTimeout(all, 3500); setTimeout(all, 8000);   // equip_plus 三秒后还会给一批装备套强化读数
  window.R1004N = { RAW, T12, T3, T3G, EL, KEEP, dress, nameFor, hook, all, table: () => Object.keys(RAW).map(b => ({ b, slot: ITEM_DB[b].slot, tier: ITEM_DB[b].dang, el: WX5.GEAR[b] || ITEM_DB[b].wx || '', low: T3[b] ? '〔素青墨赤黄〕纹' + T3[b] : T12[b] || RAW[b], mid: RAW[b], high: (ITEM_DB[b].dang > 1 ? '〔五行神名〕·' : '') + RAW[b] })) };
})();
