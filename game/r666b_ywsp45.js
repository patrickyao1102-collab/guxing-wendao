// ================= R666b · 殷无赦 P4「九首冥龙·狂暴」/ P5「不散朝·帝君真身」机制（作者 12-10 定，占位版，只进测试版）=================
// 依赖 r666_ywsmech.js（window.R666._ 里的 line / hitHero 等）和 r651（R651.st / R651.force / R651.ix）。不改 r651 本体。形态仍按 r651 的血量五段。
// P4：九颗龙头 = 九个可选中的子目标（真的敌方单位，但不出手、不画本体图，画占位光球）：
//   焰首（红）×3：每颗活着，「冥焰齐喷」多打一段；霜首（冰蓝）×3：每颗活着，首领每次行动冻住 / 迟滞我方一人；
//   魂首（幽紫）×3：每颗活着，首领每次行动回血，并让断颈长得更快；挂了「减疗」的魂首回血大减。
//   头被打死 → 变「断颈」：NECK_TURNS 次首领行动内被火 / 水（冰）属性的人打中、或挂上减疗 → 封颈（消失）；没封 → 长出两颗新头（种类随机）。
//   减疗：现在没有专门技能 → 占位规则：云霆的技能（非普攻）打到龙头 / 断颈即挂减疗（以后换成云霆的正式减疗技能）。
//   UI：首领名牌下一排小龙首图标（颜色 = 种类，外圈小环 = 该头血量），点图标即选中该头（选目标时直接定为目标），模型上对应位置发光。
// P5：① 百官叩首 → 我方「跪伏」（洛尘免疫；身上有免控的不跪；跪着行动条增长 ×KNEEL_SPD，起身恢复，不禁仙术）；首领下一次行动必放冥朝永夜，斩杀仍跪着的人。林雪「冰心」等解控能把人扶起来。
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
    HEAD_MAX: 12,           // 场上头 + 断颈最多几个（R693 三头冥龙接上后由 r693 改成 6）
    NECK_TURNS: 2,          // 断颈几次首领行动内要封住
    YAN_HIT: .3,            // 冥焰齐喷每颗焰首多一段（dmgCalc 倍率）
    FROST_GAUGE: -60, SLOW_GAUGE: -30,
    SOUL_HEAL: .0075, SOUL_HEAL_AH: .2,   // 魂首每颗回首领最大血 0.75%（12-10 实测后减半，原 1.5%）；挂减疗 ×0.2
    ANTIHEAL_TURNS: 3,
    KNEEL_SPD: .5,          // P5 跪伏：行动条增长速度 ×0.5（作者 12-10 追加；起身即恢复；不禁仙术）
    MOON_MAX: 6, DRAIN: .1, DRAIN_GAIN: 1.5,   // R739b：3 → 1.5（P5 首领出手变多后蓝涨太快，血月几乎都是 100% 档）
      // 我方每被吸 10% 蓝 → 首领 +3%
    MOON_TIERS: [[30, .2], [50, .45], [70, .75], [101, 1]],   // 首领蓝 ≤30% → 每人最大血 20%；≤50% → 45%；≤70% → 75%；>70% → 100%
    MOON_RESET_MP: 40, P5_MP0: 40,
    TUNSHI_DRAIN: 4, DEATH_MP: 15,
    MP_SINGLE: 3, MP_AOE: 6, MP_BIG: 10, BIG: new Set(['bow', 'night']),   // 首领出招耗蓝（血月坠落不耗）
    SUMMON_EVERY: 3, XIAOWEI_EVERY: 6, COURT_MAX: 5,   /* R739b：2/4 → 3/6（P5 多了双卫，御前兵来得太快会直接早朝） */ BIND_EVERY: 4, MAO_EVERY: 3,   // 每出手 2 次召 1 个卒 / 骑；每出手 4 次另召 1 个校尉；殿上 5 个早朝（绑印的也算）
    XIAOWEI_DEF: .2, KILL_MP: 5,   // 每个活着的校尉给首领 +20% 防；杀一个阴兵首领 -5% 蓝
    // 作者 12-10 追加：P5 普攻「阴兵出阵」改群攻，三人都挨打。每人 = 原单体普攻（倍率 1.0）的 58%：
    //   三人合计约 1.74 倍于原单体普攻——全队压力明显上去，但单人被连点的爆发比原来低四成多，不会因为普攻多了就突然秒人；
    //   P5 本来就有血月 / 早朝 / 点卯这些按比例的大伤害，普攻只当「持续掉血」。r684 提速的 ×DMG（每下 1.2/K）照常叠在上面（它只按出手频率补偿每秒伤害，不管单体群体）。
    P5_ATK_AOE: .58, AOE_BASE: .72,   // AOE_BASE = r651 群攻分支自带的倍率（.72/段），在 dmgCalc 里换算成 .58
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
  let HD = null; fetch('r666/p4.json?v=1').then(r => r.json()).then(j => { HD = j; }).catch(() => fetch('r666/heads.json?v=1').then(r => r.json()).then(j => { HD = j; }).catch(() => {}));
  // 槽位画面状态（Codex R665 11：去头底板 + H9→H1 逐槽；斩落 cut → 断颈 stump 循环；火封 fire / 冰封 ice / 再生 regrow 播完留末帧）
  const SV = {}; const svSet = (M, i, st) => { (M.p4.sv || (M.p4.sv = {}))[i] = { st, t0: nowS() }; };
  const HTYPE = { 焰首: 'yan', 霜首: 'shuang', 魂首: 'hun' };
  function hdScreen(px, py) { try { const M = B()._r666, e = M.e, P = R651.ix().forms[3].place; return { x: Math.round(e.x + (P.x0 + px * P.s - 326) * 1.15), y: Math.round(e.y + (P.y0 + py * P.s - 504) * 1.15) }; } catch (er) { return null; } }
  const HEADPOS = i => { const h = HD && HD.heads[i]; const q = h && hdScreen(h.center[0], h.center[1]); if (q) return q; const a = Math.PI * (1.1 + .8 * i / 8); return { x: Math.round(360 + 200 * Math.cos(a)), y: Math.round(335 + 150 * Math.sin(a)) }; };
  const R693on = () => { try { return !!(window.R693 && R693.on()); } catch (er) { return false; } };
  function freeSlot(P4) { for (let i = 0; i < C.HEAD_MAX; i++) if (!P4.heads.some(h => h._r666h.slot === i)) return i; return -1; }
  function slotPos(i) { if (R693on()) { const q = R693.headPos(i); if (q) return q; } if (i < 9) return HEADPOS(i); const a = Math.PI * (1.2 + .6 * (i - 9) / 2); return { x: Math.round(360 + 140 * Math.cos(a)), y: Math.round(300 + 110 * Math.sin(a)) }; }
  function addHead(b, M, kind, slot, sub) { const e = M.e, P4 = M.p4; if (slot == null) slot = freeSlot(P4); if (slot < 0 || P4.heads.length >= C.HEAD_MAX + 6) return null; const p0 = slotPos(slot), hp = Math.round(e.maxhp * C.HEAD_HP);
    const p = sub == null ? p0 : { x: p0.x + (sub ? 16 : -16), y: p0.y + (sub ? 10 : -10) };   // 再生的两颗小头沿用原槽位
    const u = addUnit(b, { name: KIND[kind].n, key: '__r666head', hp, maxhp: hp, atk: 1, def: e.def, x: p.x, y: p.y + 30, h: 60, _wx: KIND[kind].wx, _r666h: { kind, slot, sub, t: 0, ah: 0 } });
    P4.heads.push(u); burst(p.x, p.y, [KIND[kind].c, '#fff'], 24); return u; }
  function initP4(b, M) { const e = M.e; clearP3(b, M); M.p4 = { heads: [], sel: null, sv: {}, sealed: {} };
    if (R693on()) { e.atk = Math.round(e.atk * C.P4_ATK); R693.init3.forEach((k, i) => addHead(b, M, k, i)); LOG.push(['p4init', 'r693']); return; }   // R693 三头冥龙：开局三首（焰 / 魂 / 霜 = 槽 0 / 1 / 2），幼首槽 3 / 4 / 5 if (HD && HD.parts) { img4('p4/base.webp'); for (let i = 1; i <= 9; i++) img4('p4/H' + i + '.webp'), img4('p4/sel_H' + i + '.webp'); } e.atk = Math.round(e.atk * C.P4_ATK);
    const kinds = HD ? HD.heads.slice(0, 9).map(h => HTYPE[h.type] || 'yan') : ['yan', 'shuang', 'hun', 'yan', 'shuang', 'hun', 'yan', 'shuang', 'hun']; kinds.forEach((k, i) => addHead(b, M, k, i)); LOG.push(['p4init']); }
  function clearP4(b, M) { if (!M.p4) return; for (const h of M.p4.heads.slice()) delUnit(b, h); M.p4.heads.length = 0; }
  const live = (M, k) => M.p4 ? M.p4.heads.filter(h => h.alive && h._r666h.kind === k) : [];
  function toNeck(b, M, h) { const H = h._r666h; if (!M.p4.heads.some(x => x !== h && x._r666h.slot === H.slot && x._r666h.kind !== 'neck')) svSet(M, H.slot, H.sub == null ? 'cut' : 'stump'); H.prev = H.kind; H.kind = 'neck'; H.t = C.NECK_TURNS; h.name = KIND.neck.n; h._wx = null; h.alive = true; h.hp = h.maxhp; ft(h, '断颈', '#ff9a8a', 36); LOG.push(['neck', H.prev]); }
  function sealNeck(b, M, h, why) { if (M.p4.sealed) M.p4.sealed[h._r666h.slot] = { why, t0: nowS() }; if (!M.p4.heads.some(x => x !== h && x._r666h.slot === h._r666h.slot && x.alive)) svSet(M, h._r666h.slot, why === 'shui' ? 'ice' : 'fire'); burst(h.x, h.y - 30, ['#ffd0a0', '#fff'], 30); ft(h, '封颈', '#ffe08a', 40); M.p4.heads.splice(M.p4.heads.indexOf(h), 1); delUnit(b, h); LOG.push(['seal', why]); if (Math.random() < .5) line('ywsm_p4_seal'); }
  async function p4Before(b, M) { const soulOk = live(M, 'hun').some(h => !(h._r666h.ah > 0)), dec = soulOk ? 2 : 1; let grew = 0;
    for (const h of M.p4.heads.slice()) { const H = h._r666h; if (H.ah > 0) H.ah--; if (H.kind !== 'neck') continue; H.t -= dec; if (H.t > 0) continue;
      if (R693on()) { const kd = H.prev || R693.slotKind(H.slot); M.p4.heads.splice(M.p4.heads.indexOf(h), 1); delUnit(b, h); addHead(b, M, kd, H.slot);   // R693：断颈没封住 → 原头长回 + 同属性幼首一颗（上限 6 槽）
        const ys = R693.youngSlot(kd, M.p4.heads.map(x => x._r666h.slot)); if (ys >= 0 && M.p4.heads.length < C.HEAD_MAX) addHead(b, M, R693.slotKind(ys), ys); R693.regrew(H.slot, ys); grew++; LOG.push(['regrow', kd, ys]); continue; }
      M.p4.heads.splice(M.p4.heads.indexOf(h), 1); delUnit(b, h); if (!M.p4.heads.some(x => x._r666h.slot === H.slot)) { addHead(b, M, R(['yan', 'shuang', 'hun']), H.slot, 0); addHead(b, M, R(['yan', 'shuang', 'hun']), H.slot, 1); svSet(M, H.slot, 'regrow'); } grew++; LOG.push(['regrow']); }
    if (grew) { line('ywsm_p4_regrow'); await wait(500); } }
  async function p4After(b, M, e, seen) {
    if (seen.has('song')) { const n = live(M, 'yan').length; for (let i = 0; i < n; i++) { const P = R(alive(b)); if (!P) break; try { fx('fx3_burst_red', { x: P.x, y: P.y - P.h * .5, scale: .8, alpha: 1.2 }); } catch (er) {} const { d, crit } = dmgCalc(e, P, C.YAN_HIT, .05); applyDamage(P, d, crit); await wait(180); } if (n) LOG.push(['yanExtra', n]); }
    for (const h of live(M, 'shuang')) { const P = R(alive(b)); if (!P) break; if (Math.random() < .5) { P.gauge = Math.min(P.gauge || 0, C.FROST_GAUGE); ft(P, '冰封', '#cff4ff', 36); } else { P.gauge = Math.min(P.gauge || 0, (P.gauge || 0) + C.SLOW_GAUGE); ft(P, '迟滞', '#9fd3ff', 34); } await wait(120); }
    let heal = 0; for (const h of live(M, 'hun')) heal += e.maxhp * C.SOUL_HEAL * (h._r666h.ah > 0 ? C.SOUL_HEAL_AH : 1);
    if (heal > 0 && e.alive) { heal = Math.round(heal); e.hp = Math.min(e.maxhp, e.hp + heal); try { floatText(e.x, e.y - 300, '+' + heal, '#c9a6ff', 40); } catch (er) {} if (!M.p4.soulSaid) { M.p4.soulSaid = 1; line('ywsm_p4_soul'); } LOG.push(['soulHeal', heal]); } }

  // ================= P5 =================
  const SSLOT = [[636, 662], [566, 542], [728, 548], [523, 429], [677, 431]];   // = Codex R665 12/02 早朝 soldier_feet（五兵齐跪按这五个位置画）
  let P5J = null, EJ = null; fetch('r666/p5.json?v=2').then(r => r.json()).then(j => { P5J = j; }).catch(() => {}); fetch('r666/e.json?v=1').then(r => r.json()).then(j => { EJ = j; }).catch(() => {});
  const ART = { 卒: 'zu', 骑: 'qi', 校尉: 'xiaowei', 冥判: 'zu', 巫祝: 'zu', 锁魂使: 'qi' };
  // R695（12-11）：P5 召来的阴兵换 Codex R687F「御前」六类（升起 / 待机 / 普攻 / 受击 / 消散 + 三职技能 + 御前专属招，光层 lighter；画在 r695_ywsol.js），并且会出手：
  //   普攻 → 御前专属招 → （三职）技能 / 普攻 轮流。专属招（轻量版）：阴卒「破阵连刺」三连刺一人；阴骑「踏阵」冲过我方一排、每人一下；校尉「军旗号令」在场阴兵攻击 ×1.5（各自下 2 次出手）；
  //   冥判「朱笔判罪」重点一人 + 判罪（再挨 2 下各 +25%）；巫祝「冥灯护体」给首领上护盾（最大血 4%）；锁魂使「双链缚」锁我方两人（行动条压回，免控的不受）。
  //   召兵池扩到六类：每出手 2 次召 1 个（卒 / 骑 / 冥判 / 巫祝 / 锁魂使），每出手 4 次另召 1 个校尉（照旧加首领防）。
  const CT = { 卒: 'zu', 骑: 'qi', 校尉: 'xiaowei', 冥判: 'mingpan', 巫祝: 'wuzhu', 锁魂使: 'suohun' };
  const EK = { zu: ['阴枪突刺', '破阵连刺', 1], qi: ['冥骑冲阵', '踏阵', 1.1], xiaowei: ['斩旗刀', '军旗号令', .9], mingpan: ['判笔点魂', '朱笔判罪', .7, '生死簿·勾名'], wuzhu: ['铃杖', '冥灯护体', .6, '招魂铃'], suohun: ['钩链', '双链缚', .7, '锁魂'] };
  Object.assign(C, { SOL_SPD: 14, SOL_ATK3: .2, SOL_ATK5: .38, SOL_HP3: .012, SOL_HP5: .05, P3_START: 1, P3_MAX: 2, P3_EVERY: 20,   // R739：P3 开场召 1 个、场上最多 2 个；主轨每 3 次出手召 1 个，另外不足 2 个时每 20 秒（战斗进行中）补召 1 个
    E_BUFF: 1.5, E_BUFF_N: 2, E_MARK: 1.25, E_SHIELD: .04, E_HEAL: .02, E_SOLHEAL: .15, E_LOCK: -45 });
  const R6 = () => (window.R695 && R695.meta()) ? window.R695 : null;
  function hurt5(u, H, mult) { if (!H || !H.alive) return; if (u._r695buff > 0) mult *= C.E_BUFF; let { d, crit } = dmgCalc(u, H, mult, .05);
    if (H._r695mark > 0) { d = Math.round(d * C.E_MARK); H._r695mark--; } if (H.buffs && H.buffs.def) { d = Math.round(d * .4); delete H.buffs.def; } applyDamage(H, d, crit); }
  const lockH = H => { const imm = H.bx && H.bx.ctrlImm && H.bx.ctrlImm.n > 0; if (imm) { ft(H, '免', '#dff8ff', 34); return false; } H.gauge = Math.min(H.gauge || 0, C.E_LOCK); ft(H, '锁魂', '#c9a6ff', 36); return true; };
  async function eliteAct(u, b) { const M = b && b._r666, G = M && grp(M); if (!G || !u.alive || !u._r695) return; const S = u._r666s, ct = S.ct, K = EK[ct], hs = alive(b), e = M.e; if (!hs.length) return;
    // R739（12-13 作者：「鬼兵技能完全看不到」——原来第 1 手普攻、第 2 手才放专属招，兵常常第 2 手前就被打死）：第 1 手就放专属招，之后 普攻 / 技能 轮流（三职：专属招、技能交替）
    S.n = (S.n || 0) + 1; const act = S.n % 2 === 0 ? 'attack' : (K[3] && S.n % 4 === 3 ? 'skill' : 'extra');
    let tl = [], tl2 = [], tgt = null; const sols = solAlive(M).filter(x => x !== u), byX = hs.slice().sort((a, c) => a.x - c.x);
    if (act === 'attack') { tgt = ct === 'qi' ? byX[byX.length - 1] : R(hs); tl = [tgt]; }
    else if (act === 'extra') { if (ct === 'qi') { tl = byX; tgt = byX[byX.length - 1]; } else if (ct === 'xiaowei') tl = sols; else if (ct === 'wuzhu') tl = [e]; else if (ct === 'suohun') { tl = hs.slice().sort(() => Math.random() - .5).slice(0, 2); tgt = tl[0]; } else { tgt = R(hs); tl = [tgt]; } }
    else { if (ct === 'mingpan') tl = hs; else if (ct === 'wuzhu') { tl = [e]; tl2 = sols; } else { tgt = R(hs); tl = [tgt]; } }
    const A = R695.play(u, act, { tl, tl2, dir: tgt || tl[0] }), name = act === 'attack' ? K[0] : act === 'extra' ? K[1] : K[3]; if (!A) return;
    ft(u, name, act === 'extra' ? '#ffd88a' : '#e6c8ff', act === 'attack' ? 30 : 38); const t0 = performance.now(); u.pose = 'r695';
    const at = f => wait(Math.max(0, (f - 1) / 24 * 1000 - (performance.now() - t0))); const ok = () => B() === b && u.alive && grp(M) === G;
    if (act === 'attack') { await at(A.ev[0]); if (ok()) hurt5(u, tgt, K[2]); }
    else if (act === 'extra') {
      if (ct === 'zu') for (const f of A.ev) { await at(f); if (!ok()) break; hurt5(u, tgt, .5); }
      else if (ct === 'qi') for (let i = 0; i < tl.length; i++) { await at(A.ev[Math.min(i, A.ev.length - 1)]); if (!ok()) break; hurt5(u, tl[i], .6); }
      else { await at(A.ev[0]); if (ok()) {
        if (ct === 'xiaowei') { for (const x of solAlive(M)) { x._r695buff = C.E_BUFF_N; ft(x, '攻×1.5', '#ffd86a', 28); } }
        else if (ct === 'mingpan') { hurt5(u, tgt, .8); if (tgt.alive) { tgt._r695mark = 2; ft(tgt, '判罪', '#ff9ab0', 38); } }
        else if (ct === 'wuzhu') { const v = Math.round(e.maxhp * C.E_SHIELD); e._r695sh = (e._r695sh || 0) + v; try { floatText(e.x, e.y - 300, '冥灯护体 +' + v, '#c9ffb0', 40); } catch (er) {} }
        else if (ct === 'suohun') for (const H of tl) { hurt5(u, H, .4); if (H.alive) lockH(H); } } } }
    else { await at(A.ev[0]); if (ok()) {
        if (ct === 'mingpan') for (const H of hs) { hurt5(u, H, .35); if (H.alive) { H._r695mark = 2; ft(H, '勾名', '#e6b8ff', 32); } }
        else if (ct === 'wuzhu') { const v = Math.round(e.maxhp * C.E_HEAL); e.hp = Math.min(e.maxhp, e.hp + v); try { floatText(e.x, e.y - 300, '+' + v, '#9dffb0', 40); } catch (er) {} for (const x of sols) { const w = Math.round(x.maxhp * C.E_SOLHEAL); x.hp = Math.min(x.maxhp, x.hp + w); ft(x, '+' + w, '#9dffb0', 28); } }
        else if (ct === 'suohun') { hurt5(u, tgt, .4); if (tgt.alive) lockH(tgt); } } }
    if (act !== 'extra' || ct !== 'xiaowei') { if (u._r695buff > 0) u._r695buff--; }
    LOG.push(['elite', ct, act]); await wait(Math.max(0, A.sec * 1000 - (performance.now() - t0))); u.pose = null; }
  function initP5(b, M) { const e = M.e; clearP4(b, M); M.p4 = null;
    try { const A = R651.r663().AU; if (P5J && A && A.p5 && A.p5.back && A.p5.back.n) { M.p5back = A.p5.back; A.p5.back = { n: 1, crop: [0, 0, 0, 0] };   /* 换成空层（同一张已有的第 1 帧、零尺寸），r651 照常预载不报错 */ const bb = b; const iv = setInterval(() => { if (B() !== bb) { clearInterval(iv); A.p5.back = M.p5back; } }, 500); } } catch (er) {} e.maxmp = 100; e.mp = C.P5_MP0; M.p5 = { a: 0, moon: 0, night: false, bind: null, sol: [], alive: new Map() }; for (const u of heroes(b)) M.p5.alive.set(u, u.alive); clearP3(b, M); LOG.push(['p5init']); try { spawnGuards(b, M); } catch (er) { console.warn('R739 guards', er); } }   // R739b：一进 P5 双卫护驾（原 R739 先站一个御前阴兵）
  const grp = M => M.p5 || M.p3 || null;   // R739：P3 也召兵（组 = M.p3）
  const solAlive = M => { const G = grp(M); return G ? G.sol.filter(u => u.alive) : []; };
  function spawnSoldier(b, M, nm0, v) { v = v || 'e'; const used = new Set(solAlive(M).map(u => u._r666s.slot)); const slot = SSLOT.findIndex((_, i) => !used.has(i)); if (slot < 0) return null; let m; try { m = makeEnemy('tw_bingjia', 6); } catch (er) { return null; }
    const nm = nm0 || (R6() ? R(['卒', '骑', '冥判', '巫祝', '锁魂使']) : R(['卒', '骑'])), u = addUnit(b, Object.assign({}, m, { name: (R6() && v === 'e' ? '御前' : '阴兵·') + nm, key: 'r666_' + ART[nm], x: SSLOT[slot][0], y: SSLOT[slot][1], gauge: 92 + Math.random() * 8, spd: Math.max(m.spd || 9, C.SOL_SPD),   /* R739：升起后很快出第一手（原 0–30）、速度不低于 SOL_SPD */ h: nm === '校尉' ? 300 : 240, _r666s: { slot, nm, art: ART[nm], ct: CT[nm], t0: nowS(), clip: nm === '校尉' ? 'skill' : 'idle' } })); u.hp = u.maxhp = Math.round(u.maxhp * 1.2);
    try { u.atk = Math.max(u.atk || 0, Math.round(M.e.atk * (v === 'e' ? C.SOL_ATK5 : C.SOL_ATK3))); } catch (er) {}
    try { const hp = Math.round(M.e.maxhp * (v === 'e' ? C.SOL_HP5 : C.SOL_HP3)); if (hp > u.maxhp) u.hp = u.maxhp = hp; } catch (er) {}   // R739：一刀就死、技能还没放出来 → 血按首领最大血的一截   // R739：原来借的是 6 级冰甲残兵的攻击，打我方只有个位数 → 按首领攻击的一截算，兵的招才有分量
    if (R6()) { R695.attach(u, v, CT[nm]); R695.pre(v, CT[nm]); u.ai = async (en, bb) => { try { await eliteAct(en, bb || B()); } catch (er) { console.warn('R666b elite', er); } return true; }; }
    grp(M).sol.push(u); if (!u._r695) burst(u.x, u.y - 120, ['#9a7acc', '#fff'], 30); return u; }
  const mpAdd = (M, v) => { const e = M.e; e.mp = Math.max(0, Math.min(e.maxmp, (e.mp || 0) + v)); };
  async function court(b, M) { line('ywsm_p5_court', 3);
    if (P5J) { for (const k of ['court_boss', 'court_sol', 'court_light']) preC(k); for (let i = 0; i < 40 && !img4('p5/court_boss/001.webp'); i++) await wait(50); M.p5.court = nowS() + .05; for (const x of solAlive(M)) if (x._r695) x._r695.hide = 1; await wait(34 / 24 * 1000); }
    else { try { floatText(W / 2, 230, '早 朝', '#ff8a7a', 80, 1.6, BRUSH); } catch (er) {} await wait(1300); } S.shake = 24;
    for (const P of heroes(b)) if (P.alive) { P._r666hm = 0; P.hp = 0; P.alive = false; burst(P.x, P.y - P.h * .5, ['#9a2030', '#fff'], 40); } LOG.push(['court']); if (P5J) await wait(16 / 24 * 1000); }
  async function moonFall(b, M) { const e = M.e, pct = (e.mp / e.maxmp) * 100, tier = C.MOON_TIERS.find(t => pct <= t[0]) || C.MOON_TIERS[C.MOON_TIERS.length - 1];
    line('ywsm_p5_moon'); S.shake = 22; try { S.flash = .6; S.flashColor = '#ff2030'; } catch (er) {}
    for (const P of alive(b)) { burst(P.x, P.y - P.h * .5, ['#ff4a4a', '#fff'], 40); hitHero(P, P.maxhp * tier[1], { hm: true }); }
    for (const P of heroes(b)) if (P.alive && P.maxmp) P.mp = P.maxmp;
    LOG.push(['moonFall', Math.round(pct), tier[1]]); M.p5.moon = 0; M.p5.mfx = null; e.mp = C.MOON_RESET_MP; }
  async function p5Act(b, M, e, orig, self, args) { const P5 = M.p5; P5.a++;
    // 君臣印：上一轮吃到增益 → 这一次解印
    if (P5.bind && P5.bind.free) { const h = P5.bind.h; if (P5J) { P5.bfx = { k: 'bind_rel', t0: nowS(), A: chest(P5.bind.m), Bp: chest(h) }; preC('bind_rel'); } P5.bind = null; ft(h, '解印', '#ffe08a', 40); line('ywsm_p5_bindfree'); LOG.push(['bindFree']); }
    // 血月涨一格 + 吸蓝
    P5.moon++; let got = 0; for (const P of alive(b)) { if (!P.maxmp || !P.mp) continue; const d = Math.min(P.mp, P.maxmp * C.DRAIN); P.mp -= d; got += d / (P.maxmp * C.DRAIN); ft(P, '灵力 -' + Math.round(d), '#9fb0ff', 28); }
    mpAdd(M, got * C.DRAIN_GAIN); if (P5.moon === C.MOON_MAX - 1) line('ywsm_p5_moonwarn');
    if (P5J && P5.moon <= 5) { P5.mfx = { k: 'moon_up' + (P5.moon - 1), t0: nowS() }; preC(P5.mfx.k); if (got > 0) { P5.drain = nowS(); preC('moon_drain'); } }
    const willMoon = P5.moon >= C.MOON_MAX, night = P5.night; if (willMoon) R651.force.unshift('moon'); else if (night && (P5.sinceBow || 0) >= alive(b).length) R651.force.unshift('night');   // R739b（R745）：跪下后先给全队一轮（每个活着的人各出手一次）去扶人，永夜才落
    else if (P5.a % 4 === 2 && !R651.force.includes('bow')) R651.force.unshift('bow');   // R739b（R745 ★01）：百官叩首固定在第 2、6、10… 次主轨出手（副轨不再抽到它），跪伏 → 下一手冥朝永夜完整走一遍
    const ca = p5AtkClip(e), tg0 = ca ? ca.target : null; if (ca) ca.target = '全队';   // 普攻改群攻：r651 按 target 含「全」走全队分支（只在这一次出手里改，出完还原）
    P5ATK = { e, b, t0: -1, q: [] };
    const seen = new Set(), iv = setInterval(() => { try { const s = R651.st(e); seen.add(s.clip); if (s.clip === 'attack' && P5ATK && P5ATK.t0 !== s.t0) { P5ATK.t0 = s.t0; atkFx(b, s.t0); } } catch (er) {} }, 30); let r;
    try { r = await orig.apply(self, args); } finally { clearInterval(iv); if (ca) ca.target = tg0; P5ATK = null; }
    if (B() !== b) return r;
    // 首领出招耗蓝（血月坠落不耗）
    for (const k of seen) { if (k === 'idle' || k === 'hit' || k === 'moon' || k === 'death') continue; const c = clipName(e, k); mpAdd(M, -(C.BIG.has(k) ? C.MP_BIG : c && /全/.test(c.target || '') ? C.MP_AOE : C.MP_SINGLE)); }
    if (willMoon) await moonFall(b, M);
    if (night && seen.has('night')) { P5.night = false; line('ywsm_p5_night'); await wait(300); for (const P of alive(b)) if (P._r666kneel) { P._r666kneel = 0; const res = hitHero(P, P.hp + P.maxhp, { hm: true }); LOG.push(['nightKill', P.name, res]); } }
    for (const P of heroes(b)) if (!P.alive) P._r666kneel = 0;
    if (seen.has('bow')) { let n = 0; for (const P of alive(b)) { if (P.ally === 'luochen') continue; const imm = P.bx && P.bx.ctrlImm && P.bx.ctrlImm.n > 0; if (imm) { ft(P, '不跪', '#dff8ff', 34); continue; } P._r666kneel = 1; n++; ft(P, '跪伏', '#ff9a8a', 40); }
      if (n) { P5.night = true; P5.sinceBow = 0; line('ywsm_p5_bow'); } LOG.push(['bow', n]); }
    // 满朝文武
    { let k = 0; if (P5.a % C.SUMMON_EVERY === 0 && spawnSoldier(b, M)) k++; if (P5.a % C.XIAOWEI_EVERY === 0 && spawnSoldier(b, M, '校尉')) k++;
      if (k) { line('ywsm_p5_summon'); LOG.push(['summon', solAlive(M).length]); } if (P5J && solAlive(M).length >= C.COURT_MAX - 1) for (const kk of ['court_boss', 'court_sol', 'court_light']) preC(kk); if (solAlive(M).length >= C.COURT_MAX) { await court(b, M); return r; } }
    // 君臣印
    if (!P5.bind && P5.a % C.BIND_EVERY === 3 && solAlive(M).length) bindOn(b, M, R(alive(b)), R(solAlive(M)));
    // 点卯
    if (P5.a % C.MAO_EVERY === 1) maoOn(b, M, R(alive(b).filter(P => !P._r666mao)));
    P5.bowNext = P5.a % 4 === 1;   // R739b：下一手主轨是百官叩首（台词暗示；测试 AI 预放冰心）
    return r; }
  // ---------- P5 普攻群攻（作者 12-10 追加）----------
  // 特效暂用现有「阴兵出阵」：r651 自己放的那条飞向叶孤星站位；云霆 / 林雪 用 R663 已有的 attack_yt / attack_lx 两条同时起播；其余人（洛尘等）命中帧补一团紫爆。之后换 Codex 新特效。
  let P5ATK = null; const AQ = [];
  const p5AtkClip = e => { try { const F = R651.ix().forms[R651.st(e).form]; return F && F.id === 'p5' && F.anim && F.anim.clips.attack || null; } catch (er) { return null; } };
  const IM6 = {}, img6 = p => { let im = IM6[p]; if (!im) { im = IM6[p] = new Image(); im.decoding = 'async'; im.src = 'r651/fx663/' + p + '?v=12'; } return im.complete && im.naturalWidth ? im : null; };
  function atkFx(b, t0) { let F6 = null; try { F6 = R651.r663().F6; } catch (er) {} const ca = p5AtkClip(P5ATK.e), hitT = ((ca && ca.hit) || 16) - 1;
    for (const P of alive(b)) { const key = /云霆/.test(P.name || '') ? 'attack_yt' : /林雪/.test(P.name || '') ? 'attack_lx' : null;
      if (key && F6 && F6[key]) { const X = F6[key]; for (let f = 0; f < X.n; f++) for (const L of ['back', 'front']) if (X[L][f]) img6(key + '/' + L + '/' + p3(f + 1) + '.webp'); AQ.push({ key, t0: t0 + ((window.R691 && R691.lag) ? R691.lag('p5_attack') / 24 : 0) }); }
      else if (!/叶孤星/.test(P.name || '') || !F6) setTimeout(() => { try { if (B() !== b || !P.alive) return; const c = chest(P); burst(c.x, c.y, ['#c79bff', '#fff', '#6a3aa0'], 36); if (typeof fx === 'function') fx('fx3_burst_violet', { x: c.x, y: c.y, scale: .8, alpha: 1.2 }); } catch (er) {} }, Math.max(0, (t0 + hitT / 24 - nowS()) * 1000)); } }
  function drawAQ(L) { const t = nowS(); let F6 = null; try { F6 = R651.r663().F6; } catch (er) {} if (!F6) { AQ.length = 0; return; }
    for (let i = AQ.length - 1; i >= 0; i--) { const q = AQ[i], X = F6[q.key], f = Math.floor((t - q.t0) * 24 + 1e-6); if (!X || f >= X.n) { if (L === 1) AQ.splice(i, 1); continue; } if (f < 0) continue;
      const bx = X[L ? 'front' : 'back'][f]; if (!bx) continue; const im = img6(q.key + '/' + (L ? 'front' : 'back') + '/' + p3(f + 1) + '.webp'); if (!im) continue; const k = W / 1280;
      ctx.drawImage(im, (X.org[0] + bx[0]) * k, (X.org[1] + bx[1]) * k, bx[2] * k, bx[3] * k); } }
  drawFx = (orig => function (layer) { const L = layer || 0; try { if (L === 0 && AQ.length && B()) drawAQ(0); } catch (er) {} const r = orig.apply(this, arguments); try { if (L === 1 && AQ.length && B()) drawAQ(1); } catch (er) {} return r; })(drawFx);
  // 伤害：r651 群攻分支每人 .72 → 换算成 C.P5_ATK_AOE（.58）
  dmgCalc = (o => function (att, def, mult) { try { if (P5ATK && att === P5ATK.e && def && def.side === 'hero' && R651.st(att).clip === 'attack') arguments[2] = (mult == null ? 1 : mult) * C.P5_ATK_AOE / C.AOE_BASE; } catch (er) {} return o.apply(this, arguments); })(dmgCalc);
  function bindOn(b, M, h, m) { if (!h || !m) return; M.p5.bind = { h, m, free: false, sig: sigOf(h), fx: { k: 'bind_cast', t0: nowS() } }; preC('bind_cast'); preC('bind_hold'); ft(h, '君臣印', '#ffd86a', 40); ft(m, '君臣印', '#ffd86a', 36); line('ywsm_p5_bind'); LOG.push(['bind', h.name, m.name]); }
  function maoOn(b, M, h) { if (!h) return; h._r666mao = 1; h._r666maoFx = null; preC('mao_idle'); preC('mao_ans'); ft(h, '卯', '#ffd86a', 50); line('ywsm_p5_mao'); LOG.push(['mao', h.name]); }
  const sigOf = u => Object.keys(u.bx || {}).filter(x => u.bx[x].n > 0).sort().join(',') + '|' + (u._r666hm || 0) + '|' + (u.shield || 0);

  // ================= P5 双卫「玄冥无常 / 素魄无常」（仿黑白无常；名字只在 GUARD[].n 一处）（R739b，12-13 作者：P5 叶孤星两刀就秒了首领，太简单）=================
  //   一进 P5 首领喊「来人——护驾」，左右升起两名最强阴兵（仿黑白无常，名字暂定，改名只改 GUARD 里的 n）：
  //   玄冥无常（黑，借锁魂使御前图 + 光层）：「玄冥锁魂」锁我方二人（行动条压回 + 伤害）/「勾魂索」重击一人并判罪（再挨 2 下 +25%）；
  //   素魄无常（白，借校尉御前图 + 军旗光层）：「素魄招魂幡」首领回 3% 血 + 场上阴兵攻 ×1.5 / 「斩魄刀」普攻。
  //   任一卫在场：首领受伤 −GUARD_DR（70%），头上挂「护驾 −70%」小牌；两卫都死才解除。卫不算「满朝文武」人数、不绑君臣印。
  const GUARD = [{ id: 'xuanjia', n: '玄冥无常', ct: 'suohun', pos: [520, 655], sk: ['勾魂索', '玄冥锁魂'] }, { id: 'sufan', n: '素魄无常', ct: 'xiaowei', pos: [500, 452], sk: ['斩魄刀', '素魄招魂幡'] }];
  Object.assign(C, { GUARD_BROKEN: 1.8, P3_TAKEN: 1.6, GUARD_DR: .7, GUARD_HP: .035, GUARD_ATK: .35, GUARD_HEAL: .03 });
  const guardsAlive = M => (M && M.p5 && M.p5.guard ? M.p5.guard.filter(u => u.alive) : []);
  function spawnGuards(b, M) { const e = M.e; M.p5.guard = []; let m; try { m = makeEnemy('tw_bingjia', 6); } catch (er) { return; }
    for (const G of GUARD) { const u = addUnit(b, Object.assign({}, m, { name: G.n, key: 'r739_' + G.id, x: G.pos[0], y: G.pos[1], gauge: 70 + Math.random() * 20, spd: Math.max(m.spd || 9, C.SOL_SPD), h: 300,
        _r666s: { slot: -1, nm: G.n, art: 'zu', ct: G.ct, t0: nowS(), clip: 'idle', guard: G } }));
      u.hp = u.maxhp = Math.round(e.maxhp * C.GUARD_HP); u.atk = Math.round(e.atk * C.GUARD_ATK); u.def = Math.round((u.def || 0) * 1.2);
      if (R6()) { R695.attach(u, 'e', G.ct); R695.pre('e', G.ct); } u.ai = async (en, bb) => { try { await guardAct(en, bb || B()); } catch (er) { console.warn('R739 guard', er); } return true; };
      M.p5.guard.push(u); }
    try { const A = window.R657; if (A && A.D && A.D.vo && A.D.vo.yws_p1n_zhao_1 && A.vo) A.vo('yws_p1n_zhao_1'); else line('ywsm_p5_summon'); } catch (er) {}
    try { floatText(W / 2, 200, GUARD.map(g => g.n).join(' · ') + ' 护驾', '#ffe08a', 58, 1.6, typeof BRUSH !== 'undefined' ? BRUSH : undefined); } catch (er) {} LOG.push(['guards']); }
  async function guardAct(u, b) { const M = b && b._r666; if (!M || !M.p5 || !u.alive || !u._r695) return; const S = u._r666s, G = S.guard, hs = alive(b), e = M.e; if (!hs.length) return;
    S.n = (S.n || 0) + 1; const sk = S.n % 2 === 1, act = sk ? 'extra' : 'attack'; let tl = [], tl2 = [], tgt = null;
    if (G.id === 'xuanjia') { if (sk && S.n % 4 === 1) { tl = hs.slice().sort(() => Math.random() - .5).slice(0, 2); tgt = tl[0]; } else { tgt = hs.slice().sort((a, c) => a.hp / a.maxhp - c.hp / c.maxhp)[0]; tl = [tgt]; } }
    else { if (sk) { tl = solAlive(M).concat(guardsAlive(M).filter(x => x !== u)).slice(0, 2); if (!tl.length) tl = [e]; } else { tgt = R(hs); tl = [tgt]; } }
    const kind = G.id === 'xuanjia' ? (sk ? (S.n % 4 === 1 ? 'lock' : 'hook') : 'atk') : (sk ? 'banner' : 'atk');
    const A = R695.play(u, act, { tl, tl2, dir: tgt || tl[0] }), name = kind === 'lock' ? G.sk[1] : kind === 'hook' ? G.sk[0] : kind === 'banner' ? G.sk[1] : G.id === 'xuanjia' ? '钩链' : G.sk[0]; if (!A) return;
    ft(u, name, sk ? '#ffd88a' : '#e6c8ff', sk ? 42 : 32); const t0 = performance.now(); u.pose = 'r695';
    const at = f => wait(Math.max(0, (f - 1) / 24 * 1000 - (performance.now() - t0))); const ok = () => B() === b && u.alive && M.p5;
    await at(A.ev[0]); if (ok()) {
      if (kind === 'atk') hurt5(u, tgt, 1);
      else if (kind === 'hook') { hurt5(u, tgt, 1.6); if (tgt.alive) { tgt._r695mark = 2; ft(tgt, '判罪', '#ff9ab0', 38); } }
      else if (kind === 'lock') for (const H of tl) { hurt5(u, H, .5); if (H.alive) lockH(H); }
      else if (kind === 'banner') { const v = Math.round(e.maxhp * C.GUARD_HEAL); if (e.alive) { e.hp = Math.min(e.maxhp, e.hp + v); try { floatText(e.x, e.y - 300, '+' + v, '#9dffb0', 40); } catch (er) {} }
        for (const x of solAlive(M).concat(guardsAlive(M))) { x._r695buff = C.E_BUFF_N; ft(x, '攻×1.5', '#ffd86a', 28); } } }
    if (kind !== 'banner' && u._r695buff > 0) u._r695buff--;
    LOG.push(['guard', G.id, kind]); await wait(Math.max(0, A.sec * 1000 - (performance.now() - t0))); u.pose = null; }

  if (typeof drawBattle === 'function') drawBattle = (o => function () { const r0 = o.apply(this, arguments); const c7 = window.R711 && R711.push && R711.push();
    try { const b = B(), M = b && b._r666, e = M && M.e; const n = guardsAlive(M).length; if (n && e && e.alive && b.state !== 'end') { const txt = '护驾 -' + Math.round(C.GUARD_DR * 100) + '%', x = e.x + 20, y = Math.max(140, e.y - (e.h || 380) - 18);
        ctx.save(); ctx.font = `24px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; const w = ctx.measureText(txt).width + 26; ctx.fillStyle = 'rgba(28,12,30,.82)'; ctx.fillRect(x - w / 2, y - 17, w, 34); ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - 17, w, 34);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (typeof textOutline === 'function') textOutline(txt, x, y + 1, '#ffb08a', '#1a0800', 4); else { ctx.fillStyle = '#ffb08a'; ctx.fillText(txt, x, y + 1); } ctx.restore(); } } catch (er) {} finally { if (c7) R711.pop(); }
    return r0; })(drawBattle);   // 「护驾」小牌：同 P1 r689 的样式

  // ================= P3 召兵（R739，12-13 作者：P3 召兵太慢）=================
  //   冥蛇唤阴兵：进 P3 先升起 P3_START 个普通鬼兵（R729 新六类，n 版），首领主轨每出手一次补 1 个，场上不足 P3_MAX 时每 P3_EVERY 秒也补 1 个；
  //   兵和 P5 御前兵同一套出手（第 1 手专属招）。P3 没有早朝团灭；进 P4 时退场。
  function p3Spawn(b, M, why) { if (!M.p3 || solAlive(M).length >= C.P3_MAX) return null; const u = spawnSoldier(b, M, null, 'n'); if (u) { M.p3.last = nowS(); M.p3.n++; LOG.push(['p3summon', why, solAlive(M).length]); if (M.p3.n === 1) try { floatText(M.e.x + 40, M.e.y - 345, '冥蛇唤兵', '#d9b8ff', 54, 1.3); } catch (er) {} } return u; }
  function initP3(b, M) { M.p3 = { sol: [], a: 0, n: 0, last: nowS(), run: 0 }; for (let i = 0; i < C.P3_START; i++) p3Spawn(b, M, 'init'); LOG.push(['p3init']); }
  function clearP3(b, M) { if (!M.p3) return; for (const u of M.p3.sol.slice()) delUnit(b, u); M.p3 = null; }

  // ================= 包装 =================
  enemyAct = (orig => async function (e) { const b = B(), M = b && b._r666; if (!M || M.e !== e || M.lock || M.enraged || !e.alive) return orig.apply(this, arguments);
    const f = formOf(e);
    if (f === 3 && M.p4) { await p4Before(b, M); const seen = new Set(), iv = setInterval(() => { try { seen.add(R651.st(e).clip); } catch (er) {} }, 30); let r;
      try { r = await orig.apply(this, arguments); } finally { clearInterval(iv); } if (B() === b && e.alive) await p4After(b, M, e, seen); return r; }
    if (f === 4 && M.p5) return p5Act(b, M, e, orig, this, arguments);
    if (f === 2 && M.p3) { M.p3.a++; if (M.p3.a % 3 === 1) p3Spawn(b, M, 'act'); }
    return orig.apply(this, arguments); })(enemyAct);

  let CUR5 = null;
  doHeroAction = (orig => async function (k) { const b = B(), M = b && b._r666, P = b && b.P;
    if (!M || !M.p5 || !P || b.state === 'pick') return orig.apply(this, arguments);
    const mao = P._r666mao, bind = M.p5.bind, rec = { k, hitBoss: false }; CUR5 = rec; let r; M.p5.sinceBow = (M.p5.sinceBow || 0) + 1;
    try { r = await orig.apply(this, arguments); } finally { CUR5 = null; }
    try { if (B() !== b || b.state === 'pick') return r;
      if (k === 'tunshi' && rec.hitBoss) { mpAdd(M, -C.TUNSHI_DRAIN); ft(M.e, '灵力 -' + C.TUNSHI_DRAIN + '%', '#9fb0ff', 34); LOG.push(['tunshi']); }
      if (mao && P._r666mao) { P._r666mao = 0; if (k === 'def') { P._r666maoFx = { k: 'mao_ans', t0: nowS() }; line('ywsm_p5_maook'); LOG.push(['maoOk', P.name]); } else if (P.alive) { line('ywsm_p5_maokill'); if (P5J) { P._r666maoFx = { k: 'mao_exec', t0: nowS() }; preC('mao_exec'); await wait(9 / 24 * 1000); } const res = hitHero(P, P.hp + P.maxhp, { hm: true }); LOG.push(['maoKill', P.name, res]); } }
      if (/^(bingxin|riyue)$/.test(k)) for (const u of heroes(b)) if (u._r666kneel) { u._r666kneel = 0; ft(u, '起身', '#dff8ff', 34); }
      if (bind && M.p5.bind === bind && sigOf(bind.h) !== bind.sig && !bind.free) { bind.free = true; LOG.push(['bindBuff']); }
    } catch (er) { console.warn('R666b act', er); }
    return r; })(doHeroAction);

  applyDamage = (orig => function (t, d) { const b = B(), M = b && b._r666;
    try { if (M && M.p5 && t === M.e && typeof d === 'number' && d > 0) { if (guardsAlive(M).length) arguments[1] = d = Math.max(1, Math.round(d * (1 - C.GUARD_DR))); else if (M.p5.gfree) arguments[1] = d = Math.round(d * C.GUARD_BROKEN); } } catch (er) {}   // 护驾在：−70%；双卫都倒：帝君失衡，受伤 ×GUARD_BROKEN
    try { if (M && M.p3 && t === M.e && typeof d === 'number' && d > 0 && formOf(t) === 2) arguments[1] = d = Math.round(d * C.P3_TAKEN); } catch (er) {}   // R739b：P3 首领出手变多、我方出手被阴兵分走 → 冥蛇受伤 ×P3_TAKEN，把 P3 时长拉回约 1.5 分钟
    try { if (M && grp(M) && t === M.e && t._r695sh > 0 && typeof d === 'number' && d > 0) { const a = Math.min(t._r695sh, d); t._r695sh -= a; arguments[1] = d - a; try { floatText(t.x + 40, t.y - 260, '护体 -' + Math.round(a), '#c9ffb0', 30); } catch (er) {} if (arguments[1] <= 0) { LOG.push(['shield', a]); return; } } } catch (er) {}
    let pre = null; try { if (M && t && t._r666h && t.alive && M.p4) { const att = b.active && b.active.side === 'hero' ? b.active : null, H = t._r666h;
        const ah = att && att.ally === 'yunting' && b.curSk && b.curSk !== 'atk';   // 占位：云霆的技能 = 减疗
        if (ah) { H.ah = C.ANTIHEAL_TURNS; ft(t, '减疗', '#d8ccff', 30); }
        if (H.kind === 'neck') { const w = att && window.WX5 ? WX5.unitWx(att) : null; if (w === 'huo' || w === 'shui' || ah) { sealNeck(b, M, t, ah ? 'ah' : w); return; } } }
      if (CUR5 && M && t === M.e) CUR5.hitBoss = true;
      if (M && M.p5 && t && t._r666s && t._r666s.guard) { const gu = t; setTimeout(() => { try { if (!gu.alive && M.p5) { delUnit(b, gu); if (!guardsAlive(M).length && !M.p5.gfree) { M.p5.gfree = 1; ft(M.e, '护驾已破 · 帝君失衡', '#ffb08a', 46); mpAdd(M, -2 * C.KILL_MP); LOG.push(['guardsDown']); } } } catch (er) {} }, 1700); }
      else if (M && M.p5 && t && t._r666s) pre = t; else if (M && M.p3 && t && t._r666s) { const p3u = t; setTimeout(() => { try { if (!p3u.alive && M.p3) { const i = M.p3.sol.indexOf(p3u); if (i >= 0) M.p3.sol.splice(i, 1); delUnit(b, p3u); } } catch (er) {} }, 1700); } } catch (er) {}
    const r = orig.apply(this, arguments);
    try { if (M && t && t._r666h && !t.alive && M.p4 && M.p4.heads.includes(t)) { if (t._r666h.kind === 'neck') { t.alive = true; t.hp = t.maxhp; } else toNeck(b, M, t); }
      if (M && t === M.e && !t.alive) { clearP4(b, M); clearP3(b, M); if (M.p5 && M.p5.guard) for (const u of M.p5.guard.slice()) delUnit(b, u); if (M.p5) for (const u of M.p5.sol.slice()) delUnit(b, u); }
      if (pre && !pre.alive && M.p5) { mpAdd(M, -C.KILL_MP); ft(M.e, '灵力 -' + C.KILL_MP + '%', '#9fb0ff', 30); LOG.push(['solKill', pre._r666s.nm]); const bd = M.p5.bind; if (bd && bd.m === pre) { M.p5.bind = null; if (P5J) { M.p5.bfx = { k: 'bind_death', t0: nowS(), A: chest(pre), Bp: chest(bd.h) }; preC('bind_death'); } line('ywsm_p5_bindkill'); if (bd.h.alive) { bd.h._r666hm = 0; bd.h.hp = 0; bd.h.alive = false; burst(bd.h.x, bd.h.y - bd.h.h * .5, ['#ffd86a', '#fff'], 40); } LOG.push(['bindKill', bd.h.name]); }
        setTimeout(() => { try { if (!pre.alive) delUnit(b, pre); const i = M.p5.sol.indexOf(pre); if (i >= 0) M.p5.sol.splice(i, 1); } catch (er) {} }, pre._r695 ? 1600 : 900); }
    } catch (er) { console.warn('R666b dmg', er); }
    return r; })(applyDamage);

  // 每帧：进 P4 / P5、P5 死人加蓝、跪伏遇免控起身、点龙首图标选目标
  const ICON = 26, IGAP = 30;
  function iconRects(M) { if (!M.p4) return []; const a = R693on() ? R693.iconAnchor() : R666._.headAnchor(M.e), n = M.p4.heads.length, x0 = a.x - (n * IGAP) / 2; return M.p4.heads.map((h, i) => ({ h, x: x0 + i * IGAP, y: a.y, w: ICON, h2: ICON })); }
  updateBattle = (orig => function (dt) { const b = B(), M = b && b._r666;
    try { if (M && M.p4 && typeof input !== 'undefined' && input.tapped && (b.state === 'pick' || b.state === 'menu')) { const w7 = !!(window.R719 && R719.on()), t = w7 ? input.tapped : window.R711 ? R711.toW(input.tapped) : input.tapped, hit = w7 ? iconRects(M).map(r => [r, Math.hypot(t.x - r.x - r.w / 2, t.y - r.y - r.h2 / 2)]).filter(q => Math.abs(t.x - q[0].x - q[0].w / 2) <= 22 && Math.abs(t.y - q[0].y - q[0].h2 / 2) <= 22).sort((p, q) => p[1] - q[1]).map(q => q[0])[0] : iconRects(M).find(r => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h2);   // R719 广角：图标画在屏幕层、点选区 44×44（取最近的那个）
        if (hit && hit.h.alive) { input.tapped = null; M.p4.sel = hit.h; try { playSnd('ui_click'); } catch (er) {} if (b.state === 'pick') { if (window.R86 && R86.READY && R86.READY()) b.pickSel = hit.h; else { b.__picked = hit.h; b.state = 'act'; doHeroAction(b.pickK); } } return; } } } catch (er) {}
    const kg = M && M.p5 && b.state === 'run' ? heroes(b).filter(u => u._r666kneel && u.alive).map(u => [u, u.gauge || 0]) : null;   // 跪伏减速：记下本帧前的行动条
    const r = orig.apply(this, arguments);
    try { if (kg && kg.length && battle === b && b.state === 'run') for (const [u, g0] of kg) if (u._r666kneel && u.alive && u.gauge > g0) u.gauge = g0 + (u.gauge - g0) * C.KNEEL_SPD; } catch (er) {}
    try { if (!M || battle !== b || !M.e) return r; const e = M.e, f = formOf(e), s = window.R651 && R651.st(e);
      if (!M.lock && e.alive && s && !s.trans) { if (f === 2 && !M.p3 && !M.p3done && !M.p4 && !M.p5 && R6()) { M.p3done = 1; initP3(b, M); } if (f === 3 && !M.p4 && !M.p5) initP4(b, M); if (f === 4 && !M.p5) initP5(b, M); }
      if (M.p3 && f === 2 && e.alive && b.state === 'run') { M.p3.run += Math.min(.1, dt || .016); if (M.p3.run >= C.P3_EVERY) { M.p3.run = 0; p3Spawn(b, M, 'time'); } }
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
  const AIM4 = {}, img4 = p => { let im = AIM4[p]; if (!im) { im = AIM4[p] = new Image(); im.decoding = 'async'; im.src = 'r666/' + p + '?v=1'; } return im.complete && im.naturalWidth ? im : null; };
  const p3 = n => String(n).padStart(3, '0');
  function p4Ready(M) { if (!HD || !HD.parts) return false; let ok = !!img4('p4/base.webp'); for (let i = 1; i <= 9; i++) if (!img4('p4/H' + i + '.webp')) ok = false; return ok; }
  function p4Body(M) { const e = M.e, P = R651.ix().forms[3].place, k = P.s * 1.15, X = px => e.x + (e.ox || 0) + (P.x0 + px * P.s - 326) * 1.15, Y = py => e.y + (e.oy || 0) + (P.y0 + py * P.s - 504) * 1.15;
    const put = (im, r) => { if (im) ctx.drawImage(im, X(r[0]), Y(r[1]), r[2] * k, r[3] * k); };
    ctx.save(); if (e.hurt > .5) ctx.filter = 'brightness(1.5)'; put(img4('p4/base.webp'), HD.parts.base);
    const b = B(); for (let i = 8; i >= 0; i--) { const n = 'H' + (i + 1), sv = M.p4.sv && M.p4.sv[i];
      if (!sv) { put(img4('p4/' + n + '.webp'), HD.parts[n]); continue; }
      let ck = n + '_' + sv.st, c = HD.clips[ck], f = Math.floor((nowS() - sv.t0) * 24);
      if (sv.st === 'cut' && c && f >= c.n) { sv.st = 'stump'; sv.t0 = nowS(); ck = n + '_stump'; c = HD.clips[ck]; f = 0; }
      if (!c) continue; if (f >= c.n) f = c.loop ? f % c.n : c.n - 1;
      const im = img4('p4/' + ck + '/' + p3(f + 1) + '.webp') || (sv.lim && sv.lk === ck ? sv.lim : null); if (im) { sv.lim = im; sv.lk = ck; put(im, [c.x, c.y, c.w, c.h]); } }
    ctx.restore();
    const sel = (b && b.pickSel && b.pickSel._r666h) ? b.pickSel : M.p4.sel; if (sel && sel.alive && sel._r666h.sub == null && sel._r666h.kind !== 'neck') { const n = 'H' + (sel._r666h.slot + 1); if (HD.sel[n]) { ctx.save(); ctx.globalAlpha = .75 + .25 * Math.sin(nowS() * 6); put(img4('p4/sel_' + n + '.webp'), HD.sel[n]); ctx.restore(); } } }
  const EIM = {}, eimg = p => { let im = EIM[p]; if (!im) { im = EIM[p] = new Image(); im.src = 'r666/e/' + p + '.webp?v=1'; } return im.complete && im.naturalWidth ? im : null; };
  drawUnit = (orig => function (u) { const b0 = B(), M0 = b0 && b0._r666;
    if (M0 && M0.p5 && M0.p5.court && P5J) { const f = (nowS() - M0.p5.court) * 24; if (u === M0.e || u._r666s) { const a = ctx.globalAlpha; ctx.globalAlpha = 0; try { return orig.apply(this, arguments); } finally { ctx.globalAlpha = a; } }
      if (u.side === 'hero') { ctx.save(); ctx.globalAlpha *= Math.max(0, Math.min(1, 1 - (f - 34) / 4)); try { return orig.apply(this, arguments); } finally { ctx.restore(); } } }
    if (u && u._r666s && !u._r695 && EJ && EJ[u._r666s.art]) { const S5 = u._r666s, m = EJ[S5.art], now = nowS(), cell = m._cell;
      if (!u.alive && S5.clip !== 'death') { S5.clip = 'death'; S5.t0 = now; } else if (u.alive) { if (u.pose === 'atk' && S5.lp !== 'atk') { S5.clip = 'attack'; S5.t0 = now; } else if (u.hurt > .6 && S5.clip === 'idle') { S5.clip = 'hit'; S5.t0 = now; } } S5.lp = u.pose;
      let c = m[S5.clip] || m.idle, f = Math.floor((now - S5.t0) * 24); if (f >= c.n) { if (S5.clip === 'idle') f %= c.n; else if (S5.clip === 'death') f = c.n - 1; else { S5.clip = 'idle'; S5.t0 = now; c = m.idle; f = 0; } }
      const im = eimg(S5.art + '/' + S5.clip); if (im) { if (u.alive) { const keep = u.key; u.key = '__r627m_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }
        const sc = (u.h || 240) / 250, x = u.x + (u.ox || 0), y = u.y + (u.oy || 0); ctx.save(); if (!u.alive) ctx.globalAlpha *= Math.max(0, 1 - Math.max(0, now - S5.t0 - .8) * 1.5); if (u.hurt > .5) ctx.filter = 'brightness(1.7)';
        ctx.drawImage(im, (f % 6) * cell[0], Math.floor(f / 6) * cell[1], cell[0], cell[1], x - cell[2] * sc, y - cell[3] * sc, cell[0] * sc, cell[1] * sc); ctx.restore(); return; } }
    if (u && u._r666h) return;
    try { const b = B(), M = b && b._r666; if (M && M.p4 && u === M.e && u.alive && formOf(u) === 3) { const s = R651.st(u);
        if (s && !s.trans && (s.clip === 'idle' || s.clip === 'hit') && p4Ready(M)) { const a = ctx.globalAlpha; ctx.globalAlpha = 0; let r; try { r = orig.apply(this, arguments); } finally { ctx.globalAlpha = a; } p4Body(M); M.p4.artOn = true; return r; } M.p4.artOn = false; } } catch (e) {}
    return orig.apply(this, arguments); })(drawUnit);
  function drawHead(u) { if (!u.alive) return; if (R693on()) return R693.drawHead(u); { const M = B() && B()._r666; if (M && M.p4 && M.p4.artOn && u._r666h.sub == null) return; }
    const H = u._r666h, K = KIND[H.kind], t = nowS(), x = u.x, y = u.y - 30, b = B(), sel = b && (b.pickSel === u || (b._r666 && b._r666.p4 && b._r666.p4.sel === u));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sel ? 1 : .45; const r = (H.kind === 'neck' ? 16 : 20) * (1 + Math.sin(t * 3 + H.slot) * .06) * (sel ? 1.5 : 1);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2); g.addColorStop(0, K.c); g.addColorStop(.4, K.c + '88'); g.addColorStop(1, K.c + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 7); ctx.fill(); ctx.restore();
    if (sel) { ctx.save(); ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, 7); ctx.stroke(); ctx.restore(); }
    if (H.ah > 0) { ctx.save(); ctx.font = `16px ${BRUSH}`; ctx.textAlign = 'center'; textOutline('疗', x + r, y - r, '#d8ccff', '#1a0a2a', 3); ctx.restore(); } }
  function drawIcons(M) { const t = nowS(); for (const R2 of iconRects(M)) { const h = R2.h, K = KIND[h._r666h.kind], cx = R2.x + ICON / 2, cy = R2.y + ICON / 2, b = B(), sel = b && (b.pickSel === h || M.p4.sel === h);
      ctx.save(); ctx.fillStyle = 'rgba(12,6,18,.82)'; ctx.beginPath(); ctx.arc(cx, cy, ICON / 2 + 3, 0, 7); ctx.fill();
      const ui = img4('p4/ui/' + h._r666h.kind + '.png'); if (ui) ctx.drawImage(ui, R2.x - 1, R2.y - 1, ICON + 2, ICON + 2); else { ctx.fillStyle = K.c; ctx.globalAlpha = h._r666h.kind === 'neck' ? .5 : .95; ctx.beginPath(); ctx.arc(cx, cy, ICON / 2 - 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = h._r666h.kind === 'neck' ? '#ff9a8a' : '#fff2c0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, ICON / 2 + 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (h._r666h.kind === 'neck' ? h._r666h.t / C.NECK_TURNS : h.hp / h.maxhp)); ctx.stroke();
      if (sel) { ctx.strokeStyle = `rgba(255,242,192,${.6 + .4 * Math.sin(t * 8)})`; ctx.lineWidth = 2; ctx.strokeRect(R2.x - 4, R2.y - 4, ICON + 8, ICON + 8); }
      ctx.restore(); } }
  // 光效版（作者 12-10 要光效风格）：有就用，滤色叠加
  const LMAP = { kneel: 'kneelL', mao_idle: 'mao_idleL', mao_exec: 'mao_execL', mao_ans: 'mao_ansL', moon_full: 'moon_fullL', moon_drain: 'moon_drainL', court_sol: 'court_solL', court_light: 'court_fx', moon_up0: 'moon_upL0', moon_up1: 'moon_upL1', moon_up2: 'moon_upL2', moon_up3: 'moon_upL3', moon_up4: 'moon_upL4' };
  const LK = k => (P5J && LMAP[k] && P5J.clips[LMAP[k]]) ? LMAP[k] : k;
  const preC = k0 => { const k = LK(k0), c = P5J && P5J.clips[k]; if (c) for (let f = 0; f < c.n; f++) img4('p5/' + k + '/' + p3(f + 1) + '.webp'); };
  const chest = u => ({ x: u.x + (u.ox || 0), y: u.y + (u.oy || 0) - (u.h || 230) * .55 });
  // 一段 p5 帧：o.anchor 给了就按单位脚底挂（局部画布锚点 + 缩放），否则按战场坐标
  function p5Draw(k0, t0, o = {}) { const k = LK(k0), c = P5J.clips[k]; if (!c) return false; let f = Math.floor((nowS() - t0) * 24); if (f < 0) f = 0; if (f >= c.n) { if (c.loop) f %= c.n; else return false; }
    const im = img4('p5/' + k + '/' + p3(f + 1) + '.webp') || (o.last && o.last[k]); if (!im) return true; if (o.last) o.last[k] = im;
    const sb = c.blend === 'screen'; if (sb) { ctx.save(); ctx.globalCompositeOperation = 'screen'; }
    if (o.u) { const u = o.u, sc = o.sc || 1, fx0 = u.x + (u.ox || 0), fy0 = u.y + (u.oy || 0); ctx.drawImage(im, fx0 + (c.x - o.anchor[0]) * sc, fy0 + (c.y - o.anchor[1]) * sc, c.w * sc, c.h * sc); }
    else ctx.drawImage(im, c.x, c.y, c.w, c.h); if (sb) ctx.restore(); return true; }
  function bindXf(A, Bp, fn) { const R0 = P5J.bind_ref, A0 = R0[0], B0 = R0[1], th = Math.atan2(Bp.y - A.y, Bp.x - A.x) - Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), sc = Math.hypot(Bp.x - A.x, Bp.y - A.y) / Math.hypot(B0[0] - A0[0], B0[1] - A0[1]);
    ctx.save(); ctx.translate(A.x, A.y); ctx.rotate(th); ctx.scale(sc, sc); ctx.translate(-A0[0], -A0[1]); try { fn(); } finally { ctx.restore(); } }
  const L5 = {};
  function drawP5Back(b, M) { const P5 = M.p5, t = nowS(); if (!P5J || !M.e.alive) return;
    (() => { if (P5.mfx && p5Draw(P5.mfx.k, P5.mfx.t0, { last: L5 })) return; P5.mfx = null;
      const ph = Math.min(5, P5.moon); if (ph >= 5) { if (!P5.fullT) P5.fullT = t; p5Draw('moon_full', P5.fullT, { last: L5 }); return; } P5.fullT = 0;
      const r = P5J.moon[ph], im = img4('p5/moon' + ph + '.webp'); if (im) ctx.drawImage(im, r[0], r[1], r[2], r[3]); })();
    if (P5.court) { p5Draw('court_boss', P5.court, { last: L5 }); p5Draw('court_sol', P5.court, { last: L5 }); } }
  function drawP5Art(b, M) { const e = M.e, P5 = M.p5, t = nowS();
    if (P5.drain && !p5Draw('moon_drain', P5.drain, { last: L5 })) P5.drain = 0;
    for (const u of heroes(b)) { if (u._r666kneel && u.alive) p5Draw('kneel', P5.kneelT || (P5.kneelT = t), { u, anchor: [192, 333], sc: (u.h || 230) / 240, last: L5 });
      if (u._r666mao && u.alive) p5Draw('mao_idle', u._r666maoT || (u._r666maoT = t), { u, anchor: [320, 557], sc: (u.h || 230) / 250, last: L5 });
      if (u._r666maoFx && !p5Draw(u._r666maoFx.k, u._r666maoFx.t0, { u, anchor: [320, 557], sc: (u.h || 230) / 250, last: L5 })) u._r666maoFx = null; }
    if (!heroes(b).some(u => u._r666kneel)) P5.kneelT = 0;
    const bd = P5.bind; if (bd && bd.h.alive && bd.m.alive) { const A = chest(bd.m), Bp = chest(bd.h); bindXf(A, Bp, () => { if (bd.fx && p5Draw(bd.fx.k, bd.fx.t0, { last: L5 })) return; if (bd.fx) { bd.fx = null; bd.ht = t; } p5Draw('bind_hold', bd.ht || t, { last: L5 }); }); }
    if (P5.bfx) { const q = P5.bfx; bindXf(q.A, q.Bp, () => { if (!p5Draw(q.k, q.t0, { last: L5 })) P5.bfx = null; }); }
    if (P5.court) { p5Draw('court_light', P5.court, { last: L5 }); const f = (t - P5.court) * 24; if (f >= 16 && f <= 27) { const im = img4('p5/cap.webp'), r = P5J.cap; if (im) ctx.drawImage(im, r[0], r[1], r[2], r[3]); } }
    // 灵力条（R665 12/06，与灵潮条同挂点）+ 月相图标
    if (!e.alive) return; const a = R666._.headAnchor(e), sc = .72, X = a.x - 180 * sc, Y = a.y + 14 - 72 * sc - 8 * sc, base = img4('p5/mp_base.png'), fill = img4('p5/mp_fill.png'), v = Math.max(0, Math.min(1, e.mp / e.maxmp));
    if (base) { ctx.drawImage(base, X, Y, 360 * sc, 72 * sc); if (fill) { const w = Math.round(260 * v); if (w > 0) ctx.drawImage(fill, 44, 0, w, 72, X + 44 * sc, Y, w * sc, 72 * sc); } if (v >= 1) { const fl = img4('p5/mp_flash.png'); if (fl) ctx.drawImage(fl, X, Y, 360 * sc, 72 * sc); } }
    const mi = img4('p5/mi' + Math.min(5, P5.moon) + '.png'); if (mi) ctx.drawImage(mi, X + 360 * sc - 6, Y + 6, 40, 40); }
  function drawP5(b, M) { if (P5J) return drawP5Art(b, M); const e = M.e, P5 = M.p5, t = nowS(); if (!e.alive) return; const a = R666._.headAnchor(e), w = 200, x = a.x - w / 2, y = a.y;
    ctx.save(); ctx.fillStyle = 'rgba(10,6,20,.8)'; ctx.fillRect(x - 3, y - 3, w + 6, 14); ctx.fillStyle = '#4a7aff'; ctx.fillRect(x, y, w * (e.mp / e.maxmp), 8); ctx.strokeStyle = '#8aa0ff'; ctx.lineWidth = 1; ctx.strokeRect(x - 3, y - 3, w + 6, 14);
    for (let i = 0; i < C.MOON_MAX; i++) { const cx = x + w + 18 + i * 16, on = i < P5.moon; ctx.fillStyle = on ? '#ff3040' : 'rgba(80,20,30,.7)'; if (on && P5.moon >= C.MOON_MAX - 1) { ctx.shadowColor = '#ff3040'; ctx.shadowBlur = 8 + 6 * Math.sin(t * 8); } ctx.beginPath(); ctx.arc(cx, y + 4, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
    ctx.restore();
    const mark = (u, ch, col, dx) => { ctx.save(); ctx.font = `26px ${BRUSH}`; ctx.textAlign = 'center'; textOutline(ch, u.x + (u.ox || 0) + dx, u.y - Math.min(u.h || 220, 320) - 16, col, '#2a1000', 4); ctx.restore(); };
    for (const u of heroes(b)) { if (!u.alive) continue; if (u._r666kneel) { mark(u, '跪', '#ff9a8a', -30); ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#300010'; ctx.beginPath(); ctx.ellipse(u.x, u.y - 4, 60, 16, 0, 0, 7); ctx.fill(); ctx.restore(); }
      if (u._r666mao) { const bob = Math.sin(t * 3) * 4; ctx.save(); ctx.fillStyle = '#c9a35a'; ctx.fillRect(u.x - 16, u.y - Math.min(u.h || 220, 320) - 70 + bob, 32, 40); ctx.font = `26px ${BRUSH}`; ctx.textAlign = 'center'; ctx.fillStyle = '#3a1a00'; ctx.fillText('卯', u.x, u.y - Math.min(u.h || 220, 320) - 40 + bob); ctx.restore(); } }
    const bd = P5.bind; if (bd && bd.h.alive && bd.m.alive) { mark(bd.h, '印', '#ffd86a', 30); mark(bd.m, '印', '#ffd86a', 0); ctx.save(); ctx.strokeStyle = 'rgba(255,216,106,.35)'; ctx.setLineDash([4, 10]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bd.h.x, bd.h.y - bd.h.h * .5); ctx.lineTo(bd.m.x, bd.m.y - (bd.m.h || 200) * .5); ctx.stroke(); ctx.restore(); } }
  drawFx = (orig => function (layer) { try { const b = B(), M = b && b._r666; if (!(layer || 0) && M && M.p5 && b.state !== 'end') drawP5Back(b, M); } catch (e) {} const r = orig.apply(this, arguments); try { const b = B(), M = b && b._r666; if ((layer || 0) === 1 && M && b.state !== 'end') { if (M.p4) { for (const h of M.p4.heads) drawHead(h); if (window.R719 && R719.on()) R719.scr(() => drawIcons(M)); else drawIcons(M); } if (M.p5) drawP5(b, M); } } catch (e) {} return r; })(drawFx);

  // ================= 测试条按钮 =================
  // 12-10 修：跳 P5 时「开场喊话又播一次」——① P1/P2 开局排在 r657 喊话队列里、还没念到的台词（灵潮起 / 玺在朕手 / 第一剑…）跳过去以后照样念出来；
  //   ② 正在变身（r651 runTrans 还在跑）时硬跳，变身流程跑完会再把形态 / 变身台词改一遍，r657 又念一次转阶段 + 「众卿，平身」。
  //   改为：正在变身就等变身演完再跳；跳的同时清掉队列里不属于目标阶段的首领台词。
  async function jump(form) { const b = B(), M = b && b._r666; if (!M) { try { toast('先进殷无赦的战斗'); } catch (e) {} return; } const e = M.e, s = R651.st(e);
    if (s.trans) { try { toast('等这次变身演完再跳', 1400); } catch (er) {} for (let i = 0; i < 300 && s.trans && B() === b; i++) await wait(50); if (B() !== b || b._r666 !== M) return; }
    try { const A = window.R657, re = form === 4 ? /^(yws_p5_|ywsm_p5_)/ : /^(yws_p4_|ywsm_p4_)/; if (A && A.VQ) for (let i = A.VQ.length - 1; i >= 0; i--) if (!re.test(A.VQ[i].key)) A.VQ.splice(i, 1);
      const m = e._r657; if (m) m.trans = false; } catch (er) {}
    M.lock = false; M.mode = 'free'; M.sw = null; M.noheal = false; M.caps.clear(); M.extra = false; e.hp = Math.floor(e.maxhp * (form === 3 ? .39 : .19)); s.form = form; s.clip = 'idle'; s.t0 = nowS(); s.pend = 0; s.last = null; s.trans = null;
    if (form === 4) { clearP4(b, M); M.p4 = null; } }
  function cutHead() { const M = B() && B()._r666; if (!M || !M.p4) { try { toast('不在 P4'); } catch (e) {} return; } const h = M.p4.heads.find(h => h.alive && h._r666h.kind !== 'neck'); if (!h) return; applyDamage(h, h.maxhp * 10 + 999, false); }   // R693：原 hp+1 会被五行减伤吃掉、偶尔斩不断
  function headState() { const M = B() && B()._r666; if (!M || !M.p4) { try { toast('不在 P4'); } catch (e) {} return ''; } const s = M.p4.heads.map(h => KIND[h._r666h.kind].n + (h._r666h.kind === 'neck' ? '(' + h._r666h.t + ')' : Math.round(h.hp / h.maxhp * 100) + '%') + (h._r666h.ah > 0 ? '·减疗' : '')).join(' ');
    try { toast(s, 5000); } catch (e) {} return s; }
  function moonFull() { const M = B() && B()._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } M.p5.moon = C.MOON_MAX - 1; M.e.mp = M.e.maxmp; }
  function summon4() { const b = B(), M = b && b._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } while (solAlive(M).length < 4) if (!spawnSoldier(b, M)) break; if (P5J) for (const kk of ['court_boss', 'court_sol', 'court_light']) preC(kk); }
  let cyc = 0; const nextHero = () => { const hs = alive(B()); return hs.length ? hs[(cyc++) % hs.length] : null; };
  function testBind() { const b = B(), M = b && b._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } if (!solAlive(M).length) spawnSoldier(b, M); bindOn(b, M, nextHero(), solAlive(M)[0]); }
  function testMao() { const M = B() && B()._r666; if (!M || !M.p5) { try { toast('不在 P5'); } catch (e) {} return; } maoOn(B(), M, nextHero()); }
  function mount() { const bar = document.getElementById('r640bar'); if (!bar) return false; if (bar.querySelector('[data-r666b]')) return true;
    for (const [t, f] of [['进P4', () => jump(3)], ['斩一头', cutHead], ['头状态', headState], ['进P5', () => jump(4)], ['血月满', moonFull], ['召满4兵', summon4], ['君臣印', testBind], ['点卯', testMao]]) { const x = document.createElement('button'); x.textContent = t; x.dataset.r666b = 1; x.onclick = f; bar.insertBefore(x, bar.firstChild); }
    bar.style.flexWrap = 'wrap'; bar.style.justifyContent = 'flex-end'; bar.style.maxWidth = '96vw'; return true; }
  { let n = 0; const iv = setInterval(() => { if (mount() || ++n > 60) clearInterval(iv); }, 500); }

  window.R666B = { KINDS: KIND, live: k => { const M = B() && B()._r666; return M ? live(M, k) : []; }, dbg: () => { const M = B() && B()._r666; return { HD: !!HD, parts: !!(HD && HD.parts), ready: M && M.p4 ? p4Ready(M) : null, artOn: M && M.p4 && M.p4.artOn, clip: M && R651.st(M.e).clip }; }, C, KIND, jump, cutHead, headState, moonFull, summon4, testBind, testMao, spawnSoldier, bindOn, maoOn, eliteAct, spawn: nm => { const b = B(), M = b && b._r666; return M && M.p5 ? spawnSoldier(b, M, nm) : null; } };
})();
