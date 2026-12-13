// ================= R731 · 殷无赦 P2「御驾·亲征」五行剑玩法（作者 12-12 定，替换原「口谕猜谜」；只进测试版）=================
// 规矩（作者 12-12）：
//   · 殷无赦身边七剑光环照旧（r702）。每出一把剑：殷无赦挥剑（R724 v2 B_attack「飞剑直刺」，不打人），第 28 帧剑离身，第 38 帧悬到战场正中偏上（Codex 悬剑点 705,308），
//     剑头上挂属性字和血条；出剑同时喊一句口谕（先只出字幕，配音以后补：r657 DATA 登记 ywsm_wx1…7 后自动播）。
//   · 第 1 把「承天」：只有打断白名单技能（叶孤星 夺魄 / 绝影、云霆 杀星 / 九天神雷、林雪 杀星 / 冰封，见 r666 BREAK_K）能一击打碎；别的招打它没用。
//   · 第 2–6 把 金 / 木 / 水 / 火 / 土：各 CFG.HP 血。克它的属性打 → 扣 CFG.KE_DMG、一下碎；生它的属性打 → 不扣血，触发这把剑的全屏大招（打全队最大血 CFG.ULT）；其余属性每下只扣 1。
//   · 一把剑出场后 CFG.LIFE 次行动（两个回合 = 6 次，我方和殷无赦都算，出剑那一手不算）内没被打碎 → 自爆：蓄力 → 剑碎 → 放它的全屏大招，然后下一手出下一把。
//   · 第 7 把「无赦」：打不碎；前六把都处理完后出剑、落下，砸当前血最少的人，致命（CFG.WS_BLOCK：防御 / 护命能挡，作者还没定，先按能挡）。
//   · 「七剑归一」（作者 16:11 新规则）：结算看回到殷无赦身边的剑数 K = 自爆后回去的剑 + 无赦（K ≥ 1，被打碎的不回）。查 CFG.MERGE：
//       K = 1–2 → 剑阵不成：不扣血，收剑退回 P1（托玺、灵潮重来），喊「剑可以碎，朕的朝堂不会散。玉玺——再起！」，第一次退回时屏幕提示「剑阵不足，殷无赦收剑再起」；
//       K = 3 → 全队扣 30% 进 P3；4 → 50%；5 → 80%；≥ 6 → 团灭（必中）。之后照原流程进 P3（r666：解锁血 → r651 t2 变身，变身时照常再扣 10%）。
//   · 原口谕猜谜、镇剑、FALL_DMG 那套在 P2 里停用（r666 里代码留着：R666.WX5 = false 回旧版）；P1 灵潮机制不动；进 P2 第一回合禁疗照旧（出第一把剑后解除）。
// 素材（Codex R730_P2五行剑 定稿）：r731/wx/（五个全屏大招、六种剑碎、自爆蓄力、五色吸收光；meta.json 记每帧的框）。没到 / 没拉完时用代码画的闪光顶着，玩法照跑。
//   承天、无赦各自的大招特效 Codex 还在画：挂点 ART.ult.chengtian / ART.ult.wushe（到了在 meta.json 的 ult 里加 chengtian / wushe 两项即可，代码按同一格式播）。
//   悬剑本体：r666/sw/S{n}_idle（七剑原画，48 帧循环）；飞剑：同一张按 Codex flightFrameMap 的时间（第 27→38 帧）从殷无赦手上飞到悬剑点。
// R731c（12-13）：悬剑本体换 Codex R730 定稿 C 版（剑格加长）七把大悬浮剑 r731/wx/sw_S{n}_idle（16 帧循环，起伏已烘焙在整幅里）/ sw_S{n}_hit（受击闪 6 帧，峰值第 2 帧）；
//   承天「天子令」、无赦三站位也换成 C 版定稿（同名序列直接顶替）。大剑在场时剑碎 / 蓄力 / 吸收这三种原尺寸特效（按原剑 154 高画的）绕悬剑点放大 CFG.FX_K 倍（默认 = 该剑 Codex 实测长度比 ≈3.4），
//   免得大剑一碎变成小剑；蓄力那 12 帧大剑照 Codex bodyOffsetXByFrame 横颤。CFG.FX_K = 1 回原尺寸；R731W.CFG.BIG = false 回旧的放大占位剑。
//   剑环少剑：R731W.ringCount() 给出现在在他身边的剑数（7 − 飞出去还没回来的），Codex 出新剑环图后 r702 按它选图（现在没图，照旧画满环）。
// 测试：R731W.CFG 可改；R731W.st() 看当前状态；R731W.LOG 记事件。
(function () {
  if (window.R731W || typeof enemyAct !== 'function' || typeof afterAct !== 'function' || typeof applyDamage !== 'function') return;
  const CFG = {
    HP: 9999, KE_DMG: 10000, ULT: .3, LIFE: 6, WS_BLOCK: true,
    // R738（作者 12-13 准）：自爆倒数改按真实战斗时间（秒，r666 的战斗时钟 M.clk：对话 / 面板 / 暂停 / 选招菜单不算），不再数行动次数（LIFE 留着不用）——
    //   原来按行动数，身法越快的队伍剑悬得越久、P2 越长。BREAK_GAUGE：剑被打碎 / 自爆完，首领行动条至少推到这么多（下一手马上出下一把：碎得快，下一把来得也快）。
    //   BOOM_DMG：剑悬着时我方打殷无赦本体（或用不克不生的属性打这把剑）的原始伤害，累计到首领最大血 × BOOM_DMG → 倒数提前 LIFE_SEC 秒（攻其本体、剑阵不稳；输出越强，想放的剑爆得越快）。
    LIFE_SEC: 30, BREAK_GAUGE: 90, BOOM_DMG: .06,
    HOVER: [705, 308],
    SW_K: 3.2, BIG: true, FX_K: null,   // 作者 12-12：悬在战场中间的要是又长又大的光剑（约原剑 3–4 倍）；Codex 大尺寸悬浮剑（R730 第3批 v2）到之前先用剑环原剑图放大占位
    // 七剑归一：回到身边的剑数 K → 结果（作者 16:11；最终数字待作者给）
    MERGE: [{ max: 2, fail: true }, { max: 3, pct: .3 }, { max: 4, pct: .5 }, { max: 5, pct: .8 }, { max: 99, wipe: true }],
  };
  const SW = [   // i, 名, 五行（WX5 键）, Codex 元素名, 原剑槽, 口谕
    { n: '承天', el: null, ce: 'chengtian', slot: 1, line: '此剑承天——朕的江山，谁敢断？' },
    { n: '金', el: 'jin', ce: 'metal', slot: 2, line: '天子一剑，所指皆斩。' },
    { n: '木', el: 'mu', ce: 'wood', slot: 3, line: '这殿前一草一木，也是朕的子民。' },
    { n: '水', el: 'shui', ce: 'water', slot: 4, line: '江河听旨——倒灌此殿！' },
    { n: '火', el: 'huo', ce: 'fire', slot: 5, line: '当年兽潮围城，朕就是这样烧退它们的。' },
    { n: '土', el: 'tu', ce: 'earth', slot: 6, line: '这一寸寸，都是大殷的疆土。你们，踩不得。' },
    { n: '无赦', el: null, ce: 'wushe', slot: 7, line: '最后一剑，名曰无赦。' } ];
  const COL = { jin: '#f4eccd', mu: '#a6dc92', shui: '#9fd3ff', huo: '#ffa070', tu: '#e6bd7c', chengtian: '#ffe08a', wushe: '#ff6a5a' };
  const FAIL_LINE = '剑可以碎，朕的朝堂不会散。玉玺——再起！';
  const V = '?v=2', FPS = 24, nowS = () => performance.now() / 1000, p3 = n => String(n).padStart(3, '0');
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const R6 = () => window.R666, X = () => window.WX5;
  const LOG = [];
  // 台词：进 r666 的 LINES，走 r666.line（r657 有配音就播，没有只出字幕）
  { const iv = setInterval(() => { const R = R6(); if (!R || !R.LINES) return; clearInterval(iv); SW.forEach((s, i) => { R.LINES['ywsm_wx' + (i + 1)] = s.line; }); R.LINES.ywsm_wxfail = FAIL_LINE; }, 200); setTimeout(() => clearInterval(iv), 60000); }
  const say = (k, d) => { try { R6().line(k, d); } catch (e) {} };

  // ---------- 素材 ----------
  let MJ = null; fetch('r731/wx/meta.json' + V).then(r => r.ok ? r.json() : null).then(j => { MJ = j; }).catch(() => {});
  const IM = {}; const img = (p, mk = true) => { let im = IM[p]; if (!im && mk) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = p + (p.indexOf('?') < 0 ? V : ''); } return im && im.complete && im.naturalWidth ? im : null; };
  const SEQ = id => MJ && MJ.seq && MJ.seq[id];   // id: ult_metal / shatter_fire / absorb_wood / charge …
  function wantSeq(id) { const Q = SEQ(id), L = []; if (!Q) return L; for (let f = 0; f < Q.n; f++) { if (Q.b && Q.b[f]) L.push('r731/wx/' + id + '/b/' + p3(f) + '.webp'); if (Q.l && Q.l[f]) L.push('r731/wx/' + id + '/l/' + p3(f) + '.jpg'); } return L; }
  const preSeq = id => { for (const p of wantSeq(id)) img(p); };
  const pendSeq = id => wantSeq(id).filter(p => !img(p)).length;
  const swIdle = (slot, f) => img('r666/sw/S' + slot + '_idle/' + p3((f % 48) + 1) + '.webp?v=3');
  // 一段特效：{ id, t0, dx, dy, offx: 每帧剑体横偏移 }；画法：先实体（source-over）再光（lighter）。按悬剑放的整幅图：原点 = 实际悬剑点 − (705,308)
  const PLAY = [];
  function playSeq(id, o = {}) { const Q = SEQ(id); if (!Q) return null; const P = Object.assign({ id, t0: nowS(), dx: 0, dy: 0 }, o); PLAY.push(P); return P; }
  function drawSeq(P) { const Q = SEQ(P.id), f = Math.floor((nowS() - P.t0) * FPS + 1e-6); if (!Q || f >= Q.n) return false; if (f < 0) return true;
    if (Q.dim && Q.dim[f] > .002) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,' + Q.dim[f] + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const ox = P.dx + (P.offx ? P.offx[Math.min(f, P.offx.length - 1)] || 0 : 0);
    const fk = P.k || 1; if (fk !== 1) { const [ax, ay] = MJ.anchor || CFG.HOVER; ctx.save(); ctx.translate(ax + P.dx, ay + P.dy); ctx.scale(fk, fk); ctx.translate(-ax - P.dx, -ay - P.dy); }
    try { for (const ly of ['b', 'l']) { const r = Q[ly] && Q[ly][f]; if (!r) continue; let im = img('r731/wx/' + P.id + '/' + ly + '/' + p3(f) + (ly === 'b' ? '.webp' : '.jpg'));
      if (!im && P['_' + ly]) im = P['_' + ly]; if (!im) continue; P['_' + ly] = im;
      ctx.save(); if (ly === 'l') ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, r[0] + (ly === 'b' ? ox : P.dx) + (Q.place === 'sword' ? 0 : 0), r[1] + P.dy, r[2], r[3]); ctx.restore(); } } finally { if (fk !== 1) ctx.restore(); }
    return true; }
  // 大悬浮剑（R730 定稿 C 版）：有素材就用；fxK = 剑碎 / 蓄力 / 吸收按原剑尺寸画的特效要放大的倍数
  const big = slot => CFG.BIG && !!SEQ('sw_S' + slot + '_idle');
  const fxK = s => { if (!s || !big(s.D.slot)) return 1; if (CFG.FX_K != null) return CFG.FX_K; const k = MJ && MJ.swK && MJ.swK[s.D.slot]; return k || 1; };
  function preSw(slot) { for (const a of ['idle', 'hit']) preSeq('sw_S' + slot + '_' + a); }

  // ---------- 状态 ----------
  // M.wx = { i: 下一把序号, cur: 当前悬剑, res: [每把结果 'broken' | 'boom' | 'ws'], skip: 本次行动不计数, busy: Promise, failN }
  const WS = M => M.wx || (M.wx = { i: 0, cur: null, res: [], skip: false, busy: null, t0: nowS() });
  const heroes = b => ((b && (b.heroes || [b.P])) || []).filter(u => u);
  const alive = b => heroes(b).filter(u => u.alive);
  const sleepT = async t => { while (nowS() < t) await nextFrame(); };
  const hit = (P, d, o) => { try { return R6()._.hitHero(P, d, o || {}); } catch (e) { return 'none'; } };
  const heroKey = P => P ? (P.ally || 'hero') : '';
  const CX = { yeguxing: 'hero', yunting: 'yunting', linxue: 'linxue' }, REVIEW = [[975, 615], [1115, 490], [1180, 640]];
  // Codex 命中表的人 → 场上的人（同一人；不在场就按站位找最近的）
  function heroFor(b, h) { const hs = alive(b), k = CX[h.target]; let P = hs.find(u => heroKey(u) === k); if (P) return P;
    let bd = 1e9; for (const u of hs) { const d = Math.hypot(u.x - h.footAnchor[0], u.y - h.footAnchor[1]); if (d < bd) { bd = d; P = u; } } return P || null; }

  // ---------- 悬剑（敌方单位：可被选中、可被打；不出手）----------
  function makeSword(b, M, i) { const D = SW[i], [hx, hy] = CFG.HOVER;
    const u = unit({ side: 'enemy', name: D.n === '承天' || D.n === '无赦' ? D.n : D.n + '剑', key: '__r731sw', hp: CFG.HP, maxhp: CFG.HP, atk: 0, def: 0, spd: 0, h: 154 * CFG.SW_K, gauge: -1e9 });
    Object.assign(u, { x: hx, y: hy + 77 * CFG.SW_K, _wx: D.el, _r731sw: null, _noBar: 1 });
    const s = { i, D, u, st: 'hover', t0: nowS(), acts: 0, fl: null, c0: M.clk || 0 }; u._r731sw = s; b.enemies.push(u); b.units.push(u); return s; }
  function dropUnit(b, s) { const u = s.u; u.alive = false; u.hp = 0; setTimeout(() => { try { for (const L of [b.enemies, b.units]) { const k = L.indexOf(u); if (k >= 0) L.splice(k, 1); } } catch (e) {} }, 300); }

  // ---------- 画 ----------
  function drawBig(s, x, y, a, ox) { const sl = s.D.slot, t = nowS(), hf = s.hitT != null ? Math.floor((t - s.hitT) * FPS) : -1, Hq = SEQ('sw_S' + sl + '_hit');
    let id, f; if (Hq && hf >= 0 && hf < Hq.n) { id = 'sw_S' + sl + '_hit'; f = hf; } else { id = 'sw_S' + sl + '_idle'; f = Math.floor((t - s.t0) * FPS) % SEQ(id).n; }
    const Q = SEQ(id), A = MJ.anchor || CFG.HOVER, dx = x - A[0], dy = y - A[1]; let drew = false;
    ctx.save(); ctx.globalAlpha *= a;
    for (const ly of ['b', 'l']) { const r = Q[ly] && Q[ly][f]; if (!r) continue; const p = 'r731/wx/' + id + '/' + ly + '/' + p3(f) + (ly === 'b' ? '.webp' : '.jpg'); let im = img(p);
      let rr = r; const ck = '_big' + ly; if (im) s[ck] = [im, r]; else if (s[ck]) [im, rr] = s[ck];   // 这帧还没下好：先顶上一张
      if (!im) continue;
      ctx.globalCompositeOperation = ly === 'l' ? 'lighter' : 'source-over'; ctx.drawImage(im, rr[0] + dx + (ly === 'b' ? (ox || 0) : 0), rr[1] + dy, rr[2], rr[3]); drew = true; }
    ctx.restore(); return drew; }
  function drawSwordBody(s, x, y, a = 1, ox = 0) { if (big(s.D.slot)) { if (drawBig(s, x, y, a, ox)) return; } const f = Math.floor((nowS() - s.t0) * FPS), im = swIdle(s.D.slot, f); if (!im) return; x += ox;
    ctx.save(); ctx.globalAlpha *= a; { const g = ctx.createRadialGradient(x, y, 4, x, y, 90), c = COL[s.D.el || s.D.ce] || '#fff'; g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .35 + .1 * Math.sin(nowS() * 3); ctx.fillStyle = g; ctx.translate(x, y); ctx.scale(1, CFG.SW_K * .9); ctx.fillRect(-90, -90, 180, 180); ctx.restore(); }
    const K = CFG.SW_K; ctx.drawImage(im, x - 32 * K, y - 77 * K, 64 * K, 154 * K); ctx.restore(); }
  function drawTag(s, x, y) { const D = s.D, u = s.u, c = COL[D.el || D.ce], t = nowS(); ctx.save();
    // 属性字
    ctx.font = `34px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const top = y - 77 * CFG.SW_K;
    // R731d（作者 12-13）：大悬浮剑的字和血条挡住了剑柄、剑格 → 大剑时挪到剑身右侧（剑格下方、不压剑）
    const BIGT = big(D.slot), lx = BIGT ? x + 105 : x, ly = BIGT ? y - 60 : Math.max(150, top - 40);
    textOutline(D.n, lx, ly, c, '#1a0a00', 6);
    // 血条
    const w = 120, h = 9, bx = lx - w / 2, by = ly + 22, k = Math.max(0, Math.min(1, u.hp / u.maxhp));
    ctx.fillStyle = 'rgba(10,6,4,.75)'; ctx.fillRect(bx - 2, by - 2, w + 4, h + 4); ctx.fillStyle = c; ctx.fillRect(bx, by, w * k, h);
    ctx.strokeStyle = 'rgba(255,240,200,.6)'; ctx.lineWidth = 1; ctx.strokeRect(bx - 2, by - 2, w + 4, h + 4);
    // 自爆倒数：还剩几次行动
    if (s.i < 6) { const M6 = B() && B()._r666, left = Math.max(0, Math.ceil(CFG.LIFE_SEC - ((M6 && M6.clk) || 0) + (s.c0 || 0))); ctx.font = `16px ${FONT}`; ctx.fillStyle = left <= 6 ? `rgba(255,120,100,${.7 + .3 * Math.sin(t * 8)})` : '#e8dcc0'; ctx.fillText('爆 ' + left, lx + w / 2 + 22, by + 5); }
    // 选中
    const b = B(); if (b && (b.pickSel === u)) { ctx.strokeStyle = `rgba(255,242,192,${.7 + .3 * Math.sin(t * 7)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 77 * CFG.SW_K - 6, 56, 16, 0, 0, 7); ctx.stroke(); }
    ctx.restore(); }
  drawUnit = (orig => function (u) { const s = u && u._r731sw; if (!s) return orig.apply(this, arguments); if (!u.alive && s.st === 'gone') return;
    try { const [x, y] = CFG.HOVER, bob = big(s.D.slot) ? 0 : Math.sin(nowS() * 1.7) * 4;   // 大剑的起伏已烘焙在帧里
      if (s.st === 'hover' || s.st === 'absorb') { drawSwordBody(s, x, y + bob); drawTag(s, x, y + bob); }
      else if ((s.st === 'charge' || s.st === 'shatter') && s.ch && SEQ('shatter_' + s.D.ce)) { const f = Math.floor((nowS() - s.ch.t0) * FPS); if (f < 12) drawSwordBody(s, x, y, 1, s.ch.offx ? s.ch.offx[Math.max(0, Math.min(f, s.ch.offx.length - 1))] || 0 : 0); }   // 蓄力：剑碎接手前大剑照蓄力横颤
      else if (s.st === 'charge' && !SEQ('shatter_' + s.D.ce)) { drawSwordBody(s, x + (Math.random() - .5) * 6, y, 1); }
    } catch (er) { console.warn('R731W draw', er); } })(drawUnit);
  // 飞剑 / 落剑 / 特效：人物之上
  if (typeof drawFx === 'function') drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    try { if ((layer || 0) === 1) { const b = B(), M = b && b._r666, Wx = M && M.wx; if (Wx) { const fl = Wx.fly;
          if (fl) { const t = (nowS() - fl.t0) * FPS; if (t >= 0 && t <= fl.n) { const q = Math.max(0, Math.min(1, t / fl.n)), e = q * q * (3 - 2 * q), x = fl.x0 + (fl.x1 - fl.x0) * e, y = fl.y0 + (fl.y1 - fl.y0) * e - fl.arc * Math.sin(Math.PI * e);
              ctx.save(); ctx.translate(x, y); ctx.rotate(fl.rot0 + (fl.rot1 - fl.rot0) * e); const im = swIdle(fl.slot, Math.floor(t)), K = 1 + (CFG.SW_K - 1) * e; if (im) ctx.drawImage(im, -32 * K, -77 * K, 64 * K, 154 * K);
              ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * (1 - e * .6); ctx.fillStyle = COL[fl.col] || '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 70, 0, 0, 7); ctx.fill(); ctx.restore(); } } }
        for (let i = PLAY.length - 1; i >= 0; i--) if (!drawSeq(PLAY[i])) PLAY.splice(i, 1);
        for (let i = FB.length - 1; i >= 0; i--) if (!FB[i]()) FB.splice(i, 1); } } catch (er) { console.warn('R731W fx', er); }
    return r; })(drawFx);
  // 素材没到时的代码特效
  const FB = [];
  function fbFlash(col, dur, a0 = .55) { const t0 = nowS(); FB.push(() => { const k = (nowS() - t0) / dur; if (k >= 1) return false; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * (1 - k); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); return true; }); }
  const burst = (x, y, cols, n) => { try { particleBurst(x, y, n || 40, cols, 420, .8, 7); } catch (e) {} };

  // ---------- 演出：剑碎 / 吸收 / 自爆 / 大招 ----------
  // 大招：全队按 Codex 命中帧逐人扣最大血 CFG.ULT；没素材就按 12 / 14 / 16 帧顶着
  async function ultimate(b, s, why) { const ce = s.D.ce, id = 'ult_' + ce, Q = SEQ(id), t0 = nowS() + .02; LOG.push(['ult', s.D.n, why]);
    const nm = Q && Q.name; if (nm) try { floatText(W / 2, 250, nm, COL[s.D.el || ce] || '#ffe08a', 64, 1.4, BRUSH); } catch (e) {}
    let hits; if (Q) { playSeq(id, { t0 }); hits = Q.hits.map(h => [h.frame, heroFor(b, h)]); }
    else { fbFlash(COL[s.D.el || ce] || '#fff', 1.4); const hs = alive(b); hits = hs.map((P, j) => [12 + 2 * j, P]); }   // ART.ult.chengtian / wushe 没到：闪光顶着
    try { playSnd('sfx_ult', .7); } catch (e) {}
    const done = new Set();
    for (const [f, P] of hits.sort((a, z) => a[0] - z[0])) { await sleepT(t0 + (f - 1) / FPS); if (B() !== b) return; if (!P || !P.alive || done.has(P)) continue; done.add(P);
      hit(P, P.maxhp * CFG.ULT, { def: true, hm: true }); burst(P.x, P.y - P.h * .5, [COL[s.D.el || ce] || '#fff', '#fff'], 30); S.shake = Math.max(S.shake || 0, 14); try { playSnd('sfx_boom', .55); } catch (e) {} }
    await sleepT(t0 + ((Q ? Q.n : 30) + 2) / FPS); }
  async function shatter(b, M, s, o = {}) { const id = 'shatter_' + s.D.ce, Q = SEQ(id), t0 = o.t0 || nowS(); s.st = 'shatter'; s.u.hp = 0;
    if (Q) playSeq(id, { t0, offx: o.offx, k: fxK(s) }); else { const [x, y] = CFG.HOVER; burst(x, y, [COL[s.D.el || s.D.ce], '#fff', '#ffe9c0'], 70); fbFlash(COL[s.D.el || s.D.ce] || '#fff', .5, .3); }
    S.shake = Math.max(S.shake || 0, 12); try { playSnd('sfx_boom', .7); } catch (e) {}
    await sleepT(t0 + 5 / FPS); dropUnit(b, s); if (!o.boom) { s.st = 'gone'; WS(M).cur = null; nextSoon(M); LOG.push(['brokenAt', s.D.n, +((M.clk || 0) - (s.c0 || 0)).toFixed(1)]); } await sleepT(t0 + ((Q ? Q.n : 12) - 1) / FPS); }
  async function absorb(b, M, s) { if (s.st !== 'hover') return; s.st = 'absorb'; const id = 'absorb_' + s.D.ce, Q = SEQ(id), t0 = nowS(); LOG.push(['absorb', s.D.n]);
    try { floatText(CFG.HOVER[0], CFG.HOVER[1] - 150, '生', '#b9d8bf', 54, 1.1, BRUSH); } catch (e) {}
    if (Q) playSeq(id, { t0, k: fxK(s) }); else burst(CFG.HOVER[0], CFG.HOVER[1], [COL[s.D.el], '#fff'], 40);
    await sleepT(t0 + 12 / FPS); await ultimate(b, s, 'absorb'); if (s.st === 'absorb') s.st = 'hover'; }   // 吸收后剑和血量都留着
  async function selfBoom(b, M, s) { if (s.st !== 'hover') return; s.st = 'charge'; LOG.push(['boom', s.D.n, +(s.rush || 0).toFixed(1)]); const t0 = nowS(), C = SEQ('charge'), Wx = WS(M);
    try { floatText(CFG.HOVER[0], CFG.HOVER[1] - 150, '剑爆', '#ff8a6a', 50, 1.1, BRUSH); } catch (e) {}
    if (s.i === 0) {   // 承天到期（Codex 第3批 chengtianExpiry）：不蓄力，剑碎第 5 帧起「天子令」
      const pS = shatter(b, M, s, { t0, boom: true }); await sleepT(t0 + 4 / FPS); Wx.res[0] = 'boom'; Wx.ret = (Wx.ret || 0) + 1; await Promise.all([pS, ultimate(b, s, 'boom')]); s.st = 'gone'; Wx.cur = null; nextSoon(M); return; }
    if (C) { playSeq('charge', { t0, k: fxK(s) }); s.ch = { t0, offx: (C.offx || []).map(v => v * fxK(s)) }; } else fbFlash('#ffb070', .7, .25);
    const offx = C && C.offx ? C.offx.slice(12) : null;   // 剑碎前 4 帧的剑体横颤（drawSeq 里随 k 一起放大）
    const pS = shatter(b, M, s, { t0: t0 + 12 / FPS, offx, boom: true });
    await sleepT(t0 + 16 / FPS); Wx.res[s.i] = 'boom'; Wx.ret = (Wx.ret || 0) + 1; await Promise.all([pS, ultimate(b, s, 'boom')]); s.st = 'gone'; Wx.cur = null; nextSoon(M); }
  function nextSoon(M) { try { const e = M.e; if (e && e.alive && CFG.BREAK_GAUGE) e.gauge = Math.max(e.gauge || 0, CFG.BREAK_GAUGE); } catch (er) {} }

  // ---------- 我方打剑：克 / 生 / 平 / 断 ----------
  let CURK = null;   // 我方这一手：{ P, k, an: 行动号, abs: 已触发吸收 }
  doHeroAction = (orig => async function (k) { const b = B(); CURK = { P: b && b.P, k, abs: false }; try { return await orig.apply(this, arguments); } finally { CURK = null; } })(doHeroAction);
  function rush(M, s, d) { try { const e = M.e; if (!e || !(d > 0) || !CFG.BOOM_DMG) return; const k = d / (e.maxhp * CFG.BOOM_DMG) * CFG.LIFE_SEC; s.c0 = (s.c0 || 0) - k; s.rush = (s.rush || 0) + k; } catch (er) {} }
  applyDamage = (orig => function (t, d) { const s = t && t._r731sw;
    if (!s) { try { const b = B(), M = b && b._r666, c = M && M.wx && M.wx.cur; if (M && M.mode === 'sword' && t === M.e && t.alive && c && c.st === 'hover' && c.i < 6 && b.active && b.active.side === 'hero') rush(M, c, +d || 0); } catch (er) {} return orig.apply(this, arguments); }
    try { const b = B(), M = b && b._r666; if (!M || s.st !== 'hover' || !t.alive) return; s.hitT = nowS(); const att = (b.active && b.active.side === 'hero') ? b.active : (CURK && CURK.P), k = CURK && CURK.k;
      const x = CFG.HOVER[0] + (Math.random() * 40 - 20), y = CFG.HOVER[1] - 60;
      if (s.i === 0) { if (att && R6().canBreak(att, k)) { floatText(x, y - 40, '断', '#ffe08a', 64, 1.1, BRUSH); LOG.push(['break', s.D.n, heroKey(att), k]); WS(M).res[0] = 'broken'; queue(M, shatter(b, M, s)); }
        else floatText(x, y, '无效', '#c8c0b0', 30); return; }
      const r = X() ? X().rel(X().unitWx(att), s.D.el) : 0;
      if (r >= 1) { t.hp = Math.max(0, t.hp - CFG.KE_DMG); floatText(x, y, String(CFG.KE_DMG), '#ffe9a0', 52); floatText(x, y - 50, '克', '#ffe9a0', 60, 1.1, BRUSH); LOG.push(['ke', s.D.n, heroKey(att), k]);
        if (t.hp <= 0) { WS(M).res[s.i] = 'broken'; queue(M, shatter(b, M, s)); } return; }
      if (r < 0) { if (CURK && CURK.abs) return; if (CURK) CURK.abs = true; queue(M, absorb(b, M, s)); return; }
      t.hp = Math.max(1, t.hp - 1); floatText(x, y, '1', '#d8d0c0', 34); t.hurt = 1; rush(M, s, d);
    } catch (er) { console.warn('R731W dmg', er); } })(applyDamage);
  function queue(M, p) { const Wx = WS(M), prev = Wx.busy; Wx.busy = (async () => { try { if (prev) await prev; } catch (e) {} try { await p; } catch (e) { console.warn('R731W', e); } })(); }
  // 默认目标：悬剑在场就先打剑
  if (typeof pickTarget === 'function') pickTarget = (o => function () { try { const b = B(), M = b && b._r666, s = M && M.wx && M.wx.cur; if (s && s.u.alive && s.st === 'hover' && M.mode === 'sword') return s.u; } catch (e) {} return o.apply(this, arguments); })(pickTarget);

  // 单体招点选目标：悬剑在场时默认选中剑（target_pick 默认选第一个敌人 = 殷无赦）
  updateBattle = (orig => function () { const r = orig.apply(this, arguments); try { const b = B(), s = b && b._r666 && b._r666.wx && b._r666.wx.cur; if (b && b.state === 'pick' && s && s.st === 'hover' && s.u.alive && b.__r731ps !== b.pickT0) { b.__r731ps = b.pickT0; b.pickSel = s.u; } } catch (er) {} return r; })(updateBattle);
  // ---------- 每次行动结束：等演出播完；悬剑计数，到 LIFE 自爆 ----------
  afterAct = (orig => async function () { const b = B(), M = b && b._r666;
    try { if (M && M.wx && M.mode === 'sword') { const Wx = M.wx; if (Wx.busy) await Wx.busy;
        const s = Wx.cur; if (s && s.st === 'hover' && B() === b) { if (Wx.skip) Wx.skip = false; else s.acts++;
          if ((M.clk || 0) - (s.c0 || 0) >= CFG.LIFE_SEC && alive(b).length) { b.state = 'act'; await selfBoom(b, M, s); } } } } catch (er) { console.warn('R731W after', er); }
    return orig.apply(this, arguments); })(afterAct);

  // ---------- 殷无赦这一手（r666 的 enemyAct 在 P2 时转到这里）----------
  let NODMG = false;
  applyDamage = (orig => function (t) { if (NODMG && t && t.side === 'hero') return; return orig.apply(this, arguments); })(applyDamage);   // 出剑借用「飞剑直刺」动作：不打人
  if (typeof floatText === 'function') floatText = (orig => function (x, y, text) { if (NODMG && (text === '飞剑直刺' || text === '无赦')) return; return orig.apply(this, arguments); })(floatText);
  // 出剑那一手：r702 的飞剑 / 命中光不画（第 27 帧起剑改由这里飞到悬剑点）
  let LAUNCH = null;
  if (typeof drawFx === 'function') drawFx = (orig => function () { if (!LAUNCH) return orig.apply(this, arguments); const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage;
    ctx.drawImage = function (im) { const src = im && im.src; if (src && /\/r702\/a\/(attack|skill3)\/(h[YLT])\//.test(src)) return; if (src && /\/r702\/a\/skill3\/(sp|g)\//.test(src)) return; if (src && /\/r702\/a\/attack\/sp\//.test(src)) { const m = /sp\/(\d{3})/.exec(src); if (m && +m[1] >= 27) return; } return di.apply(this, arguments); };
    try { return orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; } })(drawFx);
  async function launch(e, b, M, i) { const D = SW[i], Wx = WS(M); LOG.push(['launch', D.n]); say('ywsm_wx' + (i + 1), Math.max(2.6, D.line.length * .26 + 1));
    for (const id of ['ult_' + D.ce, 'shatter_' + D.ce, 'absorb_' + D.ce, 'charge']) preSeq(id); preSw(D.slot);
    let t0 = null; const R7 = window.R702, R5 = window.R651;
    if (R7 && R7.ai && R5) { NODMG = true; LAUNCH = { i }; R5.force = ['attack']; const p = R7.ai(e, b);
      for (let k = 0; k < 400; k++) { const st = R5.st(e); if (st && st.clip === 'attack' && st.t0) { t0 = st.t0; break; } await nextFrame(); if (B() !== b) break; }
      if (t0 == null) t0 = nowS();
      fly(Wx, e, D, t0 + 27 / FPS, i);
      try { await p; } catch (er) {} NODMG = false; setTimeout(() => { LAUNCH = null; }, 200); }
    else { t0 = nowS(); fly(Wx, e, D, t0 + .4, i); await sleep(1700); }
    await sleepT(t0 + 38 / FPS); Wx.fly = null; return t0; }
  function fly(Wx, e, D, t, i) { const [x1, y1] = CFG.HOVER; Wx.fly = { t0: t, n: 11, x0: e.x + 118, y0: e.y - 318, x1, y1, arc: 60, rot0: -1.2, rot1: 0, slot: D.slot, col: D.el || D.ce, i }; }
  async function act(e, b, M) { const Wx = WS(M);
    try {
      if (Wx.busy) await Wx.busy;
      const s = Wx.cur;
      if (s && (s.st === 'hover' || s.st === 'absorb')) {   // 剑悬着：照常出招（r702 四招）
        const R7 = window.R702; let r; if (R7 && R7.ai) r = await R7.ai(e, b); if (r === undefined) await sleep(600); return; }
      if (Wx.i < 6) { const i = Wx.i++; await launch(e, b, M, i); if (B() !== b) return; Wx.cur = makeSword(b, M, i); Wx.skip = true; if (M.noheal) { M.noheal = false; M.caps.clear(); }
        S.shake = Math.max(S.shake || 0, 8); burst(CFG.HOVER[0], CFG.HOVER[1], [COL[SW[i].el || SW[i].ce], '#fff'], 30); return; }
      // 前六把处理完：无赦落下 → 七剑归一
      await wushe(e, b, M); if (B() !== b || !alive(b).length) return; await sleep(700); await merge(e, b, M);
    } catch (er) { console.warn('R731W act', er); NODMG = false; LAUNCH = null; } }
  // 第七剑「无赦」（Codex 第3批 wusheUnavoidable）：剑飞到悬剑点 → 殷无赦举剑指向（r702 skill3 动作，原招式光不画）；起手锁定当前血最少的人，
  //   动作第 21 帧起放「无赦」（按那人站位选叶孤星 / 云霆 / 林雪三版之一），第 41 帧（特效第 21 帧）命中，致命（CFG.WS_BLOCK：防御 / 护命能挡）。
  const SEAT = { hero: 'yeguxing', yunting: 'yunting', linxue: 'linxue' };
  const seatOf = P => { const k = SEAT[heroKey(P)]; if (k) return k; let bi = 0, bd = 1e9; REVIEW.forEach((f, i) => { const d = Math.hypot(P.x - f[0], P.y - f[1]); if (d < bd) { bd = d; bi = i; } }); return ['yeguxing', 'yunting', 'linxue'][bi]; };
  async function wushe(e, b, M) { const Wx = WS(M), D = SW[6]; Wx.i = 7; await launch(e, b, M, 6); if (B() !== b) return;
    const lo = alive(b).sort((a, c) => a.hp - c.hp)[0]; if (!lo) return; const id = 'ult_wushe_' + seatOf(lo); preSeq(id);
    const tmp = { D, t0: nowS(), st: 'hover', acts: 0, i: 6, u: { hp: 1, maxhp: 1, alive: true } }; Wx.ws = tmp;
    FB.push(() => { if (!Wx.ws) return false; const [x, y] = CFG.HOVER; drawSwordBody(tmp, x, y + (big(7) ? 0 : Math.sin(nowS() * 1.7) * 4)); return true; });
    let t0 = null; const R7 = window.R702, R5 = window.R651;
    if (R7 && R7.ai && R5) { NODMG = true; LAUNCH = { i: 6, k: 'skill3' }; R5.force = ['skill3']; const p = R7.ai(e, b);
      for (let k = 0; k < 400; k++) { const st = R5.st(e); if (st && st.clip === 'skill3' && st.t0) { t0 = st.t0; break; } await nextFrame(); if (B() !== b) break; }
      if (t0 == null) t0 = nowS(); await sleepT(t0 + 20 / FPS);
      Wx.ws = null; if (SEQ(id)) playSeq(id, {}); else fbFlash('#ff5a4a', .8, .45);
      await sleepT(t0 + 40 / FPS); const fin = (async () => { try { await p; } catch (er) {} NODMG = false; })(); void fin; setTimeout(() => { LAUNCH = null; }, 200); }
    else { Wx.ws = null; if (SEQ(id)) playSeq(id, {}); else fbFlash('#ff5a4a', .8, .45); await sleep(870); }
    S.shake = 18; try { playSnd('sfx_boom', .8); } catch (er) {}
    const r = hit(lo, lo.hp + lo.maxhp, CFG.WS_BLOCK ? { def: true, block: true, hm: true } : {}); burst(lo.x, lo.y - lo.h * .55, ['#ff5a4a', '#fff'], 60);
    LOG.push(['ws', lo.name, r]); Wx.res[6] = 'ws'; if (r === 'blocked' || r === 'saved') say('ywsm_wsblk'); await sleep(900); }
  async function merge(e, b, M) { const Wx = WS(M), K = Math.max(1, (Wx.ret || 0) + 1), row = CFG.MERGE.find(r => K <= r.max), R = R6(), I = R._;
    LOG.push(['merge', K, row.fail ? 'fail' : row.wipe ? 'wipe' : row.pct]);
    try { floatText(e.x + 40, e.y - 360, '七剑归一', '#ffe08a', 60, 1.4, BRUSH); floatText(e.x + 40, e.y - 300, '归剑 ' + K + ' 把', '#e8dcc0', 34, 1.4); } catch (er) {}
    fbFlash('#e6d0ff', .9, .35); await sleep(900);
    if (row.fail) { say('ywsm_wxfail', 4); Wx.failN = (M.wxFail = (M.wxFail || 0) + 1); if (M.wxFail === 1) try { toast('剑阵不足，殷无赦收剑再起', 3200); } catch (er) {}
      await sleep(1200); M.wx = null; R._wx.enterTide(b, M, true, 'sheathe_e'); return; }
    say(row.wipe ? 'ywsm_mwipe' : 'ywsm_mok', 3.4); S.shake = 22; try { S.flash = .7; S.flashColor = '#e6d0ff'; } catch (er) {}
    for (const P of alive(b)) { burst(P.x, P.y - P.h * .5, ['#e6d0ff', '#fff', '#9a7acc'], 50); I.hitHero(P, row.wipe ? P.hp + P.maxhp : P.maxhp * row.pct, {}); }   // 必中：无视防御、护命挡不住
    M.wx = null; if (row.wipe) return;
    // 进 P3：同 r666 doMerge（解锁血 → 血压到 60% 下 → r651 t2 变身；变身开始时再扣 10%）
    M.mode = 'free'; M.lock = false; M.noheal = false; M.caps.clear(); R._wx.clearMinion(b, M); M.sw = null; M.extra = true;
    e.hp = Math.max(1, Math.floor(e.maxhp * R.CONST.LOCK) - 1); R._wx.startEnrage(M); await sleep(800); }

  // ---------- 剑环少剑（Codex R731 定稿，r731/ring/）----------
  // r702 照旧画剑环（待机 r702/i/{rb,rf}/NNNN、出招 r702/a/<招>/{rb,rf}/NNN）；这里在 drawFx 期间截住这几张图的 drawImage，换成「现在身边几把剑」那一套，坐标按 r702 的 bossXf 同一映射（舞台脚锚 326,504 → 殷无赦脚 + (57,1)，×1.0135）。
  //   剑数 = R731W.ringCount()（飞出去还没回来的不算；自爆的回环、打碎的不回）。少一把：等剑环转到 0000（出剑那一手 r702 先把剑环转到 0095 再起手，正好接上）放 Codex「n转n-1」12 帧，
  //   之后接 n-1 剑待机的 Codex 入环帧（6/6/19/12/20/12/0），和 r702 自己的相位差 1/3 速追平（免得剑环跳一下）。六剑回七剑：等六剑待机转到 0059 放「六转七_剑归位」16 帧接七剑 0070；
  //   其它加剑（自爆回环）Codex 没出过渡：8 帧淡入淡出。0 剑两层都不画。window.R731_RING = false 关掉（回满环）。
  let RJ = null; fetch('r731/ring/meta.json' + V).then(r => r.ok ? r.json() : null).then(j => { RJ = j; }).catch(() => {});
  const p4 = n => String(n).padStart(4, '0'), md = (a, n) => ((a % n) + n) % n;
  const RING = { n: 7, tr: null, off: null, fade: null, ph: -1, stamp: -1, lastIm: {} };
  const ringOn = () => window.R731_RING !== false && !!RJ;
  const ringImg = (key, ly, f, q) => { const Q = RJ.seq[key], r = Q && Q[ly] && Q[ly][f]; if (!r) return null; const im = img('r731/ring/' + key + '/' + ly + '/' + p4(f) + '.webp'); return im ? [im, r] : null; };
  function ringPre(key) { const Q = RJ && RJ.seq[key]; if (!Q || RING['pre' + key]) return; RING['pre' + key] = 1; for (const ly of ['rb', 'rf']) Q[ly].forEach((r, f) => { if (r) img('r731/ring/' + key + '/' + ly + '/' + p4(f) + '.webp'); }); }
  function ringTarget() { const b = B(), M = b && b._r666; if (!M || M.mode !== 'sword' || !M.wx) return 7; return Math.max(0, Math.min(7, window.R731W.ringCount())); }
  const offNow = t => { const O = RING.off; if (!O) return 0; const e = (t - O.t0) * FPS; if (e >= O.D) { RING.off = null; return 0; } return Math.round(O.v * (1 - e / O.D)); };
  function setOff(v, t) { v = md(v + 48, 96) - 48; RING.off = v ? { v, t0: t, D: Math.max(1, 3 * Math.abs(v)) } : null; }
  // 每帧（按 r702 这一帧画的剑环相位）推进一次状态；返回这一帧要画什么：[[key, 帧, 权重], …]，null = 照原图
  function ringStep(ph) { const t = nowS(), T = ringTarget(), R = RING;
    for (const k of ['i' + R.n, 'd' + R.n, 'i' + (R.n - 1), 'r6']) ringPre(k);
    if (R.tr && R.tr.k === 'down') { const j = ph - R.tr.p0; if (j >= 0 && j < 12) return [['d' + R.tr.from, j, 1]];
      const X = RJ.seq['d' + R.tr.from].post[1]; R.n = R.tr.from - 1; R.tr = null; setOff(X - ph + (j >= 12 ? j - 12 : 0), t); LOG.push(['ring', R.n]); }
    if (R.tr && R.tr.k === 'up') { const j = Math.floor((t - R.tr.t0) * FPS + 1e-6); if (j < 16) return [['r6', Math.max(0, j), 1]]; R.n = 7; R.tr = null; setOff(70 + (j - 16) - ph, t); LOG.push(['ring', 7]); }
    if (!R.tr) {
      if (T < R.n && R.n >= 1 && ph <= 1) { R.fade = null; R.tr = { k: 'down', from: R.n, p0: ph }; RING.off = null; return [['d' + R.n, 0, 1]]; }   // 剑环转到 0000：开始少一把（先把追相位清掉，过渡按原相位起）
      if (T > R.n) { if (R.n === 6 && T === 7) { const df = md(ph + offNow(t), 96); if (df >= 59 && df <= 62) { R.tr = { k: 'up', t0: t - (df - 59) / FPS }; RING.off = null; return [['r6', df - 59, 1]]; } }
        else { R.fade = { from: R.n, t0: t }; R.n = T; LOG.push(['ring', T, 'fade']); } } }
    const f = md(ph + offNow(t), 96), L = [];
    let w = 1; if (R.fade) { w = Math.min(1, (t - R.fade.t0) * FPS / 8); if (w >= 1) R.fade = null; else L.push([R.fade.from === 7 ? null : 'i' + R.fade.from, f, 1 - w]); }
    L.push([R.n === 7 ? null : 'i' + R.n, f, w]);
    if (L.length === 1 && !L[0][0] && !RING.off) return null;   // 满环、没有过渡：原图照画
    return L; }
  const RX = /\/r702\/(i|a\/\w+)\/(rb|rf)\/(\d{3,4})\.webp/;
  if (typeof drawFx === 'function') drawFx = (orig => function () { if (!ringOn()) return orig.apply(this, arguments);
    const b = B(), M = b && b._r666; if (!M || !(M.mode === 'sword' || RING.n !== 7 || RING.tr || RING.fade || RING.off)) return orig.apply(this, arguments);
    const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage;
    ctx.drawImage = function (im, dx, dy, dw, dh) { const src = im && im.src, m = src && arguments.length === 5 && RX.exec(src); if (!m) return di.apply(this, arguments);
      try { const e = M.e || (b.enemies || []).find(u => u._mkP); if (!e) return di.apply(this, arguments);
        const ph = m[1] === 'i' ? +m[3] : md(+m[3] - 1, 96), st = performance.now();
        if (RING.ph !== ph || st - RING.stamp > 30) { RING.stamp = st; RING.ph = ph; RING.plan = ringStep(ph); }
        const L = RING.plan; if (!L) return di.apply(this, arguments);
        const k = 1.0135, ox = e.x + (e.ox || 0) + 57 - 326 * k, oy = e.y + (e.oy || 0) + 1 - 504 * k, ly = m[2], a0 = this.globalAlpha;
        for (const [key, f, w] of L) { if (w <= .004) continue; if (!key) { this.globalAlpha = a0 * w; di.call(this, im, dx, dy, dw, dh); continue; }
          let q = ringImg(key, ly, f); if (q) RING.lastIm[ly] = q; else if (!(RJ.seq[key] && RJ.seq[key][ly] && RJ.seq[key][ly][f] === null)) q = RING.lastIm[ly];   // 还没下好：先顶上一张
          if (!q) continue; const [ri, r] = q; this.globalAlpha = a0 * w; di.call(this, ri, ox + r[0] * k, oy + r[1] * k, r[2] * k, r[3] * k); }
        this.globalAlpha = a0; } catch (er) { console.warn('R731 ring', er); return di.apply(this, arguments); } };
    try { return orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; } })(drawFx);
  // 新一场 / 退出 P2：剑环状态归位
  { let lastB = null; updateBattle = (orig => function () { const b = B(); if (b !== lastB) { lastB = b; Object.assign(RING, { n: 7, tr: null, off: null, fade: null, ph: -1 }); } return orig.apply(this, arguments); })(updateBattle); }

  window.R731W = { CFG, SW, LOG, act, st: () => { const b = B(), M = b && b._r666; return M && M.wx; }, meta: () => MJ, pendSeq, preSeq,
    ringCount: () => { const b = B(), M = b && b._r666, Wx = M && M.wx; if (!Wx) return 7; return 7 - Wx.i + (Wx.ret || 0) + (Wx.res[6] ? 1 : 0); },
    ART: { ult: { chengtian: 'ult_chengtian', wushe: 'ult_wushe_<站位>' } }, ring: () => RING };
})();
