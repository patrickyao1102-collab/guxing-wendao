// ================= R666b · 殷无赦 P4「九首冥龙·狂暴」/ P5「不散朝·帝君真身」机制（作者 12-10 定，占位版，只进测试版）=================
// 依赖 r666_ywsmech.js（window.R666._ 里的 line / hitHero 等）和 r651（R651.st / R651.force / R651.ix）。不改 r651 本体。形态仍按 r651 的血量五段。
// P4：九颗龙头 = 九个可选中的子目标（真的敌方单位，但不出手、不画本体图，画占位光球）：
//   焰首（红）×3：每颗活着，「冥焰齐喷」多打一段；霜首（冰蓝）×3：每颗活着，首领每次行动冻住 / 迟滞我方一人；
//   魂首（幽紫）×3：每颗活着，首领每次行动回血，并让断颈长得更快；挂了「减疗」的魂首回血大减。
//   头被打死 → 变「断颈」：NECK_TURNS 次首领行动内被火 / 水（冰）属性的人打中、或挂上减疗 → 封颈（消失）；没封 → 长出两颗新头（种类随机）。
//   减疗：现在没有专门技能 → 占位规则：云霆的技能（非普攻）打到龙头 / 断颈即挂减疗（以后换成云霆的正式减疗技能）。
//   UI：首领名牌下一排小龙首图标（颜色 = 种类，外圈小环 = 该头血量），点图标即选中该头（选目标时直接定为目标），模型上对应位置发光。
// P5：① 百官叩首 → 我方「跪伏」（洛尘免疫；身上有免控的不跪）；首领下一次行动必放冥朝永夜，斩杀仍跪着的人。林雪「冰心」等解控能把人扶起来。
//   ② 满朝文武：按首领自己的节奏召（与我方击杀无关）：每出手 2 次召 1 个卒 / 骑，每出手 4 次召 1 个校尉（活着给首领加防）；暂借冰甲残兵，不出手。
//      殿上阴兵达到 5 个（绑了君臣印的也算）→ 「早朝」我方全灭。杀一个阴兵首领 -5% 蓝。
//   ③ 血月盈亏：首领有蓝条；血月每次首领行动涨一格，6 格满月坠落，伤害按首领当前蓝量分档；涨的过程中吸我方每人 10% 蓝给首领。
//      坠落后我方蓝回满、首领蓝重置 40%、血月从 0 再涨。纳月吞噬打中首领扣首领蓝；首领出招自己耗蓝；P5 我方每死一个人首领 +15% 蓝。
//   ④ 君臣同命：首领给我方一人和一个阴兵下「君臣印」（两边都显示金印）：那个阴兵死 → 被绑的人死（可以复活）；被绑的人吃到增益 / 护命 → 下一次首领行动解印。
//   ⑤ 点卯应声：首领点一人（头顶「卯」字令牌），那人下一次出手必须选「防御」，否则直接斩杀（护命能救一次）。
//   全部无提示，只有台词暗示。
(function () {
  if (window.R666B || !window.R666 || !R666._ || typeof enemyAct !== 'function') return;   // r666 关着（?r666off / R666_OFF）时 window.R666 不存在，这里也整份不挂
  const { line, hitHero, burst, ft, heroes, alive, isYws, wait, nowS } = R666._;
  const C = {
    P4_ATK: 1.3,            // P4 攻击比 P3 高一截
    HEAD_HP: .03,           // 每颗头的血 = 首领最大血 ×
    HEAD_MAX: 12,           // 场上头 + 断颈最多几个
    NECK_TURNS: 2,          // 断颈几次首领行动内要封住
    YAN_HIT: .3,            // 冥焰齐喷每颗焰首多一段（dmgCalc 倍率）
    FROST_GAUGE: -60, SLOW_GAUGE: -30,
    SOUL_HEAL: .015, SOUL_HEAL_AH: .2,   // 魂首每颗回首领最大血 1.5%；挂减疗 ×0.2
    ANTIHEAL_TURNS: 3,
    MOON_MAX: 6, DRAIN: .1, DRAIN_GAIN: 3,   // 我方每被吸 10% 蓝 → 首领 +3%
    MOON_TIERS: [[30, .2], [50, .45], [70, .75], [101, 1]],   // 首领蓝 ≤30% → 每人最大血 20%；≤50% → 45%；≤70% → 75%；>70% → 100%
    MOON_RESET_MP: 40, P5_MP0: 40,
    TUNSHI_DRAIN: 4, DEATH_MP: 15,
    MP_SINGLE: 3, MP_AOE: 6, MP_BIG: 10, BIG: new Set(['bow', 'night']),   // 首领出招耗蓝（血月坠落不耗）
    SUMMON_EVERY: 2, XIAOWEI_EVERY: 4, COURT_MAX: 5, BIND_EVERY: 4, MAO_EVERY: 3,   // 每出手 2 次召 1 个卒 / 骑；每出手 4 次另召 1 个校尉；殿上 5 个早朝（绑印的也算）
    XIAOWEI_DEF: .2, KILL_MP: 5,   // 每个活着的校尉给首领 +20% 防；杀一个阴兵首领 -5% 蓝
  };
  const KIND = { yan: { n: '焰首', c: '#ff6a4a', wx: 'huo' }, shuang: { n: '霜首', c: '#8fe0ff', wx: 'shui' }, hun: { n: '魂首', c: '#b48cff', wx: null }, neck: { n: '断颈', c: '#8a4a4a', wx: null } };
  const LOG = R666.LOG, B = () => (typeof battle !== 'undefined' && battle) || null;
  const R = a => a[Math.floor(Math.random() * a.length)];
  const formOf = e => { try { return R651.st(e).form; } catch (er) { return -1; } };
  const clipName = (e, k) => { try { const F = R651.ix().forms[R651.st(e).form]; return F.anim.clips[k]; } catch (er) { return null; } };
  function addUnit(b, o) { const u = unit(Object.assign({ side: 'enemy', gauge: -1e9, spd: 0 }, o)); b.enemies.push(u); b.units.push(u); return u; }
  function delUnit(b, u) { u.alive = false; u.hp = 0; for (const L of [b.enemies, b.units]) { const i = L.indexOf(u); if (i >= 0) L.splice(i, 1); } }

  // ================= P4 =================
  // 九首坐标（Codex R665 11：P4 待机第 1 帧画布像素，脚点 anchor_px）→ 屏幕：参考坐标 = place.x0 + px × place.s，屏幕 = 脚底 + (参考 − (326,504)) × 1.15
  let HD = null; fetch('r666/heads.json?v=1').then(r => r.json()).then(j => { HD = j; }).catch(() => {});
  const HTYPE = { 焰首: 'yan', 霜首: 'shuang', 魂首: 'hun' };
  function hdScreen(px, py) { try { const M = B()._r666, e = M.e, P = R651.ix().forms[3].place; return { x: Math.round(e.x + (P.x0 + px * P.s - 326) * 1.15), y: Math.round(e.y + (P.y0 + py * P.s - 504) * 1.15) }; } catch (er) { return null; } }
  const HEADPOS = i => { const h = HD && HD.heads[i]; const q = h && hdScreen(h.center[0], h.center[1]); if (q) return q; const a = Math.PI * (1.1 + .8 * i / 8); return { x: Math.round(360 + 200 * Math.cos(a)), y: Math.round(335 + 150 * Math.sin(a)) }; };
  function freeSlot(P4) { for (let i = 0; i < C.HEAD_MAX; i++) if (!P4.heads.some(h => h._r666h.slot === i)) return i; return -1; }
  function slotPos(i) { if (i < 9) return HEADPOS(i); const a = Math.PI * (1.2 + .6 * (i - 9) / 2); return { x: Math.round(360 + 140 * Math.cos(a)), y: Math.round(300 + 110 * Math.sin(a)) }; }
  function addHead(b, M, kind, slot) { const e = M.e, P4 = M.p4; if (slot == null) slot = freeSlot(P4); if (slot < 0) return null; const p = slotPos(slot), hp = Math.round(e.maxhp * C.HEAD_HP);
    const u = addUnit(b, { name: KIND[kind].n, key: '__r666head', hp, maxhp: hp, atk: 1, def: e.def, x: p.x, y: p.y + 30, h: 60, _wx: KIND[kind].wx, _r666h: { kind, slot, t: 0, ah: 0 } });
    P4.heads.push(u); burst(p.x, p.y, [KIND[kind].c, '#fff'], 24); return u; }
  function initP4(b, M) { const e = M.e; M.p4 = { heads: [], sel: null }; e.atk = Math.round(e.atk * C.P4_ATK);
    const kinds = HD ? HD.heads.slice(0, 9).map(h => HTYPE[h.type] || 'yan') : ['yan', 'shuang', 'hun', 'yan', 'shuang', 'hun', 'yan', 'shuang', 'hun']; kinds.forEach((k, i) => addHead(b, M, k, i)); LOG.push(['p4init']); }
  function clearP4(b, M) { if (!M.p4) return; for (const h of M.p4.heads.slice()) delUnit(b, h); M.p4.heads.length = 0; }
  const live = (M, k) => M.p4 ? M.p4.heads.filter(h => h.alive && h._r666h.kind === k) : [];
  function toNeck(b, M, h) { const H = h._r666h; H.prev = H.kind; H.kind = 'neck'; H.t = C.NECK_TURNS; h.name = KIND.neck.n; h._wx = null; h.alive = true; h.hp = h.maxhp; ft(h, '断颈', '#ff9a8a', 36); LOG.push(['neck', H.prev]); }
  function sealNeck(b, M, h, why) { burst(h.x, h.y - 30, ['#ffd0a0', '#fff'], 30); ft(h, '封颈', '#ffe08a', 40); M.p4.heads.splice(M.p4.heads.indexOf(h), 1); delUnit(b, h); LOG.push(['seal', why]); if (Math.random() < .5) line('ywsm_p4_seal'); }
  async function p4Before(b, M) { const soulOk = live(M, 'hun').some(h => !(h._r666h.ah > 0)), dec = soulOk ? 2 : 1; let grew = 0;
    for (const h of M.p4.heads.slice()) { const H = h._r666h; if (H.ah > 0) H.ah--; if (H.kind !== 'neck') continue; H.t -= dec; if (H.t > 0) continue;
      M.p4.heads.splice(M.p4.heads.indexOf(h), 1); delUnit(b, h); addHead(b, M, R(['yan', 'shuang', 'hun']), H.slot); addHead(b, M, R(['yan', 'shuang', 'hun'])); grew++; LOG.push(['regrow']); }
    if (grew) { line('ywsm_p4_regrow'); await wait(500); } }
  async function p4After(b, M, e, seen) {
    if (seen.has('song')) { const n = live(M, 'yan').length; for (let i = 0; i < n; i++) { const P = R(alive(b)); if (!P) break; try { fx('fx3_burst_red', { x: P.x, y: P.y - P.h * .5, scale: .8, alpha: 1.2 }); } catch (er) {} const { d, crit } = dmgCalc(e, P, C.YAN_HIT, .05); applyDamage(P, d, crit); await wait(180); } if (n) LOG.push(['yanExtra', n]); }
    for (const h of live(M, 'shuang')) { const P = R(alive(b)); if (!P) break; if (Math.random() < .5) { P.gauge = Math.min(P.gauge || 0, C.FROST_GAUGE); ft(P, '冰封', '#cff4ff', 36); } else { P.gauge = Math.min(P.gauge || 0, (P.gauge || 0) + C.SLOW_GAUGE); ft(P, '迟滞', '#9fd3ff', 34); } await wait(120); }
    let heal = 0; for (const h of live(M, 'hun')) heal += e.maxhp * C.SOUL_HEAL * (h._r666h.ah > 0 ? C.SOUL_HEAL_AH : 1);
    if (heal > 0 && e.alive) { heal = Math.round(heal); e.hp = Math.min(e.maxhp, e.hp + heal); try { floatText(e.x, e.y - 300, '+' + heal, '#c9a6ff', 40); } catch (er) {} if (!M.p4.soulSaid) { M.p4.soulSaid = 1; line('ywsm_p4_soul'); } LOG.push(['soulHeal', heal]); } }

  // ================= P5 =================
  const SSLOT = [[560, 650], [610, 480], [200, 480], [170, 665], [470, 705], [660, 575], [250, 600]];
  function initP5(b, M) { const e = M.e; clearP4(b, M); M.p4 = null; e.maxmp = 100; e.mp = C.P5_MP0; M.p5 = { a: 0, moon: 0, night: false, bind: null, sol: [], alive: new Map() }; for (const u of heroes(b)) M.p5.alive.set(u, u.alive); LOG.push(['p5init']); }
  const solAlive = M => M.p5.sol.filter(u => u.alive);
  function spawnSoldier(b, M, nm0) { const used = new Set(solAlive(M).map(u => u._r666s.slot)); const slot = SSLOT.findIndex((_, i) => !used.has(i)); if (slot < 0) return null; let m; try { m = makeEnemy('tw_bingjia', 6); } catch (er) { return null; }
    const nm = nm0 || R(['卒', '骑']), u = addUnit(b, Object.assign({}, m, { name: '阴兵·' + nm, x: SSLOT[slot][0], y: SSLOT[slot][1], gauge: -1e9, spd: 0, _r666s: { slot, nm } })); u.hp = u.maxhp = Math.round(u.maxhp * 1.2);
    M.p5.sol.push(u); burst(u.x, u.y - 120, ['#9a7acc', '#fff'], 30); return u; }
  const mpAdd = (M, v) => { const e = M.e; e.mp = Math.max(0, Math.min(e.maxmp, (e.mp || 0) + v)); };
  async function court(b, M) { line('ywsm_p5_court', 3); try { floatText(W / 2, 230, '早 朝', '#ff8a7a', 80, 1.6, BRUSH); } catch (er) {} await wait(1300); S.shake = 24;
    for (const P of heroes(b)) if (P.alive) { P._r666hm = 0; P.hp = 0; P.alive = false; burst(P.x, P.y - P.h * .5, ['#9a2030', '#fff'], 40); } LOG.push(['court']); }
  async function moonFall(b, M) { const e = M.e, pct = (e.mp / e.maxmp) * 100, tier = C.MOON_TIERS.find(t => pct <= t[0]) || C.MOON_TIERS[C.MOON_TIERS.length - 1];
    line('ywsm_p5_moon'); S.shake = 22; try { S.flash = .6; S.flashColor = '#ff2030'; } catch (er) {}
    for (const P of alive(b)) { burst(P.x, P.y - P.h * .5, ['#ff4a4a', '#fff'], 40); hitHero(P, P.maxhp * tier[1], { hm: true }); }
    for (const P of heroes(b)) if (P.alive && P.maxmp) P.mp = P.maxmp;
    LOG.push(['moonFall', Math.round(pct), tier[1]]); M.p5.moon = 0; e.mp = C.MOON_RESET_MP; }
  async function p5Act(b, M, e, orig, self, args) { const P5 = M.p5; P5.a++;
    // 君臣印：上一轮吃到增益 → 这一次解印
    if (P5.bind && P5.bind.free) { const h = P5.bind.h; P5.bind = null; ft(h, '解印', '#ffe08a', 40); line('ywsm_p5_bindfree'); LOG.push(['bindFree']); }
    // 血月涨一格 + 吸蓝
    P5.moon++; let got = 0; for (const P of alive(b)) { if (!P.maxmp || !P.mp) continue; const d = Math.min(P.mp, P.maxmp * C.DRAIN); P.mp -= d; got += d / (P.maxmp * C.DRAIN); ft(P, '灵力 -' + Math.round(d), '#9fb0ff', 28); }
    mpAdd(M, got * C.DRAIN_GAIN); if (P5.moon === C.MOON_MAX - 1) line('ywsm_p5_moonwarn');
    const willMoon = P5.moon >= C.MOON_MAX, night = P5.night; if (willMoon) R651.force.unshift('moon'); else if (night) R651.force.unshift('night');
    const seen = new Set(), iv = setInterval(() => { try { seen.add(R651.st(e).clip); } catch (er) {} }, 30); let r;
    try { r = await orig.apply(self, args); } finally { clearInterval(iv); }
    if (B() !== b) return r;
    // 首领出招耗蓝（血月坠落不耗）
    for (const k of seen) { if (k === 'idle' || k === 'hit' || k === 'moon' || k === 'death') continue; const c = clipName(e, k); mpAdd(M, -(C.BIG.has(k) ? C.MP_BIG : c && /全/.test(c.target || '') ? C.MP_AOE : C.MP_SINGLE)); }
    if (willMoon) await moonFall(b, M);
    if (night && seen.has('night')) { P5.night = false; line('ywsm_p5_night'); await wait(300); for (const P of alive(b)) if (P._r666kneel) { P._r666kneel = 0; const res = hitHero(P, P.hp + P.maxhp, { hm: true }); LOG.push(['nightKill', P.name, res]); } }
    for (const P of heroes(b)) if (!P.alive) P._r666kneel = 0;
    if (seen.has('bow')) { let n = 0; for (const P of alive(b)) { if (P.ally === 'luochen') continue; const imm = P.bx && P.bx.ctrlImm && P.bx.ctrlImm.n > 0; if (imm) { ft(P, '不跪', '#dff8ff', 34); continue; } P._r666kneel = 1; n++; ft(P, '跪伏', '#ff9a8a', 40); }
      if (n) { P5.night = true; line('ywsm_p5_bow'); } LOG.push(['bow', n]); }
    // 满朝文武
    { let k = 0; if (P5.a % C.SUMMON_EVERY === 0 && spawnSoldier(b, M)) k++; if (P5.a % C.XIAOWEI_EVERY === 0 && spawnSoldier(b, M, '校尉')) k++;
      if (k) { line('ywsm_p5_summon'); LOG.push(['summon', solAlive(M).length]); } if (solAlive(M).length >= C.COURT_MAX) { await court(b, M); return r; } }
    // 君臣印
    if (!P5.bind && P5.a % C.BIND_EVERY === 3 && solAlive(M).length) bindOn(b, M, R(alive(b)), R(solAlive(M)));
    // 点卯
    if (P5.a % C.MAO_EVERY === 1) maoOn(b, M, R(alive(b).filter(P => !P._r666mao)));
    return r; }
  function bindOn(b, M, h, m) { if (!h || !m) return; M.p5.bind = { h, m, free: false, sig: sigOf(h) }; ft(h, '君臣印', '#ffd86a', 40); ft(m, '君臣印', '#ffd86a', 36); line('ywsm_p5_bind'); LOG.push(['bind', h.name, m.name]); }
  function maoOn(b, M, h) { if (!h) return; h._r666mao = 1; ft(h, '卯', '#ffd86a', 50); line('ywsm_p5_mao'); LOG.push(['mao', h.name]); }
  const sigOf = u => Object.keys(u.bx || {}).filter(x => u.bx[x].n > 0).sort().join(',') + '|' + (u._r666hm || 0) + '|' + (u.shield || 0);

  // ================= 包装 =================
  enemyAct = (orig => async function (e) { const b = B(), M = b && b._r666; if (!M || M.e !== e || M.lock || M.enraged || !e.alive) return orig.apply(this, arguments);
    const f = formOf(e);
    if (f === 3 && M.p4) { await p4Before(b, M); const seen = new Set(), iv = setInterval(() => { try { seen.add(R651.st(e).clip); } catch (er) {} }, 30); let r;
      try { r = await orig.apply(this, arguments); } finally { clearInterval(iv); } if (B() === b && e.alive) await p4After(b, M, e, seen); return r; }
    if (f === 4 && M.p5) return p5Act(b, M, e, orig, this, arguments);
    return orig.apply(this, arguments); })(enemyAct);

  let CUR5 = null;
  doHeroAction = (orig => async function (k) { const b = B(), M = b && b._r666, P = b && b.P;
    if (!M || !M.p5 || !P || b.state === 'pick') return orig.apply(this, arguments);
    const mao = P._r666mao, bind = M.p5.bind, rec = { k, hitBoss: false }; CUR5 = rec; let r;
    try { r = await orig.apply(this, arguments); } finally { CUR5 = null; }
    try { if (B() !== b || b.state === 'pick') return r;
      if (k === 'tunshi' && rec.hitBoss) { mpAdd(M, -C.TUNSHI_DRAIN); ft(M.e, '灵力 -' + C.TUNSHI_DRAIN + '%', '#9fb0ff', 34); LOG.push(['tunshi']); }
      if (mao && P._r666mao) { P._r666mao = 0; if (k === 'def') { line('ywsm_p5_maook'); LOG.push(['maoOk', P.name]); } else if (P.alive) { line('ywsm_p5_maokill'); const res = hitHero(P, P.hp + P.maxhp, { hm: true }); LOG.push(['maoKill', P.name, res]); } }
      if (/^(bingxin|riyue)$/.test(k)) for (const u of heroes(b)) if (u._r666kneel) { u._r666kneel = 0; ft(u, '起身', '#dff8ff', 34); }
      if (bind && M.p5.bind === bind && sigOf(bind.h) !== bind.sig && !bind.free) { bind.free = true; LOG.push(['bindBuff']); }
    } catch (er) { console.warn('R666b act', er); }
    return r; })(doHeroAction);

  applyDamage = (orig => function (t, d) { const b = B(), M = b && b._r666;
    let pre = null; try { if (M && t && t._r666h && t.alive && M.p4) { const att = b.active && b.active.side === 'hero' ? b.active : null, H = t._r666h;
        const ah = att && att.ally === 'yunting' && b.curSk && b.curSk !== 'atk';   // 占位：云霆的技能 = 减疗
        if (ah) { H.ah = C.ANTIHEAL_TURNS; ft(t, '减疗', '#d8ccff', 30); }
        if (H.kind === 'neck') { const w = att && window.WX5 ? WX5.unitWx(att) : null; if (w === 'huo' || w === 'shui' || ah) { sealNeck(b, M, t, ah ? 'ah' : w); return; } } }
      if (CUR5 && M && t === M.e) CUR5.hitBoss = true;
      if (M && M.p5 && t && t._r666s) pre = t; } catch (er) {}
    const r = orig.apply(this, arguments);
    try { if (M && t && t._r666h && !t.alive && M.p4 && M.p4.heads.includes(t)) { if (t._r666h.kind === 'neck') { t.alive = true; t.hp = t.maxhp; } else toNeck(b, M, t); }
      if (M && t === M.e && !t.alive) { clearP4(b, M); if (M.p5) for (const u of M.p5.sol.slice()) delUnit(b, u); }
      if (pre && !pre.alive && M.p5) { mpAdd(M, -C.KILL_MP); ft(M.e, '灵力 -' + C.KILL_MP + '%', '#9fb0ff', 30); LOG.push(['solKill', pre._r666s.nm]); const bd = M.p5.bind; if (bd && bd.m === pre) { M.p5.bind = null; line('ywsm_p5_bindkill'); if (bd.h.alive) { bd.h._r666hm = 0; bd.h.hp = 0; bd.h.alive = false; burst(bd.h.x, bd.h.y - bd.h.h * .5, ['#ffd86a', '#fff'], 40); } LOG.push(['bindKill', bd.h.name]); }
        setTimeout(() => { try { if (!pre.alive) delUnit(b, pre); const i = M.p5.sol.indexOf(pre); if (i >= 0) M.p5.sol.splice(i, 1); } catch (er) {} }, 900); }
    } catch (er) { console.warn('R666b dmg', er); }
    return r; })(applyDamage);

  // 每帧：进 P4 / P5、P5 死人加蓝、跪伏遇免控起身、点龙首图标选目标
  const ICON = 26, IGAP = 30;
  function iconRects(M) { if (!M.p4) return []; const a = R666._.headAnchor(M.e), n = M.p4.heads.length, x0 = a.x - (n * IGAP) / 2; return M.p4.heads.map((h, i) => ({ h, x: x0 + i * IGAP, y: a.y, w: ICON, h2: ICON })); }
  updateBattle = (orig => function (dt) { const b = B(), M = b && b._r666;
    try { if (M && M.p4 && typeof input !== 'undefined' && input.tapped && (b.state === 'pick' || b.state === 'menu')) { const t = input.tapped, hit = iconRects(M).find(r => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h2);
        if (hit && hit.h.alive) { input.tapped = null; M.p4.sel = hit.h; try { playSnd('ui_click'); } catch (er) {} if (b.state === 'pick') { if (window.R86 && R86.READY && R86.READY()) b.pickSel = hit.h; else { b.__picked = hit.h; b.state = 'act'; doHeroAction(b.pickK); } } return; } } } catch (er) {}
    const r = orig.apply(this, arguments);
    try { if (!M || battle !== b || !M.e) return r; const e = M.e, f = formOf(e), s = window.R651 && R651.st(e);
      if (!M.lock && e.alive && s && !s.trans) { if (f === 3 && !M.p4 && !M.p5) initP4(b, M); if (f === 4 && !M.p5) initP5(b, M); }
      if (M.p4 && M.p4.sel && !M.p4.sel.alive) M.p4.sel = null;
      if (M.p5) { if (e._def0 == null) e._def0 = e.def; e.def = Math.round(e._def0 * (1 + C.XIAOWEI_DEF * solAlive(M).filter(u => u._r666s.nm === '校尉').length));
        for (const u of heroes(b)) { const was = M.p5.alive.get(u); if (was && !u.alive) { mpAdd(M, C.DEATH_MP); LOG.push(['deathMp', u.name]); } M.p5.alive.set(u, u.alive);
          if (u._r666kneel && u.bx && u.bx.ctrlImm && u.bx.ctrlImm.n > 0) { u._r666kneel = 0; ft(u, '起身', '#dff8ff', 34); } } }
    } catch (er) { console.warn('R666b tick', er); }
    return r; })(updateBattle);
  // 选目标时默认选中点过的那颗头
  if (typeof pickTarget === 'function') pickTarget = (o => function () { try { const M = B() && B()._r666; if (M && M.p4 && M.p4.sel && M.p4.sel.alive) return M.p4.sel; } catch (e) {} return o.apply(this, arguments); })(pickTarget);

  // ================= 画（占位，等 R665 素材）=================
  // 龙头单位本身不画（按 y 排序会被首领本体盖住）；光点在 drawFx(1) 里画在首领之上
  drawUnit = (orig => function (u) { if (!(u && u._r666h)) return orig.apply(this, arguments); })(drawUnit);
  function drawHead(u) { if (!u.alive) return;
    const H = u._r666h, K = KIND[H.kind], t = nowS(), x = u.x, y = u.y - 30, b = B(), sel = b && (b.pickSel === u || (b._r666 && b._r666.p4 && b._r666.p4.sel === u));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sel ? 1 : .45; const r = (H.kind === 'neck' ? 16 : 20) * (1 + Math.sin(t * 3 + H.slot) * .06) * (sel ? 1.5 : 1);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2); g.addColorStop(0, K.c); g.addColorStop(.4, K.c + '88'); g.addColorStop(1, K.c + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 7); ctx.fill(); ctx.restore();
    if (sel) { ctx.save(); ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, 7); ctx.stroke(); ctx.restore(); }
    if (H.ah > 0) { ctx.save(); ctx.font = `16px ${BRUSH}`; ctx.textAlign = 'center'; textOutline('疗', x + r, y - r, '#d8ccff', '#1a0a2a', 3); ctx.restore(); } }
  function drawIcons(M) { const t = nowS(); for (const R2 of iconRects(M)) { const h = R2.h, K = KIND[h._r666h.kind], cx = R2.x + ICON / 2, cy = R2.y + ICON / 2, b = B(), sel = b && (b.pickSel === h || M.p4.sel === h);
      ctx.save(); ctx.fillStyle = 'rgba(12,6,18,.82)'; ctx.beginPath(); ctx.arc(cx, cy, ICON / 2 + 3, 0, 7); ctx.fill();
      ctx.fillStyle = K.c; ctx.globalAlpha = h._r666h.kind === 'neck' ? .5 : .95; ctx.beginPath(); ctx.arc(cx, cy, ICON / 2 - 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = h._r666h.kind === 'neck' ? '#ff9a8a' : '#fff2c0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, ICON / 2 + 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (h._r666h.kind === 'neck' ? h._r666h.t / C.NECK_TURNS : h.hp / h.maxhp)); ctx.stroke();
      if (sel) { ctx.strokeStyle = `rgba(255,242,192,${.6 + .4 * Math.sin(t * 8)})`; ctx.lineWidth = 2; ctx.strokeRect(R2.x - 4, R2.y - 4, ICON + 8, ICON + 8); }
      ctx.restore(); } }
  function drawP5(b, M) { const e = M.e, P5 = M.p5, t = nowS(); if (!e.alive) return; const a = R666._.headAnchor(e), w = 200, x = a.x - w / 2, y = a.y;
    ctx.save(); ctx.fillStyle = 'rgba(10,6,20,.8)'; ctx.fillRect(x - 3, y - 3, w + 6, 14); ctx.fillStyle = '#4a7aff'; ctx.fillRect(x, y, w * (e.mp / e.maxmp), 8); ctx.strokeStyle = '#8aa0ff'; ctx.lineWidth = 1; ctx.strokeRect(x - 3, y - 3, w + 6, 14);
    for (let i = 0; i < C.MOON_MAX; i++) { const cx = x + w + 18 + i * 16, on = i < P5.moon; ctx.fillStyle = on ? '#ff3040' : 'rgba(80,20,30,.7)'; if (on && P5.moon >= C.MOON_MAX - 1) { ctx.shadowColor = '#ff3040'; ctx.shadowBlur = 8 + 6 * Math.sin(t * 8); } ctx.beginPath(); ctx.arc(cx, y + 4, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
    ctx.restore();
    const mark = (u, ch, col, dx) => { ctx.save(); ctx.font = `26px ${BRUSH}`; ctx.textAlign = 'center'; textOutline(ch, u.x + (u.ox || 0) + dx, u.y - Math.min(u.h || 220, 320) - 16, col, '#2a1000', 4); ctx.restore(); };
    for (const u of heroes(b)) { if (!u.alive) continue; if (u._r666kneel) { mark(u, '跪', '#ff9a8a', -30); ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#300010'; ctx.beginPath(); ctx.ellipse(u.x, u.y - 4, 60, 16, 0, 0, 7); ctx.fill(); ctx.restore(); }
      if (u._r666mao) { const bob = Math.sin(t * 3) * 4; ctx.save(); ctx.fillStyle = '#c9a35a'; ctx.fillRect(u.x - 16, u.y - Math.min(u.h || 220, 320) - 70 + bob, 32, 40); ctx.font = `26px ${BRUSH}`; ctx.textAlign = 'center'; ctx.fillStyle = '#3a1a00'; ctx.fillText('卯', u.x, u.y - Math.min(u.h || 220, 320) - 40 + bob); ctx.restore(); } }
    const bd = P5.bind; if (bd && bd.h.alive && bd.m.alive) { mark(bd.h, '印', '#ffd86a', 30); mark(bd.m, '印', '#ffd86a', 0); ctx.save(); ctx.strokeStyle = 'rgba(255,216,106,.35)'; ctx.setLineDash([4, 10]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bd.h.x, bd.h.y - bd.h.h * .5); ctx.lineTo(bd.m.x, bd.m.y - (bd.m.h || 200) * .5); ctx.stroke(); ctx.restore(); } }
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments); try { const b = B(), M = b && b._r666; if ((layer || 0) === 1 && M && b.state !== 'end') { if (M.p4) { for (const h of M.p4.heads) drawHead(h); drawIcons(M); } if (M.p5) drawP5(b, M); } } catch (e) {} return r; })(drawFx);

  // ================= 测试条按钮 =================
  function jump(form) { const b = B(), M = b && b._r666; if (!M) { try { toast('先进殷无赦的战斗'); } catch (e) {} return; } const e = M.e, s = R651.st(e);
    M.lock = false; M.mode = 'free'; M.sw = null; M.noheal = false; M.caps.clear(); M.extra = false; e.hp = Math.floor(e.maxhp * (form === 3 ? .39 : .19)); s.form = form; s.clip = 'idle'; s.t0 = nowS(); s.pend = 0; s.last = null; s.trans = null;
    if (form === 4) { clearP4(b, M); M.p4 = null; } }
  function cutHead() { const M = B() && B()._r666; if (!M || !M.p4) { try { toast('不在 P4'); } catch (e) {} return; } const h = M.p4.heads.find(h => h.alive && h._r666h.kind !== 'neck'); if (!h) return; applyDamage(h, h.hp + 1, false); }
  function headState() { const M = B() && B()._r666; if (!M || !M.p4) { try { toast('不在 P4'); } catch (e) {} return ''; } const s = M.p4.heads.map(h => KIND[h._r666h.kind].n + (h._r666h.kind === 'neck' ? '(' + h._r666h.t + ')' : Math.round(h.hp / h.maxhp * 100) + '%') + (h._r666h.ah > 0 ? '·减疗' : '')).join(' ');
    try { toast(s, 5000); } catch (e) {} return s; }
  function moonFull() { const M = B() && B()._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } M.p5.moon = C.MOON_MAX - 1; M.e.mp = M.e.maxmp; }
  function summon4() { const b = B(), M = b && b._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } while (solAlive(M).length < 4) if (!spawnSoldier(b, M)) break; }
  let cyc = 0; const nextHero = () => { const hs = alive(B()); return hs.length ? hs[(cyc++) % hs.length] : null; };
  function testBind() { const b = B(), M = b && b._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } if (!solAlive(M).length) spawnSoldier(b, M); bindOn(b, M, nextHero(), solAlive(M)[0]); }
  function testMao() { const M = B() && B()._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } maoOn(B(), M, nextHero()); }
  function mount() { const bar = document.getElementById('r640bar'); if (!bar) return false; if (bar.querySelector('[data-r666b]')) return true;
    for (const [t, f] of [['进P4', () => jump(3)], ['斩一头', cutHead], ['头状态', headState], ['进P5', () => jump(4)], ['血月满', moonFull], ['召满4兵', summon4], ['君臣印', testBind], ['点卯', testMao]]) { const x = document.createElement('button'); x.textContent = t; x.dataset.r666b = 1; x.onclick = f; bar.insertBefore(x, bar.firstChild); }
    bar.style.flexWrap = 'wrap'; bar.style.justifyContent = 'flex-end'; bar.style.maxWidth = '96vw'; return true; }
  { let n = 0; const iv = setInterval(() => { if (mount() || ++n > 60) clearInterval(iv); }, 500); }

  window.R666B = { C, KIND, jump, cutHead, headState, moonFull, summon4, testBind, testMao, spawnSoldier, bindOn, maoOn };
})();
