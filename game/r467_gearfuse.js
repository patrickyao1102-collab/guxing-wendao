// ================= R467 · 装备：打造 + 合成 + 颜色品级 + 灵窍 + 灵韵（只进测试版）=================
// 作者 11-28 定稿（17:34、17:38 又改过几条，以改过的为准）。一句话：
//   打造出一堆带副属性、带灵窍的装备 → 拿一件四字极品当主装备 → 把副装备一层层合进去 → 合出五属三窍的红装、碰运气出金装
//   → 窍里镶顶级灵珠、强化到 +5。神装能越级打赢下一档装备，但要大量材料和运气。
//
// 这个文件管的事（老文件只加了几个小挂钩，见各处注释）：
//   一、颜色品级：全游戏只留这一套。看「副属性条数 + 灵窍数（+ 灵韵）」合计：白 0 / 绿 1～3 / 蓝 4 / 紫 5～6 / 橙 7 / 红 8 / 金 9。
//       表在 GRADES，作者要改阈值改那一张就行。流云仙衣、星痕剑算金装，挂「仙器」小字。
//       「常见 / 少见 / 稀有 / 难得」「上品 / 极品」「成色」「主属性 112%」都不再给玩家看（格子里的第几等还在内部用，定出哪一件）。
//   二、主属性：每件装备就是格子表里的那个数，固定不波动（作者 17:34）。打造、合成都不动主属性；只有强化动它。
//   三、副属性写法：「火系伤害 +6」「火系减伤 +6」「会心 +3」，不写百分号（内部照旧按百分比算）。
//   四、打造（剑炉原来的「合成」页改名「打造」）：3～5 样料就能开炉。料越少——出四字极品的机会越小、副属性留得越少、数值往区间下段摇、窍开得越少。
//   五、合成（新页）：主装备 + 1～3 件同部位的副装备。到顶的副属性一定留；其余的和副装备的一起摇；会失败、会越合越差；护灵符保住主装备原有的；回炉重摇一次。
//   六、灵窍与灵珠：每件最多三窍。灵珠加副属性不再加主属性（兵器/护腕/饰品上是「某系伤害」，衣甲/鞋履上是「某系减伤」）。珍稀料也能直接镶进窍。
//   七、强化按件记（店里买的普通装备一强化就单独分出一件来记）；+5 另给一条：兵器/护腕/饰品会心 +3，衣甲/鞋履减伤 +3；挪强化只许同档，往高一档挪掉两级。
//   八、流云仙衣跟着叶孤星的等级长；星痕剑把「佩剑 +12」并进剑身（攻击 28 → 40），能强化、开两窍。
//   九、几件前期过强的剧情装数值拉回本档（名字不改）。
//   十、老存档：强化过、镶过珠、炉子里打过的装备换算到新规矩，叶孤星身上的属性补差额（照 r406 fixSave 的写法），脱下来属性对得上。
//   十一、灵韵在战斗里的效果。
//   十二、剑炉界面：打造 / 合成 / 强化 / 镶嵌 四页（精炼、星纹两页没动）。
// Codex 的图（到货前用代码画的占位）：都放 game/r467/，文件名见 ART_NAMES；到了把 ART_ON 改成 true。
(function () {
  const CR = window.CRAFT, G6 = window.GEAR6, G5 = window.GEAR5, R = window.R394, KIT = window.R386_KIT;
  if (!CR || !G6 || !G5 || !R || !R.K || !KIT || !window.WX5 || typeof ITEM_DB === 'undefined' || typeof S === 'undefined') return;
  const K = R.K, { D, T, C, BR, KAI, NUM, fit: fitW, wrap, inR } = KIT, WX = WX5.WX, ORDER = WX5.ORDER, MAT = CR.MAT;
  const F = () => (S.flags = S.flags || {}), H = () => S.hero, KEYS = ['atk', 'def', 'maxhp', 'maxmp', 'spd'], SLOTS = G5.SLOTS;
  const ATK_SLOT = { weapon: 1, wrist: 1, acc: 1 }, SLOT_CN = { weapon: '兵器', wrist: '护腕', armor: '衣甲', shoe: '鞋履', acc: '饰品' };
  const rnd = () => Math.random(), pick = a => a[Math.floor(rnd() * a.length)];
  const snd = (n, v) => { try { playSnd(n, v || .7); } catch (e) {} };
  const baseName = id => String((ITEM_DB[id] || {}).name || '').replace(/ \+\d$/, '').replace(/（(下品|中品|上品|极品|绝品)）$/, '');

  // ---------- 图：Codex R467（11-28 到货，原件在 /tmp/claude-0/n3/R467_art/，转成 webp 放 game/r467/）----------
  //   frame_0..6 品级框（白绿蓝紫橙红金）· socket_empty / socket_金木水火土 灵窍 · ly_<灵韵> 十个灵韵 · hulingfu 护灵符 · huilu 回炉 · xianqi 仙器徽记
  //   fx_ok_0..6 合成成功（按合出来的颜色）· fx_fail 失败散灰 · fx_gold_sweep 金框慢扫光 · panel_base / panel_slots / panel_button 合成面板（1280×720 整张，按 Codex 的 layout.json 摆）
  //   图没下好之前（或者哪张缺了）一律退回代码画的占位，所以这里不用开关也不会白屏。
  const ART_ON = true;
  const ART_NAMES = ['frame_0', 'frame_1', 'frame_2', 'frame_3', 'frame_4', 'frame_5', 'frame_6', 'socket_empty', 'socket_jin', 'socket_mu', 'socket_shui', 'socket_huo', 'socket_tu',
    'ly_lianzhan', 'ly_zhanyao', 'ly_jishi', 'ly_poshi', 'ly_huxin', 'ly_huiyuan', 'ly_tafeng', 'ly_qingyan', 'ly_juling', 'ly_fuyuan', 'hulingfu', 'huilu', 'xianqi',
    'fx_ok_0', 'fx_ok_1', 'fx_ok_2', 'fx_ok_3', 'fx_ok_4', 'fx_ok_5', 'fx_ok_6', 'fx_fail', 'fx_gold_sweep', 'panel_base', 'panel_slots', 'panel_button'];
  const ARTS = {}; const art = n => { if (!ART_ON || !ART_NAMES.includes(n)) return null; let o = ARTS[n]; if (!o) { o = ARTS[n] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r467/' + n + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  // 帧序列（照 Codex 的 anim.json）：一排横着切，从左往右
  const CLIP = { ok: { n: 18, w: 224, ms: 600 }, fail: { n: 18, w: 224, ms: 600 }, sweep: { n: 8, w: 192, ms: 2000 } };
  function clip(im, c, t, x, y, size, loop) { if (!im) return false; let i = Math.floor(t / c.ms * c.n); if (loop) i = ((i % c.n) + c.n) % c.n; else if (i >= c.n) return false; i = Math.max(0, i);
    ctx.drawImage(im, i * c.w, 0, c.w, c.w, x - size / 2, y - size / 2, size, size); return true; }
  // 剑炉一开就把小图先要下来（面板那三张大图等进了合成页再要）
  const artPre = () => { for (const n of ART_NAMES) if (!/^panel_|^fx_/.test(n)) art(n); };
  setTimeout(artPre, 6000);

  // =====================================================================================================
  // 一、颜色品级
  // =====================================================================================================
  // [名字, 深色界面用的颜色, 纸面（行囊）用的深一号颜色, 合计到几算这一色]。合计 = 副属性条数 + 灵窍数 + 灵韵（有就 +1）
  const GRADES = [['白', '#e4dfd2', '#4d463c', 0], ['绿', '#80dc76', '#2a8531', 1], ['蓝', '#5fb0ff', '#1f5fb4', 4], ['紫', '#c58cff', '#7233bb', 5], ['橙', '#ffa64b', '#bd5c08', 7], ['红', '#ff6252', '#c02a24', 8], ['金', '#ffd75a', '#9c6e04', 9]];
  const XIAN = { w_xinghen: 1, w_xinghen2: 1, a_liuyun: 1 };   // 仙器：流云仙衣、星痕剑（两个品阶）。只能当主装备，永远金装
  const FG = () => (H().fg = H().fg || {}), GU = () => (H().gu = H().gu || {});
  const isInst = id => !!(H() && H().fg && H().fg[id]);
  // 一件装备的「身上记的东西」：炉子里打的 / 分出来单独记的在 S.hero.fg[名字牌]；仙器在 S.hero.gu[名字牌]；店里那样的普通货没有（白装、无窍）
  function recOf(id) { const h = H(); if (!h) return null; if (h.fg && h.fg[id]) return h.fg[id]; if (XIAN[id]) { const g = GU(); return g[id] || (g[id] = { s: [], k: 2, ly: null }); } return null; }
  const linesOf = id => { const r = recOf(id); return r ? (r.s || []).filter(l => SUBK(CR.parse(l)[0])) : []; };
  const socksOf = id => { const r = recOf(id); return r ? Math.max(0, Math.min(3, r.k || 0)) : 0; };
  const gemsOf = id => { const a = ((H() && H().gems) || {})[id] || [], n = socksOf(id), out = []; for (let i = 0; i < n; i++) out.push(a[i] || null); return out; };
  const refLv = id => (((H() && H().refine) || {})[id] || 0);
  const countOf = id => { const r = recOf(id); return r ? linesOf(id).length + socksOf(id) + (r.ly ? 1 : 0) : 0; };
  function gradeOf(id) { const it = ITEM_DB[id]; if (!it || !it.slot) return -1; if (XIAN[id]) return 6; if (it.r467shop) return 1;   /* 商店里「绿装」那一份 */ const c = countOf(id); let g = 0; GRADES.forEach((q, i) => { if (c >= q[3]) g = i; }); return g; }
  window.GEAR_COL = (id, paper) => { const g = gradeOf(id); return g < 0 ? null : GRADES[g][paper ? 2 : 1]; };
  const gradeWord = id => { const g = gradeOf(id); return g < 0 ? '' : GRADES[g][0] + '装'; };
  // 别处写「练气档 · 难得」的地方，改写「练气档 · 紫装」；仙器写「仙器 · 金装」
  G6.label = id => { const g = gradeOf(id); if (g < 0) return ''; if (XIAN[id]) return '仙器'; const t = G6.tierOf(id); return t ? G6.TIER_CN[t] : ''; };   // 作者 11-29 05:05：不写「金装」「红装」，品级只看名字颜色
  G6.col = id => window.GEAR_COL(id);
  G6.rankName = id => gradeWord(id);

  // =====================================================================================================
  // 三、副属性的名字（不写百分号）
  // =====================================================================================================
  // ---- 11-28 夜 · 作者新定的副属性方案（设计稿「五人定位与副属性分配」，以它为准）----
  //   23 种，分四类：百分比 9（界面写「攻击 +6%」）、固定数值 5（「攻击 +4」，故意偏弱，后期鸡肋）、特殊 6、杂项 3。「会心效果」不要。
  //   五行不再是副属性，归灵窍（镶火珠 = 「火系伤害 +x%」）；灵韵仍是金装那一条。内部记法照旧「键:数」。
  //   [名字, 单位, 类]：P 百分比 / F 固定 / S 特殊 / M 杂项
  const SUB2 = { atkP: ['攻击', '%', 'P'], hpP: ['气血', '%', 'P'], defP: ['防御', '%', 'P'], crit: ['会心', '%', 'P'], cd: ['会心增伤', '%', 'P'], pj: ['破防', '%', 'P'], spdP: ['身法', '%', 'P'], heal: ['治疗', '%', 'P'], hlP: ['回灵', '%', 'P'],
    atkF: ['攻击', '', 'F'], hpF: ['气血', '', 'F'], defF: ['防御', '', 'F'], mpF: ['灵力', '', 'F'], spdF: ['身法', '', 'F'],
    xx: ['吸血', '%', 'S'], fz: ['反震', '%', 'S'], dx: ['定心', '%', 'S'], xj: ['先机', '%', 'S'], ny: ['怒意', '', 'S'], ke: ['克制', '%', 'S'],
    jc: ['聚财', '%', 'M'], wu: ['悟性', '%', 'M'], xb: ['寻宝', '%', 'M'] };
  const SUBK = k => !!SUB2[k];
  // 直接加在人物属性上的九条：[加到哪一项, 是不是百分比]（百分比按这个人身上的总数算，各自最多加三成）
  const STATK = { atkP: ['atk', 1], hpP: ['maxhp', 1], defP: ['def', 1], spdP: ['spd', 1], atkF: ['atk', 0], hpF: ['maxhp', 0], defF: ['def', 0], mpF: ['maxmp', 0], spdF: ['spd', 0] };
  // 每条在每一档的数：[低, 高, 极品]。平常在「低～高」之间摇；摇中极品那一下就是最高一档（「极品」）。凝丹档的「高」= 设计稿举的例子。
  //   练气档：攻击 / 气血 / 防御 % 的区间放宽（设计稿：前期基础低、百分比不显眼，用低档装备的波动区间略宽一点来补）
  const VAL2 = {
    1: { atkP: [2, 6, 8], hpP: [2, 6, 8], defP: [2, 6, 8], crit: [1, 2, 3], cd: [4, 8, 11], pj: [2, 4, 6], spdP: [2, 4, 6], heal: [3, 6, 9], hlP: [1, 1, 2],
      atkF: [1, 3, 4], hpF: [10, 20, 28], defF: [1, 2, 3], mpF: [6, 14, 20], spdF: [1, 1, 2],
      xx: [1, 2, 3], fz: [2, 4, 6], dx: [4, 8, 11], xj: [4, 8, 11], ny: [4, 8, 11], ke: [3, 6, 9], jc: [4, 8, 11], wu: [4, 8, 11], xb: [4, 8, 11] },
    2: { atkP: [3, 6, 8], hpP: [3, 6, 8], defP: [3, 6, 8], crit: [1, 3, 4], cd: [5, 10, 14], pj: [2, 5, 7], spdP: [2, 5, 7], heal: [4, 8, 11], hlP: [1, 2, 3],
      atkF: [2, 4, 6], hpF: [15, 30, 40], defF: [1, 3, 4], mpF: [10, 20, 28], spdF: [1, 1, 2],
      xx: [1, 3, 4], fz: [2, 5, 7], dx: [5, 10, 14], xj: [5, 10, 14], ny: [5, 10, 14], ke: [4, 8, 11], jc: [5, 10, 14], wu: [5, 10, 14], xb: [5, 10, 14] } };
  const valOf = (k, t) => { t = Math.max(1, t || 1); if (!SUB2[k]) return null; if (t <= 2) return VAL2[t][k]; const m = Math.pow(1.3, t - 2); return VAL2[2][k].map(v => Math.max(1, Math.round(v * m))); };   // 往后的档（还没有）按凝丹档往上推
  const SUBN = { guard: ['减伤', '减伤'], regen: ['出手回血', '回血'], mpRegen: ['出手回灵', '回灵'], tx: ['调息', '调息'] };   // 老的几条（新方案里没有了；+5 那一条「减伤」、套装效果还在用）
  const elN = el => (WX[el] ? WX[el].n : el);
  const DMGN = { dmg: ['五行伤害', '五行伤'], resA: ['受到所有五行伤害', '五行伤'] };   // r491：五行灵珠那两条（dmg_<五行> 写「X系伤害」，见第六节）
  const subName = (k, short) => SUB2[k] ? (short && k === 'cd' ? '会伤' : SUB2[k][0]) : /^el_/.test(k) ? elN(k.slice(3)) + (short ? '伤' : '系伤害') : /^res_/.test(k) ? (short ? elN(k.slice(4)) + '伤' : '受到' + elN(k.slice(4)) + '系伤害') : DMGN[k] ? DMGN[k][short ? 1 : 0] : /^dmg_/.test(k) ? elN(k.slice(4)) + (short ? '伤' : '系伤害') : (SUBN[k] || [k, k])[short ? 1 : 0];
  const unitOf = k => SUB2[k] ? SUB2[k][1] : k === 'mpRegen' ? '' : '%';
  for (const k in SUB2) if (!CR.SUB[k]) CR.SUB[k] = [k, k, SUB2[k][1]];
  for (const k of ['dmg', 'resA', ...ORDER.map(e => 'dmg_' + e)]) if (!CR.SUB[k]) CR.SUB[k] = [k, k, '%'];   // r491：灵窍的「X系伤害 +N%」「五行伤害 +N%」「受到所有五行伤害 -N%」
  for (const k in CR.SUB) { CR.SUB[k][0] = subName(k); CR.SUB[k][1] = subName(k, true); CR.SUB[k][2] = unitOf(k); }   // 第三格是单位：带 % 的内部按百分比算
  const PCT = k => !CR.SUB[k] || CR.SUB[k][2] === '%';
  // 受到伤害那几条（防御位的灵窍）写成「受到火系伤害 -6%」，其余照旧「会心 +3%」
  CR.subText = (k, v, short) => CR.SUB[k] ? subName(k, short) + (/^res_|^resA$/.test(k) ? (short ? '-' : ' -') : (short ? '+' : ' +')) + v + unitOf(k) : '';
  CR.lineText = (ln, short) => { if (!ln) return ''; const [k, v] = CR.parse(ln); return CR.subText(k, v, short); };
  // 哪个部位留得住：23 种副属性哪儿都留得住（能开出哪几条看「路数」，见第十四节）；五行那几条只在灵窍里（珍稀料镶进窍）：兵饰上「某系伤害」、衣鞋上「某系减伤」
  for (const sl of SLOTS) CR.ALLOW[sl] = k => SUBK(k) || (ATK_SLOT[sl] ? /^el_/.test(k) : /^res_/.test(k));
  // 摇到「极品」那一格的（合成时一定留下；合成页挂「极」字）
  const isTop = (ln, t) => { const [k, v] = CR.parse(ln), a = valOf(k, t); return !!a && v >= a[2]; };
  const lnScore = (ln, t) => { const [k, v] = CR.parse(ln), a = valOf(k, t || 2); return a ? v / a[2] : 0; };
  const TOP = { note: '11-28 夜起改看 VAL2 的「极品」那一格' };

  // 一个人全身合计的封顶抬一点（灵珠改加副属性以后，一件兵器镶三颗就能有三四十点「火系伤害」）
  try { const SC = G5.SUB_CAP; if (SC) { SC.crit = .3; SC.guard = .3; for (const el of ORDER) { SC['el_' + el] = .5; SC['res_' + el] = .4; SC['dmg_' + el] = .5; } SC.dmg = .5; SC.resA = .4;
      Object.assign(SC, { heal: .5, hlP: .1, xx: .15, ke: .3 }); } } catch (e) {}   // 11-28 夜新添的几条：治疗、回灵（每出一手回灵力上限的几成）、吸血

  // =====================================================================================================
  // 灵韵：合出红装那一下的小运气，按部位随机一条（金装）
  // =====================================================================================================
  const LY = { weapon: [['lianzhan', '连斩', '普攻时一成几率多砍一下（半伤）'], ['zhanyao', '斩妖', '打首领伤害多一成']],
    wrist: [['jishi', '疾势', '打倒一个敌人后，行动条往前推一截'], ['poshi', '破势', '打中时有几率打掉对方的防御姿态']],
    armor: [['huxin', '护心', '一场里头一回倒下时，留 1 点气血'], ['huiyuan', '回元', '气血头一回跌破三成时，回一成气血']],
    shoe: [['tafeng', '踏风', '逃跑必成；开打时身法快一步'], ['qingyan', '身轻如燕', '被群攻时有几率只挨一半']],
    acc: [['juling', '聚灵', '施展仙术少花一成灵力'], ['fuyuan', '福缘', '打完一场掉宝的机会多一点']] };
  const LYI = {}; for (const sl in LY) for (const [k, n, d] of LY[sl]) LYI[k] = { k, n, d, sl };

  // =====================================================================================================
  // 六、灵珠：加副属性，不再加主属性
  // =====================================================================================================
  // 一到五级：某系伤害 / 某系减伤 各加多少。11-28 实测后压过一回（原来五级 +14，三颗就是「火系伤害 +42」，练气档神装打首领比凝丹档紫装高一倍，
  //   超过了作者说的「追上下一档紫装」；现在三颗五级 +24，神装比凝丹档紫装高两成左右）
  const GEM_V = { dmg: [2, 3, 4, 6, 8], res: [3, 4, 6, 8, 10] };
  const tokEl = t => String(t || '').replace(/\d+$/, ''), tokLv = t => +((/(\d+)$/.exec(String(t || '')) || [])[1] || 1);
  const isMatTok = t => String(t || '').startsWith('m:');   // 珍稀料镶进窍里记成 m:料:那一条，比如 m:m_xingjing:el_huo:8
  // ---- 11-29 作者新规矩（r491；05:17 改过一回，以这一版为准）----
  //   灵窍能镶任何属性的珠子，不限本命。宝石分三样：
  //   甲、固定值宝石（新）：攻击宝石只进攻击位（兵器、护腕、饰品）「攻击 +N」；气血宝石、防御宝石只进防御位（衣甲、鞋履）「气血 +N」「防御 +N」。
  //       直接加到人物面板上（走第十四节 subStat 的固定数那一路），所以所有招式都吃——没五行的招（纳月·吞噬）也吃。
  //   乙、五行灵珠（原有那套）：攻击位「X系伤害 +N%」——只有带这个五行的招吃得到；防御位「受到X系伤害 -N%」——挨那一行的怪打时少几成。
  //       跟穿戴者本命不同属性的也能镶（不拦），详情框那一行后面灰字提示「本命为金，吃不到」。
  //   丙、五行灵珠（g_wx，五色合一，最顶上那一颗）：攻击位「五行伤害 +10%」（所有带五行的招都吃），防御位「受到所有五行伤害 -6%」。
  //   哪一招带五行：每个人的招都是他自己那一行（r382：队友本命、叶孤星看手里的剑）；没五行的招列在 NOWX_SK（纳月·吞噬、借来的太阳），
  //     再加上本来就不掺五行的几下（opts.noWx、开场借力那一仗）。判法在 moveWx，第十一节的钩子用它。
  //   内部记法（战斗读 it.fx5）：攻击位的灵珠记 dmg_<五行>、五行灵珠记 dmg（第十一节的钩子判，不再走 r389 的 el_ 那一路，好把没五行的招挡在外面）；
  //     防御位照旧 res_<五行>（r389 的钩子判），五行灵珠记 resA（第十一节）。珍稀料带的「某系伤害」el_X 镶在攻击位一样折成 dmg_X。
  //   老存档：已经镶着的珠子照旧有效，不退。
  const WXG = 'g_wx', WXG_V = { dmg: 10, res: 6 };   // 五行灵珠：物品名牌、两种位置上的数（作者 11-29 定的 10% / 6%）
  const isWxTok = t => String(t || '') === 'wx';     // 窍里记成 'wx'
  // 固定值宝石：[名字, 加哪一条（第三节 SUB2 的固定数）, 进攻击位(atk) / 防御位(def), 一到五级的数, 图标颜色]。窍里记成 atk / atk3 / hp5 …，物品名牌 g_atk / g_atk3 …
  //   定数的道理：五级攻击宝石 ≈ 凝丹档一条「攻击 +6%」（凝丹档的人攻击一百五上下，6% ≈ 9）；气血、防御同样照凝丹档面板的 6% 左右（气血一千上下、防御七八十）
  //   r491b（作者 05:37 / 05:38）：再分四阶，每阶 1～5 级，每种每阶有自己的名字。物品名「焚天琉璃（三级）」，说明里「攻击 · 第三阶」。
  //     窍里 / 物品名牌：一阶照旧 atk / g_atk3；二、三、四阶在种类后面挂 b / c / d：atkb3 / g_atkb3、hpc / g_hpc …（不能挂数字，tokEl 会把它当级数剥掉）
  //     数：一阶就是原来那张表（老存档里的攻击宝石原样变成一阶「赤砂石」）。高阶的五级 = 一阶五级 ×1.6 / ×2.4 / ×3.5（作者给的倍数），
  //       同阶一级 ≈ 低一阶三级，中间几级匀开；同阶相邻两级不重复。若各级都直接 ×1.6，二阶一级（3）会比一阶三级（5）还低，跟「高阶一级 ≥ 低阶三级」对不上，所以倍数只压在五级上。
  const FIX_KIND = { atk: ['攻击', 'atkF', 'atk', '#ff7a5a', ['赤砂石', '烈阳晶', '焚天琉璃', '九曜星魄']],
    hp: ['气血', 'hpF', 'def', '#7fd88f', ['青藤石', '春水玉髓', '长生琥珀', '太初灵髓']],
    def: ['防御', 'defF', 'def', '#e2b060', ['玄铁石', '磐岩之心', '镇岳玄玉', '不周山魄']] };
  const FIX_V = { atk: [[2, 3, 5, 7, 9], [5, 7, 9, 11, 14], [9, 12, 15, 18, 22], [15, 19, 23, 27, 32]],
    hp: [[12, 20, 32, 46, 60], [32, 46, 62, 78, 96], [62, 80, 100, 120, 144], [100, 126, 152, 180, 210]],
    def: [[1, 2, 3, 4, 5], [3, 4, 5, 6, 8], [5, 7, 8, 10, 12], [8, 10, 13, 15, 18]] };
  const FIX_TIER = [['', '#e9e4d6', '#bdb8aa'], ['b', '#5fe0a6', '#1f8f62'], ['c', '#5cb4ff', '#1d5fb8'], ['d', '#ffd25a', '#a25cff']];   // 后缀、底色光（一阶素白、二阶碧绿、三阶湛蓝、四阶金紫）
  // FIXG[键] = [物品名(不带级), 加哪一条, 进攻击位 / 防御位, 一到五级的数, 种类色, 第几阶(0 起), 种类]
  const FIXG = {}; for (const k in FIX_KIND) FIX_TIER.forEach(([sf], t) => { const q = FIX_KIND[k]; FIXG[k + sf] = [q[4][t], q[1], q[2], FIX_V[k][t], q[3], t, k]; });
  const FIX_ORDER = Object.keys(FIXG);   // atk, atkb, atkc, atkd, hp, …
  const fixKey = (kind, t) => kind + FIX_TIER[t][0];
  const fixGlyph = el => FIX_KIND[FIXG[el][6]][0][0];   // 图标中间那个字：攻 / 气 / 防
  const isFixTok = t => !isMatTok(t) && !!FIXG[tokEl(t)];
  const fixFits = (el, slot) => !!FIXG[el] && (FIXG[el][2] === 'atk') === !!ATK_SLOT[slot];   // 这一样宝石进不进得了这个部位
  function tokLine(tok, slot) { tok = String(tok || ''); const atk = !!ATK_SLOT[slot];
    if (isMatTok(tok)) { const p = tok.split(':'); let k = p[2]; if (atk && /^el_/.test(k)) k = 'dmg_' + k.slice(3); return [k, +p[3]]; }
    if (isWxTok(tok)) return atk ? ['dmg', WXG_V.dmg] : ['resA', WXG_V.res];
    const el = tokEl(tok), lv = Math.min(5, tokLv(tok));
    if (FIXG[el]) return fixFits(el, slot) ? [FIXG[el][1], FIXG[el][3][lv - 1]] : null;
    if (!WX[el]) return null; return atk ? ['dmg_' + el, GEM_V.dmg[lv - 1]] : ['res_' + el, GEM_V.res[lv - 1]]; }
  const tokItem = tok => isMatTok(tok) ? tok.split(':')[1] : isWxTok(tok) ? WXG : CR.gemId(tokEl(tok), tokLv(tok));
  const tokName = tok => (ITEM_DB[tokItem(tok)] || {}).name || '?';
  // 没五行的招（作者 11-29：「纳月·吞噬没有属性」）。太阳是星旋借的力，也不入五行。b.curSk 是这一手的招（index.html 出招那一层记的）
  const NOWX_SK = { tunshi: '纳月 · 吞噬', sun: '太阳（星旋借力）' };
  // 这一下是哪一行的：null = 没五行（吃不到「X系伤害」「五行伤害」）
  function moveWx(b, att, opts) { if (!b || !att || (opts && opts.noWx) || (b.cfg && (b.cfg.sunKill || b.cfg.noWx)) || NOWX_SK[b.curSk]) return null; return WX5.unitWx(att) || null; }
  // 谁穿着这一件：'hero' / 队友 / null（在行囊里）
  function wearerOf(id) { const it = ITEM_DB[id]; if (!it || !it.slot || !H()) return null; if ((H().equip || {})[it.slot] === id) return 'hero';
    const ws = new Set([...(S.party || []), ...Object.keys(S.allyEq || {})]); for (const w of ws) { try { if ((G5.eqOf(w) || {})[it.slot] === id) return w; } catch (e) {} } return null; }
  const wxOfWho = w => !w ? null : w === 'hero' ? WX5.heroWx() : (WX5.ROOT[w] || null);
  // 详情框、剑炉页上用：这一窍现在的样子。hint：攻击位的「X系伤害」跟穿戴者对不上时那句灰字（不拦，只提醒）
  function tokInfo(tok, id) { const it = ITEM_DB[id] || {}, l = tokLine(tok, it.slot), m = l && /^dmg_(\w+)$/.exec(l[0]), need = m ? m[1] : null;
    let hint = ''; if (need) { const w = wearerOf(id), cur = wxOfWho(w);
      if (w && cur && cur !== need) { let xh = false; try { xh = w === 'hero' && WX5.isXH(H().equip.weapon) && !!WX5.XH().own[need]; } catch (e) {}
        hint = xh ? '换到' + elN(need) + '纹才吃得到' : (w === 'hero' ? '剑属' : '本命为') + elN(cur) + '，吃不到'; } }
    const el = isWxTok(tok) ? 'wx' : isFixTok(tok) ? 'fix_' + tokEl(tok) : isMatTok(tok) ? (((/^(?:el|res|dmg)_(\w+)$/.exec(l ? l[0] : '') || [])[1]) || (MAT[tokItem(tok)] || {}).wx || null) : tokEl(tok);
    return { el, need, hint, off: !!hint, name: tokName(tok), eff: l ? CR.subText(l[0], l[1]) : '', short: l ? CR.subText(l[0], l[1], true) : '', col: FIXG[tokEl(tok)] && !isMatTok(tok) ? FIXG[tokEl(tok)][4] : null }; }
  // 物品：五行灵珠一颗；固定值宝石三样各五级（一级在王铁匠店里买，两颗合一颗往上走，规矩同灵珠）
  ITEM_DB[WXG] = ITEM_DB[WXG] || { name: '五行灵珠', price: 0, sell: 4000, gem: 'wx', glv: 6, rare: 1, r491: 1,
    desc: '金、木、水、火、土五颗五级灵珠在剑炉里并成的一颗，五色流转。镶进孔里：兵器、护腕、饰品上「五行伤害 +' + WXG_V.dmg + '%」——带五行的招都吃得到，不挑本命；衣甲、鞋履上「受到所有五行伤害 -' + WXG_V.res + '%」。' };
  const CN5 = '一二三四五', FIX_FROM = ['王铁匠的铺子里有卖一级的', '万妖塔一、二层的妖物偶尔掉，塔里的宝箱也开得出', '万妖塔三、四层的妖物、宝箱偶尔有，那两层的首领必掉', '只有万妖塔五、六层的首领身上有'];
  const UPT = [null, { fee: 1000, mat: 'rare', n: 1 }, { fee: 2000, mat: 'tower', n: 1 }, { fee: 5000, mat: 'tower', n: 2 }];   // 升阶：三颗五级 + 料 + 灵石 → 高一阶的一级（UPT[目标阶]）
  for (const el of FIX_ORDER) for (let lv = 1; lv <= 5; lv++) { const id = CR.gemId(el, lv), q = FIXG[el], t = q[5], kn = FIX_KIND[q[6]][0]; const it = ITEM_DB[id] || (ITEM_DB[id] = {});
    Object.assign(it, { name: q[0] + '（' + CN5[lv - 1] + '级）', price: t === 0 && lv === 1 ? 360 : 0, sell: Math.round(120 * (1 << (lv - 1)) * [1, 2.5, 6, 15][t]), gem: el, glv: lv, gtier: t, r491: 1, rare: t >= 2 ? 1 : it.rare,
      desc: kn + ' · 第' + CN5[t] + '阶。镶进' + (q[2] === 'atk' ? '兵器、护腕、饰品' : '衣甲、鞋履') + '的孔里：「' + CR.subText(q[1], q[3][lv - 1]) + '」，直接加在人身上，什么招都吃得到，不带五行。'
        + (lv < 5 ? '两颗一样的能合成高一级的' + (lv >= 2 ? '（还要一样珍稀料' + (lv === 4 ? '，五级要万妖塔里的料' : '') + '）' : '') + '。' : t < 3 ? '已是这一阶最高一级；三颗能在剑炉里升成一颗「' + FIXG[fixKey(q[6], t + 1)][0] + '（一级）」。' : '已是最高一级。')
        + FIX_FROM[t] + '。' }); }
  // 一阶一级的固定值宝石：放进卖剥灵砂、淬灵砂的那几家店（王铁匠）
  try { for (const m of Object.keys(TMAPS)) for (const n of (TMAPS[m].npcs || [])) if (Array.isArray(n.shop) && n.shop.includes('q_sha')) for (const el of Object.keys(FIX_KIND).reverse()) { const id = CR.gemId(el, 1); if (!n.shop.includes(id)) n.shop.splice(n.shop.indexOf('q_sha') + 1, 0, id); } } catch (e) {}
  // 老规矩里灵珠加主属性的那一层（r394 的 gemWrap）：把它认的主属性改成一个不存在的名字，它就只加 0
  for (const el of ORDER) if (CR.GEM[el]) CR.GEM[el][1] = '_gf467';
  for (const el of ORDER) for (let lv = 1; lv <= 5; lv++) { const it = ITEM_DB[CR.gemId(el, lv)]; if (!it) continue;
    it.desc = (lv > 1 ? '两颗' + (lv > 2 ? '低一级的' : '') + elN(el) + '灵珠合成的' + '一二三四五'[lv - 1] + '级灵珠。' : '五枚' + elN(el) + '精炼成的一颗珠子。') + '镶进装备的孔里：兵器、护腕、饰品上是「' + elN(el) + '系伤害 +' + GEM_V.dmg[lv - 1] + '%」——只有' + elN(el) + '行的招吃得到（本命属' + elN(el) + '的人；叶孤星看手里剑的五行；纳月·吞噬这种没五行的招吃不到）；衣甲、鞋履上是「受到' + elN(el) + '系伤害 -' + GEM_V.res[lv - 1] + '%」。'
      + (lv < 5 ? '两颗一样的能合成高一级的' + (lv >= 2 ? '（还要一样珍稀料' + (lv === 4 ? '，五级要万妖塔里的料' : '') + '）' : '') + '。' : '已是最高一级。'); }
  const RARE = () => Object.keys(MAT).filter(id => MAT[id].g >= 3 && ITEM_DB[id]);
  const TOWER_MATS = ['m_qnhantie'];   // 万妖塔里才有的料（r427）：合五级灵珠要它
  const have = id => ((H().bag || {})[id] || 0);
  // 要用一样珍稀料时挑哪一样：tower=true 只认万妖塔的料；先挑没带副属性的、身上最多的那种
  function rareFor(tower) { const ids = (tower ? TOWER_MATS : RARE()).filter(id => ITEM_DB[id] && have(id) > 0); if (!ids.length) return null;
    ids.sort((a, b) => (have(b) - CR.linesOf(b).length) - (have(a) - CR.linesOf(a).length) || have(b) - have(a)); return ids[0]; }
  // 退一颗珠子 / 一样料回行囊。料要连它那一条副属性一起退（addItem 会给新到手的料另摇一条，摇完换回原来那条）
  function giveTok(tok) { if (!tok) return; if (!isMatTok(tok)) { const g = tokItem(tok); if (ITEM_DB[g]) addItem(g, 1); return; }
    const p = tok.split(':'), id = p[1], ln = p[2] + ':' + p[3], q = (H().mq = H().mq || {}), n0 = (q[id] || []).length; addItem(id, 1); const a = q[id] || (q[id] = []); a.length = Math.min(a.length, n0); a.push(ln); }
  function takeTok(tok) { if (!isMatTok(tok)) { const g = tokItem(tok); if (have(g) <= 0) return false; CR.take(g, 1); return true; }
    const p = tok.split(':'), id = p[1], ln = p[2] + ':' + p[3]; if (!CR.stacks(id).some(s => s.ln === ln)) return false; CR.takeUnit(id, ln); return true; }

  // =====================================================================================================
  // 副属性读数：r389 的战斗钩子看 it.fx5（这件身上每条副属性 + 窍里的珠 / 料 + +5 那一条 + 灵韵）
  // =====================================================================================================
  const PLUS5 = slot => ATK_SLOT[slot] ? ['crit', 3] : ['guard', 3];
  function fxCalc(id) { const it = ITEM_DB[id]; if (!it || !it.slot) return {}; const fx = {}, add = (k, v) => { fx[k] = (fx[k] || 0) + (PCT(k) ? v / 100 : v); };
    for (const ln of linesOf(id)) { const [k, v] = CR.parse(ln); if (!STATK[k]) add(k, v); }   // 加在人物属性上的那几条（攻击 / 气血 / 防御 / 身法 %、五样固定数）走第十四节的「副属性加成」，不进战斗钩子
    for (const g of gemsOf(id)) if (g) { const l = tokLine(g, it.slot); if (l && CR.SUB[l[0]] && !STATK[l[0]]) add(l[0], l[1]); }
    if (refLv(id) >= 5) { const [k, v] = PLUS5(it.slot); add(k, v); }
    const r = recOf(id); if (r && r.ly && LYI[r.ly]) { fx['ly_' + r.ly] = 1; if (r.ly === 'fuyuan') fx.xb = (fx.xb || 0) + .15; }
    return fx; }
  const tierOfId = id => { const it = ITEM_DB[id] || {}; return Math.max(1, G6.tierOf(id) || ((it.lvReq || 0) >= 11 ? 2 : 1)); };
  const subsLong = id => { const t = tierOfId(id); return linesOf(id).map(l => CR.lineText(l) + (isTop(l, t) ? '（极品）' : '')); };
  function sockText(id, short) { return gemsOf(id).map(g => { if (!g) return '空'; const q = tokInfo(g, id); return short ? q.short + (q.off ? '(吃不到)' : '') : q.name + '（' + q.eff + (q.hint ? '，' + q.hint : '') + '）'; }).join(short ? ' ' : '、'); }
  function descOf(id, lore) { if (window.GEAR_TIP && GEAR_TIP.briefOn) return GEAR_TIP.brief(id);   // 11-28 夜（r477）：只有一两行的地方（行囊下面那一条）只写一句简介，详情看弹出的详情框
    const it = ITEM_DB[id], r = recOf(id), ls = subsLong(id), k = socksOf(id), out = [];
    out.push('【' + gradeWord(id) + (XIAN[id] ? ' · 仙器' : '') + '】');
    out.push(ls.length ? '副属性：' + ls.join('，') + '。' : '没有副属性。');
    if (k) out.push('孔 ' + k + '：' + sockText(id) + '。');
    if (refLv(id) >= 5) { const [pk, pv] = PLUS5(it.slot); out.push('强化 +5：' + CR.subText(pk, pv) + '。'); }
    if (r && r.ly && LYI[r.ly]) out.push('灵韵「' + LYI[r.ly].n + '」：' + LYI[r.ly].d + '。');
    if (r && r.leg) { const t = KEYS.filter(k => r.leg[k]).map(k => K.STAT_NAME[k] + ' +' + r.leg[k]).join('、'); if (t) out.push('旧珠余韵：' + t + '（老存档里镶过的灵珠、高出十成的成色，力道化进了这件装备，已算在上面的数里）。'); }
    return out.join('') + String(lore || ''); }
  // 给一件装备套上读数：fx5（战斗用）、subs（几处界面列副属性用）、desc（说明里写清副属性、灵窍、灵韵）
  function decorate(id, loreFn) { const it = ITEM_DB[id]; if (!it || it._gf467) return; it._gf467 = 1;
    const d0 = Object.getOwnPropertyDescriptor(it, 'desc'); let lore = d0 ? (d0.get ? d0.get.call(it) : d0.value) : '';
    Object.defineProperty(it, 'desc', { configurable: true, enumerable: true, get: () => descOf(id, loreFn ? loreFn() : lore), set(v) { if (!loreFn) lore = v; } });
    Object.defineProperty(it, 'fx5', { configurable: true, enumerable: true, get: () => fxCalc(id), set() {} });
    Object.defineProperty(it, 'subs', { configurable: true, enumerable: true, get: () => subsLong(id), set() {} });
    Object.defineProperty(it, 'lore467', { configurable: true, enumerable: false, get: () => String(loreFn ? loreFn() : lore || '') }); }   // 只有物品描述那一句（r477 详情框「说明」区用）
  // 「旧珠余韵」（11-28 晚）：老存档里镶过灵珠的装备，换算时把那几颗珠子原来加的主属性记在这件装备身上（rec.leg），读数一直带着——
  //   老玩家读档不会觉得变弱；珠子还留在窍里、照新规矩加副属性。只给换算那一下有珠的装备，新打的、新买的都没有。
  const legOf = (id, k) => { const r = H() && ((H().fg || {})[id] || (XIAN[id] ? (H().gu || {})[id] : null)); return (r && r.leg && r.leg[k]) || 0; };
  function legWrap(id) { const it = ITEM_DB[id]; if (!it || it._gfLeg) return; it._gfLeg = 1;
    for (const k of KEYS) { const d = Object.getOwnPropertyDescriptor(it, k); let getB, setB; if (d && d.get) { getB = () => d.get.call(it); setB = v => { if (d.set) d.set.call(it, v); }; } else { let v = d ? d.value : undefined; getB = () => v; setB = x => { v = x; }; }
      Object.defineProperty(it, k, { configurable: true, enumerable: !!d || !!legOf(id, k), get() { const b = getB(), l = legOf(id, k); return l ? (b || 0) + l : b; }, set(v) { setB(v); } }); } }
  // r400 每登记一件炉子里的装备都来这里一回（r400_craft.js 的 reg 末尾）：名字去掉「（上品）」，不挂成色小牌，说明换成新的
  window.FG_REG = (xid, it, e) => { if (!it || !e) return; it.name = baseName(e.b); it.grade = 1; it.mult = 1; decorate(xid, () => String((ITEM_DB[e.b] || {}).desc || '')); if (e.leg) legWrap(xid);
    const B = ITEM_DB[e.b] || {}; it.sell = Math.max(1, Math.round((B.sell || 60) * (1 + .12 * Math.max(0, gradeOf(xid))))); };
  for (const xid of Object.keys((H() && H().fg) || {})) { try { CR.reg(xid, true); } catch (e) {} }

  // 新登记一件独一份的装备（主属性就是原型的数：m 固定 1）
  function newInst(base, s, k, ly) { const h = H(); h.fgn = (h.fgn || 0) + 1; const xid = base + '~' + h.fgn;
    FG()[xid] = { b: base, m: 1, s: (s || []).map(l => Array.isArray(l) ? l[0] + ':' + l[1] : l), k: k || 0, ly: ly || null, v: 467 }; CR.reg(xid, true); return xid; }
  // 七、强化按件记：店里买的那种普通装备（同一个名字牌好几件）要强化、合成时，先分出「这一件」单独记。who：'hero' / 队友 / null（行囊里）
  function split(id, who) { if (isInst(id) || XIAN[id]) return id; const it = ITEM_DB[id], h = H(); if (!it || !it.slot) return id;
    const eqA = who && who !== 'hero' && S.allyEq && S.allyEq[who];
    if (who === 'hero' ? h.equip[it.slot] !== id : eqA ? eqA[it.slot] !== id : (h.bag[id] || 0) <= 0) return id;
    const xid = newInst(id, [], 0, null);
    if (who === 'hero') h.equip[it.slot] = xid; else if (eqA) eqA[it.slot] = xid;   // 换的是同一件东西的名字牌，主属性一点不变，不用补差额
    else { h.bag[id]--; if (h.bag[id] <= 0) delete h.bag[id]; h.bag[xid] = 1; }
    return xid; }

  // =====================================================================================================
  // 八、仙器：星痕剑把佩剑 +12 并进剑身；流云仙衣跟着等级长
  // =====================================================================================================
  const OLDRAW = {};   // 改数以前的底数（老存档补差额用）
  function setRaw(id, st) { const it = ITEM_DB[id]; if (!it) return; OLDRAW[id] = OLDRAW[id] || (() => { const o = {}; for (const k of KEYS) o[k] = it[k] || 0; return o; })();
    for (const k of KEYS) { const v = st[k] || 0, d = Object.getOwnPropertyDescriptor(it, k); if (d && (d.get || d.set)) it[k] = v; else if (v) it[k] = v; else delete it[k]; }
    try { if (window.REFINE_WRAP) REFINE_WRAP(); } catch (e) {} }
  window.XH_FOLD = 1;   // index.html 里叶孤星战斗 / 属性面板的「佩剑 +12」看这个，不再另加（并进剑身了）
  if (ITEM_DB.w_xinghen) { setRaw('w_xinghen', { atk: 40 }); ITEM_DB.w_xinghen.desc = '叶孤星专属 · 专为九曜剑典打造的仙器。九曜剑典剑招威力 +30%，杀招每战多 1 次。原来的「佩剑 +12」已经并进剑身（攻击 40），强化也吃得到；剑上开着两个孔'; }
  if (ITEM_DB.w_xinghen2) { setRaw('w_xinghen2', { atk: 48 }); ITEM_DB.w_xinghen2.desc = '叶孤星专属 · 星痕剑升为中品玄器。九曜剑典剑招威力 +30%，杀招每战多 1 次。「佩剑 +12」已并进剑身（攻击 48）；两个孔'; }
  // 九、前期过强的剧情装：拉回本档（名字不改）。竹影法衣、青竹劲装 → 练气档衣服；照胆镜 → 凝丹档饰品；妖王战袍 → 凝丹档衣服
  const STORY = { a_qz_jinzhuang: { def: 11, maxhp: 70, spd: 1 }, a_qz_zhuying: { def: 14, maxhp: 95, maxmp: 25 }, acc_zhaodan: { atk: 7, spd: 2 }, a_yaowang: { def: 20, maxhp: 145, atk: 3 } };
  for (const id in STORY) setRaw(id, STORY[id]);
  // 流云仙衣：等于这一档最好的衣服强化满那么强、再多一点（affix_plan 第三节 6 的表），中间的等级按直线插
  // 11-28 晚（主会话定）：11～13 级放慢一点（原来 11 级就一下跳到 防 39 / 血 275，万妖塔一层 12 级只穿剧情装太稳），14 级起照旧
  const LYP = [[9, 25, 160], [10, 26, 170], [11, 30, 205], [12, 34, 240], [13, 38, 270], [14, 42, 299], [20, 48, 347], [21, 55, 390], [30, 64, 462], [40, 85, 622]];
  function lyTarget(lv) { if (lv <= LYP[0][0]) return { def: LYP[0][1], maxhp: LYP[0][2] };
    for (let i = 1; i < LYP.length; i++) if (lv <= LYP[i][0]) { const [a, d0, h0] = LYP[i - 1], [b, d1, h1] = LYP[i], t = (lv - a) / (b - a); return { def: Math.round(d0 + (d1 - d0) * t), maxhp: Math.round(h0 + (h1 - h0) * t) }; }
    const L = LYP[LYP.length - 1]; return { def: L[1], maxhp: L[2] }; }
  // 读数看「已经算到人身上的那一份」（flags.gf_lyv），升了级由下面的钟点去把差额补到人身上——这样穿上、脱下用的永远是同一个数
  const lyCur = () => { try { return F().gf_lyv || { def: 22, maxhp: 160 }; } catch (e) { return { def: 22, maxhp: 160 }; } };
  if (ITEM_DB.a_liuyun) { const L = ITEM_DB.a_liuyun; for (const k of ['def', 'maxhp']) Object.defineProperty(L, k, { configurable: true, enumerable: true, get: () => lyCur()[k] + legOf('a_liuyun', k), set() {} });
    L.desc = '爹给的「极品灵器」——其实是一件极品仙器，可随意幻化模样。不用强化：防御、气血跟着叶孤星的修为自己长，永远是同一档最好的衣服。开着两个孔'; L.heroOnly = true; }
  setInterval(() => { try { const h = H(); if (!h || !ITEM_DB.a_liuyun || typeof h.lv !== 'number') return; const t = lyTarget(h.lv), c = lyCur(); if (t.def === c.def && t.maxhp === c.maxhp) return;
      if (h.equip && h.equip.armor === 'a_liuyun') { h.def += t.def - c.def; h.maxhp += t.maxhp - c.maxhp; h.hp = Math.max(1, Math.min(h.hp, h.maxhp)); } F().gf_lyv = t; } catch (e) {} }, 500);
  for (const id in XIAN) if (ITEM_DB[id]) decorate(id);

  // =====================================================================================================
  // 十、老存档换算（每份存档一回：flags.gf467）
  // =====================================================================================================
  // 老规矩：强化每级 +15%（至少 +1）——没变；灵珠加主属性（金攻、木血、水灵、火速、土防，同五行多五成）——改成加副属性；
  //   炉子里打的有「成色」0.80～1.25——改成固定 1（主属性就是格子表的数）；强化、镶珠按「这一种装备」记——改成按件记。
  // 做法照 r406 fixSave：先按老规矩把叶孤星身上每件算一遍，换算完再读一遍新的，差额补到他身上。队友的属性是现算的，不用补。
  const OLD_GEM = { jin: 'atk', mu: 'maxhp', shui: 'maxmp', huo: 'spd', tu: 'def' };
  function oldSockN(id) { const it = ITEM_DB[id]; if (!it || !it.slot || /^w_xinghen/.test(id)) return 0; const t6 = G6.tierOf(id); if (t6) return t6 >= 2 ? 2 : 1; const st = G5.setOfItem(id); return (st && st.tier >= 2) || (it.lvReq || 0) >= 10 ? 2 : 1; }
  function oldGemMain(id, k) { let t = 0; for (const g of (((H().gems || {})[id]) || []).slice(0, oldSockN(id))) { if (!g || isMatTok(g)) continue; const el = tokEl(g), lv = Math.min(5, tokLv(g)); if (OLD_GEM[el] !== k || !CR.GEM_V[el]) continue; const v = CR.GEM_V[el][lv - 1]; t += WX5.GEAR[id] === el ? Math.round(v * 1.5) : v; } return t; }
  // 这件装备上老规矩的灵珠一共加了多少主属性（换算成「旧珠余韵」用）；一样都没有就是 null
  function legCalc(id) { const o = {}; let any = false; for (const k of KEYS) { const v = oldGemMain(id, k); if (v) { o[k] = v; any = true; } } return any ? o : null; }
  function rawBase(base, k) { if (OLDRAW[base]) return OLDRAW[base][k] || 0; const h = H(), Rf = (h.refine = h.refine || {}), r0 = Rf[base]; delete Rf[base]; try { return ITEM_DB[base][k] || 0; } finally { if (r0) Rf[base] = r0; } }
  function oldEff(id) { const h = H(), e = h.fg && h.fg[id], base = e ? e.b : id, out = {};
    // 流云仙衣：老规矩下也能强化（强化那层套在 防 22 / 血 160 上）；新规矩它不强化了，读数里没有那一层——换算时把那一层从人身上扣回
    for (const k of KEYS) { if (base === 'a_liuyun') { const l = ((h.refine || {})[id]) || 0, r0 = { def: 22, maxhp: 160 }[k] || 0; out[k] = (ITEM_DB[id][k] || 0) + (l && r0 ? Math.max(l, Math.round(r0 * .15 * l)) : 0) + oldGemMain(id, k); continue; }
      const rb = rawBase(base, k), raw = e ? (rb > 0 ? Math.max(1, Math.round(rb * (+e.m || 1))) : rb) : rb, l = ((h.refine || {})[id]) || 0;
      out[k] = (raw > 0 && l ? raw + Math.max(l, Math.round(raw * .15 * l)) : raw) + oldGemMain(id, k); }
    return out; }
  function convertSave() { const h = H(), f = F(); if (!h || !h.equip || !h.bag || f.gf467) return;
    if (!f.gp406) return;   // r406 先补它那一回
    if (/^w_xinghen/.test(h.equip.weapon || '') && !f.r134_xh) return;   // r134 给很老的存档补星痕剑攻击：等它先补
    for (const sl of SLOTS) { const id = h.equip[sl]; if (id && !ITEM_DB[id]) return; }
    f.gf467 = 1; const worn = {};
    for (const sl of SLOTS) { const id = h.equip[sl]; if (id) worn[sl] = oldEff(id); }
    // 1. 炉子里打过的：成色归一，窍按老规矩的孔数给，副属性照留（最多五条）
    for (const xid of Object.keys(h.fg || {})) { const e = h.fg[xid]; if (!e || e.v === 467) continue; let lg = legCalc(xid);
      // 成色高过十成的（老规矩 1.01～1.25）：多出来的那截主属性（连强化放大的那部分）也算进旧珠余韵，读档不掉；成色低的不扣（新规矩下反而涨回十成）
      if ((+e.m || 1) > 1) { const l = ((h.refine || {})[xid]) || 0, rf = v => v > 0 && l ? Math.max(l, Math.round(v * .15 * l)) : 0;
        for (const k of KEYS) { const rb = rawBase(e.b, k); if (rb <= 0) continue; const om = Math.max(1, Math.round(rb * e.m)), d = (om + rf(om)) - (rb + rf(rb)); if (d > 0) { lg = lg || {}; lg[k] = (lg[k] || 0) + d; } } }
      if (lg) e.leg = lg; e.m = 1; e.k = oldSockN(xid); e.s = (e.s || []).slice(0, 5); e.ly = null; e.v = 467; try { CR.reg(xid, true); } catch (er) {} }
    // 2. 店里那样的普通装备强化过、镶过珠：分出一件单独记（先给穿在叶孤星身上的，再给队友身上的，再给行囊里的）；同一种的别的几件回到 +0
    const Rf = (h.refine = h.refine || {}), Gm = (h.gems = h.gems || {});
    const ids = new Set([...Object.keys(Rf).filter(id => Rf[id] > 0), ...Object.keys(Gm).filter(id => (Gm[id] || []).some(Boolean))]);
    for (const id of ids) { if (isInst(id) || XIAN[id] || !ITEM_DB[id] || !ITEM_DB[id].slot) continue; const sl = ITEM_DB[id].slot;
      let who = null; if (h.equip[sl] === id) who = 'hero'; else for (const w of S.party || []) { const q = S.allyEq && S.allyEq[w]; if (q && q[sl] === id) { who = w; break; } }
      const lv = Rf[id] || 0, gs = (Gm[id] || []).slice(0, oldSockN(id)), k = gs.some(Boolean) ? oldSockN(id) : 0, lg = legCalc(id); delete Rf[id]; delete Gm[id];
      if (!who && !(h.bag[id] > 0)) continue; const xid = split(id, who); if (xid === id) continue;
      if (lg) h.fg[xid].leg = lg; h.fg[xid].k = k; if (lv) Rf[xid] = lv; if (k) Gm[xid] = gs; try { CR.reg(xid, true); } catch (er) {} }
    if (Rf.a_liuyun) delete Rf.a_liuyun;   // 流云仙衣不再强化
    { const lg = legCalc('a_liuyun'); if (lg) GU().a_liuyun = Object.assign(recOf('a_liuyun'), { leg: lg }); }   // 流云仙衣上原来镶的珠：也化成旧珠余韵
    // 窍比珠子少的（老存档里孔外头还记着珠子的，界面上看不见、也不生效）：多出来的退回行囊，免得白白丢了
    for (const id of Object.keys(Gm)) { const n = socksOf(id), a = Gm[id] || []; if (!ITEM_DB[id] || a.length <= n) continue; for (let i = n; i < a.length; i++) if (a[i]) giveTok(a[i]); Gm[id] = a.slice(0, n); if (!Gm[id].some(Boolean)) delete Gm[id]; }
    // 3. 叶孤星身上的补差额
    for (const sl in worn) { const id = h.equip[sl]; if (!id || !ITEM_DB[id]) continue; for (const k of KEYS) { const d = (ITEM_DB[id][k] || 0) - worn[sl][k]; if (d) h[k] += d; } }
    h.hp = Math.max(1, Math.min(h.hp, h.maxhp)); h.mp = Math.max(0, Math.min(h.mp, h.maxmp)); }
  setInterval(() => { try { convertSave(); } catch (e) { console.warn('R467 save', e); } }, 600);

  // =====================================================================================================
  // 四、打造：3～5 样料开炉
  // =====================================================================================================
  // 部位：兵饰料多时 5 样 → 兵器、4 样 → 护腕、3 样 → 饰品；防具料多时 5 样 → 衣甲、更少 → 鞋履。五行、出哪一档照老规矩。
  // 料越少越差（作者 11-28 17:38）：出四字极品的机会越小、副属性留得越少、数值往下段摇、窍开得越少。主属性每件固定，不受影响。
  const FORGE = {
    W: { 4: { 1: { 0: 55, 1: 27, 3: 18 }, 2: { 0: 46, 1: 25, 2: 12, 3: 17 } }, 3: { 1: { 0: 85, 3: 15 }, 2: { 0: 85, 3: 15 } } },   // r498：三样料出顶尖件 1% → 15%（饰品原来几乎打不出金装），四样 8% → 18%   // 3、4 样时一格里几件各占几份（5 样照老规矩看相生，见 r400 cellW）
    SUB: { 3: .6, 4: .7 },          // r498：.22 / .34 → .6 / .7                                       // 每条料上的副属性留下的机会（5 样看相生：一成五 ~ 六成五，r400 ROLL）
    VAL: n => n >= 5 ? null : n === 4 ? [.75, 1] : [.6, .85],      // （老规矩，11-28 夜起不用了）
    VR: (n, Hh) => n >= 5 ? [Math.min(.6, .3 + .06 * Hh), 1] : n === 4 ? [.15, .85] : [0, .6],   // 新方案：数值落在这一档「低～高」的哪一段（0 = 低，1 = 高）
    SOCK: { 3: .25, 4: .3, 5: .3 }, SOCK_H: .05,   // r498：.1 / .18 / .25 → .25 / .3 / .3                  // 三个窍各自开不开的机会；5 样时每处相生再 +5%
  };
  const U = s => !s ? null : typeof s === 'string' ? { id: s, ln: null } : s;
  const ORIG_AN = CR.analyze, ORIG_CRAFT = CR.craft;
  function cellW2(ids, t, n, Hh, q) { if (n >= 5) return CR.cellW(ids, t, Hh, q); const base = FORGE.W[n][t] || FORGE.W[n][1], w = {};
    for (const id of ids) { const r = G6.rankOf(id); if (r == null || G6.NO_FORGE[id]) continue; const v = base[r] || 0; if (v) w[id] = (w[id] || 0) + v; } return Object.entries(w); }
  function analyze(slots) { const us = slots.map(U), fl = us.filter(Boolean), n = fl.length, o = ORIG_AN(slots);
    if (o.why === 'notmat') return o; if (n < 3) return Object.assign(o, { ok: false, why: 'need3' });
    if (n === 5 && o.ok && o.kind !== 'mix') { if (o.kind === 'fixed') o.pSock = FORGE.SOCK[5]; return o; }   // 秘籍、五样一模一样：照老路
    const ids = fl.map(u => u.id), cl = ids.filter(id => MAT[id].c); if (!cl.length) return Object.assign(o, { ok: false, why: 'noclass' });
    const nW = cl.filter(id => MAT[id].c === 'W').length, nA = cl.length - nW, cls = nW > nA ? 'W' : nA > nW ? 'A' : MAT[cl[0]].c;
    const slot = cls === 'W' ? (n >= 5 ? 'weapon' : n === 4 ? 'wrist' : 'acc') : (n >= 5 ? 'armor' : 'shoe');
    const el = o.el || 'jin', avg = cl.reduce((a, id) => a + MAT[id].g, 0) / cl.length, P = CR.POOL[slot], Hh = o.H || 0;
    let p2 = cl.filter(id => MAT[id].g >= 2).length / cl.length; if (!P[2][el].length) p2 = 0; else if (!P[1][el].length) p2 = 1;
    const m = {}; for (const t of [1, 2]) { const pt = t === 2 ? p2 : 1 - p2; if (pt <= 0) continue; for (const [id, w] of cellW2(P[t][el], t, n, Hh, Math.max(.5, Math.min(2, 1 + .5 * (avg - t))))) m[id] = (m[id] || 0) + w * pt; }
    if (!Object.keys(m).length) return Object.assign(o, { ok: false, why: 'noclass' });
    const FEE = CR.FEE; return Object.assign(o, { ok: true, why: null, kind: 'mix', cls, slot, tier: p2 >= .5 ? 2 : 1, p2, el, cands: Object.entries(m), fee: Math.round((FEE[1] + (FEE[2] - FEE[1]) * p2) / 10) * 10,
      pSub: n >= 5 ? CR.ROLL(Hh)[2] : FORGE.SUB[n], vf: FORGE.VAL(n) || [.9, 1 + .05 * Math.max(0, Math.min(5, Hh))], pSock: Math.min(.6, FORGE.SOCK[n] + (n >= 5 ? FORGE.SOCK_H * Math.max(0, Hh) : 0)),
      accP: slot === 'acc' && n >= 5 ? CR.ACC_P(Hh) : 0, lined: new Set(fl.filter(u => CR.allow(slot, u.ln)).map(u => CR.parse(u.ln)[0])).size, lost: new Set(fl.filter(u => u.ln && !CR.allow(slot, u.ln)).map(u => CR.parse(u.ln)[0])).size }); }
  function craft(slots) { const us = slots.map(U).filter(Boolean), a = analyze(slots); if (!a.ok) return { err: a.why, a };
    if (a.kind === 'recipe' || (a.kind === 'fixed' && a.gem)) return ORIG_CRAFT(slots);   // 秘籍、五枚精炼灵珠：照老路
    const need = {}; for (const u of us) { const k = u.id + '|' + (u.ln || ''); need[k] = (need[k] || 0) + 1; }
    for (const k in need) { const i = k.indexOf('|'), id = k.slice(0, i), ln = k.slice(i + 1), st = CR.stacks(id).find(s => (s.ln || '') === ln); if (!st || st.n < need[k]) return { err: 'lack', a }; }
    if ((H().gold || 0) < a.fee) return { err: 'gold', a };
    for (const u of us) CR.takeUnit(u.id, u.ln); H().gold -= a.fee;
    const base = CR.roll(a), it = ITEM_DB[base]; let lines = [];
    // 11-28 夜（新副属性方案）：料上带的副属性只管「能出几条」和「先出哪一条」；出哪几条看这件装备的路数（第十四节），数值照这一档的表摇。
    //   料越少，数值越往下段、极品越少；五样相生越多越好
    const t = tierOfId(base), nM = us.length, Hh = Math.max(0, a.H || 0), qTop = nM >= 5 ? 1 + .1 * Hh : nM === 4 ? 1 : .7, vr = FORGE.VR(nM, Hh);
    let cnt = 0; const pref = [];
    if (a.kind === 'fixed') { if (a.keep) { cnt = 1; pref.push(CR.parse(a.keep)[0]); } }
    else { for (const u of us.slice().sort((x, y) => lnScore(y.ln || 'x:0') - lnScore(x.ln || 'x:0'))) { if (!u.ln || rnd() >= a.pSub) continue; cnt++; pref.push(CR.parse(u.ln)[0]); }
      if (it.slot === 'acc' && a.accP && rnd() < a.accP) cnt++; }
    lines = rollLines(base, Math.min(3, cnt), pref, t, qTop, vr);   // 打造最多三条（紫装）
    let k = 0; const pS = a.kind === 'fixed' ? FORGE.SOCK[5] : a.pSock; for (let i = 0; i < 3; i++) if (rnd() < pS) k++;
    const id = lines.length || k ? newInst(base, lines, k, null) : base;
    addItem(id, 1); const f = F(); f.forged = (f.forged || 0) + 1;
    return { id, base, lines, k, rank: G6.rankOf(base), tier: G6.tierOf(base), a, grade: gradeOf(id) }; }
  CR.analyze = analyze; CR.craft = craft;

  // =====================================================================================================
  // 五、合成：主装备 + 1～3 件同部位的副装备
  // =====================================================================================================
  // 规矩（作者 11-28 定稿 + 17:34 修正）：
  //   · 合完还是主装备那件：名字、主属性、强化都不变；副装备被吃掉，它们窍里的珠子 / 料退回行囊。
  //   · 主装备身上到顶的副属性（TOP 表）一定留下；其余的和副装备的副属性一起摇：同一条在几件上都有，留下的机会叠加、数值取最高；最多五条。
  //   · 灵窍看几件合计：每个窍各摇一次留不留，最多三窍（合计 8 窍以上大多能合出三窍）。
  //   · 会失败：副装备越差、越少，越容易失败；失败时副装备照样没了，主装备可能丢一条副属性、丢一个窍（越合越差）。
  //   · 护灵符：主装备原有的副属性一条不丢（失败时也不丢）。回炉：花一样珍稀料，把这一回重摇一次（只能一次）。
  //   · 合出五属三窍（红）那一下，小几率多一条灵韵 → 金装。
  const FUSE = {
    // 下面三个数是 11-28 跑了几千回模拟定的（报告里有表）：拿五样相生打出来的装备当副装备，每回随手放三件，中位十四回出红装；专挑绿装以上的，七回左右
    KEEP_MAIN: .75,   // 主装备身上没到顶的那几条，每条留下的机会
    KEEP_SUB: .5,     // r498：.25 → .5
    KEEP_SUB_TOP: .65,   // r498：副装备上「最大」的那条单独给高一点；贴护灵符时必进
    DUP: 2,           // r498（作者 11-29 07:07）：同一件上同一条最多两条（比如两条攻击）    // 副装备身上的每一条，留下的机会（同一条几件都有就叠加：两件都有 ≈ 四成四，三件都有 ≈ 五成八）
    SOCK_KEEP: .5,    // 几件合计的窍，每个留下的机会（最多三窍）：合计 8 窍时八成五能合出三窍，合计 6 窍六成五，主装备三窍配一件没窍的只有一成多
    LY_P: .12,        // 合出红装那一下，多一条灵韵的机会
    MAXL: 5,
    // 副装备的「好坏合计」Q（每件 = (副属性条数 + 窍数) / 6，紫装满三属三窍算 1）→ 失败几率。一件白装当副装备：四成五失败；三件满紫：半成
    FAIL: [[0, .45], [.5, .35], [1, .26], [1.5, .18], [2, .12], [2.5, .08], [3, .05]],
    FAIL_LOSE_LINE: .7, FAIL_LOSE_SOCK: .5,   // 失败时：七成丢一条（没护住的）副属性，五成丢一个窍
    FEE: { 1: 200, 2: 500 }, WARD: 'f_hulingfu', WARD_PRICE: 300,
    // r498 两样合成辅助道具：溯洄玉（合完撤回到合成前，副装备原样退回，能重新挑着合）、定魄香（这一炉合砸的机会减半）
    UNDO: 'f_suhuiyu', DP: 'f_dingpoxiang', DP_K: .5, DP_PRICE: 800 };
  const qOf = r => Math.min(1, (((r && r.s) || []).length + Math.min(3, (r && r.k) || 0)) / 6);
  // 表里两档之间按直线插（一件绿装比一件白装稍稳一点，不会两件差不多的装备失败几率差一大截）
  function failP(subs, dp) { if (dp) return failP0(subs) * FUSE.DP_K; return failP0(subs); }
  function failP0(subs) { const Q = subs.reduce((a, r) => a + qOf(r), 0), T = FUSE.FAIL; if (Q <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++) if (Q <= T[i][0]) { const [q0, p0] = T[i - 1], [q1, p1] = T[i]; return p0 + (p1 - p0) * (Q - q0) / (q1 - q0); } return T[T.length - 1][1]; }
  // 纯算：给主装备的记录（s, k, ly）、部位、档、副装备们的记录，摇一回。不动存档
  function fuseRoll(main, slot, tier, subs, ward, dp) { const ms = (main.s || []).filter(l => SUBK(CR.parse(l)[0])), safe = new Set(ms.filter(l => ward || isTop(l, tier)));
    const out = { fail: false, s: ms.slice(), k: Math.min(3, main.k || 0), ly: main.ly || null, lost: [], gained: [], lostK: 0, newLy: false };
    if (rnd() < failP(subs, dp)) { out.fail = true; const cand = ms.filter(l => !safe.has(l));
      if (cand.length && rnd() < FUSE.FAIL_LOSE_LINE) { const x = pick(cand), xi = ms.indexOf(x); out.s = ms.filter((l, i) => i !== xi); out.lost = [x]; }
      if (out.k > 0 && rnd() < FUSE.FAIL_LOSE_SOCK) { out.k--; out.lostK = 1; } return out; }
    const pool = {}; const put = (ln, p, force) => { const [k, v] = CR.parse(ln); if (!SUBK(k)) return; (pool[k] = pool[k] || []).push([v, p, force]); };
    for (const l of ms) put(l, FUSE.KEEP_MAIN, safe.has(l));
    for (const r of subs) for (const l of (r.s || [])) { const top = isTop(l, tier); put(l, top ? FUSE.KEEP_SUB_TOP : FUSE.KEEP_SUB, !!(ward && top)); }
    const kept = [];
    // r498：同一条可以留两条（作者 11-29 07:07）。主装备上本来就有两条的，两条各算各的；副装备带来的同名条，各自摇留不留，
    //   留下来的按数值从高到低排、最多 DUP 条；主装备上只有一条时，副装备那条要「再摇一次」才变成第二条（不然只取高的那个数，跟以前一样）
    for (const k in pool) { const e = pool[k], mainN = ms.filter(l => CR.parse(l)[0] === k).length, got = [];
      for (const x of e) if (x[2] || rnd() < x[1]) got.push(x);
      if (!got.length) continue; got.sort((a, b) => (b[2] - a[2]) || (b[0] - a[0]));
      kept.push({ ln: k + ':' + got[0][0], force: !!got[0][2] });
      const room = Math.max(1, Math.min(FUSE.DUP, mainN >= 2 ? 2 : 1 + (got.length >= 2 && rnd() < .35 ? 1 : 0)));   // 两件以上都留住了同一条：三成五的机会成双
      if (room >= 2 && got.length >= 2) kept.push({ ln: k + ':' + got[1][0], force: !!got[1][2] }); }
    kept.sort((a, b) => (b.force - a.force) || (lnScore(b.ln, tier) - lnScore(a.ln, tier)));
    out.s = kept.slice(0, FUSE.MAXL).map(x => x.ln);
    { const left = out.s.slice(); out.lost = ms.filter(l => { const k = CR.parse(l)[0], i = left.findIndex(x => CR.parse(x)[0] === k); if (i < 0) return true; left.splice(i, 1); return false; });
      const old = ms.slice(); out.gained = out.s.filter(x => { const k = CR.parse(x)[0], i = old.findIndex(l => CR.parse(l)[0] === k); if (i < 0) return true; old.splice(i, 1); return false; }); }
    const Tk = Math.min(3, main.k || 0) + subs.reduce((a, r) => a + Math.min(3, r.k || 0), 0); let k = 0; for (let i = 0; i < Tk; i++) if (rnd() < FUSE.SOCK_KEEP) k++;
    out.k = Math.min(3, k); out.lostK = Math.max(0, Math.min(3, main.k || 0) - out.k);
    if (!out.ly && out.s.length >= 5 && out.k >= 3 && rnd() < FUSE.LY_P) { out.ly = pick(LY[slot])[0]; out.newLy = true; }
    return out; }
  const snapRec = id => { const r = recOf(id) || { s: [], k: 0, ly: null }; return { s: (r.s || []).slice(), k: r.k || 0, ly: r.ly || null }; };
  // 把摇出来的结果落到主装备上；窍少了，多出来的珠子 / 料退回行囊（返回退了哪几样，回炉时要收回来）
  function applyRes(id, res) { const r = recOf(id); r.s = res.s.slice(); r.k = res.k; r.ly = res.ly; const G = (H().gems = H().gems || {}), a = (G[id] || []).slice(), back = [];
    for (let i = res.k; i < a.length; i++) if (a[i]) { back.push(a[i]); giveTok(a[i]); } G[id] = a.slice(0, res.k); if (!G[id].some(Boolean)) delete G[id]; return back; }
  // 吃掉一件副装备：独一份的连记录一起删，窍里的东西退回行囊
  function eat(id) { const h = H(); h.bag[id] = (h.bag[id] || 0) - 1; if (h.bag[id] <= 0) delete h.bag[id];
    if (isInst(id) && !(h.bag[id] > 0)) { for (const g of (((h.gems || {})[id]) || [])) if (g) giveTok(g); if (h.gems) delete h.gems[id]; delete h.fg[id]; if (h.refine) delete h.refine[id]; } }
  // 合一回。main：{ id, who }；subs：行囊里的名字牌。返回 { id（主装备现在的名字牌）, res, before, snap } 或 { err }
  function fuse(main, subs, ward, dp) { const h = H(); if (!main || !ITEM_DB[main.id] || !subs.length) return { err: 'empty' }; const slot = ITEM_DB[main.id].slot, tier = Math.max(1, G6.tierOf(main.id) || 1), fee = FUSE.FEE[Math.min(2, tier)];
    const cnt = {}; for (const s of subs) cnt[s] = (cnt[s] || 0) + 1; if (main.who == null) cnt[main.id] = (cnt[main.id] || 0) + 1;
    for (const s in cnt) if (have(s) < cnt[s]) return { err: 'lack' };
    if (subs.some(s => XIAN[s] || !ITEM_DB[s] || ITEM_DB[s].slot !== slot)) return { err: 'slot' };
    if ((h.gold || 0) < fee) return { err: 'gold', fee }; if (ward && have(FUSE.WARD) <= 0) return { err: 'ward' }; if (dp && have(FUSE.DP) <= 0) return { err: 'dp' };
    const id = split(main.id, main.who); if (!recOf(id)) return { err: 'empty' };
    h.gold -= fee; if (ward) CR.take(FUSE.WARD, 1); if (dp) CR.take(FUSE.DP, 1);
    const subRecs = subs.map(snapRec), before = snapRec(id); before.gems = ((h.gems || {})[id] || []).slice();
    const subSave = subs.map(s => ({ id: s, fg: h.fg && h.fg[s] ? JSON.parse(JSON.stringify(h.fg[s])) : null, gems: h.gems && h.gems[s] ? h.gems[s].slice() : null, refine: h.refine && h.refine[s] != null ? JSON.parse(JSON.stringify(h.refine[s])) : null }));   // r498 溯洄玉要原样退回
    for (const s of subs) eat(s);
    let res = fuseRoll(before, slot, tier, subRecs, ward, dp); try { if (window.R499_FUSE) res = R499_FUSE({ id, slot, tier, subs, before, res }) || res; } catch (e) { console.warn('R499 fuse', e); }   // r499：星痕剑教学，合成结果按脚本走
    const back = applyRes(id, res); const f = F(); f.fused = (f.fused || 0) + 1;
    return { id, res, before, snap: { id, slot, tier, before, subRecs, ward, dp, back, used: false, subs: subs.slice(), subSave, who: main.who } }; }
  // r498 溯洄玉：把刚才那一炉整个撤回——主装备回到合成前（副属性、窍、珠子、灵韵），副装备连同它们窍里的珠子原样退回行囊；炭火钱、护灵符、定魄香不退
  function undo(snap) { const h = H(); if (!snap || snap.undone) return { err: 'used' }; if (have(FUSE.UNDO) <= 0) return { err: 'undo' };
    for (const t of snap.back) if (!takeTok(t)) return { err: 'back' };
    // 副装备当初被吃掉时窍里的东西退回了行囊：现在要收回来（凑不齐就不撤）
    const need = []; for (const sv of snap.subSave) for (const g of sv.gems || []) if (g) need.push(g);
    const took = []; for (const g of need) { if (takeTok(g)) took.push(g); else { for (const x of took) giveTok(x); for (const t of snap.back) giveTok(t); return { err: 'back' }; } }
    CR.take(FUSE.UNDO, 1); snap.undone = snap.used = true;
    const r = recOf(snap.id); r.s = snap.before.s.slice(); r.k = snap.before.k; r.ly = snap.before.ly; const G = (h.gems = h.gems || {}); G[snap.id] = snap.before.gems.slice(); if (!G[snap.id].length) delete G[snap.id];
    for (const sv of snap.subSave) { h.bag[sv.id] = (h.bag[sv.id] || 0) + 1; if (sv.fg) { h.fg = h.fg || {}; h.fg[sv.id] = sv.fg; } if (sv.gems) G[sv.id] = sv.gems.slice(); if (sv.refine != null) { h.refine = h.refine || {}; h.refine[sv.id] = sv.refine; } }
    try { heroSync(); } catch (e) {} const f = F(); f.r498_undo = (f.r498_undo || 0) + 1; return { id: snap.id, subs: snap.subs.slice() }; }
  // 回炉：花一样珍稀料，把刚才那一回按原样重摇（只能一次）
  function redo(snap) { if (!snap || snap.used) return { err: 'used' }; const mid = rareFor(false); if (!mid) return { err: 'rare' };
    for (const t of snap.back) if (!takeTok(t)) return { err: 'back' };
    CR.take(mid, 1); snap.used = true; const r = recOf(snap.id); r.s = snap.before.s.slice(); r.k = snap.before.k; r.ly = snap.before.ly; const G = (H().gems = H().gems || {}); G[snap.id] = snap.before.gems.slice(); if (!G[snap.id].length) delete G[snap.id];
    let res = fuseRoll(snap.before, snap.slot, snap.tier, snap.subRecs, snap.ward, snap.dp); try { if (window.R499_FUSE) res = R499_FUSE({ id: snap.id, slot: snap.slot, tier: snap.tier, subs: snap.subs, before: snap.before, res }) || res; } catch (e) { console.warn('R499 redo', e); }   // r499
    snap.back = applyRes(snap.id, res); return { id: snap.id, res, mat: mid }; }
  // 护灵符：铸剑师那儿用灵石买
  if (!ITEM_DB[FUSE.WARD]) ITEM_DB[FUSE.WARD] = { name: '护灵符', price: FUSE.WARD_PRICE, sell: 60, cat: '材料', r467: 1, desc: '铸剑师画的一道黄符。合成时贴在主装备上：主装备原有的副属性一条不丢（合砸了也不丢）；副装备上数值到了「最大」的那几条，也一定合得进来。一回用一张。剑炉「合成」那一页能买。' };
  ITEM_DB[FUSE.WARD].desc = '铸剑师画的一道黄符。合成时贴在主装备上：主装备原有的副属性一条不丢（合砸了也不丢）；副装备上数值到了「最大」的那几条，也一定合得进来。一回用一张。剑炉「合成」那一页能买。';
  if (!ITEM_DB[FUSE.UNDO]) ITEM_DB[FUSE.UNDO] = { name: '溯洄玉', price: 0, sell: 400, cat: '材料', r498: 1, desc: '一枚水色的玉珏，对着炉火看，里头的光是倒着流的。合成之后（不论成败）用它：这一炉整个撤回——主装备回到合成前的样子，副装备原样退回行囊，可以重新挑着再合。炭火钱和用掉的符、香不退。九曜试炼二重、三重和万妖塔的首领身上能得到，铸剑师那儿也收着几枚。' };
  if (!ITEM_DB[FUSE.DP]) ITEM_DB[FUSE.DP] = { name: '定魄香', price: FUSE.DP_PRICE, sell: 160, cat: '材料', r498: 1, desc: '一截暗红的线香，点上以后炉火不跳。合成时点一支：这一炉合砸的机会减半。一回用一支。剑炉「合成」那一页能买，九曜试炼也掉。' };

  // =====================================================================================================
  // 图标：圈的颜色按颜色品级；红、金外面再罩一层光；底下一排小圆点是灵窍（空的是暗圈，镶了的亮）
  // =====================================================================================================
  const ELC = { jin: '#e8ecf2', mu: '#7fd88f', shui: '#7cc0ff', huo: '#ff8a50', tu: '#e2b060' };
  // ---- r491 占位图标（待 Codex 画）：五行灵珠 = 五色扇面拼成的一颗圆珠，外面一圈金光；固定值宝石 = 一颗六边形切面石，石身和外圈是阶的颜色（一阶素白、二阶碧绿、三阶湛蓝、四阶金紫、四阶慢慢转），中间小六边形是种类色（攻击赤、气血绿、防御土黄）写「攻 / 气 / 防」，右下角小牌写几级 ----
  function wxPie(x, y, r) { const cs = ['#f2e9c8', '#6fd36a', '#58a8ff', '#ff5b45', '#c99a55']; for (let i = 0; i < 5; i++) { const a0 = -Math.PI / 2 + i * Math.PI * 2 / 5, a1 = a0 + Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0, a1); ctx.closePath(); ctx.fillStyle = cs[i]; ctx.fill(); } }
  function gemIcon(id, it, x, y, r) { ctx.save(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill();
    if (id === WXG) { ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = '#f0b43a'; ctx.stroke(); ctx.globalAlpha = .35 + .1 * Math.sin(performance.now() / 400); ctx.lineWidth = r * .22; ctx.beginPath(); ctx.arc(x, y, r * 1.08, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      const rr = r * .62; ctx.save(); ctx.translate(x, y); ctx.rotate(performance.now() / 3000); wxPie(0, 0, rr); ctx.restore();
      const hl = ctx.createRadialGradient(x - rr * .35, y - rr * .4, rr * .05, x, y, rr); hl.addColorStop(0, 'rgba(255,255,255,.85)'); hl.addColorStop(.35, 'rgba(255,255,255,.12)'); hl.addColorStop(1, 'rgba(0,0,0,.25)'); ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fillStyle = hl; ctx.fill(); ctx.lineWidth = Math.max(1, r * .05); ctx.strokeStyle = 'rgba(255,240,200,.9)'; ctx.stroke(); }
    else { const q = FIXG[it.gem] || FIXG.atk, c = q[4], T4 = FIX_TIER[q[5] || 0], c1 = T4[1], c2 = T4[2], tt = q[5] || 0, now = performance.now();   // r491b：外圈、石身是阶的颜色（素白 / 碧绿 / 湛蓝 / 金紫），里面小六边形是种类色
      if (tt >= 1) { ctx.save(); ctx.globalAlpha = (.22 + .08 * tt) + .1 * Math.sin(now / 420); ctx.lineWidth = r * (.14 + .04 * tt); ctx.strokeStyle = tt === 3 ? (() => { const lg = ctx.createLinearGradient(x - r, y - r, x + r, y + r); lg.addColorStop(0, c1); lg.addColorStop(1, c2); return lg; })() : c1; ctx.beginPath(); ctx.arc(x, y, r * 1.08, 0, 7); ctx.stroke(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = c1; ctx.stroke(); const rr = r * .62, rot = tt === 3 ? now / 4000 : 0;
      const hex = k => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3 + rot; ctx.lineTo(x + Math.cos(a) * rr * k, y + Math.sin(a) * rr * k); } ctx.closePath(); };
      hex(1); const gg = ctx.createLinearGradient(x - rr, y - rr, x + rr, y + rr); gg.addColorStop(0, '#fff'); gg.addColorStop(.35, c1); gg.addColorStop(1, c2); ctx.fillStyle = gg; ctx.fill(); ctx.lineWidth = Math.max(1, r * .05); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke();
      hex(.55); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = Math.max(1, r * .04); ctx.strokeStyle = 'rgba(20,10,4,.6)'; ctx.stroke();
      ctx.font = `700 ${Math.round(r * .42)}px ${KAI()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1a0e06'; ctx.fillText(fixGlyph(it.gem in FIXG ? it.gem : 'atk'), x, y + 1);
      if (it.glv >= 1 && r >= 13) { const bx = x + r * .72, by = y + r * .72, br = Math.max(7, r * .38); ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fillStyle = 'rgba(10,20,26,.94)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = c1; ctx.stroke();
        ctx.font = `700 ${Math.round(br * 1.3)}px ${KAI()}`; ctx.fillStyle = '#f3e3b2'; ctx.fillText('一二三四五'[it.glv - 1], bx, by + br * .08); } }
    ctx.restore(); }
  function dotR491(t, sx, sy, dr) { ctx.save(); if (isWxTok(t)) wxPie(sx, sy, dr); else { ctx.beginPath(); ctx.arc(sx, sy, dr, 0, 7); ctx.fillStyle = FIXG[tokEl(t)][4]; ctx.fill(); } ctx.beginPath(); ctx.arc(sx, sy, dr, 0, 7); ctx.lineWidth = 1.2; ctx.strokeStyle = isWxTok(t) ? 'rgba(255,255,255,.85)' : FIX_TIER[FIXG[tokEl(t)][5]][1]; ctx.stroke(); ctx.restore(); }
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) {
    const it = ITEM_DB[id];
    if (id === FUSE.WARD) { const im = art('hulingfu'); ctx.save(); if (im) ctx.drawImage(im, x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1); else {   // 护灵符占位：深色圆底上一张黄符
        const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = '#f0c040'; ctx.stroke();
        ctx.fillStyle = '#f2d36a'; ctx.fillRect(x - r * .32, y - r * .62, r * .64, r * 1.24); ctx.fillStyle = '#b8241c'; ctx.font = `700 ${Math.round(r * .5)}px ${KAI()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('护', x, y - r * .26); ctx.fillText('灵', x, y + r * .26); } ctx.restore(); return; }
    if (id === FUSE.UNDO || id === FUSE.DP) { ctx.save();   // r498：溯洄玉、定魄香（代码画的占位，等 Codex 画）
      const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(40,58,66,.92)'); g.addColorStop(1, 'rgba(8,14,18,.94)'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = id === FUSE.UNDO ? '#9fe3e0' : '#e0805a'; ctx.stroke();
      if (id === FUSE.UNDO) { ctx.lineWidth = r * .26; const jg = ctx.createLinearGradient(x - r, y - r, x + r, y + r); jg.addColorStop(0, '#d8fff6'); jg.addColorStop(1, '#4fb3b0'); ctx.strokeStyle = jg; ctx.beginPath(); ctx.arc(x, y, r * .5, -Math.PI * .35, Math.PI * 1.55); ctx.stroke();
        ctx.fillStyle = '#d8fff6'; ctx.beginPath(); const a0 = -Math.PI * .35, px = x + Math.cos(a0) * r * .5, py = y + Math.sin(a0) * r * .5; ctx.moveTo(px + r * .2, py - r * .05); ctx.lineTo(px - r * .12, py - r * .22); ctx.lineTo(px - r * .05, py + r * .17); ctx.fill(); }
      else { ctx.strokeStyle = '#8a3a22'; ctx.lineWidth = r * .14; ctx.beginPath(); ctx.moveTo(x - r * .35, y + r * .55); ctx.lineTo(x + r * .2, y - r * .35); ctx.stroke(); ctx.fillStyle = '#ffb060'; ctx.beginPath(); ctx.arc(x + r * .22, y - r * .38, r * .1, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(230,230,230,.6)'; ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(x + r * .22, y - r * .48); ctx.bezierCurveTo(x + r * .4, y - r * .65, x + r * .05, y - r * .72, x + r * .25, y - r * .9); ctx.stroke(); }
      ctx.restore(); return; }
    if (it && it.r491) { gemIcon(id, it, x, y, r); return; }   // r491：五行灵珠、固定值宝石（代码画的占位，待 Codex 画）
    const res = orig.apply(this, arguments);
    try { if (it && it.slot && r >= 11) { const g = gradeOf(id), col = GRADES[g][1], fr = art('frame_' + g), now = performance.now(); ctx.save();
        // 品级框：Codex 的框 192 见方，里面那圈留 150 给图标——圆图标直径 2r，所以框画到 2r × 192/150 ≈ 2.56r
        if (fr) { const S2 = r * 2.56; ctx.drawImage(fr, x - S2 / 2, y - S2 / 2, S2, S2);
          if (g === 6 && r >= 16) clip(art('fx_gold_sweep'), CLIP.sweep, now, x, y, S2, true); }   // 金装：框上一道慢扫光（两秒一圈）
        else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = Math.max(1.8, r * .1); ctx.strokeStyle = col; ctx.stroke();
          if (g >= 5) { ctx.globalAlpha = .3 + .12 * Math.sin(now / 300); ctx.lineWidth = r * .22; ctx.beginPath(); ctx.arc(x, y, r + r * .08, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
        // 仙器徽记：左上角挂一块「仙器」小牌（Codex 的 96×40）；没图时画「仙」字小圆
        if (XIAN[id] && r >= 16) { const xq = art('xianqi'); if (xq) { const bw = Math.max(30, r * 1.35), bh = bw * 40 / 96; ctx.drawImage(xq, x - r * 1.28 - 2, y - r * 1.28 - 2, bw, bh); }
          else { const bx = x - r * .74, by = y - r * .74, br = Math.max(7, r * .34); ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fillStyle = 'rgba(40,24,6,.95)'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#ffd75a'; ctx.stroke(); ctx.font = `700 ${Math.round(br * 1.25)}px ${KAI()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe9a0'; ctx.fillText('仙', bx, by + 1); } }
        // 灵窍：底下一排小圆（空窍 / 镶了哪一行的珠；镶的是珍稀料时用那样料自己那一行的珠子图）
        const k = socksOf(id); if (k && r >= 16) { const gs = gemsOf(id), dr = Math.max(3.6, r * .17);
          for (let i = 0; i < k; i++) { const sx = x + (i - (k - 1) / 2) * dr * 2.3, sy = y + r * .98, t = gs[i], el = t ? (isMatTok(t) ? (MAT[tokItem(t)] || {}).wx || 'jin' : tokEl(t)) : null, im = art(t ? 'socket_' + el : 'socket_empty');
            if (im) ctx.drawImage(im, sx - dr * 1.2, sy - dr * 1.2, dr * 2.4, dr * 2.4);
            else if (t && (isWxTok(t) || isFixTok(t))) dotR491(t, sx, sy, dr);
            else { ctx.beginPath(); ctx.arc(sx, sy, dr, 0, 7); ctx.fillStyle = t ? (isMatTok(t) ? '#ffd75a' : ELC[tokEl(t)] || '#fff') : 'rgba(8,12,16,.92)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = t ? 'rgba(255,255,255,.85)' : 'rgba(214,196,140,.8)'; ctx.stroke(); } } }
        ctx.restore(); } } catch (e) { try { ctx.restore(); } catch (e2) {} }
    return res; })(itemIcon);

  // =====================================================================================================
  // 十一、灵韵在战斗里（+5 那一条、副属性、灵珠都在 it.fx5 里，r389 的钩子照算）
  // =====================================================================================================
  const whoOf = u => !u || u.side !== 'hero' ? null : (u.ally || 'hero');
  const ufx = u => { const w = whoOf(u), b = typeof battle !== 'undefined' && battle; if (!w || !b) return {}; b._gfFx = b._gfFx || {}; return b._gfFx[w] || (b._gfFx[w] = G5.activeFx(w)); };
  const ft = (u, s, c) => { try { floatText(u.x, u.y - u.h - 34, s, c || '#ffd75a', 32); } catch (e) {} };
  if (typeof applyDamage === 'function') applyDamage = (orig => function (t, d, crit, opts) { const b = battle; let extra = 0, att = null, fxA = null, fxT = null;
    try { att = b && b.active; if (b && t && t.alive && !(b.cfg && b.cfg.sunKill)) {
        if (t.side === 'enemy' && att && att.side === 'hero') { fxA = ufx(att); let k = 1;
          if (fxA.ly_zhanyao && (t.boss || (b.cfg && b.cfg.boss))) k *= 1.1;   // 斩妖：打首领伤害多一成
          { const mw = moveWx(b, att, opts); if (mw) { const dm = Math.min(.5, (fxA['dmg_' + mw] || 0) + (fxA.dmg || 0)); if (dm > 0) k *= 1 + dm; } }   // r491 灵窍：这一招是哪一行，「X系伤害」那一行的 + 五行灵珠「五行伤害」；没五行的招一样都不吃（两样合起来最多五成）
          if (fxA.ly_poshi && t.buffs && (t.buffs.def || t.buffs.shield) && rnd() < .3) { delete t.buffs.def; delete t.buffs.shield; ft(t, '破势', '#ffb070'); }
          if (k !== 1) arguments[1] = Math.max(1, Math.round(d * k));
          if (fxA.ly_lianzhan && b.curSk === 'atk' && b._gfLz !== b._actNo) { b._gfLz = b._actNo; if (rnd() < .1) extra = Math.max(1, Math.round(arguments[1] * .5)); } }   // 连斩：一次普攻只摇一回
        else if (t.side === 'hero') { fxT = ufx(t);
          if (fxT.resA && att && att.side === 'enemy' && WX5.unitWx(att)) arguments[1] = Math.max(1, Math.round(arguments[1] * (1 - Math.min(.4, fxT.resA))));   // r491 五行灵珠在防御位：受到所有五行伤害少几成（打你的带五行才算）
          if (b._aoe && fxT.ly_qingyan && rnd() < .35) { arguments[1] = Math.max(1, Math.round(arguments[1] * .5)); ft(t, '身轻如燕', '#bfe8ff'); }
          if (fxT.ly_huxin && !t._gfHx && t.hp > 1 && arguments[1] >= t.hp) { arguments[1] = t.hp - 1; t._gfHx = 1; ft(t, '护心', '#ffd75a'); } } } } catch (e) {}
    const r = orig.apply(this, arguments);
    try { if (extra && t.alive) { ft(t, '连斩', '#ffd34a'); orig.call(this, t, extra, false); }
      if (fxA && fxA.ly_jishi && t.side === 'enemy' && !t.alive && att && att.alive) { att.gauge = Math.min(99, (att.gauge || 0) + 35); ft(att, '疾势', '#ffd75a'); }
      if (fxT && fxT.ly_huiyuan && t.alive && !t._gfHy && t.hp < t.maxhp * .3) { t._gfHy = 1; const v = Math.round(t.maxhp * .1); t.hp = Math.min(t.maxhp, t.hp + v); ft(t, '回元 +' + v, '#8fe39a'); } } catch (e) {}
    return r; })(applyDamage);
  // 聚灵：这一手花的灵力退一成
  if (typeof doHeroAction === 'function') doHeroAction = (orig => async function (k) { const b = battle, u = b && b.P, mp0 = u ? u.mp : 0; const r = await orig.apply(this, arguments);
    try { if (b && battle === b && u && u.alive && k !== 'item' && u.mp < mp0 && ufx(u).ly_juling) { const back = Math.round((mp0 - u.mp) * .1); if (back > 0) { u.mp = Math.min(u.maxmp, u.mp + back); ft(u, '聚灵 +' + back, '#9cc3e8'); } } } catch (e) {} return r; })(doHeroAction);
  // 踏风：开打时行动条先走一截；逃跑必成（battle_menu2.js 问 FLEE_SURE）
  if (typeof updateBattle === 'function') updateBattle = (orig => function (dt) { try { const b = battle; if (b && !b._gfStart && b.units && b.state === 'run') { b._gfStart = 1;
        for (const u of b.units) if (u.side === 'hero' && u.alive && ufx(u).ly_tafeng) { u.gauge = Math.min(99, (u.gauge || 0) + 15); ft(u, '踏风', '#cfe8ff'); } } } catch (e) {} return orig.apply(this, arguments); })(updateBattle);
  window.FLEE_SURE = b => { try { return (b.heroes || [b.P]).some(u => u && u.alive && ufx(u).ly_tafeng); } catch (e) { return false; } };

  // =====================================================================================================
  // 十三、野外掉落、宝箱、商店不再一律白装（11-28 晚主会话定）
  // =====================================================================================================
  //   · 野外打怪掉的装备：一成绿、百分之三蓝；野外宝箱开出来的：一成五绿、百分之五蓝（其余照旧白装）
  //   · 商店：卖装备的店每样多摆一份「绿装」（贵六成）——买到手随机带一两样副属性或灵窍
  //   · 剧情给的、任务给的、试炼和万妖塔结算给的照旧是白装（只认「打怪掉落」和「野外宝箱」这两处）
  const LOOT = { drop: { g: .10, b: .03 }, chest: { g: .15, b: .05 } }, SHOP_G = { mul: 1.6 };
  const lootable = id => { const it = ITEM_DB[id]; return !!(it && it.slot && !XIAN[id] && !isInst(id) && !it.heroOnly && !it.set389 && !it.fg && (G6.tierOf(id) || it.lvReq)); };
  // 合计几样（副属性 + 灵窍）：绿 1～2，蓝 4；每一样一半多是副属性、其余是灵窍（各最多三）。副属性照这件装备的路数摇（第十四节；路数开得出几条就最多几条）
  function rollAffix(base, cnt) { const it = ITEM_DB[base], tier = tierOfId(base), cap = Math.min(3, routeOf(base).keys.length); let ns = 0, k = 0;
    for (let i = 0; i < cnt; i++) { if ((rnd() < .55 && ns < cap) || k >= 3) { ns++; continue; } if (k < 3) k++; else if (ns < cap) ns++; }
    return newInst(base, rollLines(base, ns, [], tier, 1, [0, 1]), k, null); }
  function rollLoot(base, src) { const P = LOOT[src], r = rnd(); if (!P || r >= P.g + P.b) return null; return rollAffix(base, r < P.b ? 4 : (rnd() < .6 ? 1 : 2)); }
  const SHOP_SFX = '@g', isShopG = id => typeof id === 'string' && id.endsWith(SHOP_SFX);
  function shopG(base) { const v = base + SHOP_SFX, B = ITEM_DB[base]; if (!B) return null; if (!ITEM_DB[v]) { const o = { name: baseName(base), slot: B.slot, price: Math.round((B.price || 100) * SHOP_G.mul / 10) * 10, sell: 0, lvReq: B.lvReq, wx: B.wx, base, fg: 1, grade: 1, r467shop: 1 };
      for (const k of KEYS) if (B[k]) o[k] = B[k]; if (B.heroOnly) o.heroOnly = true; Object.defineProperty(o, 'desc', { configurable: true, enumerable: true, get: () => '【绿装】买到手随机带一两样：副属性或者孔（是哪样，到手才知道）。' + String(ITEM_DB[base].desc || ''), set() {} });
      ITEM_DB[v] = o; if (WX5.GEAR[base]) WX5.GEAR[v] = WX5.GEAR[base]; } return v; }
  // 买「绿装」那一份、打怪掉落、开野外宝箱都走 addItem：在这里换成独一份的那件
  if (typeof addItem === 'function') addItem = (orig => function (id, n) { n = n == null ? 1 : n;
    try { if (isShopG(id)) { const base = id.slice(0, -SHOP_SFX.length); for (let i = 0; i < n; i++) orig.call(this, rollAffix(base, rnd() < .6 ? 1 : 2), 1); return; }
      const src = window.__gfSrc; if (src && n > 0 && lootable(id)) { let left = n; for (let i = 0; i < n; i++) { const x = rollLoot(id, src); if (x) { orig.call(this, x, 1); left--; } } if (left > 0) orig.call(this, id, left); return; } } catch (e) { console.warn('R467 loot', e); }
    return orig.apply(this, arguments); })(addItem);
  // 打怪掉落：index.html 的 endBattle 一开头（第一个 await 之前）就照掉落表摇、addItem——只在那一下记一笔「这是掉落」
  if (typeof endBattle === 'function') endBattle = (orig => function () { window.__gfSrc = 'drop'; try { return orig.apply(this, arguments); } finally { window.__gfSrc = null; } })(endBattle);
  // 野外宝箱：doInteract 里开箱那几行也在第一个 await 之前
  if (typeof doInteract === 'function') doInteract = (orig => function (h) { const ch = h && h.type === 'chest'; if (ch) window.__gfSrc = 'chest'; try { return orig.apply(this, arguments); } finally { if (ch) window.__gfSrc = null; } })(doInteract);
  // 商店：每样能排进格子的装备后面多摆一份绿装
  //   这一份只在店开着的时候登记在物品表里，关店就撤掉（免得图鉴、别的单子里多出一件同名的）
  try { if (window.R402_SHOP) R402_SHOP.open = (o => async function (ids, who) { const made = []; try { const out = []; for (const id of ids || []) { out.push(id); if (lootable(id) && ITEM_DB[id].price) { const had = !!ITEM_DB[id + SHOP_SFX], v = shopG(id); if (v) { out.push(v); if (!had) made.push(v); } } } ids = out; } catch (e) {}
      try { return await o.call(this, ids, who); } finally { for (const v of made) { delete ITEM_DB[v]; try { delete WX5.GEAR[v]; } catch (e) {} } } })(R402_SHOP.open); } catch (e) {}

  // =====================================================================================================
  // 十四、新副属性方案（11-28 夜，作者定稿）：路数、数值、加到人身上、战斗里新添的几条、老存档迁移、剥离
  // =====================================================================================================
  // 路数：每一格（同部位、同五行、同档）里的普通件各走一路，只开 2～3 条（第一条是招牌：极品几率 12%，别的 4%）；
  //   四字顶尖件（第几等 = 难得）这个部位的副属性全都可能开，每条极品 5%。路数不写在游戏里，玩家自己摸。
  //   设计稿按「一格五件（四普通 + 一顶尖）」写；游戏里一格是三件普通 + 一件顶尖（有几格只有两件普通）——
  //   四路轮着分：一格里第 i 件普通件走第 (i + 这一行在五行里的序号) 路，五行五格合起来四路都有。不在格子里的装备按名字定一路。
  const ROUTES = {
    weapon: [['锋锐', ['crit', 'cd', 'atkP']], ['破军', ['pj', 'atkP', 'crit']], ['清音', ['heal', 'atkP']], ['霸道', ['atkP', 'cd', 'pj', 'atkF']]],   // 设计稿原样；r498（作者 11-29 07:04）：霸道路多开一条「攻击 +N」（固定数），兵器的池子里有了它，满配金装的兵器不再摇「治疗」（治疗留在清音路给奶妈）
    wrist: [['嗜血', ['xx', 'atkP', 'crit']], ['克敌', ['ke', 'pj', 'atkF']], ['护臂', ['hpP', 'defF', 'fz']], ['回澜', ['hlP', 'mpF', 'hpF']]],
    armor: [['坚壁', ['defP', 'hpP', 'defF']], ['厚生', ['hpP', 'defP', 'hpF']], ['荆棘', ['fz', 'defP', 'hpF']], ['静心', ['dx', 'hpP', 'mpF']]],
    shoe: [['疾风', ['spdP', 'xj', 'spdF']], ['抢攻', ['xj', 'spdP', 'atkF']], ['稳步', ['defP', 'hpF', 'dx']], ['寻踪', ['xb', 'spdF', 'hpP']]],
    acc: [['凝锋', ['cd', 'crit', 'atkP']], ['灵慧', ['hlP', 'heal', 'mpF']], ['战意', ['ny', 'crit', 'spdP']], ['福禄', ['jc', 'wu', 'xb']]] };
  const POOL2 = {}; for (const sl in ROUTES) POOL2[sl] = [...new Set(ROUTES[sl].flatMap(r => r[1]))];
  const P_TOP = { sig: .24, other: .2, top: .1 };   // r498：.12 / .04 / .05 → .24 / .2 / .1（模拟：一身满配约 45 小时）
  const hashId = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  function routeOf(id) { const b = G6.baseOf(id), it = ITEM_DB[b] || {}, sl = it.slot, R = ROUTES[sl]; if (!R) return { keys: [], sig: null, top: false, name: '' };
    if (it.rk === 3) return { keys: POOL2[sl], sig: null, top: true, name: '顶尖' };
    let i = -1; const t = G6.tierOf(b), el = WX5.GEAR[b] || it.wx;
    try { const ids = (((G6.GRID[sl] || {})[t] || {})[el]) || [], nrm = ids.filter(x => ITEM_DB[x] && ITEM_DB[x].rk !== 3), j = nrm.indexOf(b); if (j >= 0) i = (j + Math.max(0, ORDER.indexOf(el))) % 4; } catch (e) {}
    if (i < 0) i = hashId(b) % 4; const r = R[i]; return { keys: r[1], sig: r[1][0], top: false, name: r[0] }; }
  // 摇一条的数：pTop 的机会摇中极品；否则落在「低～高」里 vr 那一段（0 = 低，1 = 高）
  function rollVal(k, t, pTop, vr) { const a = valOf(k, t); if (!a) return 1; if (rnd() < pTop) return a[2]; const f0 = vr ? vr[0] : 0, f1 = vr ? vr[1] : 1, u = Math.max(0, Math.min(.999, f0 + rnd() * (f1 - f0))); return Math.min(a[1], a[0] + Math.floor(u * (a[1] - a[0] + 1))); }
  // 给这件装备摇 n 条（不重样，只在它的路数里）：pref 里在路数上的先出；qTop 乘在极品几率上
  function rollLines(base, n, pref, t, qTop, vr) { const R = routeOf(base), out = [];
    for (const k of pref || []) if (out.length < n && R.keys.includes(k) && !out.some(l => l[0] === k)) out.push([k, 0]);
    while (out.length < n) { const left = R.keys.filter(k => !out.some(l => l[0] === k)); if (!left.length) break; const w = left.map(k => k === R.sig ? 1.6 : 1), tot = w.reduce((a, b) => a + b, 0); let r = rnd() * tot, k = left[0]; for (let i = 0; i < left.length; i++) { r -= w[i]; if (r <= 0) { k = left[i]; break; } } out.push([k, 0]); }
    for (const l of out) { const p = R.top ? P_TOP.top : l[0] === R.sig ? P_TOP.sig : P_TOP.other; l[1] = rollVal(l[0], t, p * (qTop == null ? 1 : qTop), vr); }
    return out; }

  // ---- 加在人身上的九条（攻击 / 气血 / 防御 / 身法 %，五样固定数）----
  //   叶孤星：属性是记死的数，这里另记一笔「已经加上去的」（S.hero.gsb），穿脱、合成、剥离以后半秒内对齐（打仗时不动）。
  //   队友：属性是现算的（allyStats），算完直接加。百分比按这个人这一项的总数（底子 + 装备）算，每项最多加三成。灵窍里镶的珍稀料要是这几条，也算。
  const PCAP = .3;
  function subStat(who) { const P = {}, Fx = {}; let eq = {}; try { eq = G5.eqOf(who) || {}; } catch (e) {}
    const add = (k, v) => { const m = STATK[k]; if (!m) return; if (m[1]) P[m[0]] = (P[m[0]] || 0) + v / 100; else Fx[m[0]] = (Fx[m[0]] || 0) + v; };
    for (const sl of SLOTS) { const id = eq[sl], it = id && ITEM_DB[id]; if (!it) continue; for (const ln of linesOf(id)) { const [k, v] = CR.parse(ln); add(k, v); }
      for (const g of gemsOf(id)) if (g) { const l = tokLine(g, it.slot); if (l) add(l[0], l[1]); } }
    return { P, F: Fx }; }
  function bonusOn(base, ss) { const o = {}; for (const k of KEYS) { const v = Math.round((base[k] || 0) * Math.min(PCAP, ss.P[k] || 0)) + (ss.F[k] || 0); if (v) o[k] = v; } return o; }
  function heroSync() { const h = H(); if (!h || !h.equip || (typeof battle !== 'undefined' && battle)) return; const ap = h.gsb || {}, base = {}; for (const k of KEYS) base[k] = (h[k] || 0) - (ap[k] || 0);
    const nb = bonusOn(base, subStat('hero')); let ch = false; for (const k of KEYS) { const d = (nb[k] || 0) - (ap[k] || 0); if (d) { h[k] = (h[k] || 0) + d; ch = true; } }
    if (ch) { if (Object.keys(nb).length) h.gsb = nb; else delete h.gsb; h.hp = Math.max(1, Math.min(h.hp, h.maxhp)); h.mp = Math.max(0, Math.min(h.mp, h.maxmp)); } }
  setInterval(() => { try { heroSync(); } catch (e) {} }, 500);
  if (typeof allyStats === 'function') allyStats = (orig => function (k) { const o = orig.apply(this, arguments); try { const b = bonusOn(o, subStat(k)); for (const s in b) o[s] = (o[s] || 0) + b[s]; } catch (e) {} return o; })(allyStats);

  // ---- 战斗里新添的三条：治疗（这个人放的回血多几成）、回灵（每出一手回灵力上限的几成）、吸血（打掉的血回几成给自己）----
  if (typeof healUnit2 === 'function') healUnit2 = (orig => function (u, hp, mp) { try { const b = battle, a = b && b.active; if (a && a.side === 'hero' && hp > 0) { const v = ufx(a).heal; if (v) arguments[1] = hp * (1 + v); } } catch (e) {} return orig.apply(this, arguments); })(healUnit2);
  if (typeof doHeroAction === 'function') doHeroAction = (orig => async function (k) { const b = battle, u = b && b.active; const r = await orig.apply(this, arguments);
    try { if (b && battle === b && u && u.alive && u.side === 'hero' && b.state !== 'menu' && b.state !== 'pick' && k !== 'flee') { const v = ufx(u).hlP; if (v && u.mp < u.maxmp) { const g = Math.max(1, Math.round(u.maxmp * v)); u.mp = Math.min(u.maxmp, u.mp + g); try { floatText(u.x + 40, u.y - u.h - 46, '灵 +' + g, '#9cc3e8', 24); } catch (e) {} } } } catch (e) {}
    return r; })(doHeroAction);
  if (typeof applyDamage === 'function') applyDamage = (orig => function (t) { const b = battle, att = b && b.active, hp0 = t ? t.hp : 0; const r = orig.apply(this, arguments);
    try { if (b && t && t.side === 'enemy' && att && att.side === 'hero' && att.alive) { const v = ufx(att).xx, got = hp0 - t.hp; if (v && got > 0 && att.hp < att.maxhp) { const g = Math.round(got * v); if (g > 0) { att.hp = Math.min(att.maxhp, att.hp + g); try { floatText(att.x, att.y - att.h - 8, '吸血 +' + g, '#ff9a9a', 24); } catch (e) {} } } } } catch (e) {}
    return r; })(applyDamage);

  // ---- 剥灵砂（新料）：剥离用。铁匠铺有卖，练气、凝丹的小妖身上偶尔掉。图标先借淬灵砂的 ----
  const SAND = 'f_bolingsha';
  if (!ITEM_DB[SAND]) ITEM_DB[SAND] = { name: '剥灵砂', price: 150, sell: 40, cat: '材料', r467: 1, desc: '灰白色的细砂，捏在指间凉丝丝的。铸剑师拿它从装备上抽掉一条副属性（剑炉「合成」那一页的「剥离」）：不会失败，一回抽一条。' };
  try { for (const m of Object.keys(TMAPS)) for (const n of (TMAPS[m].npcs || [])) if (Array.isArray(n.shop) && n.shop.includes('q_sha') && !n.shop.includes(SAND)) n.shop.splice(n.shop.indexOf('q_sha') + 1, 0, SAND); } catch (e) {}
  try { if (typeof DROPS !== 'undefined') for (const k of Object.keys(DROPS)) { const a = DROPS[k]; if (a.some(x => x[0] === 'q_sha' || x[0] === 'q_jing') && !a.some(x => x[0] === SAND)) a.push([SAND, a.some(x => x[0] === 'q_jing' && x[1] >= 1) ? .5 : .04]); } } catch (e) {}
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) { if (id === SAND && ITEM_DB.q_sha) return orig.call(this, 'q_sha', x, y, r); return orig.apply(this, arguments); })(itemIcon);

  // ---- 新到手的兵饰料、防具料：r400 照老表摇的那一条，换成新方案里的一条（五行那几条留着：它们镶进灵窍用）----
  const LK2 = { W: [['atkP', 18], ['crit', 14], ['cd', 10], ['pj', 10], ['ke', 10], ['xx', 8], ['atkF', 10], ['hlP', 4], ['ny', 4]],
    A: [['hpP', 16], ['defP', 16], ['hpF', 10], ['defF', 10], ['fz', 8], ['dx', 8], ['spdP', 8], ['mpF', 8], ['spdF', 4], ['heal', 4]] };
  function newMatLine(id, ln) { const [k] = CR.parse(ln), m = MAT[id]; if (!m || !m.c || /^el_|^res_/.test(k) || !LK2[m.c]) return ln;
    const tb = LK2[m.c]; let r = rnd() * tb.reduce((a, x) => a + x[1], 0), nk = tb[0][0]; for (const x of tb) { r -= x[1]; if (r <= 0) { nk = x[0]; break; } }
    return nk + ':' + rollVal(nk, m.g >= 2 ? 2 : 1, m.g >= 3 ? .3 : .04, m.g >= 2 ? [.3, 1] : [0, .7]); }
  if (typeof addItem === 'function') addItem = (orig => function (id) { let n0 = 0; try { const q = H() && H().mq; n0 = q && q[id] ? q[id].length : 0; } catch (e) {} const r = orig.apply(this, arguments);
    try { const a = H().mq && H().mq[id]; if (a && a.length > n0 && MAT[id] && F().gf467b) for (let i = n0; i < a.length; i++) a[i] = newMatLine(id, a[i]); } catch (e) {} return r; })(addItem);

  // ---- 老存档迁移（每份存档一回：flags.gf467b，排在 gf467 之后）----
  //   老的副属性按最接近的新条目换：暴击 → 会心、暴伤 → 会心增伤、破甲 → 破防、克制伤害 → 克制、减伤 → 防御 %、出手回血 → 气血 %、出手回灵 → 回灵 %；
  //   反震、定心、先机、怒意、聚财、悟性、寻宝照旧。数按「在老表里有多高」换到新表同样的高度（老表到顶 = 新表的「高」，不白给极品）。
  //   没有对应的转成等价的料退回：某系伤害 / 某系减伤（五行如今归灵窍）退一颗那一行的灵珠（数大的退二级珠）；调息退一颗剥灵砂。
  //   同一件上换完撞了同一条的，取大的。料上带的、窍里镶的珍稀料上带的，也照这张表换（五行那几条留着）。
  const OLD_MAP = { crit: 'crit', cd: 'cd', pj: 'pj', ke: 'ke', guard: 'defP', regen: 'hpP', mpRegen: 'hlP', fz: 'fz', dx: 'dx', xj: 'xj', ny: 'ny', jc: 'jc', wu: 'wu', xb: 'xb' };
  const OLD_TOP = { el: [4, 10], crit: [1, 4], ke: [4, 10], guard: [1, 4], mpRegen: [1, 4], regen: [1, 3], cd: [8, 19], pj: [6, 19], res: [4, 10], fz: [4, 10], dx: [8, 19], xj: [10, 20], tx: [5, 10], jc: [10, 20], wu: [5, 10], xb: [10, 20], ny: [10, 20] };
  const OLD_MAT_TOP = { crit: 3, ke: 8, guard: 3, mpRegen: 3, regen: 2, cd: 15, pj: 15, fz: 8, dx: 15, xj: 20, tx: 10, jc: 20, wu: 10, xb: 20, ny: 20 };
  function mapOld(k, v, t, top) { const nk = OLD_MAP[k]; if (!nk) return null; const a = valOf(nk, t), r = Math.min(1, v / Math.max(1, top || 1)); return [nk, Math.max(a[0], Math.min(a[1], Math.round(a[1] * r)))]; }   // 老表到顶 → 新表「高」；极品只能新摇出来，老档不白送
  function migLines(s, t, back) { const out = {}, ti = Math.min(2, Math.max(1, t)) - 1;
    for (const ln of s || []) { const [k, v] = CR.parse(ln);
      if (/^el_|^res_/.test(k)) { const el = k.replace(/^(el|res)_/, ''), big = v >= OLD_TOP[/^el_/.test(k) ? 'el' : 'res'][ti] * .6, g = CR.gemId(el, big ? 2 : 1); if (ITEM_DB[g]) back.push(g); continue; }
      if (k === 'tx') { back.push(SAND); continue; }
      const m = OLD_MAP[k] ? mapOld(k, v, t, (OLD_TOP[k] || [])[ti]) : SUBK(k) ? [k, v] : null; if (!m) continue; if (!out[m[0]] || out[m[0]] < m[1]) out[m[0]] = m[1]; }
    return Object.entries(out).map(([k, v]) => k + ':' + v).slice(0, FUSE.MAXL); }
  const matLine = (id, ln) => { const [k, v] = CR.parse(ln); if (!OLD_MAP[k]) return ln; const m = mapOld(k, v, (MAT[id] || {}).g >= 2 ? 2 : 1, OLD_MAT_TOP[k]); return m ? m[0] + ':' + m[1] : ln; };
  function convert2() { const h = H(), f = F(); if (!h || !h.equip || !h.bag || f.gf467b || !f.gf467) return; f.gf467b = 1; const back = [];
    for (const xid of Object.keys(h.fg || {})) { const e = h.fg[xid]; if (!e) continue; e.s = migLines(e.s, tierOfId(xid), back); }
    for (const xid of Object.keys(h.gu || {})) { const e = h.gu[xid]; if (e) e.s = migLines(e.s, tierOfId(xid), back); }
    for (const id of Object.keys(h.mq || {})) { const a = h.mq[id]; if (Array.isArray(a)) h.mq[id] = a.map(ln => matLine(id, ln)); }
    for (const id of Object.keys(h.gems || {})) { const a = h.gems[id]; if (Array.isArray(a)) h.gems[id] = a.map(t => { if (!isMatTok(t)) return t; const p = t.split(':'), l2 = matLine(p[1], p[2] + ':' + p[3]); return 'm:' + p[1] + ':' + l2; }); }
    for (const id of back) addItem(id, 1);
    if (back.length) f.gf467b_back = back; try { heroSync(); } catch (e) {} }
  setInterval(() => { try { convert2(); } catch (e) { console.warn('R467 sub2', e); } }, 700);
  // 退了东西的：等能腾出手来（地图上、没在对话 / 打仗）时，用拿到东西的框告诉一声
  let backShowing = false;
  setInterval(() => { try { const f = F(); if (backShowing || !f.gf467b_back || !S.started || typeof drawMap === 'undefined' || S.scene !== drawMap || !S.hud || world.locked || dialog || choice || sysPanel || (typeof battle !== 'undefined' && battle) || !window.itemGet) return;
      const cnt = {}; for (const id of f.gf467b_back) cnt[id] = (cnt[id] || 0) + 1; delete f.gf467b_back; backShowing = true;
      Promise.resolve(itemGet(Object.keys(cnt).filter(id => ITEM_DB[id]).map(id => ({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×' + cnt[id], desc: '装备上的老副属性换成新规矩时，没有对应新条目的那几条（某系伤害如今改由孔里镶的灵珠来加），折成这一样退给你。' })), '副属性换新 · 退还')).finally(() => { backShowing = false; }); } catch (e) { backShowing = false; } }, 2500);

  // ---- 剥离：花灵石 + 一颗剥灵砂，指定抽掉一条副属性。不会失败，一回一条；主属性、灵韵抽不了。抽掉后颜色重算，空出来的位置合成时能继承新的 ----
  const STRIP = { FEE: { 1: 120, 2: 300 } };
  const stripFee = id => STRIP.FEE[Math.min(2, tierOfId(id))];
  function strip(ref, ln) { const h = H(); if (!ref || !ITEM_DB[ref.id]) return { err: 'empty' }; const fee = stripFee(ref.id);
    if (have(SAND) <= 0) return { err: 'sand' }; if ((h.gold || 0) < fee) return { err: 'gold', fee };
    const id = split(ref.id, ref.who), r = recOf(id); if (!r || !(r.s || []).includes(ln)) return { err: 'line' };
    const g0 = gradeOf(id); CR.take(SAND, 1); h.gold -= fee; r.s = r.s.filter(x => x !== ln); try { heroSync(); } catch (e) {} const f = F(); f.stripped = (f.stripped || 0) + 1;
    return { id, ln, g0, g1: gradeOf(id), fee }; }

  // =====================================================================================================
  // 十二、剑炉界面
  // =====================================================================================================
  const UI = K.UI, GD = K.GD, GL = K.GL;
  UI.fu = { main: null, subs: [null, null, null], ward: false, res: null, snap: null, t0: -1 };
  const speak = K.speak, armed = K.armed, arm = k => { UI.arm = { k, t: performance.now() }; }, btn = K.btn;
  const statText = id => { const it = ITEM_DB[id]; return KEYS.filter(k => it[k]).map(k => K.STAT_NAME[k] + ' +' + it[k]).join('　'); };
  // 副属性的字色：百分比金黄、固定数淡绿、特殊浅蓝、杂项淡紫；灵窍里五行那几条按五行上色
  const lineCol = ln => { const k = CR.parse(ln)[0]; if (/^el_/.test(k)) return ELC[k.slice(3)] || '#9FC98F'; if (/^res_/.test(k)) return '#9CC3E8'; const c = SUB2[k] && SUB2[k][2]; return c === 'P' ? '#f0c86a' : c === 'S' ? '#9fd4ff' : c === 'M' ? '#c9b6ee' : '#bfe0a8'; };
  function subsFit(id, w, size) { ctx.font = `600 ${size || 15}px ${KAI()}`; const L = linesOf(id); if (!L.length) return ''; const long = L.map(l => CR.lineText(l)).join('　'); if (ctx.measureText(long).width <= w) return long; return L.map(l => CR.lineText(l, true)).join(' '); }

  // ---- 装备栏（左边）：身上穿的、行囊里的，同一个名字牌在行囊里有几件写 ×几 ----
  function gearList2() { const out = [], h = H(); try { for (const w of ['hero', ...(S.party || [])]) { const e = G5.eqOf(w); for (const sl of SLOTS) if (e[sl] && ITEM_DB[e[sl]] && ITEM_DB[e[sl]].slot) out.push({ id: e[sl], who: w, n: 1 }); }
      const bag = Object.keys(h.bag).filter(id => (h.bag[id] || 0) > 0 && ITEM_DB[id] && ITEM_DB[id].slot).sort((a, b) => SLOTS.indexOf(ITEM_DB[a].slot) - SLOTS.indexOf(ITEM_DB[b].slot) || gradeOf(b) - gradeOf(a));
      for (const id of bag) out.push({ id, who: null, n: h.bag[id] }); } catch (e) {} return out; }
  const LS = { page: 0 }, PER = 20;
  function drawList(title, o) { D('panel_well_9', GL.x, GL.y, GL.w, GL.h); T(title, GL.x + 16, GL.y + 24, 20, C.gold2, BR(), 400); if (o.hint) T(o.hint, GL.x + GL.w - 14, GL.y + 26, 14, C.sub, KAI(), 500, 'right');
    const list = gearList2(), np = Math.max(1, Math.ceil(list.length / PER)); LS.page = Math.min(LS.page, np - 1);
    if (!list.length) T('身上、行囊里都没有装备。', GL.x + 20, GL.y + 90, 16, C.sub);
    list.slice(LS.page * PER, LS.page * PER + PER).forEach((g, i) => { const r = K.gcR(i), on = o.sel && o.sel(g), dim = o.dim && o.dim(g); ctx.save(); if (dim) ctx.globalAlpha *= .32;
      D(on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h); try { itemIcon(g.id, r.x + r.w / 2, r.y + 38, 27); } catch (e) {} if (window.GEAR_TIP) GEAR_TIP.hot(g.id, r);   // 长按 / 右键弹详情框（r477）
      ctx.font = `700 14px ${KAI()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (g.who) textOutline(g.who === 'hero' ? '叶' : CR.whoName(g.who).slice(0, 1), r.x + 13, r.y + 14, C.green, 'rgba(6,14,19,.92)', 4); else if (g.n > 1) textOutline('×' + g.n, r.x + 16, r.y + 14, C.text, 'rgba(6,14,19,.92)', 4);
      const bd = o.badge && o.badge(g); if (bd) { ctx.font = `700 14px ${NUM()}`; ctx.textAlign = 'right'; textOutline(bd, r.x + r.w - 6, r.y + 14, C.gold2, 'rgba(6,14,19,.92)', 4); }
      ctx.font = `600 14px ${KAI()}`; T(fitW(baseName(g.id), r.w - 6), r.x + r.w / 2, r.y + r.h - 14, 14, window.GEAR_COL(g.id) || C.text, KAI(), 600, 'center'); ctx.restore(); });
    if (np > 1) { btn(K.GPG.prev, '上一页', LS.page > 0 ? 'n' : 'd', 15); btn(K.GPG.next, '下一页', LS.page < np - 1 ? 'n' : 'd', 15); T((LS.page + 1) + ' / ' + np, GL.x + GL.w / 2, K.GPG.prev.y + 18, 15, C.sub, NUM(), 600, 'center'); } }
  function tapList(tp) { const list = gearList2(), np = Math.max(1, Math.ceil(list.length / PER));
    if (np > 1 && inR(tp, K.GPG.prev)) { if (LS.page > 0) { LS.page--; snd('ui_click'); } return true; } if (np > 1 && inR(tp, K.GPG.next)) { if (LS.page < np - 1) { LS.page++; snd('ui_click'); } return true; }
    const page = list.slice(LS.page * PER, LS.page * PER + PER); for (let i = 0; i < page.length; i++) if (inR(tp, K.gcR(i))) return page[i]; return null; }
  // ---- 右边头部：这件装备的名字（按颜色）、主属性、副属性、灵窍、灵韵 ----
  function head(id) { const it = ITEM_DB[id], g = WX5.GEAR[id], FX = window.REFINE_FX, rl = refLv(id), nowF = performance.now(), tx = GD.x + (rl ? 150 : 130), mw = GD.x + GD.w - 20 - tx;
    if (rl && FX) FX.under(GD.x + 66, GD.y + 70, 44, rl, nowF); try { itemIcon(id, GD.x + 66, GD.y + 70, 44); } catch (e) {} if (rl && FX) FX.slot(GD.x + 6, GD.y + 12, 120, 120, rl, nowF);
    if (window.GEAR_TIP) { const DR = { x: GD.x + GD.w - 96, y: GD.y + 16, w: 80, h: 34 }; btn(DR, '详　情', 'n', 15); GEAR_TIP.hot(id, DR, { tap: true }); GEAR_TIP.hot(id, { x: GD.x + 6, y: GD.y + 12, w: 120, h: 120 }, { tap: true }); }   // r477：点图标或「详情」看这件的详情框
    ctx.font = `400 28px ${BR()}`; const nm = fitW(it.name, mw - 90); T(nm, tx, GD.y + 40, 28, window.GEAR_COL(id) || C.gold2, BR(), 400); const nw = ctx.measureText(nm).width;
    const gw = gradeWord(id) + (XIAN[id] && !art('xianqi') ? ' · 仙器' : ''); T(gw, tx + nw + 12, GD.y + 42, 16, window.GEAR_COL(id) || C.sub, KAI(), 700);
    if (XIAN[id] && art('xianqi')) { ctx.font = `700 16px ${KAI()}`; ctx.drawImage(art('xianqi'), tx + nw + 20 + ctx.measureText(gw).width, GD.y + 30, 62, 26); }   // 仙器徽记
    ctx.font = `500 16px ${KAI()}`; T(fitW((g ? WX[g].n + '性 · ' : '') + (SLOT_CN[it.slot] || '') + (G6.tierOf(id) ? ' · ' + G6.TIER_CN[G6.tierOf(id)] : '') + '　' + statText(id), mw), tx, GD.y + 72, 16, C.text);
    const sub = subsFit(id, mw, 15); T(sub || '没有副属性', tx, GD.y + 98, 15, sub ? C.green : C.sub, KAI(), 600);
    const k = socksOf(id), r = recOf(id), lyT = r && r.ly && LYI[r.ly] ? '灵韵「' + LYI[r.ly].n + '」' : '';
    ctx.font = `600 15px ${KAI()}`; const skT = fitW(k ? '孔 ' + k + '：' + sockText(id, true) : '没有孔', lyT ? mw - 150 : mw); T(skT, tx, GD.y + 122, 15, k ? '#cfe0f0' : C.dim, KAI(), 600);
    if (lyT) { const lx = tx + ctx.measureText(skT).width + 14, li = art('ly_' + r.ly); if (li) ctx.drawImage(li, lx, GD.y + 108, 28, 28); T(lyT, lx + (li ? 32 : 0), GD.y + 122, 15, '#ffd75a', KAI(), 700); } }   // 灵韵：Codex 的小图 + 名字
  const infoWrap = (s, y, n) => { ctx.font = `500 17px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.sub; wrap(s, GD.x + 26, y, GD.w - 52, 28, n || 6); };

  // ================= 打造 =================
  function hints(a) { const gr = a.ns || a.nk ? [a.ns ? '绿 ' + a.ns : '', a.nk ? '红 ' + a.nk : ''].filter(Boolean).join('　') : '', col = a.nk > a.ns ? C.red : a.ns ? C.green : C.text;
    if (!a.n) return ['点左边的材料放上阵盘。三样起就能开炉，料越多越好。', C.sub];
    if (a.why === 'notmat') return ['阵盘上只能放材料。', C.red];
    if (a.n < 3) return ['至少放三样（还差 ' + (3 - a.n) + ' 样）' + (gr ? '　·　' + gr : ''), C.sub];
    if (a.why === 'noclass') return ['至少放一样牙、角、皮、丝之类的料。', C.red];
    if (a.kind === 'recipe') return K.owned(a.recipe.id) ? ['「' + baseName(a.recipe.id) + '」已经有一件了。', C.sub] : ['对上了秘籍：「' + baseName(a.recipe.id) + '」', C.gold2];
    if (a.kind === 'fixed') return a.gem ? ['五枚同一行的精：炼成一颗灵珠。', C.text] : ['五样同出一源，稳当。', C.text];
    const more = a.n < 5 ? '　·　料多些，出好东西的机会大' : '';
    return [(a.ns === 5 ? '一圈全绿 · 五行流转' : gr ? gr + '　·　绿越多越好' : '五行平和') + more, a.n < 5 && !gr ? C.text : col]; }
  function drawSynth(now) { const a = CR.analyze(UI.slots); K.drawMats('材料', null, null, true); K.drawDisc(now, a);
    const res = UI.res, CX = K.CX, topY = K.CY - K.DISC / 2 - 15;
    if (K.saying(now)) { ctx.font = `500 15px ${KAI()}`; T(fitW(K.smith() + '：' + UI.say, 440), CX, topY, 15, C.gold2, KAI(), 500, 'center'); } else if (res) T(ITEM_DB[res.id] && ITEM_DB[res.id].slot ? '出　炉　·　点兵器看孔位和属性' : '出　炉', CX, topY, 16, C.sub, KAI(), 600, 'center');
    if (res && ITEM_DB[res.id]) { const it = ITEM_DB[res.id]; ctx.font = `400 25px ${BR()}`; const nm = fitW(it.name, 300), gw = it.slot ? gradeWord(res.id) : ''; ctx.font = `400 25px ${BR()}`; const w1 = ctx.measureText(nm).width; ctx.font = `700 16px ${KAI()}`; const w2 = gw ? ctx.measureText(gw).width + 10 : 0;
      T(nm, CX - (w1 + w2) / 2, 581, 25, window.GEAR_COL(res.id) || C.gold2, BR(), 400); if (gw) T(gw, CX - (w1 + w2) / 2 + w1 + 10, 583, 16, window.GEAR_COL(res.id), KAI(), 700);
      const k = socksOf(res.id), s0 = it.slot ? subsFit(res.id, 300, 15) : '', sub = it.slot ? (s0 || '没带出副属性') + (k ? '　· 孔 ' + k : '') : statText(res.id);
      ctx.font = `600 15px ${KAI()}`; T(fitW(sub, 440), CX, 607, 15, s0 || k ? C.green : C.sub, KAI(), 600, 'center');
      if (it.slot && window.GEAR_TIP) { GEAR_TIP.hot(res.id, { x: CX - 230, y: 562, w: 460, h: 58 }, { tap: true }); GEAR_TIP.hot(res.id, { x: CX - 80, y: K.CY - 80, w: 160, h: 160 }, { tap: true }); }   // r477：点名字那两行看详情；11-30 作者：手机上手指点在刚出炉的兵器上，直接弹详情（孔位、属性）
    }
    else { const h = hints(a); ctx.font = `600 16px ${KAI()}`; T(fitW(h[0], 440), CX, 590, 16, h[1], KAI(), 600, 'center'); }
    btn(K.B_CLEAR, '清　空', a.n ? 'n' : 'd', 17);
    const ng = H().gold || 0, B = K.B_GO;
    if (a.n < 3) btn(B, '至少放三样', 'd', 18); else if (!a.ok) btn(B, '这一炉开不了', 'd', 18); else if (a.kind === 'recipe' && K.owned(a.recipe.id)) btn(B, '已经有一件了', 'd', 18); else if (ng < a.fee) btn(B, '灵石不够（要 ' + a.fee + '）', 'd', 17);
    else btn(B, armed('go') ? (a.kind !== 'recipe' && a.rare ? '里面有珍稀料 · 再点才开炉' : '再点一次 · 开炉') : '打　造　· 灵石 ' + a.fee, armed('go') ? 'p' : 'n', armed('go') && a.kind !== 'recipe' && a.rare ? 15 : 18);
    // 秘籍（照 r394 原样）
    const RB = K.RB; D('panel_well_9', RB.x, RB.y, RB.w, RB.h); const bk = R.art('book'); if (bk) ctx.drawImage(bk, RB.x + 8, RB.y + 2, 46, 46); T('打造秘籍', RB.x + (bk ? 58 : 16), RB.y + 24, 20, C.gold2, BR(), 400); T('只记各人的专属套装', RB.x + RB.w - 14, RB.y + 26, 14, C.sub, KAI(), 500, 'right');
    T('点一条，料齐的会自己摆上去。', RB.x + 16, RB.y + 56, 14, C.sub);
    const rs = CR.RECIPES.filter(CR.recipeShown).slice(0, 4);
    rs.forEach((rc, i) => { const r = K.rcR(i), it = ITEM_DB[rc.id], need = {}; rc.mats.forEach(m => need[m] = (need[m] || 0) + 1); const own = K.owned(rc.id), okAll = !own && Object.keys(need).every(m => have(m) >= need[m]);
      D(okAll ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h); try { itemIcon(rc.id, r.x + 40, r.y + 40, 28); } catch (e) {}
      ctx.font = `400 21px ${BR()}`; T(fitW(baseName(rc.id), 130), r.x + 78, r.y + 24, 21, C.gold2, BR(), 400); T(CR.whoName(rc.who) + ' · 专属', r.x + r.w - 14, r.y + 24, 14, '#f0c86a', KAI(), 600, 'right');
      let x = r.x + 96; Object.keys(need).forEach(m => { const lack = have(m) < need[m]; ctx.save(); if (lack) ctx.globalAlpha *= .42; try { itemIcon(m, x, r.y + 64, 17); } catch (e) {} ctx.restore();
        if (need[m] > 1 || lack) { ctx.font = `700 13px ${NUM()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(lack ? have(m) + '/' + need[m] : '×' + need[m], x + 13, r.y + 78, lack ? C.red : C.gold2, 'rgba(6,14,19,.92)', 4); } x += 46; });
      T(own ? '已有' : okAll ? '料齐' : '', r.x + 40, r.y + 84, 13, own ? C.gold : C.green, KAI(), 600, 'center'); });
    if (!rs.length) T('秘籍上还是空的。', RB.x + 16, RB.y + 110, 16, C.sub);
    ctx.font = `500 14px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.sub; wrap('五样出兵器或衣甲，四样出护腕或鞋，三样出饰品或鞋。料越多、越绿，越容易出好的。', RB.x + 16, RB.y + RB.h - 44, RB.w - 32, 20, 2); }
  function forgeSpeech(r, a) { const it = ITEM_DB[r.id], g = it.slot ? gradeOf(r.id) : -1;
    if (it.gem) return '五枚精炼成一颗「' + it.name + '」。到镶嵌那一页，镶进装备的孔里。';
    if (a.kind === 'recipe') return '成了。「' + baseName(r.id) + '」——这一件只认它的主人。';
    const best = r.rank === 3 ? '「' + baseName(r.base) + '」——这一路料里最好的一件，' + (a.n < 5 ? '料这么少也出来了，运气。' : '十炉也未必出一回。') : '';
    const gw = g >= 3 ? '三属三孔都齐了，紫装。' : g === 2 ? '' : '';
    if (a.kind === 'fixed') return '五样同出一源，稳当。' + (r.lines.length ? '头一样料上的那一条，带进去了。' : '');
    return best + (g >= 3 ? gw : r.lines.length + r.k >= 3 ? '带出 ' + r.lines.length + ' 条副属性' + (r.k ? '、开了 ' + r.k + ' 个孔' : '') + '，不错。' : r.lines.length || r.k ? '带出点东西，留着当合成的料也好。' : (a.nk > a.ns ? '五行相克，什么也没留住。下回把相生的两样挨着摆。' : a.n < 5 ? '料少，能成就不错了。' : '成了。中规中矩。')); }
  function tapSynth(tp) { const m = K.tapMats(tp, null, true);
    if (m && m.id) { const i = UI.slots.indexOf(null); if (i < 0) { speak('五格都放满了。点阵盘上的料可以拿下来。'); snd('ui_cancel'); return; } const used = UI.slots.filter(u => u && u.id === m.id && (u.ln || '') === (m.ln || '')).length; if (m.n - used <= 0) { snd('ui_cancel'); return; } UI.slots[i] = { id: m.id, ln: m.ln || null }; UI.res = null; UI.arm = null; UI.say = ''; snd('ui_click'); return; }
    if (m) return;
    for (let i = 0; i < 5; i++) { const [x, y] = K.slotXY(i); if (Math.hypot(tp.x - x, tp.y - y) <= K.SEAT + 6) { if (UI.slots[i]) { UI.slots[i] = null; UI.arm = null; snd('ui_click'); } return; } }
    if (inR(tp, K.B_CLEAR)) { if (UI.slots.some(Boolean)) { UI.slots.fill(null); UI.arm = null; snd('ui_click'); } return; }
    const rs = CR.RECIPES.filter(CR.recipeShown).slice(0, 4); for (let i = 0; i < rs.length; i++) if (inR(tp, K.rcR(i))) { const rc = rs[i], need = {}; rc.mats.forEach(q => need[q] = (need[q] || 0) + 1); const lack = Object.keys(need).filter(q => have(q) < need[q]);
        if (K.owned(rc.id)) { speak('「' + baseName(rc.id) + '」已经有一件了，不用再打。'); snd('ui_cancel'); return; }
        if (lack.length) { speak('「' + baseName(rc.id) + '」还差：' + lack.map(q => ITEM_DB[q].name + ' ' + (need[q] - have(q))).join('、') + '。'); snd('ui_cancel'); return; }
        UI.slots = K.fillRecipe(rc); UI.res = null; UI.arm = null; UI.say = ''; snd('ui_click'); return; }
    if (!inR(tp, K.B_GO)) return; const a = CR.analyze(UI.slots);
    if (a.n < 3) { speak('至少放三样料才开得了炉。'); snd('ui_cancel'); return; } if (!a.ok) { speak('光有精气不成器。至少放一样牙、角、皮、丝之类的料。'); snd('ui_cancel'); return; }
    if (a.kind === 'recipe' && K.owned(a.recipe.id)) { speak('这一件已经有了，不用再打。'); snd('ui_cancel'); return; } if ((H().gold || 0) < a.fee) { speak('炭火钱不够。'); snd('ui_cancel'); return; }
    if (!armed('go')) { arm('go'); snd('ui_click'); return; }
    UI.arm = null; const r = CR.craft(UI.slots); if (r.err) { speak(r.err === 'gold' ? '炭火钱不够。' : '料不够了。'); snd('ui_cancel'); return; }
    const it = ITEM_DB[r.id], el = (it.gem || WX5.GEAR[r.id] || a.el || 'jin'), g = it.slot ? gradeOf(r.id) : 0; UI.slots.fill(null); UI.res = { id: r.id, t: performance.now() };
    K.burst(K.CX, K.CY, el, g >= 3 || r.rank >= 3 ? 1.4 : 1.15); if (g >= 3 || (r.rank >= 3 && a.kind === 'mix')) setTimeout(() => { if (UI.open) K.burst(K.CX, K.CY, 'jin', 1.7); }, 160);
    try { S.flash = g >= 3 ? .3 : .22; S.flashColor = '#ffe9b8'; } catch (e) {} snd('sfx_sword_ring', .6); try { playSnd('jingle_levelup', .45); } catch (e) {}
    speak(forgeSpeech(r, a)); return 'forged'; }

  // ================= 合成 =================
  // 11-28 晚：接上 Codex R467 的合成面板（整张 1280×720，三层：base 底 + slots 格子 + button 按钮），格子、按钮的位置照它的 layout.json。
  //   面板图把剑炉的整块身子都铺满了（左边没地方再放装备栏），所以挑装备改成「点格子 → 弹出一张装备单 → 点一件」。
  //   图没下好时照同样的位置用代码画框，不会白屏。
  const FU = () => { const f = UI.fu; if (f.t0 !== UI.t0) { Object.assign(f, { main: null, subs: [null, null, null], ward: false, dp: false, res: null, snap: null, pick: null, pp: 0, strip: false, sx: null, t0: UI.t0 }); } return f; };
  const L4 = { main: [568, 228, 144, 144], sub: [[455, 480, 92, 92], [594, 480, 92, 92], [733, 480, 92, 92]], ward: [182, 282, 96, 96], button: [522, 620, 236, 52], before: [894, 273, 141, 288], after: [1053, 273, 141, 288], row: 32, fx: [640, 300] };
  const RR = a => ({ x: a[0], y: a[1], w: a[2], h: a[3] });
  const MCR = RR(L4.main), MC = { x: MCR.x + MCR.w / 2, y: MCR.y + MCR.h / 2 }, SCR = i => RR(L4.sub[i]), WR = RR(L4.ward), B_FUSE = RR(L4.button);
  const B_REDO = { x: 930, y: 606, w: 230, h: 50 }, TOPY = 98;
  const B_UNDO = { x: 930, y: 662, w: 230, h: 44 }, DPR = { x: 338, y: 300, w: 64, h: 64 };   // r498：溯洄玉（回炉底下）、定魄香（护灵符右边的小格）   // 回炉：结果对比表底下；TOPY：面板图从这一行往下画（上面是剑炉自己的页签）
  const subAvail = (f, e) => { if (!e || e.who) return 0; let n = e.n - f.subs.filter(s => s === e.id).length; if (f.main && f.main.who == null && f.main.id === e.id) n--; return n; };
  const recLike = id => recOf(id) || { s: [], k: 0, ly: null };
  const gradeByCount = c => { let g = 0; GRADES.forEach((q, i) => { if (c >= q[3]) g = i; }); return g; };
  // 面板底图 / 格子 / 按钮（缺图时用代码画同样位置的框）
  function panelLayer(n, alpha) { const im = art(n); if (!im) return false; ctx.save(); if (alpha != null) ctx.globalAlpha *= alpha; ctx.beginPath(); ctx.rect(0, TOPY, 1280, 720 - TOPY); ctx.clip(); ctx.drawImage(im, 0, 0, 1280, 720); ctx.restore(); return true; }
  function frameBox(r, on) { ctx.save(); ctx.fillStyle = 'rgba(8,18,24,.7)'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.lineWidth = 2; ctx.strokeStyle = on ? '#e8c77a' : 'rgba(200,170,110,.55)'; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); ctx.restore(); }
  // 结果对比表里的一格（照表格的行高）
  const cell = (col, i) => ({ x: L4[col][0] + 6, y: L4[col][1] + L4.row * i + L4.row / 2, w: L4[col][2] - 12 });
  function cellText(col, i, s, c, size) { const q = cell(col, i); if (i >= 9) return; ctx.font = `600 ${size || 15}px ${KAI()}`; T(fitW(s, q.w), q.x, q.y, size || 15, c || C.text, KAI(), 600); }
  function lineCells(col, from, s, mark) { s.slice(0, 5).forEach((ln, i) => { const m = mark ? mark(ln) : null; ctx.font = `600 15px ${KAI()}`; cellText(col, from + i, (m && m[0] ? m[0] : '') + CR.lineText(ln, ctx.measureText(CR.lineText(ln)).width > L4[col][2] - 12), m && m[1] ? m[1] : lineCol(ln)); }); }
  // ---- 挑装备的单子（点主装备格 / 副装备格弹出来）----
  const PK = { x: 110, y: 128, w: 1060, h: 548 }, PCOL = 8, PROW = 3, PPER = PCOL * PROW;
  const pkR = i => ({ x: PK.x + 30 + (i % PCOL) * 125, y: PK.y + 74 + Math.floor(i / PCOL) * 140, w: 116, h: 130 });
  const PK_PREV = { x: PK.x + 30, y: PK.y + PK.h - 64, w: 120, h: 44 }, PK_NEXT = { x: PK.x + 166, y: PK.y + PK.h - 64, w: 120, h: 44 }, PK_CLOSE = { x: PK.x + PK.w - 170, y: PK.y + PK.h - 64, w: 140, h: 44 };
  function pickList(f) { const all = gearList2(); if (f.pick === 'main') return all;
    const m = f.main && ITEM_DB[f.main.id]; if (!m) return []; return all.filter(e => !e.who && !XIAN[e.id] && ITEM_DB[e.id].slot === m.slot && !(e.id === f.main.id && e.who == f.main.who && e.n <= 1) && subAvail(f, e) > 0); }
  function drawPicker(now, f) { const list = pickList(f), np = Math.max(1, Math.ceil(list.length / PPER)); f.pp = Math.min(f.pp || 0, np - 1); if (window.GEAR_TIP) GEAR_TIP.hotClear();   // 单子盖住了底下的格子：底下登记的不算
    ctx.save(); ctx.fillStyle = 'rgba(3,8,12,.72)'; ctx.fillRect(0, TOPY, 1280, 720 - TOPY); ctx.restore();
    D('panel_well_9', PK.x, PK.y, PK.w, PK.h); ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(214,180,110,.7)'; ctx.strokeRect(PK.x + 3, PK.y + 3, PK.w - 6, PK.h - 6); ctx.restore();
    const mi = f.main && ITEM_DB[f.main.id];
    T(f.pick === 'main' ? '选主装备' : '选副装备', PK.x + 30, PK.y + 36, 26, C.gold2, BR(), 400);
    ctx.font = `500 16px ${KAI()}`; T(fitW(f.pick === 'main' ? '合完还是它：名字、主属性、强化都不变。仙器（流云仙衣、星痕剑）只能当主装备。' : '要和主装备同一部位（' + SLOT_CN[mi.slot] + '），放在行囊里的才行；仙器不能被合掉。', PK.w - 220), PK.x + 180, PK.y + 38, 16, C.sub, KAI(), 500);
    if (!list.length) T(f.pick === 'main' ? '身上、行囊里都没有装备。' : '行囊里没有能当副装备的' + SLOT_CN[mi.slot] + '。', PK.x + PK.w / 2, PK.y + 230, 19, C.sub, KAI(), 500, 'center');
    list.slice(f.pp * PPER, f.pp * PPER + PPER).forEach((e, i) => { const r = pkR(i); D('card_n_9', r.x, r.y, r.w, r.h); try { itemIcon(e.id, r.x + r.w / 2, r.y + 50, 32); } catch (er) {} if (window.GEAR_TIP) GEAR_TIP.hot(e.id, r);
      ctx.font = `700 15px ${KAI()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (e.who) textOutline(e.who === 'hero' ? '叶' : CR.whoName(e.who).slice(0, 1), r.x + 14, r.y + 14, C.green, 'rgba(6,14,19,.92)', 4); else if (e.n > 1) textOutline('×' + e.n, r.x + 18, r.y + 14, C.text, 'rgba(6,14,19,.92)', 4);
      const rl = refLv(e.id); if (rl) { ctx.font = `700 15px ${NUM()}`; ctx.textAlign = 'right'; textOutline('+' + rl, r.x + r.w - 8, r.y + 14, C.gold2, 'rgba(6,14,19,.92)', 4); }
      ctx.font = `600 15px ${KAI()}`; T(fitW(baseName(e.id), r.w - 8), r.x + r.w / 2, r.y + 104, 15, window.GEAR_COL(e.id) || C.text, KAI(), 600, 'center');
      T(gradeWord(e.id) + (socksOf(e.id) ? ' · ' + socksOf(e.id) + '孔' : ''), r.x + r.w / 2, r.y + 122, 12, C.sub, KAI(), 500, 'center'); });
    if (np > 1) { btn(PK_PREV, '上一页', f.pp > 0 ? 'n' : 'd', 16); btn(PK_NEXT, '下一页', f.pp < np - 1 ? 'n' : 'd', 16); T((f.pp + 1) + ' / ' + np, PK.x + 312, PK_PREV.y + 22, 16, C.sub, NUM(), 600); }
    btn(PK_CLOSE, '不选了', 'n', 17); }
  function tapPicker(tp, f) { const list = pickList(f), np = Math.max(1, Math.ceil(list.length / PPER));
    if (inR(tp, PK_CLOSE) || !inR(tp, PK)) { f.pick = null; snd('ui_click'); return; }
    if (np > 1 && inR(tp, PK_PREV)) { if (f.pp > 0) { f.pp--; snd('ui_click'); } return; } if (np > 1 && inR(tp, PK_NEXT)) { if (f.pp < np - 1) { f.pp++; snd('ui_click'); } return; }
    const page = list.slice(f.pp * PPER, f.pp * PPER + PPER); for (let i = 0; i < page.length; i++) if (inR(tp, pkR(i))) { const e = page[i]; f.res = null; UI.arm = null;
      if (f.pick === 'main') { f.main = { id: e.id, who: e.who }; f.subs = [null, null, null]; f.snap = null; UI.say = ''; }
      else { const j = typeof f.pick === 'number' && !f.subs[f.pick] ? f.pick : f.subs.indexOf(null); if (j >= 0) f.subs[j] = e.id; }
      f.pick = null; snd('ui_click'); return; } }
  function drawFuse(now) { const f = FU(), main = f.main && ITEM_DB[f.main.id] ? f.main : (f.main = null), subs = f.subs.filter(Boolean);
    // 1. 底图（缺图时：剑炉自己的深色底 + 代码画的框）
    if (!panelLayer('panel_base')) { D('panel_well_9', 60, 110, 1160, 580); }
    if (!panelLayer('panel_slots')) { frameBox(MCR, !!main); for (let i = 0; i < 3; i++) frameBox(SCR(i), !!f.subs[i]); frameBox(WR, f.ward); }
    // 2. 主装备
    if (main) { const rl = refLv(main.id), FX = window.REFINE_FX; if (rl && FX) FX.under(MC.x, MC.y, 46, rl, now); try { itemIcon(main.id, MC.x, MC.y, 46); } catch (e) {} if (rl && FX) FX.slot(MCR.x, MCR.y, MCR.w, MCR.h, rl, now); if (window.GEAR_TIP) GEAR_TIP.hot(main.id, MCR);
      ctx.font = `400 22px ${BR()}`; const nm = fitW(ITEM_DB[main.id].name, 250); T(nm, MC.x, MCR.y + MCR.h + 22, 22, window.GEAR_COL(main.id) || C.gold2, BR(), 400, 'center'); }
    else { ctx.save(); ctx.globalAlpha = .55 + .2 * Math.sin(now / 400); T('点这里选主装备', MC.x, MC.y, 17, C.gold2, KAI(), 600, 'center'); ctx.restore(); }
    // 3. 副装备
    for (let i = 0; i < 3; i++) { const r = SCR(i), id = f.subs[i]; if (id && ITEM_DB[id]) { try { itemIcon(id, r.x + r.w / 2, r.y + r.h / 2, 30); } catch (e) {} if (window.GEAR_TIP) GEAR_TIP.hot(id, r); }
      else if (main) T('＋', r.x + r.w / 2, r.y + r.h / 2, 30, 'rgba(232,199,122,.55)', KAI(), 400, 'center'); }
    // 4. 护灵符格
    { const nW = have(FUSE.WARD), im = art('hulingfu'), c = { x: WR.x + WR.w / 2, y: WR.y + WR.h / 2 }; ctx.save(); if (!f.ward) ctx.globalAlpha *= nW ? .75 : .35;
      if (f.ward) { const g = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, 70); g.addColorStop(0, 'rgba(255,214,120,.45)'); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, 72, 0, 7); ctx.fill(); }
      if (im) ctx.drawImage(im, c.x - 42, c.y - 42, 84, 84); else try { itemIcon(FUSE.WARD, c.x, c.y, 34); } catch (e) {} ctx.restore();
      if (nW) { ctx.font = `700 16px ${NUM()}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; textOutline('×' + nW, WR.x + WR.w - 4, WR.y + 12, C.gold2, 'rgba(6,14,19,.92)', 4); }
      const wt = f.ward ? '已贴上 · 再点取下' : nW ? '点一下贴上' : armed('buyw') ? '再点一次 · 买下' : '点一下买一张 · ' + FUSE.WARD_PRICE + ' 灵石';
      ctx.font = `600 16px ${KAI()}`; T(fitW(wt, 280), c.x + 50, 466, 16, f.ward ? '#ffd75a' : armed('buyw') ? C.gold2 : C.sub, KAI(), 600, 'center'); }
    // r498 定魄香：小圆格，点了点上（这一炉合砸的机会减半），没有就点两下买一支
    { const nD = have(FUSE.DP), c = { x: DPR.x + DPR.w / 2, y: DPR.y + DPR.h / 2 }, on = f.dp && nD > 0; ctx.save();
      ctx.fillStyle = 'rgba(8,18,24,.72)'; ctx.beginPath(); ctx.arc(c.x, c.y, 31, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = on ? '#e8c77a' : 'rgba(200,170,110,.5)'; ctx.stroke();
      if (on) { const g = ctx.createRadialGradient(c.x, c.y, 6, c.x, c.y, 50); g.addColorStop(0, 'rgba(255,150,90,.4)'); g.addColorStop(1, 'rgba(255,150,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, 50, 0, 7); ctx.fill(); }
      if (!on) ctx.globalAlpha *= nD ? .8 : .4; try { itemIcon(FUSE.DP, c.x, c.y, 22); } catch (e) {} ctx.restore();
      if (nD) { ctx.font = `700 14px ${NUM()}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; textOutline('×' + nD, DPR.x + DPR.w + 4, DPR.y + 6, C.gold2, 'rgba(6,14,19,.92)', 4); }
      T('定魄香', c.x, DPR.y + DPR.h + 14, 14, on ? '#ffb98a' : C.sub, KAI(), 600, 'center');
      T(on ? '已点 · 砸的机会减半' : nD ? '点一支' : armed('buyd') ? '再点 · 买' : FUSE.DP_PRICE + ' 灵石', c.x, DPR.y + DPR.h + 32, 12, on ? '#ffb98a' : armed('buyd') ? C.gold2 : C.dim || C.sub, KAI(), 500, 'center'); }
    // 5. 结果对比表
    if (f.res) { const R0 = f.res, b = R0.before, a = R0.res, gB = XIAN[R0.id] ? 6 : gradeByCount(b.s.length + b.k + (b.ly ? 1 : 0)), gA = gradeOf(R0.id), tier = Math.max(1, G6.tierOf(R0.id) || 1);
      if (window.GEAR_TIP && ITEM_DB[R0.id]) GEAR_TIP.hot(R0.id, { x: L4.after[0], y: L4.after[1] - 34, w: L4.after[2], h: L4.after[3] + 34 }, { tap: true });   // 11-30：手机点一下就弹   // 11-29：合完右边「合成后」那一栏，按住 / 悬停也看得到这件的属性
      cellText('before', 0, GRADES[gB][0] + '装 · ' + b.k + ' 孔', GRADES[gB][1]); cellText('after', 0, GRADES[gA][0] + '装 · ' + a.k + ' 孔' + (a.k !== b.k ? (a.k > b.k ? ' ▲' : ' ▼') : ''), GRADES[gA][1]);
      if (!b.s.length) cellText('before', 1, '没有副属性', C.dim); lineCells('before', 1, b.s, ln => a.lost.includes(ln) ? ['✕ ', C.red] : null);
      if (!a.s.length) cellText('after', 1, '没有副属性', C.dim); const gl = a.gained.slice(), seen = {}; lineCells('after', 1, a.s, ln => { seen[ln] = (seen[ln] || 0) + 1; const tot = a.s.filter(x => x === ln).length, gn = gl.filter(x => x === ln).length; return seen[ln] > tot - gn ? ['＋ ', C.green] : isTop(ln, tier) ? ['极 ', '#ffd75a'] : null; });
      if (a.ly && LYI[a.ly]) { const li = art('ly_' + a.ly), q = cell('after', 7); if (li) ctx.drawImage(li, q.x - 2, q.y - 15, 30, 30); cellText('after', 7, (li ? '　　' : '') + '灵韵' + LYI[a.ly].n, '#ffd75a'); }
      cellText('after', 8, a.fail ? '没合好' : a.newLy ? '多了灵韵！' : '合成了', a.fail ? C.red : a.newLy ? '#ffd75a' : C.green, 16); }
    else if (main) { const r = recLike(main.id), tier = Math.max(1, G6.tierOf(main.id) || 1), sr = subs.map(recLike), Tk = Math.min(3, r.k || 0) + sr.reduce((a, q) => a + Math.min(3, q.k || 0), 0);
      const g0 = gradeOf(main.id); cellText('before', 0, GRADES[g0][0] + '装 · ' + socksOf(main.id) + ' 孔', GRADES[g0][1]);
      if (!linesOf(main.id).length) cellText('before', 1, '没有副属性', C.dim); lineCells('before', 1, linesOf(main.id), ln => isTop(ln, tier) ? ['最大 ', '#ffd75a'] : null);   // 极品那条挂个「极」字（合成时一定留下）
      if (r.ly && LYI[r.ly]) cellText('before', 7, '灵韵' + LYI[r.ly].n, '#ffd75a');
      if (!subs.length) { cellText('after', 0, '待合成', C.dim); cellText('after', 1, '先放副装备', C.dim); }
      else { const pf = failP(sr, f.dp && have(FUSE.DP) > 0), pool = {}; for (const q of sr) for (const l of q.s || []) { const [k, v] = CR.parse(l); if (CR.allow(ITEM_DB[main.id].slot, l)) pool[k] = Math.max(pool[k] || 0, v); }
        cellText('after', 0, '这一炉', C.sub); cellText('after', 1, '成功约' + '零一二三四五六七八九十'[Math.floor((1 - pf) * 10 + 1e-9)] + '成', pf >= .3 ? C.red : pf >= .15 ? '#d9b46a' : C.green);
        cellText('after', 2, '孔合计 ' + Tk, '#cfe0f0'); cellText('after', 3, '最多合出三孔', C.sub, 13); cellText('after', 4, '带来 ' + Object.keys(pool).length + ' 条副属性', C.text);
        cellText('after', 5, f.ward ? '护灵符：原有不丢、最大必进' : linesOf(main.id).some(l => isTop(l, tier)) ? '「最大」的必留' : '每条都要摇', f.ward ? '#ffd75a' : C.sub); } }
    // 6. 左下：铸剑师的话 / 提示 / 价钱
    { const sy = K.saying(now), fee = main ? FUSE.FEE[Math.min(2, Math.max(1, G6.tierOf(main.id) || 1))] : 0;
      const tip = sy ? K.smith() + '：' + UI.say : !main ? '点中间的大格子选一件主装备，再点下面三个小格子放同部位的副装备（一到三件）。副属性和孔都有机会合到主装备上，最多五属三孔；合砸了会丢东西。' : !subs.length ? '点下面三个小格子放副装备。副装备越好、越多，越不容易合砸。点主装备那格可以换。' : '这一炉要 ' + fee + ' 灵石炭火钱。点副装备那格可以拿下来。';
      ctx.font = `500 ${sy ? 17 : 16}px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = sy ? C.gold2 : C.sub; wrap(tip, 74, 510, 300, 26, 4);
      // 剥离（11-28 夜）：左下角一个按钮，点开一张单子挑抽哪一条
      if (main) btn(B_STRIP, '剥离副属性', linesOf(main.id).length ? 'n' : 'd', 16); }
    // 7. 按钮
    { const ng = H().gold || 0, fee = main ? FUSE.FEE[Math.min(2, Math.max(1, G6.tierOf(main.id) || 1))] : 0, ok = main && subs.length && ng >= fee, ar = armed('fuse');
      if (ar) { ctx.save(); const g = ctx.createRadialGradient(B_FUSE.x + B_FUSE.w / 2, B_FUSE.y + B_FUSE.h / 2, 10, B_FUSE.x + B_FUSE.w / 2, B_FUSE.y + B_FUSE.h / 2, 160); g.addColorStop(0, `rgba(255,214,120,${.35 + .15 * Math.sin(now / 160)})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(B_FUSE.x - 40, B_FUSE.y - 30, B_FUSE.w + 80, B_FUSE.h + 60); ctx.restore(); }
      if (!panelLayer('panel_button', ok ? 1 : .4)) btn(B_FUSE, '合　成', ok ? (ar ? 'p' : 'n') : 'd', 19);
      const cap = !main ? '' : !subs.length ? '先放副装备' : ng < fee ? '灵石不够（要 ' + fee + '）' : ar ? '再点一次 · 开炉' : '灵石 ' + fee;
      if (cap) T(cap, B_FUSE.x + B_FUSE.w / 2, B_FUSE.y + B_FUSE.h + 16, 15, ar ? C.gold2 : ng < fee && subs.length ? C.red : C.sub, KAI(), 600, 'center');
      if (f.res) { const can = f.snap && !f.snap.used, mid = rareFor(false); btn(B_REDO, !can ? '回炉用过了' : !mid ? '回炉要珍稀料' : armed('redo') ? '再点 · 回炉' : '回炉 · ' + ITEM_DB[mid].name, can && mid ? (armed('redo') ? 'p' : 'n') : 'd', 16);
        const hl = art('huilu'); if (hl && can && mid) ctx.drawImage(hl, B_REDO.x - 6, B_REDO.y - 8, 60, 60);
        const nU = have(FUSE.UNDO), cu = f.snap && !f.snap.undone; btn(B_UNDO, !cu ? '已撤回' : !nU ? '溯洄玉 · 没有' : armed('undo') ? '再点 · 撤回这一炉' : '溯洄玉 · 撤回（' + nU + '）', cu && nU ? (armed('undo') ? 'p' : 'n') : 'd', 15); } }
    // 8. 合成那一下的光（Codex 的帧序列：成功按合出来的颜色，失败散灰；18 帧 0.6 秒，盖在主装备上）
    if (f.fx) { const t = now - f.fx.t, im = art(f.fx.ok ? 'fx_ok_' + f.fx.g : 'fx_fail');
      if (!clip(im, f.fx.ok ? CLIP.ok : CLIP.fail, t, MC.x, MC.y, 300, false) && t < 700 && !im) { const k = t / 700, c = f.fx.ok ? '255,216,120' : '220,60,40'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(MC.x, MC.y, 4, MC.x, MC.y, 150 * (.4 + .8 * k)); g.addColorStop(0, `rgba(${c},${.85 * (1 - k)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(MC.x, MC.y, 170, 0, 7); ctx.fill(); ctx.restore(); } }
    // 9. 挑装备的单子、剥离的单子盖在最上面
    if (f.pick != null) drawPicker(now, f); else if (f.strip && main) drawStrip(now, f); else f.strip = false; }
  // ---- 剥离的单子 ----
  const B_STRIP = { x: 84, y: 620, w: 236, h: 46 }, SP = { x: 290, y: 132, w: 700, h: 520 };
  const spR = i => ({ x: SP.x + 40, y: SP.y + 182 + i * 48, w: SP.w - 80, h: 42 }), SP_GO = { x: SP.x + 40, y: SP.y + SP.h - 62, w: 320, h: 46 }, SP_CLOSE = { x: SP.x + SP.w - 190, y: SP.y + SP.h - 62, w: 150, h: 46 };
  function drawStrip(now, f) { const id = f.main.id, ls = linesOf(id), t = tierOfId(id), fee = stripFee(id), ns = have(SAND), ng = H().gold || 0; if (f.sx && !ls.includes(f.sx)) f.sx = null; if (window.GEAR_TIP) GEAR_TIP.hotClear();   // 11-29：抽副属性那一层盖住了底下的格子，底下登记的不算
    ctx.save(); ctx.fillStyle = 'rgba(3,8,12,.74)'; ctx.fillRect(0, TOPY, 1280, 720 - TOPY); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(9,17,23,.97)'; ctx.fillRect(SP.x + 4, SP.y + 4, SP.w - 8, SP.h - 8); ctx.restore();   // 底下先垫一层实色：面板图是半透明的，后面合成页的字会透上来
    D('panel_well_9', SP.x, SP.y, SP.w, SP.h); ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(214,180,110,.7)'; ctx.strokeRect(SP.x + 3, SP.y + 3, SP.w - 6, SP.h - 6); ctx.restore();
    try { itemIcon(id, SP.x + 62, SP.y + 58, 30); } catch (e) {}
    ctx.font = `400 26px ${BR()}`; const nm = fitW(ITEM_DB[id].name, 300); T(nm, SP.x + 108, SP.y + 46, 26, window.GEAR_COL(id) || C.gold2, BR(), 400); const nw = ctx.measureText(nm).width; T('剥离 · ' + gradeWord(id), SP.x + 120 + nw, SP.y + 48, 17, C.sub, KAI(), 600);
    ctx.font = `500 15px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.sub;
    wrap('指定抽掉一条副属性：不会失败，一回只抽一条；主属性和灵韵抽不了。抽掉以后颜色往下落，空出来的位置，合成时能从副装备继承一条新的。', SP.x + 34, SP.y + 108, SP.w - 68, 22, 2);
    T('每回：剥灵砂 ×1（身上 ' + ns + '）　灵石 ' + fee + '（身上 ' + ng + '）', SP.x + 34, SP.y + 160, 16, ns > 0 && ng >= fee ? C.green : C.red, KAI(), 600);
    if (!ls.length) T('这一件没有副属性可抽。', SP.x + SP.w / 2, SP.y + 260, 19, C.sub, KAI(), 500, 'center');
    ls.slice(0, 5).forEach((ln, i) => { const r = spR(i), on = f.sx === ln; D(on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h); const top = isTop(ln, t);
      T(CR.lineText(ln), r.x + 22, r.y + r.h / 2, 18, lineCol(ln), KAI(), 700); if (top) { ctx.font = `700 18px ${KAI()}`; T('最大', r.x + 40 + ctx.measureText(CR.lineText(ln)).width, r.y + r.h / 2 + 1, 15, '#ffd75a', KAI(), 700); }   // 「极品」紧跟在那一条后面
      if (on) T('抽掉这一条 → ' + GRADES[gradeByCount(countOf(id) - 1)][0] + '装', r.x + r.w - 18, r.y + r.h / 2, 16, C.gold2, KAI(), 600, 'right'); });
    if (K.saying(now)) { ctx.font = `500 15px ${KAI()}`; T(fitW(K.smith() + '：' + UI.say, SP.w - 68), SP.x + 34, SP.y + 438, 15, C.gold2, KAI(), 500); }
    const ok = f.sx && ns > 0 && ng >= fee, ar = armed('strip');
    btn(SP_GO, !f.sx ? '先点一条' : ns <= 0 ? '没有剥灵砂' : ng < fee ? '灵石不够' : ar ? '再点一次 · 抽掉' : '抽掉这一条', ok ? (ar ? 'p' : 'n') : 'd', 18); btn(SP_CLOSE, '不剥了', 'n', 17); }
  function tapStrip(tp, f) { const id = f.main.id, ls = linesOf(id);
    if (inR(tp, SP_CLOSE) || !inR(tp, SP)) { f.strip = false; f.sx = null; UI.arm = null; snd('ui_click'); return; }
    for (let i = 0; i < Math.min(5, ls.length); i++) if (inR(tp, spR(i))) { if (f.sx !== ls[i]) { f.sx = ls[i]; UI.arm = null; snd('ui_click'); } return; }
    if (!inR(tp, SP_GO) || !f.sx) return; const fee = stripFee(id);
    if (have(SAND) <= 0) { speak('要一颗剥灵砂。王铁匠那儿有卖，小妖身上偶尔也掉。'); snd('ui_cancel'); return; } if ((H().gold || 0) < fee) { speak('这一回要 ' + fee + ' 灵石。'); snd('ui_cancel'); return; }
    if (!armed('strip')) { arm('strip'); snd('ui_click'); return; } UI.arm = null;
    const r = strip(f.main, f.sx); if (r.err) { speak(r.err === 'sand' ? '剥灵砂没了。' : r.err === 'gold' ? '灵石不够。' : '这一条已经不在了。'); snd('ui_cancel'); return; }
    f.main = { id: r.id, who: f.main.who }; f.sx = null; f.res = null; K.burst(MC.x, MC.y, WX5.GEAR[r.id] || 'jin', .8); snd('sfx_sword_ring', .55);
    speak('抽掉了「' + CR.lineText(r.ln) + '」。' + (r.g1 < r.g0 ? GRADES[r.g0][0] + '装落到' + GRADES[r.g1][0] + '装。' : '') + '空位合成时能接一条新的。');
    if (!linesOf(r.id).length) f.strip = false; }
  function fuseSpeech(r) { const a = r.res, g = gradeOf(r.id);
    if (a.fail) return (a.lost.length || a.lostK ? '火候没压住——' + (a.lost.length ? '「' + CR.lineText(a.lost[0]) + '」散了' : '') + (a.lost.length && a.lostK ? '，' : '') + (a.lostK ? '还闭了一个孔' : '') + '。' : '火候没压住，白烧了一炉，好在主装备没伤着。') + '副装备好些、多放几件，就不容易砸。';
    if (a.newLy) return '……五属三孔合齐那一下，炉里多出一缕灵韵「' + LYI[a.ly].n + '」。金装。这辈子我也没见过几回。';
    if (g === 5) return '五属三孔，红装。再往上，就看天意了。';
    // 同一条数值涨了的（比如副装备上那条更高，取了高的）也说一声，不然「没合进新的」听着像白合
    const up = recOf(r.id) ? linesOf(r.id).filter(ln => { const [k, v] = CR.parse(ln), o = (r.before.s || []).find(x => CR.parse(x)[0] === k); return o && v > CR.parse(o)[1]; }).length : 0;
    return (a.gained.length ? '合进来 ' + a.gained.length + ' 条' : '没合进新的') + (up ? '，' + up + ' 条数值往上涨了' : '') + (a.lost.length ? '，散了 ' + a.lost.length + ' 条' : '') + (a.k > (r.before.k || 0) ? '，多开了 ' + (a.k - r.before.k) + ' 个孔' : a.k < (r.before.k || 0) ? '，闭了 ' + (r.before.k - a.k) + ' 个孔' : '') + '。' + (a.lost.length && !r.snap.ward ? '想稳当，下回贴张护灵符。' : ''); }
  const fxOf = (r) => ({ ok: !r.res.fail, g: Math.max(0, gradeOf(r.id)), t: performance.now() });
  function tapFuse(tp) { const f = FU(), main = f.main && ITEM_DB[f.main.id] ? f.main : null;
    if (f.pick != null) { tapPicker(tp, f); return; }
    if (f.strip && main) { tapStrip(tp, f); return; }
    if (main && inR(tp, B_STRIP)) { if (!linesOf(main.id).length) { speak('这一件没有副属性可抽。'); snd('ui_cancel'); return; } f.strip = true; f.sx = null; UI.arm = null; snd('ui_click'); return; }
    if (inR(tp, MCR)) { f.pick = 'main'; f.pp = 0; UI.arm = null; snd('ui_click'); return; }
    for (let i = 0; i < 3; i++) if (inR(tp, SCR(i))) { if (!main) { speak('先选主装备（中间那个大格子）。'); snd('ui_cancel'); return; }
      if (f.subs[i]) { f.subs[i] = null; f.res = null; UI.arm = null; snd('ui_click'); return; } f.pick = i; f.pp = 0; UI.arm = null; snd('ui_click'); return; }
    if (inR(tp, { x: DPR.x - 8, y: DPR.y - 8, w: DPR.w + 16, h: DPR.h + 46 })) { if (have(FUSE.DP) > 0) { f.dp = !f.dp; snd('ui_click'); if (f.dp && !F().r498_dptip) { F().r498_dptip = 1; speak('点上定魄香，炉火不跳——这一炉合砸的机会减半。'); } return; }
      if ((H().gold || 0) < FUSE.DP_PRICE) { speak('一支定魄香 ' + FUSE.DP_PRICE + ' 灵石。'); snd('ui_cancel'); return; }
      if (!armed('buyd')) { arm('buyd'); snd('ui_click'); return; } UI.arm = null; H().gold -= FUSE.DP_PRICE; addItem(FUSE.DP, 1); f.dp = true; snd('ui_confirm'); speak('拿好。点上它，这一炉不容易砸。'); return; }
    if (f.res && inR(tp, B_UNDO)) { if (!f.snap || f.snap.undone) { speak('这一炉已经撤回过了。'); snd('ui_cancel'); return; } if (have(FUSE.UNDO) <= 0) { speak('撤回要一枚溯洄玉。九曜试炼、万妖塔的首领身上有，我这儿也收着几枚。'); snd('ui_cancel'); return; }
      if (!armed('undo')) { arm('undo'); snd('ui_click'); return; } UI.arm = null; const u = undo(f.snap); if (u.err) { speak(u.err === 'back' ? '退回来的珠子少了几颗，撤不回去。' : '撤不回去。'); snd('ui_cancel'); return; }
      f.main = { id: u.id, who: f.snap.who }; f.subs = [0, 1, 2].map(i => u.subs[i] || null); f.res = null; f.fx = null; f.snap = null; snd('sfx_sword_ring', .5); try { K.burst(MC.x, MC.y, 'shui', .7); } catch (e) {}
      speak('炉火倒着走了一回——主装备回到合成前，副装备也都还在。想好了再合。'); return; }
    if (inR(tp, { x: WR.x - 20, y: WR.y - 20, w: WR.w + 140, h: WR.h + 80 })) { if (have(FUSE.WARD) > 0) { f.ward = !f.ward; snd('ui_click'); return; }
      if ((H().gold || 0) < FUSE.WARD_PRICE) { speak('一张护灵符 ' + FUSE.WARD_PRICE + ' 灵石。'); snd('ui_cancel'); return; }
      if (!armed('buyw')) { arm('buyw'); snd('ui_click'); return; } UI.arm = null; H().gold -= FUSE.WARD_PRICE; addItem(FUSE.WARD, 1); f.ward = true; snd('ui_confirm'); speak('拿好。贴上它，主装备原有的副属性一条也散不了。'); return; }
    if (f.res && inR(tp, B_REDO)) { if (!f.snap || f.snap.used) { speak('回炉只能一回。'); snd('ui_cancel'); return; } const mid = rareFor(false); if (!mid) { speak('回炉要一样珍稀料（头目、妖王身上的）。'); snd('ui_cancel'); return; }
      if (!armed('redo')) { arm('redo'); snd('ui_click'); return; } UI.arm = null; const before = f.res.before, r = redo(f.snap); if (r.err) { speak(r.err === 'back' ? '退回去的珠子不见了，回不了炉。' : '回不了炉。'); snd('ui_cancel'); return; }
      f.res = { id: r.id, res: r.res, before, snap: f.snap }; f.fx = fxOf(f.res); snd('sfx_sword_ring', .6); speak('拿' + ITEM_DB[r.mat].name + '垫着回了一炉。' + fuseSpeech(f.res)); return; }
    if (!inR(tp, B_FUSE)) return; if (!main) { speak('先点中间的大格子选主装备。'); snd('ui_cancel'); return; } const subs = f.subs.filter(Boolean); if (!subs.length) { speak('下面三格至少放一件副装备。'); snd('ui_cancel'); return; }
    const fee = FUSE.FEE[Math.min(2, Math.max(1, G6.tierOf(main.id) || 1))]; if ((H().gold || 0) < fee) { speak('炭火钱不够，要 ' + fee + ' 灵石。'); snd('ui_cancel'); return; }
    if (f.ward && have(FUSE.WARD) <= 0) f.ward = false; if (f.dp && have(FUSE.DP) <= 0) f.dp = false;
    if (!armed('fuse')) { arm('fuse'); snd('ui_click'); if (subs.some(s => refLv(s) > 0)) speak('副装备上的强化会跟着它一起没了，想好了再点。'); return; }
    UI.arm = null; const r = fuse(main, subs, f.ward, f.dp); if (r.err) { speak(r.err === 'gold' ? '炭火钱不够。' : r.err === 'ward' ? '护灵符没了。' : '东西不齐了。'); snd('ui_cancel'); return; }
    f.main = { id: r.id, who: main.who }; f.subs = [null, null, null]; if (f.ward && have(FUSE.WARD) <= 0) f.ward = false; if (f.dp && have(FUSE.DP) <= 0) f.dp = false; f.res = { id: r.id, res: r.res, before: r.before, snap: r.snap }; f.snap = r.snap; f.fx = fxOf(f.res);
    if (r.res.fail) { try { S.flash = .2; S.flashColor = '#7a2a1a'; S.shake = 6; playSnd('sfx_hurt', .5); } catch (e) {} }
    else { if (gradeOf(r.id) >= 5) K.burst(MC.x, MC.y, 'jin', 1.4); try { S.flash = .18; S.flashColor = '#ffe9b8'; playSnd('jingle_levelup', .45); } catch (e) {} snd('sfx_sword_ring', .6); }
    speak(fuseSpeech(f.res) + (have(FUSE.UNDO) > 0 && !F().r498_utip ? (F().r498_utip = 1, '若是不合心意，用溯洄玉撤回重来便是。') : '')); }
  const FUSE_UI = { MCR, SCR, WR, B_FUSE, B_REDO, B_UNDO, DPR, PK, pkR, PK_CLOSE, pickList: () => pickList(FU()), FU };   // 给测试脚本点格子用


  // ================= 强化（按件记；+5 多一条；挪强化只许同档、往高一档掉两级）=================
  const MAXLV = K.MAXLV, RATE = K.RATE, B_REF = K.B_REF, B_MOVE = K.B_MOVE;
  const tierOf2 = id => Math.max(1, Math.min(2, G6.tierOf(id) || K.gearTier(id)));
  const moveTo = (src, lv, to) => { const a = tierOf2(src), b = tierOf2(to); return b === a ? lv : b === a + 1 ? Math.max(0, lv - 2) : -1; };   // 挪过去是几级；-1 = 挪不了
  const canMove = (src, e) => !!src && e && e.id !== src && ITEM_DB[e.id] && ITEM_DB[e.id].slot === ITEM_DB[src].slot && e.id !== 'a_liuyun' && moveTo(src, refLv(src), e.id) > refLv(e.id);
  function drawRefine(now) { const mv = UI.mv && ITEM_DB[UI.mv] && refLv(UI.mv) > 0 ? UI.mv : (UI.mv = null), sel = UI.gsel && ITEM_DB[UI.gsel] ? UI.gsel : null;
    drawList(mv ? '挪到哪一件上' : '强化哪一件', { sel: e => e.id === sel && (UI.gwho === undefined || e.who == UI.gwho), dim: e => mv && e.id !== mv && !canMove(mv, e), badge: e => { const l = refLv(e.id); return mv ? (e.id === mv ? '+' + l : canMove(mv, e) ? '可' : '') : (l ? '+' + l : ''); } });
    D('panel_well_9', GD.x, GD.y, GD.w, GD.h);
    if (!sel) { infoWrap('点左边的一件装备。每强化一级，这件装备的各项主属性加一成半，最高 +5；到 +5 另给一条：兵器、护腕、饰品「会心 +3」，衣甲、鞋履「减伤 +3」。练气档用淬灵砂，凝丹档用淬灵晶：强化到第几级用几份。前三级必成；+4 七成、+5 五成，不成只损材料。强化按件记：店里买的两件，强化一件就只涨那一件。换了新装备可以把强化挪过去——同一档原样挪，往高一档挪掉两级。', GD.y + 44, 8); return; }
    head(sel); const l = refLv(sel), it = ITEM_DB[sel], ng = H().gold || 0, y1 = GD.y + 168;
    if (sel === 'a_liuyun') { T('流云仙衣不用强化。', GD.x + 30, y1, 20, C.gold2, KAI(), 600); infoWrap('它跟着叶孤星的修为自己长：防御、气血永远是同一档最好的衣服那么强，还多一点。', y1 + 40, 3); if (K.saying(now)) T(K.smith() + '：' + UI.say, GD.x + 30, GD.y + GD.h - 100, 16, C.gold2); return; }
    if (mv) { const lv = refLv(mv), e = { id: sel }, ok = canMove(mv, e), to = ok ? moveTo(mv, lv, sel) : 0, fee = ok ? K.moveFee(sel, to) : 0;
      ctx.font = `600 20px ${KAI()}`; T(fitW('把「' + ITEM_DB[mv].name + '」的强化挪过来', GD.w - 60), GD.x + 30, y1, 20, C.gold2, KAI(), 600);
      if (sel === mv) T('点左边另一件' + (SLOT_CN[it.slot] || '装备') + '（右上角标着「可」的）。同一档原样挪，往高一档挪掉两级。', GD.x + 30, y1 + 40, 16, C.sub);
      else if (!ok) T(it.slot !== ITEM_DB[mv].slot ? '部位不一样，挪不过来。' : moveTo(mv, lv, sel) < 0 ? '挪强化只许同一档，或往高一档挪（掉两级）。' : '这一件的强化不比挪过来的低，用不着挪。', GD.x + 30, y1 + 40, 17, C.red);
      else { T('这一件：+' + l + '　→　+' + to + (to < lv ? '（往高一档挪，掉两级）' : ''), GD.x + 30, y1 + 44, 22, C.green, NUM(), 700); T('「' + baseName(mv) + '」回到 +0', GD.x + 30, y1 + 84, 17, C.sub); T('灵石 ' + ng + ' / ' + fee, GD.x + 30, y1 + 118, 17, ng >= fee ? C.green : C.red, NUM(), 600); }
      if (K.saying(now)) T(K.smith() + '：' + UI.say, GD.x + 30, GD.y + GD.h - 100, 16, C.gold2);
      btn(B_MOVE, '不挪了', 'n', 18); if (ok) btn(B_REF, ng < fee ? '灵石不够' : armed('mv') ? '再点一次 · 挪过来' : '挪到这一件', ng < fee ? 'd' : armed('mv') ? 'p' : 'n', 18); return; }
    if (l >= MAXLV) { const [pk, pv] = PLUS5(it.slot); T('已经到 +' + MAXLV + '，再敲就碎了。', GD.x + 30, y1, 19, C.gold2, KAI(), 600); T('+5 加成：' + CR.subText(pk, pv), GD.x + 30, y1 + 36, 17, C.green, KAI(), 600); if (K.saying(now)) T(K.smith() + '：' + UI.say, GD.x + 30, GD.y + GD.h - 100, 16, C.gold2); btn(B_REF, '把强化挪走', 'n', 18); return; }
    const c = K.refCost(sel, l), hv = c.mat ? have(c.mat) : 0;
    T('+' + l + '　→　+' + (l + 1), GD.x + 30, y1, 26, C.gold2, NUM(), 700);
    const nx = K.peekNext(sel, l); let y = y1 + 44; for (const k of KEYS) { const v = it[k]; if (!v || v <= 0) continue; T(K.STAT_NAME[k], GD.x + 30, y, 17, C.sub); T(String(v), GD.x + 100, y, 19, C.text, NUM(), 700); T('→', GD.x + 150, y, 17, C.sub); T(String(nx[k]), GD.x + 186, y, 19, C.green, NUM(), 700); y += 30; }
    if (l + 1 >= MAXLV) { const [pk, pv] = PLUS5(it.slot); T('到 +5 另加：' + CR.subText(pk, pv), GD.x + 30, y + 4, 16, '#ffd75a', KAI(), 600); }
    T('要用的料', GD.x + 330, y1, 17, C.sub);
    if (c.mat) { try { itemIcon(c.mat, GD.x + 356, y1 + 54, 26); } catch (e) {} T(ITEM_DB[c.mat].name + ' ×' + c.n, GD.x + 396, y1 + 46, 19, C.text, KAI(), 600); T('身上有 ' + hv, GD.x + 396, y1 + 72, 15, hv >= c.n ? C.green : C.red, KAI(), 500); }
    T('灵石 ' + ng + ' / ' + c.gold, GD.x + 330, y1 + 120, 17, ng >= c.gold ? C.green : C.red, NUM(), 600); T('成功率 ' + Math.round(RATE[l] * 100) + '%' + (RATE[l] < 1 ? '（不成只损材料）' : ''), GD.x + 330, y1 + 152, 17, RATE[l] < 1 ? '#d9b46a' : C.text);
    if (K.saying(now)) { ctx.font = `500 16px ${KAI()}`; T(fitW(K.smith() + '：' + UI.say, GD.w - 60), GD.x + 30, GD.y + GD.h - 100, 16, C.gold2); }
    if (l > 0) btn(B_MOVE, '把强化挪走', 'n', 17);
    if (!c.mat || hv < c.n) btn(B_REF, '料不够', 'd', 18); else if (ng < c.gold) btn(B_REF, '灵石不够', 'd', 18); else btn(B_REF, armed('ref') ? '再点一次 · 下锤' : '强　化', armed('ref') ? 'p' : 'n'); }
  function tapRefine(tp) { const mv = UI.mv && ITEM_DB[UI.mv] && refLv(UI.mv) > 0 ? UI.mv : (UI.mv = null); const e = tapList(tp);
    if (e && e !== true) { if (UI.gsel !== e.id || UI.gwho != e.who) { UI.gsel = e.id; UI.gwho = e.who; UI.arm = null; UI.say = ''; snd('ui_click'); } return; } if (e === true) return;
    const sel = UI.gsel && ITEM_DB[UI.gsel] ? UI.gsel : null; if (!sel || sel === 'a_liuyun') return; const l = refLv(sel), bx = GD.x + 66, by = GD.y + 70;
    if (mv) { if (inR(tp, B_MOVE)) { UI.mv = null; UI.arm = null; snd('ui_click'); return; } if (!inR(tp, B_REF) || !canMove(mv, { id: sel })) return; const lv = refLv(mv), to = moveTo(mv, lv, sel), fee = K.moveFee(sel, to);
      if ((H().gold || 0) < fee) { speak('挪一回要 ' + fee + ' 灵石的炭火钱。'); snd('ui_cancel'); return; } if (!armed('mv')) { arm('mv'); snd('ui_click'); return; }
      UI.arm = null; const dst = split(sel, UI.gwho); H().gold -= fee; const from = baseName(mv); CR.setRefine(mv, 0); CR.setRefine(dst, to); UI.mv = null; UI.gsel = dst; K.burst(bx, by, WX5.GEAR[dst] || 'jin', .9); snd('sfx_sword_ring', .6); try { S.flash = .18; S.flashColor = '#ffe9b8'; } catch (er) {}
      speak(to < lv ? '挪好了。往高一档挪，火候散了两成，到 +' + to + '。' : '挪好了。「' + from + '」上的火候，原样到了这一件上。'); return; }
    if (inR(tp, B_MOVE) && l > 0 && l < MAXLV) { UI.mv = sel; UI.arm = null; UI.say = ''; snd('ui_click'); return; }
    if (!inR(tp, B_REF)) return; if (l >= MAXLV) { UI.mv = sel; UI.arm = null; UI.say = ''; snd('ui_click'); return; }
    const c = K.refCost(sel, l), hv = c.mat ? have(c.mat) : 0; if (!c.mat || hv < c.n) { speak((c.mat ? ITEM_DB[c.mat].name : '淬灵') + '不够，这一级要 ' + c.n + ' 份。' + (c.tier >= 2 ? '头目、妖王身上多，凝丹的妖物偶尔也掉。' : '练气的妖物身上有，铁匠铺也卖。')); snd('ui_cancel'); return; } if ((H().gold || 0) < c.gold) { speak('炭火钱不够。'); snd('ui_cancel'); return; }
    if (!armed('ref')) { arm('ref'); snd('ui_click'); return; }
    UI.arm = null; const id = split(sel, UI.gwho); UI.gsel = id; CR.take(c.mat, c.n); H().gold -= c.gold; snd('sfx_sword_ring', .7);
    if (rnd() < RATE[l]) { CR.setRefine(id, l + 1); K.burst(bx, by, WX5.GEAR[id] || 'jin', .9); try { S.flash = .2; S.flashColor = '#ffe9b8'; playSnd('jingle_levelup', .45); } catch (e2) {} speak('成了，+' + (l + 1) + '。' + (l + 1 >= MAXLV ? '到头了——这一件多了一条「' + CR.subText(...PLUS5(ITEM_DB[id].slot)) + '」。' : '')); }
    else { try { S.flash = .18; S.flashColor = '#7a2a1a'; S.shake = 6; playSnd('sfx_hurt', .5); } catch (e2) {} speak('火候差了一点。料和炭钱没了，东西没坏，还是 +' + l + '。'); } }

  // ================= 镶嵌（灵窍里镶灵珠 / 珍稀料：加副属性）=================
  const skR = i => ({ x: GD.x + 30 + i * 142, y: GD.y + 146, w: 130, h: 124 }), B_OFF = { x: GD.x + 470, y: GD.y + 182, w: 210, h: 50 };
  const gmR = i => ({ x: GD.x + 22 + (i % 4) * 170, y: GD.y + 312 + Math.floor(i / 4) * 66, w: 162, h: 60 }), GPER = 8;
  const GMPG = { prev: { x: GD.x + GD.w - 196, y: GD.y + 280, w: 80, h: 30 }, next: { x: GD.x + GD.w - 106, y: GD.y + 280, w: 80, h: 30 } };
  const B_SET = { x: GD.x + GD.w - 244, y: GD.y + GD.h - 66, w: 224, h: 52 }, B_MERGE = { x: GD.x + GD.w - 244 - 252, y: GD.y + GD.h - 66, w: 240, h: 52 };
  // 行囊里能镶的：灵珠（一样一叠）+ 带着副属性的珍稀料（按那一条分叠）。选了装备时，镶不进这个部位的料不列
  //   r491：最前面是五行灵珠，接着固定值宝石（只列进得了这个部位的），再是五行灵珠一到五级（什么属性都列，不限本命），最后珍稀料
  function invList(slot) { const out = []; if (have(WXG) > 0) out.push({ gid: WXG, el: 'wx', lv: 6, n: have(WXG), tok: 'wx', top: 1 });
    for (const kd in FIX_KIND) for (let t = 3; t >= 0; t--) { const el = fixKey(kd, t); if (!slot || fixFits(el, slot)) for (let lv = 5; lv >= 1; lv--) { const gid = CR.gemId(el, lv), n = have(gid); if (n > 0 && ITEM_DB[gid]) out.push({ gid, el, lv, n, tok: lv > 1 ? el + lv : el, fix: 1, tier: FIXG[el][5] }); } }
    for (const el of ORDER) for (let lv = 5; lv >= 1; lv--) { const gid = CR.gemId(el, lv), n = have(gid); if (n > 0 && ITEM_DB[gid]) out.push({ gid, el, lv, n, tok: lv > 1 ? el + lv : el }); }
    for (const id of RARE()) for (const s of CR.stacks(id)) if (s.ln && (!slot || CR.allow(slot, s.ln))) out.push({ gid: id, mat: 1, ln: s.ln, n: s.n, tok: 'm:' + id + ':' + s.ln }); return out; }
  const needFor = lv => lv >= 4 ? 'tower' : lv >= 2 ? 'rare' : null;   // 合成 lv + 1 级要什么：二合三、三合四要一样珍稀料，四合五要万妖塔的料
  function drawInlay(now) { const sel = UI.gsel && ITEM_DB[UI.gsel] ? UI.gsel : null, slot = sel ? ITEM_DB[sel].slot : null;
    drawList('镶哪一件', { sel: e => e.id === sel && e.who == UI.gwho, badge: e => { const k = socksOf(e.id); return k ? gemsOf(e.id).filter(Boolean).length + '/' + k : ''; }, dim: e => !socksOf(e.id) });
    D('panel_well_9', GD.x, GD.y, GD.w, GD.h); const st = invList(slot), np = Math.max(1, Math.ceil(st.length / GPER)); UI.gmp = Math.min(UI.gmp || 0, np - 1); const cur = st.find(q => q.tok === UI.gsk) || null; if (!cur) UI.gsk = null;
    let curTok = null;
    if (!sel) infoWrap('点左边一件有孔的装备（右上角写着「镶了几颗 / 几个孔」），再点下面的一颗宝石，按「镶上」。攻击、气血、防御三种宝石（各分四阶、每阶一到五级）直接加在人身上，什么招都吃；五行灵珠在兵器、护腕、饰品上是「某系伤害」（只有那一行的招吃得到），在衣甲、鞋履上是「受到某系伤害」少几成；五颗五级灵珠能并成一颗五行灵珠。珍稀料把它身上那一条副属性带进去。换下来的退回行囊。', GD.y + 40, 5);
    else { head(sel); const k = socksOf(sel), gs = gemsOf(sel);
      if (!k) { T('这一件没有孔。', GD.x + 30, GD.y + 176, 19, C.gold2, KAI(), 600); infoWrap('打造时有机会开孔（料多、相生多，开得多）；也可以拿它当主装备去「合成」，把副装备的孔合过来。', GD.y + 212, 2); }
      else { UI.sock = Math.min(UI.sock || 0, k - 1); curTok = gs[UI.sock];
        for (let i = 0; i < k; i++) { const r = skR(i), on = UI.sock === i, g = gs[i]; D(on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h);
          if (g) { try { itemIcon(tokItem(g), r.x + r.w / 2, r.y + 44, 30); } catch (e) {} const q = tokInfo(g, sel); ctx.font = `600 15px ${KAI()}`; T(fitW(q.eff && ctx.measureText(q.eff).width > r.w - 8 && q.short ? q.short : (q.eff || '—'), r.w - 8), r.x + r.w / 2, r.y + 96, 15, q.off ? C.sub : C.green, KAI(), 600, 'center');
            if (q.hint) { ctx.font = `500 12px ${KAI()}`; T(fitW(q.hint, r.w - 8), r.x + r.w / 2, r.y + 114, 12, C.dim, KAI(), 500, 'center'); } }   // r491：跟穿戴者本命对不上的「X系伤害」，灰一点、底下一行小字
          else { const se = art('socket_empty') || R.art('socket_empty'); if (se) ctx.drawImage(se, r.x + r.w / 2 - 34, r.y + 14, 68, 68); else { ctx.save(); ctx.strokeStyle = 'rgba(194,173,120,.5)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 48, 28, 0, 7); ctx.stroke(); ctx.restore(); } T('空孔', r.x + r.w / 2, r.y + 102, 15, C.sub, KAI(), 600, 'center'); } }
        if (curTok) btn(B_OFF, isMatTok(curTok) ? '取下这一样' : '取下这一颗', 'n', 16); } }
    T('行囊里能镶的' + (st.length ? '（点一颗选中）' : '') + (slot ? (ATK_SLOT[slot] ? '　攻击位：攻击宝石 / 灵珠' : '　防御位：气血、防御宝石 / 灵珠') : ''), GD.x + 30, GD.y + 294, 15, C.sub);
    if (!st.length) T('一颗灵珠都没有。五枚同一行的精，到「打造」那一页炼一颗。', GD.x + 30, GD.y + 340, 16, C.sub);
    st.slice(UI.gmp * GPER, UI.gmp * GPER + GPER).forEach((q, i) => { const r = gmR(i), on = UI.gsk === q.tok; D(on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h); try { itemIcon(q.gid, r.x + 28, r.y + 30, 20); } catch (e) {}
      ctx.font = `600 15px ${KAI()}`; T(fitW(q.fix ? FIXG[q.el][0] : q.mat || q.top ? ITEM_DB[q.gid].name : elN(q.el) + '灵珠', r.w - 92), r.x + 54, r.y + 19, 15, q.mat ? '#ffd75a' : C.gold2, KAI(), 600); T('×' + q.n, r.x + r.w - 10, r.y + 19, 14, C.sub, KAI(), 600, 'right');   // 件数挪到第一行右边，第二行整条写得下
      const qi = sel ? tokInfo(q.tok, sel) : null, l = slot ? tokLine(q.tok, slot) : null;
      const txt = l ? CR.subText(l[0], l[1], true) : q.mat ? CR.lineText(q.ln) : q.top ? '五行伤+' + WXG_V.dmg + '% / 受五行伤-' + WXG_V.res + '%' : q.fix ? CR.subText(FIXG[q.el][1], FIXG[q.el][3][q.lv - 1]) : elN(q.el) + '伤+' + GEM_V.dmg[q.lv - 1] + '% / 受' + elN(q.el) + '伤-' + GEM_V.res[q.lv - 1] + '%';
      ctx.font = `600 13px ${KAI()}`; T(fitW(txt + (qi && qi.off ? ' · 吃不到' : ''), r.w - 58), r.x + 52, r.y + 42, 13, qi && qi.off ? C.sub : C.green, KAI(), 600); });
    if (np > 1) { btn(GMPG.prev, '上一页', UI.gmp > 0 ? 'n' : 'd', 14); btn(GMPG.next, '下一页', UI.gmp < np - 1 ? 'n' : 'd', 14); }
    if (K.saying(now)) { ctx.font = `500 16px ${KAI()}`; T(fitW(K.smith() + '：' + UI.say, GD.w - 60), GD.x + 30, GD.y + GD.h - 92, 16, C.gold2, KAI(), 500); }
    else if (cur && !cur.mat) { const nd = needFor(cur.lv), qi = sel ? tokInfo(cur.tok, sel) : null; ctx.font = `500 15px ${KAI()}`;
      const s0 = qi && qi.hint ? '镶在这一件上是「' + elN(cur.el) + '系伤害」——' + qi.hint + '（要镶也行）。' : cur.top ? (slot && !ATK_SLOT[slot] ? '受到所有带五行的伤害少 ' + WXG_V.res + '%，不挑是哪一行。' : '五行伤害 +' + WXG_V.dmg + '%，带五行的招都吃得到，不挑本命。') : cur.lv < 5 ? '两颗合一颗' + '一二三四五'[cur.lv] + '级' + (nd === 'tower' ? '，还要一样万妖塔里的料' : nd ? '，还要一样珍稀料' : '') + '。' : cur.fix ? (FIXG[cur.el][5] < 3 ? '三颗五级' + FIXG[cur.el][0] + '，能升成一颗「' + FIXG[fixKey(FIXG[cur.el][6], FIXG[cur.el][5] + 1)][0] + '（一级）」' + ({ rare: '，垫一样珍稀料', tower: '，垫万妖塔的料' }[UPT[FIXG[cur.el][5] + 1].mat]) + (UPT[FIXG[cur.el][5] + 1].n > 1 ? ' ×' + UPT[FIXG[cur.el][5] + 1].n : '') + '。' : '已经是最顶上一阶的最高一级。') : '金木水火土五颗五级灵珠，能并成一颗五行灵珠。';
      T(fitW(ITEM_DB[cur.gid].name + '：' + s0, GD.w - 60), GD.x + 30, GD.y + GD.h - 92, 15, C.sub, KAI(), 500); }
    else if (cur && cur.mat) { ctx.font = `500 15px ${KAI()}`; T(fitW('珍稀料镶进去就带进它那一条；取下来时连那一条一起退回行囊。', GD.w - 60), GD.x + 30, GD.y + GD.h - 92, 15, C.sub, KAI(), 500); }
    if (cur) { const ng = H().gold || 0;
      if (!cur.mat && cur.lv < 5) { const fee = K.mergeFee(cur.lv), nd = needFor(cur.lv), mid = nd ? rareFor(nd === 'tower') : null, lack = cur.n < 2 ? '要两颗才能合' : nd && !mid ? (nd === 'tower' ? '缺万妖塔的料' : '缺一样珍稀料') : ng < fee ? '灵石不够（要 ' + fee + '）' : '';
        btn(B_MERGE, lack || (armed('mg') ? '再点一次 · 合成' : '两颗合一颗 · 灵石 ' + fee), lack ? 'd' : armed('mg') ? 'p' : 'n', 16); }
      else if (cur.fix && cur.lv === 5 && FIXG[cur.el][5] < 3) { const lack = upLack(cur);   // r491b：三颗五级升一阶
        btn(B_MERGE, lack || (armed('up') ? '再点一次 · 升阶' : '三颗升阶 · 灵石 ' + UPT[FIXG[cur.el][5] + 1].fee), lack ? 'd' : armed('up') ? 'p' : 'n', 16); }
      else if (!cur.mat && !cur.fix && !cur.top && cur.lv === 5) { const miss = WX_MISS(), lack = miss.length ? '还缺' + miss.map(elN).join('') + '五级' : ng < WX_FEE ? '灵石不够（要 ' + WX_FEE + '）' : '';   // r491：五色合一
        btn(B_MERGE, lack || (armed('wx5') ? '再点一次 · 五色合一' : '五色合一 · 灵石 ' + WX_FEE), lack ? 'd' : armed('wx5') ? 'p' : 'n', 16); }
      if (sel && socksOf(sel)) btn(B_SET, curTok === cur.tok ? '孔里就是这一颗' : curTok ? '换上这一' + (cur.mat ? '样' : '颗') : '镶　上', curTok === cur.tok ? 'd' : 'n', 18); } }
  function setTok(id, i, tok) { const G = (H().gems = H().gems || {}), a = gemsOf(id), old = a[i]; a[i] = tok || null; G[id] = a; if (!a.some(Boolean)) delete G[id]; if (old) giveTok(old); return old; }
  function tapInlay(tp) { const e = tapList(tp); if (e && e !== true) { if (UI.gsel !== e.id || UI.gwho != e.who) { UI.gsel = e.id; UI.gwho = e.who; UI.sock = 0; UI.arm = null; UI.say = ''; snd('ui_click'); } return; } if (e === true) return;
    const sel = UI.gsel && ITEM_DB[UI.gsel] ? UI.gsel : null, slot = sel ? ITEM_DB[sel].slot : null, k = sel ? socksOf(sel) : 0, st = invList(slot), np = Math.max(1, Math.ceil(st.length / GPER));
    if (sel && k) { for (let i = 0; i < k; i++) if (inR(tp, skR(i))) { UI.sock = i; UI.arm = null; snd('ui_click'); return; }
      const cur = gemsOf(sel)[UI.sock]; if (cur && inR(tp, B_OFF)) { setTok(sel, UI.sock, null); UI.arm = null; snd('ui_click'); speak('取下来了，' + tokName(cur) + '回到行囊里。'); return; } }
    if (np > 1 && inR(tp, GMPG.prev)) { if (UI.gmp > 0) { UI.gmp--; snd('ui_click'); } return; } if (np > 1 && inR(tp, GMPG.next)) { if (UI.gmp < np - 1) { UI.gmp++; snd('ui_click'); } return; }
    const page = st.slice((UI.gmp || 0) * GPER, (UI.gmp || 0) * GPER + GPER); for (let i = 0; i < page.length; i++) if (inR(tp, gmR(i))) { if (UI.gsk !== page[i].tok) { UI.gsk = page[i].tok; UI.arm = null; UI.say = ''; snd('ui_click'); } return; }
    const cur = st.find(q => q.tok === UI.gsk); if (!cur) return;
    if (!cur.mat && cur.lv < 5 && inR(tp, B_MERGE)) { const fee = K.mergeFee(cur.lv), nd = needFor(cur.lv), mid = nd ? rareFor(nd === 'tower') : null;
      if (cur.n < 2) { speak('要两颗一样的才能合。'); snd('ui_cancel'); return; } if (nd && !mid) { speak(nd === 'tower' ? '五级的灵珠要万妖塔里的料才压得住。' : '三级往上，要一样珍稀料（头目、妖王身上的）垫炉。'); snd('ui_cancel'); return; }
      if ((H().gold || 0) < fee) { speak('炭火钱不够，要 ' + fee + ' 灵石。'); snd('ui_cancel'); return; } if (!armed('mg')) { arm('mg'); snd('ui_click'); return; }
      UI.arm = null; CR.take(cur.gid, 2); if (mid) CR.take(mid, 1); H().gold -= fee; const up = CR.gemId(cur.el, cur.lv + 1); addItem(up, 1); UI.gsk = cur.lv + 1 > 1 ? cur.el + (cur.lv + 1) : cur.el; const r = gmR(0); K.burst(r.x + 28, r.y + 30, cur.el, .8); snd('ui_confirm'); try { playSnd('jingle_levelup', .4); } catch (er) {}
      speak('两颗并作一颗：「' + ITEM_DB[up].name + '」。' + (mid ? '垫了一样' + ITEM_DB[mid].name + '。' : '')); return; }
    if (!cur.mat && !cur.fix && !cur.top && cur.lv === 5 && inR(tp, B_MERGE)) { wxMerge(); return; }
    if (cur.fix && cur.lv === 5 && FIXG[cur.el][5] < 3 && inR(tp, B_MERGE)) { tierUp(cur.el); return; }   // r491b   // r491：五颗五级灵珠并成一颗五行灵珠
    if (sel && k && inR(tp, B_SET)) { const old = gemsOf(sel)[UI.sock]; if (old === cur.tok) return; if (cur.mat && !CR.allow(slot, cur.ln)) { speak('这一条进不了' + SLOT_CN[slot] + '。'); snd('ui_cancel'); return; }
      UI.arm = null; if (!takeTok(cur.tok)) return; const id = sel; setTok(id, UI.sock, cur.tok); const r = skR(UI.sock); K.burst(r.x + r.w / 2, r.y + 48, cur.el || WX5.GEAR[id] || 'jin', .8); snd('ui_confirm'); try { playSnd('jingle_levelup', .4); } catch (er) {}
      const q = tokInfo(cur.tok, id); speak('镶上了：' + q.eff + '。' + (q.hint ? '（' + q.hint + '。）' : '') + (old ? '原来那' + (isMatTok(old) ? '样' : '颗') + '退回行囊了。' : '')); return; } }
  // ---- r491 五色合一：金木水火土五级灵珠各一颗 + 灵石 → 一颗五行灵珠（作者以后要改来源，改这里）----
  const WX_FEE = 1000, WX_MISS = () => ORDER.filter(el => have(CR.gemId(el, 5)) <= 0);
  function wxMerge() { const miss = WX_MISS(); if (miss.length) { speak('五样五级灵珠得凑齐，还缺' + miss.map(elN).join('、') + '。'); snd('ui_cancel'); return false; }
    if ((H().gold || 0) < WX_FEE) { speak('炭火钱不够，要 ' + WX_FEE + ' 灵石。'); snd('ui_cancel'); return false; } if (!armed('wx5')) { arm('wx5'); snd('ui_click'); return false; }
    UI.arm = null; for (const el of ORDER) CR.take(CR.gemId(el, 5), 1); H().gold -= WX_FEE; addItem(WXG, 1); UI.gsk = 'wx'; UI.gmp = 0; const r = gmR(0); for (const el of ORDER) K.burst(r.x + 28, r.y + 30, el, .7); snd('ui_confirm');
    speak('五色并作一色——「五行灵珠」。带五行的招都吃得到它。');
    try { if (window.itemGet) itemGet([{ icon: 'item:' + WXG, name: ITEM_DB[WXG].name, count: '×1', desc: ITEM_DB[WXG].desc }], '五色合一'); } catch (e) {}
    try { F().wx5n = (F().wx5n || 0) + 1; } catch (e) {} return true; }

  // ---- r491b 升阶：同一种三颗五级 + 料 + 灵石 → 高一阶一级（作者 05:37：「五级 ×3 + 珍稀料 → 高一阶一级」；料和灵石见 UPT）----
  const upMats = (u) => { if (u.mat === 'rare') { const id = rareFor(false); return id ? [id] : null; } const ids = TOWER_MATS.filter(id => have(id) >= u.n); return ids.length ? Array(u.n).fill(ids[0]) : null; };
  function upLack(cur) { const q = FIXG[cur.el], u = UPT[q[5] + 1]; if (!u) return '已是最高一阶'; if (have(CR.gemId(cur.el, 5)) < 3) return '要三颗五级才能升阶'; if (!upMats(u)) return u.mat === 'rare' ? '缺一样珍稀料' : '缺万妖塔的料' + (u.n > 1 ? ' ×' + u.n : ''); if ((H().gold || 0) < u.fee) return '灵石不够（要 ' + u.fee + '）'; return ''; }
  function tierUp(el, force) { const q = FIXG[el]; if (!q || q[5] >= 3) return false; const u = UPT[q[5] + 1], cur = { el }, lack = upLack(cur);
    if (lack) { speak(lack + '。'); snd('ui_cancel'); return false; } if (!force && !armed('up')) { arm('up'); snd('ui_click'); return false; }
    const ms = upMats(u); UI.arm = null; CR.take(CR.gemId(el, 5), 3); for (const m of ms) CR.take(m, 1); H().gold -= u.fee; const nk = fixKey(q[6], q[5] + 1), up = CR.gemId(nk, 1); addItem(up, 1); UI.gsk = nk; UI.gmp = 0;
    try { const r = gmR(0); K.burst(r.x + 28, r.y + 30, 'jin', .9); } catch (e) {} snd('ui_confirm'); try { playSnd('jingle_levelup', .4); } catch (er) {}
    speak('三颗并作一颗，成色上了一阶：「' + ITEM_DB[up].name + '」。垫了' + ms.map(m => ITEM_DB[m].name).join('、') + '。');
    try { if (window.itemGet) itemGet([{ icon: 'item:' + up, name: ITEM_DB[up].name, count: '×1', desc: ITEM_DB[up].desc }], '升阶'); } catch (e) {} return true; }

  // ---- r491b 万妖塔掉高阶宝石（作者 05:37）：美（二阶）一、二层小怪偶尔 + 宝箱；三阶 三、四层小怪 / 宝箱偶尔 + 首领必掉；四阶 五、六层首领必掉 ----
  //   掉的都是一级，攻击 / 气血 / 防御三选一。几率改 TW_GEM。
  const TW_GEM = { mob: { 1: [1, .06], 2: [1, .08], 3: [2, .05], 4: [2, .06] }, chest: { 1: [1, .35], 2: [1, .4], 3: [2, .25], 4: [2, .3] }, boss: { 3: [2, 1], 4: [2, 1], 5: [3, 1], 6: [3, 1] } };
  function towerGem(floor, kind, rnd) { rnd = rnd || Math.random; const e = (TW_GEM[kind] || {})[floor]; if (!e || rnd() >= e[1]) return null; const ks = Object.keys(FIX_KIND); return CR.gemId(fixKey(ks[Math.floor(rnd() * ks.length) % ks.length], e[0]), 1); }
  if (typeof endBattle === 'function') endBattle = (orig => function (win) { try { const b = typeof battle !== 'undefined' && battle; if (win && b && b.cfg && b.cfg.tower && !b._r491g) { b._r491g = 1;
        const id = towerGem(+b.cfg.tower, b.cfg.boss ? 'boss' : 'mob'); if (id && ITEM_DB[id]) { addItem(id, 1); b.cfg.loot = (b.cfg.loot ? b.cfg.loot + '、' : '') + ITEM_DB[id].name; } } } catch (e) { console.warn('R491 towerGem', e); }
    return orig.apply(this, arguments); })(endBattle);
  if (typeof doInteract === 'function') doInteract = (orig => function (h) { try { if (h && h.type === 'chest' && h.ch && !h.ch.opened) { const m = /^wyt_f(\d)/.exec((world && world.mapName) || ''); const id = m ? towerGem(+m[1], 'chest') : null; if (id && ITEM_DB[id]) h.ch.items = [...(h.ch.items || []), [id, 1]]; } } catch (e) {}
    return orig.apply(this, arguments); })(doInteract);

  // ---- 换掉剑炉的页：打造（原「合成」）/ 合成（新）/ 强化 / 镶嵌；精炼、星纹不动 ----
  K.TABS[0] = '打造'; K.DRAW[0] = drawSynth; K.TAP[0] = tapSynth; K.DRAW[1] = drawRefine; K.TAP[1] = tapRefine; K.DRAW[2] = drawInlay; K.TAP[2] = tapInlay;
  K.TABS.splice(1, 0, '合成'); K.TABK.splice(1, 0, 'ronghe'); K.DRAW.splice(1, 0, drawFuse); K.TAP.splice(1, 0, tapFuse);
  // 合成页的页签小图标：Codex 没单画，拿 R467 的「回炉」鼎缩成 128 见方，和剑炉别的页签图标放一起（game/r400i/tab_ronghe.webp，r394 从那儿读）
  try { R.ARTN.add('tab_ronghe'); } catch (e) {}
  // 老代码里 R394.open(1) 是「强化」那一页（equip_plus 的铁匠强化走这里）：中间插了一页，号码往后挪一位
  { const o = R.open; R.open = function (tab, who) { return o.call(this, typeof tab === 'number' && tab >= 1 ? tab + 1 : tab, who); }; }
  // 头一回在新规矩下见铸剑师：把变了的几条说一遍
  { const o = R.talk; R.talk = async function () { const f = F(); if (f.forge3_met && !f.gf467_met) { f.gf467_met = 1; const sm = '铸剑师';
      await say(sm, '炉子我改过了。如今三样料就能开炉：五样出兵器或衣甲，四样出护腕或鞋，三样出饰品或鞋。料少省事，出的东西也差些。');
      await say(sm, '打出来的东西看颜色：副属性越多、孔越多，颜色越往上走——白、绿、蓝、紫，紫是炉子里打得出的顶了。');
      await say(sm, '再往上的橙、红、金，得去「合成」那一页：拿一件当主装备，把同部位的副装备合进去。会合砸，护灵符能保住原有的。'); }
    return o.apply(this, arguments); }; }

  window.GEARFUSE = { SUB2, VAL2, valOf, STATK, ROUTES, POOL2, P_TOP, routeOf, rollVal, rollLines, subStat, bonusOn, heroSync, convert2, migLines, mapOld, SAND, STRIP, strip, B_STRIP, SP, spR, SP_GO, SP_CLOSE, lnScore, newMatLine, tierOfId,
    FIXG, WXG, WXG_V, NOWX_SK, moveWx, tokInfo, wearerOf, wxMerge, invList,   // r491
    FIX_KIND, FIX_V, FIX_TIER, fixKey, UPT, TW_GEM, towerGem, tierUp, upLack,   // r491b
    GRADES, FUSE, FORGE, TOP, LY, LYI, GEM_V, XIAN, recOf, linesOf, socksOf, gemsOf, gradeOf, countOf, fxCalc, newInst, split, analyze, craft, fuseRoll, fuse, redo, undo, failP, isTop, convertSave, oldEff, lyTarget, tokLine, setTok, giveTok, takeTok, ART_NAMES, eat, FUSE_UI, LOOT, rollLoot, rollAffix, shopG, legOf, legCalc, PLUS5, tokItem, refLv };
})();
