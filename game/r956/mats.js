// R956 · 凝丹 / 引魂两境的新打造料（作者 12-22：料按框分三等，金框首领核心、蓝框小首领 / 支线 / 宝箱 / 精英、无框小怪；
//   炼气不设计新料；凝丹 = 万妖塔一二层、野外、邪修地下一二层；引魂 = 万妖塔三层起）。只加料，不动别处的规矩。
//   字段同 r400 的 MAT：c 刚(W)/柔(A)、wx 五行、g 境界档（2 凝丹、3 引魂）、sig 多半带的副属性；q 框、part847 部位、yin 阴阳。
//   图标：r956i/<id>.webp（Codex 画，透明底不带框），没到之前照旧画占位。
(function () {
  'use strict';
  if (typeof ITEM_DB === 'undefined' || !window.CRAFT || !CRAFT.MAT || !window.WX5) return;
  const MAT = CRAFT.MAT, WXN = el => (WX5.WX[el] && WX5.WX[el].n) || '';
  const TITLE = { weapon: '兵器', wrist: '护腕', armor: '衣甲', shoe: '鞋履', acc: '饰品', common: '通用' };
  const CLS = { W: '兵器 · 护腕 · 饰品料', A: '衣甲 · 鞋料' };
  const SELL = { '2plain': 40, '2blue': 120, '3plain': 80, '3blue': 220 };
  // [id, 名字, 刚柔, 五行, 境界档, 框, 部位, 副属性, 出处（写进说明）, 描述]
  const L = [
    // ===== 凝丹 · 无框（小怪）=====
    ['m_yanhuaji', '魇花棘', 'W', 'mu', 2, 'plain', 'weapon', 'el', '万妖塔一层的花魇、梦傀', '花魇根下长的黑刺，刺尖一点暗红，扎进木头里会自己往里钻。'],
    ['m_diecanyi', '血蝶残翼', 'A', 'mu', 2, 'plain', 'armor', 'regen', '万妖塔一层的血蝶魂、梦傀', '半片血红的蝶翼，薄得透光，翼脉里还有一丝温热在走。'],
    ['m_suanniya', '狻猊石牙', 'W', 'tu', 2, 'plain', 'wrist', 'pj', '万妖塔一层的花缚石狻猊', '石狻猊嘴里崩下的一颗獠牙，石头的纹理，咬合处却磨得像刀口。'],
    ['m_huzhao', '雪魄虎爪', 'W', 'jin', 2, 'plain', 'wrist', 'crit', '万妖塔二层的雪魄虎卫', '一截银白的虎爪，爪尖结着不化的霜，划过铁甲留一道白痕。'],
    ['m_shuangzong', '霜鬃狼皮', 'A', 'jin', 2, 'plain', 'shoe', 'res', '万妖塔二层的霜鬃狼', '一小张灰白狼皮，颈后的鬃毛根根发硬，抖一抖落下细雪。'],
    ['m_hanjiaye', '寒铁甲叶', 'A', 'shui', 2, 'plain', 'armor', 'guard', '万妖塔二层的冰甲残兵', '北关残兵甲上掉下的几片甲叶，冻得发蓝，铆孔里塞满了冰碴。'],
    ['m_tonghuang', '铜簧机括', 'W', 'jin', 2, 'plain', 'acc', 'cd', '万妖塔二层的城头弩傀', '弩傀胸膛里拆出的一副铜簧，扳一下，「铮」地弹回去，力道惊人。'],
    ['m_hunfanbu', '炼魂幡布', 'A', 'shui', 2, 'plain', 'wrist', 'mpRegen', '邪修地下密室的邪修、看守、尸傀', '邪修招魂幡上撕下的一角黑布，墨写的符文洇开了，摸着阴凉。'],
    ['m_zhushafu', '朱砂符纸', 'W', 'huo', 2, 'plain', 'acc', 'el', '邪修地下密室的持幡符修、巡夜弟子', '一叠画了一半的朱砂符，纸边焦黄，凑近了能闻到一股火药味。'],
    // ===== 凝丹 · 蓝框（精英 / 小首领 / 支线 / 宝箱）=====
    ['m_qingfeng', '青锋铁精', 'W', 'jin', 2, 'blue', 'weapon', 'crit', '万妖塔二层的精英妖物、二层宝箱', '北关断剑里炼出来的一小块铁精，青光一线，轻轻一碰就是一声剑鸣。'],
    ['m_hantanyu', '寒潭玉髓', 'W', 'shui', 2, 'blue', 'acc', 'ke', '邪修长老、邪修地下二层的宝箱', '密室寒潭底下凝的一团玉髓，半透明，握在掌心像握着一捧不化的水。'],
    ['m_chiyanxin', '赤焰石心', 'W', 'huo', 2, 'blue', 'wrist', 'cd', '黑风谷的精英妖物、黑风谷宝箱', '火山石里剖出来的一颗红心，敲开的断面还在一明一暗地烧。'],
    ['m_xuanyanxin', '玄岩芯', 'W', 'tu', 2, 'blue', 'weapon', 'pj', '万妖塔一层的精英妖物、一层与邪修地下一层的宝箱', '一截黑得发亮的岩芯，沉得出奇，表面细细的金砂纹一圈套着一圈。'],
    ['m_gutengxin', '古藤心', 'W', 'mu', 2, 'blue', 'common', 'el', '万妖塔一层的精英妖物、三尾白狐、一层宝箱', '老藤最里面那一段芯子，青碧色，掐一下就渗出带香气的汁。'],
    ['m_yexiaoling', '夜枭翎', 'A', 'mu', 2, 'blue', 'shoe', 'regen', '幽影林的精英妖物、幽影林的两缕树魂（支线）、幽影林宝箱', '幽影林夜枭的一根长翎，墨绿里透着暗金，拂过去一点声音都没有。'],
    ['m_huoshurong', '火鼠绒', 'A', 'huo', 2, 'blue', 'armor', 'guard', '黑风谷的精英妖物、黑风寨宝箱', '火鼠身上的一撮细绒，赤红柔软，丢进火里不烧，反倒越烤越亮。'],
    ['m_dimaigui', '地脉龟甲', 'A', 'tu', 2, 'blue', 'armor', 'fz', '邪修地下一二层的宝箱、万妖塔二层的精英妖物', '埋在地脉里不知多少年的一片龟甲，甲纹深得能卡住指甲，敲上去闷响。'],
    // ===== 引魂 · 无框（万妖塔三~六层小怪）=====
    ['m_mingjiaojiao', '鸣蛟角', 'W', 'shui', 3, 'plain', 'weapon', 'cd', '万妖塔三层的守殿蛟卫、鸣蛟', '一支弯弯的蛟角，莹白里泛着水光，凑到耳边能听见很远的潮声。'],
    ['m_leilu', '泪灵凝露', 'A', 'shui', 3, 'plain', 'acc', 'mpRegen', '万妖塔三层的泪水灵', '泪水灵散去后留下的一滴凝露，裹在一层薄膜里，晃一晃不会碎。'],
    ['m_beijiapian', '贝甲片', 'A', 'shui', 3, 'plain', 'armor', 'fz', '万妖塔三层的贝甲巡使、守殿蛟卫', '龙宫巡使甲上的一片贝壳，内侧一层七彩珠光，边缘薄而锋利。'],
    ['m_jinyufeng', '烬羽锋', 'W', 'huo', 3, 'plain', 'weapon', 'el', '万妖塔四层的烬羽', '烬羽身上最硬的一根翎，羽锋烧成了暗红，碰一下就是一溜火星。'],
    ['m_danlutong', '丹炉铜片', 'A', 'huo', 3, 'plain', 'wrist', 'guard', '万妖塔四层的丹童傀儡', '丹童傀儡身上剥下的铜皮，内面还糊着一层烧焦的丹灰，烫手。'],
    ['m_jianluling', '监炉铜翎', 'A', 'jin', 3, 'plain', 'shoe', 'res', '万妖塔四层的铜翎监炉使、烬羽', '监炉使披的一根铜翎，一节一节像鳞，弯折了还会自己弹直。'],
    ['m_chuanyanci', '穿岩甲刺', 'W', 'tu', 3, 'plain', 'wrist', 'pj', '万妖塔五层的穿岩甲', '穿岩甲背上一根倒生的甲刺，尖上磨出了石粉，钻墙打洞全靠它。'],
    ['m_biejiake', '瓦甲鳖壳', 'A', 'tu', 3, 'plain', 'armor', 'guard', '万妖塔五层的瓦甲鳖', '瓦甲鳖背上的一块壳，青灰色，一格一格像古城屋顶的瓦。'],
    ['m_shishiling', '石狮铜铃', 'W', 'jin', 3, 'plain', 'acc', 'ke', '万妖塔五层的铜铃石狮、瓦甲鳖', '石狮颈上的一只铜铃，锈得发绿，摇起来声音沉，听久了耳朵发麻。'],
    ['m_yinbingge', '阴兵戈尖', 'W', 'jin', 3, 'plain', 'weapon', 'crit', '万妖塔六层的执戈阴兵、执节使、吞名獬', '阴兵手里断下的戈头，锈里透着寒光，夜里会自己轻轻颤。'],
    ['m_changmingxin', '长明灯芯', 'W', 'mu', 3, 'plain', 'acc', 'el', '万妖塔六层的铜灯俑', '铜灯俑腹里那截灯芯草，烧了几百年还剩一寸，掐灭了又会自己亮。'],
    ['m_mengkuisi', '梦傀魂丝', 'A', 'mu', 3, 'plain', 'shoe', 'dx', '万妖塔六层的梦傀、执节使', '梦傀身上扯下的一缕牵丝，青白色，缠在指头上会让人犯困。'],
    ['m_bingjiacan', '冰甲残片', 'A', 'shui', 3, 'plain', 'wrist', 'res', '万妖塔六层的冰甲残兵、吞名獬', '阴兵宫城里冰甲残兵碎下的一块甲，冷得发黑，冰里冻着半个篆字。'],
    // ===== 引魂 · 蓝框（三~六层精英、宝箱）=====
    ['m_longgongxiao', '龙宫鲛绡', 'A', 'shui', 3, 'blue', 'armor', 'mpRegen', '万妖塔三层的精英妖物、三层宝箱', '龙宫里鲛人织的一幅绡，薄如蝉翼，入水不湿，叠起来只有一掌大。'],
    ['m_huohuanbu', '火浣布', 'A', 'huo', 3, 'blue', 'shoe', 'guard', '万妖塔四层的精英妖物、四层宝箱', '丹房炉膛里烧了百年没化的一块布，脏了丢进火里一烧，雪白如新。'],
    ['m_shanshensui', '山神石髓', 'W', 'tu', 3, 'blue', 'weapon', 'pj', '万妖塔五层的精英妖物、五层宝箱', '山神古城地底渗出的石髓，凝成一截琥珀色的乳石，里面像有光在流。'],
    ['m_xuanguijia', '玄龟灵甲', 'A', 'tu', 3, 'blue', 'armor', 'fz', '万妖塔五层的精英妖物、五层宝箱', '一片墨色的龟甲，甲上天生九宫纹，压在手里沉得像一座小山。'],
    ['m_yinbinghufu', '阴兵虎符', 'W', 'jin', 3, 'blue', 'acc', 'crit', '万妖塔六层的精英妖物、六层宝箱', '半枚青铜虎符，背上错金的铭文磨得只剩一个「令」字，握着能听见甲叶声。'],
    ['m_yinhuaixin', '阴槐木心', 'W', 'mu', 3, 'blue', 'common', 'el', '万妖塔六层的精英妖物、六层宝箱', '宫城老槐的一段木心，黑里透青，年轮里一圈一圈全是细小的符纹。'],
  ];
  const IDS = [];
  for (const [id, name, c, wx, g, q, part, sig, src, desc] of L) {
    const yin = c === 'W' ? '阳' : '阴', realm = g === 3 ? '引魂境' : '凝丹境', frame = q === 'blue' ? '蓝框 · ' : '';
    if (!ITEM_DB[id]) ITEM_DB[id] = { name, price: 0, sell: SELL[g + q] || 40, mat: true, wx, r956: 1, yin,
      desc: '【' + WXN(wx) + ' · ' + yin + ' · 星卦' + TITLE[part] + '料】' + desc + '（' + frame + realm + '料，' + src + '）【' + CLS[c] + ' · ' + WXN(wx) + '性】' };
    ITEM_DB[id].yin = yin; ITEM_DB[id].r956 = 1;
    MAT[id] = { c, wx, g, sig, q, part847: part, yin };
    IDS.push(id);
  }
  // 五行炉「五个一模一样」出的那件（同 r400 的算法）
  try { const G6 = window.GEAR6, P = CRAFT.POOL, F = CRAFT.FIXED; if (G6 && P && F) for (const id of IDS) { const m = MAT[id]; const ids = (P[m.c === 'W' ? 'weapon' : 'armor'][m.g >= 2 ? 2 : 1] || {})[m.wx] || [], out = ids.find(x => G6.rankOf(x) === 0 && !G6.NO_FORGE[x]) || ids.find(x => !G6.NO_FORGE[x]); if (out) F[id] = out; } } catch (e) {}

  // ---------- 掉落 ----------
  // 小怪（按怪的名字键；万妖塔三层起有些怪在战斗里借别的怪的形象，所以按 _mk / _type 认）。'@hi' = 万妖塔三层及以上遇到的同名怪。
  const MOB = {
    tw_huayan: [['m_yanhuaji', .4]], tw_mengkui: [['m_yanhuaji', .25], ['m_diecanyi', .2]], tw_xuedie: [['m_diecanyi', .4]], tw_shini: [['m_suanniya', .4]],
    tw_xuewei: [['m_huzhao', .4]], tw_shuanglang: [['m_shuangzong', .4]], tw_bingjia: [['m_hanjiaye', .4]], tw_nukui: [['m_tonghuang', .4]],
    xiexiu: [['m_hunfanbu', .35], ['m_zhushafu', .15]], xguard1: [['m_hunfanbu', .3]], xguard2: [['m_zhushafu', .35]], xguard3: [['m_zhushafu', .3]], corpse: [['m_hunfanbu', .25]],
    tw_jiaowei: [['m_mingjiaojiao', .35], ['m_beijiapian', .15]], tw_mingjiao: [['m_mingjiaojiao', .5]], tw_shuiling: [['m_leilu', .4]], tw_beijia: [['m_beijiapian', .5]],
    tw_huiyu: [['m_jinyufeng', .35], ['m_jianluling', .1]], tw_dantong: [['m_danlutong', .35]], tongling: [['m_jianluling', .5]],
    tw_chuanyan: [['m_chuanyanci', .35]], tw_wajia: [['m_biejiake', .35], ['m_shishiling', .1]], tw_lingshi: [['m_shishiling', .5]],
    tw_yinbing: [['m_yinbingge', .35]], tw_dengyong: [['m_changmingxin', .35]], tw_zhijie: [['m_yinbingge', .3], ['m_mengkuisi', .2]], tw_tunming: [['m_yinbingge', .3], ['m_bingjiacan', .3]],
    'tw_mengkui@hi': [['m_mengkuisi', .4]], 'tw_bingjia@hi': [['m_bingjiacan', .4]],
  };
  // 小首领 / 支线（按战斗形象键）
  const BOSS = { e_xxboss: [['m_hantanyu', 1], ['m_hunfanbu', .5]], e_fox3: [['m_gutengxin', 1]], e_yyq_f: [['m_yexiaoling', 1]], e_yyq_m: [['m_yexiaoling', 1]] };
  // 精英（名字带「精英·」）：按所在的地方
  const ELITE = { f1: [['m_gutengxin', .25], ['m_xuanyanxin', .25]], f2: [['m_qingfeng', .35], ['m_dimaigui', .15]], f3: [['m_longgongxiao', .3]], f4: [['m_huohuanbu', .3]],
    f5: [['m_shanshensui', .2], ['m_xuanguijia', .2]], f6: [['m_yinbinghufu', .2], ['m_yinhuaixin', .2]], hf: [['m_chiyanxin', .35], ['m_huoshurong', .25]], yy: [['m_yexiaoling', .35]] };
  const floorOf = mn => { const r = /^wyt_?f?(\d)/.exec(mn || ''); return r ? +r[1] : 0; };
  const placeOf = mn => { const f = floorOf(mn); if (f) return 'f' + f; if (/^hf_/.test(mn || '')) return 'hf'; if (/^(m_yy_|yy_)/.test(mn || '')) return 'yy'; return ''; };
  let REV = null;
  const rev = () => { if (!REV) { REV = {}; try { for (const k in MOB_DB) if (MOB_DB[k] && MOB_DB[k].key && !REV[MOB_DB[k].key]) REV[MOB_DB[k].key] = k; } catch (e) {} } return REV; };
  function listFor(e, mn) {
    const fl = floorOf(mn), mob = e._mk || e._type || rev()[e.key] || '', out = [];
    const a = (fl >= 3 && MOB[mob + '@hi']) || MOB[mob]; if (a) out.push(...a);
    if (BOSS[e.key]) out.push(...BOSS[e.key]);
    if (/^精英/.test(e.name || '')) { const p = ELITE[placeOf(mn)]; if (p) out.push(...p); }
    return out;
  }
  function roll(b) {
    if (!b || b._r956) return []; b._r956 = 1;
    const mn = window.world && world.mapName, got = {};
    for (const e of b.enemies || []) for (const [id, p] of listFor(e, mn)) if (ITEM_DB[id] && Math.random() < p) { addItem(id, 1); got[id] = (got[id] || 0) + 1; }
    const names = Object.keys(got).map(id => ITEM_DB[id].name + (got[id] > 1 ? ' ×' + got[id] : ''));
    if (names.length && b.cfg) b.cfg.loot = (b.cfg.loot ? b.cfg.loot + '、' : '') + names.join('、');
    return names;
  }
  if (typeof endBattle === 'function') endBattle = (orig => function (win) { try { if (win && win !== 'flee' && typeof battle !== 'undefined' && battle) roll(battle); } catch (e) { console.warn('R956 drop', e); } return orig.apply(this, arguments); })(endBattle);

  // ---------- 宝箱 ----------
  const put = (arr, id, n) => { if (Array.isArray(arr) && ITEM_DB[id] && !arr.some(x => x && x[0] === id)) arr.push([id, n]); };
  // 地图上的箱子：有些图的箱子共用同一份物品表（引擎里同一个字面量），先各自拷一份再放，免得串到别的图
  const putC = (c, id, n) => { if (!c || !ITEM_DB[id]) return; const a = c.items || []; if (a.some(x => x && x[0] === id)) return; c.items = a.slice(); c.items.push([id, n]); };
  const CH = {   // 地图 → [第几只箱子, 料, 件数]
    wyt_f1b: [[1, 'm_xuanyanxin', 1]], wyt_f1c: [[2, 'm_gutengxin', 1]],
    m_xx_b1: [[1, 'm_dimaigui', 1], [4, 'm_xuanyanxin', 1]], m_xx_b2: [[0, 'm_hantanyu', 1], [2, 'm_dimaigui', 1]],
    hf_valley: [[2, 'm_chiyanxin', 1]], hf_camp: [[0, 'm_huoshurong', 1]], m_yy_tiger: [[1, 'm_yexiaoling', 1]], m_yy_verge: [[0, 'm_yexiaoling', 1]] };
  const FLOOR_CH = { 2: [['m_qingfeng', 1]], 3: [['m_longgongxiao', 1]], 4: [['m_huohuanbu', 1]], 5: [['m_shanshensui', 1], ['m_xuanguijia', 1]], 6: [['m_yinbinghufu', 1], ['m_yinhuaixin', 1]] };
  function patchChests() {
    try { for (const mk in CH) { const d = TMAPS[mk]; if (!d || !d.chests) continue; for (const [i, id, n] of CH[mk]) { putC(d.chests[Math.min(i, d.chests.length - 1)], id, n); } } } catch (e) {}
    // 万妖塔二~六层：每层每苑最后一只箱子里放一件本层蓝框料（源表 R469.CHEST 和已建好的地图一起补，重复的不再放）
    try { const C = window.R469 && R469.CHEST; if (C) for (const n in FLOOR_CH) { const zs = C[n] || {}; for (const z in zs) { const arr = zs[z], last = arr && arr[arr.length - 1]; if (last) for (const [id, k] of FLOOR_CH[n]) put(last[2], id, k); } } } catch (e) {}
    try { for (const mk in TMAPS) { const f = floorOf(mk), d = TMAPS[mk]; if (!FLOOR_CH[f] || !d || !d.chests || !d.chests.length) continue; const items = d.chests.map(c => c.items || []);
      if (items.some(a => FLOOR_CH[f].some(([id]) => a.some(x => x && x[0] === id)))) continue; for (const [id, k] of FLOOR_CH[f]) putC(d.chests[d.chests.length - 1], id, k); } } catch (e) {}
  }
  patchChests(); setTimeout(patchChests, 6000);
  try { if (window.R469 && typeof R469.build === 'function') { const b0 = R469.build; R469.build = function () { const r = b0.apply(this, arguments); try { patchChests(); } catch (e) {} return r; }; } } catch (e) {}

  // ---------- 图标：r956i/<id>.webp。画法同 r400：深色圆底 + 一圈框色（蓝框带一层光，无框淡圈）；图没到就退回原来的画法 ----------
  const IM = {};
  const get = id => { let o = IM[id]; if (!o) { o = IM[id] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r956i/' + id + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) {
    const it = ITEM_DB[id], im = it && it.r956 && get(id); if (!im) return orig.apply(this, arguments);
    try { ctx.save(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill();
      const q = MAT[id] && MAT[id].q, col = q === 'gold' ? '#f0b43a' : q === 'blue' ? '#4f9bff' : 'rgba(150,130,100,.35)';
      ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = col; ctx.stroke(); if (q === 'blue' || q === 'gold') { ctx.globalAlpha = .35; ctx.lineWidth = r * .22; ctx.beginPath(); ctx.arc(x, y, r + r * .08, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      const s2 = r * 2.1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s2 / 2, y - s2 / 2, s2, s2); ctx.restore(); } catch (e) { try { ctx.restore(); } catch (e2) {} }
  })(itemIcon);

  window.R956 = { IDS, L, MOB, BOSS, ELITE, CH, FLOOR_CH, listFor, roll, floorOf, placeOf, patchChests };
})();
