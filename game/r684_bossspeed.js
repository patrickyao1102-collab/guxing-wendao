// ================= R684 · 首领提速 + 首领出招规则（作者 12-10，只进测试版）=================
// 作者：「所有首领出招速度太慢，首领应该比小怪快很多」「约现在的 2–2.5 倍」；出招规则：每形态有普攻、按概率出招、保底、防连发；机制招照原脚本优先。
// 不改任何原文件，全部外挂（包装 updateBattle / enemyAct / dmgCalc / 首领自己的 ai）。
//
// 做法「双轨」：
//   主轨 = 首领原来的行动条（速度不变）→ 走原来整条出手链：各首领脚本、机制（口谕、灵潮、蓄力→大招、血月、跪伏、召怪……）、转阶段，节奏和以前一模一样（按我方回合数算不变）。
//   副轨 = 额外的行动条，按首领当前速度 ×(K−1) 涨，满了就「自由出手」：按出招规则从本形态的招式表里抽（普攻 / 小技能），不碰任何机制计数。
//   合起来首领每秒出手数 ≈ 原来 K 倍；机制按「首领主轨行动」计，不会因提速变快。
//   副轨在这些时候不涨：首领蓄力中（_charge）、力竭 / 破绽（_break）、硬直（殷无赦 stagger）、被眩晕 / 冰封、行动条被打成负数（控制）、转阶段、狂暴收场 —— 保证我方的反应窗口、控制收益和以前一样长。
// 伤害补偿：首领经 dmgCalc 打我方的每一下 ×DMG（= 1.2 / K），每秒伤害约为原来 1.2 倍；按最大血百分比结算的机制伤害（剑落、七剑归一、血月等）不动。
// 出招规则（自由出手 + 逐帧首领殷无赦 / 庙祝的全部普通出手）：普攻 55%，其余技能按权重分（大招权重低）；连续 3 次普攻后必出技能；
//   连续技能（含脚本技能）满 2 次第 3 次强制普攻；同一大招不能连放；任何两次「大招」（全体高伤 / 机制团灭招，含脚本触发的）之间至少隔 2 次其他出手，
//   主轨轮到一个待放的机制大招而间隔不够时，这一手先换成普攻（机制顺延），殷无赦狂暴到点同理顺延。
// 测试：window.R684.stats() 看各首领出手记录；R684.CFG 可调；R684.OFF = true 整个停用（下一帧起）。
(function () {
  if (window.R684 || typeof updateBattle !== 'function' || typeof enemyAct !== 'function' || typeof dmgCalc !== 'function') return;
  const CFG = { K: 2.7, DPS: 1.5, P_ATK: .55, PITY: 3, SK_CHAIN: 2, BIG_GAP: 2, MOB_K: 1.3, CTRL_CD: 4, BIG_W: .45, HERO_RATIO: 1.6, K_MAX: 7,
    // 按首领 + 形态单独定「出手频率 ≥ 我方平均每人的几倍」（形态序号从 0 起；0 = 这一形态不提速，副轨关闭、伤害不补偿）。没写的首领 / 形态用 HERO_RATIO。
    // 键：yws = 殷无赦，mz = 庙祝，tw_bianhua / tw_baihu / tw_longnv / tw_fenyu = 一至四层，jiao = 寒蛟，其他首领用它的 _id（妖王）或 default
    RATIO_BY: { yws: [0.85, 2.0, 1.8, 1.6, 2.0] },
    // R739（12-13 作者看紫装全程：P3「出手太慢、几乎不放技能」，P5「一点压迫力都没有」）：P3 1.8 倍、P5 2.0 倍；P3 普攻概率 40%、P5 30%（多放技能）
    P_ATK_BY: { yws: [.55, .55, .4, .55, .3] },
    DMGK_MIN: { yws: [0, 0, 0, 0, .4] } };   // R739：P5 每下至少原伤害 40%（原来 K≈4 时只剩 38%，P5「不痛不痒」）   // 作者 12-10：殷无赦 P1 临朝·托玺「帝王坐朝」保持原速；P2 御驾·亲征「猛快」≥2 倍；P3–P5 ≥1.6 倍   // HERO_RATIO：首领出手频率至少是我方平均每人的几倍（不足时自动提高 K）
  const API = window.R684 = { CFG, OFF: false };
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const nowS = () => performance.now() / 1000;
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const heroesOf = b => (b.heroes || [b.P]).filter(Boolean);
  const aliveH = b => heroesOf(b).filter(u => u.alive);
  const H = () => window.R370_H;

  // ---------- 谁算首领 ----------
  const isYws = u => !!(u && (u._yws || (u._mkP && /^(yinwushe_f|yws)/.test(u._mkP[0] || ''))));
  const isJiao = u => !!(u && (u._r631entry || /寒蛟/.test(u.name || '')));
  const isMz = u => !!(u && window.R654 && (u._mk === 'tw_miaozhu' || (u._mkP && /miaozhu/.test(u._mkP[0] || ''))));
  function isBoss(u) {
    if (!u || u.side !== 'enemy') return false;
    if (u._add || u.eye || u._r666m || u._r666h || u._r666s || u._flower || u._ny) return false;   // 召唤物、龙头 / 断颈、阴兵、花下小妖不算
    return !!(u.boss || u._yw || u._tw || u._mkP || u._mk || u._yws);
  }
  API.isBoss = isBoss;

  // ---------- 每个首领一份状态 ----------
  function st(e) {
    let R = e._r684; if (R && R.b === B()) return R;
    try { if (isYws(e) && window.R651 && R651.force) R651.force.length = 0; if (isMz(e) && R654.force) R654.force.length = 0; } catch (er) {}   // 新一场：清掉上一场没出完的出招队列（队列是全局的）
    R = e._r684 = { b: B(), xg: 0, atkRun: 0, skRun: 0, sinceBig: 99, lastBig: null, ctrlCd: 0, log: [], k: kOf(e), pre: 0 };
    return R; }
  const bossKey = e => isYws(e) ? 'yws' : isMz(e) ? 'mz' : isJiao(e) ? 'jiao' : e._tw ? e._tw.id : e._id || 'default';
  function ratioOf(e) { if (e._tw && e._tw.id === 'tw_baihu' && window.R1174 && R1174.C.RATE) return R1174.C.RATE; const L = CFG.RATIO_BY && CFG.RATIO_BY[bossKey(e)]; let f = 0; try { f = formIdx(e) || 0; } catch (er) {} const v = Array.isArray(L) ? L[Math.min(f, L.length - 1)] : typeof L === 'number' ? L : null; return v == null ? CFG.HERO_RATIO : v; }
  function kOf(e) { const b = B(); let k = CFG.K, mob = 0; const tgt = ratioOf(e); if (!(tgt > 0)) return 1;   // 这一形态不提速
    if (tgt < 1 || (e._tw && e._tw.id === 'tw_baihu' && window.R1174 && R1174.C.RATE)) { try { const hs = ((b && (b.heroes || [b.P])) || []).filter(u => u && u.spd > 0); if (hs.length && e.spd > 0) { const avg = hs.reduce((s, u) => s + u.spd, 0) / hs.length; return Math.max(1, Math.min(CFG.K_MAX, tgt * avg / e.spd)); } } catch (er) {} return 1; }   // 慢形态（如殷无赦 P1 帝王坐朝）：只按目标倍数算，不套基础 2.7 / 小怪下限
    try { for (const u of (b && b.enemies) || []) if (u !== e && !isBoss(u) && u.spd > 0 && u.gauge > -1e8) mob = Math.max(mob, u.spd); } catch (er) {}
    try { if (e._tw && window.TOWER && TOWER.MOBS) for (const t in TOWER.MOBS) if (TOWER.MOBS[t].fl === e._tw.n && typeof MOB_DB !== 'undefined' && MOB_DB[t]) mob = Math.max(mob, MOB_DB[t].spd || 0); } catch (er) {}
    if (mob && e.spd > 0) k = Math.max(k, CFG.MOB_K * mob / e.spd);   // 本来就不慢的首领：至少比同场（同层）最快的小怪快 30%
    try { const hs = ((b && (b.heroes || [b.P])) || []).filter(u => u && u.spd > 0); if (hs.length && e.spd > 0) { const avg = hs.reduce((s, u) => s + u.spd, 0) / hs.length; k = Math.max(k, tgt * avg / e.spd); } } catch (er) {}   // 作者：首领要「速度极快」——至少是我方平均每人出手频率的 1.6 倍
    return Math.min(k, CFG.K_MAX); }
  const dmgK = e => { let lo = 0; try { const L = CFG.DMGK_MIN && CFG.DMGK_MIN[bossKey(e)]; if (Array.isArray(L)) lo = L[Math.min(formIdx(e) || 0, L.length - 1)] || 0; } catch (er) {} return Math.max(lo, Math.min(1, CFG.DPS / ((e._r684 && e._r684.k) || CFG.K))); };   // R739：DMGK_MIN = 这一形态每下伤害至少保留几成（提速后不再把每下压得太轻）   // 不提速的形态（K=1）不补偿

  // ---------- 伤害补偿 ----------
  dmgCalc = (o => function (att, def) { const r = o.apply(this, arguments);
    try { if (!API.OFF && att && def && def.side === 'hero' && isBoss(att) && B()) { const k = dmgK(att);
        if (r && typeof r === 'object' && typeof r.d === 'number') r.d = Math.max(1, Math.round(r.d * k)); else if (typeof r === 'number') return Math.max(1, Math.round(r * k)); } } catch (er) {}
    return r; })(dmgCalc);

  // ---------- 殷无赦（r666 / r666b）状态 ----------
  const M6 = (b, e) => { const M = b && b._r666; return M && M.e === e ? M : null; };
  const formYws = e => { try { return R651.st(e).form; } catch (er) { return -1; } };
  function transNow(e) { try { if (isYws(e) && window.R651 && R651.st(e).trans) return true; } catch (er) {} try { if (isMz(e) && R654.st(e).trans) return true; } catch (er) {} return false; }

  // 主轨下一手是不是「机制大招」（全体高伤 / 团灭）
  function bigPending(e, b) {
    if (e._tw && e._tw.n === 1) { if (e._p3go || (e._p3 && !e._weak)) return e._mark ? '噬心' : '千刃血华'; if (e._absorbGo || e._abBuff > 0) return '噬魂血华'; }
    if (e._charge) return 'charge';
    if (isJiao(e) && (e.turn || 0) % 4 === 1) return '翻池';
    const M = M6(b, e); if (M) {
      if (M.rage) return '天子一怒';
      if (M.mode === 'sword' && M.sw && M.sw.arr && M.sw.arr[6] && M.sw.arr[6].st === 'lit') return '七剑归一';
      try { const C = R666.CONST; if (M.lock && M.preT0 && !M.preCapped && nowS() - M.preT0 >= C.PRE_CAP) return '帝君不耐'; } catch (er) {}
      const P5 = M.p5; if (P5) { try { if (P5.moon + 1 >= 6) return '血月坠落'; if (P5.night) return '冥朝永夜'; const sol = (P5.sol || []).filter(u => u.alive).length; if (sol >= 4 && (P5.a + 1) % 2 === 0) return '早朝'; } catch (er) {} } }
    return null; }

  // 副轨能不能涨
  function canExtra(e, b) {
    if (!e.alive || !(e.spd > 0) || e.gauge < 0 || e.gauge >= 100) return false;
    if (e._break > 0 || e._turnNow || e._weak || e._all === 1 || (e._jj && e._jj.under)) return false;   // 力竭 / 破绽是给我方的输出窗口：这时不加手（蓄力中照常加手——按我方回合算的防御窗口不受影响）
    const bf = e.buffs || {}; if (bf.stun > 0 || bf.frozen > 0) return false;
    if (transNow(e) || b.__warm) return false;
    const M = M6(b, e); if (M && (M.enraged || M.stagger || M.rage || M.enCast || M.breath > 0 || (M.noheal && M.mode === 'sword'))) return false;   // R738：P2 开场喘息 / 禁疗那一段（全队 20 血）副轨不加手
    if (e._tw && e._tw.n === 1 && e._cap > 0) return false;
    return true; }

  // ---------- 招式表 ----------
  // H 系（r370 写法的首领）：按形态给普攻 + 小技能（名字、特效沿用该形态原有的招）
  const S1 = (n, m, fx, o) => Object.assign({ n, m, fx }, o || {});
  const TBL = {
    tw_bianhua: [{ atk: S1('花刃', 1.0, 'fx3_slash_gold'), sk: [S1('花缚', .8, 'fx3_slash_gold', { ctrl: -60 }), S1('双瓣', .55, 'fx3_slash_gold', { hits: 2 })] },
      { atk: S1('刀瓣', .8, 'fx3_slash_gold'), sk: [S1('刀瓣连斩', .55, 'fx3_slash_gold', { hits: 2 }), S1('花缚', .7, 'fx3_slash_gold', { ctrl: -60 })] },
      { atk: S1('噬枝', .7, 'fx3_slash_gold'), sk: [S1('血刃双斩', .5, 'fx3_slash_gold', { hits: 2 })] }],
    tw_baihu: [{ atk: S1('长戟横扫', 1.05, 'fx3_slash_blue'), sk: [S1('长戟连刺', .6, 'fx3_slash_blue', { hits: 2 }), S1('寒锋', 1.3, 'fx3_slash_blue')] },
      { atk: S1('扑击', .95, 'fx3_claw_red'), sk: [S1('连扑', .6, 'fx3_claw_red', { hits: 2 }), S1('震慑', .8, 'fx3_slash_blue', { ctrl: -50 })] }],
    // R1174 新白虎（三个阶段）：连爪一招里自己打两下，虎啸一声三个人都挨，倍数按这个压过
    tw_baihu3: [{ atk: S1('长戟横扫', 1.05, 'fx3_slash_blue'), sk: [S1('长戟连刺', .6, 'fx3_slash_blue', { hits: 2 }), S1('寒锋', 1.3, 'fx3_slash_blue')] },
      { atk: S1('扑击', .95, 'fx3_claw_red'), sk: [S1('白虎长啸', .4, null), S1('连爪', .6, 'fx3_claw_red')], turn: 1 },   // turn：两招轮着来（先长啸）；长啸三个人各挨 .4，加起来和连爪打两下一样重
      { atk: S1('长戟横扫', .9, null), sk: [S1('踏月跃劈', 1.2, null, { w: .6 })] }],   // 人虎合一：骑兵、弓手只走主轨
    tw_longnv: [{ atk: S1('月刃', 1.0, 'fx3_slash_blue'), sk: [S1('双月刃', .55, 'fx3_slash_blue', { hits: 2 }), S1('溺', .8, 'fx3_burst_blue', { ctrl: -60 })] },
      { atk: S1('激流', 1.05, 'fx3_burst_blue'), sk: [S1('浪涌', .45, 'fx3_burst_blue', { all: 1, col: '#9fe6ff' }), S1('溺', .8, 'fx3_burst_blue', { ctrl: -60 })] }],
    tw_fenyu: [{ atk: S1('黑火羽刃', 1.0, 'fx3_slash_gold'), sk: [S1('羽刃连斩', .55, 'fx3_slash_gold', { hits: 2 }), S1('焚翼', 1.25, 'fx3_burst_red')] },
      { atk: S1('扑击', 1.0, 'fx3_claw_red'), sk: [S1('焰爪连扑', .6, 'fx3_burst_red', { hits: 2 }), S1('焚翼', 1.3, 'fx3_burst_red')] }],
    jiao: [{ atk: S1('寒蛟扑咬', 1.0, null, { base: 1, clip: 'attack' }), sk: [S1('掠冰', 1.3, 'fx3_slash_blue', { clip: 'attack' }), S1('寒潮', .4, 'fx3_burst_violet', { all: 1, col: '#9fe6ff' })] }],
    // R1305 新寒蛟：人在潭里，出手都留在水里——咬一口、连咬、甩尾带浪
    jiao2: [{ atk: S1('寒齿', 1.0, null), sk: [S1('连咬', .6, null, { hits: 2 }), S1('掠潮', .4, null, { all: 1 })] }],
    // 其他首领（妖王、主线首领、头目……）没有专属表：普攻 = 它原来的普通攻击，技能 = 通用「重击 / 连击」
    _gen: [{ atk: S1('普攻', 1, null, { base: 1 }), sk: [S1('重击', 1.3, null), S1('连击', .6, null, { hits: 2 })] }],
  };
  const tblKey = e => isJiao(e) ? (e._jj ? 'jiao2' : 'jiao') : (e._tw && TBL[e._tw.id]) ? (e._tw.id === 'tw_baihu' && window.R1174 ? 'tw_baihu3' : e._tw.id) : '_gen';
  const formH = e => { const k = tblKey(e), T = TBL[k]; const f = e._p3 || e._p3go ? 2 : e._ph2 ? 1 : 0; return T[Math.min(f, T.length - 1)]; };

  // 逐帧首领（殷无赦 r651 / 庙祝 r654）：从当前形态的动作表里取。全体招 = 大招；机制专用动作（血月坠落 / 冥朝永夜）不进随机
  const NO_PICK = new Set(['idle', 'hit', 'death', 'moon', 'night']);
  function clipTable(e) {
    if (isYws(e)) { const IX = R651.ix(), f = formYws(e), F = IX && IX.forms[f]; if (!F || !F.anim) return null; const atk = [], sk = [], big = [];
      for (const k in F.anim.clips) { const c = F.anim.clips[k]; if (!c.hit || NO_PICK.has(k) || (F.id === 'p5' && k === 'bow')) continue; if (k === 'attack') atk.push(k);   // R739b（R745 ★01）：P5 百官叩首只由主轨按节奏发（r666b p5Act），副轨抽到会绕过跪伏结算
      else if (/全/.test(c.target || '') && !c.small) big.push(k); else sk.push(k); }
      return { atk, sk, big, name: k => (F.anim.clips[k] || {}).name || k, q: R651.force, w: k => (F.anim.clips[k] || {}).w }; }
    if (isMz(e)) { const s = R654.st(e), F = R654.FM && R654.FM[s.form]; if (!F || !F.clips) return null; const atk = [], sk = [], big = [];
      for (const k in F.clips) { const c = F.clips[k]; if (!c.hit || NO_PICK.has(k)) continue; if (k === 'attack') atk.push(k); else if (c.tg === '群体' && c.m >= 1) big.push(k); else sk.push(k); }
      return { atk, sk, big, name: k => (F.clips[k] || {}).name || k, q: R654.force }; }
    return null; }

  // ---------- 出招规则 ----------
  // opts: list = [{k, kind:'atk'|'sk'|'big', w, ctrl}]
  function choose(e, list) {
    const R = st(e), pAtk = pAtkOf(e), atks = list.filter(x => x.kind === 'atk'), bigOk = x => x.kind !== 'big' || (R.sinceBig >= CFG.BIG_GAP && R.lastBig !== x.k);
    const sks = list.filter(x => x.kind !== 'atk' && bigOk(x) && !(x.ctrl && R.ctrlCd > 0));
    let pickSk;
    if (!atks.length) pickSk = true;
    else if (R.skRun >= CFG.SK_CHAIN || !sks.length) pickSk = false;          // 连续技能满 2 次 → 普攻
    else if (R.atkRun >= CFG.PITY) pickSk = true;                              // 保底：连续 3 次普攻 → 技能
    else pickSk = Math.random() >= pAtk;
    if (!pickSk || !sks.length) return atks.length ? rnd(atks) : rnd(list);
    const tot = sks.reduce((s, x) => s + x.w, 0); let r = Math.random() * tot; for (const x of sks) { r -= x.w; if (r <= 0) return x; } return sks[sks.length - 1]; }
  function note(e, kind, k, name, tr, big) {
    const R = st(e);
    if (kind === 'atk') { R.atkRun++; R.skRun = 0; }
    else if (kind === 'fatk') R.skRun = 0;                                     // 顺延机制时强制的普攻：不算保底
    else if (kind === 'sk' || kind === 'big') { R.skRun++; R.atkRun = 0; }
    else if (kind === 'script-sk' || ((kind === 'script' || kind === 'forced') && big)) R.skRun++;                                   // 脚本技能不算保底，但算「连续技能」
    R.n = (R.n || 0) + 1; R.fn = (R.fn || 0) + 1;
    if (big) { R.sinceBig = 0; R.lastBig = k || name; } else R.sinceBig++;
    if (R.ctrlCd > 0) R.ctrlCd--;
    R.log.push({ t: +nowS().toFixed(2), tr, kind, k, name, big: !!big, form: formIdx(e) }); if (R.log.length > 400) R.log.shift(); }
  function pAtkOf(e) { const L = CFG.P_ATK_BY && CFG.P_ATK_BY[bossKey(e)]; if (!Array.isArray(L)) return CFG.P_ATK; let f = 0; try { f = formIdx(e) || 0; } catch (er) {} const v = L[Math.min(f, L.length - 1)]; return v == null ? CFG.P_ATK : v; }
  const formIdx = e => isYws(e) ? formYws(e) : isMz(e) ? (R654.st(e) || {}).form : e._p3 ? 2 : e._ph2 ? 1 : 0;

  // ---------- 逐帧首领：包装它自己的 ai（主轨、副轨的普通出手都从这里抽）----------
  function wrapClipAI(e) {
    if (!e.ai || e.ai.__r684 || !(isYws(e) || isMz(e))) return; const o = e.ai;
    const w = async function (en, b) { const T = clipTable(en), R = st(en);
      if (API.OFF || !T || !T.q) return o.apply(this, arguments);
      if (T.q.length) { R.cur = { kind: 'forced', k: T.q[0], name: T.name(T.q[0]), big: /moon|night|bow/.test(T.q[0]) || T.big.includes(T.q[0]) }; return o.apply(this, arguments); }
      const wt = (k, d) => (T.w && T.w(k) != null ? T.w(k) * (d < 1 ? d : 1) : d);   // R739：借招自带权重（大招仍乘 BIG_W）
      const list = T.atk.map(k => ({ k, kind: 'atk', w: 1 })).concat(T.sk.map(k => ({ k, kind: 'sk', w: wt(k, 1) })), T.big.map(k => ({ k, kind: 'big', w: wt(k, CFG.BIG_W) })));
      if (!list.length) return o.apply(this, arguments);
      const x = choose(en, list); T.q.push(x.k); R.cur = { kind: x.kind, k: x.k, name: T.name(x.k), big: x.kind === 'big' };
      const r = await o.apply(this, arguments);
      try { const i = T.q.indexOf(x.k); if (i >= 0 && T.q[i] === x.k && r === false) T.q.splice(i, 1); } catch (er) {}   // 帧没读好、没出这招：别把它留在队里
      return r; };
    w.__r684 = 1; w.__o = o; e.ai = w; }

  // ---------- 自由出手（副轨 / 顺延机制时的替补）----------
  function snapBx(e) { const s = {}; try { for (const k in (e.bx || {})) if (e.bx[k] && typeof e.bx[k].n === 'number') s[k] = e.bx[k].n; } catch (er) {} return { s, ci: e.ctrlImm }; }
  function restoreBx(e, z) { try { for (const k in z.s) if (e.bx && e.bx[k]) e.bx[k].n = z.s[k]; if (z.ci !== undefined) e.ctrlImm = z.ci; } catch (er) {} }   // 自由出手不消耗我方挂在首领身上的减益回合
  async function hStrike(e, b, mv) { const h = H(); const hs = aliveH(b); if (!hs.length) return true;
    if (mv.clip && window.R631) try { R631.play(e, mv.clip); } catch (er) {}
    if (mv.all && e._jj && window.R1305) return R1305.tail(e, b, mv.m);
    if (mv.all) { if (typeof enemyAoE === 'function') return enemyAoE(e, mv.n, mv.fx || 'fx3_burst_red', mv.m, mv.col || '#ffb04a'); }
    const n = mv.hits || 1; let P = null;
    for (let i = 0; i < n; i++) { const L = aliveH(b); if (!L.length) break; P = L.length > 1 && Math.random() < .45 ? L[0] : rnd(L);
      if (h && h.strike) await h.strike(e, b, P, i ? null : mv.n, mv.m, mv.fx || (e.fxColor === '#ffd34a' ? 'fx3_slash_gold' : 'fx3_claw_red'));
      else { const { d, crit } = dmgCalc(e, P, mv.m, .08); applyDamage(P, d, crit); await sleep(300); } }
    if (mv.ctrl && P && P.alive) { const imm = P.bx && P.bx.ctrlImm && P.bx.ctrlImm.n > 0; if (!imm) { P.gauge = Math.min(P.gauge, mv.ctrl); try { floatText(P.x, P.y - P.h - 30, mv.n, '#ffd9a0', 36); } catch (er) {} } }
    return true; }
  async function freeAct(e, tr, onlyAtk) {
    const b = B(), R = st(e); if (!b) return;
    if (isYws(e) || isMz(e)) { wrapClipAI(e); const T = clipTable(e);
      if (T && e.ai && e.ai.__r684) { if (onlyAtk && T.atk.length) T.q.push(T.atk[0]); R.cur = null; let r = false;
        try { r = await e.ai(e, b); } catch (er) { console.warn('R684 free', er); }
        const c = R.cur; R.cur = null;
        if (r !== false && c) { note(e, onlyAtk ? 'fatk' : c.kind === 'forced' ? 'atk' : c.kind, c.k, c.name, tr, c.big); return; } }
      await hStrike(e, b, S1('重击', 1, null)); note(e, onlyAtk ? 'fatk' : 'atk', 'fallback', '普攻', tr, false); return; }
    const F = formH(e), list = [{ k: 'atk', kind: 'atk', w: 1, mv: F.atk }].concat(F.sk.map(mv => ({ k: mv.n, kind: 'sk', w: mv.w || 1, ctrl: !!mv.ctrl, mv })));
    let x = onlyAtk ? list[0] : choose(e, list); if (F.turn && x.kind === 'sk') { x = list[1 + (R.skI || 0) % F.sk.length]; R.skI = (R.skI || 0) + 1; } const mv = x.mv;
    const ai = e.ai, por = e.portrait, bx = snapBx(e);
    e.ai = async (en, bb) => { if (mv.base) { if (mv.clip && window.R631) try { R631.play(en, mv.clip); } catch (er) {} return false; } return hStrike(en, bb, mv); };
    if (por) e.portrait = null;
    try { await enemyAct(e); } catch (er) { console.warn('R684 free', er); } finally { e.ai = ai; if (por) e.portrait = por; restoreBx(e, bx); }
    if (x.ctrl) R.ctrlCd = CFG.CTRL_CD;
    note(e, onlyAtk ? 'fatk' : x.kind, x.k, mv.n, tr, false); }

  // ---------- 主轨：包装 enemyAct（最外层）----------
  const partyHp = b => heroesOf(b).reduce((s, u) => s + (u.alive ? u.hp : 0), 0);
  const partyMax = b => heroesOf(b).reduce((s, u) => s + (u.maxhp || 0), 0);
  let INFREE = 0;
  enemyAct = (o => async function (e) {
    const b = B(); if (API.OFF || INFREE || !b || !isBoss(e)) return o.apply(this, arguments);
    const R = st(e); wrapClipAI(e);
    const pend = bigPending(e, b);
    if (pend && R.sinceBig < CFG.BIG_GAP && !(e._bh && e._bh.form === 3)) {   // 机制大招离上一个大招不到 2 手：这一手先普攻，大招顺延
      R.pre++; INFREE++; try { await freeAct(e, 'pre:' + pend, 'fatk'); } finally { INFREE--; } e.gauge = Math.max(e.gauge || 0, 55); return; }
    const hp0 = aliveH(b).map(u => [u, u.hp]), sum0 = partyHp(b), ch0 = !!e._charge; R.cur = null; let r;
    try { r = await o.apply(this, arguments); } finally {
      try { const c = R.cur; R.cur = null; const loss = Math.max(0, sum0 - partyHp(b)), hit = hp0.filter(([u, h]) => u.hp < h).length;
        const pend1 = bigPending(e, b), fired = !!pend && pend1 !== pend;   // 待放的机制大招这一手真放了（状态变了）
        const heavy = hit >= 2 && loss >= partyMax(b) * .25, big = !!(fired || (c && c.big) || heavy);
        if (c && c.kind !== 'forced') note(e, c.kind, c.k, c.name, 'main', big);
        else note(e, c ? 'forced' : (e._charge && !ch0 ? 'script-sk' : 'script'), c ? c.k : (fired ? pend : e._charge && !ch0 ? 'charge' : ''), c ? c.name : '', 'main', big);
      } catch (er) {} }
    return r; })(enemyAct);

  // ---------- 副轨：包装 updateBattle（最外层）----------
  // 换形态：按新形态重算 K，比例从这一形态开始重新数
  function formCheck(e, b) { const R = st(e); let f = 0; try { f = formIdx(e) || 0; } catch (er) {} if (R.form === f) return;
    R.form = f; R.k = R.k0 = kOf(e); R.fn = 0; R.fh0 = (b._r684h && b._r684h.n) || 0; if (R.k <= 1) R.xg = 0; }
  function heroTick(b, bosses) {
    // 实测校正：首领被各种窗口挡掉的时间会让实际频率低于理论值 → 按本场实际出手比例微调 K（不低于开场算出的 K，不超过 K_MAX）
    try { if (b.state === 'menu' && b.active && b.active.side === 'hero') { const H2 = b._r684h || (b._r684h = { n: 0, last: null }); if (H2.last !== b.active) { H2.last = b.active; H2.n++;
          const nh = Math.max(1, heroesOf(b).length);
          for (const e of bosses) { const R = e._r684; if (!R) continue; formCheck(e, b); const tgt = ratioOf(e), hn = H2.n - (R.fh0 || 0); if (!(tgt > 0) || hn < 6) continue;
            const ratio = (R.fn || 0) / (hn / nh);
            if (ratio < tgt * .97) R.k = Math.min(CFG.K_MAX, R.k * 1.08); else if (ratio > tgt * 1.2) R.k = Math.max(R.k0, R.k * .95); } } } else if (b.state !== 'menu' && b._r684h) b._r684h.last = null; } catch (er) {}
  }

  let FREE = null;
  updateBattle = (o => function (dt) {
    const b = B(); if (API.OFF || !b || b.state === 'end') return o.apply(this, arguments);
    const quiet = (typeof dialog === 'undefined' || !dialog) && (typeof sysPanel === 'undefined' || !sysPanel);
    const bosses = (b.enemies || []).filter(u => u && u.alive && isBoss(u));
    for (const e of bosses) { wrapClipAI(e); formCheck(e, b); }
    if (b.state === 'run' && quiet && !FREE) for (const e of bosses) { const R = st(e); if (R.k > 1 && canExtra(e, b)) R.xg += e.spd * dt * 9 * (R.k - 1); }
    heroTick(b, bosses);
    // 殷无赦狂暴到点也要守「两次大招之间隔 2 手」：差一点就到点、上一手刚放过大招 → 顺延
    try { const M = b._r666, e = M && M.e; if (M && e && e._r684 && M.enT0 && !M.enraged && e._r684.sinceBig < CFG.BIG_GAP) { const E = (window.R666 && R666.CONST && R666.CONST.ENRAGE) || 600; if (E - (nowS() - M.enT0) <= (dt || .016) + .05) M.enT0 += (dt || .016) + .1; } } catch (er) {}
    const r = o.apply(this, arguments);
    heroTick(b, bosses);
    try { if (battle === b && b.state === 'run' && quiet && !FREE && aliveH(b).length) {
        const e = bosses.filter(u => u.alive && u._r684 && u._r684.xg >= 100 && canExtra(u, b)).sort((x, y) => y._r684.xg - x._r684.xg)[0];
        if (e) { const R = e._r684; R.xg -= 100; b.state = 'act'; b.active = e; const dead0 = heroesOf(b).filter(u => !u.alive).length;
          FREE = (async () => { INFREE++; try { await freeAct(e, 'free'); } catch (er) { console.warn('R684', er); } finally { INFREE--; }
            if (battle !== b || b.state === 'end') return;
            const anyEnemy = (b.enemies || []).some(u => u.alive), dead1 = heroesOf(b).filter(u => !u.alive).length;
            if (!anyEnemy || dead1 > dead0 || !aliveH(b).length) { if (typeof afterAct === 'function') await afterAct(); }
            else if (battle === b && b.state === 'act') { b.state = 'run'; b.active = null; } })().finally(() => { FREE = null; }); } } } catch (er) { console.warn('R684 upd', er); FREE = null; }
    return r; })(updateBattle);

  API.dbg = () => ({ INFREE, FREE: !!FREE });
  // ---------- 统计（测试用）----------
  API.stats = () => { const b = B(); const out = []; for (const e of (b && b.enemies) || []) { if (!e._r684) continue; const L = e._r684.log, sel = L.filter(x => x.kind === 'atk' || x.kind === 'sk' || x.kind === 'big'), all = L;
      let run = 0, best = 0; for (const x of sel) { if (x.kind === 'atk') { run++; best = Math.max(best, run); } else run = 0; }
      let run2 = 0, best2 = 0; for (const x of all) { if (x.kind === 'atk' || x.kind === 'fatk') { run2++; best2 = Math.max(best2, run2); } else run2 = 0; }
      let gapMin = 99, last = -1; all.forEach((x, i) => { if (x.big) { if (last >= 0) gapMin = Math.min(gapMin, i - last - 1); last = i; } });
      out.push({ name: e.name, k: +e._r684.k.toFixed(2), dmgK: +dmgK(e).toFixed(2), n: L.length, main: L.filter(x => x.tr === 'main').length, free: L.filter(x => x.tr === 'free').length, pre: e._r684.pre,
        atk: sel.filter(x => x.kind === 'atk').length, sk: sel.filter(x => x.kind === 'sk').length, big: L.filter(x => x.big).length, script: L.filter(x => /script|forced/.test(x.kind)).length, maxAtkRun: best, maxAtkRunAll: best2, fatk: L.filter(x => x.kind === 'fatk').length, minBigGap: gapMin, log: L.slice() }); }
    return out; };
})();
