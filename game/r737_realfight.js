// ================= R737 · 殷无赦「真人实战」测试配置 + 引魂档（29 级）装备（作者 12-13 要的；只进测试版）=================
// 作者想看「正常人怎么打、哪里会出问题」：不开无敌、不锁血，伤害、死亡都真实，我方由「最优解」AI 自动出手。
// 用法：网址带 ?r737real=purple（档位 blue / purple / red / gold，不写档位 = purple），进游戏（标题点开始）后自动：
//   存档快照 → 五人入队（叶孤星 + 云霆 / 林雪 / 神乐 / 洛尘，按游戏规则同时上场三人：叶孤星 + 出战阵容两人）→ 全队 29 级、技能按 29 级学齐、
//   秘传 3～4 重 → 各穿一身该档的引魂档装备 → 背包放正常玩家的丹药 → 进六层「不散朝」→ 战前剧情 → 开打（AI 出手）→ 打完还原存档。
//   其它参数：&lineup=linxue,shenle（出战的两位队友，默认 林雪 + 神乐）；&r737nobal（不套用下面的首领数值调整）。
//   测试面板里没有按钮；页面里也能手动 R737.run('red')。跑的时候不写存档（gx_save_*）。
// 殷无赦的等级：29 级（引魂九重）。查法：万妖塔首领等级表 r421_tower.js（一层 14、二层 17）、r429_tower34.js（三层 20、四层 23），每层 +3 → 五层 26、六层 29；
//   六层小怪 r469 记的 [27, 28] 是老表，r405 换算后 29～31 级，首领取 29 与前四层「首领 = 本层小怪等级段」的排法一致。
//   注意 r627_floor.js 里 makeEnemy('tw_bingjia', 6 + 6 × 2 = 18) 的 18 是数值加成（boost），不是等级。
//
// 一、引魂档装备（作者 12-13 定稿名录 装备名录_七档.md 的「引魂 · 21–30级」）：剑 6、笛 4、拳甲 4、护腕 / 衣 / 鞋 / 饰各 6，共 38 件原型（每类一件 ★ 成语精品），
//   需要 29 级，详情框写「引魂 · 29级」。装备不带五行：五行在剑炉打造时随机（R737.rollEl，放五行灵石更容易出那种——剑炉还没接，只留接口），
//   显示名 = 五行前缀 + 底名（金 太白 / 木 青帝 / 水 玄冥 / 火 朱明 / 土 后土），详情框抬头另标带颜色的五行字（改在 r477_geartip.js）。
//   主属性 = 凝丹档同部位同等（五行平均）× 1.8；笛攻击低一点带灵力，拳甲攻击低一点带防御。图标先借凝丹档同部位同等那件。
//   剧情特殊装备四件（承天剑、帝冕金旒、朱笔、招魂铃）只放数据和说明，特殊词条效果未接（等作者审）。
// 二、配装：四档各一套，每人五个部位，五行都打成本命（叶孤星金——他的五行跟剑走；神乐穿笛、洛尘穿拳甲）：
//   蓝：普通件，3 条副属性 + 1 窍（2 级灵珠），强化 +2；紫：普通件 3 条 + 2 窍（3 级珠），强化 +3；
//   红：★ 精品，5 条 + 3 窍（4 级珠），强化 +4；金：★ 精品，5 条 + 3 窍（5 级珠）+ 灵韵，强化 +5。副属性落在「低～高」区间（蓝 35%、紫 50%、红 65%、金 80% 处），不摇极品。
// 三、AI（最优解）：见 decide()。灵潮 80%～99% 用打断技（叶孤星 夺魄 / 绝影、林雪 冰封 / 杀星、云霆 杀星 / 九天神雷）；被控 / 跪伏 → 林雪冰心；残血 → 神乐 / 林雪治疗，没人奶就吃药；
//   五行剑：克制属性去碎、承天用断技打断，只留够两把自爆 → 七剑归一时回剑 3 把；无赦落剑前给血最少的人挂护命 / 让他防御；P4 先砍魂首、封断颈；P5 点卯防御、别打绑了君臣印的阴兵、阴兵别攒到 5 个。
// 四、首领数值调整（BAL，测试版里每一场殷无赦都生效，不只在实战开关下；?r737nobal 关掉）：只动这一场的首领（血 ×1.35、速度 ×2.5、P3 起攻击 ×1.6），不动全局公式。理由和四档实测见 BAL 上方注释、R737.BAL_NOTE。
(function () {
  if (window.R737 || typeof ITEM_DB === 'undefined' || !window.GEAR6 || !window.WX5) return;
  const Q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const nowS = () => performance.now() / 1000, wait = ms => new Promise(r => setTimeout(r, ms));
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const LV = 29;
  const ELS = ['jin', 'mu', 'shui', 'huo', 'tu'], SLOTS = ['weapon', 'wrist', 'armor', 'shoe', 'acc'];

  // =====================================================================================================
  // 一、引魂档装备（作者 12-13 定稿名录 /mnt/user-data/outputs/装备名录_七档.md「引魂 · 21–30级」那一档）+ 剧情特殊 4 件
  // =====================================================================================================
  // 新规矩（作者 12-13）：装备本身不带五行；五行在五行剑炉打造时随机出一个（放某种五行灵石更容易出那种，见 R737.rollEl），
  //   显示名 = 五行前缀 + 底名（金 太白、木 青帝、水 玄冥、火 朱明、土 后土，例「朱明·霜华剑」），详情框抬头另标带颜色的五行字（r477）。
  //   兵器分三类不互换（剑 / 神乐的笛 / 洛尘的拳甲），记在 wtype；每档每类一件 ★ 成语精品（rk 3，什么副属性都能开），其余是普通件。♀ = 女性风，谁都能穿。
  //   档次：引魂档，需要 29 级（= 殷无赦的等级），详情框写「引魂 · 29级」。这里只做殷无赦那一档，其余六档等作者定数值再接。
  const TIER = 3, TIER_LABEL = '引魂 · ' + LV + '级';
  // [部位, 兵器类, [底名…]]（★ 放最后，♀ 照名录标在注释里）
  const LIST = [
    ['weapon', 'jian', ['霜华剑', '裂空剑', '摇光剑', '斩妖剑', '落英剑', '惊鸿照影剑']],   // 落英剑♀
    ['weapon', 'di', ['幽冥笛', '寒玉笛', '落雁笛', '空山引凤笛']],                         // 落雁笛♀
    ['weapon', 'quan', ['裂魂拳甲', '狮王臂铠', '赤焰爪', '狮吼碎魂拳']],
    ['wrist', '', ['锁魂腕', '银鳞护腕', '镇妖腕', '缚灵护腕', '月华腕钏', '锁魂银鳞腕']],     // 月华腕钏♀
    ['armor', '', ['银鳞宝甲', '玄羽法袍', '镇魂甲', '赤霞袍', '月影纱衣', '玄羽流光袍']],     // 月影纱衣♀
    ['shoe', '', ['踏云靴', '幽影靴', '逐月靴', '飞羽靴', '步莲履', '幽影逐月靴']],           // 步莲履♀
    ['acc', '', ['引魂玉', '青冥坠', '七星佩', '照妖镜', '双鱼佩', '七星照魂佩']] ];          // 双鱼佩♀
  const FEM = new Set(['落英剑', '落雁笛', '月华腕钏', '月影纱衣', '步莲履', '双鱼佩']);
  const PREFIX = { jin: '太白', mu: '青帝', shui: '玄冥', huo: '朱明', tu: '后土' };
  const SLOT_CN = { weapon: '兵器', wrist: '护腕', armor: '衣甲', shoe: '鞋履', acc: '饰品' }, WT_CN = { jian: '剑', di: '笛', quan: '拳甲' };
  const WT_WHO = { jian: ['hero', 'yunting', 'linxue'], di: ['shenle'], quan: ['luochen'] };
  const EL_CN = { jin: '金', mu: '木', shui: '水', huo: '火', tu: '土' };
  const K_MAIN = 1.8;   // 主属性 = 凝丹档同部位同等（五行平均）× 1.8（凝丹 11 级 → 引魂 29 级；29 级叶孤星裸身攻击约 109，剑的精品约 +58）
  const STATS5 = ['atk', 'def', 'maxhp', 'maxmp', 'spd'];
  const BASES = [];   // 引魂档全部原型的名字牌
  const ICON = {};    // 新装备 → 借图的名字牌（Codex 出图前）
  function tier2Avg(sl, rk) { const G = GEAR6.GRID[sl] && GEAR6.GRID[sl][2], o = {}; let n = 0; if (!G) return o;
    for (const el of ELS) for (const id of G[el] || []) { const it = ITEM_DB[id]; if (!it || it.rk !== rk) continue; n++; for (const k of STATS5) o[k] = (o[k] || 0) + (it[k] || 0); }
    for (const k of STATS5) o[k] = n ? o[k] / n : 0; return o; }
  function buildGear() {
    if (!GEAR6.GRID) return 0; let n = 0;
    try { GEAR6.TIER_CN[TIER] = TIER_LABEL; } catch (e) {}
    for (const [sl, wt, names] of LIST) names.forEach((nm, i) => { const top = i === names.length - 1, rk = top ? 3 : Math.min(2, Math.floor(i * 3 / (names.length - 1))), id = 'g7_' + (wt || sl) + '_' + (i + 1);
      if (!ITEM_DB[id]) { const src = tier2Avg(sl, rk), it = { name: nm, slot: sl, price: 0, sell: top ? 1500 : 900 + rk * 120, lvReq: LV, r737: 1, rk, dang: TIER, _lv10: 1, noWx: 1,
          desc: (top ? '引魂档' + (WT_CN[wt] || SLOT_CN[sl]) + '的精品，剑炉里什么副属性都能开。' : '引魂档' + (WT_CN[wt] || SLOT_CN[sl]) + '。') + '五行在剑炉里随机。（需要 ' + LV + ' 级）' };
        if (wt) { it.wtype = wt; it.wtypeWho = WT_WHO[wt]; } if (FEM.has(nm)) it.fem = 1;
        for (const k of STATS5) if (src[k] >= .5) it[k] = Math.max(1, Math.round(src[k] * (k === 'spd' ? 1.4 : K_MAIN)));
        if (wt === 'di') { it.atk = Math.round((it.atk || 0) * .85); it.maxmp = (it.maxmp || 0) + 40 + rk * 10; }   // 笛：攻击低一点、带灵力
        if (wt === 'quan') { it.atk = Math.round((it.atk || 0) * .9); it.def = (it.def || 0) + 6 + rk * 2; }     // 拳甲：攻击低一点、带防御
        ITEM_DB[id] = it; n++; }
      if (!BASES.includes(id)) BASES.push(id);
      const ref = ((GEAR6.GRID[sl] || {})[2] || {}).jin || []; ICON[id] = ref.find(x => ITEM_DB[x] && ITEM_DB[x].rk === rk) || ref[0]; });
    // 剧情特殊装备：不按五行（固定名字、固定属性）；特殊词条效果未接，等作者审
    const SP = [['g7_chengtian', '承天剑', 'weapon', 'jin', { atk: 66, spd: 2 }, '七剑之首。打败殷无赦后在空殿高台上拾得——剑已认主散去，只留剑身。（独有词条「断：打断技伤害提高」待接）'],
      ['g7_dimian', '帝冕金旒', 'acc', 'tu', { atk: 9, def: 9 }, '殷无赦散朝时留在龙椅上的冠旒。（全队防御小幅提高，同队只生效一件：待接）'],
      ['g7_zhubi', '朱笔', 'acc', 'huo', { atk: 14 }, '冥判鬼兵消散后掉落的判笔，笔尖的朱砂还没干。（「判：对首领首击必会心」待接）'],
      ['g7_zhaohun', '招魂铃', 'acc', 'shui', { atk: 9, maxmp: 90 }, '巫祝鬼兵消散后掉落的铜铃，摇起来没有声音。（回蓝提高，神乐、洛尘穿戴额外加成：待接）']];
    for (const [id, nm, sl, el, st, d] of SP) { if (!ITEM_DB[id]) { ITEM_DB[id] = Object.assign({ name: nm, slot: sl, price: 0, sell: 0, lvReq: LV, wx: el, r737: 1, r737sp: 1, rk: 3, dang: TIER, _lv10: 1, desc: d + '（需要 ' + LV + ' 级）' }, st); n++; }
      if (sl === 'weapon') ITEM_DB[id].wtype = 'jian'; WX5.GEAR[id] = el; ICON[id] = ICON['g7_' + (sl === 'weapon' ? 'jian' : sl) + '_6']; }
    return n; }
  // 打造时的五行：每个五行底子 1 份，放一块某五行的灵石再加 3 份（剑炉接入时调用；现在只给测试配装用）
  function rollEl(stones, rnd) { const w = {}; for (const el of ELS) w[el] = 1; for (const s of stones || []) if (w[s] != null) w[s] += 3; let r = (rnd ? rnd() : Math.random()) * ELS.reduce((a, el) => a + w[el], 0); for (const el of ELS) { r -= w[el]; if (r <= 0) return el; } return ELS[0]; }
  // 一件打出来的装备定下五行：记在剑炉的记录里（h.fg[xid].el），名字挂前缀，五行表里登记（详情框、图标徽记、灵根合不合都按它）
  const baseId = id => String(id || '').replace(/~\d+$/, '');
  function stampEl(xid, el) { const it = ITEM_DB[xid]; if (!it || !el) return; const r = S.hero && S.hero.fg && S.hero.fg[xid]; if (r) r.el = el;
    const b = ITEM_DB[baseId(xid)] || {}; it.wx = el; WX5.GEAR[xid] = el; const bn = String(b.name || it.name).replace(/^(太白|青帝|玄冥|朱明|后土)·/, ''); it.name = PREFIX[el] + '·' + bn; }
  if (typeof window.FG_REG === 'function') window.FG_REG = (o => function (xid, it, e) { const r = o.apply(this, arguments); try { if (e && e.el) stampEl(xid, e.el); } catch (er) {} return r; })(window.FG_REG);
  // 图标：借凝丹档同部位同等那件（Codex 出图后放 r406i/<名字牌>.webp）
  try { const g0 = window.R370_ICON; if (typeof g0 === 'function') window.R370_ICON = id => { const b = baseId(id); return g0(ICON[b] || id); }; } catch (e) {}
  try { const ic = GEAR6.icon; if (typeof ic === 'function') GEAR6.icon = id => { const b = baseId(id); return ICON[b] ? (ic(b) || ic(ICON[b])) : ic(id); }; } catch (e) {}
  buildGear(); setTimeout(buildGear, 4000);

  // =====================================================================================================
  // 二、配装（四档）
  // =====================================================================================================
  const QUAL = {
    blue: { n: '蓝', rk: [0, 1, 2], lines: 3, socks: 1, cnt: 4, gem: 2, ref: 2, ly: false, f: .35 },
    purple: { n: '紫', rk: [0, 1, 2], lines: 3, socks: 2, cnt: 5, gem: 3, ref: 3, ly: false, f: .5 },
    red: { n: '红', rk: [3], lines: 5, socks: 3, gem: 4, ref: 4, ly: false, f: .65 },
    gold: { n: '金', rk: [3], lines: 5, socks: 3, gem: 5, ref: 5, ly: true, f: .8 } };
  // 每人每个部位想要的副属性（排在前面的更想要）
  const DPS = { weapon: ['atkP', 'crit', 'cd', 'pj', 'atkF'], wrist: ['atkP', 'crit', 'pj', 'atkF', 'ke', 'xx'], armor: ['hpP', 'defP', 'dx', 'fz', 'hpF'], shoe: ['spdP', 'xj', 'hpP', 'defP', 'dx'], acc: ['crit', 'cd', 'atkP', 'spdP', 'ny'] };
  const WANT = {
    hero: DPS, yunting: DPS, luochen: Object.assign({}, DPS, { armor: ['hpP', 'defP', 'fz', 'dx', 'hpF'] }),
    linxue: { weapon: ['atkP', 'crit', 'cd', 'pj', 'atkF'], wrist: ['atkP', 'hlP', 'crit', 'mpF', 'hpF'], armor: ['hpP', 'defP', 'dx', 'hpF', 'mpF'], shoe: ['spdP', 'xj', 'hpP', 'defP', 'dx'], acc: ['hlP', 'crit', 'atkP', 'spdP', 'cd'] },
    shenle: { weapon: ['heal', 'atkP', 'crit', 'cd'], wrist: ['hlP', 'hpP', 'mpF', 'hpF', 'defF'], armor: ['hpP', 'defP', 'dx', 'mpF', 'hpF'], shoe: ['spdP', 'xj', 'hpP', 'defP', 'dx'], acc: ['heal', 'hlP', 'mpF', 'spdP', 'crit'] } };
  const ROOT = { hero: 'jin', yunting: 'huo', linxue: 'shui', shenle: 'mu', luochen: 'tu' };
  const LY_PICK = { weapon: 'zhanyao', wrist: 'poshi', armor: 'huxin', shoe: 'tafeng', acc: 'juling' };
  const wScore = (who, sl, keys) => { const W = WANT[who][sl]; let s = 0; for (const k of keys) { const i = W.indexOf(k); s += i < 0 ? .3 : 5 - i; } return s; };
  const WT_OF = { hero: 'jian', yunting: 'jian', linxue: 'jian', shenle: 'di', luochen: 'quan' };
  function makePiece(who, sl, q) { const GF = window.GEARFUSE, el = ROOT[who], wt = sl === 'weapon' ? WT_OF[who] : '';
    const cell = BASES.filter(id => { const it = ITEM_DB[id]; return it && it.slot === sl && (!wt || it.wtype === wt); });
    let base = null, bs = -1;
    for (const id of cell) { const it = ITEM_DB[id]; if (!q.rk.includes(it.rk)) continue; const keys = GF.routeOf(id).keys, s = wScore(who, sl, keys.slice(0, q.lines)) + it.rk * .01; if (s > bs) { bs = s; base = id; } }
    const R = GF.routeOf(base), W = WANT[who][sl], keys = [];
    for (const k of W) if (keys.length < q.lines && R.keys.includes(k)) keys.push(k);
    for (const k of R.keys) if (keys.length < q.lines && !keys.includes(k)) keys.push(k);
    const lines = keys.map(k => { const a = GF.valOf(k, TIER) || [1, 1, 1]; return [k, Math.min(a[1], Math.round(a[0] + (a[1] - a[0]) * q.f))]; });
    const socks = Math.min(3, Math.max(q.socks, (q.cnt || 0) - lines.length));   // 路数只有两条的件多开一窍，品级照样落在这一档
    const xid = GF.newInst(base, lines, socks, q.ly ? LY_PICK[sl] : null); stampEl(xid, el);   // 测试配装：五行直接定成穿的人的本命（相当于放了对应灵石、打到想要的那种）
    return { xid, base, lines, socks }; }
  // 穿上（照 r489 的 wear：增量加减，不走 equipItem 的等级挡和换装面板）
  function wearHero(id) { const h = S.hero, it = ITEM_DB[id], sl = it.slot; h.equip = h.equip || {}; h.bag = h.bag || {}; const old = h.equip[sl]; if (old === id) return;
    if (old && ITEM_DB[old]) { try { applyItemStats(old, -1); } catch (e) {} h.bag[old] = (h.bag[old] || 0) + 1; }
    if ((h.bag[id] || 0) > 0) { h.bag[id]--; if (h.bag[id] <= 0) delete h.bag[id]; }
    h.equip[sl] = id; try { applyItemStats(id, 1); } catch (e) {} }
  function wearAlly(k, id) { S.allyEq = S.allyEq || {}; const e = S.allyEq[k] || (S.allyEq[k] = { weapon: null, wrist: null, armor: null, shoe: null, acc: null }); const sl = ITEM_DB[id].slot, h = S.hero;
    if (e[sl]) h.bag[e[sl]] = (h.bag[e[sl]] || 0) + 1; e[sl] = id; if ((h.bag[id] || 0) > 0) { h.bag[id]--; if (h.bag[id] <= 0) delete h.bag[id]; } }
  function outfit(qk) { const q = QUAL[qk] || QUAL.purple, GF = window.GEARFUSE, CR = window.CRAFT, h = S.hero, out = {};
    if (!GF || !GF.newInst) { // newInst 不在 GEARFUSE 导出里时，用 r467 同样的记法登记
      GF.newInst = function (base, s, k, ly) { h.fgn = (h.fgn || 0) + 1; const xid = base + '~' + h.fgn; h.fg = h.fg || {}; h.fg[xid] = { b: base, m: 1, s: s.map(l => l[0] + ':' + l[1]), k: k || 0, ly: ly || null, v: 467 }; CR.reg(xid, true); return xid; }; }
    h.gems = h.gems || {}; h.refine = h.refine || {}; h.bag = h.bag || {};
    for (const who of Object.keys(ROOT)) { out[who] = [];
      for (const sl of SLOTS) { const p = makePiece(who, sl, q); if (!p.xid) continue; 
        try { CR.setRefine(p.xid, q.ref); } catch (e) {}
        h.gems[p.xid] = Array.from({ length: p.socks }, () => ROOT[who] + q.gem);
        if (who === 'hero') wearHero(p.xid); else wearAlly(who, p.xid);
        out[who].push({ sl, id: p.xid, name: ITEM_DB[p.xid].name, lines: p.lines, socks: p.socks }); } }
    try { GF.heroSync(); } catch (e) {}
    return out; }

  // =====================================================================================================
  // 三、首领数值调整（只这一场）
  // =====================================================================================================
  // hp / atk / def：乘在殷无赦开战数值上（r627：冰甲残兵 boost 18 × 9 血 × 1.6 攻）；sol：P1 / P5 阴兵的血、攻乘数。默认值是 12-13 四档实测后定的，见 R737.BAL_NOTE。
  // 12-13 实测（紫装、最优解 AI、林雪 + 神乐出战）后定：spd 2.5（原 9 → 22.5：原速时我方出手远比首领多，P1 灵潮三次打断要 7～8 分钟、首领几乎打不到人；
  //   试过 ×5 = 45：灵潮 30 秒一满、来不及打断，开场一分钟被两次 90% 大浪团灭）；hp 1.35（P3～P5 原来不到 3 分钟就打穿）；atk3 1.6（P3 起普攻再重一些，原来 P3 / P4 全程掉血不到全队一成）。
  //   P1 / P2 不加攻击：那两段的压力来自机制（灵潮、剑爆、暴怒后全队 20 血）。阴兵暂不调（solHp / solAtk = 1）。
  // R738（12-13）：P1 / P2 改按真实时间 + 伤害推进后，P1+P2 各档都短了一截、金紫差距主要靠 P3–P5 → hp 1.35→1.45、atk3 1.6→1.9（压力落在低档装备的治疗负担上）。
  const BAL = { on: !Q.has('r737nobal'), hp: 1.45, atk: 1, def: 1, spd: 2.5, atk3: 1.9, solHp: 1, solAtk: 1 };
  function applyBal(b) { if (b._r737bal) return; const e = b.enemies.find(isYws); if (!e) return; b._r737bal = 1; if (!BAL.on) return;
    e.maxhp = Math.round(e.maxhp * BAL.hp); e.hp = e.maxhp; e.atk = Math.round(e.atk * BAL.atk); e.def = Math.round(e.def * BAL.def); e.spd = Math.round(e.spd * BAL.spd * 10) / 10;
  }
  // 阴兵：P1（r689）/ P5（r666b、r695）召出来的兵——新出现在 b.enemies 里、不是首领、不是悬剑 / 龙首的，第一次见到时乘一次
  function balSol(b) { if (!BAL.on || (BAL.solHp === 1 && BAL.solAtk === 1)) return; for (const u of b.enemies) { if (!u || u._r737s || isYws(u) || u._r731sw || u._r666h) continue; u._r737s = 1;
      u.maxhp = Math.round(u.maxhp * BAL.solHp); u.hp = Math.round(u.hp * BAL.solHp); u.atk = Math.round(u.atk * BAL.solAtk); } }

  // =====================================================================================================
  // 四、记录
  // =====================================================================================================
  const ST = { log: [] };
  const lg = (...a) => { ST.log.push([+(nowS() - (ST.t0 || nowS())).toFixed(1)].concat(a)); if (ST.log.length > 4000) ST.log.shift(); };
  function phaseOf(b) { const e = b && b.enemies.find(isYws); if (!e) return '?'; let f = 0; try { f = R651.st(e).form; } catch (er) {} const M = b._r666;
    if (f <= 1) return !M || !M.mode || M.mode === 'tide' ? 'P1' : 'P2'; return 'P' + (f + 1); }

  // =====================================================================================================
  // 五、最优解 AI
  // =====================================================================================================
  const whoOf = P => (P && P.ally) || 'hero';
  const BRK = { hero: ['duopo', 'jueying'], yunting: ['shaxing', 'ult'], linxue: ['bingfeng', 'shaxing'] };
  const HEAL1 = { shenle: ['qxq'], linxue: ['r681xh'] }, HEALALL = { shenle: ['jiuyinhe'] };
  const DMG = {   // 伤害招，按优先排（单体 / 群体）
    hero: { one: ['duopo', 'jueying', 'dianxing'], all: ['xingyun', 'xingluo', 'xingluo2'] },
    yunting: { one: ['yunlei', 'shaxing', 'dianxing'], all: ['qunxing'] },
    linxue: { one: ['shaxing', 'dianxing'], all: ['qunxing'] },
    shenle: { one: [], all: ['shenfa', 'qingxin'] },
    luochen: { one: ['jinwu'], all: ['zhouye'] } };
  const KILL = new Set(['duopo', 'jueying', 'tanlang']);   // 每战次数有限：留给灵潮打断
  const SINGLE = new Set(['atk', 'tanlang', 'jueying', 'tunshi', 'dianxing', 'shaxing', 'jinwu', 'yunlei', 'bingfeng', 'duopo']);
  const alive = b => (b.heroes || []).filter(u => u && u.alive);
  function breakReady(b, u) { const w = whoOf(u); if (w === 'linxue') return u.mp >= 30; if (w === 'hero') return u.mp >= 40 && (b.tanlangUsed || 0) < (S.hero.sword ? 3 : 2); if (w === 'yunting') return u.mp >= 50 || (u.rage || 0) >= 100; return false; }
  const ctrl = u => !!(u && u.alive && ((u.buffs && (u.buffs.stun > 0 || u.buffs.frozen > 0)) || u._r666kneel));
  const sw = b => { const M = b._r666; return M && M.mode === 'sword' && M.wx ? M.wx : null; };
  function opts(b, P) { const o = {}; try { for (const s of heroSkills()) if (s && s.k && s.k !== 'none') o[s.k] = s; } catch (e) {} try { for (const s of (window.MIZHUAN_LIST ? MIZHUAN_LIST() : [])) if (s && s.k && s.k !== 'none') o[s.k] = s; } catch (e) {} return o; }
  let BAD = null;   // 这一手试过但没出去的招（圣旨禁仙术之类：菜单里不显示灰，按下去被退回）
  const can = (o, k) => !!(o[k] && !o[k].disabled) && !(BAD && BAD.has(k));
  // 五行剑：这把剑谁能碎（克它）、谁打了会被吸收（生它）
  const X = () => window.WX5;
  const elOf = P => { try { return X().unitWx(P); } catch (e) { return null; } };
  const relTo = (P, el) => { try { return X().rel(elOf(P), el); } catch (e) { return 0; } };
  // 七剑：只留两把自爆（回剑 2 + 无赦 = 3 把）。出剑前算好哪几把留：能碎的（场上有人克它）里，自爆大招最轻的先留——都一样时留最后出的
  function wxPlan(b) { if (b._r737plan) return b._r737plan; const hs = alive(b).length ? b.heroes : [];
    const SWEL = [null, 'jin', 'mu', 'shui', 'huo', 'tu'], can6 = SWEL.map((el, i) => i === 0 ? hs.some(P => (BRK[whoOf(P)] || []).length > 0) : hs.some(P => relTo(P, el) >= 1));
    const keepBoom = []; let need = 2; for (let i = 5; i >= 0 && need > 0; i--) if (!can6[i]) { keepBoom.push(i); need--; }   // 碎不了的本来就会自爆
    for (let i = 5; i >= 1 && need > 0; i--) if (can6[i] && !keepBoom.includes(i)) { keepBoom.push(i); need--; }
    b._r737plan = { can: can6, boom: new Set(keepBoom) }; lg('wxPlan', JSON.stringify(can6), [...keepBoom].join(',')); return b._r737plan; }

  function decide(b, P) {
    const o = opts(b, P), who = whoOf(P), M = b._r666, e = b.enemies.find(isYws), hs = alive(b), dead = (b.heroes || []).filter(u => !u.alive && !u._r666dead)   /* P2 禁疗期间倒下的本场救不回来（r666），别浪费药 */, ph = phaseOf(b);
    const enemies = b.enemies.filter(u => u.alive && !u._r731sw), mpOk = k => can(o, k);
    const R = (k, t, why) => ({ k, t, why });
    const pct = u => u.hp / u.maxhp, low = hs.slice().sort((a, c) => pct(a) - pct(c))[0];
    const bag = id => { try { return itemCount(id); } catch (er) { return 0; } }, potions = () => (S.hero.potions || 0) + bag('p_big') + bag('p_shengling');
    // 0) P5 点卯：被点的人这一手必须防御
    if (P._r666mao) return R('def', null, '点卯应声');
    // 0.5) 活着的人快死了：先奶活人再救倒下的
    if (!(M && M.noheal) && hs.some(u => u.hp / u.maxhp < .25)) { if (who === 'shenle') { if (can(o, 'ult') && (P.rage || 0) >= 100) return R('ult', null, '万籁归元'); if (hs.filter(u => u.hp / u.maxhp < .5).length >= 2 && mpOk('jiuyinhe')) return R('jiuyinhe', null, '群疗救急'); if (mpOk('qxq')) return R('qxq', null, '单疗救急'); }
      if (P.hp / P.maxhp < .25 && ((S.hero.potions || 0) + bag('p_big') + bag('p_shengling')) > 0) return R('item', null, '吃药救急'); }
    // 1) 有人倒下：神乐回魂引 → 回魂续命丹
    if (dead.length && !(M && M.noheal)) { if (who === 'shenle' && mpOk('r681hh')) return R('r681hh', null, '复活'); if (bag('p_huihun') > 0) return R('item', null, '回魂续命丹'); }
    // 2) 被控 / 跪伏：林雪冰心
    if (who === 'linxue' && mpOk('bingxin') && hs.some(u => ctrl(u) && u !== P)) return R('bingxin', null, '解控');
    if (who === 'linxue' && mpOk('bingxin') && M && M.p5 && M.p5.bowNext) return R('bingxin', null, '预防跪伏');
    if (who === 'linxue' && mpOk('bingxin') && M && M.p5 && M.p5.night && (b.heroes || []).some(u => u.alive && u._r666kneel)) return R('bingxin', null, '扶起跪伏');   // R739b
    // 2.4) 进 P2 第一回合禁疗（首领出第一把剑才解除；暴怒把全队血设成 20）：治疗、吃药都没用 → 护命 / 替命 / 防御撑过去
    if (M && M.noheal) { const lo = hs.slice().sort((a, c) => a.hp - c.hp)[0];
      if (!(P.buffs && P.buffs.def)) return R('def', null, '禁疗：防御');
      if (can(o, 'r666_hm') && hs.some(u => !(u._r666hm > 0))) return R('r666_hm', null, '禁疗：护命');
      if (who === 'shenle' && mpOk('r681tm') && hs.some(u => !(u._r681tm > 0))) return Object.assign(R('r681tm', null, '禁疗：替命'), { ally: hs.filter(u => !(u._r681tm > 0)).sort((a, c) => a.hp - c.hp)[0] });
      return R('def', null, '禁疗：防御'); }
    // 2.5) 全队残血：神乐「万籁归元」（怒气满，全队回满、净化）
    if (who === 'shenle' && can(o, 'ult') && (P.rage || 0) >= 100 && hs.filter(u => pct(u) < .35).length >= 2 && !(M && M.noheal)) return R('ult', null, '万籁归元');
    // 3) 灵潮打断窗口
    if (M && M.mode === 'tide' && M.lock && !M.rage && e && e.alive) { const tv = M.tide || 0;
      // 神乐「风弦」：灵潮快进窗口、下一个出手的不是能打断的人 → 让能打断的队友立刻出手
      if (who === 'shenle' && tv >= .72 && tv < .95 && mpOk('r681fx')) { const brk = hs.find(u => u !== P && breakReady(b, u)); if (brk) return Object.assign(R('r681fx', null, '风弦催' + brk.name + '打断'), { ally: brk }); }
      if (tv >= .8 && tv < .99) { for (const k of BRK[who] || []) if (mpOk(k) && (k !== 'ult' || (P.rage || 0) >= 100)) return R(k, e, '打断灵潮 ' + Math.round(tv * 100) + '%'); } }
    // 4) 五行剑
    const Wx = sw(b);
    if (Wx) { const s = Wx.cur, plan = wxPlan(b);
      if (s && s.st === 'hover' && s.u && s.u.alive && !plan.boom.has(s.i)) {
        if (s.i === 0) { for (const k of BRK[who] || []) if (mpOk(k) && k !== 'ult') return R(k, s.u, '断承天'); }
        else if (relTo(P, s.D.el) >= 1) return R('atk', s.u, '克' + s.D.n); }
      // 无赦：前六把都处理完、下一手落无赦（砸当前血最少的人，致命；防御 / 护命能挡）
      if (Wx.i >= 6 && !(s && s.st === 'hover')) { const lo = hs.slice().sort((a, c) => a.hp - c.hp)[0];
        if (lo && !lo._r666hm && !(lo._r681tm > 0) && !(lo.buffs && lo.buffs.def)) {
          if (can(o, 'r666_hm') && low === lo) return R('r666_hm', null, '护命挡无赦');
          if (who === 'shenle' && mpOk('r681tm')) return Object.assign(R('r681tm', null, '替命挡无赦'), { ally: lo });
          if (lo === P) return R('def', null, '防御挡无赦');
          if (who === 'shenle' && mpOk('qxq') && hs.length > 1) return R('qxq', null, '把血最少的奶上来'); } } }
    // 5) 治疗
    const hurt = hs.filter(u => pct(u) < .55);
    if (who === 'shenle') { if (hurt.length >= 2 && mpOk('jiuyinhe')) return R('jiuyinhe', null, '群疗'); if (low && pct(low) < .5 && mpOk('qxq')) return R('qxq', null, '单疗'); if (hurt.length >= 2 && mpOk('qxq')) return R('qxq', null, '单疗'); }
    if (who === 'linxue' && low && pct(low) < .4 && mpOk('r681xh') && !hs.some(u => u.ally === 'shenle' && u.alive && u.mp >= 30)) return R('r681xh', null, '林雪回春');
    if (pct(P) < .3 && potions() > 0 && !(who === 'shenle' && mpOk('qxq'))) return R('item', null, '吃药回血');
    if (P.maxmp && P.mp < P.maxmp * .2 && bag('p_huihun_ling') > 0 && pct(P) >= .4) return R('item', null, '吃药回灵');
    if (who === 'hero' && P.mp < 40 && mpOk('juling') && hs.some(u => u.maxmp && u.mp < u.maxmp * .4)) return R('juling', null, '聚灵');
    // 6) 增益（没挂就挂）
    const hasBx = (u, k) => !!(u.bx && u.bx[k] && u.bx[k].n > 0);
    if (ph !== 'P1' || (M && M.tide > .3)) {
      if (who === 'hero' && mpOk('huti') && !hs.some(u => hasBx(u, 'dr'))) return R('huti', null, '护体');
      if (who === 'shenle' && mpOk('yinzhang') && !hs.some(u => hasBx(u, 'hs')) && hs.filter(u => pct(u) < .8).length >= 2) return R('yinzhang', null, '音障');
      if (who === 'linxue' && mpOk('shuangjia') && !hs.some(u => hasBx(u, 'dr')) && ph !== 'P2') return R('shuangjia', null, '霜甲'); }
    // 君臣同命：被绑的人吃到增益 / 护命就解印
    if (M && M.p5 && M.p5.bind && M.p5.bind.h && M.p5.bind.h.alive && can(o, 'r666_hm') && !M.p5.bind.h._r666hm) return R('r666_hm', null, '护命解君臣印');
    // 7) 必杀（怒气满）——托玺里云霆的九天神雷是打断技，窗口外别放
    if ((P.rage || 0) >= 100 && can(o, 'ult') && !(who === 'yunting' && M && M.mode === 'tide' && M.lock && !((M.tide || 0) >= .8))) {
      if (!(Wx && Wx.cur && Wx.cur.st === 'hover' && relTo(P, Wx.cur.D.el) < 0)) return R('ult', null, '必杀'); }
    // 8) 输出：选目标
    const bound = M && M.p5 && M.p5.bind && M.p5.bind.m;
    let tgts = enemies.filter(u => u !== bound && !(u._r666h && u._r666h.kind === 'neck' && false));
    // P2 剑悬着：生它的人不打群攻（会被吸收放大招）；P2 首领锁血，打首领没用 → 防御攒怒
    if (Wx) { const s = Wx.cur; const risky = s && s.st === 'hover' && relTo(P, s.D.el) < 0;
      if (M.lock) { if (hurt.length && who === 'shenle' && mpOk('qxq')) return R('qxq', null, '单疗');
        // R738：这把剑打算让它自爆（或碎不了）→ 打殷无赦本体催爆（r731 BOOM_DMG）；血不够就照旧防御
        const pl = wxPlan(b); if (s && s.st === 'hover' && s.u && s.u.alive && s.i < 6 && (pl.boom.has(s.i) || !pl.can[s.i]) && pct(P) >= .45 && e && e.alive) {
          for (const k of (DMG[who] || { one: [] }).one) if (mpOk(k) && !KILL.has(k)) return R(k, e, '催爆');
          return R('atk', e, '催爆'); }
        return R('def', null, 'P2 锁血：防御'); }
      if (risky) tgts = tgts.filter(u => !u._r731sw); }
    // P1：首领锁血 60% 打不动 → 清阴兵；阴兵越多越危险（满 5 个强制灵潮崩）
    const tideLocked = M && M.mode === 'tide' && M.lock;
    let pick = null;
    if (M && M.p4) { const H = M.p4.heads.filter(h => h.alive); const neck = H.find(h => h._r666h.kind === 'neck' && (elOf(P) === 'huo' || elOf(P) === 'shui' || who === 'yunting'));
      pick = neck || H.find(h => h._r666h.kind === 'hun') || null; }
    const sols = enemies.filter(u => !isYws(u) && !u._r666h && u !== bound);
    if (!pick && sols.length) { const pr = u => (u._r666s && u._r666s.guard ? -1 : null) ?? (u._r689 && ({ wu: 0, xw: 1, pan: 2, suo: 3, qi: 4, zu: 5 })[u._r689.t]) ?? (u._r666s && ({ wuzhu: 0, xiaowei: 1, mingpan: 2, suohun: 3, qi: 4, zu: 5 })[u._r666s.ct]) ?? 6;
      pick = sols.slice().sort((a, c) => pr(a) - pr(c) || a.hp - c.hp)[0]; }
    if (!pick) pick = tideLocked ? (sols[0] || e) : e;
    const D = DMG[who] || { one: [], all: [] };
    const tideBad = k => tideLocked && (BRK[who] || []).includes(k);   // 窗口外别对首领用打断技（早打断 = 反冲 + 招禁仙术）
    // 群攻：敌人 ≥ 3 个（或 P4 龙首在场）
    if (enemies.length >= 3 && !(Wx && Wx.cur && Wx.cur.st === 'hover' && relTo(P, Wx.cur.D.el) < 0)) for (const k of D.all) if (mpOk(k)) return R(k, null, '群攻');
    for (const k of D.one) { if (!mpOk(k)) continue; if (KILL.has(k) && (tideLocked || ph === 'P1' || ph === 'P2')) continue; if (tideBad(k) && pick === e) continue; if (k === 'shaxing' && tideLocked && pick === e) continue; return R(k, pick, '单体'); }
    if (who === 'shenle' && hurt.length && mpOk('qxq')) return R('qxq', null, '单疗');
    for (const k of D.all) if (mpOk(k)) return R(k, null, '群攻');
    return R('atk', pick, '普攻'); }

  let BUSY = false;
  function driver() { const b = B(); if (!R737.on || !b || !b._r737 || BUSY) return; if (b.state !== 'menu') { b._r737inMenu = 0; return; } const P = b.active; if (!P || P.side !== 'hero') return;
    if (!b._r737inMenu) { b._r737inMenu = 1; b._r737turn = (b._r737turn || 0) + 1; BAD = null; }
    if (typeof dialog !== 'undefined' && dialog) return;
    let d; try { d = BAD && BAD.has('__all') ? { k: 'def', why: '都出不去' } : decide(b, P); if (BAD && BAD.has(d.k) && d.k !== 'def') d = { k: BAD.has('atk') ? 'def' : 'atk', t: d.t, why: d.why + '→退回' }; } catch (er) { console.warn('R737 decide', er); d = { k: 'atk', t: null, why: 'ERR' }; }
    BUSY = true; ST.acts = (ST.acts || 0) + 1; ST.byK[d.k] = (ST.byK[d.k] || 0) + 1;
    lg('act', phaseOf(b), P.name, d.k, d.t ? d.t.name : '', d.why, Math.round(P.hp) + '/' + P.maxhp, Math.round(P.mp));
    if (d.k === 'r681hh' && !d.ally) d.ally = (b.heroes || []).find(u => !u.alive && !u._r666dead);   // R739b：两人倒地时回魂引要点选目标（r681pick），测试 AI 没给目标会卡死在点选
    if (d.ally) b.__r681ally = d.ally;
    if (d.t && d.t.alive) b.__picked = d.t; else if (SINGLE.has(d.k)) { const t = b.enemies.find(u => u.alive && !u._r731sw && u !== (b._r666 && b._r666.p5 && b._r666.p5.bind && b._r666.p5.bind.m)); if (t) b.__picked = t; }
    if (d.k === 'item') { ST.items++; }
    const turn = b._actNo;
    Promise.resolve().then(() => doHeroAction(d.k)).catch(er => { console.warn('R737 act', er); lg('ERR act', String(er).slice(0, 200)); })
      .finally(() => { BUSY = false; if (B() === b && b.state === 'menu' && b.active === P) { if (!BAD || BAD.P !== P || BAD.turn !== b._r737turn) { BAD = new Set(); BAD.P = P; BAD.turn = b._r737turn; } BAD.add(d.k); lg('refused', P.name, d.k); if (BAD.size > 8) BAD.add('__all'); } }); }
  // 点选目标层没接住 __picked 时（state === 'pick'）：直接选定
  function pickFix() { const b = B(); if (!R737.on || !b || !b._r737) return; if (b.state !== 'pick') { b._r737pk = 0; return; } b._r737pk = (b._r737pk || 0) + 1; if (b._r737pk === 30) lg('pickStuck'); }

  // =====================================================================================================
  // 六、接管这一场：记录 / 掉血 / 倒下 / 用药
  // =====================================================================================================
  function attach(b) { b._r737 = 1; ST.t0 = nowS(); ST.phase = phaseOf(b); ST.phases = [[ST.phase, 0]]; ST.dmg = {}; ST.deaths = []; ST.items = 0; ST.itemsBy = {}; ST.acts = 0; ST.byK = {}; ST.minHp = {}; ST.result = null; ST.wipes = 0; ST.lost = {}; ST.healed = {}; ST.eacts = 0;
    ST.bal = { hp: (b.enemies.find(isYws) || {}).maxhp, atk: (b.enemies.find(isYws) || {}).atk, spd: (b.enemies.find(isYws) || {}).spd, on: BAL.on }; ST.maxhpSum = (b.heroes || []).reduce((a, h) => a + h.maxhp, 0); lg('battle', JSON.stringify(ST.bal || null), (b.heroes || []).map(h => h.name + ' ' + h.maxhp + '血 ' + h.atk + '攻 ' + h.def + '防 ' + h.spd + '速').join(' | ')); }
  function tick() { const b = B(); if (!b || !(b.enemies || []).some(isYws)) return;
    // 数值调整对每一场殷无赦都生效（测试版；网址带 ?r737nobal 或 R737.BAL.on = false 关掉），不只在实战测试开关下
    if (!b._r737bal) applyBal(b); balSol(b);
    { const ph0 = phaseOf(b); if (BAL.on && /^P[345]$/.test(ph0) && !b._r737a3) { b._r737a3 = 1; const e = b.enemies.find(isYws); if (e) { e.atk = Math.round(e.atk * BAL.atk3); if (R737.on) lg('atk3', e.atk); } } }   // 进 P3 起首领攻击再乘 atk3（P1 / P2 的压力来自机制）
    if (!R737.on) return;
    if (!b._r737) attach(b);
    const ph = phaseOf(b); if (ph !== ST.phase) { ST.phase = ph; ST.phases.push([ph, +(nowS() - ST.t0).toFixed(1)]); lg('phase', ph); }
    if (ST.result != null) return;
    for (const h of b.heroes || []) { const last = h._r737hp == null ? h.hp : h._r737hp, cur = h.alive ? h.hp : 0; if (cur < last) { ST.lost[ph] = (ST.lost[ph] || 0) + (last - cur); } else if (cur > last) ST.healed[ph] = (ST.healed[ph] || 0) + (cur - last); h._r737hp = cur; }
    for (const h of b.heroes || []) { if (!h.alive && !h._r737d) { h._r737d = 1; ST.deaths.push([+(nowS() - ST.t0).toFixed(1), ph, h.name]); lg('dead', h.name, ph); }
      if (h.alive) { h._r737d = 0; const m = ST.minHp[h.name]; if (m == null || h.hp / h.maxhp < m) ST.minHp[h.name] = +(h.hp / h.maxhp).toFixed(2); } } }
  const IV = [];   // 定时器都记下来：无头测试冻结时钟后要重新挂一遍（R737.timers()），挂到虚拟时钟上
  const every = (f, ms) => { IV.push([f, ms, setInterval(f, ms)]); };
  function timers() { for (const t of IV) { clearInterval(t[2]); t[2] = setInterval(t[0], t[1]); } }
  every(() => { try { tick(); driver(); pickFix(); } catch (e) { console.warn('R737 tick', e); } }, 100);
  if (typeof applyDamage === 'function') applyDamage = (o => function (t, d) { const b = B(); const hp0 = t && t.alive ? t.hp : 0; const r = o.apply(this, arguments);
    try { if (R737.on && b && b._r737 && t && t.side === 'hero') { const x = Math.max(0, hp0 - (t.alive ? t.hp : 0)); if (x) { const ph = phaseOf(b); ST.dmg[ph] = (ST.dmg[ph] || 0) + x; if (ST.vb) lg('hurt', t.name, x, b.active ? b.active.name : '-'); } } } catch (e) {} return r; })(applyDamage);
  if (typeof enemyAct === 'function') enemyAct = (o => async function (e) { const b = B(); try { if (R737.on && b && b._r737) { ST.eacts = (ST.eacts || 0) + 1; lg('enemy', phaseOf(b), e.name, b._r666 ? b._r666.mode : ''); } } catch (er) {} return o.apply(this, arguments); })(enemyAct);
  if (typeof useBattleItem === 'function') useBattleItem = (o => async function (P) { const before = {}; try { for (const id of ['p_small', 'p_big', 'p_huihun', 'p_shengling', 'p_huihun_ling']) before[id] = itemCount(id); } catch (e) {} const r = await o.apply(this, arguments);
    try { if (R737.on) for (const id in before) { const n = before[id] - itemCount(id); if (n > 0) ST.itemsBy[id] = (ST.itemsBy[id] || 0) + n; } } catch (e) {} return r; })(useBattleItem);
  // 胜负：以这一场真的收场为准（有的挂点会先叫 endBattle(true) 再被首领后面的形态拦回去，那一下不算）
  if (typeof endBattle === 'function') endBattle = (o => async function (win) { const b = B(), on = R737.on && b && b._r737 && ST.result == null, ph = on ? phaseOf(b) : '', t = nowS();
    if (on) lg('endCall', win ? 'win' : 'lose', ph);
    const r = await o.apply(this, arguments);
    try { if (on && ST.result == null && (B() !== b || b.state === 'end')) { ST.result = win ? 'win' : 'lose'; ST.t1 = +(t - ST.t0).toFixed(1); lg('end', ST.result, ph); } } catch (e) {} return r; })(endBattle);
  // 跑的时候不写存档
  try { const si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (R737.on && /^gx_save/.test(String(k))) return; return si.apply(this, arguments); }; } catch (e) {}

  // 对白 / 面板 / 选项：自己往下走（同 r721 的节奏：读完、配音念完再翻）
  let DLG = null;
  every(() => { try { if (!R737.on) { DLG = null; return; }
      if (typeof dialog !== 'undefined' && dialog) { const d = dialog, n = [...String(d.text || '')].length; if (!DLG || DLG.d !== d) DLG = { d, full: 0, t0: nowS() };
        if (DLG.sh !== d.shown) { DLG.sh = d.shown; DLG.ts = nowS(); }
        if ((d.shown >= n || nowS() - DLG.ts > .8) && !DLG.full) DLG.full = nowS();   // 打字机停了（有的句子 shown 数不到全长）就算念完
        const busy = window.R657 && R657.busy && R657.busy(); if ((DLG.full && !busy && nowS() - DLG.full >= Math.max(1.3, Math.min(3.4, .8 + n * .09))) || nowS() - DLG.t0 > Math.max(10, 5 + n * .3)) {   /* 打字机 / 配音卡住时最多等这么久 */ const r = d.res; dialog = null; DLG = null; r && r(); } }
      if (typeof sysPanel !== 'undefined' && sysPanel && sysPanel.res) { sysPanel.__r737 = sysPanel.__r737 || nowS(); if (nowS() - sysPanel.__r737 > 2.2) { const r = sysPanel.res; sysPanel = null; r(); } }
      if (typeof choice !== 'undefined' && choice && choice.res) { const r = choice.res; choice = null; r(0); }   // 选项一律选第一个（六层首领前「迎战」）
      { const b = B(); if (b && b._r737 && b.state === 'end') { const t = nowS(); if (!DLG || !DLG.vk || t - DLG.vk > 2) { DLG = DLG || {}; DLG.vk = t; try { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); } catch (e) {} } } }   // 胜利结算卷轴（r164）：按回车收
    } catch (e) {} }, 100);

  // =====================================================================================================
  // 七、整段：快照 → 配队配装 → 进图 → 战前剧情 → 开打 → 打完还原
  // =====================================================================================================
  const clone = o => { try { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); } catch (e) { return undefined; } };
  const refill = (cur, src) => { if (!cur || !src) return; for (const k of Object.keys(cur)) if (!(k in src)) delete cur[k]; for (const k of Object.keys(src)) cur[k] = src[k]; };
  const SNAPK = ['flags', 'hero', 'party', 'allies', 'allyEq', 'lineup', 'sk4', 'skillLv'];
  function setup(qk, lineup) { const h = S.hero; S.flags = S.flags || {}; const F = S.flags;
    buildGear();
    // 五人入队；出战阵容（游戏规矩：index.html「出战阵容：五人选三」——叶孤星必定出战 + 两位队友；洛尘出战每场要扣好感）
    S.party = ['yunting', 'linxue', 'shenle', 'luochen']; S.lineup = lineup.slice(0, 2);
    F.q406_gift = 1; F.yt_jiutian = 1; F.lc_bond = Math.max(F.lc_bond || 0, 100);
    // 29 级
    { let n = 0; while (h.lv < LV && n++ < 80) gainExp(expNeed(h.lv) - h.exp + 1); }
    // 技能：29 级该会的都会（叶孤星剑诀、辅助自动领悟；秘传按书学齐），重数：秘传 3～4、其余 3
    for (const id of ['dianxing', 'xingluo2', 'xingluo', 'jueying', 'xingyun', 'duopo']) { const d = SKILL_DB[id]; if (d && (d.lv || 0) <= LV && !h.skills.includes(id)) h.skills.push(id); }
    const SKX = (window.SK4 && SK4.X) || {}; for (const who in SKX) for (const id in SKX[who]) { const d = SKX[who][id]; if ((d.lv || 0) <= LV || d.lv > 1000) try { SK4.learn(who, id); } catch (e) {} }
    S.skillLv = S.skillLv || {}; const MI4 = ['hero.duopo', 'linxue.bingfeng', 'shenle.jiuyinhe', 'yunting.yunlei', 'luochen.jinwu'];
    const setT = (who, id, t) => { S.skillLv[who + '.' + id] = t; };
    for (const id of h.skills) setT('hero', id, 3); for (const id of ['dianxing', 'qunxing', 'shaxing']) for (const w of ['yunting', 'linxue']) setT(w, id, 3);
    for (const who in SKX) for (const id in SKX[who]) setT(who, id, SKX[who][id].kind === 'mi' ? 3 : 3);
    for (const id of ['qingxin']) setT('shenle', id, 3); for (const id of ['jinwu', 'zhouye']) setT('luochen', id, 3);
    for (const k of MI4) S.skillLv[k] = 4; for (const k of ['hero.jueying', 'hero.xingyun']) S.skillLv[k] = 4;
    // 装备
    ST.outfit = outfit(qk);
    // 丹药：打到六层的正常玩家身上大概有这些
    h.potions = 8; h.bag = h.bag || {}; Object.assign(h.bag, { p_big: 6, p_huihun: 3, p_huihun_ling: 3, p_shengling: 1, p_mp: 4 });
    partyRest(); for (const k of S.party) { try { const a = allyState(k); a.rage = 0; } catch (e) {} } }
  function gearText() { const o = ST.outfit || {}, NM = { hero: '叶孤星', yunting: '云霆', linxue: '林雪', shenle: '神乐', luochen: '洛尘' }, GF = window.GEARFUSE, CR = window.CRAFT, SN = { atk: '攻', def: '防', maxhp: '血', maxmp: '灵', spd: '速' };
    return Object.keys(o).map(w => NM[w] + '：' + o[w].map(p => { const it = ITEM_DB[p.id] || {}; let g = ''; try { g = GF.GRADES[GF.gradeOf(p.id)][0]; } catch (e) {}
      const sub = p.lines.map(l => { try { return CR.subText(l[0], l[1], true); } catch (e) { return l.join(''); } }).join('、');
      return '「' + it.name + '」' + g + ' +' + (S.hero.refine[p.id] || 0) + ' ' + STATS5.filter(k => it[k]).map(k => SN[k] + it[k]).join(' ') + '｜' + sub + '｜孔' + p.socks; }).join('；')).join('\n'); }
  async function run(qk, o = {}) {
    if (R737.busy) return; if (B()) { try { toast('先打完当前这场'); } catch (e) {} return; }
    qk = QUAL[qk] ? qk : 'purple'; const lineup = (o.lineup || 'linxue,shenle').split(',').filter(k => ['yunting', 'linxue', 'shenle', 'luochen'].includes(k));
    R737.busy = true; R737.on = true; R737.q = qk; ST.log.length = 0; ST.t0 = null; ST.result = null; ST.q = qk; ST.lineup = lineup;
    const snap = {}; for (const k of SNAPK) snap[k] = clone(S[k]);
    try {
      setup(qk, lineup); ST.gear = gearText(); lg('setup', qk, lineup.join(','), S.hero.lv);
      const F = R627.FS('f6'); for (const k of ['_stageSeen', '_postSeen', '_bossMet', 'bossWon', 'floor6Clear', 'done_emperor']) delete F[k]; delete S.flags.tw_clear_6;
      try { R666.next = null; } catch (e) {}
      await fadeOut(250); await goMap('wyt6_5', 2500 / 64 - .5, 2900 / 64 - .8, 'up'); for (let i = 0; i < 60 && world.mapName !== 'wyt6_5'; i++) await wait(50);
      try { R627.applyDyn(); } catch (e) {} S.hud = true; await fadeIn(500); ST.tStory = nowS();
      await wait(2200);
      moveActor(world.player, 2500, 1440, 190);   // 沿御道往北：走过殿中线由 r627 放战前演出（r720）、开打
      for (let i = 0; i < 20 * 60 * 10 && !B(); i++) await wait(50);   // 战前剧情最多等 10 分钟
      ST.storyS = +(nowS() - ST.tStory).toFixed(1);
      for (let i = 0; i < 20 * 60 * 40 && B(); i++) { await wait(50); if (ST.result != null && nowS() - ST.t0 - ST.t1 > 60) break; }   // 最多 40 分钟；分出胜负后最多再等一分钟收场
      await wait(1500);
    } catch (e) { console.warn('R737 run', e); lg('ERR run', String(e)); }
    finally { R737.on = false; R737.done = true;
      try { for (const k of SNAPK) { if (snap[k] === undefined) delete S[k]; else if (S[k] && typeof S[k] === 'object' && !Array.isArray(S[k])) refill(S[k], snap[k]); else S[k] = snap[k]; } } catch (e) {}
      try { world.locked = false; S.hud = true; } catch (e) {} R737.busy = false; try { toast('真人实战测试结束（存档已还原）', 2400); } catch (e) {} } }
  function report() { const r = { q: ST.q, lineup: ST.lineup, result: ST.result, total: ST.t1, story: ST.storyS, phases: ST.phases, lost: ST.lost, healed: ST.healed, eacts: ST.eacts, maxhp: ST.maxhpSum, dmg: ST.dmg, deaths: ST.deaths, items: ST.itemsBy, acts: ST.acts, byK: ST.byK, minHp: ST.minHp, bal: ST.bal };
    if (ST.phases) { const P = ST.phases.concat([['end', ST.t1 != null ? ST.t1 : +(nowS() - ST.t0).toFixed(1)]]); r.dur = {}; for (let i = 0; i < P.length - 1; i++) r.dur[P[i][0]] = +((r.dur[P[i][0]] || 0) + P[i + 1][1] - P[i][1]).toFixed(1); }
    return r; }
  const R737 = window.R737 = { on: false, busy: false, done: false, run, setup, outfit, timers, buildGear, rollEl, stampEl, decide, report, ST, BAL, QUAL, LIST, LV,
    BAL_NOTE: '12-13 实测：原数值紫装 P1 要 7～8 分钟、P2 开场全灭；spd×2.5 后紫装 9.6 分钟赢但 P3～P5 不到 3 分钟、不痛不痒；定 spd 2.5 / hp 1.35 / atk3 1.6 → 紫 10.4～11.1、蓝 12.4、金 14 分钟（金装更快的身法让 P1 / P2 更长），红一局死在 P2 开场。R738（12-13）：灵潮 / 剑爆改按真实战斗秒数 + 伤害推进、P2 开场喘息 3 秒，hp 1.45 / atk3 1.9 → 金 6.2～7.8、紫 9.9～11.1、红 9.0、蓝 11.2 分钟（各一两局，全胜）。' };

  // 网址开关：?r737real[=blue|purple|red|gold]——等标题画面点过开始（S.started）再跑
  if (Q.has('r737real')) { const qk = Q.get('r737real') || 'purple', lu = Q.get('lineup') || undefined;
    const iv = setInterval(() => { try { if (!S.started || R737.busy || R737.done || B() || (typeof dialog !== 'undefined' && dialog)) return; clearInterval(iv); setTimeout(() => run(qk, { lineup: lu }), 1500); } catch (e) {} }, 500); }
})();
